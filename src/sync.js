  // =====================================================================
  //  SYNCHRONISATION ENTRE APPAREILS (point 13) — CHIFFRÉE DE BOUT EN BOUT, FACULTATIVE, DÉSACTIVÉE PAR DÉFAUT.
  //  La progression est chiffrée sur l'appareil (AES-GCM) AVANT l'envoi, et rangée sous un identifiant = SHA-256(clé).
  //  La clé secrète (256 bits) n'est JAMAIS envoyée au serveur ; elle se partage une seule fois entre tes appareils
  //  par QR code (clé + adresse du serveur) ou par code à 6 chiffres (qui chiffre la clé, à usage unique, 10 min).
  //  Le serveur ne stocke que du chiffré. Rien de scolaire ni de Pronote n'y est envoyé.
  //  La config de synchro (clé comprise) est un SECRET : elle n'est PAS incluse dans l'export de progression.
  // =====================================================================
  const SYNC = "jeux-sync";
  const syncCfg = () => { try { return Object.assign({ url: "", cle: "", on: false }, JSON.parse(localStorage.getItem(SYNC) || "{}")); } catch (e) { return { url: "", cle: "", on: false }; } };
  const syncSet = o => { try { localStorage.setItem(SYNC, JSON.stringify(Object.assign(syncCfg(), o))); } catch (e) {} };
  // --- Crypto (Web Crypto) ---
  const _b64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)));
  const _deb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  function syncGenCle() { return _b64(crypto.getRandomValues(new Uint8Array(32))); }
  const _cleAES = cleB64 => crypto.subtle.importKey("raw", _deb64(cleB64), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  async function syncId(cleB64) { const h = await crypto.subtle.digest("SHA-256", _deb64(cleB64)); return Array.from(new Uint8Array(h), b => b.toString(16).padStart(2, "0")).join(""); }
  async function syncChiffrer(cleB64, texte) {
    const k = await _cleAES(cleB64), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(texte));
    const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return _b64(out);
  }
  async function syncDechiffrer(cleB64, blobB64) {
    const k = await _cleAES(cleB64), raw = _deb64(blobB64);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, k, raw.slice(12));
    return new TextDecoder().decode(pt);
  }
  // Clé dérivée d'un code à 6 chiffres (pour l'appairage) : PBKDF2.
  async function _cleDePin(pin, saltB64) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: _deb64(saltB64), iterations: 100000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function syncChiffrerPin(pin, texte) {
    const salt = crypto.getRandomValues(new Uint8Array(16)), k = await _cleDePin(pin, _b64(salt)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(texte));
    return _b64(salt) + "." + _b64(iv) + "." + _b64(new Uint8Array(ct));
  }
  async function syncDechiffrerPin(pin, s) {
    const p = s.split("."), k = await _cleDePin(pin, p[0]);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: _deb64(p[1]) }, k, _deb64(p[2]));
    return new TextDecoder().decode(pt);
  }
  // --- Réseau (vers le Worker) ---
  function syncFetch(path, opts) { const u = syncCfg().url; if (!u) return Promise.reject(new Error("Adresse du serveur manquante.")); return fetch(u.replace(/\/+$/, "") + path, opts); }
  // --- Opérations de synchro ---
  async function syncPousser() {
    const c = syncCfg(); if (!c.cle) throw new Error("Aucune clé.");
    const blob = await syncChiffrer(c.cle, JSON.stringify(donneesSauvegarde()));
    const r = await syncFetch("/b/" + await syncId(c.cle), { method: "PUT", body: blob });
    if (!r.ok) throw new Error("Envoi refusé par le serveur.");
  }
  async function syncTirer() {
    const c = syncCfg(); if (!c.cle) throw new Error("Aucune clé.");
    const r = await syncFetch("/b/" + await syncId(c.cle));
    if (r.status === 404) return false; if (!r.ok) throw new Error("Lecture refusée.");
    const blob = await r.text(); if (!blob) return false;
    importerSauvegarde(JSON.parse(await syncDechiffrer(c.cle, blob)));
    return true;
  }
  async function syncMaintenant() { await syncTirer(); await syncPousser(); }   // on récupère + fusionne, puis on renvoie le résultat fusionné
  // Synchro automatique (si activée) : à l'ouverture et après l'enregistrement, sans bloquer.
  let _syncEnCours = false, _syncAtt = false;
  function syncAuto() {
    const c = syncCfg(); if (!c.on || !c.url || !c.cle) return;
    if (_syncEnCours) { _syncAtt = true; return; }
    _syncEnCours = true;
    syncMaintenant().catch(function () {}).then(function () { _syncEnCours = false; if (_syncAtt) { _syncAtt = false; syncAuto(); } });
  }
  // --- Appairage ---
  async function syncLierCreerCode() {   // appareil A : choisit un code, dépose la clé chiffrée par ce code
    const c = syncCfg(); if (!c.cle) { c.cle = syncGenCle(); syncSet({ cle: c.cle }); }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const blob = await syncChiffrerPin(code, c.cle);
    const r = await syncFetch("/p/" + code, { method: "PUT", body: blob });
    if (!r.ok) throw new Error("Dépôt refusé.");
    return code;
  }
  async function syncLierParCode(code) {   // appareil B : récupère la clé avec le code (le serveur doit déjà être configuré)
    const r = await syncFetch("/p/" + code);
    if (r.status === 404) throw new Error("Code inconnu ou expiré.");
    if (!r.ok) throw new Error("Lecture refusée.");
    const cle = await syncDechiffrerPin(code, await r.text());
    syncSet({ cle: cle, on: true });
    await syncMaintenant();
  }
  function syncQrPayload() { const c = syncCfg(); if (!c.cle) { c.cle = syncGenCle(); syncSet({ cle: c.cle }); } return JSON.stringify({ u: syncCfg().url, k: syncCfg().cle }); }
  async function syncLierParQr(texte) {   // appareil B : scan du QR (clé + adresse)
    let o; try { o = JSON.parse(texte); } catch (e) { throw new Error("QR code illisible."); }
    if (!o.k) throw new Error("Ce QR code n'est pas un code de synchronisation.");
    syncSet({ url: o.u || syncCfg().url, cle: o.k, on: true });
    await syncMaintenant();
  }
  async function syncEffacerServeur() { const c = syncCfg(); if (!c.cle) return; try { await syncFetch("/b/" + await syncId(c.cle), { method: "DELETE" }); } catch (e) {} }
  function syncDelier() { try { localStorage.removeItem(SYNC); } catch (e) {} }

  // --- Réglages › Synchronisation ---
  function syncSection() {
    const c = syncCfg();
    return '<section class="set-sec"><h2 class="eyebrow">Synchronisation entre mes appareils</h2><div class="qcard set-card">' +
      '<p class="muted">Facultatif. Ta progression est <b>chiffrée sur l\'appareil</b> avant l\'envoi ; la clé secrète n\'est jamais envoyée au serveur, et rien de Pronote n\'est partagé. Désactivée par défaut.</p>' +
      '<label class="rv-l rv-full">Adresse du serveur (ton Worker Cloudflare)<input id="syUrl" type="url" inputmode="url" placeholder="https://…workers.dev" value="' + esc(c.url) + '" autocomplete="off"></label>' +
      (c.cle ? '<label class="ec-set"><span><b>Synchro automatique</b><small>À l\'ouverture et après chaque activité</small></span><input type="checkbox" id="syOn"' + (c.on ? " checked" : "") + '></label>' +
        '<div class="sc-btns"><button class="btn" id="syNow" type="button">Synchroniser maintenant</button></div>' +
        '<div class="sc-btns"><button class="btn alt" id="syShow" type="button">Lier un appareil (QR)</button>' + (window.AndroidQr ? '<button class="btn alt" id="syScan" type="button">Scanner le QR</button>' : "") + '<button class="btn alt" id="syCode" type="button">Créer un code à 6 chiffres</button><button class="btn alt" id="syEnter" type="button">Entrer un code</button></div>' +
        '<div id="syQr" class="qr-box"></div>' +
        '<div class="sc-btns"><button class="btn danger" id="syWipe" type="button">Effacer mes données du serveur</button><button class="btn alt" id="syUnlink" type="button">Délier cet appareil</button></div>'
        : '<div class="sc-btns"><button class="btn" id="syStart" type="button">Activer et créer ma clé</button></div>') +
      '<div id="syEtat" aria-live="polite"></div></div></section>';
  }
  function brancherSync() {
    if (!$("syUrl")) return;
    const etat = t => { const b = $("syEtat"); if (b) b.innerHTML = t ? '<p class="' + (/…|erreur|refus|impossible|inconnu|manquante|illisible/i.test(t) ? "rv-vide" : "muted") + '">' + esc(t) + '</p>' : ""; };
    $("syUrl").onchange = () => syncSet({ url: $("syUrl").value.trim() });
    if ($("syStart")) $("syStart").onclick = () => { syncSet({ url: $("syUrl").value.trim(), cle: syncGenCle(), on: true }); viewReglages(); };
    if ($("syOn")) $("syOn").onchange = () => syncSet({ on: $("syOn").checked });
    if ($("syNow")) $("syNow").onclick = () => { etat("Synchronisation…"); syncMaintenant().then(() => etat("À jour ✓"), e => etat(String(e.message || e))); };
    if ($("syShow")) $("syShow").onclick = () => { syncSet({ url: $("syUrl").value.trim() }); dessinerQR("syQr", syncQrPayload()); etat("Scanne ce QR code depuis ton autre appareil."); };
    if ($("syScan")) $("syScan").onclick = () => { const id = "sy" + Date.now(); window.__qrRetour = (rid, t, err) => { if (rid !== id) return; if (err || !t) { etat(err === "annulé" ? "" : "QR code illisible."); return; } syncLierParQr(t).then(() => { etat("Appareils liés et synchronisés ✓"); viewReglages(); }, e => etat(String(e.message || e))); }; window.AndroidQr.scanner(id); };
    if ($("syCode")) $("syCode").onclick = () => { syncSet({ url: $("syUrl").value.trim() }); etat("Création du code…"); syncLierCreerCode().then(code => etat("Sur ton autre appareil : « Entrer un code » → " + code + " (valable 10 min)."), e => etat(String(e.message || e))); };
    if ($("syEnter")) $("syEnter").onclick = () => { syncSet({ url: $("syUrl").value.trim() }); const code = (prompt("Entre le code à 6 chiffres affiché sur ton autre appareil :") || "").trim(); if (!/^\d{6}$/.test(code)) { etat("Le code doit avoir 6 chiffres."); return; } etat("Liaison…"); syncLierParCode(code).then(() => { etat("Appareils liés et synchronisés ✓"); viewReglages(); }, e => etat(String(e.message || e))); };
    if ($("syWipe")) $("syWipe").onclick = () => { if (!confirm("Effacer tes données synchronisées sur le serveur ?")) return; syncEffacerServeur().then(() => etat("Données du serveur effacées.")); };
    if ($("syUnlink")) $("syUnlink").onclick = () => { if (!confirm("Délier cet appareil ? Il ne se synchronisera plus (les données restent sur l'appareil).")) return; syncDelier(); viewReglages(); };
  }
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__SYNC = { cfg: syncCfg, set: syncSet, genCle: syncGenCle, id: syncId, chiffrer: syncChiffrer, dechiffrer: syncDechiffrer, chiffrerPin: syncChiffrerPin, dechiffrerPin: syncDechiffrerPin, pousser: syncPousser, tirer: syncTirer, maintenant: syncMaintenant, creerCode: syncLierCreerCode, parCode: syncLierParCode, qrPayload: syncQrPayload, parQr: syncLierParQr, effacer: syncEffacerServeur };
  /*TEST-DEV-FIN*/
