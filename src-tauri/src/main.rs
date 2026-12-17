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
use tauri::{Emitter, Manager, WebviewUrl, WebviewWindowBuilder};

static VERROU: Mutex<()> = Mutex::new(());
const SERVICE: &str = "application-educative";
const COMPTE: &str = "ecole-coffre";

// Liste blanche de la commande `requete` : seuls ces hôtes sont joignables, plus l'hôte Pronote de l'établissement
// enregistré au moment de la connexion (voir `ecole_hote`). Tout le reste est refusé.
static HOTES: Mutex<Vec<String>> = Mutex::new(Vec::new());
// Infrastructure officielle toujours autorisée : Pronote hébergé (index-education.net), EduConnect / GAR / services
// publics (education.gouv.fr, education.fr, api.gouv.fr) et le serveur de synchro de l'appli.
const HOTES_SUFFIXES: &[&str] = &["index-education.net", "education.gouv.fr", "education.fr", "api.gouv.fr"];
const HOTES_EXACTS: &[&str] = &["lively-feather-1f7a.sandrine-fouchardpoulain74.workers.dev"];

// Une adresse IP interne / privée / loopback ne doit jamais être jointe (anti-SSRF).
fn ip_interne(ip: std::net::IpAddr) -> bool {
    use std::net::IpAddr;
    match ip {
        IpAddr::V4(a) => a.is_loopback() || a.is_private() || a.is_link_local() || a.is_unspecified()
            || a.is_broadcast() || a.is_multicast() || a.octets()[0] == 0
            || (a.octets()[0] == 100 && (a.octets()[1] & 0xc0) == 64), // 100.64/10 (CGNAT)
        IpAddr::V6(a) => {
            if a.is_loopback() || a.is_unspecified() || a.is_multicast() { return true; }
            let s = a.segments();
            if (s[0] & 0xffc0) == 0xfe80 { return true; } // lien-local fe80::/10
            if (s[0] & 0xfe00) == 0xfc00 { return true; } // unique-local fc00::/7
            if let Some(v4) = a.to_ipv4_mapped() { return ip_interne(std::net::IpAddr::V4(v4)); }
            false
        }
    }
}
// Nom d'hôte interne / non qualifié (localhost, .local, intranet…) : refusé.
fn hote_interne(host: &str) -> bool {
    let h = host.trim_end_matches('.').to_lowercase();
    if h.is_empty() { return true; }
    if let Ok(ip) = h.parse::<std::net::IpAddr>() { return ip_interne(ip); }
    if !h.contains('.') { return true; }
    if h == "localhost" { return true; }
    [".local", ".internal", ".lan", ".intranet", ".home", ".home.arpa", ".localhost"]
        .iter().any(|suf| h.ends_with(suf))
}
fn hote_autorise(host: &str) -> bool {
    let h = host.trim_end_matches('.').to_lowercase();
    if HOTES_EXACTS.iter().any(|x| h == *x) { return true; }
    if HOTES_SUFFIXES.iter().any(|s| h == *s || h.ends_with(&format!(".{}", s))) { return true; }
    HOTES.lock().map(|v| v.iter().any(|x| *x == h)).unwrap_or(false)
}
// Le nom est-il résolu vers une IP interne ? (bloque le rebinding DNS vers le réseau local)
fn resout_interne(host: &str) -> bool {
    use std::net::ToSocketAddrs;
    match (host, 443u16).to_socket_addrs() {
        Ok(addrs) => addrs.into_iter().any(|sa| ip_interne(sa.ip())),
        Err(_) => false, // échec de résolution : l'allowlist gère déjà l'accès, on ne bloque pas ici
    }
}

/// Enregistre l'hôte Pronote de l'établissement (appelé au moment où l'élève choisit son établissement),
/// pour l'autoriser dans `requete` sans ouvrir la porte à des adresses quelconques.
#[tauri::command]
fn ecole_hote(host: String) {
    let h = host.trim().trim_end_matches('.').to_lowercase();
    if h.is_empty() || hote_interne(&h) || h.parse::<std::net::IpAddr>().is_ok() { return; }
    if let Ok(mut v) = HOTES.lock() { if v.len() < 32 && !v.iter().any(|x| *x == h) { v.push(h); } }
}

#[derive(Serialize)]
struct Reponse { statut: u16, entetes: String, corps: String }

