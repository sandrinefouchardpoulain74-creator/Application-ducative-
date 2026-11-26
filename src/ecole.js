  // =====================================================================
  //  ONGLET « ÉCOLE » — Pronote (étape 1 : connexion)
  //  Bibliothèque Pawnote-LTS (@blockshub/pawnote-lts, équipe Papillon, GPL-3.0), chargée seulement ici (ecole/pawnote-lts.js).
  //  Les requêtes partent directement de l'appareil vers le serveur Pronote de l'établissement, par le pont natif
  //  (Android : AndroidEcole ; Windows : à venir) : un navigateur ne peut pas joindre Pronote (règle CORS).
  //  Identifiants et jetons : chiffrés sur l'appareil (Android Keystore). Rien n'est envoyé ailleurs.
  // =====================================================================
  const AVERT_PRONOTE = "Application non officielle, sans lien avec Index-Education.";
  const ECO = { pawnote: null, session: null, compte: null, attente: {}, n: 0, etat: "" };
  const ecolePont = () => window.AndroidEcole || null;
  // Requêtes HTTP de Pawnote -> pont natif (pas de CORS, pas de serveur intermédiaire)
  function ecoleFetcher(req) {
    return new Promise((ok, ko) => {
      const id = "e" + (++ECO.n), h = {};
      if (req.headers) { if (typeof req.headers.forEach === "function" && typeof req.headers.get === "function") req.headers.forEach((v, k) => { h[k] = v; }); else Object.assign(h, req.headers); }
      ECO.attente[id] = { ok: ok, ko: ko };
      ecolePont().requete(id, req.method || "GET", req.url.href || String(req.url), JSON.stringify(h), req.content || "", (req.redirect || "follow") === "follow");
    });
  }
  window.__ecoleRetour = (id, statut, entetes, corps, erreur) => {
    const p = ECO.attente[id]; if (!p) return; delete ECO.attente[id];
    if (erreur) p.ko(new Error(erreur)); else p.ok({ status: statut, content: corps, headers: JSON.parse(entetes || "{}") });
  };
  function chargerPawnote() {
    if (ECO.pawnote) return Promise.resolve(ECO.pawnote);
    return new Promise((ok, ko) => { const s = document.createElement("script"); s.src = "ecole/pawnote-lts.js"; s.onload = () => { ECO.pawnote = window.Pawnote; ok(ECO.pawnote); }; s.onerror = () => ko(new Error("pawnote absent")); document.head.appendChild(s); });
  }
  // Coffre chiffré (Android Keystore) : le compte (adresse, identifiant, jeton, et mot de passe s'il a servi)
  const coffreLire = () => { try { const v = ecolePont().lire("compte"); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const coffreSauver = c => { try { return ecolePont().sauver("compte", JSON.stringify(c)); } catch (e) { return false; } };
  function appareilId() {
    let c = null; try { c = ecolePont().lire("appareil"); } catch (e) {}
    if (!c) { c = "appli-educative-" + Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join(""); try { ecolePont().sauver("appareil", c); } catch (e) {} }
    return c;
  }
  function messageErreur(e) {
    const n = (e && (e.name || "")) + " " + (e && e.message || "");
    if (/BadCredentials/.test(n)) return "Identifiant, mot de passe ou code incorrect.";
    if (/SuspendedIP|RateLimited/.test(n)) return "Trop de tentatives : Pronote bloque provisoirement les connexions. Réessaie plus tard.";
    if (/PageUnavailable|Unreachable/.test(n)) return "Adresse Pronote introuvable : vérifie l'adresse de ton établissement.";
    if (/BusyPage|indisponible|réseau/i.test(n)) return "Pronote ne répond pas : vérifie ta connexion Internet.";
    if (/Security|DoubleAuth/.test(n)) return "Ton compte demande une double authentification : connecte-toi plutôt avec le QR code.";
    if (/AccountDisabled/.test(n)) return "Ce compte est désactivé.";
    return "La connexion à Pronote a échoué (" + esc(String(e && e.message || e)).slice(0, 120) + ").";
  }
  async function apresConnexion(P, s, ref, motDePasse) {
    const res = s.user.resources[0] || {};
    ECO.session = s;
    ECO.compte = { url: ref.url, kind: ref.kind, username: ref.username, token: ref.token, navigatorIdentifier: ref.navigatorIdentifier || "",
      motDePasse: motDePasse || (ECO.compte && ECO.compte.motDePasse) || "", nom: s.user.name, classe: res.className || "", etab: res.establishmentName || "", synchro: Date.now() };
    coffreSauver(ECO.compte);
  }
  async function reconnecter() {
    const P = await chargerPawnote(), c = coffreLire(); if (!c) return false;
    ECO.compte = c;
    const base = { url: c.url, kind: c.kind, username: c.username, deviceUUID: appareilId(), navigatorIdentifier: c.navigatorIdentifier || undefined };
    try { const s = P.createSessionHandle(ecoleFetcher); const r = await P.loginToken(s, Object.assign({ token: c.token }, base)); await apresConnexion(P, s, r); return true; }
    catch (e) {
      if (!c.motDePasse) throw e;
      const s = P.createSessionHandle(ecoleFetcher); const r = await P.loginCredentials(s, Object.assign({ password: c.motDePasse }, base)); await apresConnexion(P, s, r, c.motDePasse); return true;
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
    if (ECO.session) return peindreConnecte();
    cpBody.innerHTML = '<div class="qcard"><p class="muted">Connexion à Pronote…</p></div>';
    reconnecter().then(ok => ok ? peindreConnecte() : peindreConnexion(), e => peindreConnexion(messageErreur(e) + " Reconnecte-toi."));
  }
  function peindreConnexion(msg) {
    const qr = !!window.AndroidQr;
    cpBody.innerHTML = (msg ? '<p class="rv-vide">' + msg + '</p>' : "") +
      '<div class="qcard ec-info"><p class="ec-avert">⚠️ ' + AVERT_PRONOTE + '</p><p>Ton appareil se connecte directement à Pronote : aucun serveur entre les deux, rien n\'est envoyé ailleurs. Tes identifiants sont chiffrés sur cet appareil.</p></div>' +
      '<section class="home-sec"><h2 class="eyebrow">1. Avec le QR code (conseillé)</h2><div class="qcard rv-form">' +
        '<p class="rv-full">Sur un ordinateur, ouvre Pronote, clique sur l\'icône du téléphone (en haut) puis « Générer le QR code » ; choisis un code à 4 chiffres.</p>' +
        (qr ? '<button class="btn" id="ecQr" type="button">📷 Scanner le QR code</button>' : '<p class="muted rv-full">Le scanner de QR code n\'est pas disponible sur cet appareil : utilise ton identifiant.</p>') +
        '<label class="rv-l rv-full" id="ecPinL" hidden>Code à 4 chiffres<input id="ecPin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="off"></label>' +
        '<button class="btn" id="ecQrGo" type="button" hidden>Se connecter</button></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">2. Avec ton identifiant Pronote</h2><div class="qcard rv-form">' +
        '<label class="rv-l rv-full">Adresse Pronote de l\'établissement<input id="ecUrl" type="url" inputmode="url" placeholder="https://0000000x.index-education.net/pronote/" autocomplete="off"></label>' +
        '<label class="rv-l">Profil<select id="ecKind"><option value="6">Élève</option><option value="7">Parent</option></select></label>' +
        '<label class="rv-l">Identifiant<input id="ecUser" autocomplete="username"></label>' +
        '<label class="rv-l rv-full">Mot de passe<input id="ecPass" type="password" autocomplete="current-password"></label>' +
        '<button class="btn" id="ecGo" type="button">Se connecter</button></div></section>' +
      '<div id="ecEtat" aria-live="polite"></div>';
    let qrLu = null;
    if (qr) $("ecQr").onclick = () => {
      const id = "q" + Date.now();
      window.__qrRetour = (rid, texte, err) => {
        if (rid !== id) return;
        if (err || !texte) { $("ecEtat").innerHTML = err === "annulé" ? "" : '<p class="rv-vide">Le scanner n\'a pas pu lire le QR code.</p>'; return; }
        try { qrLu = JSON.parse(texte); if (!qrLu.url || !qrLu.jeton) throw 0; } catch (e) { qrLu = null; $("ecEtat").innerHTML = '<p class="rv-vide">Ce QR code ne vient pas de Pronote.</p>'; return; }
        $("ecPinL").hidden = false; $("ecQrGo").hidden = false; $("ecPin").focus();
        $("ecEtat").innerHTML = '<p class="muted">QR code lu. Tape le code à 4 chiffres choisi sur Pronote.</p>';
      };
      window.AndroidQr.scanner(id);
    };
    if (qr) $("ecQrGo").onclick = () => {
      const pin = $("ecPin").value.trim(); if (!/^\d{4}$/.test(pin) || !qrLu) { $("ecEtat").innerHTML = '<p class="rv-vide">Le code doit avoir 4 chiffres.</p>'; return; }
      connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginQrCode(s, { deviceUUID: appareilId(), pin: pin, qr: qrLu }).then(r => [s, r, ""]); });
    };
    $("ecGo").onclick = () => {
      const url = $("ecUrl").value.trim(), user = $("ecUser").value.trim(), pass = $("ecPass").value;
      if (!/^https:\/\//i.test(url) || !user || !pass) { $("ecEtat").innerHTML = '<p class="rv-vide">Remplis l\'adresse (qui commence par https://), l\'identifiant et le mot de passe.</p>'; return; }
      connecter(P => { const s = P.createSessionHandle(ecoleFetcher); return P.loginCredentials(s, { url: P.cleanURL(url), kind: +$("ecKind").value, username: user, password: pass, deviceUUID: appareilId() }).then(r => [s, r, pass]); });
    };
  }
  function connecter(f) {
    $("ecEtat").innerHTML = '<p class="muted">Connexion à Pronote…</p>';
    cpBody.querySelectorAll("button").forEach(b => { b.disabled = true; });
    chargerPawnote().then(P => f(P).then(([s, r, pass]) => apresConnexion(P, s, r, pass))).then(peindreConnecte, e => {
      cpBody.querySelectorAll("button").forEach(b => { b.disabled = false; });
      $("ecEtat").innerHTML = '<p class="rv-vide">' + messageErreur(e) + '</p>';
    });
  }
  function peindreConnecte() {
    const c = ECO.compte || {};
    cpBody.innerHTML = '<div class="qcard ec-compte"><b>' + esc(c.nom || "") + '</b><small>' + esc([c.classe, c.etab].filter(Boolean).join(" · ")) + '</small>' +
      '<small>Dernière synchronisation : ' + (c.synchro ? new Date(c.synchro).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—") + '</small></div>' +
      '<div class="qcard"><p class="muted">Connexion réussie. L\'emploi du temps, les devoirs et les notes arrivent dans les prochaines étapes.</p></div>' +
      '<p class="ec-avert">' + AVERT_PRONOTE + '</p>' +
      '<button class="btn danger" id="ecOut" type="button">Se déconnecter et tout effacer</button>';
    $("ecOut").onclick = () => {
      if (!confirm("Se déconnecter de Pronote et effacer toutes les données de l'onglet École sur cet appareil ?")) return;
      try { ecolePont().effacerTout(); } catch (e) {}
      ECO.session = null; ECO.compte = null; viewEcole();
    };
  }
