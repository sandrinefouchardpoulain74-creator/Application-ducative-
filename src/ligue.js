  // =====================================================================
  //  LOT 4 — LIGUES HEBDOMADAIRES + CLASSEMENT
  //  Une ligue façon « division » : chaque semaine (du lundi au dimanche) tu
  //  cumules de l'XP ; tu es classé dans une division de 15 avec un groupe
  //  d'adversaires. En fin de semaine : le haut du tableau MONTE d'une division,
  //  le bas DESCEND. Monter rapporte des étoiles de fête (économie d'événement).
  //
  //  100 % HORS LIGNE : le groupe d'adversaires est simulé localement (aucune
  //  donnée ne sort de l'appareil). Le vrai classement entre personnes réelles
  //  n'est possible qu'avec un compte/des amis (section « Classement en ligne »,
  //  qui réutilise amisClassement du serveur de synchro) ; sinon il est annoncé
  //  comme indisponible et la ligue reste jouable en local.
  //
  //  Donnée persistante : LIGUE = "jeux-ligue" { sem, base, div, seed, promo }.
  //  AJOUTÉE à l'Export/Import et au « Réinitialiser ».
  // =====================================================================
  const LIGUE = "jeux-ligue";
  const LIGUE_DIV = [
    { nom: "Bois", e: "🪵", c: "#9c6b3f" },
    { nom: "Bronze", e: "🥉", c: "#cd7f32" },
    { nom: "Argent", e: "🥈", c: "#9aa3ad" },
    { nom: "Or", e: "🥇", c: "#e0a800" },
    { nom: "Saphir", e: "💠", c: "#2f86d6" },
    { nom: "Rubis", e: "🔺", c: "#d6335a" },
    { nom: "Diamant", e: "💎", c: "#19c3c9" },
    { nom: "Légende", e: "👑", c: "#8a5cf6" }
  ];
  const LIGUE_TAILLE = 15, LIGUE_PROMO = 5, LIGUE_RELEG = 5, LIGUE_SEMAINE = 7 * 864e5;
  const LIGUE_NOMS = ["Lily", "Noah", "Jade", "Sam", "Léo", "Mia", "Tom", "Zoé", "Arthur", "Lina",
    "Hugo", "Eva", "Naël", "Rose", "Milo", "Anna", "Ethan", "Chloé", "Gabin", "Inès",
    "Yanis", "Alba", "Raphaël", "Nora", "Lucas", "Maya", "Adam", "June", "Sacha", "Lou"];
  function ligueRng(s) { let a = s >>> 0; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function ligueLundi() { return (typeof lundiDe === "function") ? lundiDe(Date.now()) : (function () { const d = new Date(); const j = (d.getDay() + 6) % 7; d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - j); return d.getTime(); })(); }
  function ligueXP() { return (typeof xpTotal === "function" ? xpTotal() : 0); }

  // Lit l'état et le remet à jour si on a changé de semaine (promotion/relégation de la semaine écoulée).
  function ligueEtat() {
    let s = lsGet(LIGUE, null);
    const lundi = ligueLundi();
    if (!s || typeof s.div !== "number") { s = { sem: lundi, base: ligueXP(), div: 0, seed: (lundi / 864e5) | 0, promo: null }; lsSet(LIGUE, s); return s; }
    if (s.sem !== lundi) {
      // clôture de la semaine précédente : on fige le classement final et on applique montée/descente
      const fin = ligueStandings(s, 1);                       // progression = 1 (fin de semaine)
      const rang = fin.findIndex(x => x.moi) + 1;             // 1 = premier
      let div = s.div, gagne = 0;
      let coffre = false;
      if (rang >= 1 && rang <= LIGUE_PROMO && s.div < LIGUE_DIV.length - 1) { div = s.div + 1; gagne = 20 + (rang === 1 ? 20 : 0); coffre = true; }
      else if (rang >= 1 && rang <= LIGUE_PROMO) { gagne = 15; coffre = true; }  // déjà en Légende : prime de maintien au sommet
      else if (rang > LIGUE_TAILLE - LIGUE_RELEG && s.div > 0) { div = s.div - 1; }
      if (gagne > 0 && typeof etoilesAjout === "function") etoilesAjout(gagne);
      if (coffre && typeof coffreGagner === "function") coffreGagner("argent", 1);   // promotion/maintien : un coffre argent
      const promo = { divAvant: s.div, divApres: div, rang: rang, gagne: gagne, coffre: coffre, quand: lundi };
      s = { sem: lundi, base: ligueXP(), div: div, seed: (lundi / 864e5) | 0, promo: promo };
      lsSet(LIGUE, s);
    }
    return s;
  }
  function ligueXPsemaine(s) { s = s || ligueEtat(); return Math.max(0, ligueXP() - (s.base || 0)); }
  function ligueProgression(s) { s = s || ligueEtat(); return Math.max(0, Math.min(1, (Date.now() - s.sem) / LIGUE_SEMAINE)); }
  function ligueJoursRestants(s) { s = s || ligueEtat(); return Math.max(0, Math.ceil((s.sem + LIGUE_SEMAINE - Date.now()) / 864e5)); }

  // Classement de la division : toi + 14 adversaires simulés (déterministes par semaine+division).
  // prog : 0..1 ; si non fourni, on prend la progression réelle de la semaine en cours.
  function ligueStandings(s, prog) {
    s = s || ligueEtat();
    if (prog == null) prog = ligueProgression(s);
    const rng = ligueRng((s.seed || 0) * 131 + s.div * 977 + 7);
    const avg = 110 + s.div * 75;                              // XP hebdo moyen visé, croît avec la division
    const noms = LIGUE_NOMS.slice();
    const bots = [];
    for (let i = 0; i < LIGUE_TAILLE - 1; i++) {
      const cible = Math.round(avg * (0.45 + rng() * 1.45));   // objectif de fin de semaine de ce bot
      const pace = 0.65 + rng() * 0.8;                          // certains démarrent fort, d'autres finissent fort
      const idx = Math.floor(rng() * noms.length), nom = noms.splice(idx, 1)[0] || ("Joueur " + (i + 1));
      const xp = Math.round(cible * Math.pow(prog, pace));
      bots.push({ nom: nom, xp: xp, moi: false });
    }
    bots.push({ nom: "Toi", xp: ligueXPsemaine(s), moi: true });
    bots.sort((a, b) => (b.xp - a.xp) || (a.moi ? 1 : b.moi ? -1 : 0));
    return bots;
  }
  function ligueMonRang(s) { s = s || ligueEtat(); return ligueStandings(s).findIndex(x => x.moi) + 1; }

  function ligueDivHTML(div, petit) {
    const d = LIGUE_DIV[Math.max(0, Math.min(LIGUE_DIV.length - 1, div))];
    return '<span class="lig-div' + (petit ? " sm" : "") + '" style="--lig:' + d.c + '"><span aria-hidden="true">' + d.e + '</span> ' + d.nom + '</span>';
  }

  // Carte d'accueil : division + XP de la semaine + rang.
  function ligueHomeHTML() {
    if (!maClasse()) return "";
    const s = ligueEtat(), rang = ligueMonRang(s), xpS = ligueXPsemaine(s);
    return '<button class="resume ligue" id="ligueBtn" type="button"><span class="rs-ico" aria-hidden="true">🏆</span>' +
      '<span class="rs-txt"><small>Ligue de la semaine · ' + ligueDivHTML(s.div, true) + '</small>' +
      '<b>' + xpS + ' XP cette semaine</b>' +
      '<small>' + (rang <= LIGUE_PROMO ? '🔼 ' + rang + 'ᵉ — zone de montée !' : rang > LIGUE_TAILLE - LIGUE_RELEG ? '🔽 ' + rang + 'ᵉ — attention à la descente' : rang + 'ᵉ sur ' + LIGUE_TAILLE) + '</small></span>' +
      '<span class="chev" aria-hidden="true">›</span></button>';
  }

  // Classement en ligne (amis) : réutilise amisClassement (pseudo + XP uniquement), seulement si activé.
  function ligueEnLigneHTML() {
    const actif = (typeof amisCfg === "function") && amisCfg().on && (typeof amisServeur === "function") && amisServeur();
    if (!actif) {
      return '<section class="home-sec"><h2 class="eyebrow">Classement en ligne</h2>' +
        '<div class="qcard lig-offline"><p>Le classement entre vraies personnes a besoin d\'un <b>compte/des amis</b> (réglages › Amis). ' +
        'Sans connexion, la ligue ci-dessus reste jouable : tes adversaires sont simulés sur ton appareil.</p>' +
        (typeof viewAmis === "function" ? '<button class="btn alt" id="ligAmis" type="button">Activer les amis</button>' : '') + '</div></section>';
    }
    const cl = (typeof amisClassement === "function") ? amisClassement() : [];
    const lignes = cl.map((a, i) => '<div class="lig-row' + (a.moi ? " moi" : "") + '"><span class="lig-pos">' + (i + 1) + '</span><span class="lig-nom">' + esc(a.pseudo || "Ami") + '</span><span class="lig-xp">' + (a.xp || 0) + ' XP</span></div>').join("");
    return '<section class="home-sec"><h2 class="eyebrow">Classement en ligne · amis</h2><div class="qcard"><div class="lig-table">' + lignes + '</div>' +
      '<p class="muted" style="margin:10px 0 0;font-size:.86rem">XP total — seuls un pseudo et un score sont échangés, jamais de nom réel ni de données scolaires.</p></div></section>';
  }

  function viewLigue() {
    const s = ligueEtat();
    nav = { view: "ligue" }; show("cp"); enter("ligue", viewLigue);
    cpTitle.textContent = "Ligue de la semaine"; cpSub.textContent = "Monte dans les divisions";
    const st = ligueStandings(s), rang = st.findIndex(x => x.moi) + 1, jr = ligueJoursRestants(s);
    const promo = s.promo && s.promo.quand === s.sem ? s.promo : null;
    const promoHTML = promo ? '<div class="qcard lig-promo ' + (promo.divApres > promo.divAvant ? "up" : promo.divApres < promo.divAvant ? "down" : "stay") + '">' +
      (promo.divApres > promo.divAvant ? '🎉 Promotion ! Tu montes en ' + LIGUE_DIV[promo.divApres].nom + (promo.gagne ? ' · ✨ +' + promo.gagne + ' étoiles' : '') + (promo.coffre ? ' · 🎁 coffre argent' : '') :
        promo.divApres < promo.divAvant ? '⬇️ Tu redescends en ' + LIGUE_DIV[promo.divApres].nom + '. On remonte cette semaine !' :
          '✅ Tu te maintiens' + (promo.gagne ? ' · ✨ +' + promo.gagne + ' étoiles' : '') + (promo.coffre ? ' · 🎁 coffre argent' : '')) + '</div>' : "";
    const rows = st.map((x, i) => {
      const zone = i < LIGUE_PROMO ? "promo" : i >= LIGUE_TAILLE - LIGUE_RELEG ? "releg" : "";
      return '<div class="lig-row ' + zone + (x.moi ? " moi" : "") + '"><span class="lig-pos">' + (i + 1) + '</span>' +
        '<span class="lig-nom">' + esc(x.nom) + (x.moi ? ' <b>(toi)</b>' : '') + '</span><span class="lig-xp">' + x.xp + ' XP</span></div>';
    }).join("");
    cpBody.innerHTML =
      '<section class="home-sec first"><div class="qcard lig-hero" style="--lig:' + LIGUE_DIV[s.div].c + '">' +
      '<div class="lig-hero-div">' + ligueDivHTML(s.div) + '</div>' +
      '<div class="lig-hero-xp"><b>' + ligueXPsemaine(s) + '</b><small>XP cette semaine</small></div>' +
      '<div class="lig-hero-meta">' + rang + 'ᵉ sur ' + LIGUE_TAILLE + ' · ' + (jr <= 0 ? "dernier jour" : jr + " jour" + (jr > 1 ? "s" : "") + " restant" + (jr > 1 ? "s" : "")) + '</div></div></section>' +
      promoHTML +
      '<section class="home-sec"><h2 class="eyebrow">Division ' + LIGUE_DIV[s.div].nom + '</h2>' +
      '<p class="muted" style="margin:-4px 0 10px">Les <b>' + LIGUE_PROMO + ' premiers</b> montent 🔼, les <b>' + LIGUE_RELEG + ' derniers</b> descendent 🔽. Gagne de l\'XP en révisant, en jouant et au défi du jour.</p>' +
      '<div class="qcard"><div class="lig-table big">' + rows + '</div></div></section>' +
      ligueEnLigneHTML();
    window.scrollTo(0, 0);
    if ($("ligAmis") && typeof viewAmis === "function") $("ligAmis").onclick = () => viewAmis();
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__LIGUE = { etat: ligueEtat, xpSemaine: ligueXPsemaine, standings: ligueStandings, rang: ligueMonRang, voir: viewLigue, div: () => LIGUE_DIV, forcer: (o) => { lsSet(LIGUE, Object.assign(lsGet(LIGUE, {}) || {}, o)); } };
  /*TEST-DEV-FIN*/
