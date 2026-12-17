  // =====================================================================
  //  DÉFIS ENTRE AMIS (point 14, option b) — FACULTATIF, DÉSACTIVÉ PAR DÉFAUT, ACTIVABLE SEULEMENT PAR L'ÉLÈVE.
  //  Amis par « code ami » + petit classement par points d'XP, via le MÊME serveur que la synchro (point 13).
  //  On n'échange QUE : un pseudo libre + un score (XP) + un défi (une série de questions). JAMAIS de vrai nom,
  //  JAMAIS de données scolaires ou Pronote, PAS de messagerie entre élèves. On peut bloquer/retirer un ami et
  //  se retirer du serveur. Les défis se partagent par lien/QR (pseudo + score + questions), sans rien d'autre.
  // =====================================================================
  const AMIS = "jeux-amis";
  const amisCfg = () => { try { return Object.assign({ on: false, pseudo: "", code: "", wk: "", liste: [], bloques: [] }, JSON.parse(localStorage.getItem(AMIS) || "{}")); } catch (e) { return { on: false, pseudo: "", code: "", wk: "", liste: [], bloques: [] }; } };
  const amisSet = o => { try { localStorage.setItem(AMIS, JSON.stringify(Object.assign(amisCfg(), o))); } catch (e) {} };
  const amisHex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, "0")).join("");
  function amisMonCode() { const c = amisCfg(); if (c.code) return c.code; const code = amisHex(6); amisSet({ code: code }); return code; }
  // Clé d'écriture (capability) : reste SUR L'APPAREIL, n'est jamais partagée ni affichée. Le serveur n'en garde que
  // l'empreinte : sans elle, personne ne peut écrire ni effacer mon enregistrement public (pseudo + score).
  function amisClePriv() { const c = amisCfg(); if (c.wk) return c.wk; const wk = amisHex(16); amisSet({ wk: wk }); return wk; }
  const amisServeur = () => (typeof SERVER_URL === "string" ? SERVER_URL : "");
  function amisFetch(code, opts, wk) { const u = amisServeur(); if (!u) return Promise.reject(new Error("Configure d'abord le serveur dans Réglages › Synchronisation.")); opts = opts || {}; if (wk) opts.headers = Object.assign({}, opts.headers, { "x-wk": wk }); return fetch(u.replace(/\/+$/, "") + "/f/" + code, opts); }
  // Publier MON enregistrement public (pseudo + XP seulement).
  async function amisPublier() {
    const c = amisCfg(); if (!c.on || !amisServeur()) return;
    const rec = { pseudo: amisPseudoPropre(c.pseudo || "Moi"), xp: amisXpPropre(typeof xpTotal === "function" ? xpTotal() : 0), maj: Date.now() };
    try { await amisFetch(amisMonCode(), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec) }, amisClePriv()); } catch (e) {}
  }
  // SÉCURITÉ : un enregistrement d'ami vient du serveur = données d'un AUTRE joueur, donc NON FIABLES. On n'en garde
  // qu'un pseudo (texte, tronqué) et un XP (entier positif borné). Jamais de HTML, jamais de champ inattendu : impossible
  // d'injecter du code (ni de lire une donnée Pronote) via le pseudo/score d'un « ami ».
  const amisPseudoPropre = v => String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").slice(0, 24);
  const amisXpPropre = v => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0; };
  // Rafraîchir le pseudo + XP de chaque ami.
  async function amisRafraichir() {
    const c = amisCfg(); if (!amisServeur()) return;
    for (const a of c.liste) {
      try { const r = await amisFetch(a.code); if (r.ok) { const o = JSON.parse(await r.text()) || {}; a.pseudo = amisPseudoPropre(o.pseudo || a.pseudo || "Ami"); a.xp = amisXpPropre(o.xp); } } catch (e) {}
    }
    amisSet({ liste: c.liste });
  }
  function amisClassement() {
    const c = amisCfg(), moi = { code: amisMonCode(), pseudo: (c.pseudo || "Moi") + " (toi)", xp: (typeof xpTotal === "function" ? xpTotal() : 0), moi: true };
    return [moi].concat(c.liste.filter(a => c.bloques.indexOf(a.code) < 0)).sort((x, y) => (y.xp || 0) - (x.xp || 0));
  }
  function amisAjouter(code) {
    code = String(code || "").trim().toLowerCase();
    if (!/^[0-9a-f]{12}$/.test(code)) return "Code ami invalide (12 caractères).";
    if (code === amisMonCode()) return "C'est ton propre code.";
    const c = amisCfg(); if (c.liste.some(a => a.code === code)) return "Cet ami est déjà dans ta liste.";
    c.liste.push({ code: code, pseudo: "Ami", xp: 0 }); amisSet({ liste: c.liste }); return "";
  }
  function amisRetirerAmi(code) { const c = amisCfg(); amisSet({ liste: c.liste.filter(a => a.code !== code), bloques: c.bloques.filter(x => x !== code) }); }
  function amisBloquer(code) { const c = amisCfg(); if (c.bloques.indexOf(code) < 0) c.bloques.push(code); amisSet({ bloques: c.bloques }); }
  async function amisSeRetirer() { try { await amisFetch(amisMonCode(), { method: "DELETE" }, amisClePriv()); } catch (e) {} }

  // --- Défis : une série de questions + le score du défiant, partagée par lien/QR (option a intégrée au point b) ---
  function defiEncoder(obj) { try { return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))); } catch (e) { return ""; } }
  // SÉCURITÉ : un code de défi vient d'un autre joueur = données NON FIABLES. On reconstruit un objet STRICT :
  //   p (pseudo texte borné), s/n/v (entiers), niv (identifiant de classe restreint à [a-z0-9-]), q (liste bornée
  //   d'identifiants de questions, texte seulement). Aucun champ n'est inséré tel quel dans du HTML et les scores
  //   sont forcés en nombres : un défi ne peut donc pas injecter de code ni exposer la moindre donnée Pronote.
  function defiEntier(v) { const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= 0 ? Math.min(n, 1e6) : 0; }
  function defiDecoder(s) {
    let d; try { d = JSON.parse(decodeURIComponent(escape(atob(s)))); } catch (e) { return null; }
    if (!d || typeof d !== "object") return null;
    const niv = String(d.niv == null ? "" : d.niv).toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 12);
    const q = Array.isArray(d.q) ? d.q.slice(0, 60).map(x => String(x == null ? "" : x).replace(/[\u0000-\u001f]/g, "").slice(0, 200)) : [];
    return { v: defiEntier(d.v) || 1, p: amisPseudoPropre(d.p || "un ami"), s: defiEntier(d.s), n: defiEntier(d.n), niv: niv, q: q };
  }
  // Prépare la série de questions d'un défi (identités exactes pour que l'ami ait EXACTEMENT les mêmes).
  function defiQuestions(niv, mid, n) {
    const coches = []; const m = MAT(mid); if (m) (m.chapitres[niv] || []).forEach((c, i) => { if (hasTest(c)) coches.push(mid + "|" + i); });
    const res = chercher(niv, mid, [], coches), qs = composer(res, n || 10);
    return qs;
  }
  function defiIds(qs) { return qs.map(x => (x.src ? x.src.mid + "|" + x.niv + "|" + x.src.i : "") + "|" + norm(x.notion)); }
  function defiReconstruire(niv, ids) {
    const qs = [];
    ids.forEach(k => { const p = k.split("|"); const mid = p[0], ni = p[1] || niv, idx = +p[2], nn = p.slice(3).join("|"); const m = MAT(mid); if (!m) return; const ch = (m.chapitres[ni] || [])[idx]; if (!ch || !ch.questions) return; const tup = ch.questions.find(x => norm(Array.isArray(x) ? x[2] : (x.notion || "")) === nn); if (tup) { const q = vers(tup, { mid: mid, niv: ni, i: idx }); q.niv = ni; qs.push(q); } });
    return qs;
  }
  // Lancer un défi (le défiant joue, puis partage). cfg = {niv, mid, n}.
  function defiLancer(niv, mid, n) {
    show("cp");
    Promise.all([chargerMatiere(mid).catch(() => {})]).then(() => {
      const qs = defiQuestions(niv, mid, n); if (qs.length < 3) { viewAmis("Pas assez de questions pour cette matière."); return; }
      const ids = defiIds(qs);
      T = { m: { nom: "Défi · " + (MAT(mid) || {}).nom, id: "", couleur: "#ffe9b0" }, niv: niv, ch: { titre: "Mon défi" }, qs: qs, i: 0, score: 0, log: [], examen: true, defiCreer: { niv: niv, ids: ids }, fin: defiFinCreer };
      renderTQ();
    });
  }
  function defiFinCreer(t) {
    nav = { view: "bilan" }; enter("bilan", null, true);
    const n = t.qs.length, pseudo = (amisCfg().pseudo || "Un ami").slice(0, 24);
    const payload = defiEncoder({ v: 1, p: pseudo, s: t.score, n: n, niv: t.defiCreer.niv, q: t.defiCreer.ids });
    cpTitle.textContent = "Défi prêt"; cpSub.textContent = "Partage-le à un ami";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + t.score + '<small> / ' + n + '</small></div><p class="muted">Ton ami devra battre ton score sur les mêmes questions.</p></div>' +
      '<div class="qcard set-card"><p class="muted">Envoie ce défi (il contient seulement ton pseudo, ton score et les questions) :</p><div id="defiQr" class="qr-box"></div>' +
      '<label class="rv-l rv-full">Code du défi<textarea id="defiTxt" rows="3" readonly>' + payload + '</textarea></label>' +
      '<div class="sc-btns"><button class="btn" id="defiCopier" type="button">Copier le code</button></div></div>' +
      '<button class="link" id="defiRetour" type="button">Retour aux amis</button>';
    if (typeof dessinerQR === "function" && payload.length <= 1800) dessinerQR("defiQr", payload); else { const e = $("defiQr"); if (e) e.innerHTML = '<p class="muted">Défi trop long pour un QR code : utilise le code ci-dessous.</p>'; }
    if ($("defiCopier")) $("defiCopier").onclick = () => { try { navigator.clipboard.writeText(payload); } catch (e) {} const b = $("defiTxt"); if (b) { b.select(); } };
    if ($("defiRetour")) $("defiRetour").onclick = () => viewAmis();
  }
  // Relever un défi reçu.
  function defiRelever(payload) {
    const d = defiDecoder(payload); if (!d || !d.q) { viewAmis("Ce code de défi est illisible."); return; }
    const mids = [...new Set(d.q.map(k => k.split("|")[0]).filter(Boolean))];
    show("cp");
    Promise.all(mids.map(id => chargerMatiere(id).catch(() => {}))).then(() => {
      const qs = defiReconstruire(d.niv, d.q); if (qs.length < 1) { viewAmis("Impossible de reconstruire ce défi (version différente ?)."); return; }
      T = { m: { nom: "Défi de " + (d.p || "un ami"), id: "", couleur: "#ffe9b0" }, niv: d.niv, ch: { titre: "Défi de " + (d.p || "un ami") }, qs: qs, i: 0, score: 0, log: [], examen: true, defiContre: d, fin: defiFinRelever };
      renderTQ();
    });
  }
  function defiFinRelever(t) {
    nav = { view: "bilan" }; enter("bilan", null, true);
    const n = t.qs.length, d = t.defiContre, moi = t.score, lui = defiEntier(d.s);
    const verdict = moi > lui ? "🏆 Tu gagnes !" : moi < lui ? "Pas cette fois…" : "Égalité !";
    cpTitle.textContent = "Résultat du défi"; cpSub.textContent = verdict;
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + moi + '<small> / ' + n + '</small></div>' +
      '<p class="muted">Toi : <b>' + moi + '</b> · ' + esc(d.p || "ton ami") + ' : <b>' + lui + '</b> — ' + verdict + '</p></div>' +
      '<button class="btn" id="defiRejouer" type="button">Rejouer</button><button class="link" id="defiRetour2" type="button">Retour aux amis</button>';
    if ($("defiRejouer")) $("defiRejouer").onclick = () => defiRelever(defiEncoder(d));
    if ($("defiRetour2")) $("defiRetour2").onclick = () => viewAmis();
  }

  // --- Écran Amis ---
  function viewAmis(msg) {
    st = null; T = null; nav = { view: "amis" }; show("cp"); enter("amis", viewAmis);
    cpTitle.textContent = "Défis entre amis"; cpSub.textContent = "Classement par points, défis";
    const c = amisCfg(), niv = maClasse() || "6e", mats = (typeof matieresDe === "function" ? matieresDe(niv) : []);
    if (!c.on) {
      cpBody.innerHTML = (msg ? '<p class="rv-vide">' + esc(msg) + '</p>' : "") +
        '<div class="qcard set-card"><p>Les défis et le classement sont <b>facultatifs</b> et <b>désactivés par défaut</b>. On n\'échange qu\'un <b>pseudo libre</b>, un <b>score</b> et les défis — jamais ton vrai nom ni de données scolaires, et il n\'y a pas de messagerie.</p>' +
        '<label class="rv-l rv-full">Ton pseudo<input id="amPseudo" maxlength="24" placeholder="ex. Micah74" value="' + esc(c.pseudo) + '" autocomplete="off"></label>' +
        '<button class="btn" id="amOn" type="button">Activer</button></div>';
      if ($("amOn")) $("amOn").onclick = () => { amisSet({ on: true, pseudo: ($("amPseudo").value || "").trim().slice(0, 24) }); amisMonCode(); amisPublier(); viewAmis(); };
      return;
    }
    const cl = amisClassement();
    cpBody.innerHTML = (msg ? '<p class="rv-vide">' + esc(msg) + '</p>' : "") +
      '<section class="home-sec"><h2 class="eyebrow">Classement</h2><div class="qcard prog-list">' +
      cl.map((a, i) => '<div class="rv-mes"><span><b>' + (i + 1) + '. ' + esc(a.pseudo) + '</b><small>' + (a.xp || 0) + ' XP</small></span>' + (a.moi ? "" : '<button class="link" type="button" data-rm="' + a.code + '" aria-label="Retirer">✕</button>') + '</div>').join("") +
      '</div><div class="sc-btns"><button class="btn alt" id="amRefresh" type="button">Actualiser</button></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Mon code ami</h2><div class="qcard set-card"><p class="muted">Donne ce code (ou ce QR) à un ami pour qu\'il t\'ajoute :</p><div id="amQr" class="qr-box"></div><p><b>' + esc(amisMonCode()) + '</b></p>' +
      '<label class="rv-l rv-full">Ajouter un ami par son code<input id="amCode" maxlength="12" placeholder="code à 12 caractères" autocomplete="off"></label>' +
      '<div class="sc-btns"><button class="btn" id="amAdd" type="button">Ajouter</button>' + (window.AndroidQr ? '<button class="btn alt" id="amScan" type="button">Scanner un code</button>' : "") + '</div></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Défis</h2><div class="qcard set-card">' +
      '<label class="rv-l">Matière<select id="amMat">' + mats.map(m => '<option value="' + m.id + '">' + esc(m.nom) + '</option>').join("") + '</select></label>' +
      '<div class="sc-btns"><button class="btn" id="amDefi" type="button">Créer un défi</button><button class="btn alt" id="amRelever" type="button">Relever un défi</button></div></div></section>' +
      '<button class="btn danger" id="amQuit" type="button">Me retirer (effacer mon profil du serveur)</button>';
    if ($("amQr")) { if (typeof dessinerQR === "function") dessinerQR("amQr", amisMonCode()); }
    if ($("amRefresh")) $("amRefresh").onclick = () => { amisRafraichir().then(() => viewAmis()); };
    cpBody.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { amisRetirerAmi(b.dataset.rm); viewAmis(); });
    if ($("amAdd")) $("amAdd").onclick = () => { const e = amisAjouter($("amCode").value); if (e) { viewAmis(e); } else amisRafraichir().then(() => viewAmis()); };
    if ($("amScan")) $("amScan").onclick = () => { const id = "am" + Date.now(); window.__qrRetour = (rid, t, err) => { if (rid !== id) return; if (err || !t) return; const e = amisAjouter(t); amisRafraichir().then(() => viewAmis(e || undefined)); }; window.AndroidQr.scanner(id); };
    if ($("amDefi")) $("amDefi").onclick = () => defiLancer(niv, $("amMat").value, 10);
    if ($("amRelever")) $("amRelever").onclick = () => { const code = (prompt("Colle le code du défi reçu :") || "").trim(); if (code) defiRelever(code); };
    if ($("amQuit")) $("amQuit").onclick = () => { if (!confirm("Te retirer : effacer ton profil (pseudo + score) du serveur et désactiver les amis ?")) return; amisSeRetirer().then(() => { amisSet({ on: false }); viewAmis(); }); };
  }
  // Republie le score quand l'XP change (après une activité), si les amis sont activés.
  function amisAuto() { if (amisCfg().on && amisServeur()) amisPublier(); }
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__AMIS = { cfg: amisCfg, set: amisSet, monCode: amisMonCode, ajouter: amisAjouter, retirer: amisRetirerAmi, bloquer: amisBloquer, classement: amisClassement, publier: amisPublier, rafraichir: amisRafraichir, seRetirer: amisSeRetirer, defiEncoder: defiEncoder, defiDecoder: defiDecoder, defiIds: defiIds };
  /*TEST-DEV-FIN*/
