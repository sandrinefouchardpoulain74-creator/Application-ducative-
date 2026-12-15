  // =====================================================================
  //  LOT 1 — MASCOTTE (avatar réactif) : « Bulle »
  //  Un petit personnage SVG original qui accompagne l'élève.
  //  - Monte de niveau avec les XP DÉJÀ gagnés (recompNiv() → niveauXP(xpTotal())),
  //    aucune remise à zéro.
  //  - Apparences et couleurs à débloquer avec les XP (comme les avatars/thèmes).
  //  - Réagit : « content » (réussite), « encourage » (ratés), « fete » (sans-faute /
  //    record), « niveau » (passage de niveau). Visible sur l'accueil et au bilan.
  //  - 100 % SVG léger, lisible en clair ET en sombre (corps clair + contour foncé).
  //  Rangement : PROFIL.masc = { skin, color } et PROFIL.mascNiv (dernier niveau fêté).
  //  Cosmétique → déjà couvert par l'Export/Import (PROFIL) et conservé par
  //  « Réinitialiser » comme l'avatar et le thème. Un choix redevenu verrouillé
  //  (niveau en baisse) revient simplement au défaut à l'affichage.
  //  Activable dans Réglages (REGL.mascotte) ; respecte « animations réduites ».
  // =====================================================================
  // id, nom, niveau requis
  const MASC_SKINS = [
    ["classique", "Classique", 1],
    ["pousse", "Petite pousse", 2],
    ["etoile", "Étoile", 3],
    ["explorateur", "Explorateur", 5],
    ["diplome", "Diplômé", 7],
    ["royal", "Royal", 10]
  ];
  // id, nom, couleur du corps, niveau requis
  const MASC_COLORS = [
    ["menthe", "Menthe", "#2dd4a7", 1],
    ["ciel", "Ciel", "#38bdf8", 1],
    ["citron", "Citron", "#f5c026", 2],
    ["corail", "Corail", "#fb7185", 3],
    ["lavande", "Lavande", "#a78bfa", 4],
    ["mangue", "Mangue", "#fb923c", 6],
    ["rubis", "Rubis", "#f43f5e", 8]
  ];
  const MASC_INK = "#243244";

  function mascPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mascNivActuel() { try { return recompNiv(); } catch (e) { return 1; } }

  // Apparence et couleur effectives : le choix s'il est encore débloqué, sinon le défaut.
  function mascParams() {
    const m = profil().masc || {}, lvl = mascNivActuel();
    let s = MASC_SKINS.find(x => x[0] === m.skin); if (!s || s[2] > lvl) s = MASC_SKINS[0];
    let c = MASC_COLORS.find(x => x[0] === m.color); if (!c || c[3] > lvl) c = MASC_COLORS[0];
    return { skinId: s[0], colorId: c[0], color: c[2] };
  }
  function mascSet(patch) {
    lsSet(PROFIL, Object.assign(profil(), { masc: Object.assign({}, profil().masc, patch) }));
  }

  function mascStar(cx, cy, r, fill) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = (i % 2 ? r * 0.45 : r); pts.push((cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + pts.join(" ") + '" fill="' + fill + '"/>';
  }
  function mascEyes(state) {
    if (state === "content" || state === "fete" || state === "niveau")
      return '<path d="M34 54 Q40 47 46 54" fill="none" stroke="' + MASC_INK + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M54 54 Q60 47 66 54" fill="none" stroke="' + MASC_INK + '" stroke-width="4" stroke-linecap="round"/>';
    const sourcil = state === "encourage"
      ? '<path d="M33 49 L45 45" stroke="' + MASC_INK + '" stroke-width="2.6" stroke-linecap="round"/><path d="M67 49 L55 45" stroke="' + MASC_INK + '" stroke-width="2.6" stroke-linecap="round"/>' : '';
    return '<circle cx="40" cy="55" r="6.5" fill="#fff"/><circle cx="60" cy="55" r="6.5" fill="#fff"/>' +
      '<circle cx="41.5" cy="56" r="3.2" fill="' + MASC_INK + '"/><circle cx="61.5" cy="56" r="3.2" fill="' + MASC_INK + '"/>' + sourcil;
  }
  function mascMouth(state) {
    if (state === "fete" || state === "niveau")
      return '<ellipse cx="50" cy="71" rx="9" ry="11" fill="#7a2f3a"/><path d="M42 74 Q50 84 58 74 Z" fill="#ff7a93"/>';
    if (state === "content")
      return '<path d="M38 66 Q50 82 62 66" fill="none" stroke="' + MASC_INK + '" stroke-width="4" stroke-linecap="round"/>';
    if (state === "encourage")
      return '<path d="M41 71 Q50 76 59 71" fill="none" stroke="' + MASC_INK + '" stroke-width="4" stroke-linecap="round"/>';
    return '<path d="M40 68 Q50 76 60 68" fill="none" stroke="' + MASC_INK + '" stroke-width="4" stroke-linecap="round"/>';
  }
  function mascCheeks() {
    return '<circle cx="31" cy="64" r="5" fill="#ff8fab" opacity="0.55"/><circle cx="69" cy="64" r="5" fill="#ff8fab" opacity="0.55"/>';
  }
  function mascArms(state, color) {
    if (state === "fete" || state === "niveau")
      return '<path d="M24 60 Q11 49 13 37" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M76 60 Q89 49 87 37" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round"/>';
    return '<path d="M23 66 Q12 70 12 80" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M77 66 Q88 70 88 80" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round"/>';
  }
  function mascSkin(skin) {
    switch (skin) {
      case "pousse":
        return '<line x1="50" y1="41" x2="50" y2="29" stroke="#2f855a" stroke-width="3"/>' +
          '<path d="M50 33 C50 20 58 16 65 14 C63 25 57 32 50 36 Z" fill="#34d399" stroke="' + MASC_INK + '" stroke-width="2.3"/>';
      case "etoile":
        return '<line x1="50" y1="40" x2="50" y2="22" stroke="' + MASC_INK + '" stroke-width="2.4"/>' + mascStar(50, 15, 8, "#f5c026");
      case "explorateur":
        return '<path d="M26 45 Q50 31 74 45" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>' +
          '<circle cx="50" cy="35" r="3" fill="#f59e0b"/>';
      case "diplome":
        return '<polygon points="50,19 73,28 50,37 27,28" fill="' + MASC_INK + '"/><rect x="41" y="31" width="18" height="7" rx="2" fill="' + MASC_INK + '"/>' +
          '<line x1="69" y1="30" x2="69" y2="41" stroke="' + MASC_INK + '" stroke-width="2"/><circle cx="69" cy="42" r="2.6" fill="#f5c026"/>';
      case "royal":
        return '<path d="M33 41 L33 23 L42 31 L50 19 L58 31 L67 23 L67 41 Z" fill="#f5c026" stroke="' + MASC_INK + '" stroke-width="2.3" stroke-linejoin="round"/>' +
          '<circle cx="50" cy="19" r="2.6" fill="#f43f5e"/>';
      default: return '';
    }
  }
  function mascSparkles(state) {
    if (state !== "fete" && state !== "niveau") return '';
    return '<g class="masc-spark">' + mascStar(14, 32, 4, "#f5c026") + mascStar(87, 36, 3.5, "#38bdf8") +
      mascStar(22, 15, 3, "#fb7185") + mascStar(82, 14, 3.5, "#a78bfa") + '</g>';
  }
  // Construit la mascotte en SVG. state : idle | content | encourage | fete | niveau.
  function mascotteSVG(state, opts) {
    opts = opts || {}; const p = mascParams(), color = opts.color || p.color, skin = opts.skin || p.skinId, size = opts.size || 96;
    state = state || "idle";
    const svg = '<svg class="masc-svg" viewBox="0 0 100 112" width="' + size + '" height="' + Math.round(size * 1.12) + '" aria-hidden="true" focusable="false">' +
      mascArms(state, color) +
      '<ellipse cx="38" cy="99" rx="9" ry="6" fill="' + color + '" stroke="' + MASC_INK + '" stroke-width="3"/>' +
      '<ellipse cx="62" cy="99" rx="9" ry="6" fill="' + color + '" stroke="' + MASC_INK + '" stroke-width="3"/>' +
      '<rect x="20" y="40" width="60" height="58" rx="28" fill="' + color + '" stroke="' + MASC_INK + '" stroke-width="3"/>' +
      '<ellipse cx="50" cy="75" rx="20" ry="22" fill="#ffffff" opacity="0.28"/>' +
      mascCheeks() +
      mascEyes(state) + mascMouth(state) + mascSkin(skin) + mascSparkles(state) +
      '</svg>';
    return '<span class="masc masc-' + state + '">' + svg + '</span>';
  }

  function mascMessageIdle() {
    return mascPick(["On apprend quelque chose aujourd'hui ?", "Prêt(e) à t'entraîner ?", "Je suis là pour t'encourager !", "Chaque jour, tu progresses !", "À toi de jouer, je te suis !"]);
  }
  // Carte de l'accueil : la mascotte + un petit mot + le niveau. Clic → Récompenses.
  function mascotteHomeHTML() {
    if (regl().mascotte === false) return "";
    const n = niveauXP(xpTotal());
    return '<button class="masc-home" id="mascHome" type="button" aria-label="Ma mascotte et mes récompenses">' +
      '<span class="masc-home-fig">' + mascotteSVG("idle", { size: 74 }) + '</span>' +
      '<span class="masc-home-txt"><b>' + mascPick(["Salut, c'est Bulle !", "Coucou, moi c'est Bulle !", "Bonjour !"]) + '</b>' +
      '<small>' + mascMessageIdle() + '</small>' +
      '<small class="masc-home-niv">⭐ Niveau ' + n.lvl + '</small></span></button>';
  }
  // Réaction au bilan d'un test, selon le score + record + passage de niveau.
  // Calculée UNE fois (met à jour PROFIL.mascNiv) ; sert à la fois à la mascotte
  // et aux effets de victoire (LOT 2), pour partager la même détection de level-up.
  function mascReaction(reussies, total, record) {
    const niv = mascNivActuel(), prev = profil().mascNiv;
    const levelUp = (typeof prev === "number") && niv > prev;
    if (typeof prev !== "number" || levelUp) lsSet(PROFIL, Object.assign(profil(), { mascNiv: niv }));
    const perfect = total > 0 && reussies >= total, ratio = total ? reussies / total : 0;
    const state = levelUp ? "niveau" : perfect ? "fete" : ratio >= 0.5 ? "content" : "encourage";
    const msg = levelUp ? ("Niveau " + niv + " atteint ! 🎉")
      : perfect ? mascPick(["Incroyable, sans faute ! 🎉", "Parfait, bravo ! 🌟"])
      : record ? mascPick(["Nouveau record ! 🏆", "Ton meilleur score ! 🏆"])
      : ratio >= 0.5 ? mascPick(["Bien joué, continue comme ça !", "Super travail !"])
      : mascPick(["Bravo d'avoir essayé, tu progresses !", "On apprend de ses erreurs, continue !"]);
    return { state: state, msg: msg, levelUp: levelUp, perfect: perfect, record: !!record };
  }
  function mascotteBilanHTML(reaction) {
    if (regl().mascotte === false || !reaction) return "";
    return '<div class="masc-bilan masc-' + reaction.state + '">' + mascotteSVG(reaction.state, { size: 104 }) +
      '<p class="masc-bulle">' + esc(reaction.msg) + '</p></div>';
  }
  // Type d'effet de victoire à déclencher pour une réaction (ou null).
  function mascFxType(reaction) {
    if (!reaction) return null;
    return reaction.levelUp ? "niveau" : reaction.perfect ? "sansfaute" : reaction.record ? "record" : null;
  }

  // Section « Ma mascotte » de l'écran Récompenses (apparences + couleurs à débloquer).
  function mascSectionHTML() {
    const lvl = mascNivActuel(), p = mascParams();
    const skins = MASC_SKINS.map(s => {
      const open = s[2] <= lvl, on = s[0] === p.skinId;
      return '<button class="rc-ava' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        (open ? ' data-mskin="' + s[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="masc-mini" aria-hidden="true">' + mascotteSVG("idle", { skin: s[0], size: 44 }) + '</span>' +
        '<b>' + s[1] + '</b><small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 Niveau " + s[2]) + '</small></button>';
    }).join("");
    const cols = MASC_COLORS.map(c => {
      const open = c[3] <= lvl, on = c[0] === p.colorId;
      return '<button class="rc-th' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button" style="--sw:' + c[2] + '"' +
        (open ? ' data-mcol="' + c[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-sw" aria-hidden="true"></span><b>' + c[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 Niveau " + c[3]) + '</small></button>';
    }).join("");
    return '<section class="home-sec first"><h2 class="eyebrow">🐣 Ma mascotte</h2>' +
      '<div class="masc-preview">' + mascotteSVG("content", { size: 120 }) + '</div>' +
      '<h3 class="masc-subttl">Apparence</h3><div class="rc-grid">' + skins + '</div>' +
      '<h3 class="masc-subttl">Couleur</h3><div class="rc-grid">' + cols + '</div></section>';
  }
  function mascSectionWire(root, rerender) {
    root.querySelectorAll("[data-mskin]").forEach(b => b.onclick = () => { mascSet({ skin: b.dataset.mskin }); rerender(); });
    root.querySelectorAll("[data-mcol]").forEach(b => b.onclick = () => { mascSet({ color: b.dataset.mcol }); rerender(); });
  }

  // Accès pour les tests headless (#test), retiré de la version publiée (tools/release.js).
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__MASC = { svg: mascotteSVG, params: mascParams, reaction: mascReaction, fxType: mascFxType, set: mascSet };
  /*TEST-DEV-FIN*/
