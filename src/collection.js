  // =====================================================================
  //  LOT 3 — CARTES À COLLECTIONNER + ALBUMS
  //  Des cartes (emoji léger + petite info éducative au dos) rangées en albums
  //  à compléter. Gagnées en progressant : à la fin d'un test (garanties sur un
  //  sans-faute ou un record, sinon une chance), et via le défi/les séries (LOT 4+).
  //  Contenu 100 % original, images = emoji (0 fichier, hors ligne).
  //  Donnée persistante : COLLEC = "jeux-collection" { id: date }. AJOUTÉE à
  //  l'Export/Import et au « Réinitialiser » (c'est de la progression de jeu).
  //  rarete : 1 commune · 2 rare · 3 légendaire (couleur de la carte).
  // =====================================================================
  const COLLEC = "jeux-collection";
  const CARTES_ALBUMS = [
    { id: "animaux", nom: "Animaux du monde", icone: "🦁", cartes: [
      { id: "an_lion", nom: "Lion", emoji: "🦁", rarete: 1, info: "Le lion vit dans les savanes d'Afrique. Il vit en groupe appelé « troupe » et le mâle porte une crinière." },
      { id: "an_elephant", nom: "Éléphant", emoji: "🐘", rarete: 1, info: "L'éléphant d'Afrique est le plus grand animal terrestre. Il se sert de sa trompe pour boire et saisir sa nourriture." },
      { id: "an_dauphin", nom: "Dauphin", emoji: "🐬", rarete: 2, info: "Le dauphin est un mammifère marin très intelligent. Il respire l'air par un évent situé sur sa tête." },
      { id: "an_aigle", nom: "Aigle", emoji: "🦅", rarete: 2, info: "L'aigle a une vue perçante : il repère une proie à plusieurs kilomètres. C'est un rapace." },
      { id: "an_manchot", nom: "Manchot", emoji: "🐧", rarete: 1, info: "Le manchot vit surtout dans l'hémisphère sud. Il ne vole pas mais nage très bien pour attraper des poissons." },
      { id: "an_tigre", nom: "Tigre", emoji: "🐯", rarete: 2, info: "Le tigre est le plus grand des félins. Ses rayures sont uniques, comme des empreintes." },
      { id: "an_abeille", nom: "Abeille", emoji: "🐝", rarete: 1, info: "L'abeille butine les fleurs et fabrique le miel. En transportant le pollen, elle aide les plantes à se reproduire." },
      { id: "an_cameleon", nom: "Caméléon", emoji: "🦎", rarete: 3, info: "Le caméléon peut changer de couleur et bouger ses deux yeux séparément. Sa langue est plus longue que son corps." },
      { id: "an_tortue", nom: "Tortue", emoji: "🐢", rarete: 2, info: "Certaines tortues vivent plus de 100 ans. Leur carapace les protège des prédateurs." },
      { id: "an_renard", nom: "Renard", emoji: "🦊", rarete: 1, info: "Le renard roux est un animal rusé et discret. Il mange de tout : petits animaux, fruits et insectes." }
    ]},
    { id: "pays", nom: "Pays du monde", icone: "🌍", cartes: [
      { id: "pa_fr", nom: "France", emoji: "🇫🇷", rarete: 1, info: "Capitale : Paris. On y parle français. Monument célèbre : la tour Eiffel." },
      { id: "pa_es", nom: "Espagne", emoji: "🇪🇸", rarete: 1, info: "Capitale : Madrid. On y parle espagnol. Pays du flamenco et de la paella." },
      { id: "pa_it", nom: "Italie", emoji: "🇮🇹", rarete: 1, info: "Capitale : Rome. On y parle italien. Pays en forme de botte, patrie des pâtes et des pizzas." },
      { id: "pa_de", nom: "Allemagne", emoji: "🇩🇪", rarete: 2, info: "Capitale : Berlin. On y parle allemand. C'est le pays le plus peuplé d'Europe de l'Ouest." },
      { id: "pa_uk", nom: "Royaume-Uni", emoji: "🇬🇧", rarete: 2, info: "Capitale : Londres. On y parle anglais. Il est formé de plusieurs nations, dont l'Angleterre et l'Écosse." },
      { id: "pa_jp", nom: "Japon", emoji: "🇯🇵", rarete: 2, info: "Capitale : Tokyo. On y parle japonais. C'est un archipel d'îles dans l'océan Pacifique." },
      { id: "pa_br", nom: "Brésil", emoji: "🇧🇷", rarete: 2, info: "Capitale : Brasilia. On y parle portugais. La forêt amazonienne y occupe un immense territoire." },
      { id: "pa_eg", nom: "Égypte", emoji: "🇪🇬", rarete: 3, info: "Capitale : Le Caire. Le Nil traverse le pays. On y trouve les célèbres pyramides de Gizeh." },
      { id: "pa_ca", nom: "Canada", emoji: "🇨🇦", rarete: 2, info: "Capitale : Ottawa. On y parle anglais et français. C'est le deuxième plus grand pays du monde." },
      { id: "pa_au", nom: "Australie", emoji: "🇦🇺", rarete: 3, info: "Capitale : Canberra. On y parle anglais. On y trouve des animaux uniques comme le kangourou et le koala." }
    ]},
    { id: "espace", nom: "Système solaire", icone: "🪐", cartes: [
      { id: "es_soleil", nom: "Le Soleil", emoji: "☀️", rarete: 2, info: "Le Soleil est une étoile. Il éclaire et réchauffe la Terre. On ne doit jamais le regarder directement." },
      { id: "es_terre", nom: "La Terre", emoji: "🌍", rarete: 1, info: "La Terre est la seule planète connue où vivent des êtres vivants. Elle tourne autour du Soleil en un an." },
      { id: "es_lune", nom: "La Lune", emoji: "🌙", rarete: 1, info: "La Lune est le satellite naturel de la Terre. Elle provoque les marées et change d'aspect au fil du mois." },
      { id: "es_mars", nom: "Mars", emoji: "🔴", rarete: 2, info: "Mars est surnommée la « planète rouge » à cause de son sol riche en fer rouillé." },
      { id: "es_jupiter", nom: "Jupiter", emoji: "🪐", rarete: 2, info: "Jupiter est la plus grosse planète du système solaire. On y voit une énorme tempête : la Grande Tache rouge." },
      { id: "es_saturne", nom: "Saturne", emoji: "💫", rarete: 3, info: "Saturne est entourée de magnifiques anneaux faits de glace et de roches." },
      { id: "es_etoile", nom: "Les étoiles", emoji: "⭐", rarete: 1, info: "Les étoiles sont d'immenses boules de gaz brûlant. Leur lumière met parfois des années à nous parvenir." },
      { id: "es_comete", nom: "Comète", emoji: "☄️", rarete: 3, info: "Une comète est une boule de glace et de poussière. En s'approchant du Soleil, elle forme une longue queue." },
      { id: "es_fusee", nom: "Fusée", emoji: "🚀", rarete: 2, info: "Une fusée sert à envoyer des satellites et des astronautes dans l'espace, au-delà de l'atmosphère." }
    ]},
    { id: "sciences", nom: "Inventions & sciences", icone: "💡", cartes: [
      { id: "sc_roue", nom: "La roue", emoji: "🛞", rarete: 1, info: "La roue a été inventée il y a plus de 5 000 ans. Elle a transformé les transports et les machines." },
      { id: "sc_ampoule", nom: "L'ampoule", emoji: "💡", rarete: 1, info: "L'ampoule électrique a permis de s'éclairer sans feu. Elle a rendu possible la vie la nuit." },
      { id: "sc_imprimerie", nom: "L'imprimerie", emoji: "📜", rarete: 2, info: "L'imprimerie, perfectionnée par Gutenberg au XVe siècle, a permis de copier les livres en grand nombre." },
      { id: "sc_boussole", nom: "La boussole", emoji: "🧭", rarete: 2, info: "La boussole indique le nord grâce à une aiguille aimantée. Elle a aidé les marins à se repérer." },
      { id: "sc_microscope", nom: "Le microscope", emoji: "🔬", rarete: 2, info: "Le microscope grossit le minuscule : il a permis de découvrir les cellules et les microbes." },
      { id: "sc_telephone", nom: "Le téléphone", emoji: "📞", rarete: 1, info: "Le téléphone transmet la voix à distance. Aujourd'hui, le smartphone fait bien plus encore." },
      { id: "sc_vaccin", nom: "Le vaccin", emoji: "💉", rarete: 3, info: "Le vaccin entraîne le corps à se défendre contre une maladie. Il a sauvé des millions de vies." },
      { id: "sc_ordinateur", nom: "L'ordinateur", emoji: "💻", rarete: 2, info: "L'ordinateur calcule très vite et stocke des informations. Internet relie les ordinateurs du monde entier." },
      { id: "sc_avion", nom: "L'avion", emoji: "✈️", rarete: 3, info: "Les frères Wright ont réussi le premier vol motorisé en 1903. L'avion a rapproché les continents." }
    ]},
    { id: "monuments", nom: "Monuments du monde", icone: "🗼", cartes: [
      { id: "mo_eiffel", nom: "Tour Eiffel", emoji: "🗼", rarete: 1, info: "Construite à Paris en 1889, la tour Eiffel mesure plus de 300 mètres. C'est un symbole de la France." },
      { id: "mo_liberte", nom: "Statue de la Liberté", emoji: "🗽", rarete: 2, info: "Offerte par la France aux États-Unis, elle se dresse à New York et symbolise la liberté." },
      { id: "mo_pyramide", nom: "Pyramides d'Égypte", emoji: "🔺", rarete: 3, info: "Les pyramides de Gizeh étaient des tombeaux de pharaons, bâties il y a plus de 4 500 ans." },
      { id: "mo_colisee", nom: "Colisée", emoji: "🏟️", rarete: 2, info: "À Rome, cet immense amphithéâtre accueillait des combats de gladiateurs devant des milliers de spectateurs." },
      { id: "mo_muraille", nom: "Grande Muraille", emoji: "🧱", rarete: 3, info: "La Grande Muraille de Chine s'étend sur des milliers de kilomètres. Elle protégeait le pays des invasions." },
      { id: "mo_joconde", nom: "La Joconde", emoji: "🖼️", rarete: 3, info: "Peinte par Léonard de Vinci, ce portrait est exposé au musée du Louvre, à Paris." },
      { id: "mo_chateau", nom: "Château fort", emoji: "🏰", rarete: 1, info: "Au Moyen Âge, le château fort protégeait les habitants grâce à ses murailles et ses tours." },
      { id: "mo_statue", nom: "Statue antique", emoji: "🗿", rarete: 2, info: "Les statues géantes de l'île de Pâques, les moaïs, ont été sculptées il y a plusieurs siècles." }
    ]}
  ];

  // LOT 5 : un doublon se convertit en étoiles de fête (selon la rareté), et compléter
  // un album rapporte un bonus unique. Les méta-clés (_alb_*, _dupE) sont rangées dans le
  // même objet COLLEC ; elles commencent par « _ » et ne correspondent à aucun id de carte,
  // donc elles sont ignorées par les compteurs et fusionnent sans heurt à l'import.
  const CARTE_DUP_ETOILES = { 1: 2, 2: 4, 3: 8 };
  const CARTE_ALBUM_BONUS = 25;
  function collecGet() { return lsGet(COLLEC, {}) || {}; }
  function collecPossede(id) { return !!collecGet()[id]; }
  function collecCartes() { return CARTES_ALBUMS.reduce((a, al) => a.concat(al.cartes.map(c => ({ al: al, c: c }))), []); }
  function collecTotalPossede() { const o = collecGet(); return collecCartes().filter(x => o[x.c.id]).length; }
  function collecAlbumComplet(alId, owned) { owned = owned || collecGet(); const al = CARTES_ALBUMS.find(a => a.id === alId); return !!al && al.cartes.every(c => owned[c.id]); }
  function collecAlbumsFinis() { const o = collecGet(); return CARTES_ALBUMS.filter(al => al.cartes.every(c => o[c.id])).length; }
  function collecDupEtoiles() { return +(collecGet()["_dupE"] || 0); }
  // Tire une carte encore manquante (pondérée par rareté), l'enregistre et la renvoie. null si tout possédé.
  // Si la carte complète son album pour la première fois : bonus d'étoiles (pick.albumFini / pick.bonus).
  function carteGagner() {
    const owned = collecGet(), manquantes = collecCartes().filter(x => !owned[x.c.id]);
    if (!manquantes.length) return null;
    const poids = manquantes.map(x => x.c.rarete === 3 ? 1 : x.c.rarete === 2 ? 3 : 6);
    let tot = poids.reduce((a, b) => a + b, 0), r = Math.random() * tot, idx = 0;
    for (; idx < poids.length; idx++) { r -= poids[idx]; if (r <= 0) break; }
    const pick = manquantes[Math.min(idx, manquantes.length - 1)];
    owned[pick.c.id] = Date.now();
    let bonus = 0, albumFini = false;
    if (collecAlbumComplet(pick.al.id, owned) && !owned["_alb_" + pick.al.id]) {
      owned["_alb_" + pick.al.id] = Date.now(); bonus = CARTE_ALBUM_BONUS; albumFini = true;
      if (typeof etoilesAjout === "function") etoilesAjout(bonus);
    }
    lsSet(COLLEC, owned);
    pick.albumFini = albumFini; pick.bonus = bonus;
    return pick;
  }
  // Tirage unifié pour les événements (défi, Avent, coffres, boutique) : une nouvelle carte si
  // possible, sinon un DOUBLON converti en étoiles de fête. Renvoie { pick, doublon, carte, etoiles }.
  function carteTirer() {
    const pick = carteGagner();
    if (pick) return { pick: pick, doublon: false, carte: pick.c, etoiles: pick.bonus || 0 };
    const all = collecCartes(), x = all[Math.floor(Math.random() * all.length)] || all[0];
    const et = CARTE_DUP_ETOILES[x.c.rarete] || 2, owned = collecGet();
    owned["_dupE"] = (+owned["_dupE"] || 0) + et; lsSet(COLLEC, owned);
    if (typeof etoilesAjout === "function") etoilesAjout(et);
    return { pick: null, doublon: true, carte: x.c, album: x.al, etoiles: et };
  }
  // Récompense de fin de test : garantie sur sans-faute/record, sinon 50 % si au moins la moitié juste.
  function carteRecompenseTest(reaction, reussies, total) {
    if (reaction && (reaction.perfect || reaction.record || reaction.levelUp)) return carteGagner();
    if (total && reussies >= Math.ceil(total / 2) && Math.random() < 0.5) return carteGagner();
    return null;
  }
  const CARTE_RARETE = { 1: ["commune", "Commune"], 2: ["rare", "Rare"], 3: ["legend", "Légendaire"] };
  function carteFaceHTML(c, cls) {
    return '<div class="carte ' + CARTE_RARETE[c.rarete][0] + (cls ? " " + cls : "") + '"><span class="carte-em" aria-hidden="true">' + c.emoji + '</span><b class="carte-nom">' + esc(c.nom) + '</b><span class="carte-rar">' + CARTE_RARETE[c.rarete][1] + '</span></div>';
  }
  // Bloc « Nouvelle carte ! » affiché dans le bilan quand une carte est gagnée.
  function carteGagneeHTML(pick) {
    if (!pick) return "";
    return '<button class="carte-gagnee" id="carteGagnee" type="button" aria-label="Voir ma collection">' +
      '<div class="cg-txt"><b>🎁 Nouvelle carte !</b><small>' + esc(pick.c.nom) + ' · album « ' + esc(pick.al.nom) + ' »</small>' +
      (pick.albumFini ? '<small class="cg-bonus">🏅 Album complété ! ✨ +' + pick.bonus + ' étoiles</small>' : '') + '</div>' +
      carteFaceHTML(pick.c, "mini") + '</button>';
  }
  // Bloc « doublon » : carte déjà possédée convertie en étoiles de fête (coffres/boutique).
  function carteDoublonHTML(tir) {
    if (!tir || !tir.doublon) return "";
    return '<div class="carte-gagnee doublon"><div class="cg-txt"><b>🃏 Carte en double</b><small>' + esc(tir.carte.nom) + ' · convertie en ✨ +' + tir.etoiles + ' étoiles</small></div>' + carteFaceHTML(tir.carte, "mini") + '</div>';
  }

  // Écran « Ma collection » : albums, cartes obtenues (face + info au clic) / manquantes (verrouillées).
  let collecRetourne = {};   // id -> true quand la carte est retournée (info au dos)
  function viewCollection() {
    st = null; T = null; nav = { view: "collection" }; show("cp"); enter("collection", viewCollection);
    const owned = collecGet(), total = collecCartes().length, nb = collecTotalPossede();
    cpTitle.textContent = "Ma collection"; cpSub.textContent = nb + " / " + total + " cartes · touche une carte pour lire son info";
    const albums = CARTES_ALBUMS.map(al => {
      const poss = al.cartes.filter(c => owned[c.id]).length, complet = poss === al.cartes.length, pct = Math.round(poss / al.cartes.length * 100);
      const cartes = al.cartes.map(c => {
        if (!owned[c.id]) return '<div class="carte vide" aria-label="Carte à débloquer"><span class="carte-em" aria-hidden="true">❓</span><small>À débloquer</small></div>';
        if (collecRetourne[c.id]) return '<button class="carte dos ' + CARTE_RARETE[c.rarete][0] + '" type="button" data-flip="' + c.id + '"><small class="carte-info">' + esc(c.info) + '</small></button>';
        return '<button class="carte ' + CARTE_RARETE[c.rarete][0] + '" type="button" data-flip="' + c.id + '"><span class="carte-em" aria-hidden="true">' + c.emoji + '</span><b class="carte-nom">' + esc(c.nom) + '</b><span class="carte-rar">' + CARTE_RARETE[c.rarete][1] + '</span></button>';
      }).join("");
      return '<section class="home-sec"><div class="sec-head"><h2 class="eyebrow">' + al.icone + ' ' + esc(al.nom) + (complet ? ' <span class="alb-ok">✅ Complet</span>' : '') + '</h2><span class="muted">' + poss + '/' + al.cartes.length + '</span></div>' +
        '<div class="alb-bar"><i style="width:' + Math.max(3, pct) + '%"></i></div>' +
        '<div class="carte-grid">' + cartes + '</div></section>';
    }).join("");
    const finis = collecAlbumsFinis(), dupE = collecDupEtoiles();
    cpBody.innerHTML = '<div class="qcard collec-tot"><b>' + nb + ' / ' + total + '</b><small>cartes collectionnées · ' + finis + '/' + CARTES_ALBUMS.length + ' albums complets</small></div>' +
      '<p class="muted collec-info">Gagne des cartes au défi du jour, dans les événements et en réussissant tes tests. Compléter un album rapporte ✨ ' + CARTE_ALBUM_BONUS + ' étoiles. Une carte en double se transforme en étoiles de fête' + (dupE > 0 ? ' (déjà ✨ ' + dupE + ' gagnées ainsi)' : '') + '.</p>' +
      albums +
      (nb === 0 ? '<p class="muted">Réussis des tests pour gagner tes premières cartes ! Un sans-faute ou un record en donne une à coup sûr.</p>' : '');
    cpBody.querySelectorAll("[data-flip]").forEach(b => b.onclick = () => { const id = b.dataset.flip; collecRetourne[id] = !collecRetourne[id]; viewCollection(); });
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__COLLEC = { gagner: carteGagner, tirer: carteTirer, total: collecTotalPossede, voir: () => viewCollection(), cartes: collecCartes, albumsFinis: collecAlbumsFinis, dupEtoiles: collecDupEtoiles };
  /*TEST-DEV-FIN*/
