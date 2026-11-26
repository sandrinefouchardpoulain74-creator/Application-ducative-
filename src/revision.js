  // =====================================================================
  //  ONGLET RÉVISION — « Mon contrôle » (étape 9)
  //  L'élève écrit ce qu'il doit réviser (ou coche des chapitres) ; l'appli retrouve les questions
  //  DÉJÀ présentes (chapitres et cartes), compose un test réparti entre les sujets, difficulté croissante,
  //  sans doublon de notion, puis un bilan par sujet avec les fiches à relire. Rien n'est inventé, rien n'est envoyé.
  // =====================================================================
  const MESREV = "jeux-mes-revisions";
  const rv = { mid: "", niv: null, txt: "", n: 20, coches: [], res: null };
  const MOTS_VIDES = new Set("le la les l de des du d un une et en a au aux sur pour par avec dans ou mes mon ma ta ton tes son sa ses ce cette ces qui que quoi est sont faire revoir reviser revision chapitre lecon cours controle interro evaluation".split(" "));
  // Synonymes courants (forme réduite par racine()) : un mot de l'élève trouve aussi ces mots-là
  const SYNO = [["multiplication", "multiplier"], ["division", "diviser", "quotient"], ["addition", "additionner", "somme"],
    ["soustraction", "soustraire"], ["conjugaison", "conjuguer"], ["capitale", "capitales"], ["prefecture", "chef-lieu"],
    ["pourcentage", "pourcent"], ["equation", "inequation"], ["vocabulaire", "lexique"], ["photosynthese", "chlorophylle"],
    ["revolution", "revolutionnaire"], ["guerre", "conflit"], ["angle", "angles"], ["accord", "accorder"]];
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
  const vers = (x, src) => ({ d: x[0], type: x[1], notion: x[2], r: x[3], q: x[4], ok: x[5][0], o: sh(x[5]), e: x[6], src: src });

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
          if (dansTitre || trouveTout(mots, titre.concat(motsDe(x[2] + " " + x[3] + " " + x[4])))) { qs.push(vers(x, { mid: m.id, niv: niv, i: i })); chaps.add(m.nom + " · " + c.titre); }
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
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Mon contrôle</h2><div class="qcard rv-form">' +
      '<label class="rv-l">Classe<select id="rvN">' + PROGRAMME.niveaux.map(n => '<option value="' + n.id + '"' + (n.id === rv.niv ? " selected" : "") + '>' + n.nom + '</option>').join("") + '</select></label>' +
      '<label class="rv-l">Matière<select id="rvM"><option value="">Toutes les matières</option>' + mats.map(x => '<option value="' + x.id + '"' + (x.id === rv.mid ? " selected" : "") + '>' + esc(x.nom) + '</option>').join("") + '</select></label>' +
      '<label class="rv-l rv-full">Ce que je dois réviser<textarea id="rvTxt" rows="3" placeholder="ex. : fractions, nombres décimaux, capitales d\'Europe">' + esc(rv.txt) + '</textarea></label>' +
      (m ? '<details class="rv-ch"><summary>Ou coche des chapitres (' + esc(m.nom) + ')</summary>' + (m.chapitres[rv.niv] || []).map((c, i) => hasTest(c) ? '<label class="rv-c"><input type="checkbox" data-ck="' + m.id + "|" + i + '"' + (rv.coches.includes(m.id + "|" + i) ? " checked" : "") + '> ' + esc(c.titre) + '</label>' : "").join("") + '</details>' : "") +
      '<div class="rv-l rv-full">Nombre de questions<div class="chips" role="group" aria-label="Nombre de questions">' + [10, 20, 30].map(k => '<button type="button" class="fchip" data-rn="' + k + '" aria-pressed="' + (k === rv.n) + '">' + k + '</button>').join("") + '</div></div>' +
      '<button class="btn" id="rvGo" type="button">Chercher les questions</button><div id="rvRes" aria-live="polite"></div></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Mes révisions</h2><div id="rvMes"></div></section>';
    $("rvN").onchange = () => { rv.niv = $("rvN").value; rv.coches = []; viewRevision(); };
    $("rvM").onchange = () => { rv.mid = $("rvM").value; rv.coches = []; rv.txt = $("rvTxt").value; if (rv.mid) chargerMatiere(rv.mid).then(viewRevision, viewRevision); else viewRevision(); };
    $("rvTxt").oninput = () => { rv.txt = $("rvTxt").value; };
    cpBody.querySelectorAll("[data-ck]").forEach(b => b.onchange = () => { rv.coches = [...cpBody.querySelectorAll("[data-ck]:checked")].map(x => x.dataset.ck); });
    cpBody.querySelectorAll("[data-rn]").forEach(b => b.onclick = () => { rv.n = +b.dataset.rn; cpBody.querySelectorAll("[data-rn]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    $("rvGo").onclick = () => lancerRecherche({ niv: rv.niv, mid: rv.mid, sujets: decoupe(rv.txt), coches: rv.coches.slice(), n: rv.n });
    peindreMes();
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
    if (!t.counted) { t.counted = 1; bump("tests"); }
    const sujets = [...new Set(t.qs.map(x => x.sujet))].map(s => { const l = t.log.filter(y => y.x.sujet === s); return { s: s, n: l.length, ok: l.filter(y => y.good).length, rate: l.filter(y => !y.good) }; });
    const fiches = []; t.log.filter(y => !y.good && y.x.src && y.x.src.mid).forEach(y => { const k = y.x.src.mid + "|" + y.x.src.i; if (!fiches.some(f => f.k === k)) fiches.push({ k: k, m: MAT(y.x.src.mid), i: y.x.src.i }); });
    const cartesARevoir = [...new Set(t.log.filter(y => !y.good && y.x.src && y.x.src.carte).map(y => y.x.src.carte))];
    cpTitle.textContent = "Mon contrôle"; cpSub.textContent = NIV(t.niv).nom + " · bilan";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + t.score + '<small> / ' + n + '</small></div><p class="muted">soit ' + String(note).replace(".", ",") + ' / 20</p></div>' +
      '<div class="qcard recap"><h3>Par sujet</h3><ul class="rv-bilan">' + sujets.map(x => '<li class="' + (x.ok === x.n ? "ok" : x.ok / x.n >= 0.5 ? "moy" : "ko") + '"><b>' + esc(x.s) + '</b> : ' + x.ok + ' / ' + x.n +
        (x.rate.length ? '<ul>' + x.rate.map(y => '<li>' + y.x.q + '<br>→ <b>' + y.x.ok + '</b></li>').join("") + '</ul>' : ' ✓') + '</li>').join("") + '</ul></div>' +
      (fiches.length || cartesARevoir.length ? '<div class="qcard recap"><h3>Fiches à relire</h3>' + fiches.map((f, j) => '<button class="link rv-fiche" type="button" data-f="' + j + '">📖 ' + esc(f.m.nom) + ' · ' + esc(f.m.chapitres[t.niv][f.i].titre) + '</button>').join("") +
        cartesARevoir.map(c => '<button class="link rv-carte" type="button" data-c="' + c + '">🗺️ Jeu « Cartes » : ' + esc((CARTE(c) || {}).titre || c) + '</button>').join("") + '</div>' : '<div class="qcard recap"><div class="recap-box ok"><p>Tout est juste : tu es prêt·e pour ton contrôle !</p></div></div>') +
      '<button class="btn" id="rvAgain" type="button">Refaire un test sur les mêmes sujets</button><button class="link" id="rvBack" type="button">Retour à Révision</button>';
    cpBody.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const f = fiches[+b.dataset.f]; viewFiche(f.m, t.niv, f.i, () => { T = t; finControle(t); }); });
    cpBody.querySelectorAll("[data-c]").forEach(b => b.onclick = () => viewCarte(b.dataset.c));
    $("rvAgain").onclick = () => lancerRecherche(t.cfg, true);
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
    box.querySelectorAll("[data-rr]").forEach(b => b.onclick = () => lancerRecherche(l[+b.dataset.rr].cfg, true));
    box.querySelectorAll("[data-rd]").forEach(b => b.onclick = () => { l.splice(+b.dataset.rd, 1); lsSet(MESREV, l); peindreMes(); });
  }
