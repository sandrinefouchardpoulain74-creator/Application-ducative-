  // =====================================================================
  //  Nouvelle navigation : accueil par matière → page matière (chapitres par niveau)
  //  → fiche de cours → test (rappel, difficulté variée, explications) → bilan
  // =====================================================================
  const NIV = id => PROGRAMME.niveaux.find(n => n.id === id);
  const MAT = id => PROGRAMME.matieres.find(m => m.id === id);
  const erreurDonnees = () => alert("Le contenu de cette matière est introuvable. Vérifie que l'appli est complète (dossier « data »).");
  const DIFF = { 1: ["Facile", "d1"], 2: ["Moyen", "d2"], 3: ["Difficile", "d3"] };
  const TYPES = { date: "📅 Date", evenement: "📜 Événement", cause: "🔗 Cause", consequence: "➡️ Conséquence", personnage: "👤 Personnage",
    definition: "📘 Définition", vocabulaire: "🔤 Vocabulaire", lieu: "📍 Lieu", oeuvre: "🖼️ Œuvre", auteur: "✍️ Auteur", citation: "💬 Citation",
    notion: "💡 Notion", argument: "🧭 Argument", distinction: "⚖️ Distinction", calcul: "🧮 Calcul", grammaire: "✏️ Grammaire" };
  const BEST = "jeux-tests-meilleurs-scores";
  const bestLoad = () => { try { return JSON.parse(localStorage.getItem(BEST)) || {}; } catch (e) { return {}; } };
  const bestKey = (m, niv, ch) => m.id + "|" + niv + "|" + ch.titre;
  const bestSave = (k, v) => { try { const d = bestLoad(); d[k] = Math.max(d[k] || 0, v); localStorage.setItem(BEST, JSON.stringify(d)); } catch (e) {} };
  const hasTest = ch => !!(ch.fiche && ch.questions && ch.questions.length);
  const range = m => m.niveaux.length === 1 ? NIV(m.niveaux[0]).nom : NIV(m.niveaux[0]).nom + " → " + NIV(m.niveaux[m.niveaux.length - 1]).nom;
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  // ----- Pont avec les exercices interactifs existants (moteur par classe) -----
  const GEO = /repérer dans le monde|nourrir et se déplacer|métropole|développement durable|mondialisation|union européenne et le monde/i;
  const OLD = { fr: "francais", ma: "maths", en: "anglais", emc: "emc", arts: "arts", mus: "musique", eps: "eps", svt: "svt", pc: "pc", tech: "techno", es: "ens-sci", philo: "philosophie" };
  // CP-CE2 : les anciens exercices de « Questionner le monde » sont rattachés à Sciences et technologie, Histoire ou Géographie,
  // qui portent les chapitres des programmes 2026 sur les mêmes thèmes (le temps → histoire ; l'espace, les paysages → géographie).
  const QLM_GEO = /espace|paysage/i, QLM_HIST = /temps|histoire/i;
  function mapOld(niv, k, name) {
    if (niv === "6e" && (k === "svt" || k === "pc" || k === "tech")) return "sciences";
    if (k === "monde" || (niv === "cp" && (k === "sci" || k === "hg"))) return QLM_GEO.test(name) ? "geographie" : QLM_HIST.test(name) ? "histoire" : "sciences";
    if (k === "sci") return "sciences";
    if (k === "hg") return GEO.test(name) ? "geographie" : "histoire";
    return OLD[k];
  }
  function legacyFor(m, niv) {
    const L = LEVELS[NIV(niv).ancien]; if (!L) return [];
    const out = [];
    L.subjects.forEach(s => s.chapters.forEach(c => { if (mapOld(niv, s.k, c.name) === m.id) out.push({ sj: s, ch: c }); }));
    return out;
  }
  let legacyReturn = null;
  function legacyBack() { stopSay(); st = null; if (legacyReturn) legacyReturn(); else goHome(); }
  function openLegacy(m, niv, item) {
    lvlKey = NIV(niv).ancien; lvl = LEVELS[lvlKey];
    legacyReturn = () => viewMatiere(m);
    setLast({ kind: "legacy", mid: m.id, niv: niv, name: item.ch.name, label: item.ch.name, sub: m.nom + " · " + NIV(niv).nom + " · exercices" });
    show("cp"); viewLesson(Object.assign({}, item.sj, { name: m.nom }), item.ch, () => viewMatiere(m));   // le nom affiché est celui de la matière actuelle
  }

  // ----- Accueil -----
  // Logo : livre ouvert stylisé (même dessin que l'icône de l'application)
  const LOGO_SVG = '<svg viewBox="0 0 48 48" focusable="false"><path d="M24 14c-4.5-3-10.5-3.6-16-2.4v23c5.5-1.2 11.5-.6 16 2.4 4.5-3 10.5-3.6 16-2.4v-23c-5.5-1.2-11.5-.6-16 2.4z" fill="#fff"/><path d="M24 14v23" stroke="#4f46e5" stroke-width="2.4" stroke-linecap="round"/><path d="M12 18.5c3.2-.4 6.4 0 9 1.3M12 23.5c3.2-.4 6.4 0 9 1.3M27 19.8c2.6-1.3 5.8-1.7 9-1.3M27 24.8c2.6-1.3 5.8-1.7 9-1.3" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  // Icône d'une matière : emoji / drapeau, ou pastille avec le nom de la langue écrit dans la langue elle-même
  const iconHTML = (m, cls) => m.natif
    ? '<span class="' + cls + ' native" lang="' + (m.natifLang || "") + '"' + (m.rtl ? ' dir="rtl"' : "") + '>' + m.natif + '</span>'
    : '<span class="' + cls + '" aria-hidden="true">' + m.emoji + '</span>';
  const titleIcon = m => m.natif ? "" : m.emoji + " ";
  // Contenu prêt d'une matière (à un niveau donné, ou sur tous ses niveaux) : tests, exercices interactifs, entraînement
  // Avancement d'une matière (pour une classe, ou toutes ses classes) : chapitres prêts (fiche + test) sur chapitres au programme
  function readiness(m, niv) {
    const levels = niv ? (m.niveaux.includes(niv) ? [niv] : []) : m.niveaux;
    let tests = 0, ex = 0, prevus = 0, planOk = levels.length > 0;
    levels.forEach(n => {
      (m.chapitres[n] || []).forEach(c => { if (hasTest(c)) tests++; });
      ex += legacyFor(m, n).length;
      if (m.plan[n]) prevus += Math.max(m.plan[n].length, (m.chapitres[n] || []).filter(hasTest).length); else planOk = false;
    });
    const train = !!TRAIN[m.id], ready = tests + ex > 0 || train;
    const statut = !ready ? "Bientôt" : planOk && tests >= prevus ? "Complet" : "En cours";
    return { tests: tests, ex: ex, train: train, ready: ready, prevus: planOk ? prevus : null, statut: statut };
  }
  const byReady = (list, niv) => list.map(m => ({ m: m, r: readiness(m, niv) })).sort((a, b) => (b.r.ready - a.r.ready) || ((b.r.statut === "Complet") - (a.r.statut === "Complet")) || (b.r.tests - a.r.tests));
  const chapLabel = r => r.tests ? r.tests + " chapitre" + (r.tests > 1 ? "s" : "") : "";
  function homeCard(m, niv, rd) {
    const r = rd || readiness(m, niv), tags = [], cl = chapLabel(r);
    if (cl) tags.push(cl);
    if (r.train) tags.push("Entraînement");
    if (!r.tests && r.ex) tags.push("Exercices");
    return '<button class="subj-card' + (r.ready ? "" : " soon") + '" type="button" data-m="' + m.id + '" style="--c:' + m.couleur + '">' + iconHTML(m, "sc-emoji") +
      '<span class="sc-name">' + m.nom + '</span><span class="sc-range">' + range(m) + '</span>' +
      '<span class="sc-tags">' + (r.ready ? tags.map(t => '<span class="tagc">' + t + '</span>').join("") : "") + '</span></button>';
  }
  function openMatiere(m, niv) { chargerMatiere(m.id).catch(() => {}); mstate = { q: "", niv: niv && m.niveaux.includes(niv) ? niv : "" }; show("cp"); viewMatiere(m); }
  function resumeLast() {
    const a = lsGet(LAST, null); if (!a) return;
    if (a.kind === "lettres") return openJeu(JEUX.find(x => x[0] === "lettres"));
    if (a.kind === "dictee") return a.lg && a.nv ? startDictee(a.lg, a.nv) : viewDicteeMenu();
    if (a.kind === "oral") return a.lg && a.id ? startOral(a.lg, a.id) : viewOralMenu();
    if (a.kind === "carte") return CARTE(a.carte) ? viewCarte(a.carte) : viewCartes();
    if (a.mid === "qlm" && a.kind === "legacy") a.mid = ["sciences", "histoire", "geographie"].find(id => legacyFor(MAT(id), a.niv).some(x => x.ch.name === a.name)) || "sciences";   // ancienne matière fusionnée
    const m = MAT(a.mid); if (!m) return;
    if (a.kind === "train" && TRAIN[a.mid]) {
      const md = TRAIN[a.mid].modes.find(x => x.id === a.mode);
      if (!md) return viewTrain(a.mid);
      if (md.filtres) { show("cp"); viewTrainMode(a.mid, md); } else startTrain(a.mid, md.id);
      return;
    }
    if (a.kind === "fiche") { const i = (m.chapitres[a.niv] || []).findIndex(c => c.titre === a.titre); if (i >= 0) { openMatiere(m, a.niv); viewFiche(m, a.niv, i); } return; }
    if (a.kind === "legacy") { const it = legacyFor(m, a.niv).find(x => x.ch.name === a.name); if (it) { openMatiere(m, a.niv); openLegacy(m, a.niv, it); } }
  }
  const JEUX_VEDETTE = [0, 1, 2, 4];
  // ----- Accueil court : salutation, Reprendre, jeux en vedette, matières de MA classe -----
  function renderHome() {
    enter("home", goHome);
    const cl = maClasse(), h = new Date().getHours(), last = lsGet(LAST, null), prenom = (profil().prenom || "").trim();
    const hello = (h >= 18 || h < 5 ? "Bonsoir" : "Bonjour") + (prenom ? " " + esc(prenom) : "") + " !";
    const mats = cl ? byReady(PROGRAMME.matieres.filter(m => m.niveaux.includes(cl)), cl) : [];
    // Les matières « Bientôt » (aucun contenu) ne sont pas montrées sur l'accueil
    const mine = mats.filter(x => x.r.ready && x.m.section === "matieres").concat(mats.filter(x => x.m.section === "langues" && x.r.ready)).slice(0, 8);
    $("homeBody").innerHTML =
      (cl && typeof banniereHomeHTML === "function" ? banniereHomeHTML() : "") +
      '<header class="app-head"><div class="brandbar"><span class="logo" aria-hidden="true">' + LOGO_SVG + '</span><span class="brand-txt"><span class="app-name">Application éducative</span><span class="app-tag">Du CP à la Terminale</span></span></div>' +
      (cl && typeof avatarBadgeHTML === "function" ? avatarBadgeHTML() : "") +
      '<h1 class="greet">' + hello + '</h1><p class="greet-sub">' + (cl ? 'Classe de <b>' + NIV(cl).nom + '</b> · <button class="linkish" id="chgClass" type="button">changer</button>' : 'Qu\'est-ce qu\'on apprend aujourd\'hui ?') + '</p>' + (cl && typeof titBadgeHTML === "function" ? titBadgeHTML() : "") + '</header>' +
      (cl && typeof mascotteHomeHTML === "function" ? mascotteHomeHTML() : "") +
      (cl && typeof aventHomeHTML === "function" ? aventHomeHTML() : "") +
      (cl && typeof djHomeHTML === "function" ? djHomeHTML() : "") +
      (cl && typeof ligueHomeHTML === "function" ? ligueHomeHTML() : "") +
      (cl && typeof coffresHomeHTML === "function" ? coffresHomeHTML() : "") +
      (cl && typeof saisonHomeHTML === "function" ? saisonHomeHTML() : "") +
      '<button class="home-search" id="homeSearch" type="button"><span class="hs-ico" aria-hidden="true">🔎</span><span>Rechercher un chapitre, une notion…</span></button>' +
      '<button class="home-search" id="homeAide" type="button"><span class="hs-ico" aria-hidden="true">📘</span><span>Aide-mémoire : conjugaison, formules, dates…</span></button>' +
      (cl ? '<button class="home-search" id="homeQuiz" type="button"><span class="hs-ico" aria-hidden="true">⚡</span><span>Quiz rapide général : toutes tes matières, chrono…</span></button>' : "") +
      (cl && typeof viewMaCollection === "function" ? '<button class="home-search" id="homeCollec" type="button"><span class="hs-ico" aria-hidden="true">🎁</span><span>Ma collection · mascottes, thèmes, cartes…</span></button>' : "") +
      (cl && typeof xpBarHTML === "function" ? xpBarHTML(true) : "") +
      (cl && typeof objHebdoHTML === "function" ? objHebdoHTML(objEditing) : "") +
      (!cl ? '<section class="home-sec first" aria-label="Ma classe"><h2 class="eyebrow">Choisis ta classe</h2><div class="chips wrap" role="group" aria-label="Choisir ma classe">' +
        PROGRAMME.niveaux.map(n => '<button type="button" class="fchip" data-cl="' + n.id + '">' + n.nom + '</button>').join("") + '</div></section>' : "") +
      (last && (last.kind === "lettres" || MAT(last.mid)) ? '<button class="resume" id="resumeBtn" type="button"><span class="rs-ico" aria-hidden="true">▶</span><span class="rs-txt"><small>Reprendre</small><b>' + esc(last.label) + '</b><small>' + esc(last.sub || "") + '</small></span><span class="chev" aria-hidden="true">›</span></button>' : "") +
      (function () {
        if (typeof seanceDispo !== "function" || !seanceDispo()) return "";
        if (seanceFaiteAujd()) return '<div class="resume seance-ok"><span class="rs-ico" aria-hidden="true">✅</span><span class="rs-txt"><small>Séance du jour</small><b>C\'est fait, bravo !</b><small>Reviens demain pour la prochaine.</small></span></div>';
        return '<button class="resume seance" id="seanceBtn" type="button"><span class="rs-ico" aria-hidden="true">🎯</span><span class="rs-txt"><small>Ma séance du jour</small><b>Réviser 5 minutes</b><small>~10 questions : tes erreurs, tes contrôles à venir et des révisions</small></span><span class="chev" aria-hidden="true">›</span></button>';
      })() +
      (function () {
        const evs = typeof window.ecoleEvals7j === "function" ? window.ecoleEvals7j() : [];
        return evs.length ? '<section class="home-sec" aria-label="Évaluations cette semaine"><div class="sec-head"><h2 class="eyebrow">📌 Évaluations cette semaine</h2><button class="linkish" type="button" data-tab="ecole">École ›</button></div><div class="qcard">' +
          evs.map((e, i) => '<div class="ec-eval"><span><b>' + esc(e.m) + '</b><small>' + new Date(e.d).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + ' · ' + esc(e.quoi) + '</small></span>' + (e.rev === false ? '' : '<button class="btn small" type="button" data-rev7="' + i + '">Réviser</button>') + '</div>').join("") + '</div></section>' : "";
      })() +
      '<section class="home-sec" aria-label="Jeux en vedette"><div class="sec-head"><h2 class="eyebrow">Jeux en vedette</h2><button class="linkish" type="button" data-tab="jeux">Tous les jeux ›</button></div><div class="jeux-grid">' +
      JEUX_VEDETTE.map(i => jeuCard(i)).join("") + '</div></section>' +
      (cl ? '<section class="home-sec" aria-label="Mes matières"><div class="sec-head"><h2 class="eyebrow">Mes matières · ' + NIV(cl).nom + '</h2></div><div class="subj-grid">' + mine.map(x => homeCard(x.m, cl, x.r)).join("") + '</div>' +
        '<button class="btn alt" type="button" data-tab="matieres">Voir toutes les matières</button></section>'
        : '<button class="btn alt" type="button" data-tab="matieres">Voir toutes les matières</button>');
    const hb = $("homeBody");
    hb.querySelectorAll("[data-m]").forEach(b => b.onclick = () => openMatiere(MAT(b.dataset.m), cl));
    hb.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => { lsSet(MYCLASS, b.dataset.cl); renderHome(); });
    hb.querySelectorAll("[data-j]").forEach(b => b.onclick = () => openJeu(JEUX[+b.dataset.j]));
    hb.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => goTab(b.dataset.tab));
    hb.querySelectorAll("[data-rev7]").forEach(b => b.onclick = () => { if (typeof window.ecoleReviser === "function") window.ecoleReviser(+b.dataset.rev7); });
    if ($("homeAva") && typeof viewRecompenses === "function") $("homeAva").onclick = () => viewRecompenses();
    if ($("mascHome") && typeof viewRecompenses === "function") $("mascHome").onclick = () => viewRecompenses();
    if ($("homeSearch")) $("homeSearch").onclick = () => viewRecherche("");
    if ($("homeAide")) $("homeAide").onclick = () => viewAideMemoire();
    if ($("homeQuiz")) $("homeQuiz").onclick = () => viewQuizRapide();
    if ($("homeCollec") && typeof viewMaCollection === "function") $("homeCollec").onclick = () => viewMaCollection();
    if ($("homeAvent") && typeof viewAvent === "function") $("homeAvent").onclick = () => viewAvent();
    if ($("ligueBtn") && typeof viewLigue === "function") $("ligueBtn").onclick = () => viewLigue();
    if ($("coffresBtn") && typeof viewCoffres === "function") $("coffresBtn").onclick = () => viewCoffres();
    if ($("saisonBtn") && typeof viewSaison === "function") $("saisonBtn").onclick = () => viewSaison();
    if ($("djBtn") && typeof djLancer === "function") $("djBtn").onclick = () => djLancer();
    if (typeof objWire === "function") objWire(hb, renderHome);
    if ($("seanceBtn")) $("seanceBtn").onclick = () => seanceDuJour();
    if ($("chgClass")) $("chgClass").onclick = () => viewReglages();
    if ($("resumeBtn")) $("resumeBtn").onclick = resumeLast;
    if (typeof objEditing !== "undefined") objEditing = false;   // l'édition de l'objectif est un état ponctuel
  }
  const jeuCard = i => { const j = JEUX[i]; return '<button class="jeu-card" type="button" data-j="' + i + '"><span class="jc-emoji" aria-hidden="true">' + j[2] + '</span><b>' + j[3] + '</b><small>' + j[4] + '</small></button>'; };
  function goHome() { stopSay(); st = null; T = null; TS = null; show("menu"); renderHome(); window.scrollTo(0, 0); }

  // ----- Page d'une matière : tous les chapitres, regroupés par niveau -----
  let mstate = { q: "", niv: "" }, T = null;
  function viewMatiere(m) {
    st = null; T = null; nav = { view: "matiere" };
    enter("matiere:" + m.id, () => viewMatiere(m));
    show("cp");
    cpTitle.textContent = titleIcon(m) + m.nom; cpSub.textContent = range(m) + " · choisis un chapitre";
    cpBody.innerHTML = '<div class="qcard m-head" style="--c:' + m.couleur + '">' + iconHTML(m, "mh-emoji") + '<div><h2>' + m.nom + '</h2><p>' + m.resume + '</p></div></div>' +
      (TRAIN[m.id] ? '<button class="row feature" id="mTrain" type="button"><span class="ico" style="--tone:var(--red)" aria-hidden="true">🎯</span><span><b>Entraînement</b><small>Séries rapides : ' + TRAIN[m.id].modes.map(x => x.nom.toLowerCase()).slice(0, 3).join(", ") + (TRAIN[m.id].modes.length > 3 ? "…" : "") + '</small></span><span class="chev" aria-hidden="true">›</span></button>' : "") +
      (m.id === "geographie" ? '<button class="row feature" id="mCartes" type="button"><span class="ico" style="--tone:var(--teal)" aria-hidden="true">🗺️</span><span><b>Cartes</b><small>Trouve les pays, les capitales et les drapeaux sur la carte</small></span><span class="chev" aria-hidden="true">›</span></button>' : "") +
      '<div class="filters"><input class="search" id="mSearch" type="search" placeholder="Rechercher un chapitre…" aria-label="Rechercher un chapitre" value="' + esc(mstate.q) + '">' +
      '<div class="chips" role="group" aria-label="Filtrer par niveau">' + ['<button type="button" class="fchip" data-n="">Tous</button>'].concat(m.niveaux.map(n => '<button type="button" class="fchip" data-n="' + n + '">' + NIV(n).nom + '</button>')).join("") + '</div></div>' +
      '<div id="mList"></div>' + (m.programme ? '<details class="refs"><summary>Sources officielles</summary><p>' + m.programme + '<br>Textes complets : eduscol.education.gouv.fr</p></details>' : "");
    if ($("mTrain")) $("mTrain").onclick = () => viewTrain(m.id);
    if ($("mCartes")) $("mCartes").onclick = () => viewCartes();
    const input = $("mSearch");
    input.oninput = () => { mstate.q = input.value; paintList(m); };
    cpBody.querySelectorAll(".fchip").forEach(b => b.onclick = () => { mstate.niv = b.dataset.n; paintList(m); });
    paintList(m);
  }
  function paintList(m) {
    cpBody.querySelectorAll(".fchip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.n === mstate.niv)));
    const q = norm(mstate.q.trim()), best = bestLoad();
    const match = (titre, theme) => !q || norm(titre + " " + (theme || "")).includes(q);
    let html = "", shown = 0;
    m.niveaux.filter(n => !mstate.niv || n === mstate.niv).forEach(n => {
      const chs = (m.chapitres[n] || []).map((c, i) => ({ c: c, i: i })).filter(x => hasTest(x.c) && match(x.c.titre, x.c.theme));
      // Les anciens exercices interactifs restent accessibles tant que tous les chapitres de la classe ne sont pas écrits
      const lvlDone = m.plan[n] && (m.chapitres[n] || []).filter(hasTest).length >= m.plan[n].length;
      const old = lvlDone ? [] : legacyFor(m, n).map((x, i) => ({ x: x, i: i })).filter(o => match(o.x.ch.name));
      if (q && !chs.length && !old.length) return;
      shown++;
      const nb = (m.chapitres[n] || []).filter(hasTest).length, pv = m.plan[n] ? Math.max(m.plan[n].length, nb) : 0;
      html += '<div class="lvl-sep"><span class="lvl-name">' + NIV(n).nom + '</span><span class="lvl-cycle">' + NIV(n).cycle + '</span>' +
        '<span class="lvl-count">' + (nb ? nb + " chapitre" + (nb > 1 ? "s" : "") : "") + '</span></div>';
      if (m.notes[n] && !q) html += '<p class="lvl-note">ℹ️ ' + m.notes[n] + '</p>';
      let theme = null, cards = "";
      const flush = () => { if (cards) html += '<div class="chap-grid">' + cards + '</div>'; cards = ""; };
      chs.forEach(x => {
        const c = x.c;
        if (c.theme && c.theme !== theme) { flush(); theme = c.theme; html += '<div class="theme-label">' + c.theme + '</div>'; }
        {
          const b = best[bestKey(m, n, c)];
          cards += '<button class="chap-card" type="button" data-n="' + n + '" data-i="' + x.i + '"><span class="cc-num">' + (x.i + 1) + '</span><span class="cc-title">' + c.titre + '</span>' +
            '<span class="cc-meta">📖 Fiche · ✏️ ' + c.questions.length + ' questions' + (b !== undefined ? ' · <b>meilleur : ' + b + '/' + c.questions.length + '</b>' : "") + '</span></button>';
        }
      });
      flush();
      if (old.length) {
        html += '<div class="theme-label">Exercices interactifs' + (chs.length ? " (en attendant les fiches)" : "") + '</div><div class="chap-grid">' +
          old.map(o => '<button class="chap-card old" type="button" data-n="' + n + '" data-o="' + o.i + '"><span class="cc-num">🎯</span><span class="cc-title">' + o.x.ch.name + '</span><span class="cc-meta">Leçon + ' + o.x.ch.n + ' exercices avec indices</span></button>').join("") + '</div>';
      }

    });
    if (!shown) html = '<p class="lvl-empty">Aucun chapitre ne correspond à « ' + esc(mstate.q) + ' ».</p>';
    $("mList").innerHTML = html;
    $("mList").querySelectorAll("button[data-i]").forEach(b => b.onclick = () => viewFiche(m, b.dataset.n, +b.dataset.i));
    $("mList").querySelectorAll("button[data-o]").forEach(b => b.onclick = () => openLegacy(m, b.dataset.n, legacyFor(m, b.dataset.n)[+b.dataset.o]));
  }

  // ----- Fiche de cours -----
  function viewFiche(m, niv, idx, fromEnd) {
    if (!matiereChargee(m.id)) return chargerMatiere(m.id).then(() => viewFiche(m, niv, idx, fromEnd), erreurDonnees);
    const ch = m.chapitres[niv][idx];
    st = null; nav = { view: "fiche" };
    enter("fiche:" + m.id + ":" + niv + ":" + idx, () => viewFiche(m, niv, idx));
    setLast({ kind: "fiche", mid: m.id, niv: niv, titre: ch.titre, label: ch.titre, sub: m.nom + " · " + NIV(niv).nom });
    cpTitle.textContent = ch.titre; cpSub.textContent = m.nom + " · " + NIV(niv).nom + " · fiche de cours";
    cpBody.innerHTML = '<div class="qcard lesson"><div class="tag" style="--tone:' + m.couleur + '">' + m.emoji + ' ' + m.nom + ' · ' + NIV(niv).nom + '</div>' +
      (ch.theme ? '<div class="chap">' + ch.theme + '</div>' : "") + '<h2 class="lesson-title">' + ch.titre + '</h2>' +
      audBarHTML() + lessonHTML(ch.fiche) + '</div>' +
      '<button class="btn" id="goBtn" type="button">Passer le test · ' + ch.questions.length + ' questions ›</button>' +
      '<button class="link" id="backBtn" type="button">' + (fromEnd ? "Revenir au bilan" : "Retour aux chapitres") + '</button>';
    audMount({ name: ch.titre }, ch.fiche);
    $("goBtn").onclick = () => { stopSay(); startTest(m, niv, idx); };
    $("backBtn").onclick = () => { stopSay(); if (fromEnd) fromEnd(); else if (!navBack()) viewMatiere(m); };
    window.scrollTo(0, 0);
  }

  // ----- Test -----
  function startTest(m, niv, idx) {
    if (!matiereChargee(m.id)) return chargerMatiere(m.id).then(() => startTest(m, niv, idx), erreurDonnees);
    const ch = m.chapitres[niv][idx];
    // Jamais deux questions de la même notion dans un même test. Une question est soit un QCM
    // (tableau [d, type, notion, rappel, question, [options], expli]), soit un exercice varié
    // (objet { kind: "write" | "gap" | "order" | "match", … }).
    const noOf = x => Array.isArray(x) ? x[2] : x.notion;
    const vu = new Set(), qs = sh(ch.questions).filter(x => { const k = norm(noOf(x)); if (vu.has(k)) return false; vu.add(k); return true; })
      .map(x => Array.isArray(x)
        ? { kind: "qcm", d: x[0], type: x[1], notion: x[2], r: x[3], q: x[4], ok: x[5][0], o: sh(x[5]), e: x[6] }
        : versExo(x));
    T = { m: m, niv: niv, idx: idx, ch: ch, qs: qs, i: 0, score: 0, log: [] };
    renderTQ();
  }
  // Prépare un exercice non-QCM (réponse à écrire, calcul à compléter, remettre dans l'ordre, relier)
  function versExo(x) {
    const base = { kind: x.kind, d: x.d, type: x.type || x.kind, notion: x.notion, r: x.r || "", q: x.q, e: x.e || "" };
    if (x.kind === "write" || x.kind === "gap")
      return Object.assign(base, { ok: x.ok, accepte: x.accepte || [x.ok], num: x.num, avant: x.avant || "", apres: x.apres || "" });
    if (x.kind === "order") { const it = x.items.slice(); let mel = sh(it), n = 0; while (mel.join("|") === it.join("|") && n++ < 8) mel = sh(it); return Object.assign(base, { bon: it, items: mel, ok: it.join(" → ") }); }
    if (x.kind === "match") { const p = x.paires.map(z => [z[0], z[1]]); return Object.assign(base, { paires: p, droite: sh(p.map(z => z[1])), ok: p.map(z => z[0] + " ↔ " + z[1]).join(" ; ") }); }
    return base;
  }
  const fmtScore = v => String(Math.round(v * 100) / 100).replace(".", ",");
  function renderTQ() {
    const t = T, x = t.qs[t.i], kind = x.kind || "qcm", long = kind === "qcm" && x.o.some(o => String(o).length > 22);
    nav = { view: "test" }; enter("test", null, true);
    cpTitle.textContent = t.ch.titre; cpSub.textContent = t.m.nom + " · " + NIV(t.niv).nom + " · question " + (t.i + 1) + " sur " + t.qs.length;
    cpBody.innerHTML = '<div class="bar"><i style="width:' + (t.i / t.qs.length * 100) + '%"></i></div>' +
      '<div class="stats"><span>Question ' + (t.i + 1) + ' / ' + t.qs.length + '</span><span>✓ ' + fmtScore(t.score) + ' point' + (t.score > 1 ? "s" : "") + '</span></div>' +
      '<div class="qcard"><div class="pills"><span class="pill ' + DIFF[x.d][1] + '">' + DIFF[x.d][0] + '</span>' + (TYPES[x.type] ? '<span class="pill">' + TYPES[x.type] + '</span>' : (EXO_LABEL[kind] ? '<span class="pill">' + EXO_LABEL[kind] + '</span>' : "")) + '</div>' +
      ((t.examen) ? '<div class="exam-chrono" id="examChrono" aria-live="polite"></div>' : '') +
      '<div class="q">' + x.q + '</div>' +
      ((x.hintUsed || t.examen) ? '' : '<button class="link" id="hintBtn" type="button">💡 Besoin d\'un indice ?</button>') +
      (t.examen ? '' : '<div class="rappel" id="tRappel"' + (x.hintUsed ? '' : ' hidden') + '><b>📌 Rappel de cours</b>' + (x.r || "") + '</div>') +
      (TTS ? '<div class="tools"><button class="listen" id="listenBtn" type="button">🔊 Écouter</button></div>' : "") +
      zoneHTML(x, kind) +
      '<div class="fb" id="tFb" aria-live="polite"></div><div class="exp" id="tExp" hidden></div><div class="actions" id="tAct"></div></div>';
    if (TTS) $("listenBtn").onclick = () => say([[x.q, "fr-FR"]].concat(kind === "qcm" ? [["Les réponses :", "fr-FR"]].concat(x.o.map(o => [o, "fr-FR"])) : []), true);
    if ($("hintBtn")) $("hintBtn").onclick = () => { x.hintUsed = true; const r = $("tRappel"); if (r) r.hidden = false; $("hintBtn").remove(); };
    brancherZone(x, kind);
    say([[x.q, "fr-FR"]]);
  }
  const EXO_LABEL = { write: "✍️ À écrire", gap: "✍️ À compléter", order: "↕️ À ordonner", match: "🔗 À relier" };
  const ordLi = (it, k, n) => '<li><span class="ord-txt">' + it + '</span><span class="ord-btns"><button type="button" data-up="' + k + '"' + (k === 0 ? " disabled" : "") + ' aria-label="monter">▲</button><button type="button" data-down="' + k + '"' + (k === n - 1 ? " disabled" : "") + ' aria-label="descendre">▼</button></span></li>';
  // Zone de réponse selon le type d'exercice
  function zoneHTML(x, kind) {
    if (kind === "write") return '<form class="exo-write" id="exoForm" autocomplete="off"><input class="search" id="exoIn" type="text" inputmode="' + (x.num !== undefined ? "decimal" : "text") + '" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Ta réponse…"><button class="btn sm" type="submit">Valider</button></form>';
    if (kind === "gap") return '<form class="exo-gap" id="exoForm" autocomplete="off"><span class="gap-txt">' + (x.avant || "") + '</span><input class="search gap-in" id="exoIn" type="text" inputmode="' + (x.num !== undefined ? "decimal" : "text") + '" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="…"><span class="gap-txt">' + (x.apres || "") + '</span><button class="btn sm" type="submit">Valider</button></form>';
    if (kind === "order") return '<ol class="exo-order" id="exoList">' + x.items.map((it, k) => ordLi(it, k, x.items.length)).join("") + '</ol><button class="btn sm" id="exoOk" type="button">Valider l\'ordre</button>';
    if (kind === "match") return '<div class="exo-match"><div class="mt-col">' + x.paires.map((p, i) => '<button type="button" class="mt-left" data-i="' + i + '">' + p[0] + '</button>').join("") + '</div><div class="mt-col">' + x.droite.map((d, j) => '<button type="button" class="mt-right" data-j="' + j + '">' + d + '</button>').join("") + '</div></div><button class="btn sm" id="exoOk" type="button">Valider</button>';
    return '<div class="opts' + (x.o.some(o => String(o).length > 22) ? " long" : "") + '">' + x.o.map((o, k) => '<button class="opt" type="button" data-k="' + k + '">' + o + '</button>').join("") + '</div>';
  }
  // Interactions selon le type
  function brancherZone(x, kind) {
    if (kind === "qcm") { cpBody.querySelectorAll(".opt").forEach(b => b.onclick = () => answer(+b.dataset.k)); return; }
    if (kind === "write" || kind === "gap") {
      $("exoForm").onsubmit = ev => { ev.preventDefault(); const v = $("exoIn").value; if (!String(v).trim()) return; const res = x.num !== undefined ? numJudge(v, x.num) : judge(v, x.accepte, "fr"); finishQ(x, res === "ok", res === "presque", x.ok); };
      setTimeout(() => { const i = $("exoIn"); if (i) i.focus(); }, 30); return;
    }
    if (kind === "order") {
      const bind = () => {
        $("exoList").querySelectorAll("[data-up]").forEach(b => b.onclick = () => { const k = +b.dataset.up; [x.items[k - 1], x.items[k]] = [x.items[k], x.items[k - 1]]; repaint(); });
        $("exoList").querySelectorAll("[data-down]").forEach(b => b.onclick = () => { const k = +b.dataset.down; [x.items[k + 1], x.items[k]] = [x.items[k], x.items[k + 1]]; repaint(); });
      };
      const repaint = () => { $("exoList").innerHTML = x.items.map((it, k) => ordLi(it, k, x.items.length)).join(""); bind(); };
      bind(); $("exoOk").onclick = () => finishQ(x, x.items.join("|") === x.bon.join("|"), false, x.bon.join(" → ")); return;
    }
    if (kind === "match") {
      x.sel = { g: null, liens: {} };
      const maj = () => {
        cpBody.querySelectorAll(".mt-left").forEach(b => { const i = +b.dataset.i; b.classList.toggle("sel", i === x.sel.g); b.classList.toggle("lie", x.sel.liens[i] !== undefined); });
        cpBody.querySelectorAll(".mt-right").forEach(b => b.classList.toggle("lie", Object.values(x.sel.liens).indexOf(+b.dataset.j) >= 0));
      };
      cpBody.querySelectorAll(".mt-left").forEach(b => b.onclick = () => { x.sel.g = +b.dataset.i; maj(); });
      cpBody.querySelectorAll(".mt-right").forEach(b => b.onclick = () => { if (x.sel.g === null) return; const j = +b.dataset.j; Object.keys(x.sel.liens).forEach(g => { if (x.sel.liens[g] === j) delete x.sel.liens[g]; }); x.sel.liens[x.sel.g] = j; x.sel.g = null; maj(); });
      $("exoOk").onclick = () => { const complet = Object.keys(x.sel.liens).length === x.paires.length; const bon = complet && x.paires.every((p, i) => x.droite[x.sel.liens[i]] === p[1]); finishQ(x, bon, false, x.ok); }; return;
    }
  }
  function answer(k) { const x = T.qs[T.i]; if (x.done) return; finishQ(x, x.o[k] === x.ok, false, x.ok, k); }
  // Conclusion commune à tous les types d'exercice : score, correction visuelle, explication, bouton suivant
  function finishQ(x, good, presque, correctText, pickedK) {
    const t = T; if (x.done) return; x.done = true;
    if ((x.kind || "qcm") === "qcm") {
      const btns = cpBody.querySelectorAll(".opt");
      btns.forEach((b, i) => { b.disabled = true; if (x.o[i] === x.ok) b.classList.add("right"); });
      if (!good && pickedK !== undefined && btns[pickedK]) btns[pickedK].classList.add("wrong");
    } else {
      cpBody.querySelectorAll(".exo-write *, .exo-gap *, .exo-order button, .mt-left, .mt-right, #exoOk").forEach(b => { b.disabled = true; });
      const inp = $("exoIn"); if (inp) inp.classList.add(good ? "good" : presque ? "close" : "bad");
    }
    if (good) t.score += x.hintUsed ? 0.5 : 1; else if (presque) t.score += 0.5;
    const rp = $("tRappel"); if (rp) rp.hidden = false; const hb = $("hintBtn"); if (hb) hb.remove();
    t.log.push({ x: x, good: good });
    const msg = good ? P(["Bravo, c'est exact !", "Excellent !", "Bonne réponse !"]) : presque ? "Presque ! Attention à l'orthographe." : "Pas tout à fait… mais c'est en se trompant qu'on apprend !";
    $("tFb").textContent = msg;
    const e = $("tExp"); e.hidden = false;
    e.innerHTML = good ? "<b>Pour aller plus loin :</b> " + x.e : "<b>La bonne réponse est " + (/^«/.test(correctText) ? correctText : "« " + correctText + " »") + ".</b> " + x.e;
    const b = document.createElement("button"); b.className = "btn"; b.id = "nextBtn"; b.type = "button";
    b.textContent = t.i + 1 >= t.qs.length ? "Voir mon score ›" : "Question suivante ›";
    b.onclick = () => { stopSay(); t.i++; t.i >= t.qs.length ? (t.fin ? t.fin(t) : endTest()) : renderTQ(); };
    $("tAct").appendChild(b); b.focus({ preventScroll: true });
    say([[msg + (good ? "" : " La bonne réponse est : " + (x.ok || correctText) + ". ") + " " + x.e, "fr-FR"]]);
    vibrate(good ? 20 : [30, 40, 30]);
    if (good && typeof sfxJouer === "function") sfxJouer("bonne");
  }
  function endTest() {
    const t = T, n = t.qs.length, pct = t.score / n, note = Math.round(pct * 200) / 10;
    nav = { view: "bilan" }; enter("bilan", null, true);
    const bk = bestKey(t.m, t.niv, t.ch), prevBest = (typeof bestLoad === "function" ? (bestLoad()[bk] || 0) : 0);
    const premierPassage = !t.counted, record = t.score > prevBest && t.score > 0 && premierPassage;
    bestSave(bk, t.score);
    if (!t.counted) { t.counted = 1; bump("tests"); if (t.score === n) bump("sansFaute"); saveNotions(t); if (typeof histAjout === "function") histAjout(pct); }
    const reaction = (typeof mascReaction === "function") ? mascReaction(t.score, n, record) : null;
    const carteGagnee = (premierPassage && typeof carteRecompenseTest === "function") ? carteRecompenseTest(reaction, t.score, n) : null;
    const byD = [1, 2, 3].map(d => { const l = t.log.filter(y => y.x.d === d); return { d: d, n: l.length, ok: l.filter(y => y.good).length }; }).filter(y => y.n);
    const miss = t.log.filter(y => !y.good), notions = [...new Set(miss.map(y => y.x.notion))];
    const msg = pct >= 0.9 ? "Remarquable : ce chapitre est maîtrisé !" : pct >= 0.7 ? "Très bon travail, encore quelques détails à consolider." : pct >= 0.5 ? "C'est un bon début : relis la fiche et retente le test." : "Pas de panique : relis la fiche tranquillement, puis réessaie. Tu vas progresser !";
    cpTitle.textContent = t.ch.titre; cpSub.textContent = t.m.nom + " · " + NIV(t.niv).nom + " · bilan";
    const et = pct < 1 / 3 ? 0 : pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
    cpBody.innerHTML = (typeof mascotteBilanHTML === "function" ? mascotteBilanHTML(reaction) : "") +
      (typeof carteGagneeHTML === "function" ? carteGagneeHTML(carteGagnee) : "") +
      '<div class="qcard"><div class="stars big">' + "★".repeat(et) + "☆".repeat(3 - et) + '</div>' +
      '<div class="score">' + fmtScore(t.score) + '<small> / ' + n + '</small></div><p class="muted">soit ' + String(note).replace(".", ",") + ' / 20</p><div class="q">' + msg + '</div>' +
      '<div class="diffs">' + byD.map(y => '<span class="pill ' + DIFF[y.d][1] + '">' + DIFF[y.d][0] + ' : ' + y.ok + '/' + y.n + '</span>').join("") + '</div></div>' +
      '<div class="qcard recap"><h3>Notions à revoir</h3>' +
      (notions.length ? '<div class="recap-box todo"><ul>' + notions.map(no => '<li><b>' + no + '</b></li>').join("") + '</ul></div>' +
        '<div class="recap-box"><h4>Les questions manquées</h4><ul>' + miss.map(y => '<li>' + y.x.q + '<br>→ <b>' + y.x.ok + '</b>' + '<br><small>' + y.x.e + '</small></li>').join("") + '</ul></div>'
        : '<div class="recap-box ok"><p>Aucune : tout est juste, bravo !</p></div>') + '</div>' +
      '<button class="btn" id="again" type="button">Refaire le test</button>' +
      ((pct >= 0.7 && typeof partageBoutonHTML === "function") ? partageBoutonHTML() : "") +
      '<button class="link" id="relire" type="button">📖 Relire la fiche de cours</button><button class="link" id="other" type="button">Retour aux chapitres</button>';
    if ($("carteGagnee") && typeof viewCollection === "function") $("carteGagnee").onclick = () => viewCollection();
    if ($("partageRes") && typeof ouvrirPartage === "function") $("partageRes").onclick = () => ouvrirPartage({ note: note, score: t.score, total: n, matiere: t.m.nom, prenom: (profil().prenom || ""), niveau: (typeof recompNiv === "function" ? recompNiv() : 1) });
    $("again").onclick = () => startTest(t.m, t.niv, t.idx);
    $("relire").onclick = () => viewFiche(t.m, t.niv, t.idx, () => { T = t; endTest(); });
    $("other").onclick = () => viewMatiere(t.m);
    say("Ton score : " + fmtScore(t.score) + " sur " + n + ". " + msg);
    window.scrollTo(0, 0);
    if (typeof celebrer === "function" && typeof mascFxType === "function") { const fx = mascFxType(reaction); if (fx) celebrer(fx); }
  }
  const APP_BACK = {};
  // Dans l'appli native (Windows/Tauri ou Android), F5 et Ctrl+R / Cmd+R rechargeraient toute l'appli
  // (écran blanc, test en cours perdu) : on neutralise ces raccourcis. En navigateur, on n'y touche pas.
  const estNatif = () => !!(window.__TAURI__ || window.AndroidEcole || window.AndroidQr);
  window.addEventListener("keydown", e => {
    if (!estNatif()) return;
    if (e.key === "F5" || ((e.ctrlKey || e.metaKey) && (e.key === "r" || e.key === "R"))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  document.addEventListener("keydown", e => {
    if (screens.cp.hidden || e.ctrlKey || e.metaKey || e.altKey || !T || nav.view !== "test") return;
    const x = T.qs[T.i];
    if ((x.kind || "qcm") === "qcm" && /^[1-9]$/.test(e.key) && !x.done && x.o[+e.key - 1] !== undefined) answer(+e.key - 1);
    else if (x.done && (e.key === "ArrowRight" || (e.key === "Enter" && document.activeElement.tagName !== "BUTTON"))) { e.preventDefault(); const b = $("nextBtn"); if (b) b.click(); }
  });

  /*TEST-DEV-DEBUT*/
  // Point d'entrée de test (retiré de la version livrée par tools/release.js) : lance le test d'un chapitre.
  if (location.hash === "#test") window.__TEST = { start: (mid, niv, titre) => { const m = MAT(mid); if (!m) return "matière inconnue"; return chargerMatiere(mid).then(() => { const i = (m.chapitres[niv] || []).findIndex(c => c.titre === titre); if (i < 0) return "chapitre inconnu"; startTest(m, niv, i); return "ok"; }); } };
  /*TEST-DEV-FIN*/
