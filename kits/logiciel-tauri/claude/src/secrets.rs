//! Clé API Claude gardée dans le coffre du système (Gestionnaire d'identification Windows, Trousseau macOS).
//! Sous Linux, fichier lisible par le seul utilisateur (dossier de configuration passé par l'appelant).
//! Jamais dans un fichier du dépôt, du front ou un réglage en clair. Copié depuis Best-README-Template/kits/logiciel-tauri.

use std::path::Path;

/// Coffres des logiciels existants : un nouveau logiciel reprend leur clé si la sienne manque.
const AUTRES_COFFRES: &[&str] = &["fr.loudevia.formateur", "fr.loudevia.atelier"];

/// Lit la clé : variable ANTHROPIC_API_KEY, puis coffre du logiciel (`service`, son identifiant
/// Tauri, par exemple fr.loudevia.monlogiciel), puis coffres des autres logiciels.
pub fn lire(service: &str, dossier_config: &Path) -> Result<Option<String>, String> {
    if let Ok(k) = std::env::var("ANTHROPIC_API_KEY")
        && !k.trim().is_empty() {
            return Ok(Some(k.trim().to_string()));
        }
    if let Some(k) = store::get(service, dossier_config)? {
        return Ok(Some(k));
    }
    for autre in AUTRES_COFFRES.iter().filter(|a| **a != service) {
        if let Ok(Some(k)) = store::get(autre, dossier_config) {
            return Ok(Some(k));
        }
    }
    Ok(None)
}

pub fn enregistrer(service: &str, dossier_config: &Path, cle: &str) -> Result<(), String> {
    let cle = cle.trim();
    if !cle.starts_with("sk-ant-") {
        return Err("Ce n'est pas une clé API Claude (elle commence par sk-ant-).".into());
    }
    store::set(service, dossier_config, cle)
}

pub fn effacer(service: &str, dossier_config: &Path) -> Result<(), String> {
    store::clear(service, dossier_config)
}

#[cfg(any(windows, target_os = "macos"))]
mod store {
    use super::*;

    /// Compte utilisé dans le coffre, le même pour tous les logiciels.
    const COMPTE: &str = "claude-api";

    fn entry(service: &str) -> Result<keyring::Entry, String> {
        keyring::Entry::new(service, COMPTE).map_err(|e| e.to_string())
    }

    pub fn get(service: &str, _: &Path) -> Result<Option<String>, String> {
        match entry(service)?.get_password() {
            Ok(k) => Ok(Some(k)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(e) => Err(e.to_string()),
        }
    }

    pub fn set(service: &str, _: &Path, cle: &str) -> Result<(), String> {
        entry(service)?.set_password(cle).map_err(|e| e.to_string())
    }

    pub fn clear(service: &str, _: &Path) -> Result<(), String> {
        match entry(service)?.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }
}

#[cfg(not(any(windows, target_os = "macos")))]
mod store {
    use super::*;
    use std::path::PathBuf;

    fn chemin(service: &str, dossier: &Path) -> PathBuf {
        // Un fichier par logiciel, dans le dossier parent commun des configurations
        dossier.parent().unwrap_or(dossier).join(service).join("claude-api.key")
    }

    pub fn get(service: &str, dossier: &Path) -> Result<Option<String>, String> {
        match std::fs::read_to_string(chemin(service, dossier)) {
            Ok(k) => Ok(Some(k.trim().to_string()).filter(|k| !k.is_empty())),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
            Err(e) => Err(e.to_string()),
        }
    }

    pub fn set(service: &str, dossier: &Path, cle: &str) -> Result<(), String> {
        let p = chemin(service, dossier);
        std::fs::create_dir_all(p.parent().unwrap()).map_err(|e| e.to_string())?;
        std::fs::write(&p, cle).map_err(|e| e.to_string())?;
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            std::fs::set_permissions(&p, std::fs::Permissions::from_mode(0o600)).map_err(|e| e.to_string())?;
        }
        Ok(())
    }

    pub fn clear(service: &str, dossier: &Path) -> Result<(), String> {
        match std::fs::remove_file(chemin(service, dossier)) {
            Ok(()) => Ok(()),
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }
}

#[cfg(all(test, not(any(windows, target_os = "macos"))))]
mod tests {
    use super::*;

    #[test]
    fn enregistre_relit_et_efface_la_cle() {
        let base = std::env::temp_dir().join(format!("kit-secrets-{}", std::process::id()));
        let dossier = base.join("fr.loudevia.essai");
        assert!(enregistrer("fr.loudevia.essai", &dossier, "pas-une-cle").is_err());
        enregistrer("fr.loudevia.essai", &dossier, "sk-ant-test").unwrap();
        assert_eq!(store::get("fr.loudevia.essai", &dossier).unwrap().as_deref(), Some("sk-ant-test"));
        effacer("fr.loudevia.essai", &dossier).unwrap();
        assert_eq!(store::get("fr.loudevia.essai", &dossier).unwrap(), None);
        let _ = std::fs::remove_dir_all(base);
    }
}
