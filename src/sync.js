  // =====================================================================
  //  SYNCHRONISATION À COMPTE (pseudo + mot de passe), CHIFFRÉE DE BOUT EN BOUT, FACULTATIVE.
  //  On se connecte sur n'importe quel appareil → toute la progression revient (fusionnée), sans clé ni QR ni URL.
  //  Le mot de passe ne quitte JAMAIS l'appareil : il dérive (PBKDF2) deux secrets — une clé de chiffrement (reste
  //  sur l'appareil) et une clé d'authentification (seule son empreinte est envoyée). Le serveur ne garde que du
  //  CHIFFRÉ : il ne peut pas lire la progression. Aucun email, aucun nom, aucune donnée Pronote. Adresse câblée.
  //  ⚠️ Mot de passe oublié = données chiffrées perdues (aucune récupération possible) → garde une sauvegarde via
  //  Réglages › Sauvegarde (Export/Import). La session (pseudo + jeton + clé) reste sur l'appareil pour marcher hors ligne.
  // =====================================================================
  const SERVER_URL = "https://lively-feather-1f7a.sandrine-fouchardpoulain74.workers.dev";   // modifiable par le développeur
  const CPT = "jeux-compte";
  const cptCfg = () => { try { return Object.assign({ pseudo: "", id: "", token: "", ek: "" }, JSON.parse(localStorage.getItem(CPT) || "{}")); } catch (e) { return { pseudo: "", id: "", token: "", ek: "" }; } };
  const cptSet = o => { try { localStorage.setItem(CPT, JSON.stringify(Object.assign(cptCfg(), o))); } catch (e) {} };
  const cptConnecte = () => { const c = cptCfg(); return !!(c.token && c.ek); };
  const _b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
  const _deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function _sha256hex(txt) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)); return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, "0")).join(""); }
  async function _idPseudo(pseudo) { return _sha256hex("pseudo:" + String(pseudo).trim().toLowerCase()); }
  // Dérive de (mot de passe + sel) : 64 octets → 32 pour chiffrer, 32 pour authentifier.
  async function _derive(pw, saltB64) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: _deb64(saltB64), iterations: 310000, hash: "SHA-256" }, base, 512);
    const all = new Uint8Array(bits), ekRaw = all.slice(0, 32), akRaw = all.slice(32, 64);
    const authHash = _b64(await crypto.subtle.digest("SHA-256", akRaw));
    return { ekRaw: _b64(ekRaw), authHash: authHash };
  }
  const _ekImport = ekB64 => crypto.subtle.importKey("raw", _deb64(ekB64), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  async function _chiffrer(ekB64, texte) { const k = await _ekImport(ekB64), iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(texte)); const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return _b64(out); }
  async function _dechiffrer(ekB64, blobB64) { const k = await _ekImport(ekB64), raw = _deb64(blobB64); const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, k, raw.slice(12)); return new TextDecoder().decode(pt); }
  async function _api(path, body) {
    const r = await fetch(SERVER_URL.replace(/\/+$/, "") + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let data = {}; try { data = await r.json(); } catch (e) {}
    return { status: r.status, ok: r.ok, data: data };
  }
  const MSG = { "pseudo-pris": "Ce pseudo est déjà pris, choisis-en un autre.", "compte-inconnu": "Aucun compte avec ce pseudo.", "mot-de-passe-incorrect": "Mot de passe incorrect.", "trop-de-tentatives": "Trop d'essais : réessaie dans quelques minutes.", "session-expiree": "Session expirée : reconnecte-toi." };
  const msgErr = e => MSG[e] || "Problème de connexion au serveur. Réessaie.";

  async function cptCreer(pseudo, pw) {
    pseudo = String(pseudo).trim(); if (pseudo.length < 2) throw new Error("Choisis un pseudo (2 caractères minimum).");
    if (String(pw).length < 6) throw new Error("Mot de passe trop court (6 caractères minimum).");
    const id = await _idPseudo(pseudo), salt = _b64(crypto.getRandomValues(new Uint8Array(16))), d = await _derive(pw, salt);
    const blob = await _chiffrer(d.ekRaw, JSON.stringify(donneesSauvegarde()));
    const r = await _api("/c/register", { id: id, salt: salt, authHash: d.authHash, blob: blob });
    if (!r.ok) throw new Error(msgErr(r.data.erreur));
    cptSet({ pseudo: pseudo, id: id, token: r.data.token, ek: d.ekRaw });
  }
  async function cptConnexion(pseudo, pw) {
    pseudo = String(pseudo).trim();
    const id = await _idPseudo(pseudo);
    const s = await _api("/c/salt", { id: id }); if (!s.ok) throw new Error(msgErr(s.data.erreur));
    const d = await _derive(pw, s.data.salt);
    const r = await _api("/c/login", { id: id, authHash: d.authHash }); if (!r.ok) throw new Error(msgErr(r.data.erreur));
    cptSet({ pseudo: pseudo, id: id, token: r.data.token, ek: d.ekRaw });
    if (r.data.blob) { try { importerSauvegarde(JSON.parse(await _dechiffrer(d.ekRaw, r.data.blob))); } catch (e) {} }
    await cptPousser();
  }
  async function cptDeconnexion() { const c = cptCfg(); if (c.token) { try { await _api("/c/logout", { token: c.token }); } catch (e) {} } try { localStorage.removeItem(CPT); } catch (e) {} }
  async function cptPousser() { const c = cptCfg(); if (!cptConnecte()) return; const blob = await _chiffrer(c.ek, JSON.stringify(donneesSauvegarde())); const r = await _api("/c/push", { id: c.id, token: c.token, blob: blob }); if (r.status === 401) { throw new Error(msgErr("session-expiree")); } if (!r.ok) throw new Error(msgErr(r.data.erreur)); }
  async function cptTirer() { const c = cptCfg(); if (!cptConnecte()) return false; const r = await _api("/c/pull", { id: c.id, token: c.token }); if (r.status === 401) throw new Error(msgErr("session-expiree")); if (!r.ok) throw new Error(msgErr(r.data.erreur)); if (r.data.blob) { try { importerSauvegarde(JSON.parse(await _dechiffrer(c.ek, r.data.blob))); } catch (e) {} } return true; }
  async function cptSynchro() { await cptTirer(); await cptPousser(); }
  async function cptChangerMdp(nouveau) {
    const c = cptCfg(); if (!cptConnecte()) throw new Error("Connecte-toi d'abord."); if (String(nouveau).length < 6) throw new Error("Mot de passe trop court (6 caractères minimum).");
    const salt = _b64(crypto.getRandomValues(new Uint8Array(16))), d = await _derive(nouveau, salt);
    const blob = await _chiffrer(d.ekRaw, JSON.stringify(donneesSauvegarde()));
    const r = await _api("/c/password", { id: c.id, token: c.token, salt: salt, authHash: d.authHash, blob: blob });
    if (!r.ok) throw new Error(msgErr(r.data.erreur));
    cptSet({ ek: d.ekRaw, token: r.data.token || c.token });   // le serveur fait tourner le jeton (coupe les autres appareils)
  }
  async function cptSupprimer() { const c = cptCfg(); if (cptConnecte()) { try { await _api("/c/delete", { id: c.id, token: c.token }); } catch (e) {} } await cptDeconnexion(); }
  // Synchro automatique (à l'ouverture et après chaque activité), silencieuse et hors-ligne-compatible.
  // Activée : le Worker expose les routes de compte (/c/*). Si le serveur est injoignable (hors ligne),
  // les requêtes échouent silencieusement et la progression reste locale sur l'appareil.
  let _syncEnCours = false, _syncAtt = false;
  const COMPTES_PRETS = true;   // routes /c/* déployées sur le Worker
  function syncAuto() {
    if (!COMPTES_PRETS) return;
    if (!cptConnecte()) return;
    if (_syncEnCours) { _syncAtt = true; return; }
    _syncEnCours = true;
    cptSynchro().catch(function () {}).then(function () { _syncEnCours = false; if (_syncAtt) { _syncAtt = false; syncAuto(); } });
  }

  // --- Réglages › Synchronisation ---
  function syncSection() {
    if (!COMPTES_PRETS) return "";
    const c = cptCfg(), co = cptConnecte();
    return '<section class="set-sec"><h2 class="eyebrow">Synchronisation (mon compte)</h2><div class="qcard set-card">' +
      '<div class="set-note">Facultatif : connecte-toi pour retrouver ta progression sur tous tes appareils.<details class="info-i"><summary aria-label="En savoir plus">ⓘ</summary><span>Avec un <b>e-mail ou pseudo + mot de passe</b>. Ta progression est <b>chiffrée sur l\'appareil</b> ; le serveur ne peut jamais la lire, et aucune donnée Pronote n\'est jamais envoyée.</span></details></div>' +
      (co
        ? '<p><b>Connecté : ' + esc(c.pseudo) + '</b></p><div id="syEtat" aria-live="polite"></div>' +
          '<div class="sc-btns"><button class="btn" id="syNow" type="button">Synchroniser maintenant</button></div>' +
          '<div class="sc-btns"><button class="btn alt" id="syMdp" type="button">Changer de mot de passe</button><button class="btn alt" id="syOut" type="button">Se déconnecter</button></div>' +
          '<div class="sc-btns"><button class="btn danger" id="sySuppr" type="button">Supprimer mon compte et mes données</button></div>'
        : '<label class="rv-l rv-full">E-mail ou pseudo<input id="syPseudo" maxlength="64" autocomplete="username" placeholder="ex. Micah74 ou micah@mail.fr"></label>' +
          '<label class="rv-l rv-full">Mot de passe<input id="syPw" type="password" autocomplete="current-password"></label>' +
          '<div class="sc-btns"><button class="btn" id="syLogin" type="button">Se connecter</button><button class="btn alt" id="syReg" type="button">Créer un compte</button></div>' +
          '<div class="set-note">⚠️ Si tu oublies ton mot de passe, il n\'est pas récupérable.<details class="info-i"><summary aria-label="En savoir plus">ⓘ</summary><span>Sans e-mail vérifié, tes données chiffrées seraient perdues. Garde ton <b>Export de progression</b> (Réglages › Sauvegarde) comme sauvegarde.</span></details></div>' +
          '<div id="syEtat" aria-live="polite"></div>') +
      '</div></section>';
  }
  function brancherSync() {
    const etat = t => { const b = $("syEtat"); if (b) b.innerHTML = t ? '<p class="' + (/…|incorrect|pris|inconnu|perdu|expir|court|Choisis|Problème|tentatives/i.test(t) ? "rv-vide" : "muted") + '">' + esc(t) + '</p>' : ""; };
    if ($("syReg")) $("syReg").onclick = () => { etat("Création du compte…"); cptCreer($("syPseudo").value, $("syPw").value).then(() => { etat("Compte créé ✓"); viewReglages(); }, e => etat(e.message || String(e))); };
    if ($("syLogin")) $("syLogin").onclick = () => { etat("Connexion…"); cptConnexion($("syPseudo").value, $("syPw").value).then(() => { etat("Connecté ✓"); viewReglages(); }, e => etat(e.message || String(e))); };
    if ($("syNow")) $("syNow").onclick = () => { etat("Synchronisation…"); cptSynchro().then(() => etat("À jour ✓"), e => etat(e.message || String(e))); };
    if ($("syMdp")) $("syMdp").onclick = () => { const n = (prompt("Nouveau mot de passe (6 caractères minimum) :") || ""); if (!n) return; etat("Changement…"); cptChangerMdp(n).then(() => etat("Mot de passe changé ✓"), e => etat(e.message || String(e))); };
    if ($("syOut")) $("syOut").onclick = () => { if (!confirm("Se déconnecter sur cet appareil ? (Ta progression reste sur l'appareil.)")) return; etat("Déconnexion…"); cptDeconnexion().then(() => viewReglages(), () => viewReglages()); };
    if ($("sySuppr")) $("sySuppr").onclick = () => { if (!confirm("Supprimer définitivement ton compte et tes données sur le serveur ? (La progression locale reste sur cet appareil.)")) return; cptSupprimer().then(() => viewReglages()); };
  }
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__SYNC = { url: SERVER_URL, cfg: cptCfg, connecte: cptConnecte, creer: cptCreer, connexion: cptConnexion, deconnexion: cptDeconnexion, synchro: cptSynchro, pousser: cptPousser, tirer: cptTirer, changerMdp: cptChangerMdp, supprimer: cptSupprimer, idPseudo: _idPseudo };
  /*TEST-DEV-FIN*/
