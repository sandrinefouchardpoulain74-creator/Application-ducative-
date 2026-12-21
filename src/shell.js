  // =====================================================================
  //  COQUILLE DE L'APPLICATION : navigation (pile d'écrans + historique + bouton retour Android),
  //  barre d'onglets, premier lancement, onglets Matières / Jeux / Progrès, Réglages.
  //  Nouvelles clés localStorage : jeux-profil, jeux-reglages, jeux-jours-actifs, jeux-compteurs,
  //  jeux-notions-a-revoir (les clés existantes ne changent pas).
  // =====================================================================
  const APP_VERSION = "@@VERSION@@";   // remplacé par build.py (versionName de android/AndroidManifest.xml)
  // Empreinte publique du certificat de la clé officielle (pas un secret) : un APK signé par une autre clé est signalé.
  const SIGNATURE_OFFICIELLE = "973c2f8862e25399a2d05f4dd323d6c011f0516244c7ed194714ec97e6ba7c38";
  function aproposVerif() {
    let sig = "";
    if (window.AndroidApp) {
      let e = ""; try { e = window.AndroidApp.signature ? window.AndroidApp.signature() : ""; } catch (x) { e = ""; }
      sig = !e ? ""
        : e === SIGNATURE_OFFICIELLE ? '<p class="sig-ok">✓ Version officielle vérifiée.</p>'
        : '<p class="sig-ko">⚠ Cette copie n\'est pas la version officielle. Télécharge l\'appli depuis GitHub.</p>';
    }
    return sig +
      '<p><b>Confidentialité</b> : l\'appli fonctionne hors ligne. Seul l\'onglet École se connecte à Internet, directement au serveur Pronote de ton établissement (aucun autre serveur) ; tes identifiants y sont chiffrés sur l\'appareil. Aucune intelligence artificielle en ligne, aucune publicité ; ta progression reste sur cet appareil.</p>' +
      '<p><b>Logiciel libre</b> : licence GNU GPL version 3 ou ultérieure (tu peux l\'utiliser, l\'étudier, la modifier et la partager sous la même licence). Code source : github.com/sandrinefouchardpoulain74-creator/Application-ducative-.</p>' +
      '<p><b>Onglet École</b> : bibliothèque Pawnote-LTS (équipe Papillon, d\'après Pawnote de LiterateInk, GPL-3.0). Lecture du QR code de connexion hors ligne avec jsQR (Cosmo Wolfe, licence Apache 2.0). ' + AVERT_PRONOTE + ' PRONOTE est une marque d\'Index-Education.</p>';
  }
  const PROFIL = "jeux-profil", REGL = "jeux-reglages", JOURS = "jeux-jours-actifs", COMPT = "jeux-compteurs", NOTIONS = "jeux-notions-a-revoir";
  const SEANCE = "jeux-seance-jour";   // date (AAAA-MM-JJ) de la dernière « séance du jour » terminée
  const EXAMENS = "jeux-examens";      // notes d'examen blanc (gardées À PART des entraînements)
  const HISTO = "jeux-historique-scores";   // Lot B3 : courbe des scores dans le temps (agrégé par jour)
  const FLASH = "jeux-flashcards";     // Lot B5 : cartes recto/verso créées par l'élève (révision espacée)
  const profil = () => lsGet(PROFIL, {});
  const regl = () => Object.assign({ zoom: 0, son: true, vitesse: 1, hauteur: 1, volume: 1, voix: {}, theme: "auto", police: "defaut", lecture: false, daltonien: false, mascotte: true, animReduites: false, effets: true, sfx: true, jokers: true, titres: true, ambiance: "defaut", partage: true, musique: false, musiqueVol: 0.6, banniere: "aucune", cadre: "aucun" }, lsGet(REGL, {}));
  function bump(k) { const c = lsGet(COMPT, {}); c[k] = (c[k] || 0) + 1; lsSet(COMPT, c); if (typeof syncPlanifier === "function") syncPlanifier(true); else if (typeof syncAuto === "function") syncAuto(); if (typeof amisAuto === "function") amisAuto(); }
  const ymd = t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  // Historique des scores (Lot B3) : un point agrégé par jour { s: somme des % (0..1), n: nombre de tests }.
  // Additif → fusion simple entre appareils. Appelé à la fin d'un test / examen.
  function histAjout(pct) {
    if (typeof pct !== "number" || !isFinite(pct)) return;
    const h = lsGet(HISTO, {}), d = ymd(Date.now()), e = h[d] || { s: 0, n: 0 };
    e.s += Math.max(0, Math.min(1, pct)); e.n += 1; h[d] = e;
    const ks = Object.keys(h).sort(); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(k => delete h[k]);
    lsSet(HISTO, h);
  }
  function markActive() { const j = lsGet(JOURS, []), d = ymd(Date.now()); if (!j.includes(d)) { j.push(d); lsSet(JOURS, j.slice(-800)); } if (typeof jokerMaj === "function") jokerMaj(); }
  const seanceFaiteAujd = () => lsGet(SEANCE, "") === ymd(Date.now());
  function marquerSeanceJour() { lsSet(SEANCE, ymd(Date.now())); markActive(); }
  // Notions manquées dans les tests de chapitre : gardées jusqu'à ce qu'elles soient réussies
  function saveNotions(t) {
    const N = lsGet(NOTIONS, {});
    t.log.forEach(y => {
      const k = t.m.id + "|" + t.niv + "|" + t.ch.titre + "|" + y.x.notion;
      // Règle du carnet d'erreurs : une notion ratée y reste jusqu'à être réussie 2 FOIS DE SUITE ; une erreur remet le compteur à zéro.
      if (y.good) { const c = N[k]; if (c) { c.ok = (c.ok || 0) + 1; if (c.ok >= 2) delete N[k]; else N[k] = c; } }
      else N[k] = { mid: t.m.id, niv: t.niv, idx: t.idx, titre: t.ch.titre, notion: y.x.notion, rep: y.x.ok, q: y.x.q, ok: 0, t: Date.now() };
    });
    lsSet(NOTIONS, N);
  }

  // ----- Icônes SVG (onglets, réglages) -----
  const SVI = (d, cls) => '<svg class="' + (cls || "ic") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg>';
  const ICONS = {
    home: SVI('<path d="M3.5 10.5L12 3.8l8.5 6.7V20a1 1 0 01-1 1h-5v-6h-5v6h-5a1 1 0 01-1-1z"/>'),
    matieres: SVI('<path d="M4 4.5A1.5 1.5 0 015.5 3H19v15H5.5A1.5 1.5 0 004 19.5z"/><path d="M4 19.5A1.5 1.5 0 005.5 21H19v-3"/><path d="M8 7.5h7M8 11h5"/>'),
    jeux: SVI('<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="14" r="1" fill="currentColor"/>'),
    progres: SVI('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    ecole: SVI('<path d="M3 10l9-6 9 6"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/><path d="M12 7.5v.01"/>'),
    revision: SVI('<rect x="4.5" y="3.5" width="15" height="18" rx="2"/><path d="M9 3.5h6v3H9z"/><path d="M8 12l2 2 4-4M8 17.5h8"/>')
  };

  // ----- Pile de navigation : « retour » ramène toujours à l'écran précédent -----
  // enter(clé, fonction d'affichage, transitoire) est appelé par chaque écran. Les écrans transitoires
  // (question, bilan…) ne sont pas empilés : « retour » depuis un test ramène à la fiche.
  const STACK = [], TAB_ROOTS = ["catalog", "revision", "ecole", "jeux", "progres"];
  let CUR = null, GOING_BACK = false;
  const IS_ANDROID = !!window.AndroidTTS, USE_HIST = !IS_ANDROID && !!(window.history && history.pushState);
  // Historique du navigateur : une seule entrée « sentinelle » tant qu'il reste un écran où revenir.
  // Le bouton retour du navigateur la consomme (popstate) : on revient d'un écran et on la recrée si besoin.
  // (Jamais d'history.go() asynchrone : impossible de sortir de l'appli par erreur.)
  let sentinel = false;
  const ensureSentinel = () => { if (USE_HIST && STACK.length && !sentinel) { try { history.pushState({ appEducative: 1 }, ""); sentinel = true; } catch (e) {} } };
  const pushHist = () => {}, trimHist = () => {};
  function enter(key, render, transient) {
    if (!CUR || CUR.key !== key) {
      if (key === "home") { trimHist(STACK.length); STACK.length = 0; }
      else if (TAB_ROOTS.includes(key) && !GOING_BACK) {
        // un onglet repart de l'accueil : « retour » depuis un onglet ramène à l'accueil
        trimHist(STACK.length); STACK.length = 0; STACK.push({ key: "home", render: goHome }); pushHist();
      } else {
        const i = STACK.findIndex(x => x.key === key);
        if (i >= 0) { trimHist(STACK.length - i); STACK.length = i; }
        else if (!GOING_BACK && CUR && !CUR.transient && CUR.render) { STACK.push(CUR); pushHist(); }
      }
    }
    CUR = { key: key, render: render || (CUR && CUR.key === key ? CUR.render : null), transient: !!transient };
    if (transient || key === "lettres") markActive();
    updateChrome(); ensureSentinel();
  }
  function navBack() {
    const p = STACK.pop(); if (!p) return false;
    stopSay(); clearTimeout(tickT); TS = null; T = null; st = null;
    GOING_BACK = true; try { p.render(); } finally { GOING_BACK = false; }
    window.scrollTo(0, 0);
    return true;
  }
  // Un test est « en cours » quand une question est affichée et pas encore terminée : série d'entraînement
  // (écran trainQ, état TS) ou quiz rapide (état qrS). Le bilan/les résultats ne comptent pas.
  function testEnCours() {
    try { if (nav && nav.view === "trainQ" && typeof TS !== "undefined" && TS) return true; } catch (e) {}
    try { if (nav && nav.view === "test" && typeof T !== "undefined" && T) return true; } catch (e) {}  // test de chapitre (ou examen) en cours
    if (typeof qrS !== "undefined" && qrS) return true;
    return false;
  }
  // Avant d'abandonner un test (flèche retour, onglet, bouton retour système) : demande confirmation.
  function okQuitterTest() { return !testEnCours() || confirm("Quitter le test en cours ? Tes réponses de ce test ne seront pas enregistrées."); }
  // Retour demandé par l'interface (flèche en haut à gauche) : passe par l'historique du navigateur s'il existe
  function uiBack() { if (!okQuitterTest()) return; if (!navBack() && (!CUR || CUR.key !== "home")) goHome(); }
  window.addEventListener("popstate", () => {
    sentinel = false;
    if (!okQuitterTest()) { ensureSentinel(); return; }  // on reste dans le test, on recrée la sentinelle
    if (!navBack() && CUR && CUR.key !== "home") goHome();
    ensureSentinel();
  });
  // Bouton retour du téléphone (MainActivity appelle cette fonction) : true = géré, false = quitter l'appli
  window.__androidBack = () => {
    if (!screens.onb.hidden) return onbBack();
    if (confirmOpen()) return true;
    if (!okQuitterTest()) return true;   // test en cours, l'élève a annulé : on reste
    if (STACK.length) { navBack(); return true; }
    if (CUR && CUR.key !== "home") { goHome(); return true; }
    return false;
  };

  // ----- Barre d'onglets -----
  const TABS = [["home", "Accueil"], ["matieres", "Matières"], ["revision", "Révision"], ["ecole", "École"], ["jeux", "Jeux"], ["progres", "Progrès"]];
  const tabbar = document.createElement("nav");
  tabbar.className = "tabbar"; tabbar.id = "tabbar"; tabbar.setAttribute("aria-label", "Navigation principale");
  tabbar.innerHTML = TABS.map(t => '<button type="button" class="tab" data-tab="' + t[0] + '">' + ICONS[t[0]] + '<span>' + t[1] + '</span></button>').join("");
  document.body.appendChild(tabbar);
  tabbar.querySelectorAll(".tab").forEach(b => b.onclick = () => goTab(b.dataset.tab));
  function goTab(t) {
    if (!okQuitterTest()) return;   // changer d'onglet pendant un test = l'abandonner : confirmation
    stopSay(); clearTimeout(tickT); TS = null; T = null; st = null;
    if (typeof ecoleDetacher === "function") ecoleDetacher();   // onglet École : couper les gestes « tirer pour actualiser »
    if (t === "home") goHome(); else if (t === "matieres") viewCatalog(); else if (t === "revision") viewRevision(); else if (t === "ecole") viewEcole(); else if (t === "jeux") viewJeux(); else viewProgres();
    window.scrollTo(0, 0);
  }
  function updateChrome() {
    const k = CUR ? CUR.key : "home", hide = !CUR || CUR.transient || !screens.onb.hidden;
    const tab = k === "home" ? "home" : /^(catalog|matiere:|fiche:|legacy|recherche)/.test(k) ? "matieres" : /^(jeux|train|lettres|cartes|dictee|oral|prononcer)/.test(k) ? "jeux" : /^(progres|stats)/.test(k) ? "progres" : /^(revision|aide|flash)/.test(k) ? "revision" : /^ecole/.test(k) ? "ecole" : "";
    tabbar.hidden = hide; document.body.classList.toggle("with-tabs", !hide);
    tabbar.querySelectorAll(".tab").forEach(b => { if (b.dataset.tab === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
    $("backCp").hidden = TAB_ROOTS.includes(k);
    document.querySelectorAll("#cpScreen .js-settings").forEach(b => { b.hidden = k === "reglages"; });
  }
  document.querySelectorAll(".js-settings").forEach(b => b.onclick = () => viewReglages());

  // ----- Onglet Matières : recherche, filtre par classe, sections repliables -----
  const cat = { q: "", niv: null, open: { matieres: true, langues: true } };
  function viewCatalog() {
    st = null; T = null; nav = { view: "catalog" }; show("cp"); enter("catalog", viewCatalog);
    if (cat.niv === null) cat.niv = maClasse();
    cpTitle.textContent = "Matières"; cpSub.textContent = "Toutes les matières et les langues";
    cpBody.innerHTML = '<button class="cat-search" id="catGlobal" type="button"><span class="hs-ico" aria-hidden="true">🔎</span><span>Rechercher un chapitre, une notion ou une définition…</span></button>' +
      '<div class="filters"><input class="search" id="catQ" type="search" placeholder="Rechercher une matière ou une langue…" aria-label="Rechercher une matière" value="' + esc(cat.q) + '">' +
      '<div class="chips" role="group" aria-label="Filtrer par classe">' + ['<button type="button" class="fchip" data-cn="">Toutes</button>'].concat(PROGRAMME.niveaux.map(n => '<button type="button" class="fchip" data-cn="' + n.id + '">' + n.nom + '</button>')).join("") + '</div></div><div id="catList"></div>';
    if ($("catGlobal")) $("catGlobal").onclick = () => viewRecherche("");
    $("catQ").oninput = () => { cat.q = $("catQ").value; paintCatalog(); };
    cpBody.querySelectorAll("[data-cn]").forEach(b => b.onclick = () => { cat.niv = b.dataset.cn; paintCatalog(); });
    paintCatalog();
  }
  function paintCatalog() {
    cpBody.querySelectorAll("[data-cn]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cn === cat.niv)));
    const q = norm(cat.q.trim()), niv = cat.niv;
    const keep = m => (!niv || m.niveaux.includes(niv)) && (!q || norm(m.nom + " " + m.resume + " " + (m.natif || "")).includes(q));
    const sect = (id, title, list) => {
      const rows = byReady(list.filter(keep), niv), ready = rows.filter(x => x.r.ready).length;
      return '<details class="sect" data-sec="' + id + '"' + (cat.open[id] || q ? " open" : "") + '><summary><span>' + title + '</span><span class="count">' + rows.length + (rows.length - ready ? ' · ' + (rows.length - ready) + ' bientôt' : "") + '</span></summary>' +
        (rows.length ? '<div class="subj-grid">' + rows.map(x => homeCard(x.m, niv, x.r)).join("") + '</div>' : '<p class="lvl-empty">Aucun résultat.</p>') + '</details>';
    };
    $("catList").innerHTML = sect("matieres", "Matières", PROGRAMME.matieres.filter(m => m.section === "matieres")) + sect("langues", "Langues", PROGRAMME.matieres.filter(m => m.section === "langues"));
    $("catList").querySelectorAll("details.sect").forEach(d => d.ontoggle = () => { if (!cat.q) cat.open[d.dataset.sec] = d.open; });
    $("catList").querySelectorAll("[data-m]").forEach(b => b.onclick = () => openMatiere(MAT(b.dataset.m), niv));
  }

  // ----- Onglet Jeux -----
  function viewJeux() {
    st = null; T = null; nav = { view: "jeux" }; show("cp"); enter("jeux", viewJeux);
    cpTitle.textContent = "Jeux"; cpSub.textContent = "Jeux et entraînements rapides";
    const list = PROGRAMME.matieres.filter(m => TRAIN[m.id]);
    const jeuVisible = j => j[0] !== "prononcer" || (typeof prononcDispo === "function" && prononcDispo());
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Jeux</h2><div class="jeux-grid">' + JEUX.map((j, i) => jeuVisible(j) ? jeuCard(i) : "").join("") + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Entraînements par matière</h2><p class="sec-sub">Séries de 10 ou 20 questions : ce que tu rates revient plus souvent.</p><div class="subj-grid">' +
      list.map(m => '<button class="subj-card" type="button" data-m="' + m.id + '" style="--c:' + m.couleur + '">' + iconHTML(m, "sc-emoji") + '<span class="sc-name">' + m.nom + '</span><span class="sc-range">' + TRAIN[m.id].modes.length + ' exercice' + (TRAIN[m.id].modes.length > 1 ? "s" : "") + '</span></button>').join("") + '</div></section>';
    cpBody.querySelectorAll("[data-j]").forEach(b => b.onclick = () => openJeu(JEUX[+b.dataset.j]));
    cpBody.querySelectorAll("[data-m]").forEach(b => b.onclick = () => viewTrain(b.dataset.m));
  }

  // ----- Progrès : données déjà enregistrées (scores, étoiles, répétition espacée, jours actifs) -----
  const SRS_RULES = [
    [/^en$/, "anglais", "voc", { type: "mix", pal: "0", th: "", cat: "" }, v => { const x = EN.find(y => y.w === v); return v + (x ? " — " + x.fr.replace(/\//g, " / ") : ""); }],
    [/^plur$/, "anglais", "plur", { pal: "0" }, v => "pluriel de « " + v + " »"],
    [/^irr$/, "anglais", "irr", { kind: "mix", set: "all" }, v => v + " (verbe irrégulier)"],
    [/^(es|it|pt|de)$/, null, "voc", { type: "mix", pal: "0", th: "", cat: "" }, (v, p) => { const x = LV[p].find(y => y.w === v); return v + (x ? " — " + x.fr.split("/")[0] : ""); }],
    [/^(es|it|pt)conj$/, null, "conj", { set: "all", kind: "mix" }, v => v + " au présent"],
    [/^(it|pt|de)art$/, null, "art", { pal: "0" }, v => "article : " + v],
    [/^deplur$/, "allemand", "plur", { pal: "0" }, v => "pluriel de « " + v + " »"],
    [/^tr$/, "turc", "voc", { type: "mix", pal: "0", th: "", cat: "" }, v => { const x = TR.find(y => y.w === v); return v + (x ? " — " + x.fr.split("/")[0] : ""); }],
    [/^trsuf$/, "turc", "suf", { s: "mix" }, v => { const p = v.split(":"); return p[1] + " (" + (TRS_N[p[0]] || p[0]) + ")"; }],
    [/^la$/, "latin", "voc", { dir: "mix", cat: "" }, v => v],
    [/^gral$/, "grec", "alpha", { dir: "mix" }, v => v],
    [/^gr$/, "grec", "voc", { dir: "mix", cat: "" }, v => v],
    [/^grart$/, "grec", "art", { g: "" }, v => { const p = v.split(":"), s = p[1] || ""; return "article " + p[0] + " " + (s.startsWith("pl") ? "pluriel" : "singulier") + " (" + (["nominatif", "accusatif", "génitif", "datif"][+s.slice(2)] || "") + ")"; }],
    [/^decl$/, "latin", "decl", { d: "", mots: "aussi" }, v => v.split(":")[0] + " (déclinaison)"],
    [/^frconj$/, "francais", "conj", { t: "auto", v: "" }, v => { const [vb, t] = v.split(":"); return vb + " (" + (TN[t] || t) + ")"; }],
    [/^homo$/, "francais", "homo", {}, v => v.replace("___", "…")],
    [/^frpl$/, "francais", "plur", {}, v => v],
    [/^dict$/, "francais", "dictee", {}, v => "dictée : " + v],
    [/^mt$/, "maths", "tables", { t: "0" }, v => v.replace("x", " × ")],
    [/^hd$/, "histoire", "dates", { c: "5" }, v => { const x = HD.find(y => String(y.y) === v); return x ? yr(x.y) + " : " + x.e : v; }],
    [/^hp$/, "histoire", "pers", {}, v => v],
    [/^cap$/, "geographie", "cap", { co: "", k: "mix" }, v => "capitale : " + v],
    [/^fl$/, "geographie", "drap", { co: "" }, v => "drapeau : " + v],
    [/^fv$/, "geographie", "fleuves", {}, v => "fleuve : " + v],
    [/^sci$/, null, "defs", { k: "mix" }, v => v],
    [/^cit$/, "philosophie", "cit", {}, v => "« " + (v.length > 60 ? v.slice(0, 57) + "…" : v) + " »"],
    [/^phq$/, "philosophie", "notions", { no: "" }, v => v.length > 70 ? v.slice(0, 67) + "…" : v]
  ];
  const LANG_MID = { es: "espagnol", it: "italien", pt: "portugais", de: "allemand" };
  function srsInfo(id) {
    const i = id.indexOf(":"), p = id.slice(0, i), v = id.slice(i + 1);
    for (const r of SRS_RULES) if (r[0].test(p)) {
      let mid = r[1];
      if (!mid) mid = p === "sci" ? ((SV_FIND(v) || {}).m === "pc" ? "pc" : "svt") : LANG_MID[p.slice(0, 2)];
      let label = v; try { label = r[4](v, p.slice(0, 2)); } catch (e) {}
      return { mid: mid, mode: r[2], f: r[3], label: label };
    }
    return null;
  }
  const SV_FIND = t => SV.find(x => x.t === t);
  // Étoiles de l'ancien moteur (clé jeux-primaire-progression) rattachées aux nouvelles matières
  function legacyStars() {
    const out = {}, d = lsGet("jeux-primaire-progression", {});
    Object.keys(d).forEach(k => {
      const p = k.split("|"), lv = PROGRAMME.niveaux.find(n => n.ancien === p[0]), L = LEVELS[p[0]]; if (!lv || !L) return;
      const sj = L.subjects.find(s => s.k === p[1]); if (!sj) return;
      const name = p[2] === "v2" ? p[3] : (sj.chapters[+p[2]] || {}).name; if (!name) return;
      const mid = mapOld(lv.id, sj.k, name); if (!mid) return;
      const o = out[mid] || (out[mid] = { n: 0, stars: 0 }); o.n++; o.stars += Math.min(3, +d[k] || 0);
    });
    return out;
  }
  function stats() {
    const best = bestLoad(), per = {};
    const get = mid => per[mid] || (per[mid] = { tests: 0, pct: 0, ex: 0, stars: 0, seen: 0, ok: 0 });
    let perfect = 0, testsDone = 0;
    Object.keys(best).forEach(k => {
      const [mid, niv, ...rest] = k.split("|"), titre = rest.join("|"), m = MAT(mid); if (!m) return;
      const ch = (m.chapitres[niv] || []).find(c => c.titre === titre); if (!ch || !hasTest(ch)) return;
      const g = get(mid), p = best[k] / ch.questions.length; g.tests++; g.pct += p; testsDone++; if (p >= 1) perfect++;
    });
    Object.entries(legacyStars()).forEach(([mid, o]) => { const g = get(mid); g.ex += o.n; g.stars += o.stars; });
    const learned = {}, toReview = [];
    Object.keys(srs).forEach(id => {
      const s = srs[id], info = srsInfo(id); if (!info) return;
      const g = get(info.mid); g.seen++; if (s.b >= 2) { g.ok++; const lp = id.slice(0, id.indexOf(":")); learned[lp] = (learned[lp] || 0) + 1; }
      if (s.b === 0 && s.n > 0) toReview.push(Object.assign({ id: id, t: s.t || 0 }, info));
    });
    toReview.sort((a, b) => b.t - a.t);
    return { per: per, perfect: perfect, testsDone: testsDone, learned: learned, toReview: toReview };
  }
  function streaks() {
    const set = new Set(lsGet(JOURS, [])), day = 864e5;
    const prot = typeof jokProtSet === "function" ? jokProtSet() : new Set();
    const has = d => set.has(d) || prot.has(d);
    let cur = 0, t = Date.now(); if (!has(ymd(t))) t -= day;
    while (has(ymd(t))) { cur++; t -= day; }
    const sorted = [...new Set([...set, ...prot])].sort(); let best = 0, run = 0, prev = null;
    sorted.forEach(d => { const x = new Date(d + "T12:00:00").getTime(); run = prev !== null && Math.round((x - prev) / day) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; });
    return { cur: cur, best: best, set: set };
  }
  function badges(S, K) {
    const C = compteursTotal(), L = S.learned, langs = ["en", "es", "it", "pt", "de", "la"].filter(p => (L[p] || 0) >= 5).length;
    const subjects = Object.keys(S.per).length, tests = Math.max(C.tests || 0, S.testsDone);
    return [
      ["🎯", "Premier test", "Terminer un test de chapitre", tests, 1],
      ["🏅", "10 tests", "Terminer 10 tests de chapitre", tests, 10],
      ["💯", "Sans faute", "Réussir un test sans aucune erreur", Math.max(C.sansFaute || 0, S.perfect), 1],
      ["🔤", "10 mots d'anglais", "Apprendre 10 mots d'anglais", L.en || 0, 10],
      ["📚", "100 mots d'anglais", "Apprendre 100 mots d'anglais", L.en || 0, 100],
      ["🔁", "20 verbes irréguliers", "Maîtriser 20 verbes irréguliers", L.irr || 0, 20],
      ["🧮", "As des tables", "Maîtriser 60 produits des tables", L.mt || 0, 60],
      ["🔥", "3 jours de suite", "Venir apprendre 3 jours d'affilée", K.best, 3],
      ["🌟", "7 jours de suite", "Venir apprendre 7 jours d'affilée", K.best, 7],
      ["🧭", "Explorateur", "Travailler dans 5 matières", subjects, 5],
      ["🌍", "Polyglotte", "Apprendre 5 mots dans 3 langues", langs, 3],
      ["🔠", "Jeu des lettres", "Jouer au Jeu des lettres", C.lettres || 0, 1]
    ].concat(cartesBadges()).map(b => ({ e: b[0], nom: b[1], desc: b[2], val: b[3], goal: b[4], ok: b[3] >= b[4] }));
  }
  // Points d'expérience (XP) : CALCULÉS à partir de la progression déjà enregistrée (compteurs, notions, jours,
  // cartes, examens) — rien n'est stocké en plus, l'historique compte dès le départ. Ne touche ni aux badges ni aux séries.
  function xpTotal() {
    const C = compteursTotal(), S = stats();
    const tests = Math.max(C.tests || 0, S.testsDone || 0), parfaits = Math.max(C.sansFaute || 0, S.perfect || 0);
    const notions = Object.values(S.learned || {}).reduce((a, b) => a + b, 0);
    const cartes = C.cartesParties || 0, series = C.series || 0;
    const jours = (lsGet(JOURS, []) || []).length, examens = (lsGet(EXAMENS, []) || []).length;
    return Math.round(tests * 20 + parfaits * 15 + notions * 5 + cartes * 10 + series * 8 + jours * 12 + examens * 25);
  }
  function niveauXP(xp) {
    let lvl = 1, seuil = 100, acc = 0;
    while (xp >= acc + seuil) { acc += seuil; lvl++; seuil += 50; }   // niveau n → n+1 : 100, 150, 200, … XP
    return { lvl: lvl, dansNiveau: xp - acc, pourNiveau: seuil, total: xp };
  }
  function xpBarHTML(compact) {
    const n = niveauXP(xpTotal()), pct = Math.max(2, Math.round(n.dansNiveau / n.pourNiveau * 100));
    return '<div class="xp-card' + (compact ? " compact" : "") + '"><div class="xp-top"><b>⭐ Niveau ' + n.lvl + '</b><small>' + n.total + ' XP</small></div>' +
      '<div class="xp-bar"><i style="width:' + pct + '%"></i></div>' +
      '<small class="xp-sub">' + n.dansNiveau + ' / ' + n.pourNiveau + ' XP avant le niveau ' + (n.lvl + 1) + '</small></div>';
  }
  // ===== Objectif de la semaine (Lot B7 + Priorité 3) : un but simple réglable, suivi sur l'accueil.
  // Donnée persistante OBJ = { type:"seances"|"minutes", cible } (ancien format { cible } = séances).
  //   - séances : nombre de jours de révision par semaine (calculé depuis JOURS).
  //   - minutes : temps actif par semaine (depuis TEMPS, mesuré ci-dessous).
  // TROPH = liste des semaines où l'objectif a été atteint (récompense : un trophée par semaine).
  const OBJ = "jeux-objectif-hebdo", TROPH = "jeux-obj-trophees", TEMPS = "jeux-temps";
  let objEditing = false, objEditType = null;
  function lundiDe(t) { const d = new Date(t); const j = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - j); return d.getTime(); }
  function seancesSemaine() { const deb = lundiDe(Date.now()); return (lsGet(JOURS, []) || []).filter(s => new Date(s + "T12:00:00").getTime() >= deb).length; }
  // Temps actif : +15 s par tranche de 15 s tant que l'appli est visible et qu'une action a eu lieu il y a < 90 s.
  let objDerniereAction = Date.now();
  ["pointerdown", "keydown", "touchstart"].forEach(ev => { try { window.addEventListener(ev, () => { objDerniereAction = Date.now(); }, { passive: true }); } catch (e) {} });
  // Windows (Tauri) : le menu clic droit par défaut de la WebView propose « Actualiser », qui recharge
  // l'appli et interrompt un jeu/une dictée en cours. On le désactive — sauf sur les champs de saisie,
  // où copier/coller reste utile.
  if (window.__TAURI__) {
    try { window.addEventListener("contextmenu", e => {
      const t = e.target;
      if (t && t.closest && t.closest('input, textarea, [contenteditable=""], [contenteditable=true], [contenteditable=plaintext-only]')) return;
      e.preventDefault();
    }); } catch (e) {}
  }
  function objTick() {
    try {
      if (document.hidden || Date.now() - objDerniereAction > 90000) return;
      const t = lsGet(TEMPS, {}) || {}, d = ymd(Date.now());
      t[d] = (t[d] || 0) + 15;
      const ks = Object.keys(t).sort(); if (ks.length > 140) ks.slice(0, ks.length - 140).forEach(k => delete t[k]);
      lsSet(TEMPS, t);
    } catch (e) {}
  }
  try { setInterval(objTick, 15000); } catch (e) {}
  function minutesSemaine() { const deb = lundiDe(Date.now()), t = lsGet(TEMPS, {}) || {}; let s = 0; for (const d in t) if (new Date(d + "T12:00:00").getTime() >= deb) s += t[d]; return Math.round(s / 60); }
  function objType(o) { return o && o.type === "minutes" ? "minutes" : "seances"; }
  const OBJ_CHOIX = { seances: [3, 4, 5, 7], minutes: [30, 60, 120, 180] };
  function objFait(o) { return objType(o) === "minutes" ? minutesSemaine() : seancesSemaine(); }
  function objUnite(o, n) { return objType(o) === "minutes" ? "min" : ("séance" + (n > 1 ? "s" : "")); }
  function objTrophees() { return (lsGet(TROPH, []) || []).length; }
  function objMarquerTrophee() { const l = lsGet(TROPH, []) || [], w = ymd(lundiDe(Date.now())); if (l.indexOf(w) < 0) { l.push(w); lsSet(TROPH, l.slice(-520)); return true; } return false; }
  function objHebdoHTML(editing) {
    const o = lsGet(OBJ, null), hasGoal = !!(o && o.cible);
    if (editing || !hasGoal) {
      const ty = objEditType || objType(o);
      return '<section class="home-sec" aria-label="Objectif de la semaine"><div class="qcard obj-card obj-set">' +
        '<div class="obj-h"><b>🎯 ' + (hasGoal ? "Modifier mon objectif" : "Fixe-toi un objectif") + '</b><small>Choisis ton but pour la semaine.</small></div>' +
        '<div class="obj-type" role="group" aria-label="Type d\'objectif">' +
          '<button type="button" class="obj-tog' + (ty === "seances" ? " on" : "") + '" data-objtype="seances">📅 Jours de révision</button>' +
          '<button type="button" class="obj-tog' + (ty === "minutes" ? " on" : "") + '" data-objtype="minutes">⏱️ Minutes</button></div>' +
        '<div class="obj-chips" role="group" aria-label="Valeur de l\'objectif">' + OBJ_CHOIX[ty].map(n => '<button type="button" class="obj-chip' + (hasGoal && o.cible === n && objType(o) === ty ? " on" : "") + '" data-obj="' + n + '">' + n + (ty === "minutes" ? " min" : "") + '</button>').join("") + '</div>' +
        (hasGoal ? '<button type="button" class="linkish obj-remove" data-obj="0">Retirer l\'objectif</button>' : '') + '</div></section>';
    }
    const cible = o.cible, fait = objFait(o), pct = Math.min(100, Math.round(fait / cible * 100)), atteint = fait >= cible, reste = Math.max(0, cible - fait);
    const nouveau = atteint ? objMarquerTrophee() : false, nbTr = objTrophees();
    return '<section class="home-sec" aria-label="Objectif de la semaine"><div class="qcard obj-card">' +
      '<div class="obj-h"><b>🎯 Objectif de la semaine</b><button class="linkish" type="button" id="objEdit">modifier</button></div>' +
      '<div class="obj-row"><span class="obj-big">' + fait + ' / ' + cible + '</span><span class="obj-lbl">' + objUnite(o, cible) + (atteint ? "" : " cette semaine") + '</span></div>' +
      '<div class="obj-bar' + (atteint ? " done" : "") + '"><i style="width:' + Math.max(4, pct) + '%"></i></div>' +
      (atteint
        ? '<div class="obj-reward' + (nouveau ? " pop" : "") + '"><span class="obj-tro" aria-hidden="true">🏆</span><b>Objectif atteint !</b>' + (nbTr ? '<span class="obj-trc">' + nbTr + ' semaine' + (nbTr > 1 ? "s" : "") + ' 🏅</span>' : '') + '</div>'
        : '<small class="obj-msg">Encore ' + reste + ' ' + objUnite(o, reste) + ' pour atteindre ton but.</small>') +
      '</div></section>';
  }
  // Clic sur le type, une pastille de valeur, « modifier » ou « retirer » — appelé depuis l'accueil.
  function objWire(hb, rerender) {
    hb.querySelectorAll("[data-objtype]").forEach(b => b.onclick = () => { objEditType = b.dataset.objtype; rerender(); });
    hb.querySelectorAll("[data-obj]").forEach(b => b.onclick = () => {
      const v = +b.dataset.obj;
      if (v) { const ty = objEditType || objType(lsGet(OBJ, null)); lsSet(OBJ, { type: ty, cible: v }); }
      else try { localStorage.removeItem(OBJ); } catch (e) {}
      objEditing = false; objEditType = null; rerender();
    });
    const e = hb.querySelector("#objEdit"); if (e) e.onclick = () => { objEditing = true; objEditType = null; rerender(); };
  }

  function viewProgres() {
    st = null; T = null; nav = { view: "progres" }; show("cp"); enter("progres", viewProgres);
    cpTitle.textContent = "Mes progrès"; cpSub.textContent = "Scores, séries, badges et révisions";
    const S = stats(), K = streaks(), B = badges(S, K), C = compteursTotal(), N = Object.values(lsGet(NOTIONS, {})).sort((a, b) => b.t - a.t);
    const words = ["en", "es", "it", "pt", "de", "la"].reduce((a, p) => a + (S.learned[p] || 0), 0);
    const days = Array.from({ length: 7 }, (_, i) => { const t = Date.now() - (6 - i) * 864e5; return { on: K.set.has(ymd(t)), l: ["D", "L", "M", "M", "J", "V", "S"][new Date(t).getDay()] }; });
    const rows = Object.entries(S.per).map(([mid, g]) => {
      const m = MAT(mid); if (!m) return null;
      const pct = g.tests ? g.pct / g.tests : g.ex ? g.stars / (3 * g.ex) : g.seen ? g.ok / g.seen : 0;
      const parts = [];
      if (g.tests) parts.push(g.tests + " test" + (g.tests > 1 ? "s" : "") + " · moyenne " + Math.round(g.pct / g.tests * 100) + " %");
      if (g.ex) parts.push(g.ex + " exercice" + (g.ex > 1 ? "s" : "") + " · " + g.stars + " ★");
      if (g.seen) parts.push(g.ok + " / " + g.seen + " éléments maîtrisés");
      return { m: m, pct: pct, txt: parts.join(" · "), w: g.tests * 10 + g.ex * 3 + g.seen };
    }).filter(Boolean).sort((a, b) => b.w - a.w);
    const review = S.toReview.slice(0, 12), canReview = S.toReview.length || N.length;
    cpBody.innerHTML =
      xpBarHTML() +
      (typeof viewRecompenses === "function" ? '<button class="home-search" id="goRecomp" type="button"><span class="hs-ico" aria-hidden="true">🎁</span><span>Récompenses : avatars et couleurs à débloquer</span></button>' : "") +
      '<div class="kpis"><div class="kpi"><b>' + K.cur + '</b><span>jour' + (K.cur > 1 ? "s" : "") + ' de suite</span></div><div class="kpi"><b>' + Math.max(C.tests || 0, S.testsDone) + '</b><span>tests terminés</span></div><div class="kpi"><b>' + words + '</b><span>mots appris</span></div></div>' +
      '<button class="btn" id="reviseNow" type="button"' + (canReview ? "" : " disabled") + '>Réviser maintenant</button>' + (canReview ? "" : '<p class="muted center">Rien à réviser pour l\'instant : fais un test ou un entraînement.</p>') +
      '<button class="home-search" id="goStats" type="button"><span class="hs-ico" aria-hidden="true">📊</span><span>Statistiques détaillées : points forts, courbe, à revoir</span></button>' +
      '<section class="home-sec"><h2 class="eyebrow">Ma série</h2><div class="qcard streak"><div class="flame" aria-hidden="true">🔥</div><div><b>' + K.cur + ' jour' + (K.cur > 1 ? "s" : "") + ' d\'affilée</b><small>Record : ' + K.best + ' jour' + (K.best > 1 ? "s" : "") + '</small></div>' +
      '<div class="week" aria-label="Les 7 derniers jours">' + days.map(d => '<span class="day' + (d.on ? " on" : "") + '"><i></i>' + d.l + '</span>').join("") + '</div>' + (typeof jokHTML === "function" ? jokHTML() : "") + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Par matière</h2>' + (rows.length ? '<div class="qcard prog-list">' + rows.map(r => '<button class="prog-row" type="button" data-m="' + r.m.id + '" style="--c:' + r.m.couleur + '">' + iconHTML(r.m, "pr-ico") +
        '<span class="pr-main"><span class="pr-top"><b>' + r.m.nom + '</b><span>' + Math.round(r.pct * 100) + ' %</span></span><span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(r.pct * 100) + '"><i style="width:' + Math.round(r.pct * 100) + '%"></i></span><small>' + r.txt + '</small></span></button>').join("") + '</div>'
        : '<p class="lvl-empty">Tes meilleurs scores apparaîtront ici après ton premier test ou entraînement.</p>') + '</section>' +
      '<section class="home-sec"><h2 class="eyebrow">Cartes</h2>' + cartesProgresHTML() + '</section>' +
      '<section class="home-sec"><h2 class="eyebrow">Badges · ' + B.filter(b => b.ok).length + ' / ' + B.length + '</h2><div class="badges">' + B.map(b => '<div class="bdg' + (b.ok ? " ok" : "") + '" title="' + b.desc + '"><span class="be" aria-hidden="true">' + b.e + '</span><b>' + b.nom + '</b><small>' + (b.ok ? "Obtenu" : Math.min(b.val, b.goal) + " / " + b.goal) + '</small></div>').join("") + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">À revoir</h2>' + (review.length || N.length ? '<div class="qcard review">' +
        N.slice(0, 8).map((x, i) => '<button class="rv-row" type="button" data-nt="' + i + '"><span class="rv-tag">Notion</span><span><b>' + esc(x.notion) + '</b><small>' + esc(x.titre) + ' · ' + (MAT(x.mid) || {}).nom + '</small></span><span class="chev" aria-hidden="true">›</span></button>').join("") +
        review.map(x => '<div class="rv-row"><span class="rv-tag">' + (MAT(x.mid) || {}).nom + '</span><span><b>' + esc(x.label) + '</b></span></div>').join("") + '</div>'
        : '<p class="lvl-empty">Aucune erreur à revoir pour l\'instant. 👏</p>') + '</section>';
    cpBody.querySelectorAll("[data-m]").forEach(b => b.onclick = () => openMatiere(MAT(b.dataset.m), maClasse()));
    cpBody.querySelectorAll("[data-nt]").forEach(b => b.onclick = () => { const x = N[+b.dataset.nt], m = MAT(x.mid), i = (m.chapitres[x.niv] || []).findIndex(c => c.titre === x.titre); if (i >= 0) viewFiche(m, x.niv, i); });
    cpBody.querySelectorAll("[data-carte]").forEach(b => b.onclick = () => viewCarte(b.dataset.carte));
    $("reviseNow").onclick = () => reviseNow(S, N);
    if ($("goStats")) $("goStats").onclick = () => viewStats();
    if ($("goRecomp") && typeof viewRecompenses === "function") $("goRecomp").onclick = () => viewRecompenses();
  }
  // « Réviser maintenant » : une série sur les éléments ratés de l'exercice qui en compte le plus
  function reviseNow(S, N) {
    const groups = {};
    S.toReview.forEach(x => { const k = x.mid + "|" + x.mode; (groups[k] || (groups[k] = { mid: x.mid, mode: x.mode, f: x.f, ids: new Set() })).ids.add(x.id); });
    const g = Object.values(groups).sort((a, b) => b.ids.size - a.ids.size)[0];
    if (g && TRAIN[g.mid]) {
      const md = TRAIN[g.mid].modes.find(x => x.id === g.mode); if (!md) return;
      const f = {}; (md.filtres || []).forEach(F => { f[F.id] = typeof F.defaut === "function" ? F.defaut() : F.defaut !== undefined ? F.defaut : F.options[0][0]; });
      return startTrain(g.mid, g.mode, null, { ids: g.ids, f: Object.assign(f, g.f) });
    }
    if (N.length) { const x = N[0], m = MAT(x.mid), i = (m.chapitres[x.niv] || []).findIndex(c => c.titre === x.titre); if (i >= 0) viewFiche(m, x.niv, i); }
  }

  // ----- Réglages -----
  const ZOOMS_R = [1, 1.15, 1.3];
  function isDark() { const r = regl(); return r.theme === "dark" || (r.theme === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches); }
  function applyReglages() {
    const r = regl(), root = document.documentElement;
    root.style.setProperty("--zoom", ZOOMS_R[r.zoom] || 1);
    if (r.theme === "auto") root.removeAttribute("data-theme"); else root.setAttribute("data-theme", r.theme);
    root.classList.toggle("police-dys", r.police === "dys");     // police pour la dyslexie (OpenDyslexic, embarquée)
    root.classList.toggle("lecture-facile", !!r.lecture);        // thème « lecture facile » (plus d'espace, contrastes doux)
    root.classList.toggle("cvd", !!r.daltonien);                 // palette daltonien (couleurs Okabe-Ito pour les retours et graphiques)
    root.classList.toggle("anim-reduites", !!r.animReduites);    // moins de mouvements/effets (en plus de prefers-reduced-motion)
    VOICE_SPEED = r.vitesse || 1; VOICE_PITCH = r.hauteur || 1; VOICE_VOL = r.volume || 1; VOICE_PREF = r.voix || {}; loadVoices();
    setSound(r.son !== false);
    if (typeof musRefresh === "function") musRefresh();   // volume/activation de la musique de concentration (LOT 9)
    if (typeof appliquerAmbiance === "function") appliquerAmbiance();   // ambiance de couleur débloquée (LOT 7)
    if (typeof appliquerAccent === "function") appliquerAccent();   // thème de couleur débloqué (Priorité 5)
    if (typeof appliquerCadre === "function") appliquerCadre();   // cadre d'avatar (événements, LOT 1)
    updateBars();
  }
  // Couleur de la barre d'état (navigateur et Android) assortie au thème
  function updateBars() {
    // Couleurs réelles lues sur le thème/ambiance en cours (pour que les barres suivent les ambiances du LOT 7).
    let bg = isDark() ? "#0f1220" : "#f6f7fb", nav = isDark() ? "#181c2e" : "#ffffff";
    try { const cs = getComputedStyle(document.documentElement); const b = cs.getPropertyValue("--bg").trim(), s = cs.getPropertyValue("--surface").trim(); if (b) bg = b; if (s) nav = s; } catch (e) {}
    // Teinte des icônes : claire si le fond est foncé (ambiance Espace/Néar ou mode sombre).
    const foncee = isDark() || /espace|neon/.test(document.documentElement.getAttribute("data-ambiance") || "");
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute("content", bg));
    if (window.AndroidApp && AndroidApp.setBars) { try { AndroidApp.setBars(bg, !foncee, nav, !foncee); } catch (e) {} }
  }
  if (window.matchMedia) { const mq = matchMedia("(prefers-color-scheme: dark)"); const f = () => { if (regl().theme === "auto") updateBars(); }; if (mq.addEventListener) mq.addEventListener("change", f); else if (mq.addListener) mq.addListener(f); }
  const setRegl = patch => { lsSet(REGL, Object.assign(regl(), patch)); applyReglages(); };
  const chipsRow = (name, opts, val) => '<div class="chips wrap" role="group" aria-label="' + name + '">' + opts.map(o => '<button type="button" class="fchip" data-set="' + name + '" data-v="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + '</button>').join("") + '</div>';
  let confirmBox = null;
  const confirmOpen = () => { if (confirmBox && !confirmBox.hidden) { confirmBox.hidden = true; return true; } return false; };
  // ----- Voix : choix par langue, exemple à écouter, aide pour installer une voix plus naturelle -----
  const VOIX_LANGS = [["fr", "Français", "Bonjour ! Je lis les questions, les fiches et les mots. Au XVIIe siècle, Louis XIV régnait sur la France."],
    ["en", "Anglais", "Hello! I read English words and sentences slowly and clearly."], ["es", "Espagnol", "¡Hola! Leo las palabras y las frases en español."],
    ["de", "Allemand", "Hallo! Ich lese die Wörter und Sätze auf Deutsch vor."], ["it", "Italien", "Ciao! Leggo le parole e le frasi in italiano."],
    ["pt", "Portugais", "Olá! Eu leio as palavras e as frases em português."], ["tr", "Turc", "Merhaba! Türkçe kelimeleri ve cümleleri okuyorum."]];
  const PAYS_VOIX = { FR: "France", CA: "Canada", BE: "Belgique", CH: "Suisse", GB: "Royaume-Uni", US: "États-Unis", AU: "Australie", IN: "Inde", IE: "Irlande", ZA: "Afrique du Sud", NZ: "Nouvelle-Zélande",
    ES: "Espagne", MX: "Mexique", AR: "Argentine", CO: "Colombie", DE: "Allemagne", AT: "Autriche", IT: "Italie", PT: "Portugal", BR: "Brésil", TR: "Turquie" };
  function nomVoix(v, i) {
    const reg = (vLang(v).split("-")[1] || "").toUpperCase(), pays = PAYS_VOIX[reg] || reg;
    const base = v.android ? "Voix " + (i + 1) + (pays ? " (" + pays + ")" : "") : v.name.replace(/\s*-\s*[^-]*\(.*\)$/, "") + (pays && v.name.indexOf(pays) < 0 ? " (" + pays + ")" : "");
    return base + (voiceNatural(v) ? " · ★ naturelle" : " · standard") + (v.localService === false ? " · Internet" : "");
  }
  function renderVoix() {
    const box = $("voixListe"), pref = regl().voix || {};
    const rows = VOIX_LANGS.map(L => {
      const vs = voicesOf(L[0]); if (!vs.length) return "";
      return '<div class="set-row col voix-row"><label for="vx-' + L[0] + '">Voix : ' + L[1] + '</label><div class="voix-ctl"><select class="search" id="vx-' + L[0] + '" data-vl="' + L[0] + '">' +
        '<option value="">Automatique : ' + esc(nomVoix(vs[0], 0)) + '</option>' + vs.map((v, i) => '<option value="' + esc(v.name) + '"' + (pref[L[0]] === v.name ? " selected" : "") + '>' + esc(nomVoix(v, i)) + '</option>').join("") +
        '</select><button class="btn alt" type="button" data-ex="' + L[0] + '">🔊 Écouter un exemple</button></div></div>';
    }).join("");
    const fr = voicesOf("fr")[0];
    box.innerHTML = (rows || '<p class="muted">Aucune voix trouvée pour l\'instant. Si la liste reste vide, la voix par défaut de l\'appareil sera utilisée.</p>') +
      (fr && !voiceNatural(fr) ? '<p class="voix-alerte">Les voix françaises installées sont de qualité standard. Ouvre « Améliorer la voix » ci-dessous pour installer une voix plus naturelle.</p>' : "");
    box.querySelectorAll("[data-vl]").forEach(sel => sel.onchange = () => { const r = regl(), vx = Object.assign({}, r.voix); if (sel.value) vx[sel.dataset.vl] = sel.value; else delete vx[sel.dataset.vl]; setRegl({ voix: vx }); });
    box.querySelectorAll("[data-ex]").forEach(b => b.onclick = () => { const L = VOIX_LANGS.find(x => x[0] === b.dataset.ex); say([[L[2], REGION[L[0]]]], true); });
  }
  function aideVoixHTML() {
    const ua = navigator.userAgent || "", win = /Windows/.test(ua), apple = /iPhone|iPad|Macintosh/.test(ua);
    const andr = '<p><b>Sur Android</b> (les noms des menus changent selon la marque du téléphone) :</p><ol>' +
      '<li>Installe ou mets à jour l\'appli de synthèse vocale de Google (« Speech Services by Google ») depuis le Play Store.</li>' +
      '<li>Ouvre les Paramètres du téléphone et tape « synthèse vocale » dans la recherche. Le réglage se trouve souvent dans Accessibilité > Sortie de synthèse vocale, ou dans Système > Langues et saisie.</li>' +
      '<li>Choisis le moteur de Google comme moteur préféré.</li>' +
      '<li>Touche la roue dentée à côté du moteur, puis « Installer les données vocales » (ou « Langue ») > Français, et télécharge une voix. Fais de même pour l\'anglais si besoin.</li>' +
      '<li>Reviens ici : la nouvelle voix apparaît dans la liste (relance l\'appli si besoin).</li></ol>';
    const wind = '<p><b>Sur Windows</b> :</p><ol><li>Le plus simple : ouvre l\'appli dans Microsoft Edge, qui propose des voix « Natural » très naturelles (connexion Internet nécessaire).</li>' +
      '<li>Pour des voix hors ligne : Paramètres > Heure et langue > Voix (ou Langue et région > Français > Options), puis ajoute les voix françaises.</li></ol>';
    const appl = '<p><b>Sur iPhone, iPad ou Mac</b> : Réglages > Accessibilité > Contenu énoncé > Voix > Français, puis télécharge une voix « améliorée » ou « premium ».</p>';
    const chrome = '<p><b>Dans Chrome</b> sur ordinateur, la voix « Google français » est plus naturelle que la voix de base (connexion Internet nécessaire).</p>';
    const tout = IS_ANDROID ? andr : win ? wind + chrome : apple ? appl : andr + wind + appl + chrome;
    return '<div class="voix-aide">' + tout + '</div>';
  }
  // Aide affichée une seule fois, à la première lecture, si l'appareil n'a que des voix de faible qualité
  const AIDE_VOIX = "jeux-aide-voix-vue";
  function aideVoixUneFois() {
    try { if (localStorage.getItem(AIDE_VOIX)) return; } catch (e) { return; }
    const fr = voicesOf("fr")[0];
    if (!voiceList().length || (fr && voiceNatural(fr))) return;
    try { localStorage.setItem(AIDE_VOIX, "1"); } catch (e) {}
    const d = document.createElement("div");
    d.className = "voix-pop"; d.setAttribute("role", "dialog"); d.setAttribute("aria-labelledby", "vpT");
    d.innerHTML = '<div class="voix-pop-c"><b id="vpT">🔊 Une voix plus naturelle est possible</b><p>Ton appareil n\'a ' + (fr ? "que des voix françaises de qualité standard" : "pas de voix française installée") + '. Tu peux en installer une meilleure, gratuitement :</p>' + aideVoixHTML() +
      '<p class="muted">Tu retrouveras cette aide dans Réglages > Son.</p><button class="btn" type="button" id="vpOk">Compris</button></div>';
    document.body.appendChild(d);
    $("vpOk").onclick = () => d.remove(); $("vpOk").focus({ preventScroll: true });
  }
  if (TTS) onFirstSay = aideVoixUneFois;
  // =====================================================================
  //  SAUVEGARDE — Exporter / Importer ma progression (étape finale, point 19)
  //  Fichier JSON versionné (et QR code si les données tiennent). Jamais Pronote ni le coffre École.
  //  L'import FUSIONNE (ne remplace pas) : jours = réunion ; scores/records = maximum ;
  //  révisions = la plus récente de chaque ; compteurs = par appareil puis additionnés ;
  //  profil et réglages = la version la plus récente.
  // =====================================================================
  const SAUV_AT = "jeux-sauvegarde-at", SAUV_DEV = "jeux-appareil-id", SAUV_AUTRES = "jeux-compteurs-autres", SAUV_PRIM = "jeux-primaire-progression";
  // Clés à bannir de toute sauvegarde/synchro : rien de Pronote/École ne quitte l'appareil.
  const SANS_PRONOTE = /ecole|école|pronote|coffre|identifiant/i;
  const SAUV_RECENT = [PROFIL, REGL, MYCLASS, LAST, OBJ, "jeux-rappel-revision", "jeux-parent-code"];   // « version la plus récente »
  const SAUV_MAX = [BEST, TR_REC, SAUV_PRIM, "jeux-ecoute", "jeux-temps", "jeux-prononciation"]; // « maximum » (scores dictées/oral/prononciation ; temps actif par jour)
  function appareilUID() { let d = lsGet(SAUV_DEV, ""); if (!d) { d = "a" + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, "0")).join(""); lsSet(SAUV_DEV, d); } return d; }
  // fusion « maximum » en profondeur (nombres : max ; objets : récursif)
  function fusionMax(a, b) {
    if (typeof a === "number" || typeof b === "number") return Math.max(+a || 0, +b || 0);
    const o = Object.assign({}, a || {});
    for (const k in (b || {})) o[k] = (k in o) ? fusionMax(o[k], b[k]) : b[k];
    return o;
  }
  // objets {id:{t,…}} : garder l'entrée la plus récente (t) par id
  function fusionRecent(a, b) {
    const o = Object.assign({}, a || {});
    for (const k in (b || {})) { if (!(k in o) || (b[k] && o[k] && (b[k].t || 0) > (o[k].t || 0))) o[k] = b[k]; }
    return o;
  }
  // compteurs cumulés : les miens + ceux reçus des autres appareils (sans double comptage)
  function compteursTotal() {
    const base = lsGet(COMPT, {}), autres = lsGet(SAUV_AUTRES, {}), tot = Object.assign({}, base);
    for (const d in autres) for (const k in autres[d]) tot[k] = (tot[k] || 0) + autres[d][k];
    return tot;
  }
  function donneesSauvegarde() {
    const data = {};
    [PROFIL, MYCLASS, REGL, JOURS, COMPT, BEST, TR_PROG, TR_REC, SAUV_PRIM, NOTIONS, MESREV, CSCORES, LAST, SEANCE, EXAMENS, HISTO, FLASH, OBJ, "jeux-rappel-revision", "jeux-ecoute", "jeux-temps", "jeux-obj-trophees", "jeux-parent-code", "jeux-prononciation", "jeux-collection", "jeux-defi", "jeux-jokers", "jeux-inventaire", "jeux-avent", "jeux-ligue", "jeux-cadeaux", "jeux-saisons"].forEach(k => { const v = localStorage.getItem(k); if (v !== null) try { data[k] = JSON.parse(v); } catch (e) {} });
    // SÉCURITÉ : aucune donnée Pronote/École (emploi du temps, devoirs, notes, identifiants, coffre)
    // ne doit JAMAIS sortir de l'appareil. Elle n'est de toute façon pas dans la liste blanche ci-dessus
    // (elle vit dans le coffre chiffré de l'appareil), mais on retire par précaution toute clé qui y ressemblerait.
    Object.keys(data).forEach(k => { if (SANS_PRONOTE.test(k)) delete data[k]; });
    return { app: "application-educative", type: "progression", version: 2, at: Date.now(), dev: appareilUID(), autres: lsGet(SAUV_AUTRES, {}), data: data };
  }
  function importerSauvegarde(f) {
    if (!f || f.type !== "progression" || !f.data) return { ok: false, msg: "Ce fichier n'est pas une sauvegarde de l'Application éducative." };
    const d = f.data, at = f.at || 0, localAt = lsGet(SAUV_AT, 0), plusRecent = at >= localAt;
    // SÉCURITÉ : on ignore toute clé Pronote/École éventuellement présente dans un fichier importé.
    Object.keys(d).forEach(k => { if (SANS_PRONOTE.test(k)) delete d[k]; });
    // réunion des jours actifs
    if (d[JOURS]) lsSet(JOURS, [...new Set((lsGet(JOURS, []) || []).concat(d[JOURS]))].sort());
    // trophées d'objectif : réunion des semaines atteintes (idempotent)
    if (d[TROPH]) lsSet(TROPH, [...new Set((lsGet(TROPH, []) || []).concat(d[TROPH]))].sort());
    // séance du jour : la date la plus récente (une date AAAA-MM-JJ se compare par ordre lexicographique)
    if (d[SEANCE]) { const loc = lsGet(SEANCE, ""); lsSet(SEANCE, [loc, d[SEANCE]].filter(Boolean).sort().pop() || ""); }
    // examens blancs : réunion des deux listes, dédoublonnées par date, de la plus récente à la plus ancienne
    if (Array.isArray(d[EXAMENS])) { const m = {}; (lsGet(EXAMENS, []) || []).concat(d[EXAMENS]).forEach(x => { if (x && x.date) m[x.date] = x; }); lsSet(EXAMENS, Object.values(m).sort((a, b) => b.date - a.date).slice(0, 50)); }
    // maximum (scores, records, progression primaire)
    SAUV_MAX.forEach(k => { if (d[k] !== undefined) lsSet(k, fusionMax(lsGet(k, {}), d[k])); });
    // progression d'entraînement et notions : la plus récente par identifiant
    [TR_PROG, NOTIONS].forEach(k => { if (d[k] !== undefined) lsSet(k, fusionRecent(lsGet(k, {}), d[k])); });
    // révisions : la version la plus récente de chaque élément (par clé)
    if (d[MESREV]) { const m = {}; (lsGet(MESREV, []) || []).concat(d[MESREV]).forEach(x => { if (!m[x.cle] || (x.date || 0) > (m[x.cle].date || 0)) m[x.cle] = x; }); lsSet(MESREV, Object.values(m).sort((a, b) => b.date - a.date).slice(0, 30)); }
    // jeu Cartes : records au mieux, territoires vus réunis, parties/parfaits au maximum
    if (d[CSCORES]) {
      const a = lsGet(CSCORES, {}), b = d[CSCORES], r = { b: Object.assign({}, a.b || {}), ok: {}, parties: Math.max(a.parties || 0, b.parties || 0), parfait: Math.max(a.parfait || 0, b.parfait || 0), v: 2 };
      for (const k in (b.b || {})) { const x = a.b && a.b[k], y = b.b[k]; r.b[k] = !x ? y : !y ? x : (y.p > x.p || (y.p === x.p && y.t < x.t)) ? y : x; }
      const fams = new Set(Object.keys(a.ok || {}).concat(Object.keys(b.ok || {}))); fams.forEach(fam => r.ok[fam] = [...new Set((a.ok && a.ok[fam] || []).concat(b.ok && b.ok[fam] || []))]);
      lsSet(CSCORES, r);
    }
    // historique des scores : par jour, on garde l'entrée la plus fournie (n le plus grand) —
    // idempotent à la ré-importation et robuste entre appareils (pas de double comptage).
    if (d[HISTO]) {
      const h = lsGet(HISTO, {});
      for (const jour in d[HISTO]) { const a = h[jour], b = d[HISTO][jour]; if (b && (!a || (b.n || 0) > (a.n || 0))) h[jour] = b; }
      const ks = Object.keys(h).sort(); if (ks.length > 400) ks.slice(0, ks.length - 400).forEach(k => delete h[k]);
      lsSet(HISTO, h);
    }
    // flashcards : réunion par identifiant, on garde la version la plus récemment modifiée (idempotent)
    if (Array.isArray(d[FLASH])) {
      const m = {}; (lsGet(FLASH, []) || []).concat(d[FLASH]).forEach(c => { if (c && c.id && (!m[c.id] || (c.maj || 0) > (m[c.id].maj || 0))) m[c.id] = c; });
      lsSet(FLASH, Object.values(m).sort((a, b) => (b.maj || 0) - (a.maj || 0)).slice(0, 2000));
    }
    // inventaire d'événement : objets cosmétiques RÉUNIS (débloqué = pour toujours),
    // étoiles de fête au MAXIMUM (idempotent à la ré-importation).
    if (d["jeux-inventaire"]) {
      const a = lsGet("jeux-inventaire", {}) || {}, b = d["jeux-inventaire"] || {};
      lsSet("jeux-inventaire", { etoiles: Math.max(+a.etoiles || 0, +b.etoiles || 0), objets: Object.assign({}, a.objets || {}, b.objets || {}), _mig: (a._mig || b._mig) ? 1 : 0 });
    }
    // calendrier de l'Avent : cases ouvertes RÉUNIES par année (idempotent).
    if (d["jeux-avent"]) {
      const a = lsGet("jeux-avent", {}) || {}, b = d["jeux-avent"] || {}, out = Object.assign({}, a);
      for (const an in b) out[an] = Object.assign({}, a[an] || {}, b[an] || {});
      lsSet("jeux-avent", out);
    }
    // cartes à collectionner : RÉUNION des cartes possédées (débloqué = pour toujours, idempotent).
    if (d["jeux-collection"]) lsSet("jeux-collection", Object.assign({}, lsGet("jeux-collection", {}) || {}, d["jeux-collection"] || {}));
    // jokers : réserve au MAXIMUM, journées protégées RÉUNIES, mérités au maximum (idempotent).
    if (d["jeux-jokers"]) {
      const a = lsGet("jeux-jokers", {}) || {}, b = d["jeux-jokers"] || {};
      lsSet("jeux-jokers", { n: Math.max(+a.n || 0, +b.n || 0), prot: [...new Set((a.prot || []).concat(b.prot || []))].slice(-60), gained: Math.max(+a.gained || 0, +b.gained || 0) });
    }
    // défi du jour : on garde l'état du jour le plus récent, mais la SÉRIE au maximum (idempotent).
    if (d["jeux-defi"]) {
      const a = lsGet("jeux-defi", {}) || {}, b = d["jeux-defi"] || {}, recent = (b.date || "") > (a.date || "") ? b : a;
      lsSet("jeux-defi", Object.assign({}, recent, { serie: Math.max(+a.serie || 0, +b.serie || 0) }));
    }
    // ligue : on garde l'état de la semaine la plus récente, division au MAXIMUM (idempotent).
    if (d["jeux-ligue"]) {
      const a = lsGet("jeux-ligue", {}) || {}, b = d["jeux-ligue"] || {}, recent = (+b.sem || 0) > (+a.sem || 0) ? b : a;
      lsSet("jeux-ligue", Object.assign({}, recent, { div: Math.max(+a.div || 0, +b.div || 0) }));
    }
    // coffres : réserves et total ouverts au MAXIMUM (idempotent à la ré-importation).
    if (d["jeux-cadeaux"]) {
      const a = lsGet("jeux-cadeaux", {}) || {}, b = d["jeux-cadeaux"] || {};
      lsSet("jeux-cadeaux", { bronze: Math.max(+a.bronze || 0, +b.bronze || 0), argent: Math.max(+a.argent || 0, +b.argent || 0), or: Math.max(+a.or || 0, +b.or || 0), ouverts: Math.max(+a.ouverts || 0, +b.ouverts || 0) });
    }
    // événements saisonniers : par événement, jours cumulés au MAXIMUM, dernière date la plus récente.
    if (d["jeux-saisons"]) {
      const a = lsGet("jeux-saisons", {}) || {}, b = d["jeux-saisons"] || {}, out = Object.assign({}, a);
      for (const id in b) { const x = a[id] || {}, y = b[id] || {}; out[id] = { jours: Math.max(+x.jours || 0, +y.jours || 0), dernier: [x.dernier || "", y.dernier || ""].sort().pop() || "" }; }
      lsSet("jeux-saisons", out);
    }
    // compteurs : rangés par appareil, puis additionnés (idempotent à la ré-importation)
    const autres = lsGet(SAUV_AUTRES, {}), moi = appareilUID();
    if (f.dev && f.dev !== moi && d[COMPT]) autres[f.dev] = fusionMax(autres[f.dev] || {}, d[COMPT]);
    for (const dv in (f.autres || {})) if (dv !== moi) autres[dv] = fusionMax(autres[dv] || {}, f.autres[dv]);
    lsSet(SAUV_AUTRES, autres);
    // profil, classe, réglages, dernière activité : la version la plus récente
    if (plusRecent) SAUV_RECENT.forEach(k => { if (d[k] !== undefined) lsSet(k, d[k]); });
    lsSet(SAUV_AT, Math.max(localAt, at));
    return { ok: true };
  }
  // Générateur de QR code (qrcode-generator, Kazuhiko Arase, licence MIT), chargé seulement ici
  let QRLIB = null;
  function chargerQR() { if (QRLIB) return QRLIB; QRLIB = new Promise((ok, ko) => { const sc = document.createElement("script"); sc.src = "qr/qrcode.min.js"; sc.onload = () => ok(window.qrcode); sc.onerror = () => { QRLIB = null; ko(); }; document.head.appendChild(sc); }); return QRLIB; }
  function utf8Bytes(s) { const u = unescape(encodeURIComponent(String(s))), a = []; for (let i = 0; i < u.length; i++) a.push(u.charCodeAt(i)); return a; }
  function dessinerQR(id, texte) {
    chargerQR().then(qr => { try { qr.stringToBytes = utf8Bytes; const q = qr(0, "M"); q.addData(texte); q.make(); const el = $(id); if (el) el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
      catch (e) { const el = $(id); if (el) el.innerHTML = '<p class="muted">Données trop grandes pour un QR code : utilise le fichier.</p>'; } },
      () => { const el = $(id); if (el) el.innerHTML = ""; });
  }
  function viewSauvegarde() {
    const txt = JSON.stringify(donneesSauvegarde()), court = txt.length <= 1400;
    cpBody.innerHTML = '<div class="qcard set-card"><h2 class="eyebrow">Ma progression</h2>' +
      '<p class="muted">Garde ou transfère ta progression (scores, badges, séries, révisions) sous forme de fichier. Pronote et tes identifiants ne sont jamais inclus. À l\'import, les données sont <b>fusionnées</b> avec celles de cet appareil (rien n\'est écrasé).</p>' +
      '<div class="sc-btns"><button class="btn" id="svExp" type="button">⬇️ Exporter (fichier)</button>' +
      '<label class="btn alt sc-file">⬆️ Importer un fichier<input id="svImp" type="file" accept=".json,application/json" hidden></label>' +
      (window.AndroidQr ? '<button class="btn alt" id="svScan" type="button">📷 Importer par QR code</button>' : "") + '</div>' +
      '<div id="svQr">' + (court ? '<p class="muted">QR code (pour transférer vers un autre appareil sans fichier) :</p><div id="svQrImg" class="sv-qr"></div>' : '<p class="muted">Trop de données pour un QR code : utilise le fichier.</p>') + '</div>' +
      '<div id="svEtat" aria-live="polite"></div></div>';
    $("svExp").onclick = () => {
      const blob = new Blob([txt], { type: "application/json" }), u = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = u; a.download = "progression-" + ymd(Date.now()) + ".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
      $("svEtat").innerHTML = '<p class="muted">✓ Fichier exporté dans tes téléchargements.</p>';
    };
    $("svImp").onchange = e => { const fi = e.target.files && e.target.files[0]; e.target.value = ""; if (!fi) return;
      const r = new FileReader(); r.onload = () => appliquerImport(r.result); r.onerror = () => $("svEtat").innerHTML = '<p class="rv-vide">Lecture du fichier impossible.</p>'; r.readAsText(fi); };
    if (window.AndroidQr) $("svScan").onclick = () => { const id = "sv" + Date.now(); window.__qrRetour = (rid, t, err) => { if (rid !== id) return; if (err || !t) { $("svEtat").innerHTML = err === "annulé" ? "" : '<p class="rv-vide">Le QR code n\'a pas pu être lu.</p>'; return; } appliquerImport(t); }; window.AndroidQr.scanner(id); };
    if (court) dessinerQR("svQrImg", txt);
  }
  function appliquerImport(texte) {
    let f = null; try { f = JSON.parse(texte); } catch (e) {}
    if (!f) { $("svEtat").innerHTML = '<p class="rv-vide">Fichier illisible ou incomplet.</p>'; return; }
    if (!confirm("Importer cette sauvegarde ? Elle sera fusionnée avec ta progression actuelle (rien n'est effacé).")) return;
    const r = importerSauvegarde(f);
    $("svEtat").innerHTML = r.ok ? '<p class="muted">✓ Progression importée et fusionnée.</p>' : '<p class="rv-vide">' + r.msg + '</p>';
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__SAUV = { donnees: donneesSauvegarde, importer: importerSauvegarde, total: compteursTotal, bump: bump };
  if (location.hash === "#test") window.__VOIX = { say: say, stop: stopSay, dispo: function () { return VOIXN.dispo(); } };
  /*TEST-DEV-FIN*/
  // ===== Espace parent (Priorité 4) : écran en LECTURE SEULE, protégé par un code à 4 chiffres.
  //  Ne modifie aucune progression. Donnée persistante : jeux-parent-code (ajoutée à l'Export/Import
  //  et au Réinitialiser). Le code est un simple verrou enfant (pas un secret de sécurité).
  const PARENT = "jeux-parent-code";
  let parentBuf = "";
  const parentDefini = () => !!lsGet(PARENT, "");
  function dateCourte(t) { try { return new Date(t).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }); } catch (e) { return ""; } }
  function fmtMin(m) { return m >= 60 ? Math.floor(m / 60) + " h " + (m % 60 < 10 ? "0" : "") + (m % 60) + " min" : m + " min"; }
  function viewParent() {
    st = null; T = null; nav = { view: "parent" }; show("cp"); enter("parent", viewParent);
    parentBuf = "";
    const creer = !parentDefini();
    cpTitle.textContent = "Espace parent"; cpSub.textContent = creer ? "Choisis un code à 4 chiffres" : "Entre le code à 4 chiffres";
    cpBody.innerHTML = '<div class="qcard par-lock"><p class="par-intro">' +
      (creer ? "Crée un code à 4 chiffres. Il protège l'espace parent (progression en lecture seule). Note-le bien : il n'est pas récupérable."
             : "Cet espace montre la progression de l'élève, en lecture seule. Il ne modifie rien.") + '</p>' +
      '<div class="par-dots" id="parDots" aria-hidden="true">' + [0, 1, 2, 3].map(() => "<span></span>").join("") + '</div>' +
      '<div class="par-err" id="parErr" role="alert" aria-live="assertive"></div>' +
      '<div class="par-pad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, "", 0, "⌫"].map(k => k === "" ? "<span></span>" : '<button type="button" class="par-key' + (k === "⌫" ? " par-del" : "") + '" data-k="' + k + '">' + k + '</button>').join("") + '</div></div>';
    const maj = () => { const d = $("parDots"); if (d) [].forEach.call(d.children, (s, i) => s.classList.toggle("on", i < parentBuf.length)); };
    const valider = () => {
      if (creer) { lsSet(PARENT, parentBuf); viewParentDash(); return; }
      if (parentBuf === String(lsGet(PARENT, ""))) viewParentDash();
      else { const e = $("parErr"); if (e) e.textContent = "Code incorrect. Réessaie."; parentBuf = ""; maj(); }
    };
    cpBody.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === "⌫") parentBuf = parentBuf.slice(0, -1);
      else if (parentBuf.length < 4) parentBuf += k;
      maj();
      if (parentBuf.length === 4) setTimeout(valider, 140);
    });
    window.scrollTo(0, 0);
  }
  function parLigne(r) {
    return '<div class="par-row" style="--c:' + r.m.couleur + '">' + iconHTML(r.m, "pr-ico") +
      '<span class="par-main"><b>' + esc(r.m.nom) + '</b><span class="pbar"><i style="width:' + Math.round(r.pct * 100) + '%"></i></span></span>' +
      '<span class="par-pct">' + Math.round(r.pct * 100) + ' %</span></div>';
  }
  function viewParentDash() {
    nav = { view: "parent-dash" }; show("cp"); enter("parent-dash", viewParentDash);
    cpTitle.textContent = "Espace parent"; cpSub.textContent = "Progression de l'élève · lecture seule";
    const S = stats(), K = streaks(), N = Object.values(lsGet(NOTIONS, {}) || {}), EX = lsGet(EXAMENS, []) || [];
    const temps = lsGet(TEMPS, {}) || {}; let totSec = 0; for (const d in temps) totSec += temps[d];
    const totMin = Math.round(totSec / 60), semMin = minutesSemaine();
    const rows = Object.entries(S.per).map(([mid, g]) => {
      const m = MAT(mid); if (!m) return null;
      const pct = g.tests ? g.pct / g.tests : g.ex ? g.stars / (3 * g.ex) : g.seen ? g.ok / g.seen : 0;
      const act = (g.tests || 0) * 10 + (g.ex || 0) * 3 + (g.seen || 0);
      return act ? { m: m, pct: pct, act: act } : null;
    }).filter(Boolean).sort((a, b) => b.pct - a.pct);
    const forts = rows.filter(r => r.pct >= 0.7).slice(0, 4);
    const faibles = rows.filter(r => r.pct < 0.6).sort((a, b) => a.pct - b.pct).slice(0, 4);
    const prenom = (profil().prenom || "").trim(), cl = maClasse();
    cpBody.innerHTML =
      '<p class="par-hello">' + (prenom ? esc(prenom) : "L'élève") + (cl ? ' · classe de <b>' + NIV(cl).nom + '</b>' : '') + '</p>' +
      '<div class="kpis"><div class="kpi"><b>' + fmtMin(semMin) + '</b><span>cette semaine</span></div>' +
      '<div class="kpi"><b>' + K.cur + '</b><span>jour' + (K.cur > 1 ? "s" : "") + ' de suite</span></div>' +
      '<div class="kpi"><b>' + Math.max(S.testsDone || 0, 0) + '</b><span>tests faits</span></div></div>' +
      '<p class="par-note muted">Temps total passé : <b>' + fmtMin(totMin) + '</b> — mesuré sur l\'appareil, uniquement pendant l\'usage.</p>' +
      '<section class="home-sec"><h2 class="eyebrow">Points forts</h2>' + (forts.length ? '<div class="qcard par-list">' + forts.map(parLigne).join("") + '</div>' : '<p class="lvl-empty">Encore trop peu d\'activité pour le dire.</p>') + '</section>' +
      '<section class="home-sec"><h2 class="eyebrow">À renforcer</h2>' + (faibles.length || N.length ? '<div class="qcard par-list">' + faibles.map(parLigne).join("") +
        (N.length ? '<div class="par-rev">📌 ' + N.length + ' notion' + (N.length > 1 ? "s" : "") + ' à revoir</div>' : "") + '</div>' : '<p class="lvl-empty">Rien de particulier à signaler. 👏</p>') + '</section>' +
      '<section class="home-sec"><h2 class="eyebrow">Derniers examens blancs</h2>' + (EX.length ? '<div class="qcard par-list">' +
        EX.slice(0, 5).map(e => '<div class="par-test"><span class="par-note2">' + e.note + '<small>/20</small></span><span class="par-tmeta"><b>' +
          (e.mids && e.mids.length === 1 ? esc((MAT(e.mids[0]) || {}).nom || "Examen") : "Plusieurs matières") + '</b><small>' + dateCourte(e.date) + ' · ' + e.n + ' questions</small></span></div>').join("") + '</div>'
        : '<p class="lvl-empty">Aucun examen blanc pour l\'instant.</p>') + '</section>' +
      '<div class="par-actions"><button class="btn alt" id="parChg" type="button">Changer le code</button><button class="btn" id="parQuit" type="button">Quitter</button></div>';
    $("parQuit").onclick = () => viewReglages();
    $("parChg").onclick = () => { try { localStorage.removeItem(PARENT); } catch (e) {} viewParent(); };
    window.scrollTo(0, 0);
  }

  function viewReglages() {
    st = null; T = null; nav = { view: "reglages" }; show("cp"); enter("reglages", viewReglages);
    const r = regl(), p = profil(), cl = maClasse();
    cpTitle.textContent = "Réglages"; cpSub.textContent = "Profil, affichage, son, données";
    cpBody.innerHTML =
      '<section class="set-sec"><h2 class="eyebrow">Profil</h2><div class="qcard set-card"><label class="set-row col"><span>Prénom <small>(facultatif)</small></span><input class="search" id="setName" type="text" maxlength="30" autocomplete="off" value="' + esc(p.prenom || "") + '" placeholder="Ton prénom"></label>' +
      '<div class="set-row col"><span>Ma classe</span>' + chipsRow("classe", [["", "Aucune"]].concat(PROGRAMME.niveaux.map(n => [n.id, n.nom])), cl) + '</div></div></section>' +
      '<section class="set-sec"><h2 class="eyebrow">Affichage</h2><div class="qcard set-card"><div class="set-row col"><span>Taille du texte</span>' + chipsRow("zoom", [[0, "Normale"], [1, "Grande"], [2, "Très grande"]], r.zoom) + '</div>' +
      '<div class="set-row col"><span>Thème</span>' + chipsRow("theme", [["auto", "Automatique"], ["light", "Clair"], ["dark", "Sombre"]], r.theme) + '</div>' +
      '<div class="set-row col"><span>Police</span>' + chipsRow("police", [["defaut", "Standard"], ["dys", "Pour la dyslexie"]], r.police) + '</div>' +
      '<div class="set-row col"><span>Lecture facile<small class="set-aide">Plus d\'espace, contrastes doux</small></span>' + chipsRow("lecture", [["0", "Non"], ["1", "Oui"]], r.lecture ? "1" : "0") + '</div>' +
      '<div class="set-row col"><span>Couleurs adaptées (daltonien)<small class="set-aide">Vert/rouge remplacés par des couleurs distinguables par tous (retours, barres, graphiques)</small></span>' + chipsRow("daltonien", [["0", "Non"], ["1", "Oui"]], r.daltonien ? "1" : "0") + '</div></div></section>' +
      '<section class="set-sec"><h2 class="eyebrow">Encouragements</h2><div class="qcard set-card"><div class="set-row col"><span>Mascotte<small class="set-aide">Un petit personnage qui t\'encourage (accueil et bilans)</small></span>' + chipsRow("mascotte", [["1", "Oui"], ["0", "Non"]], r.mascotte === false ? "0" : "1") + '</div>' +
      '<div class="set-row col"><span>Effets de victoire<small class="set-aide">Confettis et étoiles sur un sans-faute, un record ou un niveau gagné</small></span>' + chipsRow("effets", [["1", "Oui"], ["0", "Non"]], r.effets === false ? "0" : "1") + '</div>' +
      '<div class="set-row col"><span>Animations réduites<small class="set-aide">Moins de mouvements et d\'effets, pour le confort</small></span>' + chipsRow("animReduites", [["0", "Non"], ["1", "Oui"]], r.animReduites ? "1" : "0") + '</div>' +
      '<div class="set-row col"><span>Joker de série<small class="set-aide">Sauve ta série si tu oublies un jour (1 gagné tous les 7 jours, 2 max)</small></span>' + chipsRow("jokers", [["1", "Oui"], ["0", "Non"]], r.jokers === false ? "0" : "1") + '</div>' +
      '<div class="set-row col"><span>Afficher mon titre<small class="set-aide">Un titre débloqué (As des maths, Explorateur…) affiché sur l\'accueil</small></span>' + chipsRow("titres", [["1", "Oui"], ["0", "Non"]], r.titres === false ? "0" : "1") + '</div>' +
      '<div class="set-row col"><span>Carte de résultat à partager<small class="set-aide">Après un bon score, créer une image à partager ou enregistrer</small></span>' + chipsRow("partage", [["1", "Oui"], ["0", "Non"]], r.partage === false ? "0" : "1") + '</div></div></section>' +
      '<section class="set-sec"><h2 class="eyebrow">Son</h2><div class="qcard set-card"><div class="set-row col"><span>Sons des jeux<small class="set-aide">Petits sons de bonne réponse, de victoire et de niveau gagné</small></span>' + chipsRow("sfx", [["1", "Activés"], ["0", "Coupés"]], r.sfx === false ? "0" : "1") + '</div>' +
      '<div class="set-row col"><span>Musique de concentration<small class="set-aide">Une nappe douce pendant les phases de travail du minuteur de révision</small></span>' + chipsRow("musique", [["1", "Oui"], ["0", "Non"]], r.musique === true ? "1" : "0") + '</div>' +
      '<div class="set-row col"><span>Volume de la musique</span>' + chipsRow("musiqueVol", [[0.3, "Doux"], [0.6, "Moyen"], [1, "Fort"]], r.musiqueVol || 0.6) + '</div>' +
      '<div class="set-row col"><span>Lecture à voix haute</span>' + chipsRow("son", [["1", "Activée"], ["0", "Coupée"]], r.son !== false ? "1" : "0") + '</div>' +
      '<div class="set-row col"><span>Vitesse de la voix</span>' + chipsRow("vitesse", [[0.8, "Lente"], [1, "Normale"], [1.2, "Rapide"]], r.vitesse) + '</div>' +
      '<div class="set-row col"><span>Hauteur de la voix</span>' + chipsRow("hauteur", [[0.9, "Plus grave"], [1, "Normale"], [1.1, "Plus aiguë"]], r.hauteur) + '</div>' +
      '<div class="set-row col"><span>Volume de la voix<small class="set-aide">La voix est amplifiée sans saturer. Règle aussi le volume multimédia du téléphone.</small></span>' + chipsRow("volume", [[0.7, "Doux"], [1, "Normal"], [1.5, "Fort"]], r.volume) + '</div>' +
      '<div class="set-row"><button class="btn alt" id="voixTest" type="button">🔊 Tester la voix</button><span class="muted" id="voixTestEtat" aria-live="polite"></span></div>' +
      (typeof prononcMateriel === "function" && prononcMateriel() ? '<div class="set-row col"><span>Prononciation (micro)<small class="set-aide">L\'exercice « Prononciation » où tu dis le mot. La reconnaissance se fait sur l\'appareil quand c\'est possible.</small></span>' + chipsRow("micro", [["1", "Activée"], ["0", "Désactivée"]], r.micro !== false ? "1" : "0") + '</div>' : "") +
      (TTS ? '<div id="voixListe" class="voix-liste"></div><details class="voix-det"><summary>Améliorer la voix</summary>' + aideVoixHTML() + '</details>' : '<p class="muted">La synthèse vocale du téléphone n\'est pas disponible ; la voix intégrée à l\'appli est utilisée si elle est présente.</p>') + '</div></section>' +
      '<section class="set-sec"><h2 class="eyebrow">Données</h2><div class="qcard set-card"><div class="set-note">Tout reste sur cet appareil : aucune publicité, jamais ton nom ni Pronote.<details class="info-i"><summary aria-label="En savoir plus">ⓘ</summary><span>Pour retrouver ta progression sur un autre appareil, deux options plus bas : un <b>compte</b> (synchro chiffrée automatique) ou la <b>Sauvegarde</b> (Exporter / Importer). Même avec un compte, seule ta progression de révision est envoyée, chiffrée sur l\'appareil, et jamais Pronote.</span></details></div><button class="btn danger" id="resetBtn2" type="button">Réinitialiser la progression</button>' +
      '<div class="confirm" id="confirmBox" hidden role="alertdialog" aria-labelledby="cfT"><b id="cfT">Effacer toute la progression ?</b><p>Scores, étoiles, séries, badges et éléments à revoir seront supprimés définitivement. Ton prénom, ta classe et tes réglages sont conservés.</p>' +
      '<div class="cf-btns"><button class="btn alt" id="cfNo" type="button">Annuler</button><button class="btn danger" id="cfYes" type="button">Effacer</button></div></div><p class="muted" id="resetDone" hidden>✓ Progression réinitialisée.</p></div></section>' +
      (typeof reglagesRappelRev === "function" ? reglagesRappelRev() : "") +
      (typeof reglagesEcole === "function" ? reglagesEcole() : "") +
      (typeof syncSection === "function" ? syncSection() : "") +
      (typeof viewAmis === "function" ? '<section class="set-sec"><h2 class="eyebrow">Défis entre amis</h2><button class="qcard sc-lien" id="setAmis" type="button"><b>🏆 Défis & classement entre amis</b><small>Facultatif · pseudo + score seulement · désactivé par défaut</small></button></section>' : "") +
      '<section class="set-sec"><h2 class="eyebrow">Espace parent</h2><button class="qcard sc-lien" id="setParent" type="button"><b>👪 Espace parent</b><small>Progression en lecture seule · protégé par un code à 4 chiffres</small></button></section>' +
      '<section class="set-sec"><h2 class="eyebrow">Sauvegarde</h2><button class="qcard sc-lien" id="setSauv" type="button"><b>💾 Exporter / Importer ma progression</b><small>Fichier ou QR code · fusion, rien n\'est écrasé</small></button></section>' +
      '<section class="set-sec"><h2 class="eyebrow">À propos</h2><button class="qcard sc-lien" id="setApropos" type="button"><b>ⓘ À propos &amp; mentions légales</b><small>Application éducative · Version ' + APP_VERSION + '</small></button></section>';
    $("setName").oninput = () => lsSet(PROFIL, Object.assign(profil(), { prenom: $("setName").value.trim() }));
    if (typeof brancherReglagesRappelRev === "function") brancherReglagesRappelRev();
    if (typeof brancherReglagesEcole === "function") brancherReglagesEcole();
    if (typeof brancherSync === "function") brancherSync();
    if ($("setSauv")) $("setSauv").onclick = () => { show("cp"); enter("sauvegarde", viewSauvegarde); cpTitle.textContent = "Ma progression"; cpSub.textContent = "Exporter ou importer"; viewSauvegarde(); };
    if ($("setParent")) $("setParent").onclick = () => viewParent();
    if ($("setApropos")) $("setApropos").onclick = () => viewApropos();
    if ($("setAmis") && typeof viewAmis === "function") $("setAmis").onclick = () => viewAmis();
    cpBody.querySelectorAll("[data-set]").forEach(b => b.onclick = () => {
      const k = b.dataset.set, v = b.dataset.v;
      cpBody.querySelectorAll('[data-set="' + k + '"]').forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      if (k === "classe") { lsSet(MYCLASS, v); cat.niv = null; }
      else if (k === "zoom") setRegl({ zoom: +v });
      else if (k === "theme") setRegl({ theme: v });
      else if (k === "police") setRegl({ police: v });
      else if (k === "lecture") setRegl({ lecture: v === "1" });
      else if (k === "daltonien") setRegl({ daltonien: v === "1" });
      else if (k === "mascotte") setRegl({ mascotte: v === "1" });
      else if (k === "animReduites") setRegl({ animReduites: v === "1" });
      else if (k === "jokers") setRegl({ jokers: v === "1" });
      else if (k === "titres") setRegl({ titres: v === "1" });
      else if (k === "partage") setRegl({ partage: v === "1" });
      else if (k === "effets") setRegl({ effets: v === "1" });
      else if (k === "sfx") { setRegl({ sfx: v === "1" }); if (v === "1" && typeof sfxJouer === "function") sfxJouer("bonne"); }
      else if (k === "son") setRegl({ son: v === "1" });
      else if (k === "vitesse") setRegl({ vitesse: +v });
      else if (k === "hauteur") setRegl({ hauteur: +v });
      else if (k === "volume") setRegl({ volume: +v });
      else if (k === "musique") { setRegl({ musique: v === "1" }); if (typeof musConcentration === "function" && typeof pomoEnTravail === "function") musConcentration(pomoEnTravail()); }
      else if (k === "musiqueVol") { setRegl({ musiqueVol: +v }); if (typeof musConcentration === "function" && typeof pomoEnTravail === "function" && pomoEnTravail()) musConcentration(true); }
      else if (k === "micro") setRegl({ micro: v === "1" });
    });
    if ($("voixTest")) {
      let enCours = false;
      const bt = $("voixTest"), et = $("voixTestEtat");
      const reset = () => { enCours = false; bt.textContent = "🔊 Tester la voix"; if (et) et.textContent = ""; };
      bt.onclick = () => {
        if (enCours) { stopSay(); reset(); return; }
        enCours = true; bt.textContent = "⏹ Arrêter"; if (et) et.textContent = "Lecture…";
        say([["Bonjour ! Je suis la voix de lecture de l'application.", "fr-FR"], ["I said: hello, how are you?", "en-US"]], true, reset);
      };
    }
    if ($("voixListe")) { renderVoix(); try { speechSynthesis.onvoiceschanged = () => { loadVoices(); if ($("voixListe")) renderVoix(); }; } catch (e) {} }
    confirmBox = $("confirmBox");
    $("resetBtn2").onclick = () => { confirmBox.hidden = false; $("cfNo").focus(); };
    $("cfNo").onclick = () => { confirmBox.hidden = true; };
    $("cfYes").onclick = () => {
      [BEST, "jeux-primaire-progression", TR_PROG, TR_REC, LAST, JOURS, COMPT, NOTIONS, CSCORES, SEANCE, EXAMENS, HISTO, FLASH, OBJ, "jeux-rappel-revision", "jeux-ecoute", "jeux-temps", "jeux-obj-trophees", "jeux-parent-code", "jeux-ecole-rappels-manuels", "jeux-prononciation", "jeux-collection", "jeux-defi", "jeux-jokers", "jeux-inventaire", "jeux-avent", "jeux-ligue", "jeux-cadeaux", "jeux-saisons"].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
      try { lsSet(PROFIL, Object.assign(profil(), { titre: "" })); } catch (e) {}   // le titre dépend de la progression, remise à zéro
      srs = {}; confirmBox.hidden = true; $("resetDone").hidden = false;
      if (typeof planifierRappels === "function") try { planifierRappels(); } catch (e) {}   // le rappel de révision ayant été retiré, on annule ses notifications
    };
  }

  // ----- Sous-page « À propos / Mentions légales » : tout le pavé technique et juridique, hors des Réglages principaux -----
  function viewApropos() {
    st = null; T = null; nav = { view: "apropos" }; show("cp"); enter("apropos", viewApropos);
    cpTitle.textContent = "À propos"; cpSub.textContent = "Mentions légales et crédits";
    cpBody.innerHTML =
      '<section class="set-sec"><div class="qcard set-card about"><div class="about-head"><span class="logo" aria-hidden="true">' + LOGO_SVG + '</span><span><b>Application éducative</b><small>Version ' + APP_VERSION + ' · du CP à la Terminale · hors ligne</small></span></div>' +
      aproposVerif() +
      '<p><b>Programmes officiels</b> : Éducation nationale, Bulletin officiel et Éduscol (eduscol.education.gouv.fr). Les références précises sont rappelées en bas de chaque page matière : programmes du cycle 2 et 3 (2024-2025), histoire-géographie de cycle 3 et 4 (2015, modifiés en 2020), lycée (2019), philosophie de Terminale (BO spécial n° 8 du 25 juillet 2019).</p>' +
      '<p><b>Cartes</b> : jeu « Cartes » réalisé à partir des données Natural Earth (naturalearthdata.com), dans le domaine public, simplifiées pour l\'appli ; frontières selon le point de vue français proposé par Natural Earth.</p>' +
      '<p><b>Vocabulaire</b> : classement par fréquence d\'après les données wordfreq (R. Speer, corpus multi-sources).</p>' +
      '<p><b>Voix de lecture intégrée</b> : synthèse vocale hors ligne avec le moteur <b>sherpa-onnx</b> (licence Apache-2.0) et des voix <b>Piper</b> — « fr_FR-siwis-low » (français) et « en_GB-cori-medium » (anglais britannique), licences libres. La conversion du texte en sons utilise <b>espeak-ng</b>, publié sous licence <b>GNU GPL v3</b>. Le code source complet d\'espeak-ng est disponible sur github.com/espeak-ng/espeak-ng, et celui de sherpa-onnx sur github.com/k2-fsa/sherpa-onnx. Aucune de ces briques n\'envoie de données : tout fonctionne sur l\'appareil.</p></div></section>';
    window.scrollTo(0, 0);
  }

  // ----- Migration : « Questionner le monde » a été fusionné dans Sciences, Histoire et Géographie -----
  (() => { const l = lsGet(LAST, null); if (!l || l.mid !== "qlm") return;
    const id = l.kind === "legacy" && ["sciences", "histoire", "geographie"].find(x => legacyFor(MAT(x), l.niv).some(it => it.ch.name === l.name));
    if (id) lsSet(LAST, Object.assign(l, { mid: id, sub: MAT(id).nom + " · " + NIV(l.niv).nom + " · exercices" })); else { try { localStorage.removeItem(LAST); } catch (e) {} } })();

  // ----- Premier lancement : prénom, classe, son -----
  const onb = document.createElement("main");
  onb.className = "screen onb"; onb.id = "onbScreen"; onb.hidden = true;
  document.body.insertBefore(onb, tabbar);
  screens.onb = onb;
  const ob = { step: 1, prenom: "", classe: "", son: true };
  function startOnboarding() { const p = profil(); ob.step = 1; ob.prenom = p.prenom || ""; ob.classe = maClasse(); ob.son = regl().son !== false; show("onb"); CUR = null; updateChrome(); paintOnb(); }
  function onbBack() { if (ob.step > 1) { ob.step--; paintOnb(); return true; } return false; }
  function paintOnb() {
    const dots = '<div class="ob-dots" aria-label="Étape ' + ob.step + ' sur 3">' + [1, 2, 3].map(i => '<i class="' + (i === ob.step ? "on" : i < ob.step ? "done" : "") + '"></i>').join("") + '</div>';
    let body = "";
    if (ob.step === 1) body = '<div class="ob-logo" aria-hidden="true">' + LOGO_SVG + '</div><h1>Bienvenue&nbsp;!</h1><p class="ob-sub">Fiches de cours, tests, jeux et entraînements, du CP à la Terminale.</p>' +
      '<label class="ob-label" for="obName">Comment t\'appelles-tu ? <small>(facultatif)</small></label><input class="search" id="obName" type="text" maxlength="30" autocomplete="off" placeholder="Ton prénom" value="' + esc(ob.prenom) + '">' +
      '<button class="btn" id="obNext" type="button">Continuer</button><button class="link" id="obSkip" type="button">Passer</button>';
    else if (ob.step === 2) body = '<h1>' + (ob.prenom ? "Enchanté, " + esc(ob.prenom) + "&nbsp;!" : "Ta classe") + '</h1><p class="ob-sub">En quelle classe es-tu ? Tes matières seront mises en avant.</p>' +
      '<div class="ob-grid" role="group" aria-label="Classe">' + PROGRAMME.niveaux.map(n => '<button type="button" class="ob-cl" data-cl="' + n.id + '" aria-pressed="' + (ob.classe === n.id) + '">' + n.nom + '</button>').join("") + '</div>' +
      '<button class="btn" id="obNext" type="button">Continuer</button><button class="link" id="obSkip" type="button">Je choisirai plus tard</button>';
    else body = '<h1>Le son</h1><p class="ob-sub">L\'application peut lire les questions et les mots à voix haute.</p>' +
      '<div class="ob-opts" role="group" aria-label="Son"><button type="button" class="ob-opt" data-son="1" aria-pressed="' + ob.son + '"><span aria-hidden="true">🔊</span><b>Activer le son</b><small>Lecture à voix haute</small></button>' +
      '<button type="button" class="ob-opt" data-son="0" aria-pressed="' + !ob.son + '"><span aria-hidden="true">🔇</span><b>Sans son</b><small>Tu pourras l\'activer plus tard</small></button></div>' +
      '<button class="btn" id="obNext" type="button">Commencer</button>';
    onb.innerHTML = '<div class="ob-card">' + dots + body + (ob.step > 1 ? '<button class="link" id="obPrev" type="button">‹ Retour</button>' : "") + '<p class="muted center">Modifiable à tout moment dans Réglages.</p></div>';
    const name = $("obName"); if (name) { name.oninput = () => { ob.prenom = name.value.trim(); }; name.onkeydown = e => { if (e.key === "Enter") $("obNext").click(); }; }
    onb.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => { ob.classe = b.dataset.cl; onb.querySelectorAll("[data-cl]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    onb.querySelectorAll("[data-son]").forEach(b => b.onclick = () => { ob.son = b.dataset.son === "1"; onb.querySelectorAll("[data-son]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    $("obNext").onclick = () => { if (ob.step < 3) { ob.step++; paintOnb(); } else finishOnb(); };
    if ($("obSkip")) $("obSkip").onclick = () => { if (ob.step === 1) ob.prenom = ""; else ob.classe = ""; ob.step++; paintOnb(); };
    if ($("obPrev")) $("obPrev").onclick = onbBack;
    const f = onb.querySelector("input, .ob-cl[aria-pressed=true], #obNext"); if (f && ob.step > 1) f.focus({ preventScroll: true });
  }
  function finishOnb() {
    lsSet(PROFIL, Object.assign(profil(), { prenom: ob.prenom, onboarded: true, depuis: profil().depuis || Date.now() }));
    lsSet(MYCLASS, ob.classe);
    setRegl({ son: ob.son });
    onb.hidden = true; goHome();
  }

  // ----- Plans du programme : chapitres prévus mis dans l'ordre, « en préparation » tant qu'ils ne sont pas écrits -----
  PROGRAMME.matieres.forEach(m => Object.keys(m.plan).forEach(n => {
    const list = m.chapitres[n] || [], titres = m.plan[n].map(p => p.titre);
    m.chapitres[n] = m.plan[n].map(p => list.find(c => c.titre === p.titre) || { titre: p.titre, theme: p.theme, prevu: true })
      .concat(list.filter(c => !titres.includes(c.titre)));
  }));
  // ----- SUIVI : pour chaque matière et chaque classe, chapitres faits / chapitres au programme (calculé à partir des données) -----
  // prevus = null quand le plan de la classe n'est pas encore saisi.
  const SUIVI = [];
  PROGRAMME.matieres.forEach(m => m.niveaux.forEach(n => {
    const faits = (m.chapitres[n] || []).filter(hasTest).length;
    SUIVI.push({ matiere: m.nom, id: m.id, classe: NIV(n).nom, niveau: n, faits: faits, prevus: m.plan[n] ? Math.max(m.plan[n].length, faits) : null });
  }));
  // Contrôles automatiques (outil tools/audit.js) : ouvrir index.html#audit expose les données en lecture.
  // Ce bloc n'existe QUE dans la version de developpement : tools/release.js le supprime entre les deux
  // reperes ci-dessous, donc l'APK et le .exe distribues n'exposent jamais cette variable de diagnostic.
  /*AUDIT-DEV-DEBUT*/
  if (location.hash === "#audit") chargerTout().then(() => window.__AUDIT = { PROGRAMME: PROGRAMME, LEVELS: LEVELS, TRAIN: TRAIN, SUIVI: SUIVI, hasTest: hasTest, legacyFor: legacyFor,
    banques: { EN: EN, IRR: EN_IRRV, LV: LV, LAW: LAW, HD: HD, HP: HP, GP: GP, GF: GF, SV: SV, CIT: PC, DICTEE: lines(FR_DICTEE), HOM: HOM, PLUR: PLUR, FEM: FEM } });
  /*AUDIT-DEV-FIN*/

  // ----- Démarrage -----
  (function seedDays() {
    // Jours actifs déjà connus : dates des réponses enregistrées par la répétition espacée et de la dernière activité
    if (localStorage.getItem(JOURS) !== null) return;
    const j = new Set(); Object.values(srs).forEach(s => { if (s.t) j.add(ymd(s.t)); }); const l = lsGet(LAST, null); if (l && l.t) j.add(ymd(l.t));
    lsSet(JOURS, [...j].sort());
  })();
  // Migration des découpages de chapitres : un ancien chapitre scindé en plusieurs recopie son
  // meilleur score vers chaque nouveau chapitre (format de clé : "matiere|niveau|titre").
  (function migreDecoupes() {
    const FLAG = "jeux-migr-decoupe-v4";
    const SPLITS = {
      "pc|2nde|Corps purs, mélanges et solutions": ["Corps purs et espèces chimiques", "Mélanges et techniques de séparation", "Solutions aqueuses et concentration"],
      "pc|5e|Mélanges et corps purs": ["Corps purs", "Mélanges et séparations"],
      "pc|2nde|Transformations physiques, chimiques et nucléaires": ["Transformations physiques", "Transformations chimiques", "Transformations nucléaires"],
      "pc|3e|Ions, solutions et pH": ["Ions et conduction électrique", "Acidité et pH"],
      "pc|1re|Oxydoréduction et titrages": ["Oxydoréduction", "Titrages"],
      "pc|2nde|Lumière : réfraction, dispersion et lentilles": ["Réfraction et dispersion", "Lentilles et images"],
      "maths|4e|Puissances et racine carrée": ["Puissances", "Racine carrée"],
      "maths|4e|Transformations, solides et volumes": ["Transformations", "Solides et volumes"],
      "maths|3e|Fractions, puissances et diviseurs": ["Diviseurs et nombres premiers", "Puissances", "Fractions"],
      "maths|5e|Angles, triangles et parallélogrammes": ["Angles et triangles", "Parallélogrammes et quadrilatères"],
      "sciences|6e|Alimentation humaine, puberté et reproduction": ["Alimentation humaine", "Puberté et reproduction"]
    };
    try {
      if (localStorage.getItem(FLAG)) return;
      const d = bestLoad(); let chg = false;
      Object.keys(SPLITS).forEach(vieuxK => {
        const vieux = d[vieuxK]; if (typeof vieux !== "number") return;
        const prefixe = vieuxK.split("|").slice(0, 2).join("|");
        SPLITS[vieuxK].forEach(t => { const k = prefixe + "|" + t; d[k] = Math.max(d[k] || 0, vieux); chg = true; });
      });
      if (chg) localStorage.setItem(BEST, JSON.stringify(d));
      localStorage.setItem(FLAG, "1");
    } catch (e) {}
  })();
  if (typeof invMigration === "function") try { invMigration(); } catch (e) {}   // décroche les cosmétiques du niveau en gardant l'apparence actuelle (événements, LOT 1)
  applyReglages();
  if (!profil().onboarded) startOnboarding(); else renderHome();
  if (typeof syncAuto === "function") syncAuto();   // synchro automatique au démarrage (si activée)
