  // =====================================================================
  //  ONGLET « ÉCOLE » — Pronote (étape 1 : connexion)
  //  Bibliothèque Pawnote-LTS (@blockshub/pawnote-lts, équipe Papillon, GPL-3.0), chargée seulement ici (ecole/pawnote-lts.js).
  //  Les requêtes partent directement de l'appareil vers le serveur Pronote de l'établissement, par le pont natif
  //  (Android : AndroidEcole ; Windows : à venir) : un navigateur ne peut pas joindre Pronote (règle CORS).
  //  Identifiants et jetons : chiffrés sur l'appareil (Android Keystore). Rien n'est envoyé ailleurs.
  // =====================================================================
  const AVERT_PRONOTE = "Application non officielle, sans lien avec Index-Education.";
  const ECO = { pawnote: null, session: null, compte: null, attente: {}, n: 0, etat: "" };
  // Windows (Tauri) : mêmes fonctions que le pont Android, fournies par les commandes Rust (src-tauri/src/main.rs).
  // Le coffre est lu une fois au démarrage (en mémoire), puis chaque écriture est chiffrée et gardée sur l'ordinateur.
  let ECOLE_PRET = Promise.resolve();
  if (!window.AndroidEcole && window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke) {
    const inv = window.__TAURI__.core.invoke, coffre = {};
    ECOLE_PRET = inv("coffre_lire_tout").then(m => { Object.assign(coffre, m || {}); }, () => {});
    window.AndroidEcole = {
      requete: (id, m, u, h, c, f) => inv("requete", { methode: m, url: u, entetes: h, corps: c, suivre: f })
        .then(r => window.__ecoleRetour(id, r.statut, r.entetes, r.corps, null), e => window.__ecoleRetour(id, 0, "{}", "", String(e || "réseau indisponible"))),
      autoriserHote: host => { inv("ecole_hote", { host: host }).catch(() => {}); },
      coffreDisponible: () => true, lire: k => coffre[k] || "",
      sauver: (k, v) => { coffre[k] = v; inv("coffre_sauver", { nom: k, valeur: v }).catch(() => {}); return true; },
      effacerTout: () => { for (const k in coffre) delete coffre[k]; inv("coffre_effacer").catch(() => {}); },
      // ENT / ÉduConnect sur PC : ouvre la page officielle de l'ENT dans une fenêtre Tauri dédiée (identifiants
      // tapés uniquement sur cette page officielle), puis récupère le jeton Pronote renvoyé par « ent-retour ».
      ouvrirEnt: (id, casURL, base) => {
        const ev = window.__TAURI__ && window.__TAURI__.event;
        if (!ev) { window.__entRetour(id, "", "ENT indisponible"); return; }
        ev.once("ent-retour", e => { const d = (e && e.payload) || {}; window.__entRetour(d.id || id, d.payload || "", d.err || null); });
        inv("ouvrir_ent", { id: id, cas: casURL, base: base }).catch(err => window.__entRetour(id, "", String(err || "ENT indisponible")));
      }
    };
  }
  const ecolePont = () => window.AndroidEcole || null;
  // Windows (Tauri) : avant de joindre le serveur Pronote de l'établissement, on l'ajoute à la liste blanche native
  // (commande `ecole_hote`). Ainsi la commande `requete` n'accepte QUE Pronote + l'infrastructure officielle, jamais
  // une adresse quelconque. Sans effet ailleurs (Android filtre côté pont natif / services officiels).
  function ecoleAutoriserHote(u) {
    try {
      const h = new URL(u).host; if (!h) return Promise.resolve();
      if (window.AndroidEcole && typeof window.AndroidEcole.autoriserHote === "function") { try { window.AndroidEcole.autoriserHote(h); } catch (e) {} return Promise.resolve(); }
      const inv = window.__TAURI__ && window.__TAURI__.core && window.__TAURI__.core.invoke;
      if (!inv) return Promise.resolve();
      return Promise.resolve(inv("ecole_hote", { host: h })).catch(() => {});
    } catch (e) { return Promise.resolve(); }
  }
  // Requêtes HTTP de Pawnote -> pont natif (pas de CORS, pas de serveur intermédiaire)
  function ecoleFetcher(req) {
    return new Promise((ok, ko) => {
      const id = "e" + (++ECO.n), h = {};
      if (req.headers) { if (typeof req.headers.forEach === "function" && typeof req.headers.get === "function") req.headers.forEach((v, k) => { h[k] = v; }); else Object.assign(h, req.headers); }
      const to = setTimeout(() => { if (ECO.attente[id]) { delete ECO.attente[id]; ko(Object.assign(new Error("réseau indisponible"), { horsLigne: true })); } }, 20000);
      ECO.attente[id] = { ok: ok, ko: ko, to: to };
      ecolePont().requete(id, req.method || "GET", req.url.href || String(req.url), JSON.stringify(h), req.content || "", (req.redirect || "follow") === "follow");
    });
  }
  window.__ecoleRetour = (id, statut, entetes, corps, erreur) => {
    const p = ECO.attente[id]; if (!p) return; delete ECO.attente[id]; if (p.to) clearTimeout(p.to);
    if (erreur) { p.ko(Object.assign(new Error(erreur), { horsLigne: true })); return; }
    let headers = {}; try { headers = JSON.parse(entetes || "{}"); } catch (e) { headers = {}; }
    p.ok({ status: statut, content: corps, headers: headers });
  };
  function chargerPawnote() {
    if (ECO.pawnote) return Promise.resolve(ECO.pawnote);
    return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "ecole/pawnote-lts.js"; s.onload = () => { ECO.pawnote = window.Pawnote; ok(ECO.pawnote); }; s.onerror = () => ko(new Error("pawnote absent")); document.head.appendChild(s); });
  }
  // Décodeur de QR code (jsQR, Apache-2.0) chargé à la demande, hors ligne, pour lire une image de QR Pronote.
  function chargerJsQR() {
    if (window.jsQR) return Promise.resolve(window.jsQR);
    return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "qr/jsQR.min.js"; s.onload = () => { window.jsQR ? ok(window.jsQR) : ko(new Error("jsQR")); }; s.onerror = () => ko(new Error("jsQR absent")); document.head.appendChild(s); });
  }
  // Dessine l'image sur un canvas (hors écran) et cherche un QR code dans les pixels. Renvoie le texte ou null.
  function decoderAvecCanvas(jsQR, img) {
    let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h) return null;
    const MAX = 1600, sc = Math.min(1, MAX / Math.max(w, h));   // on réduit les très grandes captures pour aller vite
    w = Math.max(1, Math.round(w * sc)); h = Math.max(1, Math.round(h * sc));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h);
    const r = jsQR(d.data, w, h, { inversionAttempts: "attemptBoth" });
    return r && r.data ? r.data : null;
  }
  // Coffre chiffré (Android Keystore) : le compte (adresse, identifiant, jeton, et mot de passe s'il a servi)
  const coffreLire = () => { try { const v = ecolePont().lire("compte"); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const coffreSauver = c => { try { return ecolePont().sauver("compte", JSON.stringify(c)); } catch (e) { return false; } };
  function appareilId() {
    let c = null; try { c = ecolePont().lire("appareil"); } catch (e) {}
    if (!c) { c = "appli-educative-" + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join(""); try { ecolePont().sauver("appareil", c); } catch (e) {} }
    return c;
  }
  function messageErreur(e, ent) {
    if (ent) return "Ton établissement passe par l'ENT / ÉduConnect : utilise le bouton « Se connecter avec l'ENT » ou le QR code.";
    const n = (e && (e.name || "")) + " " + (e && e.message || "");
    if (/BadCredentials/.test(n)) return "Identifiant, mot de passe ou code incorrect.";
    if (/SuspendedIP|RateLimited/.test(n)) return "Trop de tentatives : Pronote bloque provisoirement les connexions. Réessaie plus tard.";
    if (/PageUnavailable|Unreachable/.test(n)) return "Adresse Pronote introuvable : vérifie l'adresse de ton établissement.";
    if (/BusyPage/i.test(n)) return "Pronote est momentanément occupé (trop de connexions en même temps). Réessaie dans un moment.";
    // On ne parle de « connexion Internet » QUE pour une vraie panne réseau (hors ligne / transport),
    // jamais quand c'est Pronote qui a répondu une erreur.
    if ((e && e.horsLigne) || estReseau(e)) return "Pas de connexion à Internet : vérifie ta connexion, puis réessaie.";
    if (/indisponible|réseau/i.test(n)) return "Pronote ne répond pas pour le moment. Réessaie plus tard.";
    if (/Security|DoubleAuth/.test(n)) return "Ton compte demande une double authentification : connecte-toi plutôt avec le QR code.";
    if (/AccountDisabled/.test(n)) return "Ce compte est désactivé.";
    return "La connexion à Pronote a échoué (" + esc(String(e && e.message || e)).slice(0, 120) + ").";
  }
  async function apresConnexion(P, s, ref) {
    const res = s.user.resources[0] || {};
    ECO.session = s;
    // aucun mot de passe gardé : seulement le jeton (renouvelé à chaque connexion)
    ECO.compte = { url: ref.url, kind: ref.kind, username: ref.username, token: ref.token, navigatorIdentifier: ref.navigatorIdentifier || "",
      nom: s.user.name, classe: res.className || "", etab: res.establishmentName || "", synchro: Date.now() };
    coffreSauver(ECO.compte);
  }
  // Supprime un ancien mot de passe éventuellement enregistré par une version précédente
  function nettoyerCompte(c) { if (c && c.motDePasse !== undefined) { delete c.motDePasse; coffreSauver(c); } return c; }
  // Erreur due au RÉSEAU (hors ligne, délai dépassé…) et non à un refus de Pronote : dans ce cas on garde le cache.
  const estReseau = e => {
    if (e && e.horsLigne) return true;
    const n = (((e && e.name) || "") + " " + ((e && e.message) || e || "")).toLowerCase();
    return /r[ée]seau|network|timeout|indisponible|\bfetch\b|econn|offline|internet|injoignable|unreachable/.test(n);
  };
  async function reconnecter() {
    const P = await chargerPawnote(), c = nettoyerCompte(coffreLire()); if (!c) return false;
    ECO.compte = c;
    const base = { url: c.url, kind: c.kind, username: c.username, deviceUUID: appareilId(), navigatorIdentifier: c.navigatorIdentifier || undefined };
    await ecoleAutoriserHote(c.url);
    try { const s = P.createSessionHandle(ecoleFetcher); const r = await P.loginToken(s, Object.assign({ token: c.token }, base)); await apresConnexion(P, s, r); return true; }
    catch (e) {
      // Réseau coupé : on NE dit PAS « session expirée » (le jeton n'a pas été refusé) ; on reste hors ligne sur le cache.
      if (estReseau(e)) throw Object.assign(new Error("Hors ligne"), { horsLigne: true, cause: e });
      throw Object.assign(new Error("Ta session Pronote a expiré."), { expiree: true, cause: e });
    }
  }

  function viewEcole() {
    st = null; T = null; nav = { view: "ecole" }; show("cp"); enter("ecole", viewEcole);
    cpTitle.textContent = "École"; cpSub.textContent = "Pronote : emploi du temps, devoirs, notes";
    if (!ecolePont()) {
      cpBody.innerHTML = '<div class="qcard ec-info"><h3>Disponible dans l\'application Android ou Windows</h3>' +
        '<p>Pronote n\'accepte pas les connexions venant d\'une page ouverte dans un navigateur : par sécurité, un navigateur interdit à une page d\'interroger un autre site (ici le serveur Pronote) si ce site ne l\'autorise pas (règle « CORS »). Les applications Android et Windows, elles, se connectent directement au serveur Pronote de ton établissement.</p>' +
        '<p class="ec-avert">' + AVERT_PRONOTE + '</p></div>';
      return;
    }
    // données hors ligne affichées tout de suite, puis actualisation avec Pronote (Windows : coffre lu au démarrage)
    if (!ECO.pret) { cpBody.innerHTML = '<div class="qcard"><p class="muted">Ouverture…</p></div>'; ECOLE_PRET.then(() => { ECO.pret = true; if (nav && nav.view === "ecole") viewEcole(); }); return; }
    if (!ECO.compte) ECO.compte = nettoyerCompte(coffreLire());
    if (!ECO.compte) return peindreConnexion();
    peindreConnecte();
    actualiser().catch(() => {});
  }
  function peindreConnexion(msg) {
    const qr = !!window.AndroidQr, pont = ecolePont(), ent = !!(pont && pont.ouvrirEnt);
    // Amène le message à l'écran (sur ordinateur la fenêtre est haute : un message en bas pouvait rester hors vue).
    const voir = b => { try { b.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} };
    const etat = t => { const b = $("ecEtat"); if (b) { b.innerHTML = t ? '<p class="' + (/…|Ouverture|Vérif/.test(t) ? "muted" : "rv-vide") + '">' + t + '</p>' : ""; if (t) voir(b); } };
    // Comme etat(), mais avec un bouton de repli vers le QR code (le QR marche avec tous les ENT).
    const etatQr = t => {
      const b = $("ecEtat"); if (!b) return;
      b.innerHTML = '<p class="rv-vide">' + t + '</p><button class="btn" id="ecReplQr" type="button">📷 Utiliser le QR code à la place</button>';
      const r = $("ecReplQr"); if (r) r.onclick = () => { const z = $("ecQrZone") || $("ecQr"); if (z) z.scrollIntoView({ block: "center" }); };
      voir(b);
    };
    // Sur ordinateur (Tauri), l'ENT est souvent capricieux : on met le QR code en tête, l'identifiant
    // direct en secours, et l'ENT en dernier recours. Sur mobile, le scanner natif reste la méthode 1.
    const pc = !!window.__TAURI__;
    const secQR =
      '<section class="home-sec"><h2 class="eyebrow">1. Avec le QR code (le plus simple)</h2><div class="qcard rv-form">' +
        '<p class="rv-full">Dans Pronote (sur un ordinateur), clique sur l\'icône du téléphone en haut, puis « Générer le QR code », et choisis un code à 4 chiffres. <b>Le QR code marche avec tous les établissements, y compris ceux à ENT / ÉduConnect.</b></p>' +
        (qr ? '<button class="btn" id="ecQr" type="button">📷 Scanner le QR code avec la caméra</button>' : "") +
        '<div class="ec-qrzone rv-full" id="ecQrZone">' +
          '<label class="btn alt" for="ecQrImg">🖼️ Importer une image du QR code</label>' +
          '<input id="ecQrImg" type="file" accept="image/*" hidden>' +
          '<p class="muted">Fais une capture d\'écran du QR code affiché par Pronote, puis importe-la ici (ou dépose l\'image dans ce cadre).</p>' +
        '</div>' +
        '<label class="rv-l rv-full" id="ecPinL" hidden>Code à 4 chiffres<input id="ecPin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off"></label>' +
        '<button class="btn" id="ecQrGo" type="button" hidden>Se connecter</button></div></section>';
    const secIdent = n =>
      '<section class="home-sec"><h2 class="eyebrow">' + n + '. Avec ton identifiant Pronote</h2><div class="qcard rv-form">' +
        '<p class="rv-full">' + (pc ? 'En secours, si ton établissement <b>ne</b> passe <b>pas</b> par un ENT' : 'Seulement si ton établissement <b>ne</b> passe <b>pas</b> par un ENT') + ' (tu tapes ton identifiant directement sur Pronote).</p>' +
        '<label class="rv-l">Profil<select id="ecKind"><option value="6">Élève</option><option value="7">Parent</option></select></label>' +
        '<label class="rv-l">Identifiant<input id="ecUser" autocomplete="username"></label>' +
        '<label class="rv-l rv-full">Mot de passe<input id="ecPass" type="password" autocomplete="current-password"></label>' +
        '<button class="btn" id="ecGo" type="button">Se connecter</button></div></section>';
    const secEnt = n =>
      '<section class="home-sec"><h2 class="eyebrow">' + n + '. Avec l\'ENT / ÉduConnect' + (pc ? ' (en dernier recours)' : '') + '</h2><div class="qcard rv-form">' +
        (pc ? '<p class="rv-full">⚠️ Sur ordinateur, la connexion par l\'ENT est parfois instable. <b>Si l\'ENT ne marche pas, utilise le QR code (section 1)</b> : il fonctionne avec tous les établissements.</p>' : '') +
        '<p class="rv-full">Si tu te connectes d\'habitude à Pronote en passant par l\'ENT de ton académie (ÉduConnect, Mon Bureau Numérique, l\'ENT de ta région…). Choisis ton établissement ci-dessus, puis :</p>' +
        (ent ? '<button class="btn alt" id="ecEnt" type="button">🔐 Se connecter avec l\'ENT</button><p class="muted rv-full">Tu taperas tes identifiants directement sur la page officielle de ton ENT : l\'appli ne les voit jamais.</p>'
             : '<p class="muted rv-full">' + (pc ? "Sur ordinateur : connecte-toi à Pronote via ton ENT dans ton navigateur habituel, puis clique sur l\'icône du téléphone pour générer un QR code (voir section 1). Si tu n\'as pas d\'ENT, utilise ton identifiant." : "La connexion ENT n\'est pas disponible ici : utilise le QR code.") + '</p>') + '</div></section>';
    cpBody.innerHTML = (msg ? '<p class="rv-vide">' + msg + '</p>' : "") +
      '<div class="qcard ec-info"><p class="ec-avert">⚠️ ' + AVERT_PRONOTE + '</p><p>Ton appareil se connecte directement à Pronote : aucun serveur entre les deux, rien n\'est envoyé ailleurs. Tes identifiants sont chiffrés sur cet appareil.</p></div>' +
      '<section class="home-sec"><h2 class="eyebrow">Mon établissement</h2><div class="qcard rv-form">' +
        '<div class="rv-l rv-full ec-cherche">Trouver mon établissement<div class="sc-btns">' + (pont && pont.position ? '<button class="btn alt" id="ecPos" type="button">📍 Autour de moi</button>' : "") + '</div>' +
          '<div class="ec-ville"><input id="ecVille" placeholder="Ville ou code postal" autocomplete="off"><input id="ecNomEt" placeholder="Nom (facultatif)" autocomplete="off"><button class="btn alt" id="ecVilleGo" type="button">Chercher</button></div>' +
          '<div id="ecListe"></div></div>' +
        '<label class="rv-l rv-full">Adresse Pronote de l\'établissement<input id="ecUrl" type="url" inputmode="url" placeholder="https://0000000x.index-education.net/pronote/" autocomplete="off"></label></div></section>' +
      secQR + (pc ? secIdent(2) + secEnt(3) : secEnt(2) + secIdent(3)) +
      '<div id="ecEtat" aria-live="polite"></div>';
    let qrLu = null;
    // Traitement commun à toutes les sources de QR (scanner natif, import d'image, webcam) :
    // le texte du QR Pronote est un JSON { url, jeton, … }. On vérifie puis on demande le code à 4 chiffres.
    const traiterQrTexte = texte => {
      try { qrLu = JSON.parse(texte); if (!qrLu.url || !qrLu.jeton) throw 0; } catch (e) { qrLu = null; etat("Ce QR code ne vient pas de Pronote. Vérifie que tu as bien généré le QR code depuis Pronote."); return false; }
      $("ecPinL").hidden = false; $("ecQrGo").hidden = false; $("ecPin").focus();
      etat("QR code lu ✓. Tape maintenant le code à 4 chiffres que tu as choisi sur Pronote, puis « Se connecter ».");
      return true;
    };
    // Scanner natif Android (inchangé), via le même traitement commun.
    if (qr) $("ecQr").onclick = () => {
      const id = "q" + Date.now();
      window.__qrRetour = (rid, texte, err) => {
        if (rid !== id) return;
        if (err || !texte) { etat(err === "annulé" ? "" : "Le scanner n'a pas pu lire le QR code. Tu peux aussi importer une capture d'écran du QR code."); return; }
        traiterQrTexte(texte);
      };
      window.AndroidQr.scanner(id);
    };
    // Import d'une image (capture d'écran du QR) : décodage 100 % local avec jsQR, rien n'est envoyé.
    const decoderImage = file => {
      if (!file) return;
      if (!/^image\//.test(file.type || "")) { etat("Choisis une image (une capture d'écran du QR code)."); return; }
      etat("Lecture de l'image…");
      chargerJsQR().then(jsQR => {
        const img = new Image(), u = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(u);
          try {
            const texte = decoderAvecCanvas(jsQR, img);
            if (!texte) { etat("Je n'ai pas trouvé de QR code dans cette image. Reprends une capture bien nette, cadrée sur le QR code (sans le rogner)."); return; }
            traiterQrTexte(texte);
          } catch (e) { etat("Image illisible. Réessaie avec une autre capture d'écran."); }
        };
        img.onerror = () => { URL.revokeObjectURL(u); etat("Impossible d'ouvrir cette image. Choisis une capture d'écran au format PNG ou JPEG."); };
        img.src = u;
      }, () => etat("Le lecteur de QR code n'a pas pu se charger. Réessaie."));
    };
    const fImg = $("ecQrImg"); if (fImg) fImg.onchange = () => { decoderImage(fImg.files && fImg.files[0]); fImg.value = ""; };
    const zone = $("ecQrZone");
    if (zone) {
      ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("ec-drop"); }));
      ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("ec-drop"); }));
      zone.addEventListener("drop", e => { const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) decoderImage(f); });
    }
    $("ecQrGo").onclick = () => {
      const pin = $("ecPin").value.trim(); if (!/^\d{4}$/.test(pin) || !qrLu) { etat("Le code doit avoir 4 chiffres (celui que tu as choisi au moment de générer le QR code)."); return; }
      ecoleAutoriserHote(qrLu.url).then(() => connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginQrCode(s, { deviceUUID: appareilId(), pin: pin, qr: qrLu }).then(r => [s, r, ""]); }));
    };
    if (ent && $("ecEnt")) $("ecEnt").onclick = () => connecterEnt(etat, etatQr);
    brancherRecherche();
    $("ecGo").onclick = () => {
      const url = $("ecUrl").value.trim(), user = $("ecUser").value.trim(), pass = $("ecPass").value;
      if (!/^https:\/\//i.test(url) || !user || !pass) { etat("Remplis l'adresse (qui commence par https://), l'identifiant et le mot de passe."); return; }
      etat("Vérification de l'établissement…");
      // ne tente pas identifiant+mot de passe pour un établissement à ENT
      instancePronote(url).then(inst => {
        if (inst && inst.casURL) { etat(messageErreur(null, true)); return; }
        connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginCredentials(s, { url: P.cleanURL(url), kind: +$("ecKind").value, username: user, password: pass, deviceUUID: appareilId() }).then(r => [s, r, pass]); });
      }, () => connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginCredentials(s, { url: P.cleanURL(url), kind: +$("ecKind").value, username: user, password: pass, deviceUUID: appareilId() }).then(r => [s, r, pass]); }));
    };
  }
  // Instance Pronote (détecte l'ENT via casURL)
  function instancePronote(url) { return ecoleAutoriserHote(url).then(() => chargerPawnote()).then(P => P.instance(P.cleanURL(url), ecoleFetcher)); }
  // Connexion par ENT / ÉduConnect : l'élève s'authentifie sur la page officielle de l'ENT (l'appli ne voit pas ses
  // identifiants), puis on récupère le jeton de connexion de l'appli mobile Pronote et on se connecte par loginToken.
  function connecterEnt(etat, etatQr) {
    etatQr = etatQr || etat;
    const url = ($("ecUrl") && $("ecUrl").value.trim()) || "";
    if (!/^https:\/\//i.test(url)) { etat("Choisis d'abord ton établissement (adresse en https://)."); return; }
    etat("Vérification de l'établissement…");
    instancePronote(url).then(inst => {
      if (!inst || !inst.casURL) { etat("Cet établissement ne passe pas par un ENT : connecte-toi avec ton identifiant Pronote (section 3)."); return; }
      etat("Ouverture de la page de ton ENT… connecte-toi sur la page officielle.");
      ouvrirEntNatif(inst.casURL, inst, url).then(j => {
        // Pas de jeton : l'ENT de l'établissement n'a pas été reconnu par la connexion automatique.
        if (!j || !j.token) { etatQr("Impossible de terminer la connexion avec cet ENT : il n'a pas été reconnu automatiquement. Le QR code, lui, fonctionne avec tous les établissements (y compris ENT / ÉduConnect)."); return; }
        connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginToken(s, { url: P.cleanURL(url), kind: +$("ecKind").value, username: j.username, token: j.token, deviceUUID: appareilId(), navigatorIdentifier: j.navigatorIdentifier }).then(r => [s, r, ""]); });
      }, err => etatQr(err === "annulé" || err === "annule"
        ? "Connexion ENT annulée. Tu peux réessayer, ou utiliser le QR code."
        : "La connexion avec cet ENT n'a pas abouti (ENT non reconnu ou page inaccessible). Essaie le QR code : il marche avec tous les établissements."));
    }, e => etatQr(messageErreur(e) + " Si ton établissement passe par un ENT, le QR code reste la méthode la plus sûre."));
  }
  // Ouvre l'ENT dans une page native (Android : AndroidEcole.ouvrirEnt ; Windows : commande Tauri) et renvoie le jeton
  function ouvrirEntNatif(casURL, inst, url) {
    return new Promise((ok, ko) => {
      const pont = ecolePont();
      if (pont && pont.ouvrirEnt) {
        const id = "ent" + Date.now();
        window.__entRetour = (rid, payload, err) => { if (rid !== id) return; if (err || !payload) return ko(err); try { ok(JSON.parse(payload)); } catch (e) { ko(e); } };
        pont.ouvrirEnt(id, casURL, url.replace(/\/+$/, ""));
      } else ko();
    });
  }
  function connecter(f) {
    $("ecEtat").innerHTML = '<p class="muted">Connexion à Pronote…</p>';
    cpBody.querySelectorAll("button").forEach(b => { b.disabled = true; });
    chargerPawnote().then(P => f(P).then(([s, r]) => apresConnexion(P, s, r))).then(() => { if (nav.view === "ecole") peindreConnecte(); return actualiser(); }, e => {
      cpBody.querySelectorAll("button").forEach(b => { b.disabled = false; });
      const be = $("ecEtat"); if (be) { be.innerHTML = '<p class="rv-vide">' + messageErreur(e) + '</p>'; try { be.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (x) {} }
    });
  }
  // ----- Données hors ligne (chiffrées dans le coffre) et synchronisation -----
  const JOUR = 864e5, H = d => new Date(d).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const lundi = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
  const debutJour = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  function cacheLire() { if (ECO.cache) return ECO.cache; try { const v = ecolePont().lire("cache"); ECO.cache = v ? JSON.parse(v) : null; } catch (e) { ECO.cache = null; } return ECO.cache; }
  function cacheSauver() { try { ecolePont().sauver("cache", JSON.stringify(ECO.cache)); } catch (e) {} }
  const versCours = c => ({ d: +new Date(c.startDate), f: +new Date(c.endDate), m: c.is === "lesson" ? (c.subject && c.subject.name || "Cours") : (c.title || "Activité"),
    s: (c.classrooms || []).join(", "), p: (c.teacherNames || []).join(", "), c: couleurSure(c.backgroundColor), a: !!c.canceled, st: c.status || "", t: !!c.test, x: !!c.exempted });
  async function synchroniser() {
    if (!ECO.session) await reconnecter();
    const P = ECO.pawnote, s = ECO.session, de = lundi(Date.now()), a = de + 14 * JOUR;
    const tt = await P.timetableFromIntervals(s, new Date(de), new Date(a));
    P.parseTimetable(s, tt, { withSuperposedCanceledClasses: false, withCanceledClasses: true, withPlannedClasses: true });
    let cours = tt.classes.filter(c => c.is === "lesson" || c.is === "activity").map(versCours).sort((x, y) => x.d - y.d);
    // Superpositions : si un créneau (même début/fin/matière) existe en double dont une version annulée, on retire
    // le doublon annulé — sinon son étiquette « annulé » pourrait sembler porter sur le cours de remplacement voisin.
    cours = cours.filter((c, i) => !(c.a && cours.some((o, j) => j !== i && !o.a && o.d === c.d && o.f === c.f && normMat(o.m) === normMat(c.m))));
    // devoirs : d'aujourd'hui à dans deux semaines
    const dv = await P.assignmentsFromIntervals(s, new Date(debutJour(Date.now())), new Date(a));
    const devoirs = dv.map(x => ({ id: x.id, m: x.subject && x.subject.name || "", c: couleurSure(x.backgroundColor), t: texteHtml(x.description), fait: !!x.done, pour: +new Date(x.deadline), pj: (x.attachments || []).length })).sort((x, y) => x.pour - y.pour);
    // notes : période en cours (onglet « Notes » de Pronote) ; les autres périodes à la demande
    const ancien = cacheLire() || {}, notes = await notesPeriode(ancien.notesPeriode || null);
    const extra = await synchroExtra(P, s), avant = JSON.parse(JSON.stringify(ancien));
    ECO.cache = Object.assign(ancien, { synchro: Date.now(), de: de, a: a, cours: cours, devoirs: devoirs }, notes, extra);
    alertesChangements(avant, ECO.cache);
    ECO.compte.synchro = ECO.cache.synchro; coffreSauver(ECO.compte); cacheSauver();
    planifierRappels();
    majWidget();
  }
  // Mise en évidence : annulé, prof absent, changement de salle
  function alerteCours(c) {
    const st = c.st.toLowerCase();
    if (c.a || /annul/.test(st)) return ["ko", c.st || "Cours annulé"];
    if (/absent/.test(st)) return ["ko", c.st];
    if (/salle/.test(st)) return ["warn", c.st];
    if (c.x) return ["info", "Dispensé"];
    if (c.st) return ["info", c.st];
    return null;
  }
  const dansMin = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0"); };
  function ligneCours(c, grand) {
    const al = alerteCours(c);
    return '<div class="ec-cours' + (al ? " " + al[0] : "") + (c.a ? " annule" : "") + (grand ? " grand" : "") + '" style="--mc:' + (couleurSure(c.c) || "var(--brand)") + '">' +
      '<span class="ec-h">' + H(c.d) + '<small>' + H(c.f) + '</small></span><span class="ec-m"><b>' + esc(c.m) + '</b>' +
      '<small>' + [c.s ? (/^salle/i.test(c.s) ? "" : "Salle ") + esc(c.s) : "", esc(c.p)].filter(Boolean).join(" · ") + '</small>' +
      (al ? '<em class="ec-badge ' + al[0] + '">' + esc(al[1]) + '</em>' : "") + (c.t ? '<em class="ec-badge info">Évaluation</em>' : "") + '</span></div>';
  }
  function carteAujourdhui() {
    const now = Date.now(), cs = ((cacheLire() || {}).cours || []).filter(c => !c.a), enCours = cs.find(c => c.d <= now && now < c.f), proch = cs.find(c => c.d > now);
    const prochMemeJour = !!(proch && debutJour(proch.d) === debutJour(now));
    // « Aujourd'hui » seulement s'il y a un cours le jour même (en cours ou à venir aujourd'hui) ; sinon « Prochain cours ».
    const titre = (enCours || prochMemeJour) ? "Aujourd'hui" : (proch ? "Prochain cours" : "Aujourd'hui");
    let h = '<div class="qcard ec-auj"><h3>' + titre + '</h3>';
    if (enCours) h += '<p class="ec-lbl">En cours · fin dans <b>' + dansMin(enCours.f - now) + '</b></p>' + ligneCours(enCours, true);
    if (proch) {
      h += '<p class="ec-lbl">' + (prochMemeJour ? "Prochain cours · dans <b>" + dansMin(proch.d - now) + "</b>" : "Prochain cours · " + new Date(proch.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " · " + H(proch.d)) + '</p>' + ligneCours(proch, true);
    }
    if (!enCours && !proch) h += '<p class="muted">Aucun cours à venir dans les deux prochaines semaines.</p>';
    // les changements du jour (annulations, profs absents, salles) même s'ils sont déjà passés
    const chg = ((cacheLire() || {}).cours || []).filter(c => debutJour(c.d) === debutJour(now) && alerteCours(c) && alerteCours(c)[0] !== "info");
    if (chg.length) h += '<p class="ec-lbl">Changements aujourd\'hui</p>' + chg.map(c => ligneCours(c)).join("");
    return h + '</div>';
  }
  const vue = { mode: "jour", jour: null, sem: null };
  function blocEDT() {
    const cs = (cacheLire() || {}).cours || [];
    if (vue.jour === null) { const t = cs.find(c => c.f > Date.now()); vue.jour = debutJour(t ? t.d : Date.now()); vue.sem = lundi(vue.jour); }
    const onglets = '<div class="chips ec-vue" role="group" aria-label="Affichage"><button type="button" class="fchip" data-vue="jour" aria-pressed="' + (vue.mode === "jour") + '">Jour</button><button type="button" class="fchip" data-vue="semaine" aria-pressed="' + (vue.mode === "semaine") + '">Semaine</button></div>';
    let corps;
    if (vue.mode === "jour") {
      const l = cs.filter(c => debutJour(c.d) === vue.jour);
      corps = '<div class="ec-nav"><button type="button" class="ec-fl" data-pas="-1" aria-label="Jour précédent">‹</button><b>' + new Date(vue.jour).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + '</b><button type="button" class="ec-fl" data-pas="1" aria-label="Jour suivant">›</button></div>' +
        (l.length ? l.map(c => ligneCours(c)).join("") : '<p class="muted">Pas de cours ce jour-là.</p>');
    } else {
      const jours = [0, 1, 2, 3, 4, 5].map(k => vue.sem + k * JOUR).filter(j => k6(j, cs));
      corps = '<div class="ec-nav"><button type="button" class="ec-fl" data-pas="-1" aria-label="Semaine précédente">‹</button><b>Semaine du ' + new Date(vue.sem).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) + '</b><button type="button" class="ec-fl" data-pas="1" aria-label="Semaine suivante">›</button></div>' +
        (jours.length ? jours.map(j => '<h4 class="ec-jour">' + new Date(j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" }) + '</h4>' + cs.filter(c => debutJour(c.d) === j).map(c => ligneCours(c)).join("")).join("") : '<p class="muted">Pas de cours cette semaine.</p>');
    }
    return '<section class="home-sec"><h2 class="eyebrow">Emploi du temps</h2>' + onglets + '<div class="qcard ec-edt" id="ecEdt">' + corps + '</div><p class="muted ec-aide">Glisse vers la gauche ou la droite pour changer de ' + (vue.mode === "jour" ? "jour" : "semaine") + '.</p>' +
      '<button class="btn alt" id="ecAgenda" type="button">📅 Ajouter à mon agenda</button></section>';
  }
  // ----- Point 12 : export de l'emploi du temps vers l'agenda (fichier .ics) -----
  function icsContenu() {
    const c = cacheLire() || {}, now = Date.now(), fin = now + 14 * JOUR, z = n => String(n).padStart(2, "0");
    const dt = ms => { const d = new Date(ms); return d.getUTCFullYear() + z(d.getUTCMonth() + 1) + z(d.getUTCDate()) + "T" + z(d.getUTCHours()) + z(d.getUTCMinutes()) + "00Z"; };
    const icsEsc = s => String(s || "").replace(/([\\,;])/g, "\\$1").replace(/\n/g, " ");
    let out = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Application educative//Ecole//FR\r\nCALSCALE:GREGORIAN\r\n";
    (c.cours || []).filter(x => !x.a && x.f > now && x.d < fin).forEach((x, i) => {
      out += "BEGIN:VEVENT\r\nUID:" + x.d + "-" + i + "@app-educative\r\nDTSTAMP:" + dt(now) + "\r\nDTSTART:" + dt(x.d) + "\r\nDTEND:" + dt(x.f) + "\r\nSUMMARY:" + icsEsc(x.m) +
        "\r\n" + (x.s ? "LOCATION:" + icsEsc(x.s) + "\r\n" : "") + (x.p ? "DESCRIPTION:" + icsEsc(x.p) + "\r\n" : "") + "END:VEVENT\r\n";
    });
    return out + "END:VCALENDAR\r\n";
  }
  function exporterAgenda() {
    const ics = icsContenu(), pont = ecolePont();
    if (pont && typeof pont.partagerIcs === "function") { try { pont.partagerIcs("emploi-du-temps.ics", ics); } catch (e) {} return; }
    // Windows / navigateur : téléchargement direct du fichier .ics
    try { const a = document.createElement("a"); a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); a.download = "emploi-du-temps.ics"; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
  }
  const k6 = (j, cs) => { const d = new Date(j).getDay(); return d >= 1 && d <= 5 || cs.some(c => debutJour(c.d) === j); };
  function deplacer(pas) {
    if (vue.mode === "jour") { let j = vue.jour; do { j = debutJour(j + pas * JOUR + 3 * 36e5); } while (!k6(j, (cacheLire() || {}).cours || [])); vue.jour = j; vue.sem = lundi(j); }
    else { vue.sem = lundi(vue.sem + pas * 7 * JOUR + 3 * 36e5); vue.jour = vue.sem; }
    peindreConnecte();
  }
  let ecTick = 0;
  function peindreConnecte(msg) {
    const c = ECO.compte || {}, cache = cacheLire();
    cpBody.innerHTML = '<div id="ecTirer" class="ec-tirer" aria-hidden="true">↓ Relâche pour actualiser</div>' +
      '<div class="qcard ec-compte"><b>' + esc(c.nom || "") + '</b><small>' + esc([c.classe, c.etab].filter(Boolean).join(" · ")) + '</small>' +
      '<small id="ecSync">Dernière synchronisation : ' + (cache && cache.synchro ? new Date(cache.synchro).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "jamais") + '</small>' +
      '<button class="link" id="ecMaj" type="button">⟳ Actualiser</button></div>' + (msg ? '<p class="rv-vide">' + msg + '</p>' : "") +
      (cache && cache.cours ? '<div id="ecAuj">' + carteAujourdhui() + '</div>' + blocEDT() + blocEvaluations() + blocDevoirs() + blocNotes() + blocVieScolaire() : '<div class="qcard"><p class="muted">Synchronisation avec Pronote…</p></div>') +
      carteRappels() + '<p class="ec-avert">' + AVERT_PRONOTE + '</p>' +
      '<button class="btn danger" id="ecOut" type="button">Se déconnecter et tout effacer</button>';
    $("ecMaj").onclick = () => actualiser();
    cpBody.querySelectorAll("[data-vue]").forEach(b => b.onclick = () => { vue.mode = b.dataset.vue; peindreConnecte(); });
    cpBody.querySelectorAll("[data-pas]").forEach(b => b.onclick = () => deplacer(+b.dataset.pas));
    const edt = $("ecEdt"); if (edt) glisser(edt, d => deplacer(d));
    if ($("ecAgenda")) $("ecAgenda").onclick = () => exporterAgenda();
    tirerPourActualiser(); brancherDevoirs(); brancherNotes(); brancherEvaluations();
    if ($("ecNotifOn")) $("ecNotifOn").onclick = () => activerNotifs(() => peindreConnecte());
    $("ecOut").onclick = () => {
      if (!confirm("Se déconnecter de Pronote et effacer toutes les données de l'onglet École sur cet appareil ?")) return;
      try { ecolePont().effacerTout(); } catch (e) {}
      try { localStorage.removeItem(NOTIF_CLE); } catch (e) {}
      ECO.session = null; ECO.compte = null; ECO.cache = null; vue.jour = null; viewEcole();
    };
    clearInterval(ecTick); ecTick = setInterval(() => { const a = $("ecAuj"); if (!a) return clearInterval(ecTick); a.innerHTML = carteAujourdhui(); }, 30000);
  }
  // Bandeau d'état quand l'actualisation échoue : hors ligne (on garde le cache) ou autre erreur.
  function bandeauEtat(e) {
    const cache = cacheLire();
    if (estReseau(e)) {
      const quand = cache && cache.synchro ? new Date(cache.synchro).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "jamais";
      return "📡 Hors ligne · dernière synchro " + quand + ". Emploi du temps, devoirs et notes affichés sont ceux de la dernière synchronisation.";
    }
    return messageErreur(e) + " Données affichées : dernière synchronisation.";
  }
  function actualiser() {
    const b = $("ecMaj"); if (b) { b.disabled = true; b.textContent = "⟳ Actualisation…"; }
    return synchroniser().then(() => { if (nav.view === "ecole") peindreConnecte(); }, e => {
      if (nav.view !== "ecole") return;
      // « Session expirée » UNIQUEMENT si Pronote a refusé le jeton ; hors ligne / erreur réseau → on reste sur le cache.
      if (e && e.expiree && !estReseau(e)) { ECO.session = null; peindreConnexion("Ta session Pronote a expiré. Reconnecte-toi (QR code, ENT ou identifiant)."); return; }
      peindreConnecte(bandeauEtat(e));
    });
  }
  // Gestes : glisser à gauche / à droite (emploi du temps) et tirer vers le bas en haut de page (actualiser)
  function glisser(el, f) {
    let x0 = null, y0 = 0;
    el.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) f(dx < 0 ? 1 : -1); }, { passive: true });
  }
  function ecoleDetacher() { cpBody.ontouchstart = cpBody.ontouchmove = cpBody.ontouchend = null; }
  function tirerPourActualiser() {
    let y0 = null, dy = 0;
    const scr = () => window.scrollY || document.documentElement.scrollTop || 0, ind = () => $("ecTirer");
    cpBody.ontouchstart = e => { if (nav.view !== "ecole") return ecoleDetacher(); y0 = scr() <= 0 ? e.touches[0].clientY : null; dy = 0; };
    cpBody.ontouchmove = e => { if (nav.view !== "ecole") return ecoleDetacher(); if (y0 === null) return; dy = e.touches[0].clientY - y0; if (ind()) ind().classList.toggle("on", dy > 80); };
    cpBody.ontouchend = () => { if (nav.view !== "ecole") return ecoleDetacher(); if (y0 !== null && dy > 80) actualiser(); y0 = null; if (ind()) ind().classList.remove("on"); };
  }

  // ----- Recherche de l'établissement -----
  //  Par position : coordonnées du téléphone -> service de géolocalisation d'Index-Education (établissements Pronote proches).
  //  Par ville : nom ou code postal -> coordonnées de la commune (geo.api.gouv.fr, service public) -> même recherche.
  //  Seuls la ville tapée ou les coordonnées sont envoyées ; rien d'autre.
  function brancherRecherche() {
    const liste = $("ecListe");
    const montrer = (etabs, filtre) => {
      const f = norm(filtre || "").trim(), l = etabs.filter(e => !f || norm(e.name).includes(f)).slice(0, 25);
      liste.innerHTML = l.length ? '<ul class="ec-etabs">' + l.map((e, i) => '<li><button type="button" class="link" data-et="' + i + '"><b>' + esc(e.name) + '</b><small>' + esc(String(e.postalCode || "")) + ' · ' + (e.distance < 1000 ? Math.round(e.distance) + " m" : (e.distance / 1000).toFixed(1).replace(".", ",") + " km") + '</small></button></li>').join("") + '</ul>'
        : '<p class="rv-vide">Aucun établissement trouvé. Tu peux coller l\'adresse Pronote ci-dessous.</p>';
      liste.querySelectorAll("[data-et]").forEach(b => b.onclick = () => { $("ecUrl").value = l[+b.dataset.et].url + "/"; liste.innerHTML = '<p class="muted">✓ ' + esc(l[+b.dataset.et].name) + '</p>'; $("ecUser").focus(); });
    };
    const autour = (lat, lon, filtre) => { liste.innerHTML = '<p class="muted">Recherche…</p>';
      return chargerPawnote().then(P => P.geolocation({ latitude: lat, longitude: lon }, ecoleFetcher)).then(r => montrer(r.sort((a, b) => a.distance - b.distance), filtre), () => { liste.innerHTML = '<p class="rv-vide">Recherche impossible : vérifie ta connexion Internet.</p>'; }); };
    if ($("ecPos")) $("ecPos").onclick = () => {
      liste.innerHTML = '<p class="muted">Localisation…</p>';
      const id = "p" + Date.now();
      window.__posRetour = (rid, lat, lon, err) => { if (rid !== id) return; if (err) { liste.innerHTML = '<p class="rv-vide">' + (err === "refusée" ? "Localisation refusée : cherche par ville." : "Position introuvable : cherche par ville.") + '</p>'; return; } autour(lat, lon, $("ecNomEt").value); };
      window.AndroidEcole.position(id);
    };
    $("ecVilleGo").onclick = () => {
      const v = $("ecVille").value.trim(); if (!v) return;
      liste.innerHTML = '<p class="muted">Recherche de la ville…</p>';
      const q = /^\d{5}$/.test(v) ? "codePostal=" + v : "nom=" + encodeURIComponent(v);
      ecoleFetcher({ url: new URL("https://geo.api.gouv.fr/communes?" + q + "&fields=nom,centre,codesPostaux&boost=population&limit=1"), method: "GET", headers: {} })
        .then(r => { const c = JSON.parse(r.content)[0]; if (!c || !c.centre) throw 0; return autour(c.centre.coordinates[1], c.centre.coordinates[0], $("ecNomEt").value); })
        .catch(() => { liste.innerHTML = '<p class="rv-vide">Ville introuvable.</p>'; });
    };
  }

  // ----- Devoirs -----
  // Texte brut d'un contenu HTML Pronote, SANS exécuter le HTML : DOMParser produit un document inerte
  // (un <img onerror> ou un <script> venant d'un devoir n'est jamais exécuté).
  function texteHtml(h) {
    let txt = "";
    const src = String(h || "").replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n$&");
    try { const doc = new DOMParser().parseFromString(src, "text/html"); txt = doc.body ? doc.body.textContent || "" : ""; }
    catch (e) { txt = src.replace(/<[^>]+>/g, " "); }
    return txt.replace(/\n{2,}/g, "\n").trim();
  }
  // (7) couleur Pronote : on n'accepte qu'un code #hex ou rgb(n,n,n), sinon rien (jamais insérée telle quelle)
  function couleurSure(c) { c = String(c || "").trim(); return /^#[0-9a-f]{3,8}$/i.test(c) || /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i.test(c) ? c : ""; }
  function blocDevoirs() {
    const l = (cacheLire() || {}).devoirs; if (!l) return "";
    const j0 = debutJour(Date.now()), cap = s => s.charAt(0).toUpperCase() + s.slice(1), sansDate = x => !x.pour || isNaN(x.pour);
    // Rangement RELATIF : le jour est toujours nommé, calculé depuis le début de journée (un lundi vu un samedi = « dans 2 jours »).
    const grpDe = x => {
      if (sansDate(x)) return { ord: 9e15, lab: "Sans date" };
      const dd = Math.round((debutJour(x.pour) - j0) / JOUR);
      if (dd <= 0) return { ord: -1, lab: "À rendre aujourd'hui" };
      if (dd === 1) return { ord: 1, lab: "Demain" };
      if (dd <= 7) return { ord: dd, lab: cap(new Date(x.pour).toLocaleDateString("fr-FR", { weekday: "long" })) + " (dans " + dd + " jours)" };
      return { ord: 8e15, lab: "Plus tard" };
    };
    const man = rappelsMan();
    const rappelCtrl = x => {
      if (x.fait) return "";
      const date = !sansDate(x), rm = man[x.id];
      if (rm) return '<div class="ec-rm"><span class="ec-rm-on">🔔 Rappel : ' + esc(rm.lab) + '</span>' +
        '<button class="ec-rm-x" type="button" data-rmdel="' + esc(x.id) + '" aria-label="Annuler le rappel">Annuler</button></div>';
      const chips = ["soir", "demain"].concat(date ? ["veille", "2j"] : []).map(c =>
        '<button class="ec-rm-chip" type="button" data-rmset="' + esc(x.id) + '|' + c + '">' + RM_LABELS[c] + '</button>').join("");
      return '<div class="ec-rm"><button class="ec-rm-btn" type="button" data-rmind="' + esc(x.id) + '">🔔 Me rappeler</button>' +
        '<span class="ec-rm-chips" hidden>' + chips + '</span></div>';
    };
    const ligne = x => '<div class="ec-dv-wrap">' +
      '<label class="ec-dv' + (x.fait ? " fait" : "") + '" style="--mc:' + (couleurSure(x.c) || "var(--brand)") + '"><input type="checkbox" data-dv="' + esc(x.id) + '"' + (x.fait ? " checked" : "") + '>' +
      '<span><b>' + esc(x.m) + '</b><small>' + (sansDate(x) ? "Sans date d'échéance" : "Pour le " + new Date(x.pour).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })) + (x.pj ? " · 📎 " + x.pj : "") + '</small><span class="ec-dv-t">' + esc(x.t).replace(/\n/g, "<br>") + '</span></span></label>' +
      rappelCtrl(x) + '</div>';
    const reste = l.filter(x => !x.fait).length;
    // tri du plus proche au plus lointain ; les devoirs sans date passent en dernier
    const map = new Map();
    l.slice().sort((a, b) => (sansDate(a) - sansDate(b)) || (a.pour - b.pour)).forEach(x => {
      const g = grpDe(x); if (!map.has(g.lab)) map.set(g.lab, { ord: g.ord, items: [] }); map.get(g.lab).items.push(x);
    });
    const groupes = [...map.entries()].sort((a, b) => a[1].ord - b[1].ord);
    return '<section class="home-sec"><h2 class="eyebrow ec-devoirs-titre">Devoirs · ' + reste + ' à faire</h2><div class="qcard">' +
      (l.length ? groupes.map(g => '<h4 class="ec-jour">' + esc(g[0]) + '</h4>' + g[1].items.map(ligne).join("")).join("") : '<p class="muted">Aucun devoir dans les deux prochaines semaines.</p>') + '</div></section>';
  }
  function brancherDevoirs() {
    cpBody.querySelectorAll("[data-dv]").forEach(b => b.onchange = () => {
      const x = ECO.cache.devoirs.find(d => d.id === b.dataset.dv); if (!x) return;
      x.fait = b.checked; b.closest(".ec-dv").classList.toggle("fait", x.fait); cacheSauver();
      // coché aussi dans Pronote (comme sur l'appli officielle) ; sans réseau, reste coché sur l'appareil
      if (ECO.session) ECO.pawnote.assignmentStatus(ECO.session, x.id, x.fait).catch(() => {});
      if (x.fait) rappelManDel(x.id);   // devoir fait → on retire aussi son rappel « Me rappeler »
      const h = cpBody.querySelector(".ec-devoirs-titre"); if (h) h.textContent = "Devoirs · " + ECO.cache.devoirs.filter(d => !d.fait).length + " à faire";
      planifierRappels();   // recalcule les rappels de devoirs (point 10) : coché = retiré, décoché = remis
      majWidget();          // met à jour le widget (devoirs du jour)
      peindreConnecte();    // rafraîchit l'état du bouton « Me rappeler »
    });
    // Bouton « 🔔 Me rappeler » par devoir (Priorité 7) : ouvre le choix du délai
    cpBody.querySelectorAll("[data-rmind]").forEach(b => b.onclick = () => {
      const ouvrir = () => { const c = b.parentNode.querySelector(".ec-rm-chips"); if (c) c.hidden = false; b.hidden = true; };
      if (!notifsPossibles()) return;   // navigateur/desktop : les rappels sont une fonction Android
      if (!notifR().on) activerNotifs(ok => { if (ok) peindreConnecte(); }); else ouvrir();
    });
    cpBody.querySelectorAll("[data-rmset]").forEach(b => b.onclick = () => {
      const [id, code] = b.dataset.rmset.split("|"), x = (ECO.cache && ECO.cache.devoirs || []).find(d => d.id === id);
      const t = rmCalc(code, x ? x.pour : 0);
      rappelManSet(id, t, RM_LABELS[code], x ? x.m : "");
      planifierRappels(); peindreConnecte();
    });
    cpBody.querySelectorAll("[data-rmdel]").forEach(b => b.onclick = () => { rappelManDel(b.dataset.rmdel); planifierRappels(); peindreConnecte(); });
  }
  // ----- Notes -----
  const valeurNote = v => !v ? null : v.kind === 0 ? v.points : null;
  const TXT_NOTE = { 1: "Absent", 2: "Dispensé", 3: "Non noté", 4: "Inapte", 5: "Non rendu", 6: "Absent (0)", 7: "Non rendu (0)", 8: "Félicitations" };
  const ecFmt = n => n === null || n === undefined || isNaN(n) ? "—" : String(Math.round(n * 100) / 100).replace(".", ",");
  async function notesPeriode(nom) {
    const P = ECO.pawnote, s = ECO.session, tab = s.user.resources[0].tabs.get(198);
    if (!tab) return { notes: null };
    const per = tab.periods.find(p => p.name === nom) || tab.defaultPeriod || tab.periods[0];
    const g = await P.gradesOverview(s, per);
    return { notesPeriode: per.name, periodes: tab.periods.map(p => p.name), notes: {
      grades: g.grades.map(x => ({ m: x.subject && x.subject.name || "", d: +new Date(x.date), v: valeurNote(x.value), k: x.value ? x.value.kind : -1, sur: valeurNote(x.outOf) || 20, co: x.coefficient || 1, moy: valeurNote(x.average), com: x.comment || "", bonus: !!x.isBonus, opt: !!x.isOptional })).sort((a, b) => b.d - a.d),
      matieres: g.subjectsAverages.map(x => ({ m: x.subject && x.subject.name || "", c: couleurSure(x.backgroundColor), el: valeurNote(x.student), cl: valeurNote(x.class_average), sur: valeurNote(x.outOf) || 20 })),
      gen: valeurNote(g.overallAverage), cl: valeurNote(g.classAverage) } };
  }
  // évolution : moyenne (sur 20, pondérée par les coefficients) après chaque note, dans l'ordre des dates.
  // Chaque note est ramenée sur 20 (x.v / x.sur * 20) avant d'être cumulée : les barèmes /21, /17,5… sont normalisés.
  function evolution(grades) {
    const l = grades.filter(x => x.v !== null && !x.opt).slice().sort((a, b) => a.d - b.d); let sp = 0, sc = 0;
    return l.map(x => { sp += x.v / x.sur * 20 * x.co; sc += x.co; return { d: x.d, v: sp / sc }; });
  }
  // Moyenne pondérée (sur 20) d'un champ des notes (« v » = élève, « moy » = classe) : secours quand Pronote ne la fournit pas.
  function moyPond(grades, champ) {
    let sp = 0, sc = 0;
    (grades || []).forEach(x => { if (!x.opt && x.v !== null && x[champ] !== null && x[champ] !== undefined) { sp += x[champ] / x.sur * 20 * x.co; sc += x.co; } });
    return sc ? sp / sc : null;
  }
  // Graphique des notes : échelle fixe 0–20, repères 0/10/20, ligne à 10, un point par note, dernière valeur affichée, lisible en sombre.
  function courbe(pts) {
    if (pts.length < 2) return '<p class="muted">L\'évolution apparaîtra après quelques notes.</p>';
    const W = 320, Hh = 132, L = 26, R = 10, T = 26, B = 16, pw = W - L - R, ph = Hh - T - B, der = pts[pts.length - 1];
    const X = i => L + i * pw / (pts.length - 1), Y = v => T + (20 - Math.max(0, Math.min(20, v))) / 20 * ph;
    const grille = [0, 10, 20].map(v => '<line x1="' + L + '" y1="' + Y(v).toFixed(1) + '" x2="' + (W - R) + '" y2="' + Y(v).toFixed(1) + '" stroke="' + (v === 10 ? "var(--muted,#8a90a6)" : "var(--line,#d9dce8)") + '" stroke-width="1"' + (v === 10 ? ' stroke-dasharray="3 3"' : '') + '/>' +
      '<text x="' + (L - 5) + '" y="' + (Y(v) + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--muted,#8a90a6)">' + v + '</text>').join("");
    const d = pts.map((p, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(p.v).toFixed(1)).join(" ");
    const dots = pts.map((p, i) => '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="' + (i === pts.length - 1 ? 4 : 2.5) + '" fill="var(--brand,#3b5bdb)"/>').join("");
    const etiq = '<text x="' + Math.min(W - R, X(pts.length - 1) + 6).toFixed(1) + '" y="' + Math.max(T, Y(der.v) - 7).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="700" fill="var(--ink,currentColor)">' + ecFmt(der.v) + '</text>';
    return '<p class="ec-courbe-t">Évolution de ta moyenne (sur 20)</p>' +
      '<svg class="ec-courbe" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Évolution de la moyenne : de ' + ecFmt(pts[0].v) + ' à ' + ecFmt(der.v) + ' sur 20">' +
      grille + '<path d="' + d + '" fill="none" stroke="var(--brand,#3b5bdb)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + etiq + '</svg>' +
      '<p class="muted ec-aide">de ' + ecFmt(pts[0].v) + ' à <b>' + ecFmt(der.v) + '</b> après ' + pts.length + ' note' + (pts.length > 1 ? 's' : '') + '</p>';
  }
  function blocNotes() {
    const c = cacheLire() || {}, n = c.notes; if (n === undefined) return "";
    if (!n) return '<section class="home-sec"><h2 class="eyebrow">Notes</h2><div class="qcard"><p class="muted">Les notes ne sont pas consultables pour ce compte.</p></div></section>';
    const notes = n.grades.slice(0, 8).map(x => '<div class="ec-note"><span class="ec-nv">' + (x.v !== null ? ecFmt(x.v) + '<small>/' + ecFmt(x.sur) + '</small>' : '<small>' + esc(TXT_NOTE[x.k] || "—") + '</small>') + '</span>' +
      '<span><b>' + esc(x.m) + '</b><small>' + new Date(x.d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + (x.com ? " · " + esc(x.com) : "") + (x.co !== 1 ? " · coef. " + ecFmt(x.co) : "") + (x.moy !== null ? " · classe " + ecFmt(x.moy) : "") + '</small></span></div>').join("");
    const mats = n.matieres.filter(x => x.el !== null || x.cl !== null).map(x => '<div class="ec-mat" style="--mc:' + (couleurSure(x.c) || "var(--brand)") + '"><span>' + esc(x.m) + '</span><b>' + ecFmt(x.el) + '</b>' +
      '<i class="ec-barre"><i style="width:' + (x.el !== null ? Math.min(100, x.el / x.sur * 100) : 0) + '%"></i></i><small>classe ' + ecFmt(x.cl) + '</small></div>').join("");
    return '<section class="home-sec"><h2 class="eyebrow">Notes · ' + esc(c.notesPeriode || "") + '</h2>' +
      (c.periodes && c.periodes.length > 1 ? '<div class="chips ec-vue" role="group" aria-label="Période">' + c.periodes.map(p => '<button type="button" class="fchip" data-per="' + esc(p) + '" aria-pressed="' + (p === c.notesPeriode) + '">' + esc(p) + '</button>').join("") + '</div>' : "") +
      (function () {
        // Pronote ne fournit pas toujours la moyenne générale (fréquent au lycée) : on affiche alors celle calculée par l'appli.
        const genCalc = n.gen === null || n.gen === undefined, clCalc = n.cl === null || n.cl === undefined;
        const gen = genCalc ? moyPond(n.grades, "v") : n.gen, cl = clCalc ? moyPond(n.grades, "moy") : n.cl;
        return '<div class="qcard ec-gen"><span>Moyenne générale</span><b>' + (gen !== null ? ecFmt(gen) : "—") + '<small> / 20</small></b>' +
          '<small>Classe : ' + (cl !== null ? ecFmt(cl) : "—") + '</small>' +
          ((genCalc && gen !== null) || (clCalc && cl !== null) ? '<small class="ec-calc">Moyenne calculée par l\'appli (Pronote ne la fournit pas)</small>' : "") +
          courbe(evolution(n.grades)) + '</div>';
      })() +
      '<div class="qcard"><h4 class="ec-jour">Dernières notes</h4>' + (notes || '<p class="muted">Pas encore de note sur cette période.</p>') + '</div>' +
      (mats ? '<div class="qcard"><h4 class="ec-jour">Moyennes par matière</h4>' + mats + '</div>' : "") + '</section>';
  }
  function brancherNotes() {
    cpBody.querySelectorAll("[data-per]").forEach(b => b.onclick = () => {
      if (!ECO.session) { peindreConnecte("Connexion nécessaire pour changer de période."); return; }
      b.textContent = "…"; notesPeriode(b.dataset.per).then(r => { Object.assign(ECO.cache, r); cacheSauver(); if (nav.view === "ecole") peindreConnecte(); }, e => { if (nav.view === "ecole") peindreConnecte(messageErreur(e)); });
    });
  }

  // ----- Contenus des cours, vie scolaire, cantine (chacun facultatif : un onglet absent ne bloque pas la synchro) -----
  async function synchroExtra(P, s) {
    const r = {}, tabs = s.user.resources[0].tabs, now = Date.now();
    try { const res = await P.resourcesFromIntervals(s, new Date(now - 28 * JOUR), new Date(now + JOUR));
      r.contenus = res.flatMap(x => (x.contents || []).map(c => ({ m: x.subject && x.subject.name || "", d: +new Date(x.startDate), t: ((c.title || "") + " " + texteHtml(c.description)).trim().slice(0, 600) }))).filter(x => x.t); } catch (e) {}
    try { const tab = tabs.get(19); if (tab) { const n = await P.notebook(s, tab.defaultPeriod);
      r.vie = { periode: tab.defaultPeriod.name,
        absences: n.absences.map(a => ({ de: +new Date(a.startDate), a: +new Date(a.endDate), h: a.hoursMissed || 0, mn: a.minutesMissed || 0, j: a.daysMissed || 0, ok: !!a.justified, motif: a.reason || "" })).sort((x, y) => y.de - x.de),
        retards: n.delays.map(d => ({ d: +new Date(d.date), mn: d.minutes || 0, ok: !!d.justified, motif: d.reason || d.justification || "" })).sort((x, y) => y.d - x.d) }; } } catch (e) {}
    try { const m = await P.menus(s, new Date(now));
      r.menus = (m.days || []).map(d => ({ d: +new Date(d.date), midi: repas(d.lunch), soir: repas(d.dinner) })).filter(x => x.midi || x.soir); } catch (e) {}
    return r;
  }
  function repas(m) {
    if (!m) return null;
    const parts = [["Entrée", m.entry], ["Plat", m.main], ["Accompagnement", m.side], ["Fromage", m.fromage], ["Dessert", m.dessert]].filter(x => x[1] && x[1].length).map(x => [x[0], x[1].map(f => f.name).join(", ")]);
    return parts.length ? parts : null;
  }
  // ----- Évaluations à venir : cours marqués « évaluation » dans l'emploi du temps, et devoirs qui annoncent un contrôle -----
  const MOTS_EVAL = /\b(contr[oô]le|[ée]valuation|[ée]valu[ée]|interro(gation)?|devoir surveill[ée]|\bds\b|\bdst\b|test\b|examen|bac blanc|brevet blanc|partiel|tp (?:[ée]valu[ée]|not[ée])|expos[ée] not[ée]|\boral\b)/i;
  function evaluationsAVenir() {
    const c = cacheLire() || {}, now = Date.now(), l = [];
    (c.cours || []).filter(x => x.t && !x.a && x.d > now).forEach(x => l.push({ m: x.m, d: x.d, quoi: x.st && !/évaluation/i.test(x.st) ? x.st : "Évaluation" }));
    (c.devoirs || []).filter(x => x.pour >= debutJour(now) && MOTS_EVAL.test(x.t)).forEach(x => l.push({ m: x.m, d: x.pour, quoi: x.t.split("\n")[0].slice(0, 120) }));
    const vu = new Set();
    return l.sort((a, b) => a.d - b.d).filter(x => { const k = norm(x.m) + debutJour(x.d); if (vu.has(k)) return false; vu.add(k); return true; })
      .map(x => { x.rev = !sansRevision(x.m); return x; });   // rev : matière révisable (bouton affiché) ou non (EPS, AP…)
  }
  // Planning « avant un contrôle » : réparti sur les jours qui restent, avec l'étape du jour mise en avant.
  function planContro(ev) {
    const j = Math.max(0, Math.round((debutJour(ev.d) - debutJour(Date.now())) / JOUR));
    const offsets = [...new Set([j, 3, 2, 1, 0])].filter(o => o <= j).sort((a, b) => b - a);
    const action = o => o === 0 ? "Relis vite, juste avant le contrôle" : o === 1 ? "Refais tes erreurs (ton carnet)" : o === 2 ? "Fais un test de révision" : "Relis ta fiche / ton cours tranquillement";
    return '<ol class="plan-list">' + offsets.map(o => {
      const d = new Date(debutJour(ev.d) - o * JOUR).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" }), auj = o === j;
      return '<li' + (auj ? ' class="today"' : '') + '><b>' + (auj ? "Aujourd'hui" : o === 0 ? "Jour J" : "J-" + o) + '</b> · ' + d + '<br><small>' + action(o) + '</small></li>';
    }).join("") + '</ol>';
  }
  function blocEvaluations() {
    const l = evaluationsAVenir(); if (!(cacheLire() || {}).cours) return "";
    if (!l.length) return '<section class="home-sec"><h2 class="eyebrow">Avant tes contrôles</h2><div class="qcard"><p class="muted">Aucune évaluation annoncée dans Pronote pour les deux prochaines semaines.</p></div></section>';
    return '<section class="home-sec"><h2 class="eyebrow">Avant tes contrôles</h2>' + l.map((x, i) => {
      const date = new Date(x.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      return '<details class="qcard ec-plan"' + (i === 0 ? " open" : "") + '><summary><b>' + esc(x.m) + '</b><small>' + date + ' · ' + esc(x.quoi) + '</small></summary>' +
        planContro(x) +
        (x.rev ? '<button class="btn small" type="button" data-rev="' + i + '">Réviser cette matière</button>' : '<p class="muted">Pas de contenu de révision dans l\'appli pour cette matière.</p>') +
        '</details>';
    }).join("") + '</section>';
  }
  function brancherEvaluations() { const l = evaluationsAVenir(); cpBody.querySelectorAll("[data-rev]").forEach(b => b.onclick = () => reviserPour(l[+b.dataset.rev])); }
  // Matière Pronote -> matière de l'appli ; classe Pronote (« 3A », « 2nde 4 », « TG2 »…) -> niveau de l'appli
  // Libellés Pronote réels, souvent en majuscules et abrégés (« SC. VIE & TERRE », « PHYS-CHIMIE », « HIST-GEO »…).
  // L'ordre compte : les cas précis (enseignement scientifique, SES, SI…) passent avant le mot générique « sciences ».
  const MATIERES_PRONOTE = [[/math/, "maths"], [/fran[cç]ais|lettres/, "francais"],
    [/enseignement scientifique|\bens sci/, "ens-sci"],
    [/\bsvt\b|vie.*terre/, "svt"],
    [/phys.*chimie|\bchimie\b|physique(?!.*sport)/, "pc"],
    [/hist.*geo|\bhist\b|histoire/, "histoire"], [/geograph/, "geographie"],
    [/anglais/, "anglais"], [/espagnol/, "espagnol"], [/allemand/, "allemand"], [/italien/, "italien"], [/portugais/, "portugais"],
    [/latin|\blca\b/, "latin"], [/grec/, "grec"], [/arabe/, "arabe"], [/chinois/, "chinois"], [/russe/, "russe"], [/japonais/, "japonais"],
    [/philo/, "philosophie"], [/\bnsi\b|num[ée]rique et sciences info/, "nsi"], [/\bsnt\b/, "snt"], [/hggsp|g[ée]opolitique/, "hggsp"],
    [/\bhlp\b|humanit[ée]s/, "hlp"], [/sciences de l ?ingenieur|\bsi\b/, "si"],
    [/\bses\b|eco.*social|sciences [ée]conomiques|[ée]conomiques et sociales/, "ses"], [/\bemc\b|moral.*civique|\bcivique\b/, "emc"],
    [/techno/, "techno"], [/sciences/, "sciences"]];
  // normalisation : minuscules, sans accents (norm) PUIS sans ponctuation (« . », « & », « - », « / » -> espaces),
  // espaces multiples réduits. Les suffixes LV1/LV2 sont retirés pour ne pas gêner la reconnaissance.
  const normMat = s => norm(String(s || "")).replace(/\blv\s*[12]\b/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  const matiereApp = nom => { const n = normMat(nom); const r = MATIERES_PRONOTE.find(([re]) => re.test(n)); return r ? r[1] : ""; };
  // Matières sans contenu dans l'appli (EPS, AP, PP, vie de classe…) : on n'y propose pas de révision (bouton masqué).
  const sansRevision = nom => /\beps\b|sportive|\bsport\b|\bap\b|\bpp\b|accompagnement|vie de classe|vie scolaire|devoirs faits|orientation|heure de vie/.test(normMat(nom));
  function niveauApp(classe) {
    const c = norm(classe || "").replace(/\s+/g, "");
    const r = [[/^cp/, "cp"], [/^ce1/, "ce1"], [/^ce2/, "ce2"], [/^cm1/, "cm1"], [/^cm2/, "cm2"], [/^(6|six)/, "6e"], [/^(5|cinq)/, "5e"], [/^(4|quat)/, "4e"], [/^(3|trois)/, "3e"],
      [/^(2|sec|2nd)/, "2nde"], [/^(1|prem)/, "1re"], [/^(t|term)/, "tle"]].find(([re]) => re.test(c));
    return r ? r[1] : (maClasse() || "6e");
  }
  // « Réviser » : ouvre la Révision avec la matière, la classe et le texte des dernières séances (cahier de textes) ;
  // l'appli y repère les chapitres et notions qui existent déjà dans ses tests (comme « Scanner mon cours »).
  function reviserPour(ev) {
    const c = cacheLire() || {}, niv = niveauApp((ECO.compte || {}).classe);
    let mid = matiereApp(ev.m); if (mid && !PROGRAMME.matieres.some(m => m.id === mid && m.niveaux.includes(niv))) mid = "";
    // Pré-remplissage : titre de l'évaluation + dernières séances du cahier de textes (on garde le texte, on ne le vide pas).
    const seances = (c.contenus || []).filter(x => normMat(x.m) === normMat(ev.m)).sort((a, b) => b.d - a.d).slice(0, 8).map(x => x.t);
    const texte = [ev.quoi && !/^[ée]valuation$/i.test(ev.quoi) ? ev.quoi : ""].concat(seances).join("\n").replace(/\n{2,}/g, "\n").trim();
    rv.niv = niv; rv.mid = mid; rv.coches = []; rv.txt = texte;
    rv.ecoleFlash = mid ? "ok" : "choix";   // bandeau affiché une fois en haut de Révision
    rv.focusTxt = true;                      // curseur placé dans le champ « Ce que je dois réviser » (ou sur la matière si inconnue)
    // On ouvre toujours Révision (jamais de test lancé automatiquement) : l'élève voit sa sélection et complète le thème.
    if (mid && typeof chargerMatiere === "function") chargerMatiere(mid).then(viewRevision, viewRevision);
    else viewRevision();
  }
  // ----- Vie scolaire et cantine -----
  function blocVieScolaire() {
    const c = cacheLire() || {}, v = c.vie, mn = c.menus; if (!v && !mn) return "";
    const dur = a => a.j >= 1 ? a.j + " jour" + (a.j > 1 ? "s" : "") : (a.h ? a.h + " h" : "") + (a.mn ? " " + a.mn + " min" : "");
    const jour = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    let h = '<section class="home-sec"><h2 class="eyebrow">Vie scolaire' + (v ? " · " + esc(v.periode) : "") + '</h2>';
    if (v) h += '<div class="qcard ec-vie"><div class="ec-chiffres"><span><b>' + v.absences.length + '</b> absence' + (v.absences.length > 1 ? "s" : "") + '</span><span><b>' + v.retards.length + '</b> retard' + (v.retards.length > 1 ? "s" : "") + '</span>' +
      '<span><b>' + (v.absences.filter(a => !a.ok).length + v.retards.filter(r => !r.ok).length) + '</b> à justifier</span></div>' +
      v.absences.slice(0, 5).map(a => '<div class="ec-li"><b>Absence</b> · ' + jour(a.de) + (debutJour(a.a) !== debutJour(a.de) ? " → " + jour(a.a) : "") + ' · ' + dur(a) + '<small>' + (a.ok ? "Justifiée" : "Non justifiée") + (a.motif ? " · " + esc(a.motif) : "") + '</small></div>').join("") +
      v.retards.slice(0, 5).map(r => '<div class="ec-li"><b>Retard</b> · ' + jour(r.d) + ' · ' + r.mn + ' min<small>' + (r.ok ? "Justifié" : "Non justifié") + (r.motif ? " · " + esc(r.motif) : "") + '</small></div>').join("") + '</div>';
    if (mn && mn.length) {
      const auj = mn.find(x => debutJour(x.d) === debutJour(Date.now())) || mn.find(x => x.d > Date.now()) || mn[0];
      const r = auj.midi || auj.soir;
      h += '<div class="qcard ec-menu"><h4 class="ec-jour">Cantine · ' + new Date(auj.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + (auj.midi ? "" : " (soir)") + '</h4>' +
        r.map(([t, x]) => '<div class="ec-li"><b>' + t + '</b><small>' + esc(x) + '</small></div>').join("") + '</div>';
    }
    return h + '</section>';
  }

  // =====================================================================
  //  NOTIFICATIONS (Android) — réglables dans Réglages › École
  // =====================================================================
  const NOTIF_CLE = "jeux-ecole-notifs";
  const NOTIF_DEF = { on: false, soir: true, heure: "19:00", veille: true, note: true, annule: true, salle: true, avant: false, bandeau: true, pendant: false, devoirs: true };
  const notifR = () => { try { return Object.assign({}, NOTIF_DEF, JSON.parse(localStorage.getItem(NOTIF_CLE) || "{}")); } catch (e) { return Object.assign({}, NOTIF_DEF); } };
  const notifSet = o => { try { localStorage.setItem(NOTIF_CLE, JSON.stringify(Object.assign(notifR(), o))); } catch (e) {} };
  const notifsPossibles = () => !!(window.AndroidEcole && window.AndroidEcole.notifier);
  // ----- Rappels de devoirs choisis « à la main » (Priorité 7) : un bouton par devoir -----
  // Stockés 100 % sur l'appareil, sous une clé « ecole » volontairement EXCLUE de l'Export/Import
  //   (rien de Pronote ne quitte l'appareil) ; ajoutée au bouton « Réinitialiser ».
  //   Forme : { [idDevoir]: { t: horodatage, lab: "La veille", m: "Maths" } }.
  const RAPPELS_MAN = "jeux-ecole-rappels-manuels";
  const rappelsMan = () => { try { return JSON.parse(localStorage.getItem(RAPPELS_MAN) || "{}") || {}; } catch (e) { return {}; } };
  const rappelsManEcrire = o => { try { localStorage.setItem(RAPPELS_MAN, JSON.stringify(o)); } catch (e) {} };
  function rappelManSet(id, t, lab, m) { const o = rappelsMan(); o[id] = { t: t, lab: lab, m: m }; rappelsManEcrire(o); }
  function rappelManDel(id) { const o = rappelsMan(); if (o[id]) { delete o[id]; rappelsManEcrire(o); } }
  // Les quatre délais proposés (heure du soir = 18 h ; repli « dans 1 h » si l'instant est déjà passé)
  const RM_SOIR = 18;
  function rmHeure(base, h) { const d = new Date(base); d.setHours(h, 0, 0, 0); return d.getTime(); }
  function rmCalc(code, pour) {
    const now = Date.now(), mini = now + 36e5;   // au plus tôt dans 1 h
    let t;
    if (code === "soir") t = rmHeure(now, RM_SOIR);
    else if (code === "demain") { const d = new Date(now); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); t = d.getTime(); }
    else if (code === "veille") t = rmHeure(pour - JOUR, RM_SOIR);
    else if (code === "2j") t = rmHeure(pour - 2 * JOUR, RM_SOIR);
    return (t && t > now) ? t : mini;
  }
  const RM_LABELS = { soir: "Ce soir", demain: "Demain matin", veille: "La veille", "2j": "2 jours avant" };
  // Autorisation demandée seulement quand l'élève active les rappels (Android 13+ : fenêtre du système)
  function activerNotifs(apres) {
    const id = "n" + Date.now();
    window.__notifPerm = (rid, ok) => { if (rid !== id) return; notifSet({ on: !!ok }); planifierRappels(); if (apres) apres(ok); };
    window.AndroidEcole.demanderNotif(id);
  }

  // ===== Rappel quotidien de révision (Lot B10) : notification « ta révision du jour (5 min) ».
  // INDÉPENDANT de Pronote (marche sans École). Donnée persistante RAPPEL_REV = { on, heure }.
  // Le texte s'appuie sur le carnet d'erreurs (NOTIONS) ; AUCUNE donnée Pronote n'y figure.
  const RAPPEL_REV = "jeux-rappel-revision";
  const RREV_DEF = { on: false, heure: "18:30" };
  const rrevR = () => { try { return Object.assign({}, RREV_DEF, JSON.parse(localStorage.getItem(RAPPEL_REV) || "{}")); } catch (e) { return Object.assign({}, RREV_DEF); } };
  const rrevSet = o => { try { localStorage.setItem(RAPPEL_REV, JSON.stringify(Object.assign(rrevR(), o))); } catch (e) {} };
  function activerRappelRev(apres) {
    if (!notifsPossibles()) { if (apres) apres(false); return; }
    const id = "r" + Date.now();
    window.__notifPerm = (rid, ok) => { if (rid !== id) return; rrevSet({ on: !!ok }); planifierRappels(); if (apres) apres(ok); };
    window.AndroidEcole.demanderNotif(id);
  }
  function rappelRevAlarmes() {
    const r = rrevR(); if (!r.on) return [];
    const m = /^(\d\d):(\d\d)$/.exec(r.heure) || [0, 18, 30], hh = +m[1], mm = +m[2], now = Date.now(), out = [];
    const nbNot = Object.values(lsGet(NOTIONS, {}) || {}).filter(x => (x.ok || 0) < 1).length;
    const texte = nbNot > 0
      ? "Tu as " + nbNot + " notion" + (nbNot > 1 ? "s" : "") + " à revoir. 5 minutes pour les maîtriser !"
      : "5 minutes de révision pour garder le rythme 🎯";
    for (let k = 0; k < 14; k++) {
      const t = debutJour(now) + k * JOUR + (hh * 60 + mm) * 60000;
      if (t <= now) continue;
      out.push({ t: t, titre: "Ta révision du jour (5 min)", texte: texte, action: "seance", bouton: "Réviser" });
    }
    return out;
  }
  function reglagesRappelRev() {
    if (!notifsPossibles()) return "";
    const r = rrevR();
    return '<section class="set-sec"><h2 class="eyebrow">Rappel de révision</h2><div class="qcard set-card">' +
      '<label class="ec-set"><span><b>Rappel quotidien</b><small>Une notification « ta révision du jour (5 min) », selon ce que tu dois revoir</small></span><input type="checkbox" id="rrOn"' + (r.on ? " checked" : "") + '></label>' +
      '<label class="ec-set"><span><b>Heure du rappel</b></span><input type="time" id="rrHeure" value="' + esc(r.heure) + '"' + (r.on ? "" : " disabled") + '></label>' +
      '</div></section>';
  }
  function brancherReglagesRappelRev() {
    if (!$("rrOn")) return;
    $("rrOn").onchange = () => { if ($("rrOn").checked) activerRappelRev(() => viewReglages()); else { rrevSet({ on: false }); planifierRappels(); viewReglages(); } };
    if ($("rrHeure")) $("rrHeure").onchange = () => { if (/^\d\d:\d\d$/.test($("rrHeure").value)) { rrevSet({ heure: $("rrHeure").value }); planifierRappels(); } };
  }
  function carteRappels() {
    if (!notifsPossibles() || notifR().on) return "";
    return '<div class="qcard ec-rappel"><b>🔔 Rappels</b><p>Chaque soir : tes cours du lendemain et les devoirs à rendre ; la veille d\'une évaluation : « Révise ! » ; nouvelles notes, cours annulés, changements de salle.</p>' +
      '<button class="btn" id="ecNotifOn" type="button">Activer les notifications</button><small>Réglables dans Réglages › École.</small></div>';
  }
  // Rappels à heure fixe, calculés ici à partir des données gardées, puis confiés à Android (Planif)
  function planifierRappels() {
    if (!notifsPossibles()) return;
    const r = notifR(), c = cacheLire() || {}, now = Date.now(), alarmes = [];
    if (r.on && c.cours) {
      const [hh, mm] = (r.heure || "19:00").split(":").map(Number), evals = evaluationsAVenir();
      for (let k = 0; k < 14; k++) {
        const jour = debutJour(now) + k * JOUR, t = jour + (hh * 60 + mm) * 60000, dem = debutJour(jour + JOUR + 3 * 36e5);
        if (t <= now) continue;
        const cd = c.cours.filter(x => debutJour(x.d) === dem && !x.a), dv = (c.devoirs || []).filter(x => debutJour(x.pour) === dem && !x.fait);
        if (r.soir && (cd.length || dv.length)) {
          const mats = [...new Set(cd.map(x => x.m))];
          alarmes.push({ t: t, titre: "Demain : " + (mats.length ? mats.join(", ") : "pas de cours") + " — pense à ton sac",
            texte: (cd.length ? "Premier cours à " + H(cd[0].d) + (cd[0].s ? " (salle " + cd[0].s + ")" : "") + ". " : "") + (dv.length ? "À rendre : " + dv.map(x => x.m + " (" + x.t.split("\n")[0].slice(0, 60) + ")").join(" ; ") : "Pas de devoir à rendre."), action: "ecole" });
        }
        if (r.veille) evals.filter(e => debutJour(e.d) === dem).forEach((e, i) => alarmes.push({ t: t + 60000 * (i + 1), titre: "Demain : évaluation de " + e.m + ". Révise !", texte: e.quoi, action: "reviser:" + e.m + "|" + e.d, bouton: "Réviser" }));
      }
      if (r.avant) c.cours.filter(x => !x.a && x.d - 6e5 > now && x.d < now + 14 * JOUR).forEach(x => alarmes.push({ t: x.d - 6e5, titre: "Dans 10 min : " + x.m, texte: [x.s ? "Salle " + x.s : "", x.p].filter(Boolean).join(" · ") || "Prochain cours", action: "ecole" }));
      // Rappels de devoirs (point 10) : pour chaque devoir NON fait, un rappel la veille à l'heure choisie
      // (ou dans 1 h si la veille est déjà passée). Cocher le devoir le retire ; décocher le remet (recalcul à chaque fois).
      if (r.devoirs) (c.devoirs || []).filter(x => !x.fait && x.pour && !isNaN(x.pour) && x.pour > now).forEach(x => {
        const veille = debutJour(x.pour) - JOUR + (hh * 60 + mm) * 60000, t = veille > now ? veille : now + 36e5;
        if (t < now + 14 * JOUR) alarmes.push({ t: t, titre: "N'oublie pas : " + x.m, texte: "Pour " + new Date(x.pour).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " — " + (x.t.split("\n")[0] || "devoir").slice(0, 80), action: "ecole" });
      });
    }
    // Rappels de devoirs choisis « à la main » (Priorité 7) : indépendants de l'option automatique.
    if (r.on) { const man = rappelsMan(), devs = (c.devoirs || []); Object.keys(man).forEach(id => {
      const d = man[id]; if (!d || !d.t || d.t <= now || d.t > now + 60 * JOUR) return;
      const x = devs.find(v => v.id === id); if (x && x.fait) return;   // devoir fait → plus de rappel
      const nom = (x && x.m) || d.m || "devoir";
      const quand = x && x.pour && !isNaN(x.pour) ? " — pour le " + new Date(x.pour).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) : "";
      alarmes.push({ t: d.t, titre: "🔔 Devoir : " + nom, texte: (x ? (x.t.split("\n")[0] || "").slice(0, 70) : "À faire") + quand, action: "ecole" });
    }); }
    rappelRevAlarmes().forEach(a => alarmes.push(a));   // rappel quotidien de révision (Lot B10), indépendant de Pronote
    try { window.AndroidEcole.planifier(JSON.stringify({ alarmes: alarmes })); window.AndroidEcole.synchroFond(!!r.on); } catch (e) {}
    planifierPendant();            // notification « en cours » (point 5)
    if (_ecBandeau) ecBandeauTick();   // rafraîchir le bandeau tout de suite après une synchro
    return alarmes;
  }
  // Alertes après une synchronisation : nouvelles notes, cours annulés, changements de salle (une par une, selon les réglages)
  function alertesChangements(avant, apres) {
    const r = notifR(), l = []; if (!r.on || !notifsPossibles() || !avant.synchro) return l;
    const cle = x => x.m + "|" + x.d, now = Date.now();
    if (r.note && avant.notes && apres.notes && avant.notesPeriode === apres.notesPeriode) {
      const vu = new Set(avant.notes.grades.map(g => g.m + "|" + g.d + "|" + g.v + "|" + g.com));
      apres.notes.grades.filter(g => !vu.has(g.m + "|" + g.d + "|" + g.v + "|" + g.com)).slice(0, 5).forEach(g => l.push({ titre: "Nouvelle note en " + g.m,
        texte: (g.v !== null ? ecFmt(g.v) + "/" + ecFmt(g.sur) : (TXT_NOTE[g.k] || "")) + (g.com ? " · " + g.com : "") + (g.moy !== null ? " · moyenne de la classe " + ecFmt(g.moy) : ""), action: "ecole" }));
    }
    const anciens = new Map((avant.cours || []).map(x => [cle(x), x]));
    (apres.cours || []).filter(x => x.f > now).forEach(x => {
      const o = anciens.get(cle(x)); if (!o) return;
      const jour = new Date(x.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " à " + H(x.d);
      if (r.annule && x.a && !o.a) l.push({ titre: "Cours annulé : " + x.m, texte: jour + (x.st ? " · " + x.st : ""), action: "ecole" });
      else if (r.salle && !x.a && x.s && o.s && x.s !== o.s) l.push({ titre: "Changement de salle : " + x.m, texte: jour + " · salle " + x.s + " (au lieu de " + o.s + ")", action: "ecole" });
      else if (r.salle && !x.a && /salle/i.test(x.st) && !/salle/i.test(o.st)) l.push({ titre: "Changement de salle : " + x.m, texte: jour + (x.s ? " · salle " + x.s : ""), action: "ecole" });
    });
    if (l.length) try { window.AndroidEcole.notifier(JSON.stringify(l)); } catch (e) {}
    return l;
  }
  // Réglages › École
  function reglagesEcole() {
    if (!notifsPossibles()) return "";
    const r = notifR(), ligne = (k, t, d) => '<label class="ec-set"><span><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : "") + '</span><input type="checkbox" data-en="' + k + '"' + (r[k] ? " checked" : "") + (r.on ? "" : " disabled") + '></label>';
    return '<section class="set-sec"><h2 class="eyebrow">École (Pronote)</h2><div class="qcard set-card">' +
      '<label class="ec-set"><span><b>Notifications</b><small>' + (r.on ? "Activées" : "Désactivées") + ' · synchronisation toutes les 1 à 2 h, jamais la nuit</small></span><input type="checkbox" id="enOn"' + (r.on ? " checked" : "") + '></label>' +
      ligne("soir", "Rappel du soir", "Cours du lendemain et devoirs à rendre") +
      '<label class="ec-set"><span><b>Heure du rappel</b></span><input type="time" id="enHeure" value="' + esc(r.heure) + '"' + (r.on ? "" : " disabled") + '></label>' +
      ligne("veille", "Veille d'évaluation", "« Demain : évaluation de… Révise ! »") + ligne("note", "Nouvelle note", "") + ligne("annule", "Cours annulé", "") + ligne("salle", "Changement de salle", "") +
      ligne("avant", "10 minutes avant chaque cours", "Le prochain cours et la salle") +
      ligne("devoirs", "Rappels de devoirs", "La veille d'un devoir à rendre : « n'oublie pas… »") +
      ligne("pendant", "Notification pendant le cours", "Reste affichée pendant l'heure, avec le temps restant (même appli fermée)") +
      // Le bandeau est dans l'appli : il ne dépend pas des notifications, donc jamais désactivé par « Notifications ».
      '<label class="ec-set"><span><b>Bandeau pendant les cours</b><small>Petit compte à rebours « fin dans X » en bas de l\'écran</small></span><input type="checkbox" data-en="bandeau"' + (r.bandeau ? " checked" : "") + '></label>' +
      '</div></section>';
  }
  function brancherReglagesEcole() {
    if (!$("enOn")) return;
    $("enOn").onchange = () => { if ($("enOn").checked) activerNotifs(() => viewReglages()); else { notifSet({ on: false }); planifierRappels(); viewReglages(); } };
    cpBody.querySelectorAll("[data-en]").forEach(b => b.onchange = () => { notifSet({ [b.dataset.en]: b.checked }); planifierRappels(); planifierPendant(); if (typeof ecBandeauTick === "function") ecBandeauTick(); });
    $("enHeure").onchange = () => { if (/^\d\d:\d\d$/.test($("enHeure").value)) { notifSet({ heure: $("enHeure").value }); planifierRappels(); } };
  }
  // Accueil : évaluations des 7 prochains jours (déjà visibles dans l'onglet École) + lancement direct de la révision.
  let _eval7 = [];
  window.ecoleEvals7j = function () {
    if (!ecolePont()) return [];
    if (!ECO.compte) { try { ECO.compte = coffreLire(); } catch (e) {} }
    if (!ECO.compte || !cacheLire()) return [];
    const fin = debutJour(Date.now()) + 8 * JOUR;
    _eval7 = evaluationsAVenir().filter(e => e.d < fin);
    return _eval7.map(e => ({ m: e.m, d: e.d, quoi: e.quoi, rev: e.rev }));
  };
  window.ecoleReviser = function (i) { const e = _eval7[i]; if (!e) return; if (!ECO.compte) { try { ECO.compte = coffreLire(); } catch (x) {} } reviserPour(e); };
  // ----- Point 4 : bandeau compte à rebours (dans l'appli, visible sur tous les onglets) -----
  const salleTxt = c => c.s ? " · " + (/^salle/i.test(c.s) ? "" : "salle ") + c.s : "";
  let _ecBandeau = null;
  function ecBandeauEl() {
    if (_ecBandeau) return _ecBandeau;
    const el = document.createElement("div"); el.id = "ecBandeau"; el.className = "ec-bandeau"; el.hidden = true;
    el.setAttribute("role", "button"); el.setAttribute("tabindex", "0"); el.setAttribute("aria-live", "polite");
    el.onclick = () => { if (typeof goTab === "function") goTab("ecole"); };
    document.body.appendChild(el); _ecBandeau = el; return el;
  }
  function ecBandeauInfo() {
    if (!ecolePont() || !notifR().bandeau) return null;
    if (!ECO.compte) { try { ECO.compte = coffreLire(); } catch (e) {} }
    if (!ECO.compte) return null;
    const cs = ((cacheLire() || {}).cours || []).filter(c => !c.a), now = Date.now();
    const enCours = cs.find(c => c.d <= now && now < c.f);
    const tps = ms => ms <= 60000 ? Math.max(0, Math.round(ms / 1000)) + " s" : dansMin(ms);
    if (enCours) return { cls: "encours", txt: "🟢 " + enCours.m + salleTxt(enCours) + " · fin dans " + tps(enCours.f - now) };
    const proch = cs.find(c => c.d > now);
    if (proch && proch.d - now <= 30 * 60000 && debutJour(proch.d) === debutJour(now))
      return { cls: "", txt: "⏭️ Prochain : " + proch.m + salleTxt(proch) + " · dans " + tps(proch.d - now) };
    return null;
  }
  function ecBandeauTick() {
    const el = ecBandeauEl(), info = ecBandeauInfo();
    if (!info) { if (!el.hidden) { el.hidden = true; document.body.classList.remove("avec-bandeau"); document.body.style.paddingBottom = ""; } return; }
    el.hidden = false; const cls = "ec-bandeau" + (info.cls ? " " + info.cls : "");
    if (el.className !== cls) el.className = cls;
    if (el.textContent !== info.txt) el.textContent = info.txt;   // textContent : données Pronote jamais interprétées comme HTML
    document.body.classList.add("avec-bandeau");
    // Réservation DYNAMIQUE : le bandeau se pose juste au-dessus de la barre d'onglets (ou du bas si elle est masquée),
    // et on ajoute au bas de la page la place RÉELLE = hauteur de la barre d'onglets + hauteur mesurée du bandeau.
    const tb = document.getElementById("tabbar"), tbH = (tb && !tb.hidden && tb.offsetParent !== null) ? tb.offsetHeight : 0;
    const bas = (tbH ? tbH + 6 : 10) + "px"; if (el.style.bottom !== bas) el.style.bottom = bas;
    const h = el.offsetHeight || 40, pad = (tbH + h + 14) + "px";
    if (document.body.style.paddingBottom !== pad) document.body.style.paddingBottom = pad;
  }
  // Rafraîchi chaque seconde (lecture du cache, aucune requête ; la WebView est gelée quand l'appli est en arrière-plan).
  if (ecolePont()) ECOLE_PRET.then(() => { ecBandeauTick(); setInterval(ecBandeauTick, 1000); });

  // ----- Point 5 : notification « en cours » (Android, ongoing) — confie à Android les cours du jour -----
  function planifierPendant() {
    const pont = ecolePont(); if (!pont || typeof pont.coursPendant !== "function") return;
    const r = notifR(), c = cacheLire() || {}, now = Date.now();
    const cours = (c.cours || []).filter(x => !x.a && x.f > now && x.d < now + JOUR)
      .map(x => ({ d: x.d, f: x.f, m: x.m, s: x.s || "" }));
    try { pont.coursPendant(JSON.stringify({ on: !!(r.on && r.pendant), cours: cours })); } catch (e) {}
  }

  // ----- Point 11 : widget écran d'accueil — écrit un mini-cache (prochain cours + devoirs du jour) pour Android -----
  function majWidget() {
    const pont = ecolePont(); if (!pont || typeof pont.widget !== "function") return;
    const c = cacheLire() || {}, now = Date.now(), cs = (c.cours || []).filter(x => !x.a);
    const enCours = cs.find(x => x.d <= now && now < x.f), proch = cs.find(x => x.d > now);
    let cours;
    if (enCours) cours = "En cours : " + enCours.m + salleTxt(enCours) + " · fin " + H(enCours.f);
    else if (proch && debutJour(proch.d) === debutJour(now)) cours = "Prochain : " + proch.m + " à " + H(proch.d) + salleTxt(proch);
    else if (proch) cours = "Prochain : " + new Date(proch.d).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" }) + " " + H(proch.d) + " · " + proch.m;
    else cours = "Pas de cours à venir";
    const dvj = (c.devoirs || []).filter(x => !x.fait && x.pour && !isNaN(x.pour) && debutJour(x.pour) === debutJour(now));
    const devoirs = dvj.length ? dvj.length + " devoir" + (dvj.length > 1 ? "s" : "") + " à rendre aujourd'hui" : "Aucun devoir aujourd'hui";
    const maj = c.synchro ? "Maj " + new Date(c.synchro).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "";
    try { pont.widget(JSON.stringify({ cours: cours, devoirs: devoirs, maj: maj })); } catch (e) {}
  }

  // Toucher une notification : onglet École, ou test de révision de l'évaluation
  window.__ecoleAction = a => {
    if (a === "seance") { if (typeof seanceDuJour === "function" && !seanceDuJour() && typeof viewRevision === "function") viewRevision(); return; }
    if (/^reviser:/.test(a)) { const [m, d] = a.slice(8).split("|"); if (!ECO.compte) ECO.compte = coffreLire(); reviserPour({ m: m, d: +d, quoi: "Évaluation" }); return; }
    viewEcole();
  };
  // Planifie les rappels dès le démarrage (école ET rappel de révision), même sans Pronote connecté.
  if (typeof window.AndroidEcole !== "undefined" && window.AndroidEcole) try { setTimeout(planifierRappels, 1200); } catch (e) {}
  // Synchronisation en arrière-plan : index.html#sync dans une WebView invisible (SyncWorker)
  if (location.hash === "#sync" && window.AndroidEcole) setTimeout(() => {
    const fin = () => { try { window.AndroidEcole.syncTermine(); } catch (e) {} };
    ECO.compte = coffreLire(); if (!ECO.compte || !notifR().on) return fin();
    synchroniser().then(fin, fin);
  }, 0);
  // Accès pour les tests automatiques (index.html#test) UNIQUEMENT — retiré de la version livrée par tools/release.js
  // (entre les repères ci-dessous), donc l'APK et le .exe n'exposent jamais l'état interne de l'onglet École.
  /*ECOLE-DEV-DEBUT*/
  if (location.hash === "#test") window.__ECO = { ECO: ECO, vue: vue, peindre: () => peindreConnecte(), planifier: () => planifierRappels(),
    alertes: (a, b) => alertesChangements(a, b), setCache: c => { ECO.cache = c; }, setCompte: c => { ECO.compte = c; },
    matiereApp: matiereApp, evaluationsAVenir: evaluationsAVenir, carteAujourdhui: carteAujourdhui, alerteCours: alerteCours,
    reviserPour: reviserPour, blocEDT: blocEDT, MOTS_EVAL: MOTS_EVAL, ecBandeauTick: ecBandeauTick, planifierPendant: planifierPendant,
    blocNotes: blocNotes, blocDevoirs: blocDevoirs, sansRevision: sansRevision, carteAuj: carteAujourdhui,
    estReseau: estReseau, actualiser: actualiser, blocEvaluations: blocEvaluations, majWidget: majWidget, icsContenu: icsContenu, exporterAgenda: exporterAgenda };
  /*ECOLE-DEV-FIN*/
