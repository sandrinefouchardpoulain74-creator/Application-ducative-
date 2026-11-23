  // ===== MATHÉMATIQUES — 4e (programme du cycle 4, arrêté du 18 février 2026, BO n° 10 du 5 mars 2026, en vigueur en 4e à la rentrée 2027) =====
  ajouterChapitres("maths", "4e", [
  { theme: "Nombres et calculs", titre: "Multiplier et diviser des relatifs", fiche: [
    { h: "L'essentiel", t: "On étend la multiplication et la division aux nombres relatifs grâce à la règle des signes, et on enchaîne des opérations en respectant les priorités." },
    { h: "Les notions clés", items: ["Règle des signes : deux nombres de même signe → produit (ou quotient) positif ; de signes contraires → négatif.", "(−3) × (−4) = 12 ; (−3) × 4 = −12 ; (−12) ÷ 3 = −4.", "Un produit de plusieurs facteurs est négatif si le nombre de facteurs négatifs est impair.", "(−1) × a = −a : multiplier par −1 donne l'opposé.", "Priorités : parenthèses, puis × et ÷, puis + et −."] },
    { h: "Le vocabulaire", pairs: [["facteur", "nombre d'une multiplication"], ["produit", "résultat d'une multiplication"], ["quotient", "résultat d'une division"], ["règle des signes", "règle qui donne le signe d'un produit"]] },
    { h: "Un exemple", t: "(−2) × (−5) × (−1) : trois facteurs négatifs (nombre impair), donc le produit est négatif : −10." },
    { h: "À retenir", items: ["« Moins par moins donne plus ».", "Comptez les signes moins pour trouver le signe du produit."] }
  ], questions: [
    [1, "calcul", "Produit de deux négatifs", "Pensez à la règle des signes.", "Combien fait (−3) × (−4) ?", ["12", "−12", "−7", "7"], "Deux facteurs négatifs : produit positif, 12 ; −7 serait une addition."],
    [1, "calcul", "Produit de signes contraires", "Les deux nombres n'ont pas le même signe.", "Combien fait (−6) × 5 ?", ["−30", "30", "−1", "−11"], "Signes contraires : produit négatif, −30."],
    [1, "calcul", "Quotient de relatifs", "Même règle que pour le produit.", "Combien fait (−20) ÷ (−4) ?", ["5", "−5", "−80", "16"], "Même signe : quotient positif, 20 ÷ 4 = 5."],
    [1, "calcul", "Multiplier par −1", "On obtient l'opposé.", "Combien fait (−1) × 8 ?", ["−8", "8", "−9", "7"], "Multiplier par −1 donne l'opposé : −8."],
    [1, "calcul", "Signe d'un quotient", "Signes contraires.", "Quel est le signe de 45 ÷ (−9) ?", ["négatif", "positif", "nul", "on ne peut pas savoir"], "Signes contraires : quotient négatif (−5)."],
    [2, "calcul", "Trois facteurs négatifs", "Nombre impair de signes moins.", "Combien fait (−2) × (−5) × (−1) ?", ["−10", "10", "−8", "8"], "Trois facteurs négatifs (impair) : produit négatif, −10."],
    [2, "calcul", "Quatre facteurs négatifs", "Nombre pair de signes moins.", "Quel est le signe de (−1) × (−2) × (−3) × (−4) ?", ["positif", "négatif", "nul", "impossible à dire"], "Quatre facteurs négatifs (pair) : produit positif, 24."],
    [2, "calcul", "Priorités avec relatifs", "× avant +.", "Combien fait 3 + (−2) × 4 ?", ["−5", "4", "11", "−20"], "(−2) × 4 = −8 ; 3 + (−8) = −5."],
    [2, "calcul", "Carré d'un négatif", "(−a)² = (−a) × (−a).", "Combien fait (−7)² ?", ["49", "−49", "−14", "14"], "(−7) × (−7) = 49 : le carré d'un nombre est toujours positif ou nul."],
    [2, "calcul", "Division donnant un décimal", "Signe puis valeur.", "Combien fait (−9) ÷ 2 ?", ["−4,5", "4,5", "−18", "−7"], "Signes contraires : négatif ; 9 ÷ 2 = 4,5."],
    [2, "calcul", "Multiplication à trou", "Pensez à la règle des signes.", "Quel nombre complète (−4) × … = 28 ?", ["−7", "7", "24", "−32"], "Pour obtenir un positif avec −4, il faut un facteur négatif : −7."],
    [3, "calcul", "Enchaînement", "Calculez les parenthèses d'abord.", "Combien fait (−3) × (2 − 7) ?", ["15", "−15", "−27", "3"], "2 − 7 = −5 ; (−3) × (−5) = 15."],
    [3, "calcul", "Expression avec division", "Respectez les priorités.", "Combien fait −12 ÷ 3 − 2 × (−5) ?", ["6", "−14", "−6", "14"], "−12 ÷ 3 = −4 ; 2 × (−5) = −10 ; −4 − (−10) = 6."],
    [3, "calcul", "Opposé d'un produit", "−(a × b).", "Combien fait −(−2 × 7) ?", ["14", "−14", "9", "−9"], "−2 × 7 = −14 ; l'opposé de −14 est 14."],
    [3, "calcul", "Problème de température", "Baisse régulière.", "La température baisse de 3 °C par heure pendant 5 h à partir de 4 °C. Quelle est la température finale ?", ["−11 °C", "−15 °C", "19 °C", "11 °C"], "4 + 5 × (−3) = 4 − 15 = −11 °C."]
  ] },
  { theme: "Nombres et calculs", titre: "Fractions et nombres rationnels", fiche: [
    { h: "L'essentiel", t: "Un nombre rationnel est le quotient de deux entiers relatifs. On additionne, soustrait et compare des fractions de dénominateurs différents, et on multiplie une fraction par un nombre." },
    { h: "Les notions clés", items: ["Rationnel : quotient de deux entiers, comme 3/7 ou −2/5.", "Additionner : réduire au même dénominateur (multiple commun), puis additionner les numérateurs.", "Comparer : même dénominateur, ou écriture décimale.", "Prendre une fraction d'un nombre = multiplier : 3/4 de 20 = 3/4 × 20 = 15.", "Produit de fractions : (a/b) × (c/d) = (a × c)/(b × d)."] },
    { h: "Le vocabulaire", pairs: [["rationnel", "quotient de deux entiers"], ["dénominateur commun", "multiple commun des dénominateurs"], ["réduire", "mettre au même dénominateur"], ["inverse", "1/a pour un nombre a non nul"]] },
    { h: "Un exemple", t: "2/3 + 1/4 = 8/12 + 3/12 = 11/12." },
    { h: "À retenir", items: ["Même dénominateur pour + et −.", "Pour × : numérateurs ensemble, dénominateurs ensemble."] }
  ], questions: [
    [1, "calcul", "Dénominateurs différents", "Cherchez un multiple commun.", "Combien fait 2/3 + 1/4 ?", ["11/12", "3/7", "3/12", "2/12"], "2/3 = 8/12 et 1/4 = 3/12 ; 8/12 + 3/12 = 11/12."],
    [1, "calcul", "Fraction d'un nombre", "Prendre une fraction = multiplier.", "Combien vaut 3/4 de 20 ?", ["15", "5", "60", "80/3"], "3/4 × 20 = 60/4 = 15."],
    [1, "calcul", "Produit de fractions", "Numérateurs entre eux, dénominateurs entre eux.", "Combien fait 2/5 × 3/7 ?", ["6/35", "5/12", "6/12", "14/15"], "2 × 3 = 6 et 5 × 7 = 35."],
    [1, "calcul", "Rationnel", "Il s'écrit comme une fraction.", "Qu'est-ce qu'un nombre rationnel ?", ["un nombre égal au quotient de deux entiers", "un nombre toujours entier", "un nombre sans signe", "un nombre décimal uniquement"], "3/7, −5 ou 0,25 sont rationnels."],
    [1, "calcul", "Fraction négative", "Le signe peut être devant.", "Quelle écriture est égale à −3/4 ?", ["(−3)/4", "3/4", "−4/3", "3/(−(−4))"], "−3/4 = (−3)/4 = 3/(−4)."],
    [2, "calcul", "Soustraction de fractions", "Réduisez au même dénominateur.", "Combien fait 5/6 − 3/4 ?", ["1/12", "2/2", "1/6", "2/12"], "5/6 = 10/12 et 3/4 = 9/12 ; 10/12 − 9/12 = 1/12."],
    [2, "calcul", "Comparer", "Même dénominateur.", "Quel signe convient : 5/8 … 7/12 ?", [">", "<", "=", "on ne peut pas comparer"], "5/8 = 15/24 et 7/12 = 14/24, donc 5/8 > 7/12."],
    [2, "calcul", "Produit par un entier", "L'entier multiplie le numérateur.", "Combien fait 4 × 5/12 ?", ["5/3", "20/48", "9/12", "5/48"], "4 × 5/12 = 20/12 = 5/3."],
    [2, "calcul", "Simplifier avant de multiplier", "Cherchez des facteurs communs.", "Combien fait 3/8 × 4/9 ?", ["1/6", "12/72", "7/17", "1/12"], "3 × 4 = 12 et 8 × 9 = 72 ; 12/72 = 1/6."],
    [2, "calcul", "Inverse", "Le produit d'un nombre par son inverse vaut 1.", "Quel est l'inverse de 2/7 ?", ["7/2", "−2/7", "2/7", "0,27"], "2/7 × 7/2 = 1 ; −2/7 est l'opposé, pas l'inverse."],
    [2, "calcul", "Fraction quotient", "7 × ? = 3.", "Quel nombre complète 7 × … = 3 ?", ["3/7", "7/3", "4", "21"], "Par définition, 7 × 3/7 = 3."],
    [3, "calcul", "Somme de trois fractions", "Dénominateur commun 12.", "Combien fait 1/2 + 1/3 + 1/4 ?", ["13/12", "3/9", "1", "11/12"], "6/12 + 4/12 + 3/12 = 13/12."],
    [3, "calcul", "Problème de fractions", "Fraction d'une fraction.", "Les 3/5 d'une classe font du sport, et la moitié de ces sportifs fait du tennis. Quelle fraction de la classe fait du tennis ?", ["3/10", "4/7", "1/10", "11/10"], "1/2 de 3/5 = 1/2 × 3/5 = 3/10 ; 11/10 serait 3/5 + 1/2."],
    [3, "calcul", "Fraction et relatif", "Règle des signes.", "Combien fait (−2/3) × (−9/4) ?", ["3/2", "−3/2", "18/7", "−11/7"], "Produit positif ; (2 × 9)/(3 × 4) = 18/12 = 3/2."],
    [3, "calcul", "Décimal ou non", "Certaines fractions n'ont pas d'écriture décimale finie.", "Quelle fraction n'a pas d'écriture décimale exacte ?", ["1/3", "1/4", "1/5", "1/8"], "1/3 = 0,333… : les 3 se répètent à l'infini."]
  ] },
  { theme: "Nombres et calculs", titre: "Puissances et racine carrée", fiche: [
    { h: "L'essentiel", t: "Une puissance écrit un produit de facteurs égaux. Les puissances de 10 servent à écrire de très grands ou très petits nombres. La racine carrée est le nombre positif dont le carré vaut un nombre donné." },
    { h: "Les notions clés", items: ["aⁿ = a × a × … × a (n facteurs) ; 2³ = 8 ; 3² = 9.", "10ⁿ = 1 suivi de n zéros ; 10⁻ⁿ = 0,00…1 (n chiffres après la virgule).", "Carrés parfaits de 0 à 12 : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.", "√a est le nombre positif dont le carré est a : √49 = 7. C'est la longueur du côté d'un carré d'aire a.", "√2 ≈ 1,414 n'est pas un nombre décimal : c'est un nombre irrationnel."] },
    { h: "Le vocabulaire", pairs: [["exposant", "nombre de facteurs dans une puissance"], ["carré parfait", "carré d'un entier"], ["racine carrée", "nombre positif dont le carré vaut a"], ["irrationnel", "qui ne s'écrit pas comme quotient d'entiers"]] },
    { h: "Un exemple", t: "Un carré a une aire de 64 cm² : son côté mesure √64 = 8 cm." },
    { h: "À retenir", items: ["Ne pas confondre 3² = 9 et 3 × 2 = 6.", "√(a²) = a pour a positif."] }
  ], questions: [
    [1, "calcul", "Puissance de 2", "2³ = 2 × 2 × 2.", "Combien vaut 2³ ?", ["8", "6", "9", "5"], "2 × 2 × 2 = 8 ; 6 serait 2 × 3."],
    [1, "calcul", "Carré", "Un nombre multiplié par lui-même.", "Combien vaut 9² ?", ["81", "18", "11", "99"], "9² = 9 × 9 = 81 ; 18 serait 9 × 2."],
    [1, "calcul", "Racine carrée", "Quel nombre positif au carré donne 49 ?", "Combien vaut √49 ?", ["7", "24,5", "49²", "−7"], "7² = 49 et 7 est positif ; −7 n'est pas la racine carrée (qui est positive)."],
    [1, "calcul", "Puissance de 10", "1 suivi de n zéros.", "Combien vaut 10⁴ ?", ["10 000", "40", "1 000", "100 000"], "10⁴ = 1 suivi de 4 zéros."],
    [1, "calcul", "Carré parfait", "Carré d'un entier.", "Lequel est un carré parfait ?", ["144", "140", "150", "120"], "144 = 12 × 12 ; 140, 150 et 120 ne sont le carré d'aucun entier."],
    [2, "calcul", "Puissance négative de 10", "Un nombre plus petit que 1.", "Combien vaut 10⁻³ ?", ["0,001", "−1 000", "0,0001", "−30"], "10⁻³ = 1/1 000 = 0,001."],
    [2, "calcul", "Côté d'un carré", "Aire = côté².", "Un carré a une aire de 64 cm². Combien mesure son côté ?", ["8 cm", "16 cm", "32 cm", "4 096 cm"], "√64 = 8 cm ; 16 cm serait l'aire divisée par 4."],
    [2, "calcul", "Grand nombre", "Puissances de 10.", "Comment écrit-on 3,2 × 10⁵ en écriture décimale ?", ["320 000", "32 000", "3 200 000", "3,200 00"], "On décale la virgule de 5 rangs vers la droite : 320 000."],
    [2, "calcul", "Cube", "Exposant 3.", "Combien vaut 3³ ?", ["27", "9", "6", "81"], "3³ = 3 × 3 × 3 = 27 ; 9 serait 3²."],
    [2, "calcul", "Encadrer une racine", "Cherchez les carrés parfaits voisins.", "Entre quels entiers consécutifs se trouve √30 ?", ["5 et 6", "4 et 5", "6 et 7", "15 et 16"], "25 < 30 < 36, donc 5 < √30 < 6."],
    [2, "calcul", "Petit nombre", "Puissance négative.", "Comment écrit-on 0,000 7 avec une puissance de 10 ?", ["7 × 10⁻⁴", "7 × 10⁴", "7 × 10⁻³", "0,7 × 10⁻²"], "0,000 7 = 7 ÷ 10 000 = 7 × 10⁻⁴."],
    [3, "calcul", "√2", "Diagonale d'un carré de côté 1.", "Que peut-on dire de √2 ?", ["ce n'est pas un nombre décimal ; il est irrationnel", "il vaut exactement 1,4", "il vaut 2/2", "c'est un entier"], "√2 ≈ 1,41421… ses décimales ne s'arrêtent jamais."],
    [3, "calcul", "Erreur classique", "Ne pas confondre puissance et produit.", "Pourquoi 5² ≠ 10 ?", ["parce que 5² = 5 × 5 = 25", "parce que 5² = 5 + 5", "parce que 5² = 2 × 5", "c'est faux, 5² = 10"], "L'exposant indique le nombre de facteurs : 5 × 5 = 25."],
    [3, "calcul", "Racine d'un carré", "√(a²) = a pour a positif.", "Combien vaut √(13²) ?", ["13", "169", "26", "√13"], "La racine carrée annule le carré pour un nombre positif."],
    [3, "calcul", "Ordre de grandeur", "Utilisez les puissances de 10.", "La distance Terre-Soleil est d'environ 1,5 × 10⁸ km. Combien cela fait-il ?", ["150 millions de km", "15 millions de km", "1,5 milliard de km", "150 000 km"], "1,5 × 100 000 000 = 150 000 000 km."]
  ] },
  { theme: "Nombres et calculs", titre: "Calcul littéral et équations", fiche: [
    { h: "L'essentiel", t: "On manipule des expressions littérales (réduire, calculer) et on résout des équations des types x + b = c, ax = c et ax + b = c en utilisant les opérations inverses." },
    { h: "Les notions clés", items: ["Réduire : 3x + 2x = 5x ; x + x = 2x ; x × x = x² ; 3x × 2x = 6x².", "Double : 2x ; moitié : x/2 ; successeur : x + 1 ; prédécesseur : x − 1 ; carré : x².", "Résoudre ax + b = c : on soustrait b, puis on divise par a.", "Tester une valeur : on remplace x et on vérifie l'égalité.", "Mettre un problème en équation : choisir l'inconnue, écrire l'égalité, résoudre, vérifier, conclure."] },
    { h: "Le vocabulaire", pairs: [["réduire", "regrouper les termes semblables"], ["terme", "partie d'une somme"], ["coefficient", "nombre devant la lettre"], ["vérifier", "remplacer pour contrôler"]] },
    { h: "Un exemple", t: "3x + 4 = 19 → 3x = 15 → x = 5. Vérification : 3 × 5 + 4 = 19." },
    { h: "À retenir", items: ["On ne mélange pas x et x² en réduisant.", "Toujours vérifier la solution."] }
  ], questions: [
    [1, "calcul", "Réduire", "Additionnez les coefficients.", "Comment réduit-on 3x + 2x ?", ["5x", "6x", "5x²", "3x + 2"], "3x + 2x = (3 + 2)x = 5x."],
    [1, "calcul", "x × x", "Un nombre multiplié par lui-même.", "Comment écrit-on x × x ?", ["x²", "2x", "x + x", "xx"], "x × x = x² ; 2x = x + x."],
    [1, "calcul", "Le double", "Multiplier par 2.", "Comment écrit-on le double de x ?", ["2x", "x²", "x + 2", "x/2"], "Le double de x est 2x ; x² est son carré."],
    [1, "calcul", "Équation simple", "Opération inverse.", "Quelle est la solution de x + 12 = 20 ?", ["8", "32", "240", "−8"], "x = 20 − 12 = 8 ; vérification : 8 + 12 = 20."],
    [1, "calcul", "Successeur", "Le nombre entier qui suit.", "Comment écrit-on le successeur de l'entier n ?", ["n + 1", "n − 1", "2n", "n²"], "Le successeur de n est n + 1 ; le prédécesseur n − 1."],
    [2, "calcul", "Équation ax + b = c", "Soustrayez b puis divisez par a.", "Quelle est la solution de 3x + 4 = 19 ?", ["5", "7,67", "15", "45"], "3x = 15 donc x = 5 ; vérification : 15 + 4 = 19."],
    [2, "calcul", "Produit de monômes", "Multipliez les nombres, puis les lettres.", "Comment réduit-on 3x × 2x ?", ["6x²", "5x", "6x", "5x²"], "3 × 2 = 6 et x × x = x²."],
    [2, "calcul", "Tester une valeur", "Remplacez et comparez.", "Le nombre −2 est-il solution de 4x + 10 = 2 ?", ["oui, car 4 × (−2) + 10 = 2", "non, car 4 × (−2) + 10 = 18", "non, car −2 est négatif", "oui, car −2 + 10 = 8"], "−8 + 10 = 2 : l'égalité est vérifiée."],
    [2, "calcul", "Mettre en équation", "Traduisez l'énoncé.", "Le double d'un nombre augmenté de 7 vaut 25. Quelle équation convient ?", ["2x + 7 = 25", "2(x + 7) = 25", "x + 14 = 25", "7x + 2 = 25"], "« Le double, augmenté de 7 » : 2x + 7."],
    [2, "calcul", "Valeur d'une expression", "Remplacez x par −3.", "Si x = −3, combien vaut x² − 2x ?", ["15", "3", "−15", "−3"], "(−3)² − 2 × (−3) = 9 + 6 = 15."],
    [2, "calcul", "Réduire une somme", "Regroupez les termes semblables.", "Comment réduit-on 4x + 3 − x + 5 ?", ["3x + 8", "5x + 8", "3x + 2", "11x"], "4x − x = 3x et 3 + 5 = 8."],
    [3, "calcul", "Équation avec négatif", "Soustrayez puis divisez.", "Quelle est la solution de 5x − 3 = −18 ?", ["−3", "3", "−4,2", "−21"], "5x = −15 donc x = −3."],
    [3, "calcul", "Problème", "Choisissez l'inconnue.", "Trois amis paient chacun x € plus 6 € de frais communs ; total 36 €. Combien paie chacun (hors frais) ?", ["10 €", "12 €", "14 €", "8 €"], "3x + 6 = 36 donc 3x = 30 et x = 10."],
    [3, "calcul", "Somme de deux entiers consécutifs", "Appelez n le plus petit des deux.", "La somme de deux entiers consécutifs vaut 41. Quels sont-ils ?", ["20 et 21", "19 et 22", "20 et 22", "40 et 41"], "n + (n + 1) = 41 donc 2n = 40, n = 20."],
    [3, "calcul", "Erreur de réduction", "x et x² ne s'additionnent pas.", "Pourquoi ne peut-on pas réduire 3x + 2x² ?", ["parce que x et x² ne sont pas des termes semblables", "parce que 3 + 2 = 5", "parce qu'il faut multiplier", "on peut, cela donne 5x³"], "On ne regroupe que des termes de même nature."]
  ] },
  { theme: "Espace et géométrie", titre: "Le théorème de Pythagore", fiche: [
    { h: "L'essentiel", t: "Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés. Le théorème permet de calculer une longueur ; sa réciproque permet de prouver qu'un triangle est rectangle." },
    { h: "Les notions clés", items: ["L'hypoténuse est le côté opposé à l'angle droit ; c'est le plus long côté.", "Si ABC est rectangle en A, alors BC² = AB² + AC².", "Calculer l'hypoténuse : BC = √(AB² + AC²). Calculer un autre côté : AB = √(BC² − AC²).", "Réciproque : si BC² = AB² + AC², alors le triangle est rectangle en A.", "Contraposée : si BC² ≠ AB² + AC², le triangle n'est pas rectangle en A."] },
    { h: "Le vocabulaire", pairs: [["hypoténuse", "côté opposé à l'angle droit"], ["réciproque", "propriété « dans l'autre sens »"], ["contraposée", "permet de prouver qu'un triangle n'est pas rectangle"], ["triplet pythagoricien", "trois entiers vérifiant l'égalité, comme 3, 4, 5"]] },
    { h: "Un exemple", t: "Un triangle rectangle a des côtés de l'angle droit de 3 cm et 4 cm : hypoténuse² = 9 + 16 = 25, donc l'hypoténuse mesure 5 cm." },
    { h: "À retenir", items: ["Hypoténuse² = somme des carrés des deux autres côtés.", "Repérer d'abord l'angle droit et l'hypoténuse."] }
  ], questions: [
    [1, "géométrie", "Hypoténuse", "Elle est en face de l'angle droit.", "Dans un triangle rectangle, qu'est-ce que l'hypoténuse ?", ["le côté opposé à l'angle droit", "le plus petit côté", "la hauteur", "un angle aigu"], "C'est le côté le plus long, en face de l'angle droit."],
    [1, "géométrie", "Énoncé du théorème", "ABC rectangle en A.", "Si ABC est rectangle en A, quelle égalité est vraie ?", ["BC² = AB² + AC²", "AB² = BC² + AC²", "BC = AB + AC", "AC² = AB² + BC²"], "L'hypoténuse est [BC] (opposée à A)."],
    [1, "géométrie", "Carré de l'hypoténuse", "Additionnez les carrés des deux côtés de l'angle droit.", "Les côtés de l'angle droit mesurent 3 et 4. Que vaut le carré de l'hypoténuse ?", ["25", "7", "49", "12"], "3² + 4² = 9 + 16 = 25 ; l'hypoténuse mesure donc √25."],
    [1, "géométrie", "Utilité de la réciproque", "Elle va dans l'autre sens.", "À quoi sert la réciproque du théorème de Pythagore ?", ["à prouver qu'un triangle est rectangle", "à calculer une aire", "à mesurer un angle", "à tracer un cercle"], "Si l'égalité est vérifiée, le triangle est rectangle."],
    [1, "géométrie", "Repérer l'hypoténuse", "Elle ne contient pas le sommet de l'angle droit.", "Le côté [EG] est l'hypoténuse du triangle rectangle EFG. Où se trouve l'angle droit ?", ["en F", "en E", "en G", "nulle part"], "L'angle droit est le sommet qui n'appartient pas à l'hypoténuse [EG] : c'est F."],
    [2, "géométrie", "Calcul de l'hypoténuse", "Hypoténuse = √(a² + b²).", "MNP est rectangle en N avec MN = 6 et NP = 8. Combien mesure MP ?", ["MP = 10", "MP = 14", "MP = 100", "MP = 48"], "MP² = 6² + 8² = 36 + 64 = 100, donc MP = √100 = 10."],
    [2, "géométrie", "Calcul d'un côté de l'angle droit", "On soustrait.", "Un triangle rectangle a une hypoténuse de 13 cm et un côté de 5 cm. Combien mesure le troisième côté ?", ["12 cm", "8 cm", "18 cm", "√194 cm"], "13² − 5² = 169 − 25 = 144 ; √144 = 12 cm."],
    [2, "géométrie", "Réciproque appliquée", "Comparez le carré du plus grand côté à la somme des deux autres.", "Un triangle a des côtés de 9, 12 et 15 cm. Est-il rectangle ?", ["oui, car 15² = 9² + 12²", "non, car 9 + 12 ≠ 15", "oui, car 15 est impair", "non, car 9² ≠ 12²"], "225 = 81 + 144 : l'égalité est vérifiée, le triangle est rectangle."],
    [2, "géométrie", "Contraposée", "On constate que l'égalité n'est pas vérifiée.", "Pour prouver qu'un triangle de côtés 4, 5 et 6 cm n'est pas rectangle, quelle propriété utilise-t-on ?", ["la contraposée du théorème de Pythagore", "la réciproque du théorème de Pythagore", "le théorème de Thalès", "la somme des angles d'un quadrilatère"], "6² = 36 ≠ 4² + 5² = 41 : la contraposée permet de conclure qu'il n'est pas rectangle."],
    [2, "géométrie", "Valeur approchée", "La racine n'est pas toujours entière.", "Quelle est la longueur de la diagonale d'un carré de côté 1 ?", ["√2 ≈ 1,41", "2", "1", "0,5"], "La diagonale est l'hypoténuse d'un triangle rectangle de côtés 1 et 1 : √(1 + 1) = √2 ≈ 1,41."],
    [2, "géométrie", "Diagonale d'un rectangle", "Elle forme un triangle rectangle.", "On traverse en diagonale un terrain rectangulaire de 20 m sur 21 m. Quelle distance parcourt-on ?", ["29 m", "41 m", "√41 m", "420 m"], "La diagonale est l'hypoténuse : 20² + 21² = 400 + 441 = 841 et √841 = 29 m ; 41 m serait 20 + 21."],
    [3, "géométrie", "Échelle contre un mur", "Le mur et le sol forment un angle droit.", "Une échelle de 5 m est posée à 3 m du pied d'un mur vertical. À quelle hauteur touche-t-elle le mur ?", ["4 m", "2 m", "8 m", "√34 m"], "5² − 3² = 25 − 9 = 16 ; √16 = 4 m."],
    [3, "géométrie", "Erreur fréquente", "Additionner des carrés, pas des longueurs.", "Pourquoi l'hypoténuse d'un triangle de côtés 3 et 4 ne mesure-t-elle pas 7 ?", ["on additionne les carrés, pas les longueurs", "parce que 7 est impair", "parce que l'angle droit est mal placé", "c'est vrai, elle mesure 7"], "On calcule √(3² + 4²) = 5, pas 3 + 4."],
    [3, "géométrie", "Repères historiques", "Le résultat était connu avant Pythagore.", "Que sait-on de l'histoire du « théorème de Pythagore » ?", ["des relations de ce type étaient connues bien avant lui, notamment à Babylone", "Pythagore l'a découvert au XVIIIe siècle", "il a été inventé par un ordinateur", "il n'est vrai que pour un seul triangle"], "Des tablettes babyloniennes présentent déjà des triplets pythagoriciens."],
    [3, "géométrie", "Triplet pythagoricien", "Vérifiez l'égalité.", "Lequel est un triplet pythagoricien ?", ["8, 15, 17", "5, 6, 7", "2, 3, 4", "10, 10, 15"], "64 + 225 = 289 = 17²."]
  ] },
  { theme: "Espace et géométrie", titre: "Transformations, solides et volumes", fiche: [
    { h: "L'essentiel", t: "On reconnaît les images de figures par symétrie axiale et par demi-tour (symétrie centrale), et on calcule des aires et des volumes de solides usuels." },
    { h: "Les notions clés", items: ["Demi-tour (symétrie centrale) de centre O : O est le milieu du segment qui joint un point et son image.", "Ces transformations conservent les longueurs, les angles et les aires.", "Parallélogramme : un quadrilatère qui a un centre de symétrie.", "Volume du pavé : L × l × h ; du prisme droit : aire de la base × hauteur ; du cylindre : π × r² × h.", "Aires : triangle (base × hauteur ÷ 2), disque (π × r²)."] },
    { h: "Le vocabulaire", pairs: [["centre de symétrie", "point par rapport auquel la figure est symétrique"], ["prisme droit", "solide à deux bases polygonales parallèles"], ["cylindre", "solide à deux bases en disque"], ["perspective cavalière", "manière de dessiner un solide en 3D"]] },
    { h: "Un exemple", t: "Une boîte de conserve cylindrique de rayon 4 cm et de hauteur 10 cm a un volume de π × 16 × 10 ≈ 502,7 cm³." },
    { h: "À retenir", items: ["Volume = aire de la base × hauteur (prisme, cylindre).", "Les symétries conservent longueurs et angles."] }
  ], questions: [
    [1, "géométrie", "Demi-tour", "Le centre est un milieu.", "Par le demi-tour de centre O, A a pour image A'. Que représente O ?", ["le milieu de [AA']", "un point de la droite (AA') au hasard", "le point A", "le symétrique de A'"], "Dans une symétrie centrale, le centre est le milieu de chaque segment point-image."],
    [1, "géométrie", "Volume d'un pavé", "Longueur × largeur × hauteur.", "Quel est le volume d'un pavé de 4 cm × 3 cm × 5 cm ?", ["60 cm³", "12 cm³", "47 cm³", "60 cm²"], "4 × 3 × 5 = 60 cm³ ; un volume s'exprime en unités cubes."],
    [1, "géométrie", "Aire d'un disque", "π × r².", "Quelle est l'aire d'un disque de rayon 3 cm (avec π ≈ 3,14) ?", ["28,26 cm²", "18,84 cm²", "9,42 cm²", "56,52 cm²"], "3,14 × 9 = 28,26 cm² ; 18,84 cm est le périmètre."],
    [1, "géométrie", "Conservation", "Une symétrie ne déforme pas.", "Qu'est-ce qu'une symétrie conserve ?", ["les longueurs, les angles et les aires", "seulement les angles", "rien", "seulement la position"], "La figure image est superposable à la figure de départ."],
    [1, "géométrie", "Reconnaître un cylindre", "Deux disques parallèles.", "Quel solide a deux bases en forme de disque ?", ["le cylindre", "le prisme droit", "la pyramide", "le cube"], "Le cylindre a deux disques ; le prisme a des bases polygonales."],
    [2, "géométrie", "Volume d'un prisme", "Aire de la base × hauteur.", "Un prisme droit a une base triangulaire d'aire 6 cm² et une hauteur de 12 cm. Quel est son volume ?", ["72 cm³", "18 cm³", "36 cm³", "720 cm³"], "Aire de la base × hauteur : 6 × 12 = 72 cm³ ; on ne divise pas par 2 pour un prisme."],
    [2, "géométrie", "Volume d'un cylindre", "π × r² × h.", "Quel est le volume d'un cylindre de rayon 2 cm et de hauteur 5 cm (π ≈ 3,14) ?", ["62,8 cm³", "31,4 cm³", "20 cm³", "125,6 cm³"], "3,14 × 4 × 5 = 62,8 cm³."],
    [2, "géométrie", "Centre de symétrie", "La figure se superpose à elle-même par demi-tour.", "Quelle figure a un centre de symétrie ?", ["le parallélogramme", "le triangle quelconque", "le trapèze quelconque", "le cerf-volant"], "Le centre est le point d'intersection des diagonales."],
    [2, "géométrie", "Aire d'un triangle", "Base × hauteur ÷ 2.", "Un triangle a une base de 8 cm et une hauteur de 5 cm. Quelle est son aire ?", ["20 cm²", "40 cm²", "13 cm²", "26 cm²"], "8 × 5 ÷ 2 = 20 cm² ; 40 cm² oublie la division par 2."],
    [2, "géométrie", "Image par symétrie axiale", "Le pliage superpose.", "Un segment de 6 cm a pour image un segment par une symétrie axiale. Combien mesure l'image ?", ["6 cm", "12 cm", "3 cm", "cela dépend de l'axe"], "La symétrie axiale conserve les longueurs."],
    [2, "géométrie", "Convertir des volumes", "1 dm³ = 1 000 cm³ = 1 L.", "Combien de litres contient un récipient de 2 500 cm³ ?", ["2,5 L", "25 L", "250 L", "0,25 L"], "1 L = 1 000 cm³ donc 2 500 cm³ = 2,5 L."],
    [3, "géométrie", "Boîte de conserve", "π × r² × h.", "Une boîte cylindrique a un rayon de 4 cm et une hauteur de 10 cm. Quelle est la valeur approchée de son volume (π ≈ 3,14) ?", ["502,4 cm³", "125,6 cm³", "251,2 cm³", "160 cm³"], "3,14 × 16 × 10 = 502,4 cm³."],
    [3, "géométrie", "Base d'un prisme", "Les bases sont les deux faces parallèles et superposables.", "Un prisme droit a deux faces triangulaires et trois faces rectangulaires. Quelles sont ses bases ?", ["les deux triangles", "les trois rectangles", "le plus grand rectangle", "toutes les faces"], "Les bases sont les deux faces parallèles (ici les triangles)."],
    [3, "géométrie", "Agrandir un pavé", "Toutes les dimensions doublent.", "Si l'on double toutes les dimensions d'un pavé, son volume est multiplié par…", ["8", "2", "4", "6"], "Longueur, largeur et hauteur doublent : 2 × 2 × 2 = 8, et non 2."],
    [3, "géométrie", "Pyramide du Louvre", "Une pyramide à base carrée.", "La pyramide du Louvre a une base carrée. Combien a-t-elle de faces latérales triangulaires ?", ["4", "3", "5", "8"], "Une pyramide à base carrée a 4 faces latérales triangulaires."]
  ] },
  { theme: "Proportionnalité, fonctions et données", titre: "Pourcentages, fonctions et statistiques", fiche: [
    { h: "L'essentiel", t: "On calcule avec des pourcentages et des ratios, on utilise des programmes de calcul et des formules pour exprimer une grandeur en fonction d'une autre, et on traite des séries statistiques." },
    { h: "Les notions clés", items: ["Augmenter de t % revient à multiplier par (1 + t/100) ; diminuer de t %, par (1 − t/100). Ex. : +20 % → × 1,2 ; −30 % → × 0,7.", "Quatrième proportionnelle : si 3 → 12 alors 5 → 20 (coefficient 4).", "Ratio : partager 50 € dans le ratio 2 : 3 donne 20 € et 30 €.", "Fonction : une grandeur dépend d'une autre (la température en fonction de l'heure) ; formule, tableau, graphique.", "Moyenne = somme des valeurs ÷ effectif ; fréquence = effectif ÷ effectif total."] },
    { h: "Le vocabulaire", pairs: [["coefficient multiplicateur", "nombre par lequel on multiplie pour appliquer un pourcentage"], ["ratio", "rapport de partage"], ["en fonction de", "qui dépend de"], ["moyenne", "somme divisée par l'effectif"]] },
    { h: "Un exemple", t: "Un vélo à 200 € augmente de 15 % : 200 × 1,15 = 230 €." },
    { h: "À retenir", items: ["+t % : × (1 + t/100).", "Moyenne : on additionne puis on divise."] }
  ], questions: [
    [1, "calcul", "Pourcentage d'une quantité", "20 % = 20/100.", "Combien vaut 20 % de 120 ?", ["24", "20", "100", "6"], "120 × 20 ÷ 100 = 24."],
    [1, "calcul", "Moyenne", "Somme ÷ nombre de valeurs.", "Quelle est la moyenne de 12, 15 et 18 ?", ["15", "45", "14", "16"], "(12 + 15 + 18) ÷ 3 = 45 ÷ 3 = 15."],
    [1, "calcul", "Coefficient d'augmentation", "+t % → × (1 + t/100).", "Par combien multiplie-t-on un prix pour l'augmenter de 20 % ?", ["1,2", "0,2", "20", "0,8"], "1 + 20/100 = 1,2 ; 0,8 correspond à une baisse de 20 %."],
    [1, "calcul", "En fonction de", "Une grandeur dépend d'une autre.", "Le prix payé dépend du nombre de croissants achetés. On dit que le prix est…", ["fonction du nombre de croissants", "indépendant du nombre de croissants", "toujours égal à 1 €", "une moyenne"], "Le prix varie selon le nombre : il est fonction de ce nombre."],
    [1, "calcul", "Fréquence", "Effectif ÷ effectif total.", "Sur 25 élèves, 10 ont un chien. Quelle est la fréquence des élèves ayant un chien ?", ["0,4", "0,1", "2,5", "10"], "10 ÷ 25 = 0,4, soit 40 %."],
    [2, "calcul", "Appliquer une augmentation", "Multipliez par le coefficient.", "Un vélo coûte 200 €. Son prix augmente de 15 %. Quel est le nouveau prix ?", ["230 €", "215 €", "170 €", "30 €"], "200 × 1,15 = 230 € ; 30 € est seulement l'augmentation."],
    [2, "calcul", "Appliquer une baisse", "−t % → × (1 − t/100).", "Un jeu à 50 € est soldé à −30 %. Quel est son nouveau prix ?", ["35 €", "20 €", "15 €", "65 €"], "−30 % : on multiplie par 0,7 ; 50 × 0,7 = 35 € (15 € est la réduction)."],
    [2, "calcul", "Quatrième proportionnelle", "Trouvez le coefficient.", "3 cahiers coûtent 12 €. Combien coûtent 5 cahiers ?", ["20 €", "14 €", "15 €", "60 €"], "Un cahier coûte 4 € ; 5 × 4 = 20 €."],
    [2, "calcul", "Partage selon un ratio", "Additionnez les parts.", "On partage 50 € dans le ratio 2 : 3. Combien vaut la plus grande part ?", ["30 €", "20 €", "25 €", "33 €"], "2 + 3 = 5 parts de 10 € : 20 € et 30 €."],
    [2, "calcul", "Programme de calcul", "Suivez les étapes.", "Choisir 4 ; ajouter 3 ; multiplier par 2. Quel résultat obtient-on ?", ["14", "11", "10", "24"], "On ajoute d'abord : 4 + 3 = 7, puis 7 × 2 = 14 ; 10 serait 4 × 2 + 2."],
    [2, "calcul", "Formule d'un programme", "Écrivez avec x.", "Quelle expression traduit « choisir x ; ajouter 3 ; multiplier par 2 » ?", ["2(x + 3)", "2x + 3", "x + 6", "3x + 2"], "On ajoute d'abord 3, puis on multiplie le tout : 2(x + 3)."],
    [3, "calcul", "Remonter un programme", "Opérations inverses dans l'ordre inverse.", "Un programme « ajouter 5 puis multiplier par 3 » donne 36. Quel nombre a été choisi ?", ["7", "17", "12", "33"], "36 ÷ 3 = 12, puis 12 − 5 = 7."],
    [3, "calcul", "Augmentations successives", "Les coefficients se multiplient.", "Un prix augmente de 10 % puis encore de 10 %. Quelle est l'augmentation totale ?", ["21 %", "20 %", "11 %", "100 %"], "1,1 × 1,1 = 1,21 : +21 %, pas +20 %."],
    [3, "calcul", "Moyenne et valeur manquante", "Utilisez le total.", "La moyenne de 4 notes est 12. Trois notes sont 10, 14 et 11. Quelle est la quatrième ?", ["13", "12", "35", "11"], "Total : 4 × 12 = 48 ; 48 − (10 + 14 + 11) = 13."],
    [3, "calcul", "Lire un graphique", "L'abscisse est la grandeur de départ.", "Sur le graphique de la hauteur d'une plante en fonction du temps, que lit-on sur l'axe horizontal ?", ["le temps", "la hauteur", "la couleur", "la moyenne"], "La grandeur dont dépend l'autre (le temps) est en abscisse."]
  ] }
  ]);
