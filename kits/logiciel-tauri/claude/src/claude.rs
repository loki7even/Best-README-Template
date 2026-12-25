//! Appel à l'API Claude par le SDK officiel (`anthropic`), commun aux logiciels Tauri de Lounes.
//! La clé reste côté Rust (voir `secrets.rs`) ; l'interface envoie la demande par une commande Tauri.
//! Copié depuis Best-README-Template/kits/logiciel-tauri : garder les deux en phase.

use anthropic::Client;
use anthropic::types::messages::{
    CacheControl, ContentBlockParam, DocumentBlockParam, EffortLevel, JsonOutputFormat, MessageCreateParams, MessageParam, OutputConfig,
    StopReason, TextBlockParam,
};
use serde::{Deserialize, Serialize};

// modeles-claude: source unique (contrôlé par scripts/verifier-pieges.ts)

/// Le plus petit modèle suffisant d'abord (règle du projet) ; Sonnet ou Opus seulement si la qualité l'exige.
pub const MODELE_PAR_DEFAUT: &str = "claude-haiku-5-5";

/// Modèles proposés dans Réglages, avec leur prix en dollars par million de jetons (entrée, sortie).
/// Un seul endroit à changer quand Anthropic retire un modèle (leçon du 9 décembre 2026).
pub const MODELES: &[(&str, f64, f64)] = &[("claude-haiku-5-5", 0.10, 0.50), ("claude-sonnet-5-6", 2.0, 10.0), ("claude-opus-5-6", 4.0, 20.0)];

pub fn prix(modele: &str) -> Option<(f64, f64)> {
    MODELES.iter().find(|(m, _, _)| *m == modele).map(|(_, e, s)| (*e, *s))
}

/// Une demande venue de l'interface.
#[derive(Deserialize, Clone, Default)]
pub struct Demande {
    /// Vide : MODELE_PAR_DEFAUT
    #[serde(default)]
    pub model: String,
    /// low, medium, high, xhigh ou max ; vide : low (tâches simples)
    #[serde(default)]
    pub effort: String,
    /// Consigne fixe : mise en cache (moins chère à partir du deuxième appel si elle dépasse le minimum du modèle)
    pub system: String,
    pub prompt: String,
    /// PDF joints, déjà lus et vérifiés par l'appelant (nom, octets)
    #[serde(skip)]
    pub pdfs: Vec<(String, Vec<u8>)>,
    /// Schéma JSON de la réponse (sorties structurées) ; sinon texte libre
    #[serde(default)]
    pub schema: Option<serde_json::Value>,
    #[serde(default)]
    pub max_tokens: Option<u32>,
}

#[derive(Serialize, Debug, Clone, PartialEq)]
pub struct Reponse {
    pub text: String,
    pub model: String,
    pub input_tokens: u64,
    pub output_tokens: u64,
    pub cost_usd: f64,
}

/// Client à créer une fois avec la clé lue par `secrets::lire`, puis à cloner.
pub fn client(cle: &str) -> Result<Client, String> {
    Client::new(cle).map_err(|e| format!("Clé API inutilisable : {e}"))
}

/// Envoie la demande et renvoie le texte, ou un message d'erreur en français prêt à afficher.
pub async fn demander(client: &Client, d: &Demande) -> Result<Reponse, String> {
    let model = if d.model.is_empty() { MODELE_PAR_DEFAUT } else { d.model.as_str() };
    let (pe, ps) = prix(model).ok_or("Modèle inconnu : choisis-en un dans Réglages.")?;
    let effort = EffortLevel::try_from(if d.effort.is_empty() { "low" } else { d.effort.as_str() }).map_err(|_| format!("Effort inconnu : {}", d.effort))?;

    // PDF joints d'abord, puis la demande
    let mut content: Vec<ContentBlockParam> = d.pdfs.iter().map(|(nom, octets)| DocumentBlockParam::from_pdf_bytes(octets.clone()).title(nom.clone()).into()).collect();
    content.push(ContentBlockParam::text(d.prompt.clone()));

    let mut output = OutputConfig::new().effort(effort);
    if let Some(schema) = &d.schema {
        output = output.format(JsonOutputFormat::new(schema.clone()));
    }
    let params = MessageCreateParams::new(model, [MessageParam::user(content)], i64::from(d.max_tokens.unwrap_or(16000)))
        .system([TextBlockParam::new(d.system.clone()).cache_control(CacheControl::ephemeral())])
        .output_config(output);

    let message = client.messages().create(params).await.map_err(message_erreur)?;

    match message.stop_reason {
        Some(StopReason::Refusal) => return Err("Claude a refusé cette demande. Reformule-la ou change de modèle dans Réglages.".into()),
        Some(StopReason::MaxTokens) => return Err("Réponse coupée car trop longue : demande moins à la fois.".into()),
        _ => {}
    }
    let text = message.text();
    if text.trim().is_empty() {
        return Err("Réponse vide de l'API Claude.".into());
    }
    let u = &message.usage;
    let input = (u.input_tokens + u.cache_creation_input_tokens.unwrap_or(0) + u.cache_read_input_tokens.unwrap_or(0)).max(0) as u64;
    let output_tokens = u.output_tokens.max(0) as u64;
    Ok(Reponse {
        text,
        model: message.model.to_string(),
        input_tokens: input,
        output_tokens,
        cost_usd: (input as f64 * pe + output_tokens as f64 * ps) / 1_000_000.0,
    })
}

/// Erreurs du SDK traduites pour l'utilisateur (le SDK relance déjà seul les erreurs passagères).
fn message_erreur(e: impl Into<anthropic::Error>) -> String {
    match e.into() {
        anthropic::Error::Api(api) => match api.status().as_u16() {
            401 => "Clé API refusée : vérifie-la dans Réglages.".into(),
            413 => "Fichiers trop lourds pour une seule demande : découpe le PDF.".into(),
            429 => "Trop de demandes ou plafond de dépenses atteint : réessaie dans un instant.".into(),
            529 => "L'API Claude est surchargée : réessaie dans une minute.".into(),
            s => format!("API Claude ({s}) : {api}"),
        },
        anthropic::Error::Timeout(_) => "L'API Claude met trop de temps à répondre : réessaie.".into(),
        anthropic::Error::Connection(e) => format!("Connexion à l'API Claude impossible : {e}"),
        e => format!("API Claude : {e}"),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use anthropic::transport::mock::MockHttpClient;
    use anthropic::types::messages::Message;

    #[tokio::test]
    async fn renvoie_le_texte_et_le_cout() {
        let api = MockHttpClient::new();
        api.push_message(Message::mock("Bonjour"));
        let d = Demande { system: "Réponds en français.".into(), prompt: "Salut".into(), ..Default::default() };
        let r = demander(&api.client(), &d).await.unwrap();
        assert_eq!(r.text, "Bonjour");
        assert!(r.cost_usd >= 0.0);
    }

    #[tokio::test]
    async fn refuse_un_modele_inconnu() {
        let api = MockHttpClient::new();
        let d = Demande { model: "claude-inconnu".into(), prompt: "x".into(), ..Default::default() };
        assert!(demander(&api.client(), &d).await.unwrap_err().contains("Modèle inconnu"));
    }

    #[test]
    fn le_modele_par_defaut_a_un_prix() {
        assert!(prix(MODELE_PAR_DEFAUT).is_some());
    }
}
