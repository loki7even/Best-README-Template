//! Briques communes aux logiciels Tauri de Lounes : appel à Claude (`claude.rs`) et clé dans le coffre du système (`secrets.rs`).
//! Ce crate sert à les tester ; chaque logiciel copie les deux fichiers dans `src-tauri/src/`.

pub mod claude;
pub mod secrets;
