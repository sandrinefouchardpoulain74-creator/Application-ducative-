  // =====================================================================
  //  ANNALES BREVET / BAC (point 9)
  //  Questions ORIGINALES, de type Brevet/Bac, reformulées à partir des sujets OFFICIELS et PUBLICS de l'Éducation
  //  nationale (éduscol, annales du DNB et du baccalauréat). Ce ne sont pas les énoncés originaux et il n'y a AUCUN
  //  corrigé sous droits d'auteur (pas de contenu de sites privés ni de manuels). Rangées par examen, matière et niveau.
  //  Format d'une question : [difficulté(1-3), type, notion, rappel, énoncé, [bonne réponse, …distracteurs], explication].
  // =====================================================================
  const SRC_DNB = "D'après les sujets officiels du DNB (brevet), annales publiques éduscol / Éducation nationale.";
  const SRC_BAC = "D'après les sujets officiels du baccalauréat, annales publiques éduscol / Éducation nationale.";
  const ANNALES = [
    { exam: "Brevet", niv: "3e", mat: "Mathématiques", source: SRC_DNB, q: [
      [2, "calcul", "PGCD", "Décompose chaque nombre en facteurs premiers.", "Quel est le PGCD de 24 et 36 ?", ["12", "6", "8", "72"], "24 = 2³×3 et 36 = 2²×3² : le PGCD est 2²×3 = 12."],
      [2, "calcul", "Théorème de Pythagore", "Dans un triangle rectangle, le carré de l'hypoténuse est la somme des carrés des deux autres côtés.", "Un triangle rectangle a deux côtés de l'angle droit de 3 cm et 4 cm. Combien mesure l'hypoténuse ?", ["5 cm", "7 cm", "6 cm", "12 cm"], "√(3² + 4²) = √25 = 5."],
      [1, "calcul", "Proportionnalité", "Cherche le prix d'un kilo, puis multiplie.", "2 kg de pommes coûtent 3 €. Combien coûtent 5 kg au même prix au kilo ?", ["7,50 €", "7 €", "8 €", "6,50 €"], "3 ÷ 2 = 1,5 €/kg, puis 1,5 × 5 = 7,50 €."],
      [2, "calcul", "Pourcentage", "Baisser de 25 %, c'est garder 75 %.", "Un article à 80 € est soldé à −25 %. Quel est son prix soldé ?", ["60 €", "55 €", "65 €", "20 €"], "80 × 0,75 = 60 €."],
      [2, "calcul", "Équation", "Isole x : fais d'abord disparaître le nombre ajouté.", "Résous : 3x − 5 = 16.", ["x = 7", "x = 3", "x = 5", "x = 11"], "3x = 21, donc x = 7."],
      [1, "calcul", "Puissances de 10", "× 10³, c'est décaler la virgule de 3 rangs.", "Écris 5,2 × 10³ en écriture décimale.", ["5200", "520", "52000", "0,0052"], "5,2 × 1000 = 5200."],
      [1, "calcul", "Moyenne", "Additionne toutes les notes, divise par leur nombre.", "Les notes sont 8, 12, 10, 14 et 6. Quelle est la moyenne ?", ["10", "11", "9", "12"], "(8+12+10+14+6) ÷ 5 = 50 ÷ 5 = 10."],
      [2, "calcul", "Probabilité", "Compte les cas favorables sur le nombre total de cas.", "On lance un dé équilibré à 6 faces. Quelle est la probabilité d'obtenir un nombre pair ?", ["1/2", "1/3", "2/3", "1/6"], "3 faces paires (2, 4, 6) sur 6 : 3/6 = 1/2."],
      [1, "calcul", "Fonction", "Remplace x par la valeur donnée.", "Pour f(x) = 2x + 1, que vaut f(3) ?", ["7", "6", "5", "9"], "2 × 3 + 1 = 7."],
      [2, "calcul", "Volume", "Le volume d'un cube est côté × côté × côté.", "Quel est le volume d'un cube d'arête 3 cm ?", ["27 cm³", "9 cm³", "18 cm³", "12 cm³"], "3 × 3 × 3 = 27 cm³."]
    ] },
    { exam: "Brevet", niv: "3e", mat: "Français", source: SRC_DNB, q: [
      [1, "notion", "Fonction du COD", "Pose la question « mange quoi ? ».", "Dans « Il mange une pomme », quelle est la fonction de « une pomme » ?", ["COD", "sujet", "COI", "attribut du sujet"], "« mange quoi ? » → une pomme : complément d'objet direct."],
      [1, "notion", "Temps verbal", "Le futur exprime une action à venir.", "À quel temps est le verbe dans « nous finirons » ?", ["futur simple", "présent", "imparfait", "passé composé"], "La terminaison -ons du futur après le radical fin-ir."],
      [2, "notion", "Discours indirect", "Au discours indirect, les paroles sont rapportées par une subordonnée.", "Quelle phrase est au discours indirect ?", ["Il dit qu'il viendra.", "« Je viendrai », dit-il.", "Viens !", "Il viendra."], "Les paroles sont intégrées dans « …qu'il viendra »."],
      [1, "notion", "Nature d'un mot", "Il modifie souvent un verbe et finit en -ment.", "Quelle est la nature de « rapidement » ?", ["un adverbe", "un adjectif", "un nom", "un verbe"], "Il modifie le verbe et se termine en -ment : adverbe."],
      [2, "notion", "Figure de style", "On exagère pour frapper l'esprit.", "Quelle figure de style dans « Cette valise pèse une tonne » ?", ["une hyperbole", "une litote", "une métaphore", "une comparaison"], "C'est une exagération : hyperbole."],
      [2, "notion", "Accord du participe passé", "Avec « avoir », regarde où est le complément d'objet direct.", "Avec l'auxiliaire « avoir », le participe passé s'accorde avec le COD quand :", ["le COD est placé avant le verbe", "le COD est placé après", "jamais", "toujours"], "« les pommes que j'ai mangées » : COD avant, donc accord."],
      [1, "notion", "Registre", "Il cherche à faire rire.", "Quel registre vise à faire rire le lecteur ?", ["comique", "tragique", "pathétique", "épique"], "Le registre comique provoque le rire."],
      [1, "notion", "Classe grammaticale", "Il qualifie le nom.", "Dans « un ciel bleu », quelle est la classe de « bleu » ?", ["adjectif qualificatif", "nom", "adverbe", "déterminant"], "« bleu » qualifie le nom « ciel » : adjectif qualificatif."]
    ] },
    { exam: "Brevet", niv: "3e", mat: "Histoire-Géographie-EMC", source: SRC_DNB, q: [
      [1, "notion", "Première Guerre mondiale", "L'armistice met fin aux combats de 14-18.", "En quelle année est signé l'armistice de la Première Guerre mondiale ?", ["1918", "1914", "1945", "1939"], "L'armistice est signé le 11 novembre 1918."],
      [2, "notion", "Régime de Vichy", "Il remplace la République après la défaite de 1940.", "Quel régime le maréchal Pétain met-il en place à partir de 1940 ?", ["un régime autoritaire et collaborationniste", "une république parlementaire", "une monarchie", "une démocratie libérale"], "Le régime de Vichy, autoritaire et collaborant avec l'Allemagne nazie."],
      [1, "notion", "Seconde Guerre mondiale", "C'est la capitulation allemande en Europe.", "Que commémore le 8 mai 1945 ?", ["la victoire des Alliés sur l'Allemagne nazie", "la fin de la Première Guerre", "la Libération de Paris", "l'armistice de 1918"], "Le 8 mai 1945 marque la capitulation de l'Allemagne nazie."],
      [2, "notion", "Ve République", "Elle est fondée avec le général de Gaulle.", "En quelle année la Ve République est-elle fondée ?", ["1958", "1946", "1944", "1968"], "La Constitution de la Ve République date de 1958."],
      [1, "notion", "Géographie de la France", "C'est la plus grande métropole française.", "Quelle est l'aire urbaine la plus peuplée de France ?", ["Paris", "Lyon", "Marseille", "Lille"], "L'aire urbaine de Paris est de loin la plus peuplée."],
      [2, "notion", "Territoires ultramarins", "Ils font partie de la France, loin de l'Hexagone.", "Que sont les DROM (Guadeloupe, Martinique, La Réunion…) ?", ["des départements et régions français d'outre-mer", "des pays étrangers", "des régions d'Allemagne", "d'anciennes colonies indépendantes"], "Ce sont des départements-régions français situés outre-mer."],
      [1, "notion", "EMC : symboles", "Elle figure sur les mairies.", "Quelle est la devise de la République française ?", ["Liberté, Égalité, Fraternité", "Un pour tous, tous pour un", "Travail, Famille, Patrie", "Paix et Justice"], "La devise républicaine est « Liberté, Égalité, Fraternité »."],
      [1, "notion", "EMC : droit de vote", "C'est l'âge de la majorité.", "À partir de quel âge peut-on voter en France ?", ["18 ans", "16 ans", "21 ans", "15 ans"], "Le droit de vote s'acquiert à la majorité, 18 ans."],
      [2, "notion", "Institutions", "Il est nommé par le président et dirige l'action du gouvernement.", "Qui dirige le gouvernement en France ?", ["le Premier ministre", "le président du Sénat", "le maire de Paris", "un juge"], "Le Premier ministre dirige le gouvernement."],
      [2, "notion", "La loi", "Deux chambres la votent.", "En France, une loi est votée par :", ["le Parlement (Assemblée nationale et Sénat)", "le président seul", "le Conseil constitutionnel", "les préfets"], "Le Parlement, composé des deux assemblées, vote la loi."]
    ] },
    { exam: "Brevet", niv: "3e", mat: "Sciences (physique-chimie, SVT, techno)", source: SRC_DNB, q: [
      [1, "notion", "Chimie", "Deux atomes d'hydrogène, un d'oxygène.", "Quelle est la formule chimique de l'eau ?", ["H₂O", "CO₂", "O₂", "H₂O₂"], "La molécule d'eau est H₂O."],
      [1, "notion", "Électricité", "Elle se mesure avec un voltmètre.", "Quelle grandeur électrique se mesure en volts ?", ["la tension", "l'intensité", "la résistance", "la puissance"], "La tension se mesure en volts (V)."],
      [2, "notion", "Circuit en série", "Un seul chemin pour le courant.", "Dans un circuit en série, l'intensité du courant est :", ["la même en tout point", "plus grande près de la pile", "nulle", "différente partout"], "En série, l'intensité est identique partout."],
      [2, "notion", "Génétique", "Le programme génétique est porté par l'ADN.", "Où se trouve principalement l'information génétique d'une cellule ?", ["dans le noyau (l'ADN)", "dans la membrane", "dans le cytoplasme seul", "nulle part"], "L'ADN, dans le noyau, porte l'information génétique."],
      [1, "notion", "Géologie", "La surface de la Terre est faite de plaques en mouvement.", "Les séismes sont dus :", ["aux mouvements des plaques tectoniques", "à la Lune", "au vent", "à la pluie"], "Les séismes résultent des mouvements des plaques."],
      [2, "notion", "Nutrition", "Il fabrique sa matière à partir de lumière.", "Un être vivant qui produit sa matière organique grâce à la lumière est :", ["autotrophe", "hétérotrophe", "carnivore", "parasite"], "Les végétaux chlorophylliens sont autotrophes (photosynthèse)."],
      [1, "notion", "Algorithmique", "Elle évite de réécrire plusieurs fois la même chose.", "Dans un programme, une boucle sert à :", ["répéter des instructions", "arrêter le programme", "afficher un texte une seule fois", "ranger des fichiers"], "Une boucle répète des instructions."],
      [2, "notion", "Énergie", "C'est l'unité SI de l'énergie.", "Quelle est l'unité de l'énergie dans le Système international ?", ["le joule", "le watt", "le volt", "le newton"], "L'énergie se mesure en joules (J)."],
      [1, "notion", "Hérédité", "On le reçoit de ses parents.", "Le groupe sanguin est un exemple de caractère :", ["héréditaire", "acquis", "choisi", "contagieux"], "Le groupe sanguin est transmis par les parents : héréditaire."]
    ] },
    { exam: "Bac", niv: "1re", mat: "Français", source: SRC_BAC, q: [
      [1, "notion", "Histoire littéraire", "Recueil de poèmes publié en 1857.", "Qui a écrit « Les Fleurs du mal » ?", ["Charles Baudelaire", "Victor Hugo", "Arthur Rimbaud", "Émile Zola"], "« Les Fleurs du mal » (1857) est de Baudelaire."],
      [2, "notion", "Mouvement littéraire", "Observation quasi scientifique de la société.", "Quel mouvement du XIXe siècle observe la société de façon réaliste et « scientifique » ?", ["le naturalisme", "le romantisme", "le surréalisme", "le classicisme"], "Le naturalisme (Zola) prolonge le réalisme avec une ambition scientifique."],
      [1, "notion", "Méthode : dissertation", "Elle annonce le problème à résoudre.", "Dans une dissertation, où énonce-t-on la problématique ?", ["dans l'introduction", "dans la conclusion seulement", "nulle part", "au milieu du développement"], "La problématique est posée en introduction."],
      [2, "notion", "Genres", "Récit bref à visée argumentative.", "Qu'est-ce qu'un apologue ?", ["un récit à visée argumentative (fable, conte…)", "un poème d'amour", "une tragédie", "une biographie"], "L'apologue (fable, conte philosophique) délivre une leçon."],
      [1, "notion", "Figure de style", "On rapproche deux réalités sans outil de comparaison.", "« Le soleil est un œil d'or » est :", ["une métaphore", "une comparaison", "une litote", "une anaphore"], "Rapprochement direct, sans « comme » : métaphore."],
      [2, "notion", "Théâtre classique", "Unité de temps, de lieu et d'action.", "Le théâtre classique respecte souvent la règle des :", ["trois unités (temps, lieu, action)", "deux actes", "cinq rimes", "quatre saisons"], "La règle des trois unités structure la tragédie classique."],
      [1, "notion", "Registres", "Il suscite l'émotion et la pitié.", "Quel registre cherche à émouvoir et à susciter la pitié ?", ["pathétique", "comique", "didactique", "épique"], "Le registre pathétique provoque l'émotion."],
      [1, "notion", "Types de textes", "Il défend une thèse pour convaincre.", "Quelle est la visée principale d'un texte argumentatif ?", ["défendre une thèse / convaincre", "raconter une histoire", "décrire un paysage", "donner une recette"], "Le texte argumentatif cherche à convaincre ou persuader."]
    ] },
    { exam: "Bac", niv: "1re", mat: "Enseignement scientifique", source: SRC_BAC, q: [
      [2, "notion", "Climat", "Les activités humaines rejettent beaucoup de CO₂.", "Quelle est la principale cause du réchauffement climatique actuel ?", ["l'augmentation des gaz à effet de serre d'origine humaine", "l'activité solaire seule", "les volcans seuls", "la rotation de la Terre"], "L'augmentation des gaz à effet de serre liée aux activités humaines."],
      [2, "notion", "Soleil", "Au cœur du Soleil, des noyaux légers fusionnent.", "Le Soleil produit son énergie par :", ["fusion nucléaire de l'hydrogène", "combustion de charbon", "fission de l'uranium", "réactions chimiques ordinaires"], "La fusion de l'hydrogène en hélium libère l'énergie solaire."],
      [1, "notion", "ADN", "C'est la molécule de l'hérédité.", "L'ADN est une molécule qui porte :", ["l'information génétique", "l'oxygène du sang", "le glucose", "l'eau des cellules"], "L'ADN porte l'information génétique."],
      [2, "notion", "Son et musique", "Entre un son et son octave, douze intervalles égaux.", "La gamme tempérée divise une octave en :", ["12 demi-tons égaux", "7 demi-tons", "5 demi-tons", "24 demi-tons"], "La gamme tempérée compte 12 demi-tons égaux par octave."],
      [1, "notion", "Chimie", "Ni acide ni basique.", "À 25 °C, le pH d'une solution neutre vaut :", ["7", "0", "14", "1"], "Une solution neutre a un pH de 7 à 25 °C."],
      [1, "notion", "Biodiversité", "Diversité à plusieurs échelles du vivant.", "La biodiversité désigne :", ["la diversité du vivant (gènes, espèces, écosystèmes)", "le nombre d'arbres seulement", "la pollution", "le climat"], "La biodiversité recouvre la diversité des gènes, des espèces et des écosystèmes."],
      [2, "notion", "Effet de serre", "Il existe sans l'Homme, mais nous l'amplifions.", "L'effet de serre est un phénomène :", ["naturel, amplifié par les activités humaines", "entièrement artificiel", "inexistant", "dû uniquement aux volcans"], "Naturel et indispensable, il est renforcé par les émissions humaines."],
      [1, "notion", "Énergie", "Elle se renouvelle à l'échelle humaine.", "Laquelle est une énergie renouvelable ?", ["l'énergie solaire", "le pétrole", "le charbon", "le gaz naturel"], "Le solaire est renouvelable ; pétrole, charbon et gaz sont fossiles."]
    ] },
    { exam: "Bac", niv: "tle", mat: "Philosophie", source: SRC_BAC, q: [
      [2, "notion", "Conscience", "« Je pense, donc je suis ».", "La formule « je pense donc je suis » est de :", ["Descartes", "Platon", "Kant", "Nietzsche"], "Le cogito est de René Descartes."],
      [1, "notion", "Morale", "Elle distingue le bien du mal.", "La conscience morale renvoie à :", ["la capacité de distinguer le bien et le mal", "la mémoire", "la perception", "le sommeil"], "La conscience morale juge le bien et le mal."],
      [2, "notion", "Devoir (Kant)", "Agir par respect de la loi morale, non par intérêt.", "Pour Kant, une action est morale si elle est faite :", ["par devoir", "par intérêt", "par plaisir", "par habitude"], "Chez Kant, la valeur morale vient de l'action faite par devoir."],
      [2, "notion", "Liberté", "Il affirme que tout a une cause nécessaire.", "Le déterminisme s'oppose surtout à l'idée de :", ["libre arbitre", "matière", "vérité", "raison"], "Le déterminisme questionne la liberté (le libre arbitre)."],
      [2, "notion", "Vérité", "Connaissance indépendante de l'expérience.", "Une connaissance qui ne dépend pas de l'expérience est dite :", ["a priori", "a posteriori", "empirique", "sensible"], "Une connaissance a priori précède l'expérience."],
      [2, "notion", "État (Rousseau)", "Le peuple souverain décide pour l'intérêt commun.", "Pour Rousseau, le contrat social fonde l'État sur :", ["la volonté générale", "la force seule", "la religion", "le hasard"], "La volonté générale fonde la légitimité du pouvoir."],
      [1, "notion", "Autrui", "C'est un sujet, comme moi.", "En philosophie, autrui désigne :", ["un autre moi, une autre conscience", "un simple objet", "un animal", "une machine"], "Autrui est un autre sujet conscient, un alter ego."],
      [2, "notion", "Bonheur", "Plaisirs mesurés et absence de troubles.", "Pour les épicuriens, le bonheur passe par :", ["des plaisirs mesurés et l'absence de troubles", "la richesse", "la gloire", "la souffrance recherchée"], "L'épicurisme vise l'ataraxie : des plaisirs simples et l'absence de troubles."]
    ] },
    { exam: "Bac", niv: "tle", mat: "Mathématiques (spécialité)", source: SRC_BAC, q: [
      [1, "calcul", "Dérivée", "La dérivée de xⁿ est n·xⁿ⁻¹.", "Quelle est la dérivée de f(x) = x² ?", ["2x", "x", "x²/2", "2"], "(x²)' = 2x."],
      [2, "calcul", "Limite", "L'exponentielle croît sans limite.", "Que vaut la limite de eˣ quand x → +∞ ?", ["+∞", "0", "1", "−∞"], "lim(x→+∞) eˣ = +∞."],
      [1, "calcul", "Logarithme", "ln est la réciproque de l'exponentielle.", "Que vaut ln(1) ?", ["0", "1", "e", "−1"], "e⁰ = 1, donc ln(1) = 0."],
      [2, "calcul", "Primitive", "Cherche une fonction dont la dérivée est 2x.", "Quelle est une primitive de f(x) = 2x ?", ["x²", "2", "2x²", "x²/2"], "(x²)' = 2x : x² est une primitive de 2x."],
      [2, "calcul", "Dérivée de ln", "La dérivée de ln(x) est l'inverse de x.", "Quelle est la dérivée de ln(x) pour x > 0 ?", ["1/x", "x", "ln x", "eˣ"], "(ln x)' = 1/x."],
      [2, "notion", "Probabilités", "Formule des probabilités de la réunion.", "P(A ∪ B) = P(A) + P(B) − … ?", ["P(A ∩ B)", "0", "P(A) × P(B)", "1"], "P(A∪B) = P(A) + P(B) − P(A∩B)."],
      [2, "notion", "Vecteurs", "On soustrait les coordonnées d'arrivée et de départ.", "Dans un repère, le vecteur AB a pour coordonnées :", ["(x_B − x_A ; y_B − y_A)", "(x_A − x_B ; y_A − y_B)", "(x_A + x_B ; y_A + y_B)", "(0 ; 0)"], "AB = (x_B − x_A ; y_B − y_A)."],
      [1, "notion", "Suites", "Chaque terme est multiplié par q > 1.", "Une suite géométrique de raison q > 1 et de premier terme positif est :", ["croissante", "décroissante", "constante", "nulle"], "Avec q > 1 et u₀ > 0, la suite croît."]
    ] }
  ];
  function lancerAnnale(s) {
    const qs = s.q.map(x => ({ d: x[0], type: x[1], notion: x[2], r: x[3], q: x[4], ok: x[5][0], o: sh(x[5]), e: x[6], sujet: s.mat }));
    T = { m: { nom: s.exam + " · " + s.mat, id: "", couleur: "#d7e9ff" }, niv: s.niv, ch: { titre: s.exam + " type · " + s.mat }, qs: sh(qs), i: 0, score: 0, log: [], annale: s, fin: finAnnale };
    show("cp"); renderTQ();
  }
  function finAnnale(t) {
    nav = { view: "bilan" }; enter("bilan", null, true);
    const n = t.qs.length, note = Math.round(t.score / n * 200) / 10, rate = t.log.filter(y => !y.good);
    if (!t.counted) { t.counted = 1; bump("tests"); }
    cpTitle.textContent = t.ch.titre; cpSub.textContent = ((NIV(t.niv) || {}).nom || t.niv) + " · bilan";
    cpBody.innerHTML = '<div class="qcard"><div class="score">' + t.score + '<small> / ' + n + '</small></div><p class="muted">soit ' + String(note).replace(".", ",") + ' / 20</p></div>' +
      '<div class="qcard recap"><h3>' + (rate.length ? "À revoir" : "Parfait 🎉") + '</h3>' +
      (rate.length ? '<ul class="rv-bilan">' + rate.map(y => '<li class="ko">' + y.x.q + '<br>→ <b>' + esc(y.x.ok) + '</b></li>').join("") + '</ul>' : '<p>Toutes les réponses sont justes, bravo !</p>') + '</div>' +
      '<button class="btn" id="anRe" type="button">Refaire ce sujet</button><button class="link" id="anBack" type="button">Retour aux annales</button>';
    $("anRe").onclick = () => lancerAnnale(t.annale);
    $("anBack").onclick = () => viewAnnales();
    say("Ta note : " + String(note).replace(".", " virgule ") + " sur 20.");
  }
  function viewAnnales() {
    st = null; T = null; nav = { view: "annales" }; show("cp"); enter("annales", viewAnnales);
    cpTitle.textContent = "Annales"; cpSub.textContent = "Sujets types du Brevet et du Bac";
    const groupes = {}; ANNALES.forEach((s, i) => { (groupes[s.exam] = groupes[s.exam] || []).push({ s: s, i: i }); });
    cpBody.innerHTML = '<div class="qcard ec-info"><p>Des sujets d\'entraînement de type Brevet et Bac, <b>reformulés en questions de l\'appli</b> à partir des sujets officiels et publics de l\'Éducation nationale. Ce ne sont pas les énoncés d\'origine, et il n\'y a aucun corrigé sous droits.</p></div>' +
      Object.keys(groupes).map(ex => '<section class="home-sec"><h2 class="eyebrow">' + ex + '</h2>' + groupes[ex].map(o =>
        '<button class="qcard sc-lien annale" type="button" data-an="' + o.i + '"><b>' + esc(o.s.mat) + '</b><small>' + esc((NIV(o.s.niv) || {}).nom || o.s.niv) + ' · ' + o.s.q.length + ' questions · type ' + ex + '</small><small class="annale-src">' + esc(o.s.source) + '</small></button>').join("") + '</section>').join("");
    cpBody.querySelectorAll("[data-an]").forEach(b => b.onclick = () => lancerAnnale(ANNALES[+b.dataset.an]));
  }
