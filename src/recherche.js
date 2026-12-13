  // =====================================================================
  //  RECHERCHE GLOBALE (Lot B1) : trouve n'importe quel chapitre, notion ou
  //  définition dans toute l'appli, puis mène directement à la fiche / au test.
  //
  //  - L'index est construit au PREMIER usage de la recherche (chargerTout :
  //    fichiers data/*.js locaux, hors ligne) puis gardé en mémoire. Rien n'est
  //    chargé tant qu'on ne cherche pas → le chargement paresseux est respecté.
  //  - Aucune donnée persistante (rien à ajouter à l'Export/Import ni au Réinit.).
  //  - Tolérant aux accents (norm) et aux petites fautes de frappe (distance ≤ 1).
  //  - Noms préfixés « rb » pour ne pas entrer en collision dans l'IIFE commune.
  // =====================================================================
  let RIDX = null;                 // index en mémoire (null = pas encore construit)
  const rbState = { q: "" };

  // Rassemble le texte consultable d'une fiche (titres, texte, listes, paires, étapes), sans balises HTML.
  function rbFicheMots(fiche) {
    if (!Array.isArray(fiche)) return "";
    const out = [];
    fiche.forEach(s => {
      if (!s) return;
      if (s.h) out.push(s.h);
      if (s.t) out.push(s.t);
      if (Array.isArray(s.items)) out.push(s.items.join(" "));
      if (Array.isArray(s.steps)) out.push(s.steps.join(" "));
      if (Array.isArray(s.pairs)) s.pairs.forEach(p => { if (Array.isArray(p)) out.push(p.join(" ")); });
    });
    return out.join("  ").replace(/<[^>]+>/g, " ");
  }

  function rbConstruire() {
    const idx = [];
    PROGRAMME.matieres.forEach(m => {
      (m.niveaux || []).forEach(niv => {
        (m.chapitres[niv] || []).forEach(c => {
          if (!c || c.lazy) return;                       // c.lazy : matière pas encore chargée
          const aFiche = Array.isArray(c.fiche) && c.fiche.length;
          const nq = (c.questions && c.questions.length) || 0;
          if (!aFiche && !nq) return;                     // ni fiche ni test : rien à ouvrir
          const notions = Array.isArray(c.questions)
            ? [...new Set(c.questions.map(q => Array.isArray(q) ? q[2] : q && q.notion).filter(Boolean))]
            : [];
          const titre = c.titre || "", theme = c.theme || "";
          const hay = norm([m.nom, NIV(niv).nom, titre, theme, notions.join(" "), rbFicheMots(c.fiche)].join("  "));
          const kw = [...new Set(norm(titre + " " + theme + " " + notions.join(" ")).split(/\s+/).filter(w => w.length >= 3))];
          idx.push({ mid: m.id, niv: niv, titre: titre, theme: theme, emoji: m.emoji, matNom: m.nom, nivNom: NIV(niv).nom,
            couleur: m.couleur || "", aFiche: !!aFiche,
            nq: nq, notions: notions, hay: hay, titN: norm(titre), kw: kw });
        });
      });
    });
    return idx;
  }

  // Vrai si la distance d'édition entre a et b est ≤ 1 (une faute : ajout, retrait ou substitution d'une lettre).
  function rbDist1(a, b) {
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, diff = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; }
      else { if (++diff > 1) return false; if (la > lb) i++; else if (lb > la) j++; else { i++; j++; } }
    }
    return diff + (la - i) + (lb - j) <= 1;
  }

  function rbChercher(q) {
    q = norm(q.trim());
    if (q.length < 2 || !RIDX) return [];
    const toks = q.split(/\s+/).filter(Boolean), res = [];
    for (const e of RIDX) {
      let sc = 0, allTok = true;
      if (e.titN.indexOf(q) >= 0) sc += 120;
      if (e.titN.indexOf(toks[0]) === 0) sc += 30;
      for (const t of toks) {
        if (e.hay.indexOf(t) >= 0) { sc += 12; if (e.titN.indexOf(t) >= 0) sc += 18; }
        else if (t.length >= 4 && e.kw.some(w => rbDist1(w, t))) { sc += 5; }   // tolérance aux fautes
        else allTok = false;
      }
      if (!allTok && e.titN.indexOf(q) < 0) continue;      // tous les mots doivent correspondre (sauf titre exact)
      if (sc > 0) res.push({ e: e, sc: sc });
    }
    res.sort((a, b) => b.sc - a.sc || a.e.titre.length - b.e.titre.length);
    return res.slice(0, 50).map(x => x.e);
  }

  function rbApercu(e, q) {
    const nq = norm(q), hit = e.notions.filter(n => norm(n).indexOf(nq) >= 0);
    return (hit.length ? hit : e.notions).slice(0, 3).join(" · ");
  }

  function rbOuvrir(e) {
    const m = PROGRAMME.matieres.find(x => x.id === e.mid); if (!m) return;
    const go = () => {
      const arr = m.chapitres[e.niv] || [];
      let i = arr.findIndex(c => c && !c.lazy && c.titre === e.titre);
      if (i < 0) i = arr.findIndex(c => c && c.titre === e.titre);
      if (i < 0) i = 0;
      viewFiche(m, e.niv, i);
    };
    if (!matiereChargee(m.id)) chargerMatiere(m.id).then(go, erreurDonnees); else go();
  }

  // Ligne de résultat : le titre du chapitre, la classe, le thème, puis fiche / nombre de questions
  // et un aperçu des notions correspondantes. data-r = position dans la liste triée r (pour l'ouverture).
  function rbLigne(e, i, q) {
    const bas = e.nivNom + (e.theme ? " · " + e.theme : "") +
      (e.aFiche ? " · 📄 fiche" : "") + (e.nq ? " · ✏️ " + e.nq + " question" + (e.nq > 1 ? "s" : "") : "");
    return '<button class="row rb-row" type="button" data-r="' + i + '"><span class="ico" aria-hidden="true">' + e.emoji + '</span>' +
      '<span class="rb-txt"><b>' + esc(e.titre) + '</b><small>' + esc(bas) + '</small>' +
      (e.notions.length ? '<small class="rb-no">' + esc(rbApercu(e, q)) + '</small>' : "") + '</span>' +
      '<span class="chev" aria-hidden="true">›</span></button>';
  }

  function rbPeindre() {
    const box = $("rbList"); if (!box || !RIDX) return;
    const q = rbState.q.trim();
    if (q.length < 2) { box.innerHTML = '<p class="rb-hint">Tape au moins 2 lettres. Exemples : « Pythagore », « passé composé », « photosynthèse », « Révolution française »…</p>'; return; }
    const r = rbChercher(q);
    if (!r.length) { box.innerHTML = '<p class="lvl-empty">Aucun résultat pour « ' + esc(q) + ' ». Essaie un autre mot.</p>'; return; }
    // Regroupement par matière, en gardant l'ordre de pertinence : la matière qui contient le meilleur résultat passe en tête.
    const groupes = [], parMid = {};
    r.forEach((e, i) => {
      let g = parMid[e.mid];
      if (!g) { g = parMid[e.mid] = { e: e, items: [] }; groupes.push(g); }
      g.items.push(i);
    });
    box.innerHTML = '<p class="rb-count">' + r.length + (r.length >= 50 ? "+" : "") + ' résultat' + (r.length > 1 ? "s" : "") +
      ' · ' + groupes.length + ' matière' + (groupes.length > 1 ? "s" : "") + '</p>' +
      groupes.map(g => '<section class="rb-grp-sec">' +
        '<div class="rb-grp" style="--tone:' + esc(g.e.couleur || "transparent") + '"><span class="rb-grp-ico" aria-hidden="true">' + g.e.emoji + '</span>' +
        '<b>' + esc(g.e.matNom) + '</b><small>' + g.items.length + '</small></div>' +
        g.items.map(i => rbLigne(r[i], i, q)).join("") + '</section>').join("");
    box.querySelectorAll("[data-r]").forEach(b => b.onclick = () => rbOuvrir(r[+b.dataset.r]));
  }

  function viewRecherche(q0) {
    st = null; T = null; nav = { view: "recherche" }; show("cp"); enter("recherche", () => viewRecherche());
    if (typeof q0 === "string") rbState.q = q0;
    cpTitle.textContent = "Recherche"; cpSub.textContent = "Chapitres, notions et définitions";
    cpBody.innerHTML = '<div class="filters"><input class="search" id="rbQ" type="search" placeholder="Rechercher un chapitre, une notion, une définition…" aria-label="Rechercher dans toute l\'application" value="' + esc(rbState.q) + '"></div>' +
      '<div id="rbList" aria-live="polite"></div>';
    const input = $("rbQ");
    input.oninput = () => { rbState.q = input.value; rbPeindre(); };
    try { input.focus(); } catch (e) {}
    if (!RIDX) {
      $("rbList").innerHTML = '<p class="rb-hint">Préparation de la recherche…</p>';
      chargerTout().then(() => { RIDX = rbConstruire(); rbPeindre(); },
        () => { const b = $("rbList"); if (b) b.innerHTML = '<p class="lvl-empty">Impossible de préparer la recherche (données indisponibles).</p>'; });
    } else rbPeindre();
    window.scrollTo(0, 0);
  }
