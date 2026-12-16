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
  // Avatars (emoji) — déblocage via ÉVÉNEMENT (cosmoPossede). 🦊 et 🐱 gratuits.
  const RC_AVATARS = [
    ["🦊", "Renard"], ["🐱", "Chat"], ["🐼", "Panda"], ["🦉", "Hibou"],
    ["🐯", "Tigre"], ["🐺", "Loup"], ["🦁", "Lion"], ["🐲", "Dragon"],
    ["🦄", "Licorne"], ["🚀", "Fusée"], ["🌟", "Étoile"], ["👑", "Couronne"]
  ];
  const RC_AVATAR_DEF = "🦊";
  // id, nom, couleur de base (clair/sombre via color-mix) — déblocage via ÉVÉNEMENT. « indigo » gratuit.
  const RC_THEMES = [
    ["indigo", "Indigo", "#4f46e5"], ["ocean", "Océan", "#0891b2"],
    ["foret", "Forêt", "#059669"], ["rose", "Rose", "#e11d8f"],
    ["violet", "Violet", "#7c3aed"], ["rubis", "Rubis", "#dc2626"],
    ["ardoise", "Ardoise", "#475569"]
  ];
  function avaPossede(id) { return typeof cosmoPossede === "function" ? cosmoPossede("av:" + id) : true; }
  function themePossede(id) { return typeof cosmoPossede === "function" ? cosmoPossede("th:" + id) : true; }

  function recompNiv() {
    try { return niveauXP(xpTotal()).lvl; } catch (e) { return 1; }
  }
  // Avatar effectivement affiché : le choix s'il est débloqué (événement), sinon le défaut.
  function avatarChoisi() {
    const a = profil().avatar || RC_AVATAR_DEF, e = RC_AVATARS.find(x => x[0] === a);
    return (e && avaPossede(a)) ? a : RC_AVATAR_DEF;
  }
  // Thème de couleur effectif (objet [id,nom,couleur]).
  function accentChoisi() {
    const id = regl().accent || "indigo", t = RC_THEMES.find(x => x[0] === id);
    return (t && themePossede(id)) ? t : RC_THEMES[0];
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

  // Sections réutilisables (dans « Ma collection ») — déblocage par ÉVÉNEMENT.
  function avatarsSectionHTML() {
    const avaSel = avatarChoisi();
    const avaCards = RC_AVATARS.map(a => {
      const open = avaPossede(a[0]), on = a[0] === avaSel;
      return '<button class="rc-ava' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        (open ? ' data-ava="' + a[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-em" aria-hidden="true">' + a[0] + '</span><b>' + a[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec"><h2 class="eyebrow">🙂 Mon avatar</h2><div class="rc-grid">' + avaCards + '</div></section>';
  }
  function avatarsSectionWire(root, rerender) {
    (root || document).querySelectorAll("[data-ava]").forEach(b => b.onclick = () => { enregistrerAvatar(b.dataset.ava); if (typeof rerender === "function") rerender(); });
  }
  function themesSectionHTML() {
    const accSel = (regl().accent || "indigo");
    const thCards = RC_THEMES.map(t => {
      const open = themePossede(t[0]), on = t[0] === accSel;
      return '<button class="rc-th' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        ' style="--sw:' + t[2] + '"' + (open ? ' data-th="' + t[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-sw" aria-hidden="true"></span><b>' + t[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec"><h2 class="eyebrow">🎨 Couleur de l\'appli</h2><div class="rc-grid">' + thCards + '</div></section>';
  }
  function themesSectionWire(root, rerender) {
    (root || document).querySelectorAll("[data-th]").forEach(b => b.onclick = () => { setRegl({ accent: b.dataset.th }); if (typeof appliquerAccent === "function") appliquerAccent(); if (typeof rerender === "function") rerender(); });
  }

  // Écran « Récompenses » : PROGRESSION (XP, niveau, titres) + lien vers la collection.
  //  Les cosmétiques ne sont plus ici : ils se gagnent dans les ÉVÉNEMENTS (Ma collection).
  function viewRecompenses() {
    st = null; T = null; nav = { view: "recompenses" }; show("cp"); enter("recompenses", viewRecompenses);
    cpTitle.textContent = "Ma progression"; cpSub.textContent = "Niveau, titres et collection";
    cpBody.innerHTML =
      xpBarHTML() +
      '<p class="muted rc-xpinfo">Ton niveau mesure ta progression et compte pour le classement. Les mascottes, thèmes et autres objets se gagnent dans les <b>événements</b>.</p>' +
      (typeof titSectionHTML === "function" ? titSectionHTML() : "") +
      '<section class="home-sec"><h2 class="eyebrow">🎁 Ma collection</h2>' +
      '<button class="qcard sc-lien" id="rcCollec" type="button"><b>Voir ma collection &amp; mes cosmétiques</b><small>Mascottes, thèmes, bannières, cadres, cartes…</small></button></section>';
    if (typeof titSectionWire === "function") titSectionWire(cpBody, viewRecompenses);
    if ($("rcCollec") && typeof viewMaCollection === "function") $("rcCollec").onclick = () => viewMaCollection();
  }
