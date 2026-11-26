// Fenêtre Windows de l'Application éducative : elle affiche index.html (dossier site/ produit par tools/site.sh).
// Onglet École (Pronote, Pawnote-LTS) : la page demande ici les requêtes HTTPS vers le serveur Pronote de
// l'établissement (aucun autre serveur) et la garde de ses données dans un coffre chiffré sur l'ordinateur.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use aes_gcm::aead::{Aead, KeyInit};
use aes_gcm::{Aes256Gcm, Nonce};
use base64::engine::general_purpose::STANDARD as B64;
use base64::Engine;
use rand::RngCore;
use serde::Serialize;
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::Mutex;
use std::time::Duration;
use tauri::Manager;

static VERROU: Mutex<()> = Mutex::new(());
const SERVICE: &str = "application-educative";
const COMPTE: &str = "ecole-coffre";

#[derive(Serialize)]
struct Reponse { statut: u16, entetes: String, corps: String }

/// Requête HTTPS vers Pronote (https uniquement). Redirections suivies seulement si la page le demande.
#[tauri::command]
async fn requete(methode: String, url: String, entetes: String, corps: String, suivre: bool) -> Result<Reponse, String> {
    if !url.starts_with("https://") { return Err("connexion non sécurisée refusée".into()); }
    let politique = if suivre { reqwest::redirect::Policy::limited(10) } else { reqwest::redirect::Policy::none() };
    let client = reqwest::Client::builder().redirect(politique).timeout(Duration::from_secs(30)).build().map_err(|e| e.to_string())?;
    let mut rb = if methode == "POST" { client.post(&url).body(corps) } else { client.get(&url) };
    let h: HashMap<String, String> = serde_json::from_str(if entetes.is_empty() { "{}" } else { &entetes }).unwrap_or_default();
    for (k, v) in h { rb = rb.header(k, v); }
    let r = rb.send().await.map_err(|_| "réseau indisponible".to_string())?;
    let statut = r.status().as_u16();
    let mut m: HashMap<String, String> = HashMap::new();
    for (k, v) in r.headers().iter() {
        let v = v.to_str().unwrap_or("").to_string();
        m.entry(k.as_str().to_lowercase()).and_modify(|e| { e.push_str(", "); e.push_str(&v); }).or_insert(v);
    }
    let corps = r.text().await.unwrap_or_default();
    Ok(Reponse { statut, entetes: serde_json::to_string(&m).unwrap_or_else(|_| "{}".into()), corps })
}

fn fichier(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let d = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    Ok(d.join("ecole.coffre"))
}

/// Clé AES-256 : créée au premier usage et gardée dans le Gestionnaire d'identification de Windows.
fn cle() -> Result<Aes256Gcm, String> {
    let e = keyring::Entry::new(SERVICE, COMPTE).map_err(|e| e.to_string())?;
    let brute = match e.get_password() {
        Ok(s) => B64.decode(s).map_err(|e| e.to_string())?,
        Err(_) => { let mut k = [0u8; 32]; rand::thread_rng().fill_bytes(&mut k); e.set_password(&B64.encode(k)).map_err(|e| e.to_string())?; k.to_vec() }
    };
    Aes256Gcm::new_from_slice(&brute).map_err(|e| e.to_string())
}

fn lire_tout(app: &tauri::AppHandle) -> HashMap<String, String> {
    let chiffre: HashMap<String, String> = std::fs::read_to_string(fichier(app).unwrap_or_default()).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    let mut clair = HashMap::new();
    if chiffre.is_empty() { return clair; }
    if let Ok(c) = cle() {
        for (nom, v) in chiffre {
            if let Ok(b) = B64.decode(v) {
                if b.len() > 12 { if let Ok(t) = c.decrypt(Nonce::from_slice(&b[..12]), &b[12..]) { if let Ok(s) = String::from_utf8(t) { clair.insert(nom, s); } } }
            }
        }
    }
    clair
}

#[tauri::command]
fn coffre_lire_tout(app: tauri::AppHandle) -> HashMap<String, String> { let _v = VERROU.lock(); lire_tout(&app) }

#[tauri::command]
fn coffre_sauver(app: tauri::AppHandle, nom: String, valeur: String) -> Result<(), String> {
    let _v = VERROU.lock();
    let f = fichier(&app)?;
    let mut chiffre: HashMap<String, String> = std::fs::read_to_string(&f).ok().and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    let c = cle()?;
    let mut n = [0u8; 12]; rand::thread_rng().fill_bytes(&mut n);
    let ct = c.encrypt(Nonce::from_slice(&n), valeur.as_bytes()).map_err(|e| e.to_string())?;
    let mut tout = n.to_vec(); tout.extend(ct);
    chiffre.insert(nom, B64.encode(tout));
    std::fs::write(&f, serde_json::to_string(&chiffre).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}

/// « Se déconnecter et tout effacer » : fichier chiffré et clé supprimés.
#[tauri::command]
fn coffre_effacer(app: tauri::AppHandle) {
    let _v = VERROU.lock();
    if let Ok(f) = fichier(&app) { let _ = std::fs::remove_file(f); }
    if let Ok(e) = keyring::Entry::new(SERVICE, COMPTE) { let _ = e.delete_credential(); }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![requete, coffre_lire_tout, coffre_sauver, coffre_effacer])
        .run(tauri::generate_context!())
        .expect("impossible de lancer l'Application éducative");
}
