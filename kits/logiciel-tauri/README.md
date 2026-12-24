# Kit logiciel Tauri

Briques communes aux logiciels de bureau de Lounes. La démarche complète (squelette, données, CI, installeur, guide) est dans le skill `logiciel-bureau-tauri` ; ce kit fournit le code qui était réécrit à chaque logiciel.

## Module Claude et clé dans le trousseau

Atelier (`ai.rs`) et Formateur (`ia.rs`) avaient chacun leur propre appel HTTP à l'API. Pour un nouveau logiciel, copier `claude/src/claude.rs` et `claude/src/secrets.rs` dans `src-tauri/src/`, et ajouter à `src-tauri/Cargo.toml` :

```toml
anthropic = "0.5"
keyring = { version = "3", features = ["windows-native", "apple-native"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
```

- `claude.rs` passe par le SDK officiel `anthropic` (relances, délais et erreurs typées gérés par le SDK). Modèle par défaut `claude-haiku-5-5`, liste et prix des modèles dans une seule constante, consigne système mise en cache, PDF joints, sorties structurées par schéma JSON, refus et réponse coupée traduits en français.
- `secrets.rs` lit la clé dans `ANTHROPIC_API_KEY`, puis dans le coffre du logiciel (`fr.loudevia.<nom>`, compte `claude-api`), puis dans ceux d'Atelier et de Formateur. Sous Linux, fichier lisible par le seul utilisateur.
- Les deux fichiers ne dépendent pas de Tauri : on les teste ici avec `cargo test` (faux serveur du SDK), sans clé.

Commandes Tauri à brancher (génériques sur le runtime pour rester testables avec `tauri::test`) :

```rust
mod claude;
mod secrets;

use tauri::{AppHandle, Manager, Runtime};

fn dossier(app: &AppHandle<impl Runtime>) -> Result<std::path::PathBuf, String> {
    app.path().app_config_dir().map_err(|e| e.to_string())
}

#[tauri::command]
async fn ia_demander<R: Runtime>(app: AppHandle<R>, demande: claude::Demande) -> Result<claude::Reponse, String> {
    let cle = secrets::lire(&app.config().identifier, &dossier(&app)?)?.ok_or("Ajoute d'abord ta clé API Claude dans Réglages.")?;
    claude::demander(&claude::client(&cle)?, &demande).await
}

#[tauri::command]
fn cle_enregistrer<R: Runtime>(app: AppHandle<R>, cle: String) -> Result<(), String> {
    secrets::enregistrer(&app.config().identifier, &dossier(&app)?, &cle)
}
```

Réponse longue avec avancement à l'écran : passer à `client.messages().stream(...)` (voir le SDK). Pour Sonnet ou Opus, ajouter les relances serveur en cas de refus (`fallbacks`, comme Formateur) ; Haiku n'en a pas.

## Icône propre dès la première PR

KZ Monteur est sorti avec l'icône de Sentinelle parce que le dossier `icons` avait été copié. Pour un nouveau logiciel :

```bash
node Best-README-Template/kits/creer-projet.ts icone "Nom du logiciel" <nom>/app-icon.svg
cd <nom> && npx tauri icon app-icon.svg
node ../Best-README-Template/kits/creer-projet.ts verifier-icones ..   # aucune icône en double dans LOUDEVIA
```

Une icône dessinée remplace ensuite celle-ci quand Lounes le souhaite.

## Pièges déjà rencontrés

| Symptôme | Règle | Source |
| --- | --- | --- |
| Logiciel affiché avec l'icône d'un autre | Icône propre dès la première PR, `verifier-icones` | KZ Monteur |
| `tauri::test` ne peut pas appeler les commandes (`AsRef<Webview<MockRuntime>>`) | Commandes génériques `AppHandle<R: Runtime>`, `construire(Builder<R>)` partagé par `run()` et les tests | KZ Monteur |
| Tests qui échouent ensemble mais passent seuls | Verrou commun (`static Mutex`) pour les tests qui changent `HOME` ou les variables XDG | KZ Monteur |
| Defender signale un trojan dans les données du logiciel | Ne jamais écrire en clair des signatures de logiciels malveillants (règles YARA) : les stocker brouillées | Sentinelle |
| Quota GitHub Actions épuisé par les installeurs | Installeurs construits sur le PC (`LOUDEVIA/outils/construire/construire.ps1`), machines Windows et macOS seulement à la demande | Atelier |
| Nom de modèle retiré par Anthropic, appli en panne sans prévenir | Liste des modèles dans une seule constante (`MODELES` de `claude.rs`) | Veille du 9 décembre 2026 |
