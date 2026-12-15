  // =====================================================================
  //  PRIORITÉ 5 — RÉCOMPENSES À DÉBLOQUER
  //  Avatars et thèmes de couleur, débloqués selon le NIVEAU (calculé à partir
  //  des XP de la progression existante : voir xpTotal()/niveauXP()). On ne touche
  //  ni aux badges ni aux séries : c'est purement cosmétique.
  //  Rangement : avatar dans le profil (PROFIL.avatar), couleur dans les réglages
  //  (REGL.accent) — donc déjà dans l'Export/Import. « Réinitialiser la progression »
  //  conserve volontairement profil et réglages (comme le thème) ; si le niveau
  //  rechute, un choix redevenu verrouillé revient simplement au défaut à l'affichage.
  // =====================================================================
  const RC_AVATARS = [
    ["🦊", "Renard", 1], ["🐱", "Chat", 1], ["🐼", "Panda", 2], ["🦉", "Hibou", 3],
    ["🐯", "Tigre", 4], ["🐺", "Loup", 5], ["🦁", "Lion", 6], ["🐲", "Dragon", 7],
    ["🦄", "Licorne", 8], ["🚀", "Fusée", 9], ["🌟", "Étoile", 10], ["👑", "Couronne", 12]
  ];
  const RC_AVATAR_DEF = "🦊";
  // id, nom, couleur de base (le clair/sombre s'adapte via color-mix), niveau requis
  const RC_THEMES = [
    ["indigo", "Indigo", "#4f46e5", 1], ["ocean", "Océan", "#0891b2", 2],
    ["foret", "Forêt", "#059669", 3], ["rose", "Rose", "#e11d8f", 4],
    ["violet", "Violet", "#7c3aed", 5], ["rubis", "Rubis", "#dc2626", 7],
    ["ardoise", "Ardoise", "#475569", 9]
  ];

  function recompNiv() {
    try { return niveauXP(xpTotal()).lvl; } catch (e) { return 1; }
  }
  // Avatar effectivement affiché : le choix s'il est encore débloqué, sinon le défaut.
  function avatarChoisi() {
    const a = profil().avatar || RC_AVATAR_DEF, e = RC_AVATARS.find(x => x[0] === a);
    return (e && e[2] <= recompNiv()) ? a : RC_AVATAR_DEF;
  }
  // Thème de couleur effectif (objet [id,nom,couleur,niv]).
  function accentChoisi() {
    const id = regl().accent || "indigo", t = RC_THEMES.find(x => x[0] === id);
    return (t && t[3] <= recompNiv()) ? t : RC_THEMES[0];
  }
  // Surcharge les variables --brand* sur :root (color-mix s'adapte au clair/sombre).
  function appliquerAccent() {
    const root = document.documentElement, t = accentChoisi(), c = t[2],
      vars = ["--brand", "--brand-600", "--brand-ink", "--brand-soft", "--on-brand"];
    if (t[0] === "indigo") { vars.forEach(v => root.style.removeProperty(v)); return; }
    root.style.setProperty("--brand", c);
    root.style.setProperty("--brand-600", "color-mix(in srgb, " + c + " 82%, #000)");
    root.style.setProperty("--brand-ink", "color-mix(in srgb, " + c + " 66%, var(--text))");
    root.style.setProperty("--brand-soft", "color-mix(in srgb, " + c + " 14%, var(--surface))");
    root.style.setProperty("--on-brand", "#ffffff");
  }
  // Petit badge rond (avatar) cliquable, posé sur la salutation de l'accueil.
  function avatarBadgeHTML() {
    return '<button class="greet-ava" id="homeAva" type="button" aria-label="Mes récompenses">' + avatarChoisi() + '</button>';
  }

  function enregistrerAvatar(em) { lsSet(PROFIL, Object.assign(profil(), { avatar: em })); }

  function viewRecompenses() {
    st = null; T = null; nav = { view: "recompenses" }; show("cp"); enter("recompenses", viewRecompenses);
    cpTitle.textContent = "Récompenses"; cpSub.textContent = "Avatars et couleurs à débloquer avec tes XP";
    const lvl = recompNiv(), avaSel = avatarChoisi(), accSel = (regl().accent || "indigo");
    const avaCards = RC_AVATARS.map(a => {
      const open = a[2] <= lvl, on = a[0] === avaSel;
      return '<button class="rc-ava' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        (open ? ' data-ava="' + a[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-em" aria-hidden="true">' + a[0] + '</span><b>' + a[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 Niveau " + a[2]) + '</small></button>';
    }).join("");
    const thCards = RC_THEMES.map(t => {
      const open = t[3] <= lvl, on = t[0] === accSel;
      return '<button class="rc-th' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        ' style="--sw:' + t[2] + '"' + (open ? ' data-th="' + t[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-sw" aria-hidden="true"></span><b>' + t[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 Niveau " + t[3]) + '</small></button>';
    }).join("");
    const nextA = RC_AVATARS.filter(a => a[2] > lvl).sort((a, b) => a[2] - b[2])[0];
    const nextT = RC_THEMES.filter(t => t[3] > lvl).sort((a, b) => a[3] - b[3])[0];
    const prochain = (nextA || nextT)
      ? '<p class="rc-next">Prochain déblocage : ' + (nextA && (!nextT || nextA[2] <= nextT[3])
          ? nextA[0] + ' ' + nextA[1] + ' au niveau ' + nextA[2]
          : nextT[1] + ' au niveau ' + nextT[3]) + '.</p>'
      : '<p class="rc-next">Tout est débloqué, bravo ! 🎉</p>';
    cpBody.innerHTML =
      xpBarHTML() +
      (typeof mascSectionHTML === "function" ? mascSectionHTML() : "") +
      (typeof titSectionHTML === "function" ? titSectionHTML() : "") +
      (typeof ambSectionHTML === "function" ? ambSectionHTML() : "") +
      '<section class="home-sec"><h2 class="eyebrow">🙂 Mon avatar</h2>' +
      '<div class="rc-grid">' + avaCards + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">🎨 Couleur de l\'appli</h2>' +
      '<div class="rc-grid">' + thCards + '</div></section>' +
      prochain;
    cpBody.querySelectorAll("[data-ava]").forEach(b => b.onclick = () => { enregistrerAvatar(b.dataset.ava); viewRecompenses(); });
    cpBody.querySelectorAll("[data-th]").forEach(b => b.onclick = () => { setRegl({ accent: b.dataset.th }); viewRecompenses(); });
    if (typeof mascSectionWire === "function") mascSectionWire(cpBody, viewRecompenses);
    if (typeof titSectionWire === "function") titSectionWire(cpBody, viewRecompenses);
    if (typeof ambSectionWire === "function") ambSectionWire(cpBody, viewRecompenses);
  }
