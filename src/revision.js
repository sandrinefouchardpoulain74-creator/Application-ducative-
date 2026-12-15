  // =====================================================================
  //  ONGLET RÉVISION — « Mon contrôle » (étape 9)
  //  L'élève écrit ce qu'il doit réviser (ou coche des chapitres) ; l'appli retrouve les questions
  //  DÉJÀ présentes (chapitres et cartes), compose un test réparti entre les sujets, difficulté croissante,
  //  sans doublon de notion, puis un bilan par sujet avec les fiches à relire. Rien n'est inventé, rien n'est envoyé.
  // =====================================================================
  const MESREV = "jeux-mes-revisions";
  const rv = { mid: "", niv: null, txt: "", n: 20, coches: [], res: null, ecoleFlash: "", focusTxt: false };
  const MOTS_VIDES = new Set("le la les l de des du d un une et en a au aux sur pour par avec dans ou mes mon ma ta ton tes son sa ses ce cette ces qui que quoi est sont faire revoir reviser revision chapitre lecon cours controle interro evaluation".split(" "));
  // Synonymes courants (forme réduite par racine()) : un mot de l'élève trouve aussi ces mots-là
  const SYNO = [["multiplication", "multiplier"], ["division", "diviser", "quotient"], ["addition", "additionner", "somme"],
    ["soustraction", "soustraire"], ["conjugaison", "conjuguer"], ["capitale", "capitales"], ["prefecture", "chef-lieu"],
    ["pourcentage", "pourcent"], ["equation", "inequation"], ["vocabulaire", "lexique"], ["photosynthese", "chlorophylle"],
    ["revolution", "revolutionnaire"], ["guerre", "conflit"], ["angle", "angles"], ["accord", "accorder"],
    // Notions à double nom (français / anglais) : l'un fait trouver l'autre
    ["discours", "indirect", "direct", "rapporte", "rapportee", "reported", "speech", "indirectspeech", "style"],
    ["gerondif", "gerund", "gerondive"], ["comparatif", "comparative", "comparatifs"],
    ["superlatif", "superlative", "superlatifs"], ["passif", "passive", "passivevoice"],
    ["pluriel", "plural", "plurals"], ["preterit", "preterite"], ["modaux", "modal", "modals", "modale"]];
  function racine(w) {
    w = norm(w).replace(/[^a-z0-9-]/g, "");
    if (w.length > 4) w = w.replace(/eaux$/, "eau").replace(/aux$/, "al").replace(/eux$/, "eu").replace(/[sx]$/, "");
    if (w.length > 5) w = w.replace(/(e|es|ent|er|ee|ees)$/, "");
    return w;
  }
  const motsDe = s => String(s || "").replace(/<[^>]+>/g, " ").split(/[^0-9A-Za-zÀ-ÿœŒæÆ-]+/).map(racine).filter(w => w.length >= 2);
  const proches = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b) || b.startsWith(a)));
  function variantes(w) { const g = SYNO.map(l => l.map(racine)).find(l => l.some(x => proches(x, w))); return g ? [w].concat(g) : [w]; }
  // un sujet = des mots à trouver tous (chacun avec ses synonymes)
  const sujetMots = s => motsDe(s).filter(w => !MOTS_VIDES.has(w) && (w.length >= 3 || /\d/.test(w))).map(variantes);
  const trouveTout = (mots, foin) => mots.length && mots.every(vs => vs.some(v => foin.some(f => proches(f, v))));
  const decoupe = t => String(t || "").split(/[,;\n\/]+|\s+et\s+|\s+\+\s+/).map(s => s.trim()).filter(s => sujetMots(s).length);

  function matieresDe(niv) { return PROGRAMME.matieres.filter(m => m.niveaux.includes(niv) && (m.chapitres[niv] || []).some(hasTest)); }
  // Convertit une question : QCM (tableau) OU exercice varié à écrire/ordonner/relier (objet { kind }).
  // Les objets passent par versExo (défini dans app.js, même portée) pour que la Révision gère tous les formats.
  const vers = (x, src) => Array.isArray(x)
    ? { kind: "qcm", d: x[0], type: x[1], notion: x[2], r: x[3], q: x[4], ok: x[5][0], o: sh(x[5]), e: x[6], src: src }
    : Object.assign(versExo(x), { d: x.d || 2, type: x.type || x.kind, notion: x.notion, r: x.r || "", src: src });
  // Accès tolérants (tableau QCM ou objet exercice) pour la recherche et le carnet
  const qNotion = x => Array.isArray(x) ? x[2] : (x.notion || "");
  const qTexte = x => Array.isArray(x) ? (x[2] + " " + x[3] + " " + x[4]) : (x.notion + " " + (x.r || "") + " " + x.q);
  const qPlein = x => Array.isArray(x) ? (x[2] + " " + x[3] + " " + x[4] + " " + x[5][0] + " " + x[6]) : (x.notion + " " + (x.r || "") + " " + x.q + " " + (x.ok || "") + " " + (x.e || ""));
  const qEnonce = x => Array.isArray(x) ? x[4] : x.q;

  // Questions de cartes (déjà dans l'appli) : capitales, préfectures, chefs-lieux de région
  const REGIONS_MONDE = [["europ", "EU"], ["afriq", "AF"], ["asie", "AS"], ["ameriq", "AM"], ["ocean", "OC"]];
  function questionsCartes(sujet) {
    const mots = motsDe(sujet), a = w => mots.some(m => proches(m, racine(w))), out = [];
    const qcm = (pool, id, q, bonne, autres, notion, e) => {
      const d = sh(autres.filter(x => x && x !== bonne)).slice(0, 3); if (d.length < 3) return;
      out.push({ d: 2, type: "notion", notion: notion, r: "Question tirée du jeu « Cartes ».", q: q, ok: bonne, o: sh([bonne].concat(d)), e: e, src: { carte: pool } });
    };
    if (a("capitale") || a("pays")) {
      const reg = REGIONS_MONDE.find(r => mots.some(m => m.startsWith(r[0])));
      const ids = Object.keys(CARTES_PAYS).filter(id => CARTES_PAYS[id].cap && !CARTES_NOTE[id] && (!reg || CARTES_PAYS[id].co.includes(reg[1])));
      const caps = ids.map(id => CARTES_PAYS[id].cap);
      ids.forEach(id => { const p = CARTES_PAYS[id]; qcm("monde", id, "Quelle est la capitale de ce pays : " + p.nom + " ?", p.cap, caps, "Capitale : " + p.nom, p.cap + " est la capitale de ce pays : " + p.nom + "."); });
    }
    if (a("prefecture") || (a("departement") && !a("numero"))) {
      const ids = Object.keys(CARTES_DEPS).filter(id => CARTES_DEPS[id].cap), caps = ids.map(id => CARTES_DEPS[id].cap);
      ids.forEach(id => { const d = CARTES_DEPS[id]; qcm("fr-prefectures", id, "Quelle est la préfecture de ce département : " + d.nom + " (" + id + ") ?", d.cap, caps, "Préfecture : " + d.nom, d.cap + " est la préfecture de ce département : " + d.nom + "."); });
    }
    if (a("departement") && a("numero")) {
      const ids = Object.keys(CARTES_DEPS);
      ids.forEach(id => qcm("fr-departements", id, "Quel est le numéro de ce département : " + CARTES_DEPS[id].nom + " ?", id, ids, "Numéro : " + CARTES_DEPS[id].nom, CARTES_DEPS[id].nom + " porte le numéro " + id + "."));
    }
    if (a("region") && (a("chef-lieu") || a("capitale") || a("prefecture"))) {
      const ids = Object.keys(CARTES_REGIONS).filter(id => CARTES_REGIONS[id].cap), caps = ids.map(id => CARTES_REGIONS[id].cap);
      ids.forEach(id => { const r = CARTES_REGIONS[id]; qcm("fr-regions", id, "Quel est le chef-lieu de cette région : " + r.nom + " ?", r.cap, caps, "Chef-lieu : " + r.nom, r.cap + " est le chef-lieu de cette région : " + r.nom + "."); });
    }
    return out;
  }

  // Recherche : pour chaque sujet, les questions de la classe (matière choisie ou toutes) qui contiennent tous ses mots
  function chercher(niv, mid, sujets, coches) {
    const mats = mid ? [MAT(mid)] : matieresDe(niv), res = [];
    sujets.forEach(s => {
      const mots = sujetMots(s), qs = [], chaps = new Set();
      mats.forEach(m => (m.chapitres[niv] || []).forEach((c, i) => {
        if (!hasTest(c) || c.lazy) return;
        const titre = motsDe(c.titre), dansTitre = trouveTout(mots, titre);   // le thème (commun à plusieurs chapitres) ne compte pas
        c.questions.forEach(x => {
          if (dansTitre || trouveTout(mots, titre.concat(motsDe(qTexte(x))))) { qs.push(vers(x, { mid: m.id, niv: niv, i: i })); chaps.add(m.nom + " · " + c.titre); }
        });
      }));
      const qc = questionsCartes(s); qc.forEach(x => qs.push(x)); if (qc.length) chaps.add("Jeu « Cartes »");
      res.push({ sujet: s, qs: qs, chaps: [...chaps] });
    });
    (coches || []).forEach(k => {
      const [m2, i2] = k.split("|"), m = MAT(m2), c = m && (m.chapitres[niv] || [])[+i2];
      if (c && hasTest(c) && !c.lazy) res.push({ sujet: c.titre, qs: c.questions.map(x => vers(x, { mid: m.id, niv: niv, i: +i2 })), chaps: [m.nom + " · " + c.titre] });
    });
    return res;
  }
  // Composition : quotas égaux entre les sujets trouvés, pas de doublon de notion, difficulté croissante
  function composer(res, n) {
    const ok = res.filter(r => r.qs.length), vu = new Set(), choix = ok.map(() => []);
    if (!ok.length) return [];
    let reste = n;
    const pools = ok.map(r => { const p = sh(r.qs); return [1, 2, 3].map(d => p.filter(x => x.d === d)); });
    for (let tour = 0; reste > 0 && tour < 200; tour++) {
      let pris = false;
      ok.forEach((r, k) => {
        if (reste <= 0) return;
        const d = [1, 2, 3][(choix[k].length) % 3], ordre = [d, 1, 2, 3].filter((v, j, a) => a.indexOf(v) === j);
        for (const dd of ordre) {
          const p = pools[k][dd - 1]; let x;
          while ((x = p.shift())) { const cle = norm(x.notion) + "|" + norm(x.q); if (vu.has(norm(x.notion)) || vu.has(cle)) continue; vu.add(norm(x.notion)); vu.add(cle); x.sujet = r.sujet; choix[k].push(x); reste--; pris = true; return; }
        }
      });
      if (!pris) break;
    }
    return [].concat(...choix).sort((a, b) => a.d - b.d);
  }

  function viewRevision() {
    st = null; T = null; nav = { view: "revision" }; show("cp"); enter("revision", viewRevision);
    if (rv.niv === null) rv.niv = maClasse() || "6e";
    cpTitle.textContent = "Révision"; cpSub.textContent = "Mon contrôle : un test sur ce que tu dois réviser";
    const mats = matieresDe(rv.niv); if (rv.mid && !mats.some(m => m.id === rv.mid)) rv.mid = "";
    const m = rv.mid ? MAT(rv.mid) : null;
    // Bandeau de sélection (bien visible, pas seulement le menu déroulant) ; drapeaux consommés une fois.
    const flash = rv.ecoleFlash; rv.ecoleFlash = "";
    const bandeau = m ? '<div class="rv-bandeau ok">Matière : <b>' + esc(m.nom) + '</b> ✓</div>'
      : (flash === "choix" ? '<div class="rv-bandeau choix">⚠️ Choisis ta matière ci-dessous</div>' : "");
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Mon contrôle</h2><div class="qcard rv-form">' + bandeau +
      '<label class="rv-l">Classe<select id="rvN">' + PROGRAMME.niveaux.map(n => '<option value="' + n.id + '"' + (n.id === rv.niv ? " selected" : "") + '>' + n.nom + '</option>').join("") + '</select></label>' +
      '<label class="rv-l">Matière<select id="rvM"><option value="">Toutes les matières</option>' + mats.map(x => '<option value="' + x.id + '"' + (x.id === rv.mid ? " selected" : "") + '>' + esc(x.nom) + '</option>').join("") + '</select></label>' +
      '<label class="rv-l rv-full">Ce que je dois réviser<textarea id="rvTxt" rows="3" placeholder="ex. : fractions, nombres décimaux, capitales d\'Europe">' + esc(rv.txt) + '</textarea></label>' +
      (m ? '<details class="rv-ch"><summary>Ou coche des chapitres (' + esc(m.nom) + ')</summary>' + (m.chapitres[rv.niv] || []).map((c, i) => hasTest(c) ? '<label class="rv-c"><input type="checkbox" data-ck="' + m.id + "|" + i + '"' + (rv.coches.includes(m.id + "|" + i) ? " checked" : "") + '> ' + esc(c.titre) + '</label>' : "").join("") + '</details>' : "") +
      '<div class="rv-l rv-full">Nombre de questions<div class="chips" role="group" aria-label="Nombre de questions">' + [10, 20, 30].map(k => '<button type="button" class="fchip" data-rn="' + k + '" aria-pressed="' + (k === rv.n) + '">' + k + '</button>').join("") + '</div></div>' +
      '<button class="btn" id="rvGo" type="button">Chercher les questions</button><div id="rvRes" aria-live="polite"></div></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Scanner mon cours</h2><button class="qcard sc-lien" id="rvScan" type="button"><b>📷 Scanner mon cours</b><small>Photo, image ou texte collé : un test avec les questions de l\'appli</small></button></section>' +
      methodoHTML() +
      '<section class="home-sec"><h2 class="eyebrow">Minuteur de révision</h2><div class="qcard" id="pomoCard"></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Examen blanc</h2><button class="qcard sc-lien" id="rvExam" type="button"><b>📝 Faire un examen blanc</b><small>Test chronométré, sans aide, noté sur 20, avec bilan par chapitre</small></button></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Annales</h2><button class="qcard sc-lien" id="rvAnnales" type="button"><b>🎓 Annales Brevet / Bac</b><small>Sujets types, reformulés d\'après les sujets officiels</small></button></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Aide-mémoire</h2><button class="qcard sc-lien" id="rvAide" type="button"><b>📘 Aide-mémoire</b><small>Conjugaison, verbes irréguliers, formulaire de maths, tableau périodique, dates, géo</small></button></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Mes flashcards</h2><button class="qcard sc-lien" id="rvFlash" type="button"><b>🃏 Mes flashcards</b><small>Crée tes propres cartes recto/verso et révise-les en répétition espacée</small></button></section>' +
      carnetHTML() +
      '<section class="home-sec"><h2 class="eyebrow">Mes révisions</h2><div id="rvMes"></div></section>';
    $("rvN").onchange = () => { rv.niv = $("rvN").value; rv.coches = []; viewRevision(); };
    $("rvM").onchange = () => { rv.mid = $("rvM").value; rv.coches = []; rv.txt = $("rvTxt").value; if (rv.mid) chargerMatiere(rv.mid).then(viewRevision, viewRevision); else viewRevision(); };
    $("rvTxt").oninput = () => { rv.txt = $("rvTxt").value; };
    cpBody.querySelectorAll("[data-ck]").forEach(b => b.onchange = () => { rv.coches = [...cpBody.querySelectorAll("[data-ck]:checked")].map(x => x.dataset.ck); });
    cpBody.querySelectorAll("[data-rn]").forEach(b => b.onclick = () => { rv.n = +b.dataset.rn; cpBody.querySelectorAll("[data-rn]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    $("rvGo").onclick = () => lancerRecherche({ niv: rv.niv, mid: rv.mid, sujets: decoupe(rv.txt), coches: rv.coches.slice(), n: rv.n });
    $("rvScan").onclick = () => viewScanner();
    if ($("rvExam")) $("rvExam").onclick = () => viewExamen();
    if ($("rvAnnales")) $("rvAnnales").onclick = () => viewAnnales();
    if ($("rvAide")) $("rvAide").onclick = () => viewAideMemoire();
    if ($("rvFlash")) $("rvFlash").onclick = () => viewFlashcards();
    peindreMes(); brancherCarnet(); pomoCarte(); pomoRender();
    // Arrivée par « Réviser » : place le curseur dans « Ce que je dois réviser » (ou sur la matière si inconnue).
    if (rv.focusTxt) {
      rv.focusTxt = false;
      const cible = rv.mid ? $("rvTxt") : $("rvM");
      if (cible) { try { cible.focus(); if (cible.setSelectionRange) cible.setSelectionRange(cible.value.length, cible.value.length); cible.scrollIntoView({ block: "center" }); } catch (e) {} }
    }
  }
  // Séance du jour (accueil) : un test court mêlant les notions ratées récemment (NOTIONS) et les chapitres liés
  // aux évaluations Pronote des 7 prochains jours (si École connecté). Tout vient des données déjà enregistrées.
  function seanceSources() {
    const niv = maClasse() || "6e", N = lsGet(NOTIONS, {}), miens = Object.values(N).filter(x => x.niv === niv);
    const coches = new Set(miens.map(x => x.mid + "|" + x.idx)), sujets = new Set(miens.map(x => x.notion).filter(Boolean));
    if (typeof window.ecoleEvals7j === "function") {
      try {
        window.ecoleEvals7j().forEach(e => {
          if (e.quoi && !/^[ée]valuation$/i.test(e.quoi)) sujets.add(e.quoi);
          const mid = (typeof matiereApp === "function") ? matiereApp(e.m) : "", m = mid && MAT(mid);
          if (m && m.niveaux.includes(niv)) (m.chapitres[niv] || []).forEach((c, i) => { if (hasTest(c) && coches.size < 24) coches.add(mid + "|" + i); });
        });
      } catch (err) {}
    }
    // Repli : si aucune erreur à revoir ni évaluation à venir, on compose quand même une séance
    // du jour (révision courte générale) à partir de quelques chapitres du tronc commun de la classe,
    // pour que « Ma séance du jour » reste toujours présente et proposable.
    let general = false;
    if (!sujets.size && !coches.size) {
      const pool = [];
      PROGRAMME.matieres.filter(m => m.section === "matieres" && m.niveaux.includes(niv))
        .forEach(m => (m.chapitres[niv] || []).forEach((c, i) => { if (hasTest(c)) pool.push(m.id + "|" + i); }));
      sh(pool).slice(0, 6).forEach(k => coches.add(k));
      general = coches.size > 0;
    }
    return { niv: niv, sujets: [...sujets], coches: [...coches], general: general };
  }
  function seanceDispo() { const s = seanceSources(); return s.sujets.length > 0 || s.coches.length > 0; }
  function seanceDuJour() {
    const s = seanceSources();
    if (!s.sujets.length && !s.coches.length) return false;
    show("cp");
    lancerRecherche({ niv: s.niv, mid: "", sujets: s.sujets.slice(0, 12), coches: s.coches, n: 10, seance: true }, true);
    return true;
  }
  function lancerRecherche(cfg, direct) {
    const box = $("rvRes");
    if (!cfg.sujets.length && !cfg.coches.length) { if (box) box.innerHTML = '<p class="rv-vide">Écris au moins un sujet (séparés par des virgules) ou coche un chapitre.</p>'; return; }
    if (box) box.innerHTML = '<p class="muted">Recherche dans les questions de l\'appli…</p>';
    const ids = cfg.mid ? [cfg.mid] : matieresDe(cfg.niv).map(m => m.id);
    Promise.all(ids.map(id => chargerMatiere(id).catch(() => {}))).then(() => {
      const res = chercher(cfg.niv, cfg.mid, cfg.sujets, cfg.coches);
      rv.res = { cfg: cfg, res: res };
      if (direct) return demarrer(cfg, res);
      const tot = res.reduce((s, r) => s + r.qs.length, 0);
      $("rvRes").innerHTML = '<div class="rv-trouve"><h3>Ce que j\'ai trouvé (' + NIV(cfg.niv).nom + ')</h3><ul>' + res.map(r => r.qs.length
          ? '<li class="ok"><b>' + esc(r.sujet) + '</b> : ' + r.qs.length + ' question' + (r.qs.length > 1 ? "s" : "") + '<br><small>' + r.chaps.slice(0, 4).map(esc).join(" · ") + (r.chaps.length > 4 ? " · …" : "") + '</small></li>'
          : '<li class="ko"><b>' + esc(r.sujet) + '</b> : aucune question sur ce sujet dans l\'appli pour cette classe. Essaie un autre mot, ou une autre classe.</li>').join("") + '</ul>' +
        (tot ? '<button class="btn" id="rvStart" type="button">Lancer le test · ' + Math.min(cfg.n, composerTaille(res, cfg.n)) + ' questions ›</button>' : "") + '</div>';
      if (tot) $("rvStart").onclick = () => demarrer(cfg, res);
    });
  }
  const composerTaille = (res, n) => { const notions = new Set(); res.forEach(r => r.qs.forEach(x => notions.add(norm(x.notion)))); return Math.min(n, notions.size); };
  function demarrer(cfg, res) {
    const qs = composer(res, cfg.n); if (!qs.length) return;
    const titre = "Mon contrôle : " + res.filter(r => r.qs.length).map(r => r.sujet).join(", ");
    sauverRevision(cfg, titre);
    T = { m: { nom: cfg.mid ? MAT(cfg.mid).nom : "Toutes les matières", id: cfg.mid || "", couleur: "#e3d4ff" }, niv: cfg.niv, ch: { titre: "Mon contrôle" }, qs: qs, i: 0, score: 0, log: [], fin: finControle, cfg: cfg };
    renderTQ();
  }
  function finControle(t) {
    nav = { view: "bilan" }; enter("bilan", null, true);
    const n = t.qs.length, pct = t.score / n, note = Math.round(pct * 200) / 10;
    if (!t.counted) { t.counted = 1; bump("tests"); if (t.cfg && t.cfg.seance) marquerSeanceJour(); if (t.cfg && t.cfg.carnet) majCarnet(t); }
    const sujets = [...new Set(t.qs.map(x => x.sujet))].map(s => { const l = t.log.filter(y => y.x.sujet === s); return { s: s, n: l.length, ok: l.filter(y => y.good).length, rate: l.filter(y => !y.good) }; });
    const fiches = []; t.log.filter(y => !y.good && y.x.src && y.x.src.mid).forEach(y => { const k = y.x.src.mid + "|" + y.x.src.i; if (!fiches.some(f => f.k === k)) fiches.push({ k: k, m: MAT(y.x.src.mid), i: y.x.src.i }); });
    const cartesARevoir = [...new Set(t.log.filter(y => !y.good && y.x.src && y.x.src.carte).map(y => y.x.src.carte))];
    cpTitle.textContent = t.ch.titre; cpSub.textContent = NIV(t.niv).nom + " · bilan";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + t.score + '<small> / ' + n + '</small></div><p class="muted">soit ' + String(note).replace(".", ",") + ' / 20</p></div>' +
      '<div class="qcard recap"><h3>Par sujet</h3><ul class="rv-bilan">' + sujets.map(x => '<li class="' + (x.ok === x.n ? "ok" : x.ok / x.n >= 0.5 ? "moy" : "ko") + '"><b>' + esc(x.s) + '</b> : ' + x.ok + ' / ' + x.n +
        (x.rate.length ? '<ul>' + x.rate.map(y => '<li>' + y.x.q + '<br>→ <b>' + y.x.ok + '</b></li>').join("") + '</ul>' : ' ✓') + '</li>').join("") + '</ul></div>' +
      (fiches.length || cartesARevoir.length ? '<div class="qcard recap"><h3>Fiches à relire</h3>' + fiches.map((f, j) => '<button class="link rv-fiche" type="button" data-f="' + j + '">📖 ' + esc(f.m.nom) + ' · ' + esc(f.m.chapitres[t.niv][f.i].titre) + '</button>').join("") +
        cartesARevoir.map(c => '<button class="link rv-carte" type="button" data-c="' + c + '">🗺️ Jeu « Cartes » : ' + esc((CARTE(c) || {}).titre || c) + '</button>').join("") + '</div>' : '<div class="qcard recap"><div class="recap-box ok"><p>Tout est juste : tu es prêt·e pour ton contrôle !</p></div></div>') +
      '<button class="btn" id="rvAgain" type="button">Refaire un test sur les mêmes sujets</button><button class="link" id="rvBack" type="button">Retour à Révision</button>';
    cpBody.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const f = fiches[+b.dataset.f]; viewFiche(f.m, t.niv, f.i, () => { T = t; finControle(t); }); });
    cpBody.querySelectorAll("[data-c]").forEach(b => b.onclick = () => viewCarte(b.dataset.c));
    $("rvAgain").onclick = () => t.cfg.scan ? lancerScan(t.cfg, true) : lancerRecherche(t.cfg, true);
    $("rvBack").onclick = () => viewRevision();
    say("Ton score : " + t.score + " sur " + n + ".");
  }
  // « Mes révisions » : on garde la demande (classe, matière, sujets, chapitres cochés) pour refaire un test
  function sauverRevision(cfg, titre) {
    const l = lsGet(MESREV, []), cle = JSON.stringify([cfg.niv, cfg.mid, cfg.sujets, cfg.coches]);
    const ex = l.find(x => x.cle === cle);
    if (ex) { ex.date = Date.now(); ex.fois = (ex.fois || 1) + 1; } else l.unshift({ cle: cle, titre: titre, date: Date.now(), fois: 1, cfg: cfg });
    l.sort((a, b) => b.date - a.date); lsSet(MESREV, l.slice(0, 30));
  }
  function peindreMes() {
    const l = lsGet(MESREV, []), box = $("rvMes"); if (!box) return;
    box.innerHTML = l.length ? '<div class="qcard prog-list">' + l.map((x, j) => '<div class="rv-mes"><span><b>' + esc(x.titre.replace(/^Mon contrôle : /, "")) + '</b><small>' + NIV(x.cfg.niv).nom + (x.cfg.mid ? " · " + esc(MAT(x.cfg.mid).nom) : "") + ' · ' + new Date(x.date).toLocaleDateString("fr-FR") + ' · ' + x.cfg.n + ' questions</small></span>' +
      '<button class="btn small" type="button" data-rr="' + j + '">Refaire</button><button class="link" type="button" data-rd="' + j + '" aria-label="Supprimer">✕</button></div>').join("") + '</div>'
      : '<p class="muted">Tes tests de révision apparaîtront ici pour les refaire avant le contrôle.</p>';
    box.querySelectorAll("[data-rr]").forEach(b => b.onclick = () => { const c = l[+b.dataset.rr].cfg; if (c.scan) lancerScan(c, true); else lancerRecherche(c, true); });
    box.querySelectorAll("[data-rd]").forEach(b => b.onclick = () => { l.splice(+b.dataset.rd, 1); lsSet(MESREV, l); peindreMes(); });
  }

  // ----- Mon carnet d'erreurs : regroupe TOUTES les notions ratées (toutes matières), issues du système « à revoir » -----
  function carnetHTML() {
    const entries = Object.values(lsGet(NOTIONS, {})).sort((a, b) => (b.t || 0) - (a.t || 0));
    if (!entries.length) return '<section class="home-sec"><h2 class="eyebrow">Mon carnet d\'erreurs</h2><div class="qcard"><p class="muted">Aucune erreur pour l\'instant. 👏 Tes questions ratées se rangeront ici automatiquement.</p></div></section>';
    const parMat = {};
    entries.forEach(e => { const mn = (MAT(e.mid) || {}).nom || e.mid; (parMat[mn] = parMat[mn] || []).push(e); });
    const corps = Object.keys(parMat).map(mn => '<h4 class="ec-jour">' + esc(mn) + '</h4>' + parMat[mn].map(e =>
      '<div class="rv-err' + ((e.ok || 0) >= 1 ? ' revu' : '') + '"><b>' + esc(e.notion || e.q || "Question") + '</b>' +
      '<small>' + esc(((NIV(e.niv) || {}).nom) || e.niv || "") + ' · ' + esc(e.titre || "") + '</small>' +
      '<small class="rv-err-rep">Bonne réponse : ' + esc(e.rep != null ? String(e.rep) : "—") + ((e.ok || 0) >= 1 ? ' · déjà réussie 1 fois' : '') + '</small></div>').join("")).join("");
    return '<section class="home-sec"><h2 class="eyebrow">Mon carnet d\'erreurs · ' + entries.length + '</h2>' +
      '<div class="qcard"><p class="muted">Toutes tes questions ratées, toutes matières. Une question réussie 2 fois de suite en sort toute seule.</p>' +
      '<div class="rv-err-actions"><button class="btn" id="carnetGo" type="button">Refaire mes erreurs</button><button class="btn alt" id="carnetVider" type="button">Vider les réussies</button></div>' +
      corps + '</div></section>';
  }
  function brancherCarnet() {
    if ($("carnetGo")) $("carnetGo").onclick = () => lancerCarnet();
    if ($("carnetVider")) $("carnetVider").onclick = () => { const N = lsGet(NOTIONS, {}); let chg = false; Object.keys(N).forEach(k => { if ((N[k].ok || 0) >= 1) { delete N[k]; chg = true; } }); if (chg) lsSet(NOTIONS, N); viewRevision(); };
  }
  function lancerCarnet() {
    const entries = Object.values(lsGet(NOTIONS, {})); if (!entries.length) return;
    const ids = [...new Set(entries.map(e => e.mid))];
    show("cp"); cpBody.innerHTML = '<div class="qcard"><p class="muted">Préparation de tes erreurs…</p></div>';
    Promise.all(ids.map(id => chargerMatiere(id).catch(() => {}))).then(() => {
      const qs = [];
      entries.forEach(e => {
        const m = MAT(e.mid); if (!m) return;
        const ch = (m.chapitres[e.niv] || [])[e.idx]; if (!ch || !ch.questions) return;
        const tup = ch.questions.find(x => norm(qNotion(x)) === norm(e.notion)) || ch.questions.find(x => qEnonce(x) === e.q);
        if (!tup) return;
        const q = vers(tup, { mid: e.mid, i: e.idx }); q.niv = e.niv; qs.push(q);
      });
      if (!qs.length) { cpBody.innerHTML = '<div class="qcard"><p class="rv-vide">Impossible de retrouver ces questions.</p><button class="link" id="carnetBack" type="button">Retour à Révision</button></div>'; if ($("carnetBack")) $("carnetBack").onclick = () => viewRevision(); return; }
      const niv = maClasse() || entries[0].niv;
      T = { m: { nom: "Mon carnet d'erreurs", id: "", couleur: "#ffd7d7" }, niv: niv, ch: { titre: "Mon carnet d'erreurs" }, qs: sh(qs).slice(0, 20), i: 0, score: 0, log: [], fin: finControle, cfg: { carnet: true, niv: niv } };
      renderTQ();
    });
  }
  // ----- Méthodo : fiches courtes « comment faire », tutoyées, du primaire au lycée (contenu statique, rien n'est stocké) -----
  const METHODO = [
    ["📖", "Apprendre une leçon", ["Lis toute la leçon une fois, sans t'arrêter, pour voir de quoi ça parle.", "Repère les mots importants (en gras, définitions, dates) et souligne-les.", "Explique la leçon à voix haute, avec tes mots, comme à un ami.", "Cache la leçon et récite ou écris ce dont tu te souviens.", "Reviens sur ce que tu as oublié, puis recommence le lendemain : c'est en répétant qu'on retient."]],
    ["📝", "Réviser pour un contrôle", ["Note la date du contrôle et ce qui est au programme.", "Étale tes révisions sur plusieurs jours (pas tout la veille !).", "Relis ta leçon, puis teste-toi (questions de l'appli, « Mon contrôle », exercices).", "Repère tes erreurs et refais-les (ton carnet d'erreurs).", "La veille, relis l'essentiel une dernière fois et dors bien."]],
    ["🖊️", "Rédiger une rédaction", ["Lis bien le sujet et souligne ce qu'on te demande (raconter, décrire…).", "Au brouillon, note tes idées en vrac, puis remets-les dans l'ordre.", "Fais un plan : début (la situation), milieu (ce qui se passe), fin.", "Rédige en paragraphes, avec des connecteurs (d'abord, ensuite, enfin).", "Relis-toi : ponctuation, accords, majuscules — et corrige."]],
    ["🧩", "Faire une réponse argumentée", ["Réponds clairement à la question dès la première phrase (ton idée).", "Donne un argument (« parce que… »).", "Ajoute un exemple précis (du cours, d'un texte, de l'actualité).", "Conclus en une phrase. Astuce : une idée = un paragraphe."]],
    ["🎓", "Écrire une dissertation (lycée)", ["Analyse le sujet : définis les mots-clés et dégage le problème (la problématique).", "Cherche des arguments et des exemples, classe-les en 2 ou 3 parties.", "Introduction : amène le sujet, pose la problématique, annonce le plan.", "Développement : une partie = une idée ; chaque paragraphe = argument + exemple + explication.", "Conclusion : réponds à la problématique, puis ouvre sur une autre question."]],
    ["🗣️", "Préparer un oral", ["Prépare un plan clair (3 parties) sur une fiche — pas un texte à lire.", "Entraîne-toi à voix haute, debout, en te chronométrant.", "Parle lentement, regarde devant toi, respire.", "Prépare une phrase d'accroche au début et une conclusion à la fin."]]
  ];
  function methodoHTML() {
    return '<section class="home-sec"><h2 class="eyebrow">Méthodo</h2><div class="qcard"><p class="muted">Des fiches courtes « comment faire », à ton rythme.</p>' +
      METHODO.map(f => '<details class="methodo"><summary>' + f[0] + ' ' + f[1] + '</summary><ol>' + f[2].map(s => '<li>' + s + '</li>').join("") + '</ol></details>').join("") + '</div></section>';
  }

  // ----- Minuteur de révision (Pomodoro) : travail / pause, continue pendant qu'on fait des exercices -----
  const pomo = { timer: null, phase: "travail", reste: 0, actif: false, pause: false };
  const pomoRegl = () => { const r = regl(); return { travail: Math.min(90, Math.max(5, r.pomoTravail || 25)), pause: Math.min(30, Math.max(1, r.pomoPause || 5)) }; };
  function pomoBip() {
    try { if (regl().son !== false) { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = 0.001; o.start(); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.5); o.stop(a.currentTime + 0.55); } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }
  function pomoEl() {
    let el = document.getElementById("pomoBar");
    if (!el) { el = document.createElement("div"); el.id = "pomoBar"; el.className = "pomo-bar"; el.hidden = true; el.setAttribute("role", "button"); el.setAttribute("aria-live", "polite"); el.onclick = () => pomoBascule(); document.body.appendChild(el); }
    return el;
  }
  function pomoRender() {
    const el = pomoEl();
    if (!pomo.actif) { el.hidden = true; document.body.style.paddingTop = ""; return; }
    el.hidden = false; el.className = "pomo-bar " + pomo.phase;
    const mm = Math.floor(pomo.reste / 60), ss = pomo.reste % 60;
    el.textContent = (pomo.phase === "travail" ? "🍅 Travail" : "☕ Pause") + " · " + mm + ":" + String(ss).padStart(2, "0") + (pomo.pause ? " ⏸" : "");
    // Réservation dynamique en HAUT : la pastille du minuteur est fixée en haut ; on pousse le contenu vers le bas
    // de sa hauteur réelle pour ne masquer ni le titre ni le premier élément.
    const pad = (el.offsetHeight + 14) + "px"; if (document.body.style.paddingTop !== pad) document.body.style.paddingTop = pad;
  }
  function pomoBascule() { if (pomo.actif) { pomo.pause = !pomo.pause; pomoMusique(); pomoRender(); const c = $("pomoCard"); if (c) pomoCarte(); } }
  function pomoDemarrer(phase) {
    pomo.phase = phase; pomo.reste = pomoRegl()[phase] * 60; pomo.actif = true; pomo.pause = false;
    clearInterval(pomo.timer);
    pomo.timer = setInterval(() => {
      if (pomo.pause) return;
      pomo.reste--;
      if (pomo.reste <= 0) { pomoBip(); const suiv = pomo.phase === "travail" ? "pause" : "travail"; pomo.phase = suiv; pomo.reste = pomoRegl()[suiv] * 60; pomoMusique(); const c = $("pomoCard"); if (c) pomoCarte(); }
      pomoRender();
    }, 1000);
    pomoMusique(); pomoRender();
  }
  // Musique de concentration (LOT 9) : seulement en phase de travail active.
  function pomoEnTravail() { return pomo.actif && pomo.phase === "travail" && !pomo.pause; }
  function pomoMusique() { if (typeof musConcentration === "function") musConcentration(pomoEnTravail()); }
  function pomoStop() { clearInterval(pomo.timer); pomo.timer = null; pomo.actif = false; pomo.pause = false; pomoMusique(); pomoRender(); }
  function pomoCarte() {
    const box = $("pomoCard"); if (!box) return; const r = pomoRegl();
    box.innerHTML = '<p class="muted">Travaille par sessions : <b>' + r.travail + ' min</b> de travail puis <b>' + r.pause + ' min</b> de pause. Le minuteur reste affiché et continue pendant que tu fais tes exercices.</p>' +
      '<div class="pomo-regl"><label>Travail <input id="pomoT" type="number" inputmode="numeric" min="5" max="90" value="' + r.travail + '"> min</label><label>Pause <input id="pomoP" type="number" inputmode="numeric" min="1" max="30" value="' + r.pause + '"> min</label></div>' +
      (pomo.actif ? '<div class="pomo-etat">' + (pomo.phase === "travail" ? "🍅 Travail" : "☕ Pause") + (pomo.pause ? " en pause" : " en cours") + '</div><div class="pomo-btns"><button class="btn alt" id="pomoPause" type="button">' + (pomo.pause ? "Reprendre" : "Pause") + '</button><button class="btn alt" id="pomoStop" type="button">Arrêter</button></div>'
        : '<button class="btn" id="pomoGo" type="button">▶ Démarrer</button>');
    const lim = () => { setRegl({ pomoTravail: Math.min(90, Math.max(5, +$("pomoT").value || 25)), pomoPause: Math.min(30, Math.max(1, +$("pomoP").value || 5)) }); };
    if ($("pomoT")) $("pomoT").onchange = lim;
    if ($("pomoP")) $("pomoP").onchange = lim;
    if ($("pomoGo")) $("pomoGo").onclick = () => { lim(); pomoDemarrer("travail"); pomoCarte(); };
    if ($("pomoPause")) $("pomoPause").onclick = () => { pomoBascule(); };
    if ($("pomoStop")) $("pomoStop").onclick = () => { pomoStop(); pomoCarte(); };
  }

  // ----- Mode examen blanc : test chronométré, sans aide ni indice, noté sur 20, bilan par chapitre -----
  const ex = { mids: [], n: 20, duree: 30 };
  let examTimer = null;
  const fmtNote = v => String(Math.round(v * 10) / 10).replace(".", ",");
  function examHistoHTML() {
    const l = lsGet(EXAMENS, []); if (!l.length) return "";
    return '<section class="home-sec"><h2 class="eyebrow">Mes examens blancs</h2><div class="qcard prog-list">' +
      l.slice(0, 10).map(x => '<div class="rv-mes"><span><b>' + fmtNote(x.note) + ' / 20</b><small>' + ((NIV(x.niv) || {}).nom || x.niv) + ' · ' + new Date(x.date).toLocaleDateString("fr-FR") + ' · ' + x.n + ' questions</small></span></div>').join("") + '</div></section>';
  }
  function viewExamen() {
    st = null; T = null; nav = { view: "examen" }; show("cp"); enter("examen", viewExamen);
    cpTitle.textContent = "Examen blanc"; cpSub.textContent = "Test chronométré, sans aide, noté sur 20";
    const niv = maClasse() || "6e", mats = matieresDe(niv);
    ex.mids = ex.mids.filter(id => mats.some(m => m.id === id)); if (!ex.mids.length && mats.length) ex.mids = [mats[0].id];
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Mon examen blanc</h2><div class="qcard rv-form">' +
      '<div class="rv-l rv-full">Matière(s)<div class="exam-mats">' + mats.map(m => '<label class="exam-chk"><input type="checkbox" data-xm="' + m.id + '"' + (ex.mids.includes(m.id) ? " checked" : "") + '> ' + esc(m.nom) + '</label>').join("") + '</div></div>' +
      '<div class="rv-l rv-full">Nombre de questions<div class="chips" role="group">' + [10, 20, 30].map(k => '<button type="button" class="fchip" data-xn="' + k + '" aria-pressed="' + (k === ex.n) + '">' + k + '</button>').join("") + '</div></div>' +
      '<div class="rv-l rv-full">Durée<div class="chips" role="group">' + [15, 30, 45].map(k => '<button type="button" class="fchip" data-xd="' + k + '" aria-pressed="' + (k === ex.duree) + '">' + k + ' min</button>').join("") + '</div></div>' +
      '<button class="btn" id="examGo" type="button">Commencer l\'examen</button><div id="examRes" aria-live="polite"></div></div></section>' + examHistoHTML();
    cpBody.querySelectorAll("[data-xm]").forEach(b => b.onchange = () => { ex.mids = [...cpBody.querySelectorAll("[data-xm]:checked")].map(x => x.dataset.xm); });
    cpBody.querySelectorAll("[data-xn]").forEach(b => b.onclick = () => { ex.n = +b.dataset.xn; cpBody.querySelectorAll("[data-xn]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    cpBody.querySelectorAll("[data-xd]").forEach(b => b.onclick = () => { ex.duree = +b.dataset.xd; cpBody.querySelectorAll("[data-xd]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    $("examGo").onclick = () => demarrerExamen(niv);
  }
  function demarrerExamen(niv) {
    if (!ex.mids.length) { $("examRes").innerHTML = '<p class="rv-vide">Choisis au moins une matière.</p>'; return; }
    $("examRes").innerHTML = '<p class="muted">Préparation de l\'examen…</p>';
    Promise.all(ex.mids.map(id => chargerMatiere(id).catch(() => {}))).then(() => {
      const coches = []; ex.mids.forEach(id => { const m = MAT(id); if (m) (m.chapitres[niv] || []).forEach((c, i) => { if (hasTest(c)) coches.push(id + "|" + i); }); });
      const res = chercher(niv, ex.mids.length === 1 ? ex.mids[0] : "", [], coches), qs = composer(res, ex.n);
      if (qs.length < 3) { $("examRes").innerHTML = '<p class="rv-vide">Pas assez de questions pour ces matières à ce niveau. Choisis-en d\'autres.</p>'; return; }
      T = { m: { nom: ex.mids.length === 1 ? MAT(ex.mids[0]).nom : "Plusieurs matières", id: "", couleur: "#ffe0b2" }, niv: niv, ch: { titre: "Examen blanc" }, qs: qs, i: 0, score: 0, log: [], examen: true, mids: ex.mids.slice(), finAt: Date.now() + ex.duree * 60000, fin: finExamen };
      clearInterval(examTimer);
      examTimer = setInterval(() => {
        if (!T || !T.examen) { clearInterval(examTimer); return; }
        const reste = Math.max(0, T.finAt - Date.now()), el = $("examChrono");
        if (el) { const s = Math.round(reste / 1000); el.textContent = "⏱️ Temps restant : " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); el.classList.toggle("urgent", reste < 60000); }
        if (reste <= 0) { clearInterval(examTimer); if (nav.view === "test") finExamen(T); }
      }, 1000);
      renderTQ();
    });
  }
  function finExamen(t) {
    clearInterval(examTimer);
    nav = { view: "bilan" }; enter("bilan", null, true);
    const n = t.qs.length, note = n ? Math.round(t.score / n * 200) / 10 : 0, parCh = {};
    t.log.forEach(y => {
      const s = y.x.src || {}, m = MAT(s.mid), ch = m && (m.chapitres[s.niv] || [])[s.i];
      const k = (m ? m.nom : "") + (ch ? " · " + ch.titre : (y.x.sujet ? " · " + y.x.sujet : ""));
      (parCh[k] = parCh[k] || { n: 0, ok: 0 }); parCh[k].n++; if (y.good) parCh[k].ok++;
    });
    const l = lsGet(EXAMENS, []); l.unshift({ date: Date.now(), niv: t.niv, mids: t.mids, n: n, note: note, duree: ex.duree, parChap: Object.keys(parCh).map(k => ({ c: k, n: parCh[k].n, ok: parCh[k].ok })) }); lsSet(EXAMENS, l.slice(0, 50));
    if (typeof histAjout === "function" && n) histAjout(t.score / n);
    markActive();
    cpTitle.textContent = "Examen blanc"; cpSub.textContent = NIV(t.niv).nom + " · résultat";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + fmtNote(note) + '<small> / 20</small></div><p class="muted">' + t.score + ' bonne' + (t.score > 1 ? "s" : "") + ' réponse' + (t.score > 1 ? "s" : "") + ' sur ' + n + '</p></div>' +
      '<div class="qcard recap"><h3>Par chapitre</h3><ul class="rv-bilan">' + Object.keys(parCh).map(k => { const g = parCh[k]; return '<li class="' + (g.ok === g.n ? "ok" : g.ok / g.n >= 0.5 ? "moy" : "ko") + '"><b>' + esc(k) + '</b> : ' + g.ok + ' / ' + g.n + '</li>'; }).join("") + '</ul></div>' +
      '<button class="btn" id="examRe" type="button">Nouvel examen</button><button class="link" id="examBack" type="button">Retour à Révision</button>';
    $("examRe").onclick = () => viewExamen();
    $("examBack").onclick = () => viewRevision();
    say("Ta note : " + fmtNote(note).replace(",", " virgule ") + " sur 20.");
  }

  // Après un test « carnet » : met à jour chaque notion avec SA propre identité (matière/niveau/chapitre), pas celle du test.
  function majCarnet(t) {
    const N = lsGet(NOTIONS, {});
    t.log.forEach(y => {
      const x = y.x; if (!x || !x.src || !x.src.mid || x.niv === undefined) return;
      const m = MAT(x.src.mid), ch = m && (m.chapitres[x.niv] || [])[x.src.i]; if (!ch) return;
      const k = x.src.mid + "|" + x.niv + "|" + ch.titre + "|" + x.notion;
      if (y.good) { const c = N[k]; if (c) { c.ok = (c.ok || 0) + 1; if (c.ok >= 2) delete N[k]; else N[k] = c; } }
      else N[k] = { mid: x.src.mid, niv: x.niv, idx: x.src.i, titre: ch.titre, notion: x.notion, rep: x.ok, q: x.q, ok: 0, t: Date.now() };
    });
    lsSet(NOTIONS, N);
  }

  // =====================================================================
  //  « SCANNER MON COURS » (étape 10) : texte collé, ou photo / image lue sur l'appareil (OCR hors ligne).
  //  L'appli repère dans le texte les notions qui existent déjà dans ses questions, puis compose un test
  //  avec les mêmes règles que « Mon contrôle ». Elle ne crée aucune question. Rien n'est envoyé.
  // =====================================================================
  const MOTS_COURANTS = new Set("avec dans pour plus mais comme tout tous toute toutes elle elles ils nous vous leur leurs etre avoir fait faire peut peuvent sont etait cette celui celle ceux aussi alors donc ainsi quand entre sans sous vers chez apres avant pendant depuis selon tres bien encore deja meme autre autres chaque plusieurs certains exemple exercice page question reponse".split(" ").map(racine));
  function analyserCours(texte, niv, mid) {
    const racines = new Set(motsDe(texte).filter(w => w.length >= 3 && !MOTS_VIDES.has(w) && !MOTS_COURANTS.has(w)));
    const dans = w => racines.has(w);   // mot identique (au pluriel et aux accents près) : pas de rapprochement approximatif pour un texte long
    const mats = mid ? [MAT(mid)] : matieresDe(niv), parCh = [], notions = new Map();
    mats.forEach(m => (m.chapitres[niv] || []).forEach((c, i) => {
      if (!hasTest(c) || c.lazy) return;
      const motsTitre = motsDe(c.titre).filter(w => w.length >= 4 && !MOTS_VIDES.has(w) && !MOTS_COURANTS.has(w));
      const titreOk = motsTitre.length && motsTitre.filter(dans).length >= Math.max(1, Math.ceil(motsTitre.length * 2 / 3));   // les 2/3 des mots du titre
      const qs = [], autres = [], nn = [];
      c.questions.forEach(x => {
        const mn = motsDe(qNotion(x)).filter(w => w.length >= 4 && !MOTS_VIDES.has(w) && !MOTS_COURANTS.has(w));
        // 1) tous les mots de la notion sont dans le cours, ou 2) au moins deux mots précis (6 lettres et plus) de la question
        const precis = [...new Set(motsDe(qPlein(x)).filter(w => w.length >= 6 && !MOTS_COURANTS.has(w)))].filter(dans).length;
        if ((mn.length && mn.every(dans)) || precis >= 2) { qs.push(vers(x, { mid: m.id, niv: niv, i: i })); nn.push(qNotion(x)); }
        else autres.push(vers(x, { mid: m.id, niv: niv, i: i }));
      });
      if (qs.length >= 3 || (titreOk && qs.length)) { parCh.push({ sujet: c.titre, qs: qs, autres: autres, chaps: [m.nom + " · " + c.titre], poids: qs.length + (titreOk ? 5 : 0) }); nn.forEach(n => notions.set(norm(n), n)); }
    }));
    parCh.sort((a, b) => b.poids - a.poids);
    return { res: parCh.slice(0, 6), notions: [...notions.values()], mots: racines.size };
  }
  function viewScanner() {
    st = null; T = null; nav = { view: "scanner" }; show("cp"); enter("revision:scan", viewScanner);
    if (rv.niv === null) rv.niv = maClasse() || "6e";
    cpTitle.textContent = "Scanner mon cours"; cpSub.textContent = "Photo, image ou texte : un test avec les questions de l'appli";
    const mats = matieresDe(rv.niv);
    cpBody.innerHTML = '<div class="qcard rv-form">' +
      '<label class="rv-l">Classe<select id="scN">' + PROGRAMME.niveaux.map(n => '<option value="' + n.id + '"' + (n.id === rv.niv ? " selected" : "") + '>' + n.nom + '</option>').join("") + '</select></label>' +
      '<label class="rv-l">Matière<select id="scM"><option value="">Toutes les matières</option>' + mats.map(x => '<option value="' + x.id + '"' + (x.id === rv.mid ? " selected" : "") + '>' + esc(x.nom) + '</option>').join("") + '</select></label>' +
      '<div class="rv-l rv-full">Mon cours<div class="sc-btns"><label class="btn alt sc-file">📷 Prendre une photo<input id="scPhoto" type="file" accept="image/*" capture="environment" hidden></label>' +
      '<label class="btn alt sc-file">🖼️ Importer une image<input id="scImg" type="file" accept="image/*" hidden></label></div>' +
      '<p class="muted" id="scEtat" aria-live="polite">Le texte est lu sur ton appareil : rien n\'est envoyé sur Internet. Tu peux aussi coller le texte ci-dessous.</p>' +
      '<textarea id="scTxt" rows="8" placeholder="Colle ou corrige ici le texte de ton cours…">' + esc(rv.scan || "") + '</textarea></div>' +
      '<div class="rv-l rv-full">Nombre de questions<div class="chips" role="group" aria-label="Nombre de questions">' + [10, 20, 30].map(k => '<button type="button" class="fchip" data-rn="' + k + '" aria-pressed="' + (k === rv.n) + '">' + k + '</button>').join("") + '</div></div>' +
      '<button class="btn" id="scGo" type="button">Trouver les questions</button><div id="rvRes" aria-live="polite"></div></div>';
    $("scN").onchange = () => { rv.niv = $("scN").value; rv.scan = $("scTxt").value; viewScanner(); };
    $("scM").onchange = () => { rv.mid = $("scM").value; };
    $("scTxt").oninput = () => { rv.scan = $("scTxt").value; };
    cpBody.querySelectorAll("[data-rn]").forEach(b => b.onclick = () => { rv.n = +b.dataset.rn; cpBody.querySelectorAll("[data-rn]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    if (window.AndroidOcr) $("scPhoto").parentNode.hidden = true;   // Android : « Importer » ouvre la galerie ou l'appareil photo
    else if (window.AndroidApp) {   // APK : lecture de photo pas encore disponible (ML Kit à venir) ; le texte collé marche
      cpBody.querySelector(".sc-btns").hidden = true;
      $("scEtat").textContent = "Sur Android, colle pour l'instant le texte de ton cours ci-dessous (la photo arrive dans une prochaine version). Rien n'est envoyé sur Internet.";
    }
    ["scPhoto", "scImg"].forEach(id => $(id).onchange = e => { const f = e.target.files && e.target.files[0]; if (f) lireImage(f); e.target.value = ""; });
    $("scGo").onclick = () => lancerScan({ scan: true, texte: $("scTxt").value.slice(0, 20000), niv: rv.niv, mid: $("scM").value, n: rv.n });
  }
  function lancerScan(cfg, direct) {
    const box = $("rvRes");
    if (sujetMots(cfg.texte).length < 3) { if (box) box.innerHTML = '<p class="rv-vide">Le texte est trop court : prends une photo plus nette ou colle davantage de texte.</p>'; return; }
    if (box) box.innerHTML = '<p class="muted">Recherche des notions dans les questions de l\'appli…</p>';
    const ids = cfg.mid ? [cfg.mid] : matieresDe(cfg.niv).map(m => m.id);
    Promise.all(ids.map(id => chargerMatiere(id).catch(() => {}))).then(() => {
      const a = analyserCours(cfg.texte, cfg.niv, cfg.mid);
      const titre = "Scan : " + (a.res.map(r => r.sujet).slice(0, 3).join(", ") || "cours");
      // trop peu de notions repérées : on complète avec les autres questions des mêmes chapitres (même leçon)
      if (a.res.reduce((s, r) => s + r.qs.length, 0) < cfg.n) a.res.forEach(r => { r.qs = r.qs.concat(r.autres); });
      const go = () => { const qs = composer(a.res, cfg.n); if (!qs.length) return; sauverRevision(cfg, titre);
        T = { m: { nom: cfg.mid ? MAT(cfg.mid).nom : "Mon cours", id: cfg.mid || "", couleur: "#e3d4ff" }, niv: cfg.niv, ch: { titre: "Scanner mon cours" }, qs: qs, i: 0, score: 0, log: [], fin: finControle, cfg: cfg }; renderTQ(); };
      if (direct) return go();
      const tot = a.res.reduce((s, r) => s + r.qs.length, 0);
      $("rvRes").innerHTML = '<div class="rv-trouve"><h3>Ce que j\'ai repéré dans ton cours</h3>' +
        (tot ? '<p><small>Notions : ' + a.notions.slice(0, 15).map(esc).join(" · ") + (a.notions.length > 15 ? " · …" : "") + '</small></p><ul>' +
          a.res.map(r => '<li class="ok"><b>' + esc(r.sujet) + '</b> : ' + r.qs.length + ' question' + (r.qs.length > 1 ? "s" : "") + '<br><small>' + esc(r.chaps[0]) + '</small></li>').join("") + '</ul>' +
          '<button class="btn" id="rvStart" type="button">Lancer le test ›</button>'
          : '<p class="rv-vide">Je n\'ai trouvé dans l\'appli aucune question sur les notions de ce texte pour cette classe. Vérifie la classe et la matière, ou corrige le texte.</p>') + '</div>';
      if (tot) $("rvStart").onclick = go;
    });
  }
  // OCR hors ligne : moteur chargé seulement au premier scan (dossier ocr/ fourni avec l'appli)
  function lireImage(f) {
    const etat = $("scEtat");
    etat.textContent = "Lecture du texte sur ton appareil…";
    chargerOcr().then(lire => lire(f, p => { if ($("scEtat")) $("scEtat").textContent = "Lecture du texte : " + Math.round(p * 100) + " %"; }))
      .then(t => { if (!$("scTxt")) return; $("scTxt").value = ($("scTxt").value ? $("scTxt").value + "\n" : "") + t.trim(); rv.scan = $("scTxt").value;
        $("scEtat").textContent = "Texte lu. Relis-le et corrige-le si besoin, puis touche « Trouver les questions »."; })
      .catch(() => { if ($("scEtat")) $("scEtat").textContent = "Impossible de lire l'image sur cet appareil. Colle le texte du cours à la place."; });
  }
  let OCR = null;
  function chargerOcr() {
    if (OCR) return OCR;
    OCR = new Promise((ok, ko) => {
      if (window.AndroidOcr) {   // Android : ML Kit (reconnaissance de texte sur l'appareil)
        return ok((f, prog) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const id = "o" + Date.now(); window.__ocrRetour = window.__ocrRetour || {};
          window.__ocrRetour[id] = (t, err) => err ? rej(new Error(err)) : res(t); window.AndroidOcr.lire(id, String(r.result).split(",")[1]); }; r.onerror = rej; r.readAsDataURL(f); }));
      }
      const s = document.createElement("script"); s.src = "ocr/tesseract.min.js"; s.async = true;
      s.onload = () => ok((f, prog) => Tesseract.recognize(f, "fra", { workerPath: "ocr/worker.min.js", corePath: "ocr/", langPath: "ocr/", gzip: true, workerBlobURL: false,
        logger: m => { if (m.status === "recognizing text") prog(m.progress); } }).then(r => r.data.text));
      s.onerror = () => { OCR = null; ko(new Error("ocr absent")); };
      document.head.appendChild(s);
    });
    return OCR;
  }
