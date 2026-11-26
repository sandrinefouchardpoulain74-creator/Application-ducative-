// Fenêtre Windows de l'Application éducative : elle affiche index.html (dossier site/ produit par tools/site.sh).
// Aucun accès réseau, aucune commande système exposée à la page : tout fonctionne hors ligne.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("impossible de lancer l'Application éducative");
}
