  // =====================================================================
  //  AIDE-MÉMOIRE (Lot B2) : des références à consulter, SANS quiz.
  //  Conjugaison, verbes irréguliers anglais, formulaire de maths, tableau
  //  périodique, dates clés d'histoire, repères de géographie.
  //  - Contenu original / factuel, 100 % hors ligne, lisible clair ET sombre.
  //  - Réutilise les données déjà présentes (EN_IRRV, HD, GP, GF) sans duplication.
  //  - Aucune donnée persistante : rien à ajouter à l'Export/Import ni au Réinit.
  //  - Noms préfixés « am » pour éviter toute collision dans l'IIFE commune.
  // =====================================================================
  const AM_TOPICS = [
    ["conj", "📝", "Conjugaison française", "être, avoir, aller… aux temps clés"],
    ["enirr", "🔁", "Verbes irréguliers anglais", "base · prétérit · participe passé · sens"],
    ["maths", "📐", "Formulaire de maths", "aires, volumes, Pythagore, Thalès, identités…"],
    ["chimie", "⚛️", "Tableau périodique", "les 36 premiers éléments, par famille"],
    ["dates", "📜", "Dates clés d'histoire", "une frise des grands repères"],
    ["geo", "🗺️", "Repères de géographie", "continents, océans, France, fleuves, capitales"]
  ];

  // ---------- Conjugaison française (je, tu, il/elle, nous, vous, ils/elles) ----------
  const AM_CONJ = {
    pron: ["je / j'", "tu", "il / elle", "nous", "vous", "ils / elles"],
    temps: [["Présent", "P"], ["Imparfait", "I"], ["Futur simple", "F"], ["Passé composé", "PC"]],
    verbes: [
      { inf: "être", note: "Auxiliaire. Participe passé : été.",
        P: ["suis", "es", "est", "sommes", "êtes", "sont"], I: ["étais", "étais", "était", "étions", "étiez", "étaient"],
        F: ["serai", "seras", "sera", "serons", "serez", "seront"], PC: ["ai été", "as été", "a été", "avons été", "avez été", "ont été"] },
      { inf: "avoir", note: "Auxiliaire. Participe passé : eu.",
        P: ["ai", "as", "a", "avons", "avez", "ont"], I: ["avais", "avais", "avait", "avions", "aviez", "avaient"],
        F: ["aurai", "auras", "aura", "aurons", "aurez", "auront"], PC: ["ai eu", "as eu", "a eu", "avons eu", "avez eu", "ont eu"] },
      { inf: "aller", note: "Passé composé avec être : le participe s'accorde.",
        P: ["vais", "vas", "va", "allons", "allez", "vont"], I: ["allais", "allais", "allait", "allions", "alliez", "allaient"],
        F: ["irai", "iras", "ira", "irons", "irez", "iront"], PC: ["suis allé(e)", "es allé(e)", "est allé(e)", "sommes allé(e)s", "êtes allé(e)(s)", "sont allé(e)s"] },
      { inf: "faire", note: "Participe passé : fait.",
        P: ["fais", "fais", "fait", "faisons", "faites", "font"], I: ["faisais", "faisais", "faisait", "faisions", "faisiez", "faisaient"],
        F: ["ferai", "feras", "fera", "ferons", "ferez", "feront"], PC: ["ai fait", "as fait", "a fait", "avons fait", "avez fait", "ont fait"] },
      { inf: "dire", note: "Participe passé : dit. Attention : vous dites.",
        P: ["dis", "dis", "dit", "disons", "dites", "disent"], I: ["disais", "disais", "disait", "disions", "disiez", "disaient"],
        F: ["dirai", "diras", "dira", "dirons", "direz", "diront"], PC: ["ai dit", "as dit", "a dit", "avons dit", "avez dit", "ont dit"] },
      { inf: "prendre", note: "Participe passé : pris. (comme apprendre, comprendre)",
        P: ["prends", "prends", "prend", "prenons", "prenez", "prennent"], I: ["prenais", "prenais", "prenait", "prenions", "preniez", "prenaient"],
        F: ["prendrai", "prendras", "prendra", "prendrons", "prendrez", "prendront"], PC: ["ai pris", "as pris", "a pris", "avons pris", "avez pris", "ont pris"] },
      { inf: "venir", note: "Passé composé avec être. Participe passé : venu.",
        P: ["viens", "viens", "vient", "venons", "venez", "viennent"], I: ["venais", "venais", "venait", "venions", "veniez", "venaient"],
        F: ["viendrai", "viendras", "viendra", "viendrons", "viendrez", "viendront"], PC: ["suis venu(e)", "es venu(e)", "est venu(e)", "sommes venu(e)s", "êtes venu(e)(s)", "sont venu(e)s"] },
      { inf: "pouvoir", note: "Participe passé : pu.",
        P: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"], I: ["pouvais", "pouvais", "pouvait", "pouvions", "pouviez", "pouvaient"],
        F: ["pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront"], PC: ["ai pu", "as pu", "a pu", "avons pu", "avez pu", "ont pu"] },
      { inf: "vouloir", note: "Participe passé : voulu.",
        P: ["veux", "veux", "veut", "voulons", "voulez", "veulent"], I: ["voulais", "voulais", "voulait", "voulions", "vouliez", "voulaient"],
        F: ["voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront"], PC: ["ai voulu", "as voulu", "a voulu", "avons voulu", "avez voulu", "ont voulu"] },
      { inf: "voir", note: "Participe passé : vu.",
        P: ["vois", "vois", "voit", "voyons", "voyez", "voient"], I: ["voyais", "voyais", "voyait", "voyions", "voyiez", "voyaient"],
        F: ["verrai", "verras", "verra", "verrons", "verrez", "verront"], PC: ["ai vu", "as vu", "a vu", "avons vu", "avez vu", "ont vu"] },
      { inf: "parler", note: "Modèle du 1ᵉʳ groupe (verbes en -er). Participe passé : parlé.",
        P: ["parle", "parles", "parle", "parlons", "parlez", "parlent"], I: ["parlais", "parlais", "parlait", "parlions", "parliez", "parlaient"],
        F: ["parlerai", "parleras", "parlera", "parlerons", "parlerez", "parleront"], PC: ["ai parlé", "as parlé", "a parlé", "avons parlé", "avez parlé", "ont parlé"] },
      { inf: "finir", note: "Modèle du 2ᵉ groupe (-ir, nous finissons). Participe passé : fini.",
        P: ["finis", "finis", "finit", "finissons", "finissez", "finissent"], I: ["finissais", "finissais", "finissait", "finissions", "finissiez", "finissaient"],
        F: ["finirai", "finiras", "finira", "finirons", "finirez", "finiront"], PC: ["ai fini", "as fini", "a fini", "avons fini", "avez fini", "ont fini"] },
      { inf: "vendre", note: "Modèle du 3ᵉ groupe en -re. Participe passé : vendu.",
        P: ["vends", "vends", "vend", "vendons", "vendez", "vendent"], I: ["vendais", "vendais", "vendait", "vendions", "vendiez", "vendaient"],
        F: ["vendrai", "vendras", "vendra", "vendrons", "vendrez", "vendront"], PC: ["ai vendu", "as vendu", "a vendu", "avons vendu", "avez vendu", "ont vendu"] }
    ]
  };

  // ---------- Formulaire de maths ----------
  const AM_MATHS = [
    ["Périmètres et aires", [
      ["Carré (côté c)", "Périmètre = 4 × c &nbsp;·&nbsp; Aire = c²"],
      ["Rectangle (L, l)", "Périmètre = 2 × (L + l) &nbsp;·&nbsp; Aire = L × l"],
      ["Triangle", "Aire = (base × hauteur) ÷ 2"],
      ["Cercle / disque (rayon r)", "Circonférence = 2 × π × r &nbsp;·&nbsp; Aire du disque = π × r²"],
      ["Parallélogramme", "Aire = base × hauteur"],
      ["Trapèze (bases B et b)", "Aire = ((B + b) × hauteur) ÷ 2"]
    ]],
    ["Volumes", [
      ["Cube (arête a)", "V = a³"],
      ["Pavé droit (L, l, h)", "V = L × l × h"],
      ["Prisme / cylindre", "V = aire de la base × hauteur"],
      ["Cylindre (rayon r, hauteur h)", "V = π × r² × h"],
      ["Pyramide / cône", "V = (aire de la base × hauteur) ÷ 3"],
      ["Boule (rayon r)", "V = (4 ÷ 3) × π × r³ &nbsp;·&nbsp; Aire = 4 × π × r²"]
    ]],
    ["Théorèmes", [
      ["Pythagore", "Dans un triangle rectangle : hypoténuse² = côté² + côté² &nbsp;(a² + b² = c²)"],
      ["Réciproque de Pythagore", "Si a² + b² = c², alors le triangle est rectangle."],
      ["Thalès", "Droites parallèles : AM/AB = AN/AC = MN/BC"],
      ["Trigonométrie (SOH-CAH-TOA)", "cos = adjacent/hypoténuse · sin = opposé/hypoténuse · tan = opposé/adjacent"]
    ]],
    ["Identités remarquables", [
      ["Carré d'une somme", "(a + b)² = a² + 2ab + b²"],
      ["Carré d'une différence", "(a − b)² = a² − 2ab + b²"],
      ["Produit remarquable", "(a + b)(a − b) = a² − b²"]
    ]],
    ["Nombres et calcul", [
      ["Pourcentage", "t % de N = N × t ÷ 100"],
      ["Augmenter / diminuer de t %", "× (1 + t/100) &nbsp;·&nbsp; × (1 − t/100)"],
      ["Proportionnalité (produit en croix)", "a/b = c/d &nbsp;⟹&nbsp; a × d = b × c"],
      ["Fractions", "a/b + c/d = (a·d + c·b)/(b·d) · a/b × c/d = (a·c)/(b·d) · diviser = × l'inverse"],
      ["Puissances", "aⁿ × aᵐ = aⁿ⁺ᵐ · aⁿ ÷ aᵐ = aⁿ⁻ᵐ · (aⁿ)ᵐ = aⁿˣᵐ · a⁰ = 1"],
      ["Priorités de calcul", "1) parenthèses 2) puissances 3) × et ÷ 4) + et −"]
    ]]
  ];

  // ---------- Tableau périodique (36 premiers éléments) ----------
  // [numéro, symbole, nom, famille]
  const AM_ELEMENTS = [
    [1, "H", "Hydrogène", "nm"], [2, "He", "Hélium", "no"], [3, "Li", "Lithium", "al"], [4, "Be", "Béryllium", "at"],
    [5, "B", "Bore", "md"], [6, "C", "Carbone", "nm"], [7, "N", "Azote", "nm"], [8, "O", "Oxygène", "nm"],
    [9, "F", "Fluor", "ha"], [10, "Ne", "Néon", "no"], [11, "Na", "Sodium", "al"], [12, "Mg", "Magnésium", "at"],
    [13, "Al", "Aluminium", "pt"], [14, "Si", "Silicium", "md"], [15, "P", "Phosphore", "nm"], [16, "S", "Soufre", "nm"],
    [17, "Cl", "Chlore", "ha"], [18, "Ar", "Argon", "no"], [19, "K", "Potassium", "al"], [20, "Ca", "Calcium", "at"],
    [21, "Sc", "Scandium", "tr"], [22, "Ti", "Titane", "tr"], [23, "V", "Vanadium", "tr"], [24, "Cr", "Chrome", "tr"],
    [25, "Mn", "Manganèse", "tr"], [26, "Fe", "Fer", "tr"], [27, "Co", "Cobalt", "tr"], [28, "Ni", "Nickel", "tr"],
    [29, "Cu", "Cuivre", "tr"], [30, "Zn", "Zinc", "tr"], [31, "Ga", "Gallium", "pt"], [32, "Ge", "Germanium", "md"],
    [33, "As", "Arsenic", "md"], [34, "Se", "Sélénium", "nm"], [35, "Br", "Brome", "ha"], [36, "Kr", "Krypton", "no"]
  ];
  const AM_FAM = { al: ["#ffd9cc", "Métaux alcalins"], at: ["#ffe9a8", "Alcalino-terreux"], tr: ["#cfe8ff", "Métaux de transition"],
    pt: ["#dfe3ea", "Métaux pauvres"], md: ["#d4f0c0", "Métalloïdes"], nm: ["#c9f0d2", "Non-métaux"], ha: ["#e3d4ff", "Halogènes"], no: ["#f8d9a8", "Gaz nobles"] };

  // ---------- Repères de géographie (contenu original + réutilisation GP/GF) ----------
  const AM_CONTINENTS = ["Afrique", "Amérique du Nord", "Amérique du Sud", "Antarctique", "Asie", "Europe", "Océanie"];
  const AM_OCEANS = ["Océan Pacifique (le plus grand)", "Océan Atlantique", "Océan Indien", "Océan Arctique", "Océan Austral (Antarctique)"];
  const AM_REGIONS = ["Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Bretagne", "Centre-Val de Loire", "Corse", "Grand Est",
    "Hauts-de-France", "Île-de-France", "Normandie", "Nouvelle-Aquitaine", "Occitanie", "Pays de la Loire", "Provence-Alpes-Côte d'Azur"];
  const AM_DROM = ["Guadeloupe", "Martinique", "Guyane", "La Réunion", "Mayotte"];
  const AM_MASSIFS = [["Alpes", "plus haut sommet : le mont Blanc, 4 807 m"], ["Pyrénées", "frontière avec l'Espagne"],
    ["Massif central", "au centre-sud de la France"], ["Jura", "frontière avec la Suisse"], ["Vosges", "à l'est"], ["Ardennes", "au nord-est"]];
  const AM_MERS = ["la Manche (nord-ouest)", "la mer du Nord (nord)", "l'océan Atlantique (ouest)", "la mer Méditerranée (sud)"];

  // ---------- Rendu ----------
  function amConj(v) {
    return '<p class="am-note">' + esc(v.note) + '</p>' + '<div class="am-blocks">' +
      AM_CONJ.temps.map(t => '<div class="am-block"><h4>' + t[0] + '</h4><table class="am-table"><tbody>' +
        AM_CONJ.pron.map((p, i) => '<tr><td class="am-pron">' + p + '</td><td>' + v[t[1]][i] + '</td></tr>').join("") +
        '</tbody></table></div>').join("") + '</div>';
  }

  function amView(id) {
    const topic = AM_TOPICS.find(t => t[0] === id); if (!topic) return amMenu();
    st = null; T = null; nav = { view: "aide:" + id }; show("cp"); enter("aide:" + id, () => amView(id));
    cpTitle.textContent = topic[1] + " " + topic[2]; cpSub.textContent = "Aide-mémoire · à consulter";
    let body = "";
    if (id === "conj") {
      amSt.verbe = amSt.verbe || AM_CONJ.verbes[0].inf;
      const v = AM_CONJ.verbes.find(x => x.inf === amSt.verbe) || AM_CONJ.verbes[0];
      body = '<div class="am-chips chips" role="group" aria-label="Choisir un verbe">' +
        AM_CONJ.verbes.map(x => '<button type="button" class="fchip" data-v="' + esc(x.inf) + '" aria-pressed="' + (x.inf === v.inf) + '">' + esc(x.inf) + '</button>').join("") +
        '</div><div class="qcard am-card"><h3 class="am-h">' + esc(v.inf) + '</h3>' + amConj(v) + '</div>';
    } else if (id === "enirr") {
      const tous = amSt.enAll, liste = tous ? EN_IRRV : EN_IRRV.filter(x => x.ess);
      body = '<div class="am-chips chips" role="group" aria-label="Choisir la liste">' +
        '<button type="button" class="fchip" data-en="0" aria-pressed="' + (!tous) + '">Les essentiels</button>' +
        '<button type="button" class="fchip" data-en="1" aria-pressed="' + (!!tous) + '">Tous (' + EN_IRRV.length + ')</button></div>' +
        '<div class="qcard am-card"><div class="am-scroll"><table class="am-table am-irr"><thead><tr><th>Base</th><th>Prétérit</th><th>Participe passé</th><th>Sens</th></tr></thead><tbody>' +
        liste.map(x => '<tr><td><b>' + esc(x.b) + '</b></td><td>' + esc(x.p.replace(/\//g, " / ")) + '</td><td>' + esc(x.pp.replace(/\//g, " / ")) + '</td><td class="am-fr">' + esc(x.fr) + '</td></tr>').join("") +
        '</tbody></table></div></div>';
    } else if (id === "maths") {
      body = AM_MATHS.map(sec => '<div class="qcard am-card"><h3 class="am-h">' + sec[0] + '</h3><table class="am-table am-form"><tbody>' +
        sec[1].map(r => '<tr><td class="am-k">' + r[0] + '</td><td class="am-f">' + r[1] + '</td></tr>').join("") + '</tbody></table></div>').join("");
    } else if (id === "chimie") {
      body = '<div class="qcard am-card"><p class="am-note">Les 36 premiers éléments, dans l\'ordre de leur numéro atomique (Z). Couleur = famille.</p>' +
        '<div class="am-grid">' + AM_ELEMENTS.map(e => '<div class="am-tile" style="background:' + AM_FAM[e[3]][0] + '"><span class="am-z">' + e[0] + '</span><span class="am-sym">' + e[1] + '</span><span class="am-nom">' + esc(e[2]) + '</span></div>').join("") + '</div>' +
        '<div class="am-leg">' + Object.keys(AM_FAM).map(k => '<span class="am-lg"><i style="background:' + AM_FAM[k][0] + '"></i>' + AM_FAM[k][1] + '</span>').join("") + '</div></div>';
    } else if (id === "dates") {
      const periodes = [["Antiquité", -10000, 476], ["Moyen Âge", 476, 1492], ["Temps modernes", 1492, 1789], ["Époque contemporaine", 1789, 3000]];
      const H = HD.slice().sort((a, b) => a.y - b.y);
      body = periodes.map(p => {
        const l = H.filter(x => x.y >= p[1] && x.y < p[2]); if (!l.length) return "";
        return '<div class="qcard am-card"><h3 class="am-h">' + p[0] + '</h3><table class="am-table am-dates"><tbody>' +
          l.map(x => '<tr><td class="am-an">' + amAn(x.y) + '</td><td>' + esc(x.e) + '</td></tr>').join("") + '</tbody></table></div>';
      }).join("");
    } else if (id === "geo") {
      const euro = GP.filter(x => x.co === "Europe");
      const liste = (arr, f) => '<ul class="am-list">' + arr.map(f).join("") + '</ul>';
      body =
        '<div class="qcard am-card"><h3 class="am-h">Continents et océans</h3>' +
          '<p class="am-sub">Les continents</p>' + liste(AM_CONTINENTS, c => '<li>' + esc(c) + '</li>') +
          '<p class="am-sub">Les océans</p>' + liste(AM_OCEANS, c => '<li>' + esc(c) + '</li>') + '</div>' +
        '<div class="qcard am-card"><h3 class="am-h">La France</h3>' +
          '<p class="am-sub">13 régions métropolitaines</p>' + liste(AM_REGIONS, c => '<li>' + esc(c) + '</li>') +
          '<p class="am-sub">5 régions d\'outre-mer (DROM)</p>' + liste(AM_DROM, c => '<li>' + esc(c) + '</li>') +
          '<p class="am-sub">Reliefs (massifs montagneux)</p><table class="am-table"><tbody>' + AM_MASSIFS.map(m => '<tr><td class="am-k">' + esc(m[0]) + '</td><td>' + esc(m[1]) + '</td></tr>').join("") + '</tbody></table>' +
          '<p class="am-sub">Mers et océan qui bordent la France</p>' + liste(AM_MERS, c => '<li>' + esc(c) + '</li>') + '</div>' +
        '<div class="qcard am-card"><h3 class="am-h">Grands fleuves</h3><table class="am-table"><tbody>' +
          GF.map(f => '<tr><td class="am-k">' + esc(f.n) + '</td><td>se jette dans ' + esc(f.mer) + '</td></tr>').join("") + '</tbody></table></div>' +
        '<div class="qcard am-card"><h3 class="am-h">Capitales d\'Europe</h3><div class="am-scroll"><table class="am-table"><tbody>' +
          euro.map(x => '<tr><td>' + x.fl + ' ' + esc(x.p) + '</td><td class="am-k">' + esc(x.c) + '</td></tr>').join("") + '</tbody></table></div></div>';
    }
    cpBody.innerHTML = body + '<button class="link" id="amBack" type="button">Retour à l\'aide-mémoire</button>';
    cpBody.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { amSt.verbe = b.dataset.v; amView("conj"); });
    cpBody.querySelectorAll("[data-en]").forEach(b => b.onclick = () => { amSt.enAll = b.dataset.en === "1"; amView("enirr"); });
    if ($("amBack")) $("amBack").onclick = () => { if (!navBack()) amMenu(); };
    window.scrollTo(0, 0);
  }
  const amAn = y => y < 0 ? (-y) + " av. J.-C." : String(y);
  const amSt = { verbe: "", enAll: false };

  function amMenu() {
    st = null; T = null; nav = { view: "aide" }; show("cp"); enter("aide", amMenu);
    cpTitle.textContent = "Aide-mémoire"; cpSub.textContent = "Des références à consulter, sans quiz";
    cpBody.innerHTML = '<p class="am-intro">Tout ce qu\'on garde sous la main : à regarder quand tu en as besoin, sans test.</p>' +
      AM_TOPICS.map(t => '<button class="row" type="button" data-t="' + t[0] + '"><span class="ico" aria-hidden="true">' + t[1] + '</span>' +
        '<span class="rb-txt"><b>' + esc(t[2]) + '</b><small>' + esc(t[3]) + '</small></span><span class="chev" aria-hidden="true">›</span></button>').join("");
    cpBody.querySelectorAll("[data-t]").forEach(b => b.onclick = () => amView(b.dataset.t));
    window.scrollTo(0, 0);
  }
  function viewAideMemoire() { amMenu(); }
