  // =====================================================================
  //  ÉVÉNEMENTS — LOT 1 : FONDATION (collection + monnaie d'événement)
  //  RÈGLE CLÉ : les cosmétiques (mascottes, couleurs, thèmes, ambiances,
  //  bannières, cadres, avatars) se gagnent UNIQUEMENT dans les ÉVÉNEMENTS,
  //  plus jamais avec l'XP / le niveau. L'XP ne sert qu'à la progression et au
  //  classement. Ici on pose l'inventaire partagé et la monnaie « étoiles de
  //  fête », consommés par l'Avent (LOT 2) et les lots suivants.
  //
  //  Donnée persistante : INV = "jeux-inventaire" = { etoiles:Number, objets:{id:ts} }
  //  AJOUTÉE à l'Export/Import ET au « Réinitialiser » (voir shell.js).
  //  Les choix (mascotte, couleur, thème, ambiance, bannière, cadre, avatar)
  //  restent rangés comme avant dans PROFIL / REGL (donc déjà sauvegardés) ;
  //  l'inventaire décide seulement de ce qui est DÉBLOQUÉ.
  // =====================================================================
  const INV = "jeux-inventaire";
  //  Clé d'inventaire = catégorie + ":" + id, pour éviter toute collision entre
  //  catégories (ex. thème « rose » vs couleur de mascotte « rose »).
  //  Catégories : ms (mascotte skin) · mc (mascotte couleur) · th (thème/accent)
  //  · amb (ambiance) · av (avatar emoji) · ban (bannière) · cad (cadre).
  function cosmoK(cat, id) { return cat + ":" + id; }
  // Objets TOUJOURS possédés (gratuits de base) : repli quand rien n'est gagné.
  const COSMO_DEF_SET = new Set(["ms:classique", "mc:menthe", "mc:ciel", "th:indigo", "amb:defaut", "av:🦊", "av:🐱", "ban:aucune", "cad:aucun"]);

  function invData() {
    const d = lsGet(INV, null);
    if (d && typeof d === "object") { d.etoiles = +d.etoiles || 0; d.objets = d.objets || {}; return d; }
    return { etoiles: 0, objets: {} };
  }
  function invSave(d) { lsSet(INV, { etoiles: Math.max(0, Math.round(d.etoiles || 0)), objets: d.objets || {}, _mig: d._mig ? 1 : 0 }); }
  function etoiles() { return invData().etoiles; }
  function etoilesAjout(n) { const d = invData(); d.etoiles = Math.max(0, d.etoiles + (+n || 0)); invSave(d); return d.etoiles; }
  function etoilesRetire(n) { return etoilesAjout(-Math.abs(+n || 0)); }
  // Possède un cosmétique ? (clé = "cat:id"). Défaut gratuit OU débloqué dans l'inventaire.
  function cosmoPossede(key) { return COSMO_DEF_SET.has(key) || !!invData().objets[key]; }
  // Débloque un objet (clé "cat:id") ; renvoie true seulement si c'est NOUVEAU.
  function cosmoDebloquer(key) {
    if (!key || cosmoPossede(key)) return false;
    const d = invData(); d.objets[key] = Date.now(); invSave(d); return true;
  }

  // -------- Bannières de profil (NOUVEAU) : bandeau décoratif en haut de l'accueil --------
  //  [id, nom, dégradé CSS]  — "aucune" = pas de bannière.
  const BANNIERES = [
    ["aucune", "Aucune", "none"],
    ["aurore", "Aurore", "linear-gradient(120deg,#6366f1,#ec4899)"],
    ["ocean", "Océan", "linear-gradient(120deg,#0ea5e9,#2dd4bf)"],
    ["foret", "Forêt", "linear-gradient(120deg,#16a34a,#84cc16)"],
    ["coucher", "Coucher de soleil", "linear-gradient(120deg,#f97316,#ef4444)"],
    ["bonbon", "Bonbon", "linear-gradient(120deg,#ec4899,#a855f7)"],
    ["nuit", "Ciel étoilé", "linear-gradient(120deg,#1e293b,#4338ca)"],
    ["neige", "Flocons", "linear-gradient(120deg,#0e7490,#93c5fd)"],
    ["or", "Doré", "linear-gradient(120deg,#d97706,#fbbf24)"]
  ];
  function banniereChoisie() {
    const id = (typeof regl === "function" ? regl().banniere : "") || "aucune";
    const b = BANNIERES.find(x => x[0] === id);
    return (b && cosmoPossede(cosmoK("ban", id))) ? b : BANNIERES[0];
  }
  // Bandeau affiché en haut de l'accueil (rien si "aucune").
  function banniereHomeHTML() {
    const b = banniereChoisie();
    if (b[0] === "aucune") return "";
    return '<div class="home-banniere" aria-hidden="true" style="background:' + b[2] + '"></div>';
  }

  // -------- Cadres d'avatar (NOUVEAU) : anneau autour de la pastille d'avatar --------
  //  [id, nom, aperçu CSS (dégradé), couleur unie de l'anneau]  — "aucun" = pas de cadre.
  const CADRES = [
    ["aucun", "Aucun", "transparent", "transparent"],
    ["or", "Or", "linear-gradient(135deg,#fbbf24,#d97706)", "#eab308"],
    ["argent", "Argent", "linear-gradient(135deg,#e2e8f0,#94a3b8)", "#94a3b8"],
    ["arcenciel", "Arc-en-ciel", "conic-gradient(from 0deg,#ef4444,#f59e0b,#10b981,#3b82f6,#a855f7,#ef4444)", "#a855f7"],
    ["flamme", "Flammes", "linear-gradient(135deg,#f97316,#ef4444)", "#f97316"],
    ["glace", "Glace", "linear-gradient(135deg,#38bdf8,#a5f3fc)", "#38bdf8"],
    ["houx", "Houx de Noël", "linear-gradient(135deg,#16a34a,#dc2626)", "#16a34a"]
  ];
  function cadreChoisi() {
    const id = (typeof regl === "function" ? regl().cadre : "") || "aucun";
    const c = CADRES.find(x => x[0] === id);
    return (c && cosmoPossede(cosmoK("cad", id))) ? c : CADRES[0];
  }
  // Pose la couleur d'anneau choisie sur :root (--cadre), utilisée par la pastille d'avatar.
  function appliquerCadre() {
    const c = cadreChoisi();
    try { document.documentElement.style.setProperty("--cadre", c[0] === "aucun" ? "transparent" : c[3]); } catch (e) {}
  }

  // -------- Migration douce : on garde l'apparence ACTUELLE du joueur --------
  //  Les cosmétiques étaient débloqués par niveau ; maintenant par événement.
  //  Pour ne rien casser, on débloque une seule fois ce que le joueur a DÉJÀ choisi.
  //  APPELÉE AU DÉMARRAGE (shell.js), quand profil()/REGL/lsGet existent déjà.
  function invMigration() {
    try {
      if (typeof lsGet !== "function") return;
      const d = invData();
      if (d._mig) return;
      const p = (typeof profil === "function" ? profil() : {}) || {};
      const r = (typeof lsGet === "function" ? lsGet(REGL, {}) : {}) || {};
      const garder = [];
      if (p.masc && p.masc.skin) garder.push(cosmoK("ms", p.masc.skin));
      if (p.masc && p.masc.color) garder.push(cosmoK("mc", p.masc.color));
      if (p.avatar) garder.push(cosmoK("av", p.avatar));
      if (r.accent) garder.push(cosmoK("th", r.accent));
      if (r.ambiance) garder.push(cosmoK("amb", r.ambiance));
      garder.forEach(key => { if (key && !COSMO_DEF_SET.has(key)) d.objets[key] = d.objets[key] || Date.now(); });
      d._mig = 1; invSave(d);
    } catch (e) {}
  }

  // -------- Petit portefeuille « étoiles de fête » (réutilisé partout) --------
  function walletHTML() {
    return '<span class="wallet"><span class="wallet-ico" aria-hidden="true">✨</span>' + etoiles() + '</span>';
  }

  // -------- Écran « Ma collection » : le HUB de tout ce qu'on a / reste à gagner --------
  //  Réutilise les sections cosmétiques des autres modules (décrochées du niveau).
  function collecCosmosStats() {
    // compte total d'objets cosmétiques et combien sont possédés (hors "aucun/aucune")
    let tot = 0, ok = 0;
    const ajoute = (cat, ids) => ids.forEach(id => { if (id === "aucun" || id === "aucune") return; tot++; if (cosmoPossede(cosmoK(cat, id))) ok++; });
    try { ajoute("ms", MASC_SKINS.map(x => x[0])); } catch (e) {}
    try { ajoute("mc", MASC_COLORS.map(x => x[0])); } catch (e) {}
    try { ajoute("th", RC_THEMES.map(x => x[0])); } catch (e) {}
    try { ajoute("amb", AMBIANCES.map(x => x[0])); } catch (e) {}
    try { ajoute("av", RC_AVATARS.map(x => x[0])); } catch (e) {}
    ajoute("ban", BANNIERES.map(x => x[0]));
    ajoute("cad", CADRES.map(x => x[0]));
    return { tot: tot, ok: ok };
  }

  // Section générique « à choisir / à gagner » pour bannières.
  function bannieresSectionHTML() {
    const sel = banniereChoisie()[0];
    const cards = BANNIERES.map(b => {
      const owned = cosmoPossede(cosmoK("ban", b[0])), on = b[0] === sel;
      const prev = b[2] === "none" ? 'linear-gradient(120deg,var(--surface-2),var(--line))' : b[2];
      return '<button class="ban-card' + (on ? " sel" : "") + (owned ? "" : " lock") + '" type="button"' +
        (owned ? ' data-ban="' + b[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="ban-prev" style="background:' + prev + '"></span>' +
        '<b>' + esc(b[1]) + '</b><small>' + (owned ? (on ? "✓ Choisie" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec"><h2 class="eyebrow">🎀 Bannières de profil</h2><div class="rc-grid ban-grid">' + cards + '</div></section>';
  }
  function cadresSectionHTML() {
    const sel = cadreChoisi()[0];
    const cards = CADRES.map(c => {
      const owned = cosmoPossede(cosmoK("cad", c[0])), on = c[0] === sel;
      const prev = c[0] === "aucun" ? 'var(--line)' : c[2];
      return '<button class="cad-card' + (on ? " sel" : "") + (owned ? "" : " lock") + '" type="button"' +
        (owned ? ' data-cad="' + c[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="cad-prev" style="background:' + prev + '"><i></i></span>' +
        '<b>' + esc(c[1]) + '</b><small>' + (owned ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec"><h2 class="eyebrow">🖼️ Cadres d\'avatar</h2><div class="rc-grid cad-grid">' + cards + '</div></section>';
  }

  function viewMaCollection() {
    st = null; T = null; nav = { view: "ma-collection" }; show("cp"); enter("ma-collection", viewMaCollection);
    const cs = collecCosmosStats();
    let cartesOk = 0, cartesTot = 0;
    try { cartesOk = collecTotalPossede(); cartesTot = collecCartes().length; } catch (e) {}
    cpTitle.textContent = "Ma collection"; cpSub.textContent = "Tout se gagne dans les événements";
    cpBody.innerHTML =
      '<div class="collec-hero"><div class="ch-wallet"><span class="ch-star" aria-hidden="true">✨</span><b>' + etoiles() + '</b><small>étoiles de fête</small></div>' +
      '<div class="ch-stat"><b>' + cs.ok + ' / ' + cs.tot + '</b><small>cosmétiques</small></div>' +
      '<div class="ch-stat"><b>' + cartesOk + ' / ' + cartesTot + '</b><small>cartes</small></div></div>' +
      '<p class="muted collec-intro">Les mascottes, couleurs, thèmes, bannières, cadres et cartes se débloquent dans les <b>événements</b> (calendrier de l\'Avent, défis, coffres, boutique…), pas avec les niveaux.</p>' +
      (typeof viewBoutique === "function" ? '<button class="qcard sc-lien bout-entree" id="ouvrirBoutique" type="button"><b>🛍️ Boutique d\'événement</b><small>Dépense tes étoiles de fête pour débloquer des cosmétiques</small></button>' : "") +
      (typeof viewCoffres === "function" ? '<button class="qcard sc-lien bout-entree" id="ouvrirCoffres" type="button"><b>🎁 Coffres surprises' + (typeof coffresTotal === "function" && coffresTotal() > 0 ? ' · ' + coffresTotal() + ' à ouvrir' : '') + '</b><small>Étoiles, cartes ou cosmétiques au hasard</small></button>' : "") +
      (typeof mascSectionHTML === "function" ? mascSectionHTML() : "") +
      (typeof themesSectionHTML === "function" ? themesSectionHTML() : "") +
      (typeof ambSectionHTML === "function" ? ambSectionHTML() : "") +
      bannieresSectionHTML() +
      cadresSectionHTML() +
      (typeof avatarsSectionHTML === "function" ? avatarsSectionHTML() : "") +
      '<section class="home-sec"><div class="sec-head"><h2 class="eyebrow">🃏 Cartes à collectionner</h2><span class="muted">' + cartesOk + '/' + cartesTot + '</span></div>' +
      '<button class="qcard sc-lien" id="collecCartes" type="button"><b>Voir mes albums de cartes</b><small>Animaux, pays, espace, sciences, monuments…</small></button></section>';
    // Branchements (chaque section se recharge via viewMaCollection)
    if (typeof mascSectionWire === "function") mascSectionWire(cpBody, viewMaCollection);
    if (typeof themesSectionWire === "function") themesSectionWire(cpBody, viewMaCollection);
    if (typeof ambSectionWire === "function") ambSectionWire(cpBody, viewMaCollection);
    if (typeof avatarsSectionWire === "function") avatarsSectionWire(cpBody, viewMaCollection);
    cpBody.querySelectorAll("[data-ban]").forEach(b => b.onclick = () => { setRegl({ banniere: b.dataset.ban }); viewMaCollection(); });
    cpBody.querySelectorAll("[data-cad]").forEach(b => b.onclick = () => { setRegl({ cadre: b.dataset.cad }); if (typeof appliquerCadre === "function") appliquerCadre(); viewMaCollection(); });
    if ($("collecCartes") && typeof viewCollection === "function") $("collecCartes").onclick = () => viewCollection();
    if ($("ouvrirBoutique") && typeof viewBoutique === "function") $("ouvrirBoutique").onclick = () => viewBoutique();
    if ($("ouvrirCoffres") && typeof viewCoffres === "function") $("ouvrirCoffres").onclick = () => viewCoffres();
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__EVT = {
    etoiles: etoiles, ajout: etoilesAjout, possede: cosmoPossede, debloquer: cosmoDebloquer,
    defauts: COSMO_DEF_SET, bannieres: BANNIERES, cadres: CADRES, voir: () => viewMaCollection(), data: invData
  };
  /*TEST-DEV-FIN*/