/// Requête HTTPS vers Pronote (https uniquement) + liste blanche d'hôtes + blocage des adresses internes (SSRF).
/// Redirections suivies seulement si la page le demande.
#[tauri::command]
async fn requete(methode: String, url: String, entetes: String, corps: String, suivre: bool) -> Result<Reponse, String> {
    if !url.starts_with("https://") { return Err("connexion non sécurisée refusée".into()); }
    let hh = tauri::Url::parse(&url).ok().and_then(|u| u.host_str().map(|s| s.to_string())).unwrap_or_default();
    if hh.is_empty() || hote_interne(&hh) { return Err("adresse refusée".into()); }
    if !hote_autorise(&hh) { return Err("hôte non autorisé".into()); }
    if resout_interne(&hh) { return Err("adresse interne refusée".into()); }
    // Les redirections ne doivent jamais mener vers une adresse interne (SSRF via 3xx).
    let max = if suivre { 10usize } else { 0usize };
    let politique = reqwest::redirect::Policy::custom(move |attempt| {
        if attempt.previous().len() >= max { return attempt.stop(); }
        let interne = attempt.url().host_str().map(hote_interne).unwrap_or(true);
        if interne { attempt.error("redirection vers une adresse interne refusée") } else { attempt.follow() }
    });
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

#[derive(Clone, Serialize)]
struct EntRetour { id: String, payload: String, err: Option<String> }

fn hote(u: &str) -> String {
    tauri::Url::parse(u).ok().and_then(|x| x.host_str().map(|h| h.to_string())).unwrap_or_default()
}

// Script injecté dans la fenêtre ENT (page officielle de l'établissement). Il n'agit QUE sur le domaine Pronote :
// il ouvre la page de l'appli mobile puis y lit le « jetonConnexionAppliMobile ». Il ne touche jamais la page de
// l'ENT où l'élève tape ses identifiants. Le jeton est renvoyé par une navigation vers une URL locale factice
// (interceptée par on_navigation et jamais émise sur le réseau) — comme le fait la version Android.
const SCRIPT: &str = r#"(function(){try{
if(window.top!==window.self)return;
var H="__HOST__",B="__BASE__",S="__SENT__";
if(location.host!==H)return;
if(location.href.indexOf("mobile.eleve.html")===-1){
  if(!sessionStorage.getItem("__entredir")){sessionStorage.setItem("__entredir","1");location.replace(B+"/mobile.eleve.html?fd=1&login=true");}
  return;
}
if(window.__entScan)return;window.__entScan=1;
var n=0,t=setInterval(function(){n++;try{
var h=document.documentElement.outerHTML;
var j=h.match(/jetonConnexionAppliMobile"?\s*:\s*"([^"]+)"/);
var l=h.match(/"identifiant(?:Nav)?"?\s*:\s*"([^"]+)"/);
if(j){clearInterval(t);var p=JSON.stringify({token:j[1],username:l?l[1]:"",navigatorIdentifier:""});location.href=S+encodeURIComponent(p);return;}
}catch(e){}
if(n>120){clearInterval(t);location.href=S+encodeURIComponent("");}
},400);
}catch(e){}})();"#;

/// Connexion par ENT / ÉduConnect sur PC : ouvre la page officielle de l'ENT dans une fenêtre dédiée.
/// L'élève s'authentifie directement sur la page de l'ENT ; l'appli ne voit ni ne garde ses identifiants.
/// Une fois l'ENT redirigé vers Pronote, on charge la page de l'appli mobile et on en lit le jeton de connexion,
/// renvoyé à la page principale par l'événement « ent-retour ».
#[tauri::command]
fn ouvrir_ent(app: tauri::AppHandle, id: String, cas: String, base: String) -> Result<(), String> {
    let base = base.trim_end_matches('/').to_string();
    let host = hote(&base);
    if host.is_empty() || hote_interne(&host) { return Err("adresse Pronote invalide".into()); }
    let cas_url = tauri::Url::parse(&cas).map_err(|_| "adresse ENT invalide".to_string())?;
    if cas_url.scheme() != "https" { return Err("connexion ENT non sécurisée refusée".into()); }
    if cas_url.host_str().map(hote_interne).unwrap_or(true) { return Err("adresse ENT refusée".into()); }
    let sentinelle = "https://ent-jeton.local/?p=";
    let script = SCRIPT.replace("__HOST__", &host).replace("__BASE__", &base).replace("__SENT__", sentinelle);

    // Une éventuelle fenêtre ENT restée ouverte est refermée d'abord.
    if let Some(w) = app.get_webview_window("ent") { let _ = w.close(); }

    let app_nav = app.clone();
    let id_nav = id.clone();
    let win = WebviewWindowBuilder::new(&app, "ent", WebviewUrl::External(cas_url))
        .title("Connexion ENT — page officielle de ton établissement")
        .inner_size(480.0, 760.0)
        .initialization_script(&script)
        .on_navigation(move |u| {
            if u.host_str() == Some("ent-jeton.local") {
                let payload = u.query_pairs().find(|(k, _)| k == "p").map(|(_, v)| v.into_owned()).unwrap_or_default();
                let err = if payload.is_empty() { Some("non reconnu".to_string()) } else { None };
                let _ = app_nav.emit("ent-retour", EntRetour { id: id_nav.clone(), payload, err });
                if let Some(w) = app_nav.get_webview_window("ent") { let _ = w.close(); }
                return false; // on annule cette navigation : rien ne part sur le réseau
            }
            true
        })
        .build()
        .map_err(|e| e.to_string())?;

    // Fermeture par l'élève => « annulé ». Après un succès la fenêtre est déjà fermée et l'écouteur JS (once) a
    // déjà reçu le jeton : cet « annulé » tardif est alors sans effet.
    let app_close = app.clone();
    let id_close = id.clone();
    win.on_window_event(move |ev| {
        if let tauri::WindowEvent::Destroyed = ev {
            let _ = app_close.emit("ent-retour", EntRetour { id: id_close.clone(), payload: String::new(), err: Some("annulé".into()) });
        }
    });
    Ok(())
}

