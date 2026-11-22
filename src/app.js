  // =====================================================================
  //  Nouvelle navigation : accueil par matière → page matière (chapitres par niveau)
  //  → fiche de cours → test (rappel, difficulté variée, explications) → bilan
  // =====================================================================
  const NIV = id => PROGRAMME.niveaux.find(n => n.id === id);
  const MAT = id => PROGRAMME.matieres.find(m => m.id === id);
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
  const OLD = { fr: "francais", ma: "maths", monde: "qlm", en: "anglais", emc: "emc", arts: "arts", mus: "musique", eps: "eps", svt: "svt", pc: "pc", tech: "techno", es: "ens-sci", philo: "philosophie" };
  function mapOld(niv, k, name) {
    if (niv === "6e" && (k === "svt" || k === "pc" || k === "tech")) return "sciences";
    if (k === "sci") return niv === "cp" ? "qlm" : "sciences";
    if (k === "hg") return niv === "cp" ? "qlm" : GEO.test(name) ? "geographie" : "histoire";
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
    show("cp"); viewLesson(item.sj, item.ch, () => viewMatiere(m));
  }

  // ----- Accueil -----
  // Logo : livre ouvert stylisé (même dessin que l'icône de l'application)
  const LOGO_SVG = '<svg viewBox="0 0 48 48" focusable="false"><path d="M24 14c-4.5-3-10.5-3.6-16-2.4v23c5.5-1.2 11.5-.6 16 2.4 4.5-3 10.5-3.6 16-2.4v-23c-5.5-1.2-11.5-.6-16 2.4z" fill="#fff"/><path d="M24 14v23" stroke="#4f46e5" stroke-width="2.4" stroke-linecap="round"/><path d="M12 18.5c3.2-.4 6.4 0 9 1.3M12 23.5c3.2-.4 6.4 0 9 1.3M27 19.8c2.6-1.3 5.8-1.7 9-1.3M27 24.8c2.6-1.3 5.8-1.7 9-1.3" stroke="#c7d2fe" stroke-width="2" stroke-linecap="round" fill="none"/></svg>';
  // Icône d'une matière : emoji / drapeau, ou pastille avec le nom de la langue écrit dans la langue elle-même
  const iconHTML = (m, cls) => m.natif
    ? '<span class="' + cls + ' native" lang="' + (m.natifLang || "") + '"' + (m.rtl ? ' dir="rtl"' : "") + '>' + m.natif + '</span>'
    : '<span class="' + cls + '" aria-hidden="true">' + m.emoji + '</span>';
  const titleIcon = m => m.natif ? "" : m.emoji + " ";
  function homeCard(m, dim) {
    let ready = 0; Object.values(m.chapitres).forEach(l => l.forEach(c => { if (hasTest(c)) ready++; }));
    const badges = (TRAIN[m.id] ? '<span class="sc-badge train" title="Entraînement disponible">🎯</span>' : "") + (ready ? '<span class="sc-badge">' + ready + ' test' + (ready > 1 ? "s" : "") + '</span>' : "");
    return '<button class="subj-card' + (dim ? " dim" : "") + '" type="button" data-m="' + m.id + '" style="--c:' + m.couleur + '">' + iconHTML(m, "sc-emoji") +
      '<span class="sc-name">' + m.nom + '</span><span class="sc-range">' + range(m) + '</span>' + (badges ? '<span class="sc-badges">' + badges + '</span>' : "") + '</button>';
  }
  function resumeLast() {
    const a = lsGet(LAST, null); if (!a) return;
    if (a.kind === "lettres") return show("lettres");
    const m = MAT(a.mid); if (!m) return;
    if (a.kind === "train" && TRAIN[a.mid]) {
      APP_BACK.trainHome = goHome;
      const md = TRAIN[a.mid].modes.find(x => x.id === a.mode);
      if (!md) return viewTrain(a.mid);
      if (md.filtres) { show("cp"); viewTrainMode(a.mid, md); } else startTrain(a.mid, md.id);
      return;
    }
    if (a.kind === "fiche") { const i = (m.chapitres[a.niv] || []).findIndex(c => c.titre === a.titre); if (i >= 0) { show("cp"); viewMatiere(m); viewFiche(m, a.niv, i); } return; }
    if (a.kind === "legacy") { const it = legacyFor(m, a.niv).find(x => x.ch.name === a.name); if (it) { show("cp"); viewMatiere(m); openLegacy(m, a.niv, it); } }
  }
  function renderHome() {
    const cl = maClasse(), h = new Date().getHours(), last = lsGet(LAST, null);
    const hello = h >= 18 || h < 5 ? "Bonsoir" : "Bonjour";
    const sec = (title, sub, list) => {
      const mine = cl ? list.filter(m => m.niveaux.includes(cl)) : list, rest = cl ? list.filter(m => !m.niveaux.includes(cl)) : [];
      return '<section class="home-sec" aria-label="' + title + '"><h2 class="eyebrow">' + title + (cl && mine.length ? ' · ' + NIV(cl).nom : "") + '</h2>' + (sub ? '<p class="sec-sub">' + sub + '</p>' : "") +
        '<div class="subj-grid">' + mine.map(m => homeCard(m)).join("") + '</div>' +
        (rest.length ? '<details class="more"><summary>Autres ' + (title === "Langues" ? "langues" : "matières") + ' (' + rest.length + ')</summary><div class="subj-grid">' + rest.map(m => homeCard(m, true)).join("") + '</div></details>' : "") + '</section>';
    };
    $("homeBody").innerHTML =
      '<header class="app-head"><div class="brandbar"><span class="logo" aria-hidden="true">' + LOGO_SVG + '</span><span class="brand-txt"><span class="app-name">Application éducative</span><span class="app-tag">Du CP à la Terminale</span></span></div>' +
      '<h1 class="greet">' + hello + '\u00a0!</h1><p class="greet-sub">Choisis ta classe, puis un jeu ou une matière : fiches de cours, tests et entraînements t\'attendent.</p></header>' +
      '<section class="class-pick" aria-label="Ma classe"><h2 class="eyebrow">Ma classe</h2><div class="chips" role="group" aria-label="Choisir ma classe">' +
      ['<button type="button" class="fchip" data-cl="" aria-pressed="' + !cl + '">Toutes</button>'].concat(PROGRAMME.niveaux.map(n => '<button type="button" class="fchip" data-cl="' + n.id + '" aria-pressed="' + (cl === n.id) + '">' + n.nom + '</button>')).join("") + '</div></section>' +
      (last && (last.kind === "lettres" || MAT(last.mid)) ? '<button class="resume" id="resumeBtn" type="button"><span class="rs-ico" aria-hidden="true">▶</span><span class="rs-txt"><small>Reprendre</small><b>' + esc(last.label) + '</b><small>' + esc(last.sub || "") + '</small></span><span class="chev" aria-hidden="true">›</span></button>' : "") +
      '<section class="home-sec" aria-label="Jeux et entraînements"><h2 class="eyebrow">Jeux et entraînements</h2><div class="jeux-row">' +
      JEUX.map((j, i) => '<button class="jeu-card" type="button" data-j="' + i + '"><span class="jc-emoji" aria-hidden="true">' + j[2] + '</span><b>' + j[3] + '</b><small>' + j[4] + '</small></button>').join("") +
      '<button class="jeu-card all" type="button" id="allTrain"><span class="jc-emoji" aria-hidden="true">🎯</span><b>Tous les entraînements</b><small>' + Object.keys(TRAIN).length + ' matières</small></button></div></section>' +
      sec("Matières", "", PROGRAMME.matieres.filter(m => m.section === "matieres")) +
      sec("Langues", "Langues vivantes étrangères et régionales, langues anciennes et LSF", PROGRAMME.matieres.filter(m => m.section === "langues"));
    const hb = $("homeBody");
    hb.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { const m = MAT(b.dataset.m); mstate = { q: "", niv: cl && m.niveaux.includes(cl) ? cl : "" }; show("cp"); viewMatiere(m); });
    hb.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => { lsSet(MYCLASS, b.dataset.cl); renderHome(); const f = $("homeBody").querySelector('[data-cl="' + b.dataset.cl + '"]'); if (f) f.focus({ preventScroll: true }); });
    hb.querySelectorAll("[data-j]").forEach(b => b.onclick = () => openJeu(JEUX[+b.dataset.j]));
    $("allTrain").onclick = viewAllTrain;
    if ($("resumeBtn")) $("resumeBtn").onclick = resumeLast;
  }
  function viewAllTrain() {
    st = null; T = null; nav = { view: "allTrain" }; APP_BACK.allTrain = goHome; show("cp");
    cpTitle.textContent = "🎯 Tous les entraînements"; cpSub.textContent = "Séries rapides, par matière";
    const list = PROGRAMME.matieres.filter(m => TRAIN[m.id]);
    cpBody.innerHTML = '<p class="sec-sub">Des séries de 10 ou 20 questions, avec répétition espacée : ce que tu rates revient plus souvent.</p><div class="subj-grid">' + list.map(m => homeCard(m)).join("") + '</div>';
    cpBody.querySelectorAll("[data-m]").forEach(b => b.onclick = () => viewTrain(b.dataset.m, viewAllTrain));
    window.scrollTo(0, 0);
  }
  function goHome() { stopSay(); st = null; T = null; TS = null; show("menu"); renderHome(); }

  // ----- Page d'une matière : tous les chapitres, regroupés par niveau -----
  let mstate = { q: "", niv: "" }, T = null;
  function viewMatiere(m) {
    st = null; T = null; nav = { view: "matiere" }; APP_BACK.matiere = goHome;
    show("cp");
    cpTitle.textContent = titleIcon(m) + m.nom; cpSub.textContent = range(m) + " · choisis un chapitre";
    cpBody.innerHTML = '<div class="qcard m-head" style="--c:' + m.couleur + '">' + iconHTML(m, "mh-emoji") + '<div><h2>' + m.nom + '</h2><p>' + m.resume + '</p></div></div>' +
      (TRAIN[m.id] ? '<button class="row feature" id="mTrain" type="button"><span class="ico" style="--tone:var(--red)" aria-hidden="true">🎯</span><span><b>Entraînement</b><small>Séries rapides : ' + TRAIN[m.id].modes.map(x => x.nom.toLowerCase()).slice(0, 3).join(", ") + (TRAIN[m.id].modes.length > 3 ? "…" : "") + '</small></span><span class="chev" aria-hidden="true">›</span></button>' : "") +
      '<div class="filters"><input class="search" id="mSearch" type="search" placeholder="Rechercher un chapitre…" aria-label="Rechercher un chapitre" value="' + esc(mstate.q) + '">' +
      '<div class="chips" role="group" aria-label="Filtrer par niveau">' + ['<button type="button" class="fchip" data-n="">Tous</button>'].concat(m.niveaux.map(n => '<button type="button" class="fchip" data-n="' + n + '">' + NIV(n).nom + '</button>')).join("") + '</div></div>' +
      '<div id="mList"></div>' + (m.programme ? '<p class="refs"><b>Programme officiel</b><br>' + m.programme + '<br>Textes complets : eduscol.education.gouv.fr</p>' : "");
    if ($("mTrain")) $("mTrain").onclick = () => viewTrain(m.id, () => viewMatiere(m));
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
      const chs = (m.chapitres[n] || []).map((c, i) => ({ c: c, i: i })).filter(x => match(x.c.titre, x.c.theme));
      const old = (m.chapitres[n] || []).some(hasTest) ? [] : legacyFor(m, n).map((x, i) => ({ x: x, i: i })).filter(o => match(o.x.ch.name));
      if (q && !chs.length && !old.length) return;
      shown++;
      html += '<div class="lvl-sep"><span class="lvl-name">' + NIV(n).nom + '</span><span class="lvl-cycle">' + NIV(n).cycle + '</span></div>';
      if (m.notes[n] && !q) html += '<p class="lvl-note">ℹ️ ' + m.notes[n] + '</p>';
      let theme = null, cards = "";
      const flush = () => { if (cards) html += '<div class="chap-grid">' + cards + '</div>'; cards = ""; };
      chs.forEach(x => {
        const c = x.c;
        if (c.theme && c.theme !== theme) { flush(); theme = c.theme; html += '<div class="theme-label">' + c.theme + '</div>'; }
        if (hasTest(c)) {
          const b = best[bestKey(m, n, c)];
          cards += '<button class="chap-card" type="button" data-n="' + n + '" data-i="' + x.i + '"><span class="cc-num">' + (x.i + 1) + '</span><span class="cc-title">' + c.titre + '</span>' +
            '<span class="cc-meta">📖 Fiche · ✏️ ' + c.questions.length + ' questions' + (b !== undefined ? ' · <b>meilleur : ' + b + '/' + c.questions.length + '</b>' : "") + '</span></button>';
        } else cards += '<div class="chap-card soon"><span class="cc-num">' + (x.i + 1) + '</span><span class="cc-title">' + c.titre + '</span><span class="cc-meta">⏳ Fiche et test en préparation</span></div>';
      });
      flush();
      if (old.length) {
        html += '<div class="theme-label">Exercices interactifs' + (chs.length ? " (en attendant les fiches)" : "") + '</div><div class="chap-grid">' +
          old.map(o => '<button class="chap-card old" type="button" data-n="' + n + '" data-o="' + o.i + '"><span class="cc-num">🎯</span><span class="cc-title">' + o.x.ch.name + '</span><span class="cc-meta">Leçon + ' + o.x.ch.n + ' exercices avec indices</span></button>').join("") + '</div>';
      }
      if (!chs.length && !old.length) html += '<p class="lvl-empty">Les fiches et les tests de ce niveau sont en préparation.</p>';
    });
    if (!shown) html = '<p class="lvl-empty">Aucun chapitre ne correspond à « ' + esc(mstate.q) + ' ».</p>';
    $("mList").innerHTML = html;
    $("mList").querySelectorAll("button[data-i]").forEach(b => b.onclick = () => viewFiche(m, b.dataset.n, +b.dataset.i));
    $("mList").querySelectorAll("button[data-o]").forEach(b => b.onclick = () => openLegacy(m, b.dataset.n, legacyFor(m, b.dataset.n)[+b.dataset.o]));
  }

  // ----- Fiche de cours -----
  function viewFiche(m, niv, idx, fromEnd) {
    const ch = m.chapitres[niv][idx];
    st = null; nav = { view: "fiche" }; APP_BACK.fiche = () => viewMatiere(m);
    setLast({ kind: "fiche", mid: m.id, niv: niv, titre: ch.titre, label: ch.titre, sub: m.nom + " · " + NIV(niv).nom });
    cpTitle.textContent = ch.titre; cpSub.textContent = m.nom + " · " + NIV(niv).nom + " · fiche de cours";
    cpBody.innerHTML = '<div class="qcard lesson"><div class="tag" style="--tone:' + m.couleur + '">' + m.emoji + ' ' + m.nom + ' · ' + NIV(niv).nom + '</div>' +
      (ch.theme ? '<div class="chap">' + ch.theme + '</div>' : "") + '<h2 class="lesson-title">' + ch.titre + '</h2>' +
      (TTS ? '<button class="listen" id="listenLesson" type="button">🔊 Écouter la fiche</button>' : "") + lessonHTML(ch.fiche) + '</div>' +
      '<button class="btn" id="goBtn" type="button">Passer le test · ' + ch.questions.length + ' questions ›</button>' +
      '<button class="link" id="backBtn" type="button">' + (fromEnd ? "Revenir au bilan" : "Retour aux chapitres") + '</button>';
    if (TTS) $("listenLesson").onclick = () => say(lessonParts({ name: ch.titre }, ch.fiche), true);
    $("goBtn").onclick = () => { stopSay(); startTest(m, niv, idx); };
    $("backBtn").onclick = () => { stopSay(); fromEnd ? fromEnd() : viewMatiere(m); };
    window.scrollTo(0, 0);
  }

  // ----- Test -----
  function startTest(m, niv, idx) {
    const ch = m.chapitres[niv][idx];
    const qs = sh(ch.questions).map(x => ({ d: x[0], type: x[1], notion: x[2], r: x[3], q: x[4], ok: x[5][0], o: sh(x[5]), e: x[6] }));
    T = { m: m, niv: niv, idx: idx, ch: ch, qs: qs, i: 0, score: 0, log: [] };
    renderTQ();
  }
  function renderTQ() {
    const t = T, x = t.qs[t.i], long = x.o.some(o => String(o).length > 22);
    nav = { view: "test" }; APP_BACK.test = () => viewFiche(t.m, t.niv, t.idx);
    cpTitle.textContent = t.ch.titre; cpSub.textContent = t.m.nom + " · " + NIV(t.niv).nom + " · question " + (t.i + 1) + " sur " + t.qs.length;
    cpBody.innerHTML = '<div class="bar"><i style="width:' + (t.i / t.qs.length * 100) + '%"></i></div>' +
      '<div class="stats"><span>Question ' + (t.i + 1) + ' / ' + t.qs.length + '</span><span>✓ ' + t.score + ' bonne' + (t.score > 1 ? "s" : "") + ' réponse' + (t.score > 1 ? "s" : "") + '</span></div>' +
      '<div class="qcard"><div class="pills"><span class="pill ' + DIFF[x.d][1] + '">' + DIFF[x.d][0] + '</span>' + (TYPES[x.type] ? '<span class="pill">' + TYPES[x.type] + '</span>' : "") + '</div>' +
      '<div class="rappel"><b>📌 Rappel de cours</b>' + x.r + '</div>' +
      '<div class="q">' + x.q + '</div>' +
      (TTS ? '<div class="tools"><button class="listen" id="listenBtn" type="button">🔊 Écouter</button></div>' : "") +
      '<div class="opts' + (long ? " long" : "") + '">' + x.o.map((o, k) => '<button class="opt" type="button" data-k="' + k + '">' + o + '</button>').join("") + '</div>' +
      '<div class="fb" id="tFb" aria-live="polite"></div><div class="exp" id="tExp" hidden></div><div class="actions" id="tAct"></div></div>';
    if (TTS) $("listenBtn").onclick = () => say([["Rappel : " + x.r, "fr-FR"], [x.q, "fr-FR"], ["Les réponses :", "fr-FR"]].concat(x.o.map(o => [o, "fr-FR"])), true);
    cpBody.querySelectorAll(".opt").forEach(b => b.onclick = () => answer(+b.dataset.k));
    say([[x.q, "fr-FR"]]);
  }
  function answer(k) {
    const t = T, x = t.qs[t.i]; if (x.done) return;
    x.done = true;
    const good = x.o[k] === x.ok, btns = cpBody.querySelectorAll(".opt");
    btns.forEach((b, i) => { b.disabled = true; if (x.o[i] === x.ok) b.classList.add("right"); });
    if (!good) btns[k].classList.add("wrong");
    if (good) t.score++;
    t.log.push({ x: x, good: good, picked: x.o[k] });
    const msg = good ? P(["Bravo, c'est exact !", "Excellent !", "Bonne réponse !"]) : "Pas tout à fait… mais c'est en se trompant qu'on apprend !";
    $("tFb").textContent = msg;
    const e = $("tExp"); e.hidden = false;
    e.innerHTML = good ? "<b>Pour aller plus loin :</b> " + x.e : "<b>La bonne réponse est " + (/^«/.test(x.ok) ? x.ok : "« " + x.ok + " »") + ".</b> " + x.e;
    const b = document.createElement("button"); b.className = "btn"; b.id = "nextBtn"; b.type = "button";
    b.textContent = t.i + 1 >= t.qs.length ? "Voir mon score ›" : "Question suivante ›";
    b.onclick = () => { stopSay(); t.i++; t.i >= t.qs.length ? endTest() : renderTQ(); };
    $("tAct").appendChild(b); b.focus({ preventScroll: true });
    say([[msg + (good ? "" : " La bonne réponse est : " + x.ok + ". ") + " " + x.e, "fr-FR"]]);
    vibrate(good ? 20 : [30, 40, 30]);
  }
  function endTest() {
    const t = T, n = t.qs.length, pct = t.score / n, note = Math.round(pct * 200) / 10;
    nav = { view: "bilan" }; APP_BACK.bilan = () => viewMatiere(t.m);
    bestSave(bestKey(t.m, t.niv, t.ch), t.score);
    const byD = [1, 2, 3].map(d => { const l = t.log.filter(y => y.x.d === d); return { d: d, n: l.length, ok: l.filter(y => y.good).length }; }).filter(y => y.n);
    const miss = t.log.filter(y => !y.good), notions = [...new Set(miss.map(y => y.x.notion))];
    const msg = pct >= 0.9 ? "Remarquable : ce chapitre est maîtrisé !" : pct >= 0.7 ? "Très bon travail, encore quelques détails à consolider." : pct >= 0.5 ? "C'est un bon début : relis la fiche et retente le test." : "Pas de panique : relis la fiche tranquillement, puis réessaie. Tu vas progresser !";
    cpTitle.textContent = t.ch.titre; cpSub.textContent = t.m.nom + " · " + NIV(t.niv).nom + " · bilan";
    cpBody.innerHTML = '<div class="qcard"><div class="stars big">' + "★".repeat(Math.max(1, Math.round(pct * 3))) + "☆".repeat(3 - Math.max(1, Math.round(pct * 3))) + '</div>' +
      '<div class="score">' + t.score + '<small> / ' + n + '</small></div><p class="muted">soit ' + String(note).replace(".", ",") + ' / 20</p><div class="q">' + msg + '</div>' +
      '<div class="diffs">' + byD.map(y => '<span class="pill ' + DIFF[y.d][1] + '">' + DIFF[y.d][0] + ' : ' + y.ok + '/' + y.n + '</span>').join("") + '</div></div>' +
      '<div class="qcard recap"><h3>Notions à revoir</h3>' +
      (notions.length ? '<div class="recap-box todo"><ul>' + notions.map(no => '<li><b>' + no + '</b></li>').join("") + '</ul></div>' +
        '<div class="recap-box"><h4>Les questions manquées</h4><ul>' + miss.map(y => '<li>' + y.x.q + '<br>→ <b>' + y.x.ok + '</b>' + '<br><small>' + y.x.e + '</small></li>').join("") + '</ul></div>'
        : '<div class="recap-box ok"><p>Aucune : tout est juste, bravo !</p></div>') + '</div>' +
      '<button class="btn" id="again" type="button">Refaire le test</button>' +
      '<button class="link" id="relire" type="button">📖 Relire la fiche de cours</button><button class="link" id="other" type="button">Retour aux chapitres</button>';
    $("again").onclick = () => startTest(t.m, t.niv, t.idx);
    $("relire").onclick = () => viewFiche(t.m, t.niv, t.idx, () => { T = t; endTest(); });
    $("other").onclick = () => viewMatiere(t.m);
    say("Ton score : " + t.score + " sur " + n + ". " + msg);
    window.scrollTo(0, 0);
  }
  const APP_BACK = {};
  document.addEventListener("keydown", e => {
    if (screens.cp.hidden || e.ctrlKey || e.metaKey || e.altKey || !T || nav.view !== "test") return;
    const x = T.qs[T.i];
    if (/^[1-9]$/.test(e.key) && !x.done && x.o[+e.key - 1] !== undefined) answer(+e.key - 1);
    else if (x.done && (e.key === "ArrowRight" || (e.key === "Enter" && document.activeElement.tagName !== "BUTTON"))) { e.preventDefault(); const b = $("nextBtn"); if (b) b.click(); }
  });
  // Bouton « retour » du téléphone (application Android) : suit la navigation de l'appli ; false = quitter
  window.__androidBack = () => {
    if (!screens.cp.hidden) { $("backCp").click(); return true; }
    if (!screens.lettres.hidden) { $("backLettres").click(); return true; }
    return false;
  };
