  // =====================================================================
  //  ENTRAÎNEMENT : un moteur commun (séries, saisie tolérante, écoute, chrono,
  //  répétition espacée, bilan) et des exercices propres à chaque matière.
  //  Pour ajouter une matière : entrainement("id-matière", { titre, intro, modes: [MODE…] })
  //  MODE = { id, nom, emoji, desc, filtres?: [{ id, label, options: [[valeur, libellé]…], defaut? }],
  //           chrono?: secondes, n?: nombre fixe, gen: ctx => [QUESTION…] }
  //  QUESTION = { id (clé de progression), kind: "qcm" | "write" | "multi" | "order", tag, prompt, visual?,
  //               listen?: [[texte, langue]], options?, answer, accept?, lang?, fields?, items?,
  //               sayAns?: [[texte, langue]], ex?: "exemple", note?: "remarque" }
  // =====================================================================
  const TRAIN = {};
  const entrainement = (id, def) => { TRAIN[id] = def; };
  const TR_PROG = "jeux-entrainement-progression", TR_REC = "jeux-entrainement-records", LAST = "jeux-derniere-activite", MYCLASS = "jeux-ma-classe";
  const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const maClasse = () => lsGet(MYCLASS, "");
  const cycleOf = c => !c ? 0 : ["cp", "ce1", "ce2"].includes(c) ? 2 : ["cm1", "cm2", "6e"].includes(c) ? 3 : ["5e", "4e", "3e"].includes(c) ? 4 : 5;
  const setLast = a => lsSet(LAST, Object.assign({ t: Date.now() }, a));

  // ----- Répétition espacée (boîtes de Leitner) : les éléments ratés reviennent plus souvent -----
  let srs = lsGet(TR_PROG, {});
  function srsUpdate(id, res) {
    if (!id) return;
    const s = srs[id] || { b: 0, n: 0, ok: 0 };
    s.n++; if (res === "ok") { s.ok++; s.b = Math.min(5, s.b + 1); } else if (res === "presque") s.b = Math.max(0, s.b - 1); else s.b = 0;
    s.t = Date.now(); srs[id] = s; lsSet(TR_PROG, srs);
  }
  const WEIGHT = [10, 6, 4, 2, 1, 1];
  let REVIEW = null;   // ensemble d'identifiants à réviser (bouton « Réviser maintenant »)
  function srsPick(pool, key, n) {
    if (REVIEW) { const f = pool.filter(x => REVIEW.has(key(x))); if (f.length) pool = f; }
    if (!pool.length) return [];
    const items = pool.map(x => { const s = srs[key(x)]; return { x: x, w: s ? WEIGHT[s.b] : 4 }; }), out = [];
    while (out.length < n && items.length) {
      let r = Math.random() * items.reduce((a, b) => a + b.w, 0), i = 0;
      while (i < items.length - 1 && (r -= items[i].w) > 0) i++;
      out.push(items.splice(i, 1)[0].x);
    }
    while (out.length < n) out.push(P(pool));
    return out;
  }

  // ----- Correction tolérante des réponses écrites -----
  const ARTS = { en: /^(a|an|the|to) /, fr: /^(le|la|les|un|une|des|du|de la|se) |^(l|s|d)'/, es: /^(el|la|los|las|un|una) /,
    it: /^(il|lo|la|i|gli|le|un|uno|una) |^(l|un)'/, pt: /^(o|a|os|as|um|uma) /, de: /^(der|die|das|ein|eine) / };
  const deacc = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  function normAns(s, lang) {
    s = String(s).toLowerCase().replace(/[’`´]/g, "'").replace(/ß/g, "ss").replace(/[.!?¿¡,;:«»"()]/g, " ").replace(/\s+/g, " ").trim();
    const r = ARTS[lang]; if (r) s = s.replace(r, "").trim();
    return s;
  }
  function lev(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  const variants = s => String(s).split("/").map(x => x.replace(/\(.*?\)/g, "").replace(/…/g, "").trim()).filter(Boolean);
  function judge(input, accepts, lang) {
    const u = normAns(input, lang); if (!u) return "faux";
    const A = accepts.map(a => normAns(a, lang)).filter(Boolean);
    if (A.includes(u)) return "ok";
    if (A.some(a => deacc(a) === deacc(u))) return "presque";
    if (A.some(a => { const d = lev(deacc(a), deacc(u)); return a.length >= 4 && (d <= 1 || (a.length >= 8 && d <= 2)); })) return "presque";
    return "faux";
  }
  const numJudge = (input, n) => { const v = parseFloat(String(input).replace(/\s| /g, "").replace(",", ".")); return Math.abs(v - n) < 1e-9 ? "ok" : "faux"; };
  // Options de QCM : la bonne réponse + des pièges distincts tirés d'une liste
  function mkOpts(ans, pool, k) {
    const seen = new Set([normAns(ans)]), out = [ans];
    for (const x of sh(pool)) { const key = normAns(x); if (!seen.has(key)) { seen.add(key); out.push(x); } if (out.length >= (k || 4)) break; }
    return sh(out);
  }
  const VOX = { en: "en-GB", es: "es-ES", it: "it-IT", pt: "pt-PT", de: "de-DE", fr: "fr-FR", tr: "tr-TR" };

  // ----- Séance -----
  let TS = null;
  const trState = {};
  function viewTrain(mid, back) {
    const def = TRAIN[mid], m = MAT(mid);
    st = null; T = null; TS = null; nav = { view: "trainHome" };
    show("cp"); enter("train:" + mid, () => viewTrain(mid));
    const s = trState[mid] || (trState[mid] = { n: 10 });
    cpTitle.textContent = "Entraînement · " + m.nom; cpSub.textContent = "Choisis un exercice";
    cpBody.innerHTML = '<div class="qcard m-head" style="--c:' + m.couleur + '">' + iconHTML(m, "mh-emoji") + '<div><h2>🎯 Entraînement</h2><p>' + def.intro + '</p></div></div>' +
      '<div class="eyebrow">Longueur des séries</div><div class="chips" role="group" aria-label="Nombre de questions">' +
      [10, 20].map(n => '<button type="button" class="fchip" data-len="' + n + '" aria-pressed="' + (s.n === n) + '">' + n + ' questions</button>').join("") + '</div>' +
      '<div class="eyebrow">Exercices</div><div class="mode-grid">' + def.modes.map((md, i) =>
        '<button class="mode-card" type="button" data-i="' + i + '"><span class="mc-emoji" aria-hidden="true">' + md.emoji + '</span><span class="mc-name">' + md.nom + '</span><span class="mc-desc">' + md.desc + '</span>' +
        (md.chrono ? '<span class="pill d2">⏱️ ' + md.chrono + ' s</span>' : md.n ? '<span class="pill">' + md.n + ' questions</span>' : "") + '</button>').join("") + '</div>';
    cpBody.querySelectorAll("[data-len]").forEach(b => b.onclick = () => { s.n = +b.dataset.len; cpBody.querySelectorAll("[data-len]").forEach(x => x.setAttribute("aria-pressed", String(x === b))); });
    cpBody.querySelectorAll(".mode-card").forEach(b => b.onclick = () => { const md = def.modes[+b.dataset.i]; md.filtres ? viewTrainMode(mid, md) : startTrain(mid, md.id); });
    window.scrollTo(0, 0);
  }
  function viewTrainMode(mid, md) {
    const def = TRAIN[mid], m = MAT(mid), s = trState[mid] || (trState[mid] = { n: 10 });
    const f = s["f_" + md.id] || (s["f_" + md.id] = {});
    md.filtres.forEach(F => { if (f[F.id] === undefined) f[F.id] = typeof F.defaut === "function" ? F.defaut() : (F.defaut !== undefined ? F.defaut : F.options[0][0]); });
    nav = { view: "trainMode" }; enter("trainMode:" + mid + ":" + md.id, () => { show("cp"); viewTrainMode(mid, md); });
    cpTitle.textContent = md.emoji + " " + md.nom; cpSub.textContent = "Entraînement · " + m.nom;
    cpBody.innerHTML = '<div class="qcard"><p class="mc-intro">' + md.desc + '</p>' + md.filtres.map(F => '<div class="eyebrow">' + F.label + '</div><div class="chips wrap" role="group" aria-label="' + F.label + '">' +
      F.options.map(o => '<button type="button" class="fchip" data-f="' + F.id + '" data-v="' + o[0] + '" aria-pressed="' + (String(f[F.id]) === String(o[0])) + '">' + o[1] + '</button>').join("") + '</div>').join("") +
      '<p class="muted" id="poolInfo"></p></div><button class="btn" id="goTrain" type="button">Commencer ›</button><button class="link" id="backTrain" type="button">Retour aux exercices</button>';
    const info = () => { const qs = md.gen({ n: 1, f: f, classe: maClasse(), count: true }); $("poolInfo").textContent = typeof qs === "number" ? qs + " éléments dans cette sélection" : ""; };
    cpBody.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
      f[b.dataset.f] = b.dataset.v; cpBody.querySelectorAll('[data-f="' + b.dataset.f + '"]').forEach(x => x.setAttribute("aria-pressed", String(x === b))); info();
    });
    info();
    $("goTrain").onclick = () => startTrain(mid, md.id);
    $("backTrain").onclick = () => { if (!navBack()) viewTrain(mid); };
  }
  function startTrain(mid, modeId, fromQs, review) {
    const def = TRAIN[mid], md = def.modes.find(x => x.id === modeId), s = trState[mid] || (trState[mid] = { n: 10 });
    const f = review ? Object.assign({}, review.f) : s["f_" + md.id] || (s["f_" + md.id] = {});
    (md.filtres || []).forEach(F => { if (f[F.id] === undefined) f[F.id] = typeof F.defaut === "function" ? F.defaut() : (F.defaut !== undefined ? F.defaut : F.options[0][0]); });
    const n = md.chrono ? 80 : md.n || s.n;
    REVIEW = review ? review.ids : null;
    let qs; try { qs = fromQs || md.gen({ n: n, f: f, classe: maClasse(), review: !!review }); } finally { REVIEW = null; }
    // Jamais deux questions sur la même notion dans une série (même élément, ou même question et même réponse)
    if (!fromQs) {
      const vu = new Set(), cle = q => q.id || norm(plain(q.prompt)) + "|" + norm(plain(q.answer));
      const garder = q => { const k = cle(q); if (vu.has(k)) return false; vu.add(k); return true; };
      qs = qs.filter(garder);
      for (let essai = 0; essai < 6 && qs.length < n && !md.n; essai++) {
        REVIEW = review ? review.ids : null;
        try { md.gen({ n: n - qs.length, f: f, classe: maClasse(), review: !!review }).forEach(q => { if (qs.length < n && garder(q)) qs.push(q); }); } finally { REVIEW = null; }
      }
    }
    if (!qs.length) { cpBody.innerHTML = '<p class="lvl-empty">Aucune question pour cette sélection : choisis d\'autres filtres.</p>'; return; }
    setLast({ kind: "train", mid: mid, mode: md.id, label: md.nom, sub: "Entraînement · " + MAT(mid).nom });
    show("cp");
    TS = { mid: mid, md: md, qs: qs, i: 0, ok: 0, presque: 0, log: [], t0: Date.now(), end: md.chrono ? Date.now() + md.chrono * 1000 : 0, retry: !!fromQs };
    if (TS.end) tick();
    renderTrainQ();
  }
  let tickT = null;
  function tick() {
    clearTimeout(tickT);
    if (!TS || !TS.end) return;
    const left = Math.max(0, Math.ceil((TS.end - Date.now()) / 1000)), el = $("trClock");
    if (el) el.textContent = "⏱️ " + left + " s";
    if (left <= 0) { if (nav.view === "trainQ") endTrain(); return; }
    tickT = setTimeout(tick, 250);
  }
  function renderTrainQ() {
    const t = TS, q = t.qs[t.i], m = MAT(t.mid);
    q.st = null;
    nav = { view: "trainQ" }; enter("trainQ", null, true);
    cpTitle.textContent = t.md.emoji + " " + t.md.nom; cpSub.textContent = m.nom + " · " + (t.end ? "série chrono" : "question " + (t.i + 1) + " sur " + t.qs.length);
    const opts = q.kind === "qcm" ? '<div class="opts' + (q.options.some(o => String(o).length > 22) ? " long" : "") + '">' + q.options.map((o, k) => '<button class="opt" type="button" data-k="' + k + '"><span class="kbd" aria-hidden="true">' + (k + 1) + '</span>' + esc(o) + '</button>').join("") + '</div>' : "";
    const write = q.kind === "write" ? '<form class="write" id="wForm" autocomplete="off"><label class="sr" for="wIn">Ta réponse</label><input class="search" id="wIn" type="text" inputmode="' + (q.num ? "decimal" : "text") + '" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Écris ta réponse…" lang="' + (q.lang || "fr") + '"><button class="btn sm" type="submit">Valider</button></form>' : "";
    const multi = q.kind === "multi" ? '<form class="write multi" id="wForm" autocomplete="off">' + q.fields.map((F, k) => '<label class="mf"><span>' + F.label + '</span><input class="search" data-m="' + k + '" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" lang="' + (q.lang || "fr") + '"></label>').join("") + '<button class="btn sm" type="submit">Valider</button></form>' : "";
    const order = q.kind === "order" ? '<ol class="order" id="ordList">' + q.items.map((it, k) => orderLi(it, k, q.items.length)).join("") + '</ol><button class="btn sm" id="ordOk" type="button">Valider l\'ordre</button>' : "";
    cpBody.innerHTML = (t.end ? '<div class="stats"><span id="trClock" class="clock">⏱️</span><span>✓ ' + t.ok + ' bonne' + (t.ok > 1 ? "s" : "") + ' réponse' + (t.ok > 1 ? "s" : "") + '</span></div>'
      : '<div class="bar"><i style="width:' + (t.i / t.qs.length * 100) + '%"></i></div><div class="stats"><span>Question ' + (t.i + 1) + ' / ' + t.qs.length + '</span><span>✓ ' + t.ok + (t.presque ? ' · ≈ ' + t.presque : "") + '</span></div>') +
      '<div class="qcard"><div class="pills"><span class="pill">' + q.tag + '</span></div>' +
      (q.visual ? '<div class="visual big" aria-hidden="true">' + q.visual + '</div>' : "") + '<div class="q">' + q.prompt + '</div>' +
      ((q.listen || TTS) && TTS ? '<div class="tools"><button class="listen" id="trListen" type="button">🔊 ' + (q.listen ? "Réécouter" : "Écouter") + '</button></div>' : (q.listen ? '<p class="muted">La synthèse vocale n\'est pas disponible sur cet appareil.</p>' : "")) +
      opts + write + multi + order + '<div class="fb" id="trFb" aria-live="polite"></div><div class="exp" id="trExp" hidden></div><div class="actions" id="trAct"></div></div>';
    const speakQ = () => say(q.listen || [[plain(q.prompt), "fr-FR"]], true);
    if (TTS && $("trListen")) $("trListen").onclick = speakQ;
    if (q.listen) speakQ();
    cpBody.querySelectorAll(".opt").forEach(b => b.onclick = () => trAnswer(+b.dataset.k));
    if ($("wForm")) {
      $("wForm").onsubmit = e => { e.preventDefault(); trAnswer(q.kind === "multi" ? [...cpBody.querySelectorAll("[data-m]")].map(i => i.value) : $("wIn").value); };
      const first = cpBody.querySelector("#wIn, [data-m]"); if (first) first.focus({ preventScroll: true });
    }
    if (q.kind === "order") bindOrder(q);
    if (t.end) tick();
  }
  const orderLi = (it, k, n) => '<li class="ord-item"><span class="ord-txt">' + it.label + '</span><span class="ord-btns"><button type="button" class="mini" data-up="' + k + '" aria-label="Monter « ' + plain(it.label) + ' »"' + (k === 0 ? " disabled" : "") + '>↑</button><button type="button" class="mini" data-down="' + k + '" aria-label="Descendre « ' + plain(it.label) + ' »"' + (k === n - 1 ? " disabled" : "") + '>↓</button></span></li>';
  function bindOrder(q) {
    const paint = focusSel => {
      $("ordList").innerHTML = q.items.map((it, k) => orderLi(it, k, q.items.length)).join("");
      $("ordList").querySelectorAll("[data-up]").forEach(b => b.onclick = () => { const k = +b.dataset.up; [q.items[k - 1], q.items[k]] = [q.items[k], q.items[k - 1]]; paint('[data-up="' + (k - 1) + '"]'); });
      $("ordList").querySelectorAll("[data-down]").forEach(b => b.onclick = () => { const k = +b.dataset.down; [q.items[k + 1], q.items[k]] = [q.items[k], q.items[k + 1]]; paint('[data-down="' + (k + 1) + '"]'); });
      if (focusSel) { const b = $("ordList").querySelector(focusSel); if (b && !b.disabled) b.focus(); }
    };
    paint();
    $("ordOk").onclick = () => trAnswer(q.items.map(x => x.key));
  }
  function trAnswer(v) {
    const t = TS, q = t.qs[t.i]; if (!q || q.st) return;
    let res;
    if (q.kind === "qcm") res = q.options[v] === q.answer ? "ok" : "faux";
    else if (q.kind === "write") { if (!String(v).trim()) return; res = q.num !== undefined ? numJudge(v, q.num) : judge(v, q.accept || variants(q.answer), q.lang); }
    else if (q.kind === "multi") {
      if (v.every(x => !String(x).trim())) return;
      const r = q.fields.map((F, k) => judge(v[k], F.accept || variants(F.answer), q.lang));
      res = r.every(x => x === "ok") ? "ok" : r.every(x => x !== "faux") ? "presque" : "faux";
      cpBody.querySelectorAll("[data-m]").forEach((inp, k) => { inp.classList.add(r[k] === "ok" ? "good" : r[k] === "presque" ? "close" : "bad"); inp.disabled = true; });
    } else if (q.kind === "order") res = v.every((x, i) => x === q.right[i]) ? "ok" : "faux";
    q.st = res; q.given = v;
    if (res === "ok") t.ok++; else if (res === "presque") t.presque++;
    t.log.push({ q: q, res: res });
    srsUpdate(q.id, res);
    if (q.kind === "qcm") cpBody.querySelectorAll(".opt").forEach((b, k) => { b.disabled = true; if (q.options[k] === q.answer) b.classList.add("right"); else if (k === v) b.classList.add("wrong"); });
    if (q.kind === "write") { const i = $("wIn"); i.disabled = true; i.classList.add(res === "ok" ? "good" : res === "presque" ? "close" : "bad"); }
    if (q.kind === "order") { cpBody.querySelectorAll("#ordList button").forEach(b => b.disabled = true); $("ordOk").hidden = true; }
    const wf = $("wForm"); if (wf) wf.querySelectorAll("button").forEach(b => b.hidden = true);
    const msg = res === "ok" ? P(["Bravo !", "Exact !", "Parfait !", "Bien joué !"]) : res === "presque" ? "Presque ! Attention à l'orthographe (ou aux accents)." : "Pas tout à fait… Regarde la bonne réponse.";
    $("trFb").textContent = msg; $("trFb").className = "fb " + res;
    const e = $("trExp"); e.hidden = false;
    e.innerHTML = '<b>Réponse :</b> ' + (q.kind === "qcm" ? esc(q.answer) : q.answer) + (q.sayAns && TTS ? ' <button class="mini" id="sayAns" type="button" aria-label="Écouter la réponse">🔊</button>' : "") +
      (q.ex ? '<div class="ex">💬 ' + q.ex + '</div>' : "") + (q.note ? '<div class="note">' + q.note + '</div>' : "");
    if ($("sayAns")) $("sayAns").onclick = () => say(q.sayAns, true);
    if (q.sayAns) say([[res === "ok" ? "Bravo !" : res === "presque" ? "Presque !" : "La bonne réponse :", "fr-FR"]].concat(q.sayAns));
    else say(msg);
    vibrate(res === "ok" ? 20 : [30, 40, 30]);
    const last = t.end ? Date.now() >= t.end : t.i + 1 >= t.qs.length;
    const b = document.createElement("button"); b.className = "btn"; b.id = "trNext"; b.type = "button";
    b.textContent = last ? "Voir le bilan ›" : "Question suivante ›";
    b.onclick = trNext; $("trAct").appendChild(b);
    if (t.end) setTimeout(() => { if (TS === t && t.qs[t.i] === q && res === "ok") trNext(); }, 700);
    else b.focus({ preventScroll: true });
  }
  function trNext() {
    const t = TS; if (!t) return;
    stopSay(); t.i++;
    if ((t.end && Date.now() >= t.end) || t.i >= t.qs.length) return endTrain();
    renderTrainQ();
  }
  function endTrain() {
    const t = TS; if (!t) return;
    clearTimeout(tickT);
    const n = t.log.length, pts = t.ok + t.presque / 2, m = MAT(t.mid);
    nav = { view: "trainEnd" }; enter("trainEnd", null, true);
    if (!t.counted) { t.counted = 1; bump("series"); }
    let rec = "";
    if (t.end) {
      const R = lsGet(TR_REC, {}), k = t.mid + "|" + t.md.id, best = R[k] || 0;
      if (t.ok > best) { R[k] = t.ok; lsSet(TR_REC, R); rec = '<p class="badge star">🏅 Nouveau record : ' + t.ok + ' bonnes réponses !</p>'; }
      else rec = '<p class="muted">Ton record : ' + best + ' bonnes réponses.</p>';
    }
    const miss = t.log.filter(x => x.res !== "ok");
    const note = n ? Math.round(pts / n * 200) / 10 : 0;
    const lvl = t.md.niveau ? t.md.niveau(pts, n) : "";
    const msg = !n ? "Le temps est écoulé !" : pts / n >= 0.9 ? "Excellent, c'est maîtrisé !" : pts / n >= 0.7 ? "Très bien, continue comme ça !" : pts / n >= 0.5 ? "C'est un bon début : on revoit les erreurs ?" : "Courage : refais une série, les mots ratés reviendront plus souvent.";
    cpTitle.textContent = t.md.emoji + " " + t.md.nom; cpSub.textContent = m.nom + " · bilan";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + String(pts).replace(".", ",") + '<small> / ' + n + '</small></div>' +
      (t.end ? '<p class="muted">en ' + t.md.chrono + ' secondes</p>' + rec : '<p class="muted">soit ' + String(note).replace(".", ",") + ' / 20' + (t.presque ? ' · ' + t.presque + ' réponse' + (t.presque > 1 ? "s" : "") + ' « presque » (½ point)' : "") + '</p>') +
      (lvl ? '<div class="lvl-result">' + lvl + '</div>' : "") + '<div class="q">' + msg + '</div></div>' +
      '<div class="qcard recap"><h3>À revoir</h3>' + (miss.length ? '<div class="recap-box todo"><ul>' + miss.map(x => '<li>' + plain(x.q.prompt) + ' → <b>' + x.q.answer + '</b>' +
        (x.q.sayAns && TTS ? ' <button class="mini" type="button" data-say="' + t.log.indexOf(x) + '" aria-label="Écouter">🔊</button>' : "") + '</li>').join("") + '</ul></div>' : '<div class="recap-box ok"><p>Aucune erreur : bravo !</p></div>') + '</div>' +
      (miss.length ? '<button class="btn" id="trRetry" type="button">Revoir mes erreurs (' + miss.length + ')</button>' : "") +
      '<button class="btn' + (miss.length ? " alt" : "") + '" id="trAgain" type="button">Nouvelle série</button><button class="link" id="trBack" type="button">Retour aux exercices</button>';
    cpBody.querySelectorAll("[data-say]").forEach(b => b.onclick = () => say(t.log[+b.dataset.say].q.sayAns, true));
    if ($("trRetry")) $("trRetry").onclick = () => startTrain(t.mid, t.md.id, sh(miss.map(x => Object.assign({}, x.q, { st: null, options: x.q.options ? sh(x.q.options) : x.q.options, items: x.q.items ? sh(x.q.items) : x.q.items }))));
    $("trAgain").onclick = () => startTrain(t.mid, t.md.id);
    $("trBack").onclick = () => { TS = null; viewTrain(t.mid); };
    say("Bilan : " + String(pts).replace(".", ",") + " sur " + n + ". " + msg);
    window.scrollTo(0, 0);
  }
  document.addEventListener("keydown", e => {
    if (screens.cp.hidden || e.ctrlKey || e.metaKey || e.altKey || !TS || nav.view !== "trainQ") return;
    const q = TS.qs[TS.i], tag = document.activeElement.tagName;
    if (!q.st && q.kind === "qcm" && /^[1-9]$/.test(e.key) && q.options[+e.key - 1] !== undefined) { e.preventDefault(); trAnswer(+e.key - 1); }
    else if (q.st && (e.key === "Enter" || e.key === "ArrowRight") && tag !== "BUTTON") { e.preventDefault(); trNext(); }
  });

  // ===== Banques de données décodées =====
  const lines = s => s.trim().split("\n").map(l => l.split("|"));
  const THEMES = { act: "Actions", anim: "Animaux", comm: "Communication", corps: "Corps et santé", coul: "Couleurs et formes", desc: "Descriptions", ecole: "École", espace: "Lieux et directions",
    loisir: "Loisirs et sports", maison: "Maison", mots: "Petits mots", nat: "Nature et météo", nb: "Nombres et quantités", nour: "Nourriture", pens: "Pensée", pers: "Personnes et famille",
    sent: "Sentiments", soc: "Société", temps: "Temps et calendrier", trav: "Travail et argent", ville: "Ville et transports" };
  const CATS = { n: "nom", v: "verbe", adj: "adjectif", adv: "adverbe", pron: "pronom", det: "déterminant", prep: "préposition", conj: "conjonction", num: "nombre", int: "interjection" };
  const EN = lines(EN_WORDS).map((f, i) => ({ w: f[0], fr: f[1], cat: f[2], th: f[3], pl: f[4] || "", em: f[5] || "", ex: f[6] || "", r: i + 1 }));
  const EMOJI_FR = {};
  EN.forEach(x => { if (x.em) variants(x.fr).forEach(v => { if (!EMOJI_FR[v]) EMOJI_FR[v] = x.em; }); });
  const EN_IRRV = lines(EN_IRR).map(f => ({ b: f[0], p: f[1], pp: f[2], fr: f[3], ess: f[4] === "1" }));
  const LVT = lines(LV_TABLE);
  function lvWords(col, gcol, rcol, de) {
    const map = new Map();
    LVT.forEach(f => {
      const w = f[col]; if (!w) return;
      const prev = map.get(w), fr = f[0];
      if (prev) { if (!variants(prev.fr).includes(fr.replace(/\s*\(.*?\)/, ""))) prev.fr += "/" + fr; return; }
      map.set(w, { w: w, fr: fr, cat: f[1], th: f[2], g: f[gcol] || "", pl: de ? f[11] || "" : "", rk: +f[rcol] || 99999, em: EMOJI_FR[fr.replace(/\s*\(.*?\)/, "")] || "" });
    });
    return [...map.values()].sort((a, b) => a.rk - b.rk).map((x, i) => Object.assign(x, { r: i + 1 }));
  }
  const LV = { es: lvWords(3, 4, 12), it: lvWords(5, 6, 13), pt: lvWords(7, 8, 14), de: lvWords(9, 10, 15, true) };

  // ===== Vocabulaire de langue : exercices communs (QCM dans les deux sens, écriture, écoute, dictée, images) =====
  const PALIERS = [["1", "1 – 100"], ["2", "101 – 250"], ["3", "251 – 500"], ["4", "501 – 1000"], ["5", "Bonus 1001 +"], ["0", "Tous"]];
  const PAL_R = { 1: [1, 100], 2: [101, 250], 3: [251, 500], 4: [501, 1000], 5: [1001, 99999], 0: [1, 99999] };
  const palierAuto = () => { const c = cycleOf(maClasse()); return c <= 3 ? "1" : c === 4 ? "2" : "3"; };
  const themeOpts = list => [["", "Tous"]].concat(Object.keys(THEMES).filter(k => list.some(x => x.th === k)).map(k => [k, THEMES[k]]));
  const catOpts = list => [["", "Toutes"]].concat(Object.keys(CATS).filter(k => list.some(x => x.cat === k)).map(k => [k, CATS[k]]));
  const TYPES_VOC = [["mix", "🎲 Mélange"], ["qcm1", "QCM langue → français"], ["qcm2", "QCM français → langue"], ["ecrire", "✍️ Écrire le mot"], ["ecoute", "🎧 Écouter et choisir"], ["dictee", "🎧 Écouter et écrire"], ["images", "🖼️ Images"]];
  function vocFilter(list, f, maxPal) {
    const R = PAL_R[f.pal] || PAL_R[0];
    return list.filter(x => x.r >= R[0] && x.r <= Math.min(R[1], maxPal || 99999) && (!f.th || x.th === f.th) && (!f.cat || x.cat === f.cat));
  }
  const artEn = w => /^(hour|honest)/i.test(w) || (/^[aeiou]/i.test(w) && !/^(uni|use|eu|one|usu)/i.test(w)) ? "an" : "a";
  function vocQ(L, x, type, list, nom, voc) {
    // Pièges : jamais un mot qui partage une traduction avec la bonne réponse (ex. « sur » = on / upon)
    const fv = new Set(variants(x.fr)), syn = y => variants(y.fr).some(t => fv.has(t));
    const v = VOX[L], same = list.filter(y => y !== x && y.cat === x.cat && !syn(y)), others = same.length >= 3 ? same : list.filter(y => y !== x && !syn(y));
    const acceptSyn = voc.accept(x).concat(...list.filter(y => y !== x && syn(y)).map(voc.accept));
    const disp = voc.disp(x), sayW = [[voc.say(x), v]], frMain = x.fr.replace(/\//g, " / ");
    const base = { id: L + ":" + x.w, sayAns: sayW, ex: x.ex || "", note: voc.note(x) };
    const types = ["qcm1", "qcm2", "ecrire"].concat(TTS ? ["ecoute", "dictee"] : []).concat(x.em ? ["images"] : []);
    if (type === "mix") type = P(types);
    if ((type === "ecoute" || type === "dictee") && !TTS) type = "qcm1";
    if (type === "images" && !x.em) type = "qcm2";
    if (type === "qcm1") return Object.assign(base, { kind: "qcm", tag: "QCM · " + nom + " → français", prompt: "Que veut dire « <b lang=\"" + L + "\">" + disp + "</b> » ?", options: mkOpts(frMain, others.map(y => y.fr.replace(/\//g, " / "))), answer: frMain });
    if (type === "qcm2") return Object.assign(base, { kind: "qcm", tag: "QCM · français → " + nom, prompt: "Comment dit-on « <b>" + frMain + "</b> » en " + nom + " ?", options: mkOpts(disp, others.map(voc.disp)), answer: disp });
    if (type === "ecrire") return Object.assign(base, { kind: "write", lang: L, tag: "✍️ Écris en " + nom, prompt: "Écris en " + nom + " : « <b>" + frMain + "</b> » <small>(" + (CATS[x.cat] || "") + ")</small>", answer: disp, accept: acceptSyn });
    if (type === "ecoute") return Object.assign(base, { kind: "qcm", tag: "🎧 Écoute", listen: sayW, prompt: "Écoute le mot, puis choisis sa traduction.", options: mkOpts(frMain, others.map(y => y.fr.replace(/\//g, " / "))), answer: frMain, note: "Mot entendu : <b lang=\"" + L + "\">" + disp + "</b>. " + base.note });
    if (type === "dictee") return Object.assign(base, { kind: "write", lang: L, tag: "🎧 Dictée", listen: sayW, prompt: "Écoute le mot et écris-le en " + nom + ".", answer: disp, accept: voc.accept(x) });
    return Object.assign(base, { kind: P([0, 1]) ? "qcm" : "write", lang: L, tag: "🖼️ Image", visual: x.em, prompt: "Quel mot " + nom + " correspond à cette image ?", options: mkOpts(disp, others.map(voc.disp)), answer: disp, accept: voc.accept(x) });
  }
  const fixListen = q => q;
  function vocabMode(L, nom, list, voc) {
    return { id: "voc", nom: "Vocabulaire", emoji: "📚", desc: "Les mots les plus fréquents : QCM dans les deux sens, écriture, écoute, dictée et images. Les mots ratés reviennent plus souvent.",
      filtres: [{ id: "type", label: "Type d'exercice", options: TYPES_VOC.filter(o => TTS || !/ecoute|dictee/.test(o[0])) },
        { id: "pal", label: "Palier de fréquence", options: PALIERS.filter(p => list.some(x => x.r >= PAL_R[p[0]][0] && x.r <= PAL_R[p[0]][1])), defaut: palierAuto },
        { id: "th", label: "Thème", options: themeOpts(list) }, { id: "cat", label: "Catégorie", options: catOpts(list) }],
      gen: ctx => {
        let pool = vocFilter(list, ctx.f);
        if (ctx.f.type === "images") pool = pool.filter(x => x.em);
        if (ctx.count) return pool.length;
        if (pool.length < 2) pool = list.slice(0, 100);
        return srsPick(pool, x => L + ":" + x.w, ctx.n).map(x => fixListen(vocQ(L, x, ctx.f.type, list, nom, voc)));
      } };
  }

  // ===== ANGLAIS =====
  const EN_UNCOUNT = /^(news|information|advice|evidence|equipment|money|water|music|knowledge|health|research|traffic|weather|stuff|freedom|peace|safety|justice|nature|education|energy|management|politics|fun|luck|bread|milk|rice|sugar|salt|meat|cheese|coffee|tea|air|blood|gold|silver|iron|oil|gas|wood|software|data|media|police|people|clothes|series|species|fish|art|history|science|food|love|life|death|hair|growth|space|content|culture|fashion|heat|ice|snow|rain|smoke|plastic|metal|glass|paper|chocolate|cream|fruit|wine|beauty|joy|fear|pain|help|work|homework|progress|access|insurance|income|security|transport|production|construction|communication|technology|internet|television|baby)$/;
  function enPlural(x) {
    if (x.pl) return x.pl;
    const w = x.w;
    if (/(s|x|z|ch|sh)$/.test(w)) return w + "es";
    if (/[^aeiou]y$/.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  const EN_VOC = { disp: x => x.w, say: x => x.w, accept: x => [x.w], note: x => (x.pl ? "Pluriel irrégulier : " + x.w + " → <b>" + x.pl + "</b>. " : "") + "<small>Rang de fréquence : n° " + x.r + " · " + (CATS[x.cat] || "") + " · " + (THEMES[x.th] || "") + "</small>" };
  const irrOpts = [["ess", "Les essentiels"], ["all", "Tous les verbes (" + EN_IRRV.length + ")"]];
  const irrPool = f => f.set === "all" ? EN_IRRV : EN_IRRV.filter(v => v.ess);
  const edForm = b => b.endsWith("e") ? b + "d" : /[^aeiou]y$/.test(b) ? b.slice(0, -1) + "ied" : b + "ed";
  function irrQ(v, kind) {
    const base = { id: "irr:" + v.b, lang: "en", sayAns: [[v.b + ", " + variants(v.p).join(" or ") + ", " + variants(v.pp).join(" or "), "en-GB"]], note: "<b>" + v.b + " – " + v.p.replace("/", " ou ") + " – " + v.pp.replace("/", " ou ") + "</b> : " + v.fr };
    const forms = [["base verbale", v.b], ["prétérit", v.p], ["participe passé", v.pp]];
    if (kind === "trois") return Object.assign(base, { kind: "multi", tag: "✍️ Les trois formes", prompt: "Écris les trois formes du verbe qui veut dire « <b>" + v.fr + "</b> ».", fields: forms.map(F => ({ label: F[0], answer: F[1] })), answer: v.b + " – " + v.p + " – " + v.pp });
    const k = R(1, 2), shown = forms.map((F, i) => i === k ? "<b>___</b>" : F[1].replace("/", " / ")).join(" – ");
    if (kind === "qcm") {
      const ans = forms[k][1].split("/")[0], bad = [edForm(v.b), forms[3 - k] ? forms[3 - k][1].split("/")[0] : v.b, v.b, P(EN_IRRV.filter(y => y !== v))[k === 1 ? "p" : "pp"].split("/")[0]];
      return Object.assign(base, { kind: "qcm", tag: "QCM · " + forms[k][0], prompt: "Quel est le <b>" + forms[k][0] + "</b> de « " + v.b + " » (" + v.fr + ") ?", options: mkOpts(ans, bad), answer: ans });
    }
    return Object.assign(base, { kind: "write", tag: "✍️ Forme manquante · " + forms[k][0], prompt: shown + "<br><small>(" + v.fr + ")</small>", answer: forms[k][1].replace("/", " / "), accept: variants(forms[k][1]) });
  }
  entrainement("anglais", { intro: "Les 1000 mots les plus fréquents, les verbes irréguliers et un test de niveau.", modes: [
    vocabMode("en", "anglais", EN, EN_VOC),
    { id: "plur", nom: "Singulier / pluriel", emoji: "👥", desc: "a bird → birds, a child → children : les pluriels réguliers et irréguliers.", filtres: [{ id: "pal", label: "Palier", options: PALIERS, defaut: palierAuto }],
      gen: ctx => {
        const pool = vocFilter(EN, ctx.f).filter(x => x.cat === "n" && !EN_UNCOUNT.test(x.w) && /^[a-z]+$/.test(x.w));
        if (ctx.count) return pool.length;
        const irr = EN.filter(x => x.cat === "n" && x.pl && x.pl !== x.w);
        return srsPick(pool.concat(irr.filter(x => !pool.includes(x))), x => "plur:" + x.w, ctx.n).map(x => {
          const pl = enPlural(x), fr = x.fr.split("/")[0], base = { id: "plur:" + x.w, sayAns: [[artEn(x.w) + " " + x.w + ", " + pl, "en-GB"]], note: x.pl ? "Pluriel irrégulier à apprendre par cœur." : /ies$/.test(pl) ? "Consonne + y → -ies." : /es$/.test(pl) ? "Après s, x, z, ch, sh → -es." : "Règle générale : on ajoute -s.", visual: x.em };
          if (P([0, 1])) return Object.assign(base, { kind: "write", lang: "en", tag: "✍️ Pluriel", prompt: "Singulier : <b>" + artEn(x.w) + " " + x.w + "</b> (" + fr + ")<br>Écris le pluriel.", answer: pl, accept: [pl] });
          return Object.assign(base, { kind: "qcm", tag: "QCM · pluriel", prompt: "Quel est le pluriel de « <b>" + x.w + "</b> » (" + fr + ") ?", options: mkOpts(pl, [x.w + "s", x.w + "es", x.w.replace(/y$/, "ies"), pl + "s", x.w]), answer: pl });
        });
      } },
    { id: "irr", nom: "Verbes irréguliers", emoji: "🔁", desc: "Forme manquante, QCM ou les trois formes à écrire.", filtres: [{ id: "kind", label: "Exercice", options: [["mix", "🎲 Mélange"], ["manque", "Forme manquante"], ["qcm", "QCM"], ["trois", "Les trois formes"]] }, { id: "set", label: "Verbes", options: irrOpts }],
      gen: ctx => { const pool = irrPool(ctx.f); if (ctx.count) return pool.length; return srsPick(pool, v => "irr:" + v.b, ctx.n).map(v => irrQ(v, ctx.f.kind === "mix" ? P(["manque", "qcm", "trois"]) : ctx.f.kind)); } },
    { id: "irrChrono", nom: "Série chrono : verbes", emoji: "⏱️", chrono: 60, desc: "Un maximum de formes justes en 60 secondes. Bats ton record !", filtres: [{ id: "set", label: "Verbes", options: irrOpts }],
      gen: ctx => { const pool = irrPool(ctx.f); if (ctx.count) return pool.length; return srsPick(pool, v => "irr:" + v.b, ctx.n).map(v => irrQ(v, "qcm")); } },
    { id: "niveau", nom: "Test de niveau", emoji: "📈", n: 20, desc: "20 questions de difficulté croissante (vocabulaire puis verbes) et une note sur 20.",
      gen: () => {
        const tiers = [[1, 100, "qcm1"], [101, 250, "qcm1"], [251, 500, "qcm2"], [501, 1000, "ecrire"]], out = [];
        tiers.forEach((T, i) => sh(EN.filter(x => x.r >= T[0] && x.r <= T[1] && x.cat !== "det" && x.cat !== "pron")).slice(0, 4).forEach(x => out.push(fixListen(vocQ("en", x, i === 3 ? P(["ecrire", "qcm2"]) : T[2], EN, "anglais", EN_VOC)))));
        sh(EN_IRRV.filter(v => v.ess)).slice(0, 2).forEach(v => out.push(irrQ(v, "qcm")));
        sh(EN_IRRV.filter(v => !v.ess)).slice(0, 2).forEach(v => out.push(irrQ(v, "manque")));
        return out;
      },
      niveau: (pts, n) => { const s = pts / n * 20; return "<b>Ton niveau estimé :</b> " + (s < 6 ? "débutant — commence par le palier 1 – 100." : s < 11 ? "élémentaire — entraîne-toi sur les paliers 101 – 250." : s < 16 ? "intermédiaire — attaque le palier 251 – 500 et les verbes." : "avancé — vise les 1000 mots et tous les verbes irréguliers !"); } }
  ] });

  // ===== ESPAGNOL, ITALIEN, PORTUGAIS, ALLEMAND =====
  const ART = {
    // « el agua », « el hambre » : noms féminins commençant par un a tonique
    es: x => x.g === "m" ? "el" : x.g === "f" ? (/^(agua|hambre)$/.test(x.w) ? "el" : "la") : x.g === "mp" ? "los" : x.g === "fp" ? "las" : "",
    it: x => { const w = x.w.toLowerCase(), vow = /^[aeiouàèéìòù]/.test(w), lo = /^(s[^aeiou]|z|gn|ps|x|y)/.test(w);
      return x.g === "m" ? (vow ? "l'" : lo ? "lo" : "il") : x.g === "f" ? (vow ? "l'" : "la") : x.g === "mp" ? (vow || lo ? "gli" : "i") : x.g === "fp" ? "le" : ""; },
    pt: x => ({ m: "o", f: "a", mp: "os", fp: "as" })[x.g] || "",
    de: x => ({ m: "der", f: "die", n: "das", pl: "die" })[x.g] || ""
  };
  const withArt = (L, x) => { const a = x.cat === "n" ? ART[L](x) : ""; return a ? (a.endsWith("'") ? a + x.w : a + " " + x.w) : x.w; };
  const lvVoc = L => ({ disp: x => withArt(L, x), say: x => withArt(L, x), accept: x => [x.w, withArt(L, x)].concat(x.w.includes("/") ? variants(x.w) : []),
    note: x => (L === "de" && x.cat === "n" && x.pl ? "Pluriel : <b>" + (x.pl === "-" ? "pas de pluriel courant" : "die " + x.pl) + "</b>. " : "") + "<small>" + (CATS[x.cat] || "") + " · " + (THEMES[x.th] || "") + "</small>" });
  // Conjugaison du présent : régulière (générée) et irrégulière (tables)
  const CONJ_LV = {
    es: { pron: ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos / ellas"], end: { ar: "o as a amos áis an", er: "o es e emos éis en", ir: "o es e imos ís en" },
      reg: "hablar trabajar estudiar escuchar mirar bailar cantar comprar llegar tomar caminar nadar cocinar ayudar viajar comer beber aprender leer correr vender responder creer vivir escribir abrir recibir decidir subir",
      irr: { ser: "soy eres es somos sois son", estar: "estoy estás está estamos estáis están", tener: "tengo tienes tiene tenemos tenéis tienen", ir: "voy vas va vamos vais van", hacer: "hago haces hace hacemos hacéis hacen",
        poder: "puedo puedes puede podemos podéis pueden", querer: "quiero quieres quiere queremos queréis quieren", decir: "digo dices dice decimos decís dicen", venir: "vengo vienes viene venimos venís vienen",
        saber: "sé sabes sabe sabemos sabéis saben", dar: "doy das da damos dais dan", ver: "veo ves ve vemos veis ven", poner: "pongo pones pone ponemos ponéis ponen", salir: "salgo sales sale salimos salís salen",
        conocer: "conozco conoces conoce conocemos conocéis conocen", pedir: "pido pides pide pedimos pedís piden", dormir: "duermo duermes duerme dormimos dormís duermen", jugar: "juego juegas juega jugamos jugáis juegan",
        pensar: "pienso piensas piensa pensamos pensáis piensan", volver: "vuelvo vuelves vuelve volvemos volvéis vuelven", empezar: "empiezo empiezas empieza empezamos empezáis empiezan", oír: "oigo oyes oye oímos oís oyen",
        traer: "traigo traes trae traemos traéis traen", seguir: "sigo sigues sigue seguimos seguís siguen", encontrar: "encuentro encuentras encuentra encontramos encontráis encuentran", preferir: "prefiero prefieres prefiere preferimos preferís prefieren" } },
    it: { pron: ["io", "tu", "lui / lei", "noi", "voi", "loro"], end: { are: "o i a iamo ate ano", ere: "o i e iamo ete ono", ire: "o i e iamo ite ono", isc: "isco isci isce iamo ite iscono" },
      reg: "parlare lavorare abitare ascoltare guardare cantare ballare comprare amare arrivare entrare tornare nuotare aspettare vendere prendere scrivere leggere credere vedere ripetere chiudere rispondere correre dormire partire aprire sentire offrire finire:isc capire:isc preferire:isc pulire:isc",
      irr: { essere: "sono sei è siamo siete sono", avere: "ho hai ha abbiamo avete hanno", andare: "vado vai va andiamo andate vanno", fare: "faccio fai fa facciamo fate fanno", dire: "dico dici dice diciamo dite dicono",
        venire: "vengo vieni viene veniamo venite vengono", potere: "posso puoi può possiamo potete possono", volere: "voglio vuoi vuole vogliamo volete vogliono", dovere: "devo devi deve dobbiamo dovete devono",
        sapere: "so sai sa sappiamo sapete sanno", stare: "sto stai sta stiamo state stanno", dare: "do dai dà diamo date danno", uscire: "esco esci esce usciamo uscite escono", bere: "bevo bevi beve beviamo bevete bevono",
        rimanere: "rimango rimani rimane rimaniamo rimanete rimangono" } },
    pt: { pron: ["eu", "tu", "ele / ela", "nós", "vós", "eles / elas"], end: { ar: "o as a amos ais am", er: "o es e emos eis em", ir: "o es e imos is em" },
      reg: "falar trabalhar estudar morar comprar cantar dançar nadar viajar andar chegar comer beber aprender vender correr escrever viver partir abrir decidir assistir dividir",
      irr: { ser: "sou és é somos sois são", estar: "estou estás está estamos estais estão", ter: "tenho tens tem temos tendes têm", ir: "vou vais vai vamos ides vão", fazer: "faço fazes faz fazemos fazeis fazem",
        poder: "posso podes pode podemos podeis podem", querer: "quero queres quer queremos quereis querem", dizer: "digo dizes diz dizemos dizeis dizem", ver: "vejo vês vê vemos vedes veem", vir: "venho vens vem vimos vindes vêm",
        dar: "dou dás dá damos dais dão", saber: "sei sabes sabe sabemos sabeis sabem", ler: "leio lês lê lemos ledes leem", "pôr": "ponho pões põe pomos pondes põem", dormir: "durmo dormes dorme dormimos dormis dormem" } }
  };
  function conjTable(L, inf) {
    const C = CONJ_LV[L]; if (C.irr[inf]) return C.irr[inf].split(" ");
    const e = C.reg.split(" ").find(v => v.split(":")[0] === inf), kind = e && e.split(":")[1], n = L === "it" ? 3 : 2;
    return C.end[kind || inf.slice(-n)].split(" ").map(x => inf.slice(0, -n) + x);
  }
  function conjMode(L, nom) {
    const C = CONJ_LV[L], regs = C.reg.split(" ").map(v => v.split(":")[0]), irrs = Object.keys(C.irr), frOf = inf => { const x = LV[L].find(y => y.w === inf || variants(y.w).includes(inf)); return x ? " (" + x.fr.split("/")[0] + ")" : ""; };
    return { id: "conj", nom: "Conjugaison du présent", emoji: "🔤", desc: "Verbes réguliers et irréguliers au présent : écris la bonne forme.", filtres: [{ id: "set", label: "Verbes", options: [["irr", "Irréguliers"], ["reg", "Réguliers"], ["all", "Tous"]] }, { id: "kind", label: "Exercice", options: [["mix", "🎲 Mélange"], ["write", "✍️ Écrire"], ["qcm", "QCM"]] }],
      gen: ctx => {
        const pool = ctx.f.set === "irr" ? irrs : ctx.f.set === "reg" ? regs : irrs.concat(regs); if (ctx.count) return pool.length;
        return srsPick(pool, v => L + "conj:" + v, ctx.n).map(inf => {
          const T = conjTable(L, inf), i = R(0, 5), ans = T[i], kind = ctx.f.kind === "mix" ? P(["write", "qcm"]) : ctx.f.kind;
          const base = { id: L + "conj:" + inf, lang: L, sayAns: [[C.pron[i].split(" / ")[0] + " " + ans, VOX[L]]], note: "<b>" + inf + "</b> au présent : " + C.pron.map((p, k) => p + " <b>" + T[k] + "</b>").join(", ") + "." };
          const prompt = "Conjugue <b>" + inf + "</b>" + frOf(inf) + " au présent :<br><span lang=\"" + L + "\">" + C.pron[i] + " ___</span>";
          if (kind === "qcm") return Object.assign(base, { kind: "qcm", tag: "QCM · présent", prompt: prompt, options: mkOpts(ans, T.filter((x, k) => k !== i).concat(conjTable(L, P(pool.filter(v => v !== inf))))), answer: ans });
          return Object.assign(base, { kind: "write", tag: "✍️ Présent", prompt: prompt, answer: ans, accept: [ans] });
        });
      } };
  }
  function artMode(L, nom, opts) {
    return { id: "art", nom: L === "de" ? "der, die, das" : "Les articles", emoji: "🏷️", desc: L === "de" ? "Masculin (der), féminin (die) ou neutre (das) ?" : "Choisis le bon article défini devant chaque nom.",
      filtres: [{ id: "pal", label: "Palier", options: PALIERS.filter(p => p[0] !== "4" && p[0] !== "5"), defaut: "0" }],
      gen: ctx => {
        const pool = vocFilter(LV[L], ctx.f).filter(x => x.cat === "n" && ART[L](x) && (L !== "de" || x.g !== "pl") && !/\s/.test(x.w)); if (ctx.count) return pool.length;
        return srsPick(pool, x => L + "art:" + x.w, ctx.n).map(x => {
          const a = ART[L](x);
          return { id: L + "art:" + x.w, kind: "qcm", tag: "🏷️ Article", visual: x.em, prompt: "Quel article pour « <b lang=\"" + L + "\">" + x.w + "</b> » (" + x.fr.split("/")[0] + ") ?", options: sh(opts.slice()), answer: a,
            sayAns: [[withArt(L, x), VOX[L]]], note: L === "de" ? "<b>" + withArt(L, x) + "</b>" + (x.pl && x.pl !== "-" ? " – die " + x.pl : "") : L === "it" ? "Devant voyelle : l' ; devant s + consonne, z, gn, ps : lo ; sinon il (masc.) ou la (fém.)." : "" };
        });
      } };
  }
  const DE_PL = { id: "plur", nom: "Les pluriels", emoji: "👥", desc: "Der Hund → die Hunde : écris ou choisis le pluriel des noms allemands.", filtres: [{ id: "pal", label: "Palier", options: PALIERS.filter(p => p[0] !== "4" && p[0] !== "5"), defaut: "0" }],
    gen: ctx => {
      const pool = vocFilter(LV.de, ctx.f).filter(x => x.cat === "n" && x.pl && x.pl !== "-" && x.g !== "pl" && !/\s/.test(x.w)); if (ctx.count) return pool.length;
      return srsPick(pool, x => "deplur:" + x.w, ctx.n).map(x => {
        const base = { id: "deplur:" + x.w, lang: "de", visual: x.em, sayAns: [[withArt("de", x) + ", die " + x.pl, "de-DE"]], note: "Au pluriel, l'article est toujours <b>die</b>." };
        if (P([0, 1])) return Object.assign(base, { kind: "write", tag: "✍️ Pluriel", prompt: "<b>" + withArt("de", x) + "</b> (" + x.fr.split("/")[0] + ")<br>Écris le pluriel : die ___", answer: "die " + x.pl, accept: [x.pl] });
        const wrong = [x.w + "e", x.w + "en", x.w + "er", x.w + "s", x.w.replace(/([aou])/, m => ({ a: "ä", o: "ö", u: "ü" })[m]) + "e"];
        return Object.assign(base, { kind: "qcm", tag: "QCM · pluriel", prompt: "Quel est le pluriel de « <b>" + withArt("de", x) + "</b> » ?", options: mkOpts("die " + x.pl, wrong.map(w => "die " + w)), answer: "die " + x.pl });
      });
    } };
  [["es", "espagnol", [conjMode("es", "espagnol")]], ["it", "italien", [artMode("it", "italien", ["il", "lo", "la", "l'"]), conjMode("it", "italien")]],
   ["pt", "portugais", [artMode("pt", "portugais", ["o", "a", "os", "as"]), conjMode("pt", "portugais")]], ["de", "allemand", [artMode("de", "allemand", ["der", "die", "das"]), DE_PL]]].forEach(c => {
    const id = { es: "espagnol", it: "italien", pt: "portugais", de: "allemand" }[c[0]];
    entrainement(id, { intro: LV[c[0]].length + " mots courants classés par fréquence, et les exercices propres à l'" + c[1] + ".", modes: [vocabMode(c[0], c[1], LV[c[0]], lvVoc(c[0]))].concat(c[2]) });
  });

  // ===== TURC : 300 mots courants et suffixes (harmonie vocalique) =====
  const TR = lines(TR_WORDS).map((f, i) => ({ w: f[0], fr: f[1], cat: f[2], th: f[3], em: f[4] || "", r: i + 1 }));
  const trVoc = { disp: x => x.w, say: x => x.w, accept: x => [x.w], note: x => "<small>" + (CATS[x.cat] || "") + " · " + (THEMES[x.th] || "") + "</small>" };
  const TR_VOY = "aeıioöuü";
  const trLastV = w => { for (let i = w.length - 1; i >= 0; i--) if (TR_VOY.includes(w[i])) return w[i]; return "e"; };
  const tr2 = w => "eiöü".includes(trLastV(w)) ? "e" : "a";
  const tr4 = w => ({ a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" })[trLastV(w)];
  const trVoyFin = w => TR_VOY.includes(w[w.length - 1]);
  const trSourde = w => "fstkçşhp".includes(w[w.length - 1]);
  // Écartés : harmonie irrégulière (saat, kalp), voyelle qui tombe (ağız, burun, şehir, nehir), forme irrégulière (su → suyum)
  const TR_EXC = new Set(["saat", "kalp", "ağız", "burun", "şehir", "nehir"]);
  // Devant un suffixe à voyelle, p, ç, t, k finaux s'adoucissent souvent (kitap → kitabım) : ces mots sont écartés de ces exercices
  const trAdoucit = w => "pçtk".includes(w[w.length - 1]);
  const TRS_N = { pl: "pluriel", loc: "locatif", abl: "ablatif", dat: "datif", mi: "question", pos: "possessif « mon »" };
  const TR_SUF = { id: "suf", nom: "Les suffixes", emoji: "🧩", desc: "L'harmonie vocalique : pluriel, locatif, ablatif, datif, particule mi et possessif « mon ». Choisis la bonne forme.",
    filtres: [{ id: "s", label: "Suffixe", options: [["mix", "🎲 Mélange"], ["pl", "Pluriel -ler / -lar"], ["loc", "Locatif -de / -da (dans, à)"], ["abl", "Ablatif -den / -dan (de, depuis)"], ["dat", "Datif -e / -a (vers, à)"], ["mi", "Question mi / mı / mu / mü"], ["pos", "Possessif « mon » -(ı)m"]] }],
    gen: ctx => {
      const noms = TR.filter(x => x.cat === "n" && !/[\sA-ZÇİÖŞÜ]/.test(x.w) && !TR_EXC.has(x.w));
      const ok = (k, x) => (k === "dat" || k === "pos") ? !(!trVoyFin(x.w) && trAdoucit(x.w)) && !(k === "pos" && (x.w === "su" || x.w === "kar")) : true;
      const kinds = ctx.f.s === "mix" || !ctx.f.s ? Object.keys(TRS_N) : [ctx.f.s];
      const pool = []; kinds.forEach(k => noms.forEach(x => { if (ok(k, x)) pool.push({ k: k, x: x, key: "trsuf:" + k + ":" + x.w }); }));
      if (ctx.count) return pool.length;
      return srsPick(pool, p => p.key, ctx.n).map(p => {
        const w = p.x.w, k = p.k, v = trLastV(w), fr = p.x.fr.split("/")[0], h2 = tr2(w), h4 = tr4(w), d = trSourde(w) ? "t" : "d";
        let ans, opts, prompt, note;
        if (k === "pl") { ans = w + "l" + h2 + "r"; opts = [w + "ler", w + "lar"]; prompt = "Quel est le pluriel de « <b lang=\"tr\">" + w + "</b> » (" + fr + ") ?"; note = "Dernière voyelle « " + v + " » → <b>-l" + h2 + "r</b>."; }
        else if (k === "loc") { ans = w + d + h2; opts = ["de", "da", "te", "ta"].map(s => w + s); prompt = "Mets « <b lang=\"tr\">" + w + "</b> » (" + fr + ") au locatif (dans, à, sur)."; note = "Dernière voyelle « " + v + " » → " + h2 + (trSourde(w) ? " ; après une consonne sourde (f, s, t, k, ç, ş, h, p), d devient t" : "") + " : <b>-" + d + h2 + "</b>."; }
        else if (k === "abl") { ans = w + d + h2 + "n"; opts = ["den", "dan", "ten", "tan"].map(s => w + s); prompt = "Mets « <b lang=\"tr\">" + w + "</b> » (" + fr + ") à l'ablatif (de, depuis)."; note = "Dernière voyelle « " + v + " » → " + h2 + (trSourde(w) ? " ; après une consonne sourde, d devient t" : "") + " : <b>-" + d + h2 + "n</b>."; }
        else if (k === "dat") { ans = w + (trVoyFin(w) ? "y" : "") + h2; opts = ["e", "a", "ye", "ya"].map(s => w + s); prompt = "Mets « <b lang=\"tr\">" + w + "</b> » (" + fr + ") au datif (vers, à)."; note = "Dernière voyelle « " + v + " » → " + h2 + (trVoyFin(w) ? " ; après une voyelle, on ajoute un -y-" : "") + " : <b>-" + (trVoyFin(w) ? "y" : "") + h2 + "</b>."; }
        else if (k === "mi") { ans = "m" + h4; opts = ["mi", "mı", "mu", "mü"]; prompt = "« <b lang=\"tr\">Bu bir " + w + " ___?</b> » (" + fr + ") : quelle particule de question ?"; note = "Dernière voyelle « " + v + " » → <b>m" + h4 + "</b> : Bu bir " + w + " m" + h4 + "?"; }
        else { ans = w + (trVoyFin(w) ? "" : h4) + "m"; opts = [w + "m", w + "ım", w + "im", w + "um", w + "üm"]; prompt = "Ajoute « mon / ma » à « <b lang=\"tr\">" + w + "</b> » (" + fr + ")."; note = trVoyFin(w) ? "Le mot finit par une voyelle → simplement <b>-m</b>." : "Dernière voyelle « " + v + " » → <b>-" + h4 + "m</b>."; }
        return { id: p.key, kind: "qcm", lang: "tr", tag: "🧩 " + TRS_N[k], visual: p.x.em, prompt: prompt, options: mkOpts(ans, opts), answer: ans, sayAns: [[k === "mi" ? "Bu bir " + w + " " + ans : ans, VOX.tr]], note: note };
      });
    } };
  const TR_VOC = vocabMode("tr", "turc", TR, trVoc);
  TR_VOC.desc = "300 mots courants (niveau A1-A2), dans l'ordre du cours : QCM dans les deux sens, écriture, écoute, dictée et images. Les mots ratés reviennent plus souvent.";
  TR_VOC.filtres[1] = Object.assign({}, TR_VOC.filtres[1], { label: "Palier (ordre du cours)" });
  entrainement("turc", { intro: TR.length + " mots courants (niveau A1-A2) et un exercice sur les suffixes et l'harmonie vocalique.", modes: [TR_VOC, TR_SUF] });

  // ===== GREC ANCIEN =====
  const GRL = lines(GR_ALPHA).map(f => ({ maj: f[0], min: f[1], nom: f[2], son: f[3], disp: f[0] + " " + f[1].split(" ")[0] }));
  const GRW = lines(GR_WORDS).map(f => ({ w: f[0], fr: f[1], cat: f[2], head: f[0].split(",")[0] }));
  const GR_ART_ALL = [];
  Object.keys(GR_ART).forEach(g => ["sg", "pl"].forEach(nb => GR_ART[g][nb].split(" ").forEach((f, c) => GR_ART_ALL.push({ g: g, nb: nb, c: c, f: f }))));
  entrainement("grec", { intro: "L'alphabet grec, " + GRW.length + " mots vus dans les chapitres (de la 5e à la Terminale) et l'article ὁ, ἡ, τό.", modes: [
    { id: "alpha", nom: "L'alphabet", emoji: "🔤", desc: "Reconnaître les 24 lettres : leur nom et le son qu'elles notent.", filtres: [{ id: "dir", label: "Exercice", options: [["mix", "🎲 Mélange"], ["nom", "lettre → nom"], ["lettre", "nom → lettre"], ["son", "lettre → son"]] }],
      gen: ctx => { if (ctx.count) return GRL.length * 3;
        return srsPick(GRL, x => "gral:" + x.nom, ctx.n).map(x => { const d = ctx.f.dir === "mix" ? P(["nom", "lettre", "son"]) : ctx.f.dir, note = "<b lang=\"grc\">" + x.maj + " " + x.min + "</b> : " + x.nom + ", " + x.son + ".";
          if (d === "lettre") return { id: "gral:" + x.nom, kind: "qcm", tag: "QCM · nom → lettre", prompt: "Quelle lettre s'appelle « <b>" + x.nom + "</b> » ?", options: mkOpts(x.disp, GRL.map(y => y.disp)), answer: x.disp, note: note };
          if (d === "son") return { id: "gral:" + x.nom, kind: "qcm", tag: "QCM · lettre → son", prompt: "Quel son note la lettre <b lang=\"grc\">" + x.disp + "</b> ?", options: mkOpts(x.son, GRL.map(y => y.son)), answer: x.son, note: note };
          return { id: "gral:" + x.nom, kind: "qcm", tag: "QCM · lettre → nom", prompt: "Comment s'appelle la lettre <b lang=\"grc\">" + x.disp + "</b> ?", options: mkOpts(x.nom, GRL.map(y => y.nom)), answer: x.nom, note: note };
        }); } },
    { id: "voc", nom: "Vocabulaire", emoji: "📚", desc: "Du grec au français et du français au grec.", filtres: [{ id: "dir", label: "Sens", options: [["mix", "🎲 Mélange"], ["gr", "grec → français"], ["fr", "français → grec"]] }, { id: "cat", label: "Catégorie", options: [["", "Toutes"], ["n", "noms"], ["v", "verbes"], ["adj", "adjectifs"], ["mot", "petits mots et pronoms"]] }],
      gen: ctx => { const pool = GRW.filter(x => !ctx.f.cat || x.cat === ctx.f.cat); if (ctx.count) return pool.length;
        return srsPick(pool, x => "gr:" + x.head, ctx.n).map(x => { const dir = ctx.f.dir === "mix" ? P(["gr", "fr"]) : ctx.f.dir, same = GRW.filter(y => y !== x && y.cat === x.cat);
          return dir === "gr" ? { id: "gr:" + x.head, kind: "qcm", tag: "QCM · grec → français", prompt: "Que veut dire « <b lang=\"grc\">" + x.w + "</b> » ?", options: mkOpts(x.fr, same.map(y => y.fr)), answer: x.fr }
            : { id: "gr:" + x.head, kind: "qcm", tag: "QCM · français → grec", prompt: "Comment dit-on « <b>" + x.fr + "</b> » en grec ancien ?", options: mkOpts(x.w, same.map(y => y.w)), answer: x.w }; }); } },
    { id: "art", nom: "L'article ὁ, ἡ, τό", emoji: "🏛️", desc: "Retrouve la forme de l'article selon le genre, le nombre et le cas.", filtres: [{ id: "g", label: "Genre", options: [["", "Tous"], ["masculin", "masculin"], ["féminin", "féminin"], ["neutre", "neutre"]] }],
      gen: ctx => { const pool = GR_ART_ALL.filter(a => !ctx.f.g || a.g === ctx.f.g); if (ctx.count) return pool.length;
        const forms = Array.from(new Set(GR_ART_ALL.map(a => a.f)));
        return srsPick(pool, a => "grart:" + a.g + ":" + a.nb + a.c, ctx.n).map(a => { const T = GR_ART[a.g], lab = GR_ART_CAS[a.c] + " " + (a.nb === "sg" ? "singulier" : "pluriel") + " " + a.g;
          return { id: "grart:" + a.g + ":" + a.nb + a.c, kind: "qcm", tag: "QCM · l'article", prompt: "Quelle est la forme de l'article " + (/^[aeiou]/.test(lab) ? "à l'" : "au ") + "<b>" + lab + "</b> ?", options: mkOpts(a.f, forms), answer: a.f,
            note: "Article " + a.g + " : " + GR_ART_CAS.map((k, i) => k + " <b lang=\"grc\">" + T.sg.split(" ")[i] + " / " + T.pl.split(" ")[i] + "</b>").join(" ; ") + "." }; }); } }
  ] });

  // ===== LATIN =====
  const LAW = lines(LA_WORDS).map(f => ({ w: f[0], fr: f[1], cat: f[2], head: f[0].split(",")[0] }));
  // Formes d'un nom sur le modèle D : on remplace le radical du modèle par celui du nom (nominatif/vocatif propres à la 3e déclinaison)
  function declForms(D, nomin, stem) {
    const sg = D.sg.split(" "), pl = D.pl.split(" ");
    if (!stem) return { sg: sg, pl: pl };
    const third = D.decl.startsWith("3"), n3 = third && D.genre === "n", ms = commonStem(sg.slice(n3 ? 3 : 2).concat(pl));
    // 3e déclinaison : nominatif et vocatif propres au mot (et accusatif singulier pour les neutres, identique au nominatif)
    const mk = (f, k, isSg) => isSg && third && (k < 2 || (n3 && k === 2)) ? nomin : stem + f.slice(ms.length);
    return { sg: sg.map((f, k) => mk(f, k, true)), pl: pl.map((f, k) => mk(f, k, false)) };
  }
  function commonStem(arr) { let s = arr[0]; arr.forEach(a => { while (!a.startsWith(s)) s = s.slice(0, -1); }); return s; }
  entrainement("latin", { intro: "Vocabulaire du collège au lycée (près de 250 mots) et déclinaisons (rosa, dominus, templum, consul, corpus, manus, res, avec d'autres noms sur chaque modèle).", modes: [
    { id: "voc", nom: "Vocabulaire", emoji: "📚", desc: "Du latin au français et du français au latin.", filtres: [{ id: "dir", label: "Sens", options: [["mix", "🎲 Mélange"], ["la", "latin → français"], ["fr", "français → latin"]] }, { id: "cat", label: "Catégorie", options: [["", "Toutes"], ["n", "noms"], ["v", "verbes"], ["adj", "adjectifs"]] }],
      gen: ctx => { const pool = LAW.filter(x => !ctx.f.cat || x.cat === ctx.f.cat); if (ctx.count) return pool.length;
        return srsPick(pool, x => "la:" + x.head, ctx.n).map(x => { const dir = ctx.f.dir === "mix" ? P(["la", "fr"]) : ctx.f.dir, same = LAW.filter(y => y !== x && y.cat === x.cat);
          return dir === "la" ? { id: "la:" + x.head, kind: "qcm", tag: "QCM · latin → français", prompt: "Que veut dire « <b lang=\"la\">" + x.w + "</b> » ?", options: mkOpts(x.fr.replace(/\//g, " / "), same.map(y => y.fr.replace(/\//g, " / "))), answer: x.fr.replace(/\//g, " / ") }
            : { id: "la:" + x.head, kind: "qcm", tag: "QCM · français → latin", prompt: "Comment dit-on « <b>" + x.fr.replace(/\//g, " / ") + "</b> » en latin ?", options: mkOpts(x.w, same.map(y => y.w)), answer: x.w }; }); } },
    { id: "decl", nom: "Déclinaisons", emoji: "🏛️", desc: "Écris la forme demandée (cas et nombre) sur le modèle des déclinaisons.", filtres: [{ id: "d", label: "Déclinaison", options: [["", "Toutes"]].concat(LA_DECL.map((D, i) => [String(i), D.decl])) }, { id: "mots", label: "Mots", options: [["mod", "Les modèles"], ["aussi", "Modèles + autres noms"]] }],
      gen: ctx => {
        const Ds = LA_DECL.filter((D, i) => ctx.f.d === "" || String(i) === ctx.f.d), pool = [];
        Ds.forEach(D => { pool.push({ D: D, nom: D.nom }); if (ctx.f.mots === "aussi") D.aussi.forEach(a => pool.push({ D: D, nom: a[0].split(",")[0], stem: a[1], enonce: a[0] })); });
        if (ctx.count) return pool.length * 12;
        return Array.from({ length: ctx.n }, () => {
          const p = P(pool), F = declForms(p.D, p.nom, p.stem), sgpl = R(0, 1), c = R(0, 5), form = (sgpl ? F.pl : F.sg)[c];
          const cas = LA_CAS[c], nb = sgpl ? "pluriel" : "singulier", tbl = LA_CAS.map((k, i) => k + " : " + F.sg[i] + " / " + F.pl[i]).join(" ; ");
          return { id: "decl:" + p.nom + ":" + c + sgpl, kind: "write", lang: "la", tag: "✍️ " + p.D.decl, prompt: "<b lang=\"la\">" + (p.enonce || p.D.nom) + "</b>" + (p.stem ? "" : " (" + p.D.sens + ")") + "<br>Écris " + (/^[aeiou]/.test(cas) ? "l'" : "le ") + "<b>" + cas + " " + nb + "</b>.", answer: form, accept: [form], note: "<b>" + cas + "</b> : " + LA_ROLE[cas] + ".<br><small>" + tbl + "</small>" };
        });
      } },
    { id: "cas", nom: "À quoi sert chaque cas ?", emoji: "❓", desc: "Associe chaque cas à sa fonction dans la phrase.", n: 10,
      gen: () => Array.from({ length: 10 }, () => { const c = P(LA_CAS); return P([0, 1]) ? { id: "cas:" + c, kind: "qcm", tag: "QCM · les cas", prompt: "À quoi sert le <b>" + c + "</b> ?", options: mkOpts(LA_ROLE[c], Object.values(LA_ROLE)), answer: LA_ROLE[c] }
        : { id: "cas:" + c, kind: "qcm", tag: "QCM · les cas", prompt: "Quel cas exprime : <b>" + LA_ROLE[c] + "</b> ?", options: mkOpts(c, LA_CAS), answer: c }; }) }
  ] });

  // ===== FRANÇAIS =====
  const frReg1 = (inf, e) => { const s = inf.slice(0, -2); return { p: [s + "e", s + "es", s + "e", s + "ons", s + "ez", s + "ent"].join(" "), f: "ai as a ons ez ont".split(" ").map(x => inf + x).join(" "), i: "ais ais ait ions iez aient".split(" ").map(x => s + x).join(" "), c: "ais ais ait ions iez aient".split(" ").map(x => inf + x).join(" "), ps: s + "a " + s + "èrent", pp: s + "é", e: e ? 1 : 0 }; };
  const frReg2 = inf => { const s = inf.slice(0, -2); return { p: [s + "is", s + "is", s + "it", s + "issons", s + "issez", s + "issent"].join(" "), f: "ai as a ons ez ont".split(" ").map(x => inf + x).join(" "), i: "ais ais ait ions iez aient".split(" ").map(x => s + "iss" + x).join(" "), c: "ais ais ait ions iez aient".split(" ").map(x => inf + x).join(" "), ps: s + "it " + s + "irent", pp: s + "i" }; };
  // On complète les tables CONJ existantes (être, avoir, aller, faire, prendre, voir)
  Object.assign(CONJ, {
    "venir": { p: "viens viens vient venons venez viennent", f: "viendrai viendras viendra viendrons viendrez viendront", i: "venais venais venait venions veniez venaient", c: "viendrais viendrais viendrait viendrions viendriez viendraient", ps: "vint vinrent", pp: "venu", e: 1 },
    "pouvoir": { p: "peux peux peut pouvons pouvez peuvent", f: "pourrai pourras pourra pourrons pourrez pourront", i: "pouvais pouvais pouvait pouvions pouviez pouvaient", c: "pourrais pourrais pourrait pourrions pourriez pourraient", ps: "put purent", pp: "pu" },
    "vouloir": { p: "veux veux veut voulons voulez veulent", f: "voudrai voudras voudra voudrons voudrez voudront", i: "voulais voulais voulait voulions vouliez voulaient", c: "voudrais voudrais voudrait voudrions voudriez voudraient", ps: "voulut voulurent", pp: "voulu" },
    "dire": { p: "dis dis dit disons dites disent", f: "dirai diras dira dirons direz diront", i: "disais disais disait disions disiez disaient", c: "dirais dirais dirait dirions diriez diraient", ps: "dit dirent", pp: "dit" },
    "partir": { p: "pars pars part partons partez partent", f: "partirai partiras partira partirons partirez partiront", i: "partais partais partait partions partiez partaient", c: "partirais partirais partirait partirions partiriez partiraient", ps: "partit partirent", pp: "parti", e: 1 },
    "mettre": { p: "mets mets met mettons mettez mettent", f: "mettrai mettras mettra mettrons mettrez mettront", i: "mettais mettais mettait mettions mettiez mettaient", c: "mettrais mettrais mettrait mettrions mettriez mettraient", ps: "mit mirent", pp: "mis" },
    "devoir": { p: "dois dois doit devons devez doivent", f: "devrai devras devra devrons devrez devront", i: "devais devais devait devions deviez devaient", c: "devrais devrais devrait devrions devriez devraient", ps: "dut durent", pp: "dû" },
    "savoir": { p: "sais sais sait savons savez savent", f: "saurai sauras saura saurons saurez sauront", i: "savais savais savait savions saviez savaient", c: "saurais saurais saurait saurions sauriez sauraient", ps: "sut surent", pp: "su" }
  });
  "chanter jouer parler aimer écouter regarder danser marcher donner travailler".split(" ").forEach(v => { CONJ[v] = frReg1(v); });
  "arriver tomber entrer rester".split(" ").forEach(v => { CONJ[v] = frReg1(v, 1); });
  "finir choisir grandir réussir remplir obéir".split(" ").forEach(v => { CONJ[v] = frReg2(v); });
  const FR_PRON = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"];
  const tensesFor = c => ({ cp: TENSES[1], ce1: TENSES[1], ce2: TENSES[2], cm1: TENSES[3] })[c] || TENSES[4];
  const elide = (i, f) => i === 0 && /^[aeiouyéèê]/i.test(f) ? "j'" : FR_PRON[i].split(" / ")[0] + " ";
  entrainement("francais", { intro: "Conjugaison, homophones, pluriels, féminins et dictée de mots à l'oreille.", modes: [
    { id: "conj", nom: "Conjugaison", emoji: "🔤", desc: "Choisis un verbe et un temps, puis écris la forme conjuguée.",
      filtres: [{ id: "t", label: "Temps", options: [["auto", "Selon ma classe"]].concat(Object.keys(TN).map(k => [k, TN[k]])) }, { id: "v", label: "Verbe", options: [["", "Tous"]].concat(Object.keys(CONJ).map(v => [v, v])) }],
      gen: ctx => {
        const ts = ctx.review ? Object.keys(TN) : ctx.f.t === "auto" ? tensesFor(ctx.classe) : [ctx.f.t], vs = ctx.f.v ? [ctx.f.v] : Object.keys(CONJ);
        if (ctx.count) return vs.length * ts.length * 6;
        const pool = []; vs.forEach(v => ts.forEach(t => pool.push([v, t])));
        return srsPick(pool, x => "frconj:" + x[0] + ":" + x[1], ctx.n).map(x => {
          const v = x[0], t = x[1], i = t === "ps" ? P([2, 5]) : R(0, 5), ans = form(v, t, i), pr = FR_PRON[i];
          return { id: "frconj:" + v + ":" + t, kind: "write", lang: "fr", tag: "✍️ " + TN[t], prompt: "Conjugue <b>" + v + "</b> au <b>" + TN[t] + "</b> :<br>" + pr + " ___", answer: ans, accept: [ans],
            sayAns: [[elide(i, ans) + ans, "fr-FR"]], ex: elide(i, ans) + "<b>" + ans + "</b>", note: TENSE_RULE[t] };
        });
      } },
    { id: "homo", nom: "Homophones", emoji: "👂", desc: "a / à, et / est, son / sont, ces / ses… Choisis le bon mot.",
      gen: ctx => { const c = cycleOf(ctx.classe), pool = HOM.map(s => s.split("|")).filter(x => !c || +x[3] <= (c <= 2 ? 2 : 4)); if (ctx.count) return pool.length;
        return srsPick(pool, x => "homo:" + x[0], ctx.n).map(x => ({ id: "homo:" + x[0], kind: "qcm", tag: "QCM · homophones", prompt: x[0].replace("___", "<b>___</b>"), options: sh([x[1], x[2]]), answer: x[1], sayAns: [[x[0].replace("___", x[1]), "fr-FR"]], note: HOMX[x[1]] || HOMX[x[1].toLowerCase()] || "" })); } },
    { id: "plur", nom: "Pluriels et féminins", emoji: "👥", desc: "un cheval → des chevaux ; un lion → une lionne.",
      gen: ctx => { const pool = PLUR.map(s => ["p"].concat(s.split("|"))).concat(FEM.map(s => ["f"].concat(s.split("|")))); if (ctx.count) return pool.length;
        return srsPick(pool, x => "frpl:" + x[1], ctx.n).map(x => ({ id: "frpl:" + x[1], kind: "qcm", tag: x[0] === "p" ? "QCM · pluriel" : "QCM · féminin", prompt: (x[0] === "p" ? "Quel est le pluriel de « <b>" : "Quel est le féminin de « <b>") + x[1] + "</b> » ?", options: sh([x[2], x[3]]), answer: x[2], sayAns: [[x[1] + ", " + x[2], "fr-FR"]] })); } },
    { id: "dictee", nom: "Dictée de mots", emoji: "🎧", desc: "La voix lit un mot : écris-le sans faute (les accents comptent).",
      gen: ctx => { const c = cycleOf(ctx.classe) || 3, pool = lines(FR_DICTEE).filter(x => +x[1] <= Math.max(2, Math.min(4, c))); if (ctx.count) return pool.length;
        return srsPick(pool, x => "dict:" + x[0], ctx.n).map(x => ({ id: "dict:" + x[0], kind: "write", lang: "fr", tag: "🎧 Dictée", listen: TTS ? [[x[0], "fr-FR"]] : null, prompt: TTS ? "Écoute le mot et écris-le." : "Écris le mot : <b>" + x[0] + "</b> (synthèse vocale indisponible)", answer: x[0], accept: [x[0]], sayAns: [[x[0], "fr-FR"]] })); } }
  ] });

  // ===== MATHÉMATIQUES =====
  // Nombre écrit à la française (virgule, espaces fines), jusqu'à 6 décimales
  const tfmt = n => { const [i, d] = String(Math.round(n * 1e6) / 1e6).split("."); return i.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0") + (d ? "," + d : ""); };
  const mq = (id, tag, prompt, n, note) => ({ id: id, kind: "write", num: n, tag: tag, prompt: prompt, answer: tfmt(n), note: note || "" });
  function calcQ(c) {
    const k = c <= 2 ? P(["+", "−"]) : c === 3 ? P(["+", "−", "×", "÷"]) : P(["+", "−", "×", "÷", "rel", "pow"]);
    if (k === "+") { const a = c <= 2 ? R(1, 50) : R(10, 999), b = c <= 2 ? R(1, 49) : R(10, 999); return mq(null, "➕ Addition", a + " + " + b + " = ?", a + b); }
    if (k === "−") { const a = c <= 2 ? R(5, 99) : R(50, 999), b = R(1, a); return mq(null, "➖ Soustraction", a + " − " + b + " = ?", a - b); }
    if (k === "×") { const a = R(2, c === 3 ? 10 : 12), b = R(2, c === 3 ? 10 : 25); return mq(null, "✖️ Multiplication", a + " × " + b + " = ?", a * b); }
    if (k === "÷") { const b = R(2, 10), q = R(2, 12); return mq(null, "➗ Division", b * q + " ÷ " + b + " = ?", q); }
    if (k === "rel") { const a = R(-20, 20), b = R(-20, 20), op = P(["+", "−", "×"]), v = op === "+" ? a + b : op === "−" ? a - b : a * b, p = x => x < 0 ? "(" + x + ")" : x; return mq(null, "± Nombres relatifs", p(a) + " " + op + " " + p(b) + " = ?", v, "Deux signes identiques donnent + ; deux signes contraires donnent − (pour × et ÷)."); }
    const a = R(2, c >= 5 ? 15 : 12), e = a > 10 ? 2 : R(2, 3); return mq(null, "Puissances", a + (e === 2 ? "²" : "³") + " = ?", Math.pow(a, e));
  }
  const tgcd = (a, b) => b ? tgcd(b, a % b) : a;
  function fracQ(c) {
    const k = c <= 3 ? P(["part", "simp", "comp"]) : P(["part", "simp", "comp", "add", "mul"]);
    if (k === "part") { const d = P([2, 3, 4, 5, 10]), nn = R(1, d - 1), q = R(2, 12) * d; return mq(null, "Fraction d'une quantité", nn + "/" + d + " de " + q + " = ?", nn * q / d, "On divise par " + d + " puis on multiplie par " + nn + "."); }
    if (k === "simp") { const g = R(2, 6), a = R(1, 7), b = R(a + 1, 9), A = a * g, B = b * g, G = tgcd(a, b), s = (a / G) + "/" + (b / G);
      return { id: null, kind: "qcm", tag: "Simplifier une fraction", prompt: "Simplifie au maximum : <b>" + A + "/" + B + "</b>", options: mkOpts(s, [A / g + 1 + "/" + (B / g), (a / G) + "/" + (b / G + 1), A / 2 % 1 ? (A + 1) + "/" + B : A / 2 + "/" + B / 2, a * 2 / G + "/" + b / G]), answer: s, note: "On divise le numérateur et le dénominateur par " + (g * G) + "." }; }
    if (k === "comp") { let a, b, cc, d; do { a = R(1, 8); b = R(a + 1, 9); cc = R(1, 8); d = R(cc + 1, 9); } while (a * d === cc * b);
      const ans = a / b > cc / d ? ">" : "<"; return { id: null, kind: "qcm", tag: "Comparer des fractions", prompt: "Compare : <b>" + a + "/" + b + " … " + cc + "/" + d + "</b>", options: [">", "<", "="], answer: ans, note: "Mets les deux fractions au même dénominateur : " + a * d + "/" + b * d + " et " + cc * b + "/" + b * d + "." }; }
    if (k === "add") { const d = P([2, 3, 4, 5, 6, 8, 10]), a = R(1, d), b = R(1, d), G = tgcd(a + b, d), s = (a + b) / G + "/" + d / G; return { id: null, kind: "qcm", tag: "Additionner des fractions", prompt: a + "/" + d + " + " + b + "/" + d + " = ?", options: mkOpts(s, [(a + b) + "/" + (2 * d), (a * b) + "/" + d, (a + b + 1) + "/" + d]), answer: s, note: "Même dénominateur : on additionne les numérateurs, puis on simplifie." }; }
    const a = R(1, 5), b = R(2, 7), cc = R(1, 5), d = R(2, 7), G = tgcd(a * cc, b * d), s = a * cc / G + "/" + b * d / G;
    return { id: null, kind: "qcm", tag: "Multiplier des fractions", prompt: a + "/" + b + " × " + cc + "/" + d + " = ?", options: mkOpts(s, [(a + cc) + "/" + (b + d), a * d + "/" + b * cc, a * cc + "/" + (b + d)]), answer: s, note: "On multiplie les numérateurs entre eux et les dénominateurs entre eux, puis on simplifie." };
  }
  const UNITS_M = { long: [["km", 1000], ["m", 1], ["cm", 0.01], ["mm", 0.001]], masse: [["kg", 1000], ["g", 1], ["mg", 0.001]], cont: [["L", 1], ["cL", 0.01], ["mL", 0.001]], duree: [["h", 3600], ["min", 60], ["s", 1]] };
  function convQ(c) {
    const g = P(Object.keys(UNITS_M)), U = UNITS_M[g];
    let i, j; do { i = R(0, U.length - 1); j = R(0, U.length - 1); } while (i === j || (g !== "duree" && Math.abs(Math.log10(U[i][1] / U[j][1])) > (c <= 3 ? 3 : 6)));
    const toSmall = U[i][1] > U[j][1], ratio = U[i][1] / U[j][1];
    // Petits nombres entiers à l'école ; décimaux au collège et au lycée ; résultats jamais trop longs
    let v = toSmall ? (c <= 3 ? R(1, 12) : R(1, 99) / P([1, 10])) : (c <= 3 ? R(1, 9) * Math.round(1 / ratio) : R(1, 999) * P([1, 10]));
    if (g === "duree") v = toSmall ? R(1, c <= 3 ? 5 : 12) : R(1, 6) * Math.round(1 / ratio);
    const res = Math.round(v * ratio * 1e6) / 1e6;
    return mq(null, "📏 Conversion", tfmt(v) + " " + U[i][0] + " = ? " + U[j][0], res, g === "duree" ? "1 h = 60 min ; 1 min = 60 s ; donc 1 h = 3 600 s." : "Aide-toi d'un tableau de conversion (" + U.map(x => x[0]).join(", ") + ") : 1 " + U[i][0] + " = " + tfmt(ratio) + " " + U[j][0] + ".");
  }
  const mathCycle = ctx => cycleOf(ctx.classe) || 3;
  entrainement("maths", { intro: "Tables, calcul mental chronométré, fractions et conversions, adaptés à ta classe (choisis-la sur l'accueil).", modes: [
    { id: "tables", nom: "Tables de multiplication", emoji: "✖️", desc: "Écris le résultat. Les produits ratés reviennent plus souvent.", filtres: [{ id: "t", label: "Table", options: [["0", "Toutes"]].concat([2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [String(n), "Table de " + n])) }],
      gen: ctx => { const pool = []; (ctx.f.t === "0" ? [2, 3, 4, 5, 6, 7, 8, 9, 10] : [+ctx.f.t]).forEach(a => { for (let b = 1; b <= 10; b++) pool.push([a, b]); }); if (ctx.count) return pool.length;
        return srsPick(pool, x => "mt:" + x[0] + "x" + x[1], ctx.n).map(x => { const s = P([0, 1]); return mq("mt:" + x[0] + "x" + x[1], "Table de " + x[0], (s ? x[0] + " × " + x[1] : x[1] + " × " + x[0]) + " = ?", x[0] * x[1], x[0] + " × " + x[1] + " = " + x[0] * x[1]); }); } },
    { id: "chrono", nom: "Calcul mental chrono", emoji: "⏱️", chrono: 60, desc: "Un maximum de calculs justes en 60 secondes, au niveau de ta classe.", gen: ctx => Array.from({ length: ctx.n }, () => calcQ(mathCycle(ctx))) },
    { id: "calcul", nom: "Calcul mental", emoji: "🧮", desc: "Additions, soustractions, multiplications, divisions… sans chrono.", gen: ctx => Array.from({ length: ctx.n }, () => calcQ(mathCycle(ctx))) },
    { id: "frac", nom: "Fractions", emoji: "🍕", desc: "Fraction d'une quantité, simplification, comparaison, et calculs (dès la 5e).", gen: ctx => Array.from({ length: ctx.n }, () => fracQ(mathCycle(ctx))) },
    { id: "conv", nom: "Conversions d'unités", emoji: "📏", desc: "Longueurs, masses, contenances et durées.", gen: ctx => Array.from({ length: ctx.n }, () => convQ(mathCycle(ctx))) }
  ] });

  // ===== HISTOIRE =====
  const HD = lines(HI_DATES).map(f => ({ y: +f[0], e: f[1], c: +f[2] })), HP = lines(HI_PERS).map(f => ({ n: f[0], d: f[1], ep: f[2] }));
  const yr = y => y < 0 ? -y + " av. J.-C." : String(y);
  const histPool = f => HD.filter(x => x.c <= (+f.c || 5));
  const histLevel = [{ id: "c", label: "Niveau", options: [["3", "École et 6e"], ["4", "Collège"], ["5", "Lycée (tout)"]], defaut: () => String(Math.max(3, cycleOf(maClasse()) || 4)) }];
  entrainement("histoire", { intro: "Les grandes dates, les personnages et la frise chronologique.", modes: [
    { id: "dates", nom: "Dates repères", emoji: "📅", desc: "Retrouve l'année d'un événement, ou l'événement d'une année.", filtres: histLevel,
      gen: ctx => { const pool = histPool(ctx.f); if (ctx.count) return pool.length;
        return srsPick(pool, x => "hd:" + x.y, ctx.n).map(x => P([0, 1]) ? { id: "hd:" + x.y, kind: "qcm", tag: "📅 Date", prompt: "En quelle année ? <b>" + x.e + "</b>", options: mkOpts(yr(x.y), pool.filter(y => y !== x).sort((a, b) => Math.abs(a.y - x.y) - Math.abs(b.y - x.y)).slice(0, 6).map(y => yr(y.y))), answer: yr(x.y), sayAns: [[yr(x.y) + " : " + x.e, "fr-FR"]] }
          : { id: "hd:" + x.y, kind: "qcm", tag: "📜 Événement", prompt: "Que s'est-il passé en <b>" + yr(x.y) + "</b> ?", options: mkOpts(x.e, pool.filter(y => y.y !== x.y).map(y => y.e)), answer: x.e, sayAns: [[yr(x.y) + " : " + x.e, "fr-FR"]] }); } },
    { id: "pers", nom: "Personnages", emoji: "👤", desc: "Qui est-ce ? Associe chaque personnage à son rôle.",
      gen: ctx => { if (ctx.count) return HP.length; return srsPick(HP, x => "hp:" + x.n, ctx.n).map(x => P([0, 1]) ? { id: "hp:" + x.n, kind: "qcm", tag: "👤 Personnage", prompt: "Qui est-ce ? <b>" + x.d + "</b>", options: mkOpts(x.n, HP.map(y => y.n)), answer: x.n, note: x.ep }
        : { id: "hp:" + x.n, kind: "qcm", tag: "👤 Personnage", prompt: "Qui était <b>" + x.n + "</b> ?", options: mkOpts(x.d, HP.map(y => y.d)), answer: x.d, note: x.ep }); } },
    { id: "frise", nom: "Frise chronologique", emoji: "↕️", desc: "Remets 4 événements dans l'ordre, du plus ancien au plus récent.", filtres: histLevel,
      gen: ctx => { const pool = histPool(ctx.f); if (ctx.count) return pool.length;
        return Array.from({ length: ctx.n }, () => { const pick = []; for (const x of sh(pool)) { if (!pick.some(y => y.y === x.y)) pick.push(x); if (pick.length === 4) break; }
          const right = pick.slice().sort((a, b) => a.y - b.y);
          return { id: null, kind: "order", tag: "↕️ Frise", prompt: "Range du <b>plus ancien</b> (en haut) au <b>plus récent</b> (en bas).", items: sh(pick.map(x => ({ label: x.e, key: x.y }))), right: right.map(x => x.y), answer: "<ol class=\"sol\">" + right.map(x => "<li><b>" + yr(x.y) + "</b> : " + x.e + "</li>").join("") + "</ol>" }; }); } }
  ] });

  // ===== GÉOGRAPHIE =====
  const GP = lines(GEO_PAYS).map(f => ({ p: f[0], c: f[1], fl: f[2], co: f[3] })), GF = lines(GEO_FLEUVES).map(f => ({ n: f[0], ou: f[1], mer: f[2] }));
  const contF = [{ id: "co", label: "Continent", options: [["", "Tous"], ["Europe", "Europe"], ["Afrique", "Afrique"], ["Amérique", "Amérique"], ["Asie", "Asie"], ["Océanie", "Océanie"]] }];
  const geoPool = f => GP.filter(x => !f.co || x.co === f.co);
  entrainement("geographie", { intro: "Capitales, pays et drapeaux, grands fleuves du monde.", modes: [
    { id: "cap", nom: "Capitales", emoji: "🏙️", desc: "QCM dans les deux sens, ou écris la capitale.", filtres: contF.concat([{ id: "k", label: "Exercice", options: [["mix", "🎲 Mélange"], ["qcm", "QCM"], ["ecrire", "✍️ Écrire"]] }]),
      gen: ctx => { const pool = geoPool(ctx.f); if (ctx.count) return pool.length;
        return srsPick(pool, x => "cap:" + x.p, ctx.n).map(x => { const k = ctx.f.k === "mix" ? P(["qcm", "inv", "ecrire"]) : ctx.f.k === "qcm" ? P(["qcm", "inv"]) : "ecrire", cap = x.c.replace("/", " / ");
          if (k === "ecrire") return { id: "cap:" + x.p, kind: "write", lang: "fr", tag: "✍️ Capitale", visual: x.fl, prompt: "Quelle est la capitale : <b>" + x.p + "</b> ?", answer: cap, accept: variants(x.c) };
          if (k === "inv") return { id: "cap:" + x.p, kind: "qcm", tag: "QCM · pays", prompt: "<b>" + cap + "</b> est la capitale de quel pays ?", options: mkOpts(x.p, GP.filter(y => y.co === x.co).map(y => y.p)), answer: x.p, note: x.fl + " " + x.p };
          return { id: "cap:" + x.p, kind: "qcm", tag: "QCM · capitale", visual: x.fl, prompt: "Quelle est la capitale : <b>" + x.p + "</b> ?", options: mkOpts(cap, GP.filter(y => y.co === x.co).map(y => y.c.replace("/", " / "))), answer: cap }; }); } },
    { id: "drap", nom: "Drapeaux", emoji: "🚩", desc: "À quel pays appartient ce drapeau ?", filtres: contF,
      gen: ctx => { const pool = geoPool(ctx.f); if (ctx.count) return pool.length;
        return srsPick(pool, x => "fl:" + x.p, ctx.n).map(x => ({ id: "fl:" + x.p, kind: "qcm", tag: "🚩 Drapeau", visual: '<span class="flag">' + x.fl + '</span>', prompt: "À quel pays appartient ce drapeau ?", options: mkOpts(x.p, GP.filter(y => y.co === x.co).map(y => y.p)), answer: x.p, note: "Capitale : " + x.c.replace("/", " / ") })); } },
    { id: "fleuves", nom: "Fleuves", emoji: "🌊", desc: "Où coulent les grands fleuves, et dans quelle mer se jettent-ils ?",
      gen: ctx => { if (ctx.count) return GF.length; return srsPick(GF, x => "fv:" + x.n, ctx.n).map(x => P([0, 1]) ? { id: "fv:" + x.n, kind: "qcm", tag: "🌊 Embouchure", prompt: "Dans quoi se jette <b>" + x.n + "</b> ?", options: mkOpts(x.mer, GF.map(y => y.mer)), answer: x.mer, note: x.n + " : " + x.ou + "." }
        : { id: "fv:" + x.n, kind: "qcm", tag: "🌊 Fleuve", prompt: "Quel fleuve coule ici : <b>" + x.ou + "</b> ?", options: mkOpts(x.n, GF.filter(y => y.mer !== x.mer || y === x).map(y => y.n)), answer: x.n, note: "Il se jette dans " + x.mer + "." }); } }
  ] });

  // ===== SCIENCES (SVT, physique-chimie, sciences et technologie) =====
  const SV = lines(SCI_VOCAB).map(f => ({ t: f[0], d: f[1], m: f[2], c: +f[3] }));
  function sciMode(mats, maxC) {
    return { id: "defs", nom: "Vocabulaire et définitions", emoji: "🔬", desc: "Du mot à la définition, de la définition au mot, ou écris le terme.", filtres: [{ id: "k", label: "Exercice", options: [["mix", "🎲 Mélange"], ["def", "Mot → définition"], ["mot", "Définition → mot"], ["ecrire", "✍️ Écrire le mot"]] }],
      gen: ctx => {
        const c = Math.min(maxC, Math.max(3, cycleOf(ctx.classe) || maxC)), pool = SV.filter(x => mats.includes(x.m) && x.c <= c); if (ctx.count) return pool.length;
        return srsPick(pool, x => "sci:" + x.t, ctx.n).map(x => { const k = ctx.f.k === "mix" ? P(["def", "mot", "ecrire"]) : ctx.f.k, others = SV.filter(y => y !== x && y.m === x.m);
          if (k === "def") return { id: "sci:" + x.t, kind: "qcm", tag: "QCM · définition", prompt: "Que signifie « <b>" + x.t + "</b> » ?", options: mkOpts(x.d, others.map(y => y.d)), answer: x.d };
          if (k === "mot") return { id: "sci:" + x.t, kind: "qcm", tag: "QCM · vocabulaire", prompt: "Quel mot correspond à : <b>" + x.d + "</b> ?", options: mkOpts(x.t, others.map(y => y.t)), answer: x.t };
          return { id: "sci:" + x.t, kind: "write", lang: "fr", tag: "✍️ Vocabulaire", prompt: "Écris le mot qui correspond à : <b>" + x.d + "</b>", answer: x.t, accept: [x.t] }; });
      } };
  }
  entrainement("svt", { intro: "Le vocabulaire et les définitions clés de SVT.", modes: [sciMode(["svt"], 5)] });
  entrainement("pc", { intro: "Le vocabulaire et les définitions clés de physique-chimie.", modes: [sciMode(["pc"], 5)] });
  entrainement("sciences", { intro: "Le vocabulaire de base en sciences et technologie (cycle 3).", modes: [sciMode(["svt", "pc"], 3)] });

  // ===== PHILOSOPHIE =====
  const PC = lines(PHI_CIT).map(f => ({ q: f[0], a: f[1], o: f[2] }));
  entrainement("philosophie", { intro: "Les citations et leurs auteurs, et des questions de révision tirées des notions du programme.", modes: [
    { id: "cit", nom: "Citations et auteurs", emoji: "💬", desc: "Qui a écrit cette phrase ? Dans quelle œuvre ?",
      gen: ctx => { if (ctx.count) return PC.length; return srsPick(PC, x => "cit:" + x.q, ctx.n).map(x => P([0, 0, 1]) ? { id: "cit:" + x.q, kind: "qcm", tag: "💬 Auteur", prompt: "Qui a écrit : « <i>" + x.q + "</i> » ?", options: mkOpts(x.a, PC.map(y => y.a)), answer: x.a, note: "Œuvre : " + x.o + "." }
        : { id: "cit:" + x.q, kind: "qcm", tag: "📖 Œuvre", prompt: "Dans quelle œuvre de " + x.a + " trouve-t-on : « <i>" + x.q + "</i> » ?", options: mkOpts(x.o, PC.filter(y => y.o !== x.o).map(y => y.o)), answer: x.o }); } },
    { id: "notions", nom: "Révision des notions", emoji: "🦉", desc: "Des questions tirées des tests de chapitre, toutes notions mélangées.", filtres: [{ id: "no", label: "Notion", options: [["", "Toutes"]].concat((MAT("philosophie").chapitres.tle || []).filter(hasTest).map(c => [c.titre, c.titre])) }],
      gen: ctx => { const pool = []; (MAT("philosophie").chapitres.tle || []).filter(c => hasTest(c) && (!ctx.f.no || c.titre === ctx.f.no)).forEach(c => c.questions.forEach(x => pool.push([c.titre, x]))); if (ctx.count) return pool.length;
        return srsPick(pool, x => "phq:" + x[1][4], ctx.n).map(x => ({ id: "phq:" + x[1][4], kind: "qcm", tag: "🦉 " + x[0], prompt: x[1][4], options: sh(x[1][5].slice()), answer: x[1][5][0], note: x[1][6] })); } }
  ] });

  // ===== Accueil : jeux mis en avant =====
  const JEUX = [
    ["dictee", null, "✍️", "Dictées", "La voix lit, tu écris"],
    ["oral", null, "🎧", "Compréhension orale", "Écoute puis réponds (langues)"],
    ["lettres", null, "🔤", "Jeu des lettres", "Pays, prénoms, animaux…"],
    ["cartes", null, "🗺️", "Cartes", "Pays, capitales, drapeaux sur la carte"],
    ["anglais", "voc", "🇬🇧", "Anglais : 1000 mots", "QCM, écoute, dictée"],
    ["anglais", "irr", "🔁", "Verbes irréguliers", "go – went – gone"],
    ["maths", "tables", "✖️", "Tables de ×", "de 2 à 10"],
    ["maths", "chrono", "⏱️", "Calcul mental", "60 secondes chrono"],
    ["francais", "conj", "🔤", "Conjugaison", "tous les temps"],
    ["geographie", "drap", "🚩", "Drapeaux", "du monde entier"],
    ["geographie", "cap", "🏙️", "Capitales", "QCM ou à écrire"],
    ["histoire", "frise", "↕️", "Frise", "remets dans l'ordre"],
    ["allemand", "art", "🇩🇪", "der, die, das", "le genre des noms"],
    ["espagnol", "conj", "🇪🇸", "Présent espagnol", "ser, tener, ir…"],
    ["prononcer", null, "🎤", "Prononciation", "Dis le mot, l'appli t'écoute (langues)"]
  ];
  function openJeu(j) {
    stopSay();
    if (j[0] === "cartes") { bump("cartes"); return viewCartes(); }
    if (j[0] === "dictee") return viewDicteeMenu();
    if (j[0] === "oral") return viewOralMenu();
    if (j[0] === "prononcer") return viewPrononcMenu();
    if (j[0] === "lettres") { setLast({ kind: "lettres", label: "Jeu des lettres", sub: "Jeu" }); bump("lettres"); show("lettres"); enter("lettres", () => show("lettres")); return; }
    const md = TRAIN[j[0]].modes.find(x => x.id === j[1]);
    if (md.filtres) { show("cp"); viewTrainMode(j[0], md); } else startTrain(j[0], j[1]);
  }
