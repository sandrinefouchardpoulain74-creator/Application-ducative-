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
  // id, nom — déblocage via ÉVÉNEMENTS (cosmoPossede), plus par niveau.
  //  « classique » est le défaut gratuit (COSMO_DEFAUTS). Vise 15-20 apparences.
  const MASC_SKINS = [
    ["classique", "Classique"],
    ["pousse", "Petite pousse"],
    ["etoile", "Étoile"],
    ["explorateur", "Explorateur"],
    ["diplome", "Diplômé"],
    ["royal", "Royal"],
    ["noeud", "Nœud chic"],
    ["casque", "Casque audio"],
    ["fleur", "Fleur"],
    ["bonnet", "Bonnet d'hiver"],
    ["noel", "Bonnet de Noël"],
    ["sorciere", "Sorcière"],
    ["antennes", "Petit robot"],
    ["ange", "Angelot"],
    ["licorne", "Licorne"],
    ["couronnefleurs", "Couronne de fleurs"],
    ["hautdeforme", "Haut-de-forme"],
    ["feuille", "Feuille d'automne"],
    ["coeur", "Tout cœur"],
    ["arcenciel", "Arc-en-ciel"]
  ];
  // id, nom, couleur du corps — déblocage via ÉVÉNEMENTS. « menthe » et « ciel » gratuits.
  const MASC_COLORS = [
    ["menthe", "Menthe", "#2dd4a7"],
    ["ciel", "Ciel", "#38bdf8"],
    ["citron", "Citron", "#f5c026"],
    ["corail", "Corail", "#fb7185"],
    ["lavande", "Lavande", "#a78bfa"],
    ["mangue", "Mangue", "#fb923c"],
    ["rubis", "Rubis", "#f43f5e"],
    ["prune", "Prune", "#c084fc"],
    ["emeraude", "Émeraude", "#34d399"],
    ["rose", "Rose bonbon", "#f472b6"],
    ["nuit", "Bleu nuit", "#60a5fa"],
    ["chocolat", "Chocolat", "#b5784f"]
  ];
  const MASC_INK = "#243244";

  function mascPick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function mascNivActuel() { try { return recompNiv(); } catch (e) { return 1; } }

  // Apparence et couleur effectives : le choix s'il est encore débloqué (événement), sinon le défaut.
  function mascSkinPossede(id) { return typeof cosmoPossede === "function" ? cosmoPossede("ms:" + id) : true; }
  function mascColPossede(id) { return typeof cosmoPossede === "function" ? cosmoPossede("mc:" + id) : true; }
  function mascParams() {
    const m = profil().masc || {};
    let s = MASC_SKINS.find(x => x[0] === m.skin); if (!s || !mascSkinPossede(s[0])) s = MASC_SKINS[0];
    let c = MASC_COLORS.find(x => x[0] === m.color); if (!c || !mascColPossede(c[0])) c = MASC_COLORS[0];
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
      case "noeud":
        return '<path d="M50 36 L38 28 L38 42 Z" fill="#fb7185" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<path d="M50 36 L62 28 L62 42 Z" fill="#fb7185" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<circle cx="50" cy="35" r="3.4" fill="#f43f5e" stroke="' + MASC_INK + '" stroke-width="1.6"/>';
      case "casque":
        return '<path d="M26 44 Q26 20 50 20 Q74 20 74 44" fill="none" stroke="' + MASC_INK + '" stroke-width="4"/>' +
          '<rect x="20" y="40" width="10" height="16" rx="4" fill="#6366f1" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<rect x="70" y="40" width="10" height="16" rx="4" fill="#6366f1" stroke="' + MASC_INK + '" stroke-width="2"/>';
      case "fleur":
        return '<g stroke="' + MASC_INK + '" stroke-width="1.6">' +
          [0, 72, 144, 216, 288].map(a => { const x = 50 + 8 * Math.cos(a * Math.PI / 180), y = 26 + 8 * Math.sin(a * Math.PI / 180); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="#fb7185"/>'; }).join("") +
          '<circle cx="50" cy="26" r="4" fill="#f5c026"/></g>';
      case "bonnet":
        return '<path d="M28 42 Q30 22 50 22 Q70 22 72 42 Z" fill="#3b82f6" stroke="' + MASC_INK + '" stroke-width="2.3"/>' +
          '<rect x="26" y="40" width="48" height="7" rx="3.5" fill="#dbeafe" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<circle cx="50" cy="20" r="5" fill="#dbeafe" stroke="' + MASC_INK + '" stroke-width="2"/>';
      case "noel":
        return '<path d="M28 42 Q30 20 50 20 Q72 22 72 42 Z" fill="#dc2626" stroke="' + MASC_INK + '" stroke-width="2.3"/>' +
          '<rect x="26" y="40" width="48" height="7" rx="3.5" fill="#fff" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<path d="M50 20 Q66 16 70 10" fill="none" stroke="#dc2626" stroke-width="6" stroke-linecap="round"/>' +
          '<circle cx="71" cy="9" r="5" fill="#fff" stroke="' + MASC_INK + '" stroke-width="2"/>';
      case "sorciere":
        return '<path d="M30 43 L70 43 L50 9 Z" fill="#6d28d9" stroke="' + MASC_INK + '" stroke-width="2.3" stroke-linejoin="round"/>' +
          '<rect x="26" y="41" width="48" height="6" rx="3" fill="#4c1d95" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<rect x="44" y="30" width="12" height="7" rx="1.5" fill="#f5c026"/>';
      case "antennes":
        return '<line x1="40" y1="40" x2="34" y2="24" stroke="' + MASC_INK + '" stroke-width="2.6"/><circle cx="33" cy="22" r="4" fill="#38bdf8" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<line x1="60" y1="40" x2="66" y2="24" stroke="' + MASC_INK + '" stroke-width="2.6"/><circle cx="67" cy="22" r="4" fill="#f43f5e" stroke="' + MASC_INK + '" stroke-width="2"/>';
      case "ange":
        return '<ellipse cx="50" cy="20" rx="13" ry="5" fill="none" stroke="#f5c026" stroke-width="3.2"/>';
      case "licorne":
        return '<path d="M50 40 L45 18 L55 18 Z" fill="#f5c026" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<line x1="47" y1="30" x2="53" y2="28" stroke="' + MASC_INK + '" stroke-width="1.4"/><line x1="46" y1="24" x2="54" y2="22" stroke="' + MASC_INK + '" stroke-width="1.4"/>';
      case "couronnefleurs":
        return '<path d="M26 44 Q50 34 74 44" fill="none" stroke="#2f9e52" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="30" cy="42" r="4" fill="#fb7185"/><circle cx="42" cy="37" r="4" fill="#f5c026"/><circle cx="58" cy="37" r="4" fill="#a78bfa"/><circle cx="70" cy="42" r="4" fill="#fb7185"/>';
      case "hautdeforme":
        return '<rect x="36" y="16" width="28" height="22" rx="2" fill="' + MASC_INK + '"/>' +
          '<rect x="28" y="36" width="44" height="6" rx="3" fill="' + MASC_INK + '"/>' +
          '<rect x="36" y="31" width="28" height="5" fill="#f43f5e"/>';
      case "feuille":
        return '<path d="M50 40 C40 34 40 20 50 12 C60 20 60 34 50 40 Z" fill="#ea8f3e" stroke="' + MASC_INK + '" stroke-width="2"/>' +
          '<line x1="50" y1="38" x2="50" y2="16" stroke="' + MASC_INK + '" stroke-width="1.4"/>';
      case "coeur":
        return '<path d="M50 40 C40 30 40 20 47 20 C50 20 50 24 50 24 C50 24 50 20 53 20 C60 20 60 30 50 40 Z" fill="#f43f5e" stroke="' + MASC_INK + '" stroke-width="2"/>';
      case "arcenciel":
        return '<g fill="none" stroke-width="3.4" stroke-linecap="round">' +
          '<path d="M30 42 Q50 20 70 42" stroke="#ef4444"/><path d="M34 42 Q50 26 66 42" stroke="#f59e0b"/>' +
          '<path d="M38 42 Q50 31 62 42" stroke="#10b981"/><path d="M42 42 Q50 36 58 42" stroke="#3b82f6"/></g>';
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

  // Section « Ma mascotte » (apparences + couleurs). Déblocage par ÉVÉNEMENT (cosmoPossede).
  function mascSectionHTML() {
    const p = mascParams();
    const skins = MASC_SKINS.map(s => {
      const open = mascSkinPossede(s[0]), on = s[0] === p.skinId;
      return '<button class="rc-ava' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        (open ? ' data-mskin="' + s[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="masc-mini" aria-hidden="true">' + mascotteSVG("idle", { skin: s[0], size: 44 }) + '</span>' +
        '<b>' + s[1] + '</b><small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    const cols = MASC_COLORS.map(c => {
      const open = mascColPossede(c[0]), on = c[0] === p.colorId;
      return '<button class="rc-th' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button" style="--sw:' + c[2] + '"' +
        (open ? ' data-mcol="' + c[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-sw" aria-hidden="true"></span><b>' + c[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec first"><h2 class="eyebrow">🐣 Ma mascotte</h2>' +
      '<div class="masc-preview">' + mascotteSVG("content", { size: 120 }) + '</div>' +
      (typeof viewMascotteAtelier === "function" ? '<button class="btn alt masc-atelier" id="mascAtelier" type="button">🎨 Personnaliser ma mascotte</button>' : "") +
      '<h3 class="masc-subttl">Apparence</h3><div class="rc-grid">' + skins + '</div>' +
      '<h3 class="masc-subttl">Couleur</h3><div class="rc-grid">' + cols + '</div></section>';
  }
  function mascSectionWire(root, rerender) {
    root.querySelectorAll("[data-mskin]").forEach(b => b.onclick = () => { mascSet({ skin: b.dataset.mskin }); rerender(); });
    root.querySelectorAll("[data-mcol]").forEach(b => b.onclick = () => { mascSet({ color: b.dataset.mcol }); rerender(); });
    const at = root.querySelector("#mascAtelier"); if (at && typeof viewMascotteAtelier === "function") at.onclick = () => viewMascotteAtelier();
  }

  // Accès pour les tests headless (#test), retiré de la version publiée (tools/release.js).
  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__MASC = { svg: mascotteSVG, params: mascParams, reaction: mascReaction, fxType: mascFxType, set: mascSet };
  /*TEST-DEV-FIN*/