// Synthèse vocale hors ligne : on appelle le binaire local Piper (dossier voix/piper, livré avec
// l'appli) avec l'un des deux modèles embarqués (français ou anglais). Le texte arrive par l'entrée
// standard, Piper écrit un WAV temporaire, qu'on renvoie en base64. Aucun réseau. En cas d'échec,
// la page bascule d'elle-même sur la voix du système.
static VOIX_NUM: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(0);

#[tauri::command]
fn voix_synth(app: tauri::AppHandle, text: String, lang: String, speed: f32) -> Result<String, String> {
    use std::io::Write;
    let texte = text.trim();
    if texte.is_empty() { return Err("texte vide".into()); }
    let res = |p: &str| app.path().resolve(p, tauri::path::BaseDirectory::Resource).map_err(|e| e.to_string());
    let piper = res("voix/piper/piper.exe")?;
    let dossier = piper.parent().ok_or("dossier piper introuvable")?.to_path_buf();
    let anglais = lang.to_lowercase().starts_with("en");
    let modele = res(if anglais { "voix/fr-en/en_GB-cori-high.onnx" } else { "voix/fr-en/fr_FR-upmc-medium.onnx" })?;
    // Piper : length_scale > 1 ralentit, < 1 accélère ; on inverse donc la vitesse demandée.
    let v = if speed.is_finite() && speed > 0.1 { speed } else { 1.0 };
    let length_scale = (1.0_f32 / v).clamp(0.4, 2.5);

    let n = VOIX_NUM.fetch_add(1, std::sync::atomic::Ordering::Relaxed);
    let mut sortie = std::env::temp_dir();
    sortie.push(format!("voixn_{}_{}.wav", std::process::id(), n));

    let mut cmd = std::process::Command::new(&piper);
    cmd.arg("--model").arg(&modele)
        .arg("--output_file").arg(&sortie)
        .arg("--espeak_data").arg(dossier.join("espeak-ng-data"))
        .arg("--length_scale").arg(format!("{:.3}", length_scale))
        .current_dir(&dossier) // Piper trouve ainsi ses DLL et ses données espeak-ng
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW : pas de fenêtre console qui clignote
    }
    let mut enfant = cmd.spawn().map_err(|e| e.to_string())?;
    enfant.stdin.take().ok_or("stdin")?.write_all(texte.as_bytes()).map_err(|e| e.to_string())?;
    // stdin refermé ci-dessus (fin de portée) => Piper reçoit EOF et synthétise.
    let etat = enfant.wait().map_err(|e| e.to_string())?;
    if !etat.success() {
        let _ = std::fs::remove_file(&sortie);
        return Err("échec de la synthèse Piper".into());
    }
    let octets = std::fs::read(&sortie).map_err(|e| e.to_string())?;
    let _ = std::fs::remove_file(&sortie);
    if octets.is_empty() { return Err("audio vide".into()); }
    Ok(B64.encode(octets))
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![requete, ecole_hote, coffre_lire_tout, coffre_sauver, coffre_effacer, ouvrir_ent, voix_synth])
        .run(tauri::generate_context!())
        .expect("impossible de lancer l'Application éducative");
}
