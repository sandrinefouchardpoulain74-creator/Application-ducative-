  // =====================================================================
  //  LOT 6 — TITRES / RANGS
  //  Des titres à débloquer selon les réussites par matière et l'XP, puis à
  //  afficher sur le profil (accueil + Récompenses). L'élève choisit celui
  //  qu'il porte. Stocké dans PROFIL.titre (voyage avec jeux-profil : Export/
  //  Import OK). À la réinitialisation la progression repart, donc on n'affiche
  //  un titre que s'il est TOUJOURS mérité. Désactivable en Réglages (titres).
  // =====================================================================
  function titCtx() {
    const S = typeof stats === "function" ? stats() : { per: {}, learned: {} };
    const K = typeof streaks === "function" ? streaks() : { best: 0 };
    const lvl = typeof recompNiv === "function" ? recompNiv() : 1;
    const moy = ids => { let t = 0, p = 0; ids.forEach(id => { const g = S.per[id]; if (g) { t += g.tests || 0; p += g.pct || 0; } }); return { tests: t, moy: t ? p / t : 0 }; };
    const L = S.learned || {};
    const langs = ["en", "es", "de", "it", "pt", "la"].filter(k => (L[k] || 0) >= 20).length;
    return { S: S, K: K, lvl: lvl, moy: moy, langs: langs };
  }
  // Chaque titre : [id, emoji, nom, description/condition, test(ctx)->bool]
  const TITRES = [
    ["curieux", "🐣", "Petit curieux", "Commencer l'aventure", c => c.lvl >= 1],
    ["apprenti", "📖", "Apprenti", "Atteindre le niveau 3", c => c.lvl >= 3],
    ["erudit", "🌱", "Érudit en herbe", "Atteindre le niveau 5", c => c.lvl >= 5],
    ["savant", "🎓", "Savant", "Atteindre le niveau 8", c => c.lvl >= 8],
    ["maitre", "🧠", "Maître du savoir", "Atteindre le niveau 12", c => c.lvl >= 12],
    ["sage", "🦉", "Grand sage", "Atteindre le niveau 18", c => c.lvl >= 18],
    ["legende", "👑", "Légende de l'école", "Atteindre le niveau 25", c => c.lvl >= 25],
    ["maths", "➗", "As des maths", "10 tests de maths à 75 % de moyenne", c => { const m = c.moy(["maths"]); return m.tests >= 10 && m.moy >= 0.75; }],
    ["plume", "✒️", "Plume d'or", "10 tests de français à 75 % de moyenne", c => { const m = c.moy(["francais"]); return m.tests >= 10 && m.moy >= 0.75; }],
    ["explorateur", "🗺️", "Explorateur du monde", "12 tests d'histoire-géo à 70 % de moyenne", c => { const m = c.moy(["histoire", "geographie"]); return m.tests >= 12 && m.moy >= 0.70; }],
    ["scientifique", "🔬", "Petit scientifique", "10 tests de sciences à 70 % de moyenne", c => { const m = c.moy(["sciences", "svt", "pc", "ens-sci", "techno", "snt"]); return m.tests >= 10 && m.moy >= 0.70; }],
    ["langues", "🗣️", "As des langues", "20 mots appris dans 2 langues", c => c.langs >= 2],
    ["philosophe", "💭", "Philosophe", "6 tests de philosophie à 70 % de moyenne", c => { const m = c.moy(["philosophie", "hlp"]); return m.tests >= 6 && m.moy >= 0.70; }],
    ["assidu", "🔥", "Champion de la régularité", "14 jours de révision d'affilée", c => c.K.best >= 14]
  ];
  function titActifReg() { return typeof regl === "function" ? regl().titres !== false : true; }
  function titDebloques() { const c = titCtx(); return TITRES.filter(t => { try { return t[4](c); } catch (e) { return false; } }); }
  function titMerite(id) { const c = titCtx(); const t = TITRES.find(x => x[0] === id); try { return !!t && t[4](c); } catch (e) { return false; } }
  function titActuel() { const id = (profil().titre) || ""; return id && titMerite(id) ? TITRES.find(t => t[0] === id) : null; }
  function titSet(id) { lsSet(PROFIL, Object.assign(profil(), { titre: id || "" })); }

  // Petit badge sous la salutation (accueil). "" si désactivé ou aucun titre porté.
  function titBadgeHTML() {
    if (!titActifReg()) return "";
    const t = titActuel(); if (!t) return "";
    return '<span class="tit-badge" aria-label="Titre : ' + esc(t[2]) + '"><span aria-hidden="true">' + t[1] + '</span> ' + esc(t[2]) + '</span>';
  }

  // Section « Mon titre » dans Récompenses : titres débloqués (cliquables) + verrouillés (condition).
  function titSectionHTML() {
    const deb = new Set(titDebloques().map(t => t[0])), sel = (profil().titre) || "";
    const chip = t => { const ok = deb.has(t[0]); return '<button class="tit-chip' + (ok ? "" : " lock") + (sel === t[0] && ok ? " sel" : "") + '" type="button" data-tit="' + t[0] + '"' + (ok ? "" : " disabled") +
      ' title="' + esc(t[3]) + '"><span class="tit-e" aria-hidden="true">' + t[1] + '</span><b>' + esc(t[2]) + '</b><small>' + (ok ? "Débloqué" : esc(t[3])) + '</small></button>'; };
    return '<section class="home-sec"><h2 class="eyebrow">Mon titre · ' + deb.size + ' / ' + TITRES.length + ' débloqué' + (deb.size > 1 ? "s" : "") + '</h2>' +
      '<p class="muted" style="margin:-4px 0 10px">Choisis le titre affiché sur ton profil.</p>' +
      '<div class="tit-grid"><button class="tit-chip' + (sel ? "" : " sel") + '" type="button" data-tit=""><span class="tit-e" aria-hidden="true">🚫</span><b>Aucun</b><small>Pas de titre</small></button>' +
      TITRES.map(chip).join("") + '</div></section>';
  }
  function titSectionWire(root, rerender) {
    (root || document).querySelectorAll("[data-tit]").forEach(b => {
      if (b.disabled) return;
      b.onclick = () => { titSet(b.dataset.tit); if (typeof rerender === "function") rerender(); };
    });
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__TIT = { debloques: titDebloques, actuel: titActuel, set: titSet, merite: titMerite, badge: titBadgeHTML, liste: TITRES };
  /*TEST-DEV-FIN*/
