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
  const cptCfg = () => { try { return Object.assign({ pseudo: "", id: "", token: "", ek: "", maj: 0 }, JSON.parse(localStorage.getItem(CPT) || "{}")); } catch (e) { return { pseudo: "", id: "", token: "", ek: "", maj: 0 }; } };
  const cptSet = o => { try { localStorage.setItem(CPT, JSON.stringify(Object.assign(cptCfg(), o))); } catch (e) {} };
  const cptConnecte = () => { const c = cptCfg(); return !!(c.token && c.ek); };
  // Diagnostic (surtout Windows) : dernière synchro réussie et dernière erreur, lisibles à l'écran et en console.
  let _syncErr = "";
  function _syncQuand(t) { if (!t) return "pas encore synchronisé"; const d = new Date(t), p = n => (n < 10 ? "0" : "") + n; const auj = new Date(); const mm = (d.toDateString() === auj.toDateString()) ? "aujourd'hui" : d.toLocaleDateString("fr-FR"); return mm + " à " + p(d.getHours()) + ":" + p(d.getMinutes()); }
  function syncEtatTxt() { const c = cptCfg(); return (_syncErr ? "⚠️ " + _syncErr + " · " : "") + "dernière synchro : " + _syncQuand(c.maj); }
  // Le chiffrement exige crypto.subtle (contexte sécurisé). On le vérifie pour échouer avec un message clair
  // plutôt qu'en silence, et pour garantir une dérivation de clé IDENTIQUE à Android (même WebCrypto).
  const _crypto = () => { if (!(typeof crypto !== "undefined" && crypto.subtle)) throw new Error("Le chiffrement n'est pas disponible sur cet appareil."); return crypto.subtle; };
  const _b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
  const _deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function _sha256hex(txt) { const h = await _crypto().digest("SHA-256", new TextEncoder().encode(txt)); return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, "0")).join(""); }
  async function _idPseudo(pseudo) { return _sha256hex("pseudo:" + String(pseudo).trim().toLowerCase()); }
  // Dérive de (mot de passe + sel) : 64 octets → 32 pour chiffrer, 32 pour authentifier.
  async function _derive(pw, saltB64) {
    const base = await _crypto().importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
    const bits = await _crypto().deriveBits({ name: "PBKDF2", salt: _deb64(saltB64), iterations: 310000, hash: "SHA-256" }, base, 512);
    const all = new Uint8Array(bits), ekRaw = all.slice(0, 32), akRaw = all.slice(32, 64);
    const authHash = _b64(await _crypto().digest("SHA-256", akRaw));
    return { ekRaw: _b64(ekRaw), authHash: authHash };
  }
  const _ekImport = ekB64 => _crypto().importKey("raw", _deb64(ekB64), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  async function _chiffrer(ekB64, texte) { const k = await _ekImport(ekB64), iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await _crypto().encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(texte)); const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return _b64(out); }
  async function _dechiffrer(ekB64, blobB64) { const k = await _ekImport(ekB64), raw = _deb64(blobB64); const pt = await _crypto().decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, k, raw.slice(12)); return new TextDecoder().decode(pt); }
  async function _api(path, body) {
    // On logge chaque appel (statut + éventuelle erreur) : indispensable pour diagnostiquer la synchro sur Windows
    // (console des DevTools) ; une panne réseau remonte une erreur CLAIRE au lieu d'échouer en silence.
    let r;
    try { r = await fetch(SERVER_URL.replace(/\/+$/, "") + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
    catch (e) { try { console.warn("[synchro] échec réseau", path, String(e && e.message || e)); } catch (_) {} throw Object.assign(new Error("Serveur injoignable (vérifie ta connexion Internet)."), { reseau: true }); }
    let data = {}; try { data = await r.json(); } catch (e) {}
    try { console.log("[synchro]", path, "→", r.status, data && data.erreur ? data.erreur : "ok"); } catch (_) {}
    return { status: r.status, ok: r.ok, data: data };
  }
  const MSG = { "pseudo-pris": "Ce pseudo est déjà pris, choisis-en un autre.", "compte-inconnu": "Aucun compte avec ce pseudo.", "mot-de-passe-incorrect": "Mot de passe incorrect.", "trop-de-tentatives": "Trop d'essais : réessaie dans quelques minutes.", "session-expiree": "Session expirée : reconnecte-toi." };
  const msgErr = e => MSG[e] || "Problème de connexion au serveur. Réessaie.";
  // ⚠️ SÉCURITÉ DES DONNÉES : si les données chiffrées déjà présentes sur le serveur ne peuvent PAS être lues avec
  // la clé actuelle (mot de passe/clé qui ne correspond pas à CES données), on NE POUSSE JAMAIS par-dessus : on
  // n'écrase pas des données qu'on ne sait pas déchiffrer (sinon la progression en ligne serait perdue).
  const ERR_CLE = "Mot de passe incorrect pour ces données : impossible de lire ta progression enregistrée en ligne. Elle n'a pas été modifiée. Reconnecte-toi avec le bon mot de passe, ou importe une sauvegarde.";
  const ERR_CLE_COURT = "mot de passe incorrect pour ces données (non écrasées)";
  // Applique le blob chiffré reçu du serveur. Retourne "ok" (appliqué), "vide" (aucun blob) ou "illisible"
  // (déchiffrement/lecture impossible ⇒ l'appelant NE DOIT PAS pousser, pour ne pas écraser le serveur).
  async function _appliquerBlob(ekB64, blob) {
    if (!blob) return "vide";
    let texte;
    try { texte = await _dechiffrer(ekB64, blob); }
    catch (e) { try { console.warn("[synchro] blob illisible (clé différente ?)", String(e && e.message || e)); } catch (_) {} return "illisible"; }
    try { importerSauvegarde(JSON.parse(texte)); return "ok"; }
    catch (e) { try { console.warn("[synchro] blob corrompu", String(e && e.message || e)); } catch (_) {} return "illisible"; }
  }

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
    // Données déjà en ligne illisibles avec cette clé : on NE termine PAS la connexion et on NE pousse PAS
    // (sinon on écraserait une progression qu'on ne sait pas déchiffrer). Serveur laissé intact, message clair.
    if (r.data.blob) {
      const etat = await _appliquerBlob(d.ekRaw, r.data.blob);
      if (etat === "illisible") throw new Error(ERR_CLE);
    }
    cptSet({ pseudo: pseudo, id: id, token: r.data.token, ek: d.ekRaw });
    await cptPousser();
  }
  async function cptDeconnexion() { const c = cptCfg(); if (c.token) { try { await _api("/c/logout", { token: c.token }); } catch (e) {} } try { localStorage.removeItem(CPT); } catch (e) {} }
  let _lastPushSig = null;   // signature du dernier contenu réellement poussé (hors horodatage « at »)
  async function cptPousser() {
    const c = cptCfg(); if (!cptConnecte()) return;
    const snap = donneesSauvegarde();
    const sig = JSON.stringify({ d: snap.data, a: snap.autres });   // contenu seul : « at » change à chaque appel, on l'ignore
    if (_lastPushSig !== null && sig === _lastPushSig) return;      // rien de neuf à envoyer : on évite un /c/push inutile
    const blob = await _chiffrer(c.ek, JSON.stringify(snap));
    const r = await _api("/c/push", { id: c.id, token: c.token, blob: blob });
    if (r.status === 401) { throw new Error(msgErr("session-expiree")); }
    if (!r.ok) throw new Error(msgErr(r.data.erreur));
    _lastPushSig = sig;
  }
  // Retourne "deconnecte" | "ok" | "vide" | "illisible".
  async function cptTirer() { const c = cptCfg(); if (!cptConnecte()) return "deconnecte"; const r = await _api("/c/pull", { id: c.id, token: c.token }); if (r.status === 401) throw new Error(msgErr("session-expiree")); if (!r.ok) throw new Error(msgErr(r.data.erreur)); return await _appliquerBlob(c.ek, r.data.blob); }
  async function cptSynchro() {
    const etat = await cptTirer();
    // Données en ligne illisibles avec la clé actuelle : on NE POUSSE PAS (ne pas écraser ce qu'on ne sait pas lire).
    if (etat === "illisible") { _syncErr = ERR_CLE_COURT; throw new Error(ERR_CLE); }
    await cptPousser(); _syncErr = ""; cptSet({ maj: Date.now() });
  }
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
  let _syncEnCours = false, _syncAtt = false, _lastSync = 0, _syncDebT = null, _syncForce = false;
  const COMPTES_PRETS = true;   // routes /c/* déployées sur le Worker
  function syncAuto() {
    if (!COMPTES_PRETS) return;
    if (!cptConnecte()) return;
    _lastSync = Date.now();
    if (_syncEnCours) { _syncAtt = true; return; }
    _syncEnCours = true;
    cptSynchro().catch(function (e) { _syncErr = (e && e.message) || String(e); }).then(function () {
      _syncEnCours = false;
      // Rafraîchit l'état affiché dans Réglages si on y est (sans recharger l'écran).
      var q = (typeof $ === "function") && $("syQuand"); if (q) q.textContent = syncEtatTxt();
      if (_syncAtt) { _syncAtt = false; syncAuto(); }
    });
  }
  // Anti-rebond : regroupe les déclencheurs rapprochés (focus + visibilitychange qui partent ensemble, bascules
  // de fenêtre répétées) en UNE seule synchro. Sans vrai changement de données (`force`), on ne relance pas une
  // synchro automatique plus d'une fois toutes les 30 s — c'est ce qui évitait des dizaines de /c/pull inutiles.
  function syncPlanifier(force) {
    if (!COMPTES_PRETS || !cptConnecte()) return;
    if (force) _syncForce = true;
    clearTimeout(_syncDebT);
    _syncDebT = setTimeout(function () {
      if (!_syncForce && Date.now() - _lastSync < 30000) return;
      _syncForce = false;
      syncAuto();
    }, 900);
  }

  // --- Réglages › Synchronisation ---
  function syncSection() {
    if (!COMPTES_PRETS) return "";
    const c = cptCfg(), co = cptConnecte();
    return '<section class="set-sec"><h2 class="eyebrow">Synchronisation (mon compte)</h2><div class="qcard set-card">' +
      '<div class="set-note">Facultatif : connecte-toi pour retrouver ta progression sur tous tes appareils.<details class="info-i"><summary aria-label="En savoir plus">ⓘ</summary><span>Avec un <b>e-mail ou pseudo + mot de passe</b>. Ta progression est <b>chiffrée sur l\'appareil</b> ; le serveur ne peut jamais la lire, et aucune donnée Pronote n\'est jamais envoyée.</span></details></div>' +
      (co
        ? '<p><b>Connecté en tant que ' + esc(c.pseudo) + '</b></p><p class="muted" id="syQuand">' + esc(syncEtatTxt()) + '</p><div id="syEtat" aria-live="polite"></div>' +
          '<div class="set-note">Tes progrès se synchronisent tout seuls. Pour fusionner avec un autre appareil, connecte-toi au <b>même compte</b> dessus.</div>' +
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
    const guide = m => /déjà pris/i.test(m) ? m + " Si c'est TON compte, utilise plutôt « Se connecter »." : /Aucun compte/i.test(m) ? m + " Vérifie l'orthographe, ou utilise « Créer un compte »." : m;
    if ($("syReg")) $("syReg").onclick = () => { etat("Création du compte…"); cptCreer($("syPseudo").value, $("syPw").value).then(() => { etat("Compte créé ✓"); viewReglages(); }, e => etat(guide(e.message || String(e)))); };
    if ($("syLogin")) $("syLogin").onclick = () => { etat("Connexion…"); cptConnexion($("syPseudo").value, $("syPw").value).then(() => { etat("Connecté ✓"); viewReglages(); }, e => etat(guide(e.message || String(e)))); };
    if ($("syNow")) $("syNow").onclick = () => { etat("Synchronisation…"); cptSynchro().then(() => { etat("À jour ✓"); const q = $("syQuand"); if (q) q.textContent = syncEtatTxt(); }, e => etat(e.message || String(e))); };
    if ($("syMdp")) $("syMdp").onclick = () => { const n = (prompt("Nouveau mot de passe (6 caractères minimum) :") || ""); if (!n) return; etat("Changement…"); cptChangerMdp(n).then(() => etat("Mot de passe changé ✓"), e => etat(e.message || String(e))); };
    if ($("syOut")) $("syOut").onclick = () => { if (!confirm("Se déconnecter sur cet appareil ? (Ta progression reste sur l'appareil.)")) return; etat("Déconnexion…"); cptDeconnexion().then(() => viewReglages(), () => viewReglages()); };
    if ($("sySuppr")) $("sySuppr").onclick = () => { if (!confirm("Supprimer définitivement ton compte et tes données sur le serveur ? (La progression locale reste sur cet appareil.)")) return; cptSupprimer().then(() => viewReglages()); };
  }
  // Déclencheurs de synchro (identiques sur Android ET Windows) : au démarrage (shell.js, une seule fois) + après
  // chaque activité (bump, shell.js) + quand on revient sur l'appli. Ces retours au premier plan passent par
  // l'anti-rebond : focus et visibilitychange partent souvent ensemble, et la fenêtre peut reprendre le focus
  // des dizaines de fois — on n'en fait qu'une synchro, throttlée, et sans /c/push si rien n'a changé.
  try {
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") syncPlanifier(false); });
    window.addEventListener("focus", function () { syncPlanifier(false); });
  } catch (e) {}
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__SYNC = { url: SERVER_URL, cfg: cptCfg, connecte: cptConnecte, creer: cptCreer, connexion: cptConnexion, deconnexion: cptDeconnexion, synchro: cptSynchro, pousser: cptPousser, tirer: cptTirer, changerMdp: cptChangerMdp, supprimer: cptSupprimer, idPseudo: _idPseudo, etatTxt: syncEtatTxt };
  /*TEST-DEV-FIN*/
