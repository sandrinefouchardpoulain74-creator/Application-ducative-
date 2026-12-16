  // =====================================================================
  //  QUIZ RAPIDE GÉNÉRAL (Lot B6) : mode chronométré qui pioche des QCM
  //  dans TOUTES les matières de la classe, avec score final.
  //  Éphémère : aucun enregistrement (rien à ajouter à l'Export / au Reset).
  //  Noms préfixés « qr ».
  // =====================================================================
  const QR_PRESETS = [[10, 90], [20, 180], [30, 300]];   // [nb questions, secondes]
  var qrS = null;   // { qs, i, score, secs, end, timer, answered } pendant une partie — var : hoisté en tête d'IIFE (sécurise show()→qrLeave()→qrStop() appelé au démarrage, avant cette ligne)
  const qrFmt = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m ? m + " min" + (s % 60 ? " " + String(s % 60).padStart(2, "0") : "") : s + " s"; };
  const qrMot = p => p >= 0.9 ? "Excellent ! 🏆" : p >= 0.7 ? "Bravo, beau score ! 🎉" : p >= 0.5 ? "Bien joué, continue !" : "C'est en t'entraînant qu'on progresse 💪";

  // Matières retenues pour le quiz « général » : le tronc commun + les langues courantes.
  // On exclut les langues régionales / rares (breton, catalan, corse, chinois…), qu'un élève
  // ne suit généralement pas, pour que le quiz reste pertinent. (Ajustable facilement.)
  const QR_LANGUES = ["anglais", "espagnol", "allemand", "italien"];
  const qrRetenue = m => m.section === "matieres" || QR_LANGUES.indexOf(m.id) >= 0;
  function qrPool(cl) {
    const out = [];
    PROGRAMME.matieres.forEach(m => {
      if (!m.niveaux.includes(cl) || !qrRetenue(m)) return;
      ((m.chapitres && m.chapitres[cl]) || []).forEach(ch => {
        if (ch.lazy) return;
        (ch.questions || []).forEach(x => { if (Array.isArray(x) && x[5] && x[5].length > 1) out.push({ mid: m.id, q: x[4], ok: x[5][0], o: sh(x[5]) }); });
      });
    });
    return out;
  }

  function viewQuizRapide() {
    st = null; T = null; nav = { view: "quiz" }; show("cp"); enter("quiz", viewQuizRapide);
    cpTitle.textContent = "Quiz rapide"; cpSub.textContent = "Toutes tes matières, contre la montre";
    const cl = maClasse();
    if (!cl) { cpBody.innerHTML = '<p class="lvl-empty">Choisis d\'abord ta classe sur l\'accueil pour lancer un quiz général.</p>'; window.scrollTo(0, 0); return; }
    cpBody.innerHTML = '<section class="home-sec first"><div class="qcard qr-intro">' +
      '<p>Des questions tirées au hasard dans <b>toutes tes matières de ' + NIV(cl).nom + '</b>. Réponds vite : le chrono tourne ⏱️</p>' +
      '<div class="qr-presets">' + QR_PRESETS.map((p, i) => '<button class="qr-preset" type="button" data-qp="' + i + '" disabled><b>' + p[0] + ' questions</b><small>' + qrFmt(p[1]) + '</small></button>').join("") + '</div>' +
      '<p class="muted" id="qrMsg">Préparation des questions…</p></div></section>';
    chargerTout().then(() => {
      const pool = qrPool(cl), msg = $("qrMsg");
      if (!cpBody || nav.view !== "quiz") return;
      if (!pool.length) { if (msg) msg.textContent = "Aucune question disponible pour cette classe pour l'instant."; return; }
      if (msg) msg.textContent = pool.length + " questions disponibles dans ta classe.";
      cpBody.querySelectorAll("[data-qp]").forEach(b => { b.disabled = false; b.onclick = () => { const p = QR_PRESETS[+b.dataset.qp]; qrStart(Math.min(p[0], pool.length), p[1], pool); }; });
    }, () => { const msg = $("qrMsg"); if (msg) msg.textContent = "Impossible de charger les questions."; });
    window.scrollTo(0, 0);
  }

  function qrStart(n, secs, pool) {
    qrS = { qs: sh(pool.slice()).slice(0, n), i: 0, score: 0, secs: secs, end: Date.now() + secs * 1000, timer: null, answered: false };
    qrS.timer = setInterval(qrTick, 250);
    qrQuestion();
  }
  function qrStop() { if (qrS && qrS.timer) { clearInterval(qrS.timer); qrS.timer = null; } }
  function qrLeave() { qrStop(); qrS = null; }
  function qrTick() {
    if (!qrS) return;
    const left = qrS.end - Date.now(), el = $("qrChrono");
    if (el) { el.textContent = qrFmt(Math.ceil(left / 1000)); el.classList.toggle("qr-low", left <= 15000); }
    if (left <= 0) qrFinish();
  }
  function qrQuestion() {
    if (!qrS) return;
    if (qrS.i >= qrS.qs.length) return qrFinish();
    qrS.answered = false;
    const x = qrS.qs[qrS.i], m = MAT(x.mid);
    nav = { view: "quiz" }; enter("quiz", null, true);
    cpTitle.textContent = "Quiz rapide"; cpSub.textContent = "Question " + (qrS.i + 1) + " sur " + qrS.qs.length;
    cpBody.innerHTML =
      '<div class="qr-head"><div class="bar"><i style="width:' + (qrS.i / qrS.qs.length * 100) + '%"></i></div>' +
        '<div class="qr-chrono" id="qrChrono" aria-live="polite">' + qrFmt(Math.ceil((qrS.end - Date.now()) / 1000)) + '</div></div>' +
      '<div class="stats"><span>Question ' + (qrS.i + 1) + ' / ' + qrS.qs.length + '</span><span>✓ ' + qrS.score + '</span></div>' +
      '<div class="qcard">' + (m ? '<div class="tag" style="--tone:' + m.couleur + '">' + m.emoji + ' ' + esc(m.nom) + '</div>' : "") +
        '<div class="q">' + x.q + '</div><div class="opts" id="qrOpts">' +
        x.o.map((o, j) => '<button class="opt" type="button" data-o="' + j + '">' + o + '</button>').join("") + '</div></div>' +
      '<button class="link" id="qrQuit" type="button">Arrêter le quiz</button>';
    cpBody.querySelectorAll("[data-o]").forEach(b => b.onclick = () => qrAnswer(x, x.o[+b.dataset.o], b));
    $("qrQuit").onclick = () => { qrStop(); qrFinish(); };
    window.scrollTo(0, 0);
  }
  function qrAnswer(x, choice, btn) {
    if (!qrS || qrS.answered) return;
    qrS.answered = true;
    const good = choice === x.ok;
    if (good) qrS.score++;
    cpBody.querySelectorAll("[data-o]").forEach(b => { b.disabled = true; if (b.textContent === x.ok) b.classList.add("right"); });
    if (!good) btn.classList.add("wrong");
    setTimeout(() => { if (!qrS) return; qrS.i++; qrQuestion(); }, good ? 420 : 780);
  }
  function qrFinish() {
    if (!qrS) return;
    qrStop();
    const n = qrS.qs.length, sc = qrS.score, pct = n ? sc / n : 0, answered = qrS.i, estDefi = qrS.defi;
    qrS = null;
    nav = { view: "quiz" }; enter("quiz", null, true);
    if (estDefi && typeof djTerminer === "function") {
      const rec = djTerminer(sc, n), carte = rec && rec.carte;
      cpTitle.textContent = "Défi réussi !"; cpSub.textContent = "Reviens demain pour garder ta série";
      cpBody.innerHTML = '<div class="qcard qr-bilan"><div class="qr-score">' + sc + ' / ' + n + '</div><p class="qr-mot">' + qrMot(pct) + '</p>' +
        '<p class="muted">' + Math.round(pct * 100) + ' % de bonnes réponses</p>' +
        (rec ? '<p class="dj-gain">✨ +' + rec.etoiles + ' étoiles de fête' + (rec.parfait ? ' · sans-faute !' : '') + (rec.serie > 1 ? ' · 🔥 série de ' + rec.serie + ' jours' : '') + (rec.coffre ? ' · 🎁 coffre bronze !' : '') + '</p>' : '') + '</div>' +
        (carte && typeof carteGagneeHTML === "function" ? carteGagneeHTML(carte) : '<p class="muted" style="text-align:center">Tu as déjà toutes les cartes, bravo ! 🎉</p>') +
        '<div class="qr-end-btns"><button class="btn" id="qrHome" type="button">Terminer</button></div>';
      if ($("carteGagnee") && typeof viewCollection === "function") $("carteGagnee").onclick = () => viewCollection();
      $("qrHome").onclick = () => { if (!navBack()) goHome(); };
      window.scrollTo(0, 0);
      return;
    }
    cpTitle.textContent = "Quiz terminé"; cpSub.textContent = "Bravo d'avoir joué !";
    cpBody.innerHTML = '<div class="qcard qr-bilan"><div class="qr-score">' + sc + ' / ' + n + '</div><p class="qr-mot">' + qrMot(pct) + '</p>' +
      '<p class="muted">' + Math.round(pct * 100) + ' % de bonnes réponses' + (answered < n ? ' · ' + answered + ' question' + (answered > 1 ? "s" : "") + ' atteinte' + (answered > 1 ? "s" : "") + ' avant la fin du temps' : '') + '</p>' +
      '<div class="qr-end-btns"><button class="btn" id="qrAgain" type="button">Rejouer</button><button class="btn alt" id="qrHome" type="button">Terminer</button></div></div>';
    $("qrAgain").onclick = () => viewQuizRapide();
    $("qrHome").onclick = () => { if (!navBack()) goHome(); };
    window.scrollTo(0, 0);
  }
