  // ===== MATHÉMATIQUES — 2nde (algorithmique) =====
  ajouterChapitres("maths", "2nde", [
  { theme: "Algorithmique et programmation", titre: "Algorithmique et programmation en Python", fiche: [
    { h: "L'essentiel", t: "Un algorithme est une suite finie d'instructions qui résout un problème. En seconde, on le traduit en Python : variables et types, affectation, instructions conditionnelles, boucles bornées (for) et non bornées (while), et fonctions qui reçoivent des arguments et renvoient un résultat. On passe du langage naturel à Python et inversement." },
    { h: "Les notions clés", items: ["Types : entier (int), flottant (float), chaîne de caractères (str), booléen (bool : True / False).", "Affectation : a ← 3 en langage naturel, a = 3 en Python ; le test d'égalité s'écrit ==.", "Condition : if … : … elif … : … else : …", "Boucle bornée : for i in range(n) répète n fois (i va de 0 à n − 1) ; boucle non bornée : while condition :", "Fonction : def f(x) : … return … ; random() ou randint(a, b) pour simuler le hasard."] },
    { h: "Le vocabulaire", pairs: [["variable", "nom qui désigne une valeur en mémoire"], ["affectation", "attribution d'une valeur à une variable"], ["boucle", "répétition d'instructions"], ["fonction", "bloc nommé qui renvoie un résultat"]] },
    { h: "Un exemple", t: "def seuil(): n = 0 ; u = 1 ; while u < 1000 : u = 2 * u ; n = n + 1 ; return n → renvoie 10, car 2¹⁰ = 1 024 est la première puissance de 2 qui dépasse 1 000." },
    { h: "À retenir", items: ["= affecte, == compare.", "for : nombre de tours connu ; while : on s'arrête quand la condition devient fausse."] }
  ], questions: [
    [1, "notion", "Affectation", "Donner une valeur.", "En Python, que fait l'instruction a = 5 ?", ["elle stocke la valeur 5 dans la variable a", "elle teste si a vaut 5", "elle affiche 5", "elle supprime a"], "Pour tester l'égalité, on écrit a == 5."],
    [1, "notion", "Type booléen", "Vrai ou faux.", "Quelles valeurs peut prendre une variable booléenne en Python ?", ["True ou False", "0 à 9", "n'importe quel texte", "uniquement des flottants"], "Les booléens servent dans les conditions."],
    [1, "notion", "Type chaîne", "Du texte.", "Quel est le type de \"Bonjour\" en Python ?", ["str (chaîne de caractères)", "int", "float", "bool"], "Les guillemets indiquent une chaîne de caractères."],
    [1, "notion", "Test d'égalité", "Deux signes.", "Quel symbole teste l'égalité de deux valeurs en Python ?", ["==", "=", "!=", "<="], "Un seul signe « = » est une affectation ; « != » signifie « différent de »."],
    [1, "notion", "Mot-clé de condition", "Si…", "Quel mot-clé Python commence une instruction conditionnelle ?", ["if", "for", "def", "return"], "if … : puis éventuellement elif et else."],
    [2, "calcul", "Boucle bornée", "range(n).", "Combien de fois s'exécute le corps de la boucle for i in range(7) ?", ["7", "6", "8", "une infinité"], "i prend les valeurs 0 à 6 : sept tours, et non six."],
    [2, "calcul", "Valeur après une boucle", "Suivre les étapes.", "s = 0 puis for i in range(4) : s = s + i. Que vaut s à la fin ?", ["6", "10", "4", "0"], "s = 0 + 0 + 1 + 2 + 3 = 6 (i va de 0 à 3)."],
    [2, "notion", "Boucle non bornée", "Tant que…", "Quand utilise-t-on plutôt une boucle while ?", ["quand on ne connaît pas à l'avance le nombre de répétitions", "quand on veut exactement 10 tours", "pour définir une fonction", "pour importer une bibliothèque"], "La boucle s'arrête dès que la condition devient fausse."],
    [2, "notion", "Fonction et return", "Renvoyer un résultat.", "Que fait l'instruction return dans une fonction ?", ["elle renvoie un résultat et termine la fonction", "elle affiche un texte", "elle recommence la fonction", "elle crée une boucle"], "Le résultat renvoyé peut être réutilisé dans un calcul."],
    [2, "calcul", "Appel de fonction", "Remplacer l'argument.", "def f(x) : return 3 * x - 1. Que renvoie f(4) ?", ["11", "12", "13", "3"], "On remplace x par 4 : 3 × 4 − 1 = 11 (et non 12, qui oublie le − 1)."],
    [2, "notion", "Division et reste", "Deux opérateurs.", "En Python, que renvoie 17 % 5 ?", ["2, le reste de la division euclidienne", "3,4", "3, le quotient", "85"], "17 = 3 × 5 + 2 ; le quotient entier s'obtient avec 17 // 5."],
    [3, "calcul", "Problème de seuil", "Boucle while.", "u = 1 ; n = 0 ; tant que u < 100 : u ← 3u et n ← n + 1. Quelle est la valeur finale de n ?", ["5", "4", "6", "100"], "u prend 3, 9, 27, 81, 243 : il faut 5 tours pour dépasser 100."],
    [3, "notion", "Simulation du hasard", "Bibliothèque random.", "Quelle instruction simule un lancer de dé à six faces ?", ["randint(1, 6)", "random(6)", "range(1, 6)", "int(6)"], "randint(1, 6) renvoie un entier au hasard entre 1 et 6 inclus (après from random import randint)."],
    [3, "notion", "Opérateur logique", "Deux conditions.", "Quelle condition est vraie seulement si x est compris entre 0 et 10 (inclus) ?", ["x >= 0 and x <= 10", "x >= 0 or x <= 10", "not x >= 0", "x == 0 and x == 10"], "Avec or, la condition serait vraie pour presque tous les nombres."],
    [3, "notion", "Boucle infinie", "Condition jamais fausse.", "Pourquoi la boucle while x > 0 : x = x + 1 (avec x = 1 au départ) ne s'arrête-t-elle jamais ?", ["car x augmente et reste toujours positif", "car la syntaxe est fausse", "car x vaut 0", "elle s'arrête après un tour"], "Il faut que la condition finisse par devenir fausse."]
  ] }
  ]);
  // ===== MATHÉMATIQUES — 1re, tronc commun (programme intégré à l'enseignement scientifique, BO n° 14 du 2 avril 2026) =====
  ajouterChapitres("maths", "1re", [
  { theme: "Tronc commun", titre: "Automatismes : évolutions et calcul", fiche: [
    { h: "L'essentiel", t: "Les automatismes sont des habiletés de calcul et de lecture à entretenir toute l'année, notamment pour l'épreuve anticipée de mathématiques de fin de première. On applique des taux d'évolution, on calcule des évolutions successives ou réciproques, on résout des équations produit nul, on étudie le signe d'expressions simples et on lit des graphiques." },
    { h: "Les notions clés", items: ["Valeur finale = valeur initiale × (1 + t) ; valeur initiale = valeur finale ÷ (1 + t).", "Taux global de plusieurs évolutions : produit des coefficients − 1.", "Taux réciproque : 1/(1 + t) − 1.", "Équation produit nul : (ax + b)(cx + d) = 0 ⇔ ax + b = 0 ou cx + d = 0.", "Lire une droite : coefficient directeur m = (y_B − y_A)/(x_B − x_A) ; équation y = mx + p."] },
    { h: "Le vocabulaire", pairs: [["taux d'évolution", "variation relative, en %"], ["coefficient multiplicateur", "1 + t"], ["automatisme", "procédure maîtrisée rapidement, de tête"], ["ordre de grandeur", "estimation rapide d'un résultat"]] },
    { h: "Un exemple", t: "+10 % puis +10 % : 1,1 × 1,1 = 1,21, soit +21 % (et non +20 %)." },
    { h: "À retenir", items: ["On multiplie les coefficients, on n'additionne pas les taux.", "Toujours vérifier la vraisemblance d'un résultat."] }
  ], questions: [
    [1, "calcul", "Appliquer un taux", "Multiplier par 1 + t.", "Un loyer de 600 € augmente de 5 %. Quel est le nouveau loyer ?", ["630 €", "605 €", "650 €", "900 €"], "600 × 1,05 = 630 € ; 605 € ajouterait 5 € au lieu de 5 %."],
    [1, "calcul", "Calculer un taux", "Variation relative.", "Un prix passe de 40 € à 30 €. Quel est le taux d'évolution ?", ["−25 %", "−10 %", "−33 %", "+25 %"], "(30 − 40)/40 = −0,25 ; on divise par la valeur de départ."],
    [1, "calcul", "Produit nul", "Un facteur nul.", "Quelles sont les solutions de (x − 3)(2x + 8) = 0 ?", ["3 et −4", "−3 et 4", "3 et 8", "3 seulement"], "x − 3 = 0 donne 3 ; 2x + 8 = 0 donne −4."],
    [1, "calcul", "Coefficient directeur", "Deux points.", "Quel est le coefficient directeur de la droite passant par (0 ; 1) et (2 ; 7) ?", ["3", "6", "4", "1/3"], "(7 − 1)/(2 − 0) = 6/2 = 3."],
    [1, "calcul", "Ordre de grandeur", "Estimer.", "Quel est l'ordre de grandeur de 49,8 × 20,3 ?", ["1 000", "100", "10 000", "70"], "50 × 20 = 1 000 : utile pour contrôler un calcul."],
    [2, "calcul", "Évolutions successives", "Produit des CM.", "Deux hausses successives de 10 % équivalent à une hausse de…", ["21 %", "20 %", "11 %", "100 %"], "1,1 × 1,1 = 1,21 : les taux ne s'additionnent pas."],
    [2, "calcul", "Valeur initiale", "Diviser.", "Après une baisse de 40 %, un vélo coûte 240 €. Quel était son prix ?", ["400 €", "336 €", "280 €", "144 €"], "240 ÷ 0,6 = 400 € ; ajouter 40 % de 240 donnerait 336 €, ce qui est faux."],
    [2, "notion", "Signe d'une expression affine", "Racine et pente.", "Pour quelles valeurs de x l'expression 4 − 2x est-elle positive ?", ["x ≤ 2", "x ≥ 2", "x ≤ −2", "pour tout x"], "4 − 2x ≥ 0 ⇔ x ≤ 2 ; la pente −2 est négative."],
    [2, "calcul", "Développer", "Identité remarquable.", "Quelle est la forme développée de (x + 3)² ?", ["x² + 6x + 9", "x² + 9", "x² + 3x + 9", "2x + 6"], "(a + b)² = a² + 2ab + b²."],
    [2, "calcul", "Factoriser", "Facteur commun.", "Quelle est une factorisation de 5x² − 10x ?", ["5x(x − 2)", "5(x² − 10x)", "x(5x − 2)", "10x(x − 1)"], "5x est un facteur commun aux deux termes."],
    [2, "calcul", "Lecture graphique d'une droite", "Ordonnée à l'origine.", "Une droite coupe l'axe des ordonnées en 4 et descend de 2 quand x augmente de 1. Son équation ?", ["y = −2x + 4", "y = 2x + 4", "y = 4x − 2", "y = −4x + 2"], "Pente −2, ordonnée à l'origine 4."],
    [3, "calcul", "Taux réciproque", "1/CM.", "Après une hausse de 25 %, quelle baisse ramène à la valeur initiale ?", ["20 %", "25 %", "75 %", "125 %"], "1/1,25 = 0,8 : une baisse de 20 %."],
    [3, "calcul", "Signe d'un produit", "Tableau de signes.", "Pour quelles valeurs de x a-t-on (x − 1)(x + 2) ≤ 0 ?", ["[−2 ; 1]", "]−∞ ; −2] ∪ [1 ; +∞[", "[1 ; +∞[", "]−2 ; 1["], "Le produit est négatif ou nul entre les racines, bornes incluses."],
    [3, "calcul", "Évolution en points", "Points ou pour cent.", "Un taux de chômage passe de 8 % à 6 %. De combien de points baisse-t-il ?", ["2 points", "25 points", "2 %", "14 points"], "En pourcentage, la baisse relative serait de 25 % ; en points, c'est 8 − 6 = 2."],
    [3, "calcul", "Isoler une variable", "Formule.", "À partir de P = 2(L + l), comment exprimer L ?", ["L = P/2 − l", "L = P − 2l", "L = 2P − l", "L = (P − l)/2"], "P/2 = L + l, donc L = P/2 − l."]
  ] }
  ]);
