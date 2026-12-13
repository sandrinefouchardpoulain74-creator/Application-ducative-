  // =====================================================================
  //  DICTÉES ET ORAL (Priorité 2) : deux activités qui réutilisent la voix
  //  embarquée (Piper), avec repli automatique sur la voix du téléphone.
  //
  //   1) DICTÉES  : la voix lit une phrase, l'élève l'écrit ; l'appli corrige
  //      mot à mot (surligne les fautes, montre la bonne orthographe).
  //      Français (orthographe, accords) et langues ; 3 niveaux ; réécoute et
  //      réglage de la vitesse. Les accents comptent.
  //   2) COMPRÉHENSION ORALE (langues) : la voix lit un court texte, puis pose
  //      des questions (QCM + réponse à écrire) sur ce qui a été entendu, avec
  //      un bouton pour réécouter.
  //
  //  Données enregistrées : jeux-ecoute (meilleurs scores) → ajoutée à
  //  l'Export/Import (SAUV_MAX) et au bouton « Réinitialiser » (voir shell.js).
  //  Contenu 100 % original, hors ligne. Préfixe « ec » pour l'IIFE commune.
  // =====================================================================

  // ---------- Contenu : dictées (phrases graduées, originales) ----------
  const EC_DICT = {
    fr: { nom: "Français", emoji: "📖", lang: "fr-FR", couleur: "#ffd9cc", niveaux: [
      { id: "facile", nom: "Facile", sous: "CE · CM — accords simples, pluriels", phrases: [
        "Les enfants jouent dans le jardin avec leurs petits chiens.",
        "Ma sœur mange une pomme rouge et une poire bien mûre.",
        "Nous allons à l'école tous les matins à huit heures.",
        "Le chat noir dort sur le vieux fauteuil du salon.",
        "Les oiseaux chantent dès que le soleil se lève.",
        "Papa prépare un bon gâteau au chocolat pour mon anniversaire."
      ] },
      { id: "moyen", nom: "Moyen", sous: "Collège — participe passé, homophones", phrases: [
        "Les lettres que j'ai reçues hier étaient très touchantes.",
        "Quand ils sont arrivés, la nuit était déjà tombée.",
        "Elle s'est lavé les mains avant de passer à table.",
        "Ces élèves sérieux ont appris toutes leurs leçons.",
        "On aperçoit au loin les montagnes couvertes de neige.",
        "Les fleurs que tu as cueillies sentent merveilleusement bon."
      ] },
      { id: "difficile", nom: "Difficile", sous: "Lycée — accords complexes, subjonctif", phrases: [
        "Bien qu'ils eussent beaucoup travaillé, les résultats restaient décevants.",
        "Les efforts qu'elle avait fournis furent enfin récompensés.",
        "Quelles que soient les difficultés, nous les surmonterons ensemble.",
        "Les hypothèses que les chercheurs ont émises semblent fondées.",
        "Il aurait fallu que vous veniez un peu plus tôt ce matin-là.",
        "Ces œuvres, je les ai longuement contemplées au musée."
      ] }
    ] },
    en: { nom: "Anglais", emoji: "🇬🇧", lang: "en-GB", couleur: "#dbe9ff", niveaux: [
      { id: "facile", nom: "Facile", sous: "A1 — phrases courtes", phrases: [
        "My brother has two black cats and a small dog.",
        "We go to school by bus every single morning.",
        "She is reading an interesting book in the garden.",
        "There are many red apples on the big table.",
        "They play football together after their lessons."
      ] },
      { id: "moyen", nom: "Moyen", sous: "A2-B1 — temps et liaisons", phrases: [
        "I have been waiting for the train for twenty minutes.",
        "If it rains tomorrow, we will stay at home.",
        "She bought a beautiful dress because she liked its colour.",
        "He did not know whether they would come to the party.",
        "The children were very tired after their long journey."
      ] },
      { id: "difficile", nom: "Difficile", sous: "B2 — structures avancées", phrases: [
        "Had I known the truth, I would have acted very differently.",
        "The scientist whose research we admired won the prize.",
        "Despite the bad weather, the ceremony took place outdoors.",
        "She suggested that he should apologise immediately.",
        "Neither of the two answers was entirely correct."
      ] }
    ] },
    es: { nom: "Espagnol", emoji: "🇪🇸", lang: "es-ES", couleur: "#ffe6c7", niveaux: [
      { id: "facile", nom: "Facile", sous: "A1 — phrases courtes", phrases: [
        "Mi hermana tiene un gato blanco y un perro pequeño.",
        "Vamos a la escuela todas las mañanas en autobús.",
        "Hay muchas flores rojas en el jardín de mi abuela.",
        "Los niños juegan en el parque por la tarde.",
        "Me gusta comer fruta fresca durante el verano."
      ] },
      { id: "moyen", nom: "Moyen", sous: "A2-B1 — temps du passé", phrases: [
        "Cuando llegué a casa, mi madre ya había preparado la cena.",
        "Espero que tengas un buen viaje a España.",
        "Los libros que compré ayer son muy interesantes.",
        "No sabía si vendrían a la fiesta del sábado.",
        "Mientras estudiaba, escuchaba música tranquila."
      ] },
      { id: "difficile", nom: "Difficile", sous: "B2 — subjonctif et condition", phrases: [
        "Ojalá hubiéramos sabido la verdad antes de decidir.",
        "Aunque lloviera, saldríamos a caminar por la montaña.",
        "Los resultados que los investigadores obtuvieron fueron sorprendentes.",
        "Es necesario que todos colaboremos para conseguirlo.",
        "Por mucho que lo intentes, no siempre se consigue."
      ] }
    ] }
  };

  // ---------- Contenu : compréhension orale (textes + questions, originaux) ----------
  // q : { t: "question", type: "qcm"|"ecrire", opts: [bonne, p1, p2, p3] (qcm), accept: [réponses] (ecrire) }
  const EC_ORAL = {
    en: { nom: "Anglais", emoji: "🇬🇧", lang: "en-GB", couleur: "#dbe9ff", textes: [
      { id: "morning", titre: "A busy morning", niv: "Facile",
        texte: "Every morning, Tom wakes up at seven o'clock. He has breakfast with his sister and then walks to school. Today he forgot his umbrella, so he got wet in the rain.",
        questions: [
          { t: "À quelle heure Tom se réveille-t-il ?", type: "qcm", opts: ["À sept heures", "À huit heures", "À six heures", "À neuf heures"] },
          { t: "Comment va-t-il à l'école ?", type: "qcm", opts: ["À pied", "En bus", "En voiture", "À vélo"] },
          { t: "Qu'a-t-il oublié aujourd'hui ?", type: "ecrire", accept: ["son parapluie", "un parapluie", "parapluie", "umbrella", "his umbrella"] }
        ] },
      { id: "market", titre: "At the market", niv: "Moyen",
        texte: "On Saturdays, Mary goes to the market near her house. She usually buys fresh vegetables, bread and some cheese. Her favourite fruit is strawberries, but they were too expensive today.",
        questions: [
          { t: "Quand Mary va-t-elle au marché ?", type: "qcm", opts: ["Le samedi", "Le dimanche", "Le lundi", "Le vendredi"] },
          { t: "Quel est son fruit préféré ?", type: "qcm", opts: ["Les fraises", "Les pommes", "Les bananes", "Les cerises"] },
          { t: "Pourquoi n'en achète-t-elle pas aujourd'hui ?", type: "ecrire", accept: ["trop cher", "trop chères", "elles étaient trop chères", "c'était trop cher", "too expensive"] }
        ] },
      { id: "london", titre: "A trip to London", niv: "Moyen",
        texte: "Last summer, we visited London for a week. We saw the Tower of London and travelled on a famous red bus. The weather was cloudy, but we really enjoyed our holiday.",
        questions: [
          { t: "Combien de temps sont-ils restés ?", type: "qcm", opts: ["Une semaine", "Un jour", "Un mois", "Deux semaines"] },
          { t: "Quel temps faisait-il ?", type: "qcm", opts: ["Nuageux", "Ensoleillé", "Neigeux", "Orageux"] },
          { t: "Dans quelle ville sont-ils allés ?", type: "ecrire", accept: ["londres", "london", "à londres"] }
        ] }
    ] },
    es: { nom: "Espagnol", emoji: "🇪🇸", lang: "es-ES", couleur: "#ffe6c7", textes: [
      { id: "playa", titre: "Un día en la playa", niv: "Facile",
        texte: "El domingo, la familia García fue a la playa. Los niños nadaron en el mar y construyeron un castillo de arena. Por la tarde, comieron bocadillos y bebieron agua fría.",
        questions: [
          { t: "¿Qué día fueron a la playa?", type: "qcm", opts: ["El domingo", "El sábado", "El lunes", "El viernes"] },
          { t: "Que font les enfants ?", type: "qcm", opts: ["Ils nagent et font un château de sable", "Ils jouent au football", "Ils lisent des livres", "Ils dorment"] },
          { t: "Qu'ont-ils mangé l'après-midi ?", type: "ecrire", accept: ["des sandwichs", "bocadillos", "des bocadillos", "sandwichs", "des casse-croûte"] }
        ] },
      { id: "mercado", titre: "En el mercado", niv: "Moyen",
        texte: "María va al mercado los sábados por la mañana. Compra verduras frescas, pan y fruta. Hoy las fresas estaban muy caras, así que compró manzanas.",
        questions: [
          { t: "¿Cuándo va al mercado?", type: "qcm", opts: ["Les samedis matin", "Les dimanches", "Le soir", "Les lundis"] },
          { t: "Qu'a-t-elle acheté à la place des fraises ?", type: "qcm", opts: ["Des pommes", "Des bananes", "Du pain", "Des oranges"] },
          { t: "¿Qué estaba muy caro hoy?", type: "ecrire", accept: ["las fresas", "fresas", "les fraises", "fraises"] }
        ] },
      { id: "rutina", titre: "Mi rutina", niv: "Moyen",
        texte: "Todos los días me levanto a las siete. Desayuno café con leche y voy al trabajo en metro. Por la noche, leo un libro antes de dormir.",
        questions: [
          { t: "¿A qué hora se levanta?", type: "qcm", opts: ["A las siete", "A las ocho", "A las seis", "A las nueve"] },
          { t: "Comment va-t-il au travail ?", type: "qcm", opts: ["En métro", "En voiture", "À pied", "En bus"] },
          { t: "Que fait-il le soir avant de dormir ?", type: "ecrire", accept: ["il lit un livre", "lire un livre", "leer un libro", "il lit", "lee un libro"] }
        ] }
    ] }
  };

  // ---------- Données enregistrées : meilleurs scores ----------
  const ECOUTE = "jeux-ecoute";                 // { dictee:{ "fr-facile":{best,done} }, oral:{ "en-morning":{best,done} } }
  function ecGet() { return lsGet(ECOUTE, {}) || {}; }
  function ecBest(cat, cle) { const d = ecGet()[cat] || {}; return d[cle] || null; }
  function ecNote(cat, cle, bons, total) {
    const d = ecGet(); d[cat] = d[cat] || {};
    const pct = total ? Math.round(bons * 100 / total) : 0, ex = d[cat][cle] || { best: 0, done: 0 };
    d[cat][cle] = { best: Math.max(ex.best || 0, pct), done: (ex.done || 0) + 1 };
    lsSet(ECOUTE, d);
    if (typeof bump === "function") try { bump(cat === "oral" ? "oral" : "dictee"); } catch (e) {}
  }

  // ---------- Vitesse de lecture (local à l'activité) ----------
  let ecSpeed = 1;
  const EC_VIT = [["0.75", "🐢 Lente"], ["1", "Normale"], ["1.25", "⚡ Rapide"]];
  function ecBarreVitesse() {
    return '<div class="ec-speed" role="group" aria-label="Vitesse de lecture">' +
      EC_VIT.map(v => '<button type="button" class="ec-vit' + (+v[0] === ecSpeed ? " on" : "") + '" data-vit="' + v[0] + '">' + v[1] + '</button>').join("") + '</div>';
  }
  function ecBrancherVitesse(box) {
    box.querySelectorAll("[data-vit]").forEach(b => b.onclick = () => {
      ecSpeed = +b.dataset.vit;
      box.querySelectorAll("[data-vit]").forEach(x => x.classList.toggle("on", +x.dataset.vit === ecSpeed));
    });
  }

  // ---------- Comparaison mot à mot (les accents comptent) ----------
  // On garde les accents : seules la casse et la ponctuation de début/fin sont ignorées.
  function ecMot(w) { return String(w).toLowerCase().replace(/^[^0-9a-zà-ÿœæç'’-]+|[^0-9a-zà-ÿœæç'’-]+$/gi, ""); }
  function ecMots(s) { return String(s).trim().split(/\s+/).filter(Boolean); }
  // Aligne la phrase correcte et la saisie (plus longue sous-séquence commune) : marque les mots corrects trouvés.
  function ecDiff(correct, saisi) {
    const A = correct.map(ecMot), B = saisi.map(ecMot), n = A.length, m = B.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
      dp[i][j] = A[i - 1] === B[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    const ok = new Array(n).fill(false);
    let i = n, j = m;
    while (i > 0 && j > 0) {
      if (A[i - 1] === B[j - 1]) { ok[i - 1] = true; i--; j--; }
      else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    }
    return { ok: ok, bons: ok.filter(Boolean).length, total: n };
  }

  // =====================================================================
  //  DICTÉES
  // =====================================================================
  function viewDicteeMenu() {
    st = null; T = null; nav = { view: "dictee-menu" }; show("cp"); enter("dictee-menu", viewDicteeMenu);
    cpTitle.textContent = "Dictées"; cpSub.textContent = "La voix lit, tu écris, l'appli corrige";
    const g = ecGet().dictee || {};
    cpBody.innerHTML = Object.keys(EC_DICT).map(lg => {
      const d = EC_DICT[lg];
      return '<section class="home-sec' + (lg === "fr" ? " first" : "") + '"><h2 class="eyebrow">' + d.emoji + ' ' + esc(d.nom) + '</h2><div class="ec-grid">' +
        d.niveaux.map(nv => {
          const b = g[lg + "-" + nv.id];
          return '<button class="ec-card" type="button" data-lg="' + lg + '" data-nv="' + nv.id + '" style="--c:' + d.couleur + '">' +
            '<b>' + esc(nv.nom) + '</b><small>' + esc(nv.sous) + '</small>' +
            '<small class="ec-meta">' + nv.phrases.length + ' phrases' + (b ? ' · ⭐ ' + b.best + '%' : '') + '</small></button>';
        }).join("") + '</div></section>';
    }).join("");
    cpBody.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => startDictee(b.dataset.lg, b.dataset.nv));
    window.scrollTo(0, 0);
  }

  function startDictee(lg, nvId) {
    const d = EC_DICT[lg], nv = d.niveaux.find(x => x.id === nvId); if (!nv) return;
    if (typeof setLast === "function") try { setLast({ kind: "dictee", lg: lg, nv: nvId, label: "Dictée " + d.nom, sub: d.nom + " · " + nv.nom }); } catch (e) {}
    ecD = { lg: lg, nv: nv, lang: d.lang, nom: d.nom, i: 0, bons: 0, total: 0, corrige: false };
    showDictee();
  }
  let ecD = null;
  function showDictee() {
    const s = ecD; if (!s) return;
    nav = { view: "dictee" }; show("cp"); enter("dictee", showDictee);
    cpTitle.textContent = "Dictée — " + s.nom;
    cpSub.textContent = s.nv.nom + " · phrase " + (s.i + 1) + " / " + s.nv.phrases.length;
    const phrase = s.nv.phrases[s.i];
    cpBody.innerHTML =
      '<div class="qcard ec-dict">' +
        '<div class="tools"><button class="listen" id="ecPlay" type="button">🔊 Écouter</button>' +
        '<button class="listen alt" id="ecReplay" type="button">🔁 Réécouter</button></div>' +
        ecBarreVitesse() +
        '<label class="ec-lab" for="ecIn">Écris la phrase que tu entends :</label>' +
        '<textarea id="ecIn" class="ec-area" rows="3" autocomplete="off" autocorrect="off" spellcheck="false" lang="' + s.lang.slice(0, 2) + '" placeholder="Tape ici ce que tu entends…"></textarea>' +
        '<div id="ecCorr" class="ec-corr" aria-live="polite"></div>' +
        '<div class="ec-actions"><button class="btn" id="ecCheck" type="button">Corriger</button>' +
        '<button class="btn alt" id="ecSkip" type="button">Je ne sais pas</button></div>' +
      '</div>' +
      '<p class="ec-prog muted">Score : ' + s.bons + ' / ' + s.total + ' mots corrects</p>';
    const box = cpBody; ecBrancherVitesse(box);
    const dire = () => say([[phrase, s.lang]], true, null, ecSpeed);
    $("ecPlay").onclick = dire; $("ecReplay").onclick = dire;
    const input = $("ecIn"); try { input.focus(); } catch (e) {}
    $("ecCheck").onclick = () => corrigerDictee(phrase, false);
    $("ecSkip").onclick = () => corrigerDictee(phrase, true);
    setTimeout(dire, 350);
    window.scrollTo(0, 0);
  }
  function corrigerDictee(phrase, skip) {
    const s = ecD; if (!s || s.corrige) return;
    s.corrige = true; stopSay();
    const saisi = skip ? [] : ecMots($("ecIn").value), attendu = ecMots(phrase);
    const r = ecDiff(attendu, saisi);
    s.bons += r.bons; s.total += r.total;
    const rendu = attendu.map((w, k) => '<span class="ec-w ' + (r.ok[k] ? "ec-ok" : "ec-ko") + '">' + esc(w) + '</span>').join(" ");
    const parfait = r.bons === r.total;
    $("ecCorr").innerHTML =
      '<div class="ec-verdict ' + (parfait ? "ec-v-ok" : "ec-v-ko") + '">' + (skip ? "La bonne phrase :" : parfait ? "✅ Sans faute !" : "✏️ " + r.bons + " / " + r.total + " mots corrects") + '</div>' +
      '<p class="ec-good">' + rendu + '</p>' +
      (skip ? "" : '<p class="ec-you muted">Ta réponse : ' + (saisi.length ? esc($("ecIn").value) : "<i>(vide)</i>") + '</p>');
    const input = $("ecIn"); if (input) input.disabled = true;
    const last = s.i + 1 >= s.nv.phrases.length;
    const act = cpBody.querySelector(".ec-actions");
    act.innerHTML = last
      ? '<button class="btn" id="ecNext" type="button">Voir le bilan</button>'
      : '<button class="btn" id="ecNext" type="button">Phrase suivante →</button>';
    $("ecNext").onclick = () => { if (last) bilanDictee(); else { s.i++; s.corrige = false; showDictee(); } };
    const pr = cpBody.querySelector(".ec-prog"); if (pr) pr.textContent = "Score : " + s.bons + " / " + s.total + " mots corrects";
  }
  function bilanDictee() {
    const s = ecD; if (!s) return;
    ecNote("dictee", s.lg + "-" + s.nv.id, s.bons, s.total);
    nav = { view: "dictee-bilan" }; show("cp"); enter("dictee", showDictee);
    const pct = s.total ? Math.round(s.bons * 100 / s.total) : 0;
    const msg = pct >= 90 ? "Excellent ! 🎉" : pct >= 70 ? "Bien joué, continue ! 👍" : "Encore un peu d'entraînement 💪";
    cpTitle.textContent = "Bilan — dictée"; cpSub.textContent = s.nom + " · " + s.nv.nom;
    cpBody.innerHTML = '<div class="qcard ec-bilan"><div class="ec-score">' + pct + '%</div>' +
      '<p>' + s.bons + ' / ' + s.total + ' mots corrects</p><p class="ec-msg">' + msg + '</p>' +
      '<div class="ec-actions"><button class="btn" id="ecAgain" type="button">Recommencer</button>' +
      '<button class="btn alt" id="ecMenu" type="button">Autres dictées</button></div></div>';
    $("ecAgain").onclick = () => startDictee(s.lg, s.nv.id);
    $("ecMenu").onclick = viewDicteeMenu;
    try { say("Bilan. " + s.bons + " mots corrects sur " + s.total + ". " + msg); } catch (e) {}
    window.scrollTo(0, 0);
  }

  // =====================================================================
  //  COMPRÉHENSION ORALE
  // =====================================================================
  function viewOralMenu() {
    st = null; T = null; nav = { view: "oral-menu" }; show("cp"); enter("oral-menu", viewOralMenu);
    cpTitle.textContent = "Compréhension orale"; cpSub.textContent = "Écoute un texte, puis réponds aux questions";
    const g = ecGet().oral || {};
    cpBody.innerHTML = Object.keys(EC_ORAL).map((lg, idx) => {
      const d = EC_ORAL[lg];
      return '<section class="home-sec' + (idx === 0 ? " first" : "") + '"><h2 class="eyebrow">' + d.emoji + ' ' + esc(d.nom) + '</h2><div class="ec-grid">' +
        d.textes.map(tx => {
          const b = g[lg + "-" + tx.id];
          return '<button class="ec-card" type="button" data-lg="' + lg + '" data-id="' + tx.id + '" style="--c:' + d.couleur + '">' +
            '<b>' + esc(tx.titre) + '</b><small>' + esc(tx.niv) + ' · ' + tx.questions.length + ' questions</small>' +
            (b ? '<small class="ec-meta">⭐ ' + b.best + '%</small>' : '') + '</button>';
        }).join("") + '</div></section>';
    }).join("");
    cpBody.querySelectorAll("[data-lg]").forEach(b => b.onclick = () => startOral(b.dataset.lg, b.dataset.id));
    window.scrollTo(0, 0);
  }

  let ecO = null;
  function startOral(lg, id) {
    const d = EC_ORAL[lg], tx = d.textes.find(x => x.id === id); if (!tx) return;
    if (typeof setLast === "function") try { setLast({ kind: "oral", lg: lg, id: id, label: "Oral " + d.nom, sub: d.nom + " · " + tx.titre }); } catch (e) {}
    ecO = { lg: lg, lang: d.lang, nom: d.nom, tx: tx, rep: {}, corrige: false };
    showOral();
  }
  function showOral() {
    const s = ecO; if (!s) return;
    nav = { view: "oral" }; show("cp"); enter("oral", showOral);
    cpTitle.textContent = "Oral — " + s.nom; cpSub.textContent = s.tx.titre;
    const qs = s.tx.questions;
    cpBody.innerHTML =
      '<div class="qcard ec-oral"><p class="ec-oral-intro">🎧 Écoute le texte, puis réponds. Tu peux réécouter autant de fois que tu veux.</p>' +
        '<div class="tools"><button class="listen" id="ecOPlay" type="button">🔊 Écouter le texte</button>' +
        '<button class="listen alt" id="ecOReplay" type="button">🔁 Réécouter</button></div>' + ecBarreVitesse() + '</div>' +
      '<form id="ecOForm">' + qs.map((q, k) => ecQuestionHTML(q, k)).join("") + '</form>' +
      '<div id="ecOCorr" class="ec-corr" aria-live="polite"></div>' +
      '<div class="ec-actions"><button class="btn" id="ecOCheck" type="button">Corriger</button></div>';
    ecBrancherVitesse(cpBody);
    const dire = () => say([[s.tx.texte, s.lang]], true, null, ecSpeed);
    $("ecOPlay").onclick = dire; $("ecOReplay").onclick = dire;
    cpBody.querySelectorAll("[data-qc]").forEach(b => b.onclick = () => {
      const qi = +b.dataset.qc; s.rep[qi] = b.dataset.op;
      cpBody.querySelectorAll('[data-qc="' + qi + '"]').forEach(x => x.classList.toggle("sel", x === b));
    });
    cpBody.querySelectorAll("[data-qe]").forEach(inp => inp.oninput = () => { s.rep[+inp.dataset.qe] = inp.value; });
    $("ecOCheck").onclick = corrigerOral;
    setTimeout(dire, 350);
    window.scrollTo(0, 0);
  }
  function ecQuestionHTML(q, k) {
    if (q.type === "qcm") {
      // L'ordre des options est mélangé à l'affichage ; la bonne est opts[0].
      const opts = melangerEc(q.opts.map((o, i) => [o, i === 0]));
      return '<div class="qcard ec-q" data-q="' + k + '"><p class="ec-qt"><b>' + (k + 1) + '.</b> ' + esc(q.t) + '</p>' +
        '<div class="ec-opts">' + opts.map(o => '<button type="button" class="opt ec-opt" data-qc="' + k + '" data-op="' + esc(o[0]) + '" data-good="' + (o[1] ? "1" : "0") + '">' + esc(o[0]) + '</button>').join("") + '</div></div>';
    }
    return '<div class="qcard ec-q" data-q="' + k + '"><p class="ec-qt"><b>' + (k + 1) + '.</b> ' + esc(q.t) + '</p>' +
      '<input type="text" class="ec-ein" data-qe="' + k + '" autocomplete="off" placeholder="Écris ta réponse…"></div>';
  }
  function melangerEc(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function corrigerOral() {
    const s = ecO; if (!s || s.corrige) return;
    s.corrige = true; stopSay();
    const qs = s.tx.questions; let bons = 0;
    qs.forEach((q, k) => {
      const card = cpBody.querySelector('.ec-q[data-q="' + k + '"]');
      let ok = false;
      if (q.type === "qcm") {
        const choisi = s.rep[k]; ok = choisi === q.opts[0];
        card.querySelectorAll(".ec-opt").forEach(b => {
          const good = b.dataset.good === "1";
          if (good) b.classList.add("ec-ok");
          else if (b.dataset.op === choisi) b.classList.add("ec-ko");
          b.disabled = true;
        });
      } else {
        const v = norm(String(s.rep[k] || "").trim());
        ok = !!v && q.accept.some(a => norm(a) === v);
        const inp = card.querySelector(".ec-ein"); if (inp) inp.disabled = true;
        const sol = '<p class="ec-sol ' + (ok ? "ec-ok" : "ec-ko") + '">' + (ok ? "✅ Correct" : "Réponse attendue : " + esc(q.accept[0])) + '</p>';
        card.insertAdjacentHTML("beforeend", sol);
      }
      if (ok) bons++;
      card.classList.add(ok ? "ec-q-ok" : "ec-q-ko");
    });
    ecNote("oral", s.lg + "-" + s.tx.id, bons, qs.length);
    const pct = Math.round(bons * 100 / qs.length);
    const msg = pct >= 80 ? "Bravo ! 🎉" : pct >= 50 ? "Pas mal, réécoute pour progresser 👍" : "Réécoute le texte et réessaie 💪";
    $("ecOCorr").innerHTML = '<div class="ec-verdict ' + (bons === qs.length ? "ec-v-ok" : "ec-v-ko") + '">' + bons + ' / ' + qs.length + ' bonnes réponses — ' + msg + '</div>' +
      '<p class="ec-texte"><b>Le texte :</b> ' + esc(s.tx.texte) + '</p>';
    const act = cpBody.querySelector(".ec-actions");
    act.innerHTML = '<button class="btn" id="ecOAgain" type="button">Recommencer</button><button class="btn alt" id="ecOMenu" type="button">Autres textes</button>';
    $("ecOAgain").onclick = () => startOral(s.lg, s.tx.id);
    $("ecOMenu").onclick = viewOralMenu;
    window.scrollTo(0, 0);
  }
