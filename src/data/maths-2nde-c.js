  // ===== MATHÉMATIQUES — 2nde (géométrie) =====
  ajouterChapitres("maths", "2nde", [
  { theme: "Géométrie", titre: "Vecteurs du plan", fiche: [
    { h: "L'essentiel", t: "Un vecteur est défini par une direction, un sens et une norme (longueur). Dans un repère orthonormé, il a des coordonnées. On additionne des vecteurs (relation de Chasles), on les multiplie par un réel, et l'on caractérise la colinéarité grâce au déterminant : deux vecteurs colinéaires permettent de prouver un alignement ou un parallélisme." },
    { h: "Les notions clés", items: ["Coordonnées de AB→ : (x_B − x_A ; y_B − y_A).", "Norme : ‖u→‖ = √(x² + y²) ; distance AB = √((x_B − x_A)² + (y_B − y_A)²).", "Chasles : AB→ + BC→ = AC→.", "Milieu I de [AB] : I((x_A + x_B)/2 ; (y_A + y_B)/2), et AI→ = IB→.", "Déterminant de u→(x ; y) et v→(x' ; y') : xy' − x'y ; il est nul ⇔ les vecteurs sont colinéaires."] },
    { h: "Le vocabulaire", pairs: [["colinéaires", "vecteurs de même direction"], ["norme", "longueur d'un vecteur"], ["base orthonormée", "deux vecteurs unitaires perpendiculaires (i→, j→)"], ["déterminant", "nombre xy' − x'y"]] },
    { h: "Un exemple", t: "u→(2 ; 3) et v→(4 ; 6) : det = 2 × 6 − 4 × 3 = 0, donc u→ et v→ sont colinéaires (v→ = 2u→)." },
    { h: "À retenir", items: ["AB→(x_B − x_A ; y_B − y_A).", "det(u→, v→) = 0 ⇔ colinéaires ⇔ alignement ou parallélisme."] }
  ], questions: [
    [1, "calcul", "Coordonnées d'un vecteur", "Arrivée moins départ.", "A(1 ; 2) et B(4 ; 6). Quelles sont les coordonnées de AB→ ?", ["(3 ; 4)", "(5 ; 8)", "(−3 ; −4)", "(4 ; 3)"], "x_B − x_A = 3 et y_B − y_A = 4."],
    [1, "calcul", "Norme", "Pythagore.", "Quelle est la norme du vecteur u→(3 ; 4) ?", ["5", "7", "25", "12"], "√(3² + 4²) = √25 = 5."],
    [1, "notion", "Relation de Chasles", "On enchaîne.", "Que vaut AB→ + BC→ ?", ["AC→", "CA→", "BA→", "0→"], "Les déplacements de A à B puis de B à C forment le déplacement de A à C."],
    [1, "calcul", "Produit par un réel", "Chaque coordonnée.", "Si u→(2 ; −1), quelles sont les coordonnées de 3u→ ?", ["(6 ; −3)", "(5 ; 2)", "(6 ; 3)", "(2 ; −3)"], "On multiplie chaque coordonnée par 3."],
    [1, "notion", "Vecteur nul", "Aucun déplacement.", "Que vaut AA→ ?", ["le vecteur nul", "le vecteur AB→", "1", "la norme de A"], "Le vecteur nul a pour coordonnées (0 ; 0)."],
    [2, "calcul", "Milieu", "Moyenne des coordonnées.", "A(2 ; 5) et B(6 ; −1). Quelles sont les coordonnées du milieu de [AB] ?", ["(4 ; 2)", "(8 ; 4)", "(2 ; 3)", "(4 ; 3)"], "((2 + 6)/2 ; (5 − 1)/2) = (4 ; 2)."],
    [2, "calcul", "Distance", "Avec les coordonnées.", "Quelle est la distance entre A(−1 ; 2) et B(5 ; 10) ?", ["10", "14", "100", "√14"], "√(6² + 8²) = √100 = 10 ; on n'additionne pas les écarts (14)."],
    [2, "calcul", "Déterminant", "xy' − x'y.", "Que vaut le déterminant de u→(2 ; 3) et v→(1 ; 5) ?", ["7", "13", "0", "−7"], "2 × 5 − 1 × 3 = 10 − 3 = 7."],
    [2, "notion", "Colinéarité", "Calculer xy' − x'y.", "u→(2 ; 3) et v→(4 ; 6) sont-ils colinéaires ?", ["oui, car leur déterminant est nul", "non, car 2 ≠ 4", "non, car leurs normes diffèrent", "on ne peut pas savoir"], "2 × 6 − 4 × 3 = 0 ; d'ailleurs v→ = 2u→."],
    [2, "calcul", "Somme de vecteurs", "Coordonnée par coordonnée.", "u→(1 ; −2) et v→(3 ; 5). Quelles sont les coordonnées de u→ + v→ ?", ["(4 ; 3)", "(3 ; −10)", "(−2 ; −7)", "(4 ; 7)"], "1 + 3 = 4 et −2 + 5 = 3."],
    [2, "notion", "Égalité de vecteurs", "Les côtés opposés sont égaux et parallèles.", "Si AB→ = DC→, quelle est la nature du quadrilatère ABCD ?", ["un parallélogramme (éventuellement aplati)", "un trapèze quelconque", "un triangle", "un cercle"], "L'égalité de vecteurs caractérise le parallélogramme."],
    [3, "notion", "Alignement", "Vecteurs colinéaires.", "Comment prouver que trois points A, B, C sont alignés ?", ["en montrant que AB→ et AC→ sont colinéaires", "en montrant que AB = AC", "en mesurant les angles sur la figure", "en montrant que AB→ + AC→ = 0→ seulement"], "Deux vecteurs colinéaires ayant un point commun prouvent l'alignement."],
    [3, "calcul", "Translation", "On ajoute les coordonnées du vecteur.", "Par la translation de vecteur u→(2 ; −1), quelle est l'image du point A(1 ; 4) ?", ["(3 ; 3)", "(−1 ; 5)", "(3 ; 5)", "(2 ; −4)"], "L'image A' vérifie AA'→ = u→ : A'(1 + 2 ; 4 − 1) = (3 ; 3)."],
    [3, "calcul", "Quatrième sommet", "AB→ = DC→.", "A(0 ; 0), B(3 ; 1), C(5 ; 4). Quelles sont les coordonnées de D pour que ABCD soit un parallélogramme ?", ["(2 ; 3)", "(8 ; 5)", "(−2 ; −3)", "(3 ; 2)"], "AB→ = DC→ : (3 ; 1) = (5 − x ; 4 − y), donc D(2 ; 3)."],
    [3, "notion", "Combinaison linéaire", "Base de deux vecteurs.", "Pourquoi tout vecteur du plan s'écrit-il x i→ + y j→ dans une base (i→, j→) ?", ["car i→ et j→ ne sont pas colinéaires : ils forment une base", "car i→ = j→", "car tous les vecteurs sont colinéaires", "car la norme de i→ vaut 0"], "Deux vecteurs non colinéaires suffisent à décrire tout vecteur du plan."]
  ] },
  { theme: "Géométrie", titre: "Droites du plan", fiche: [
    { h: "L'essentiel", t: "Une droite est définie par un point et un vecteur directeur. Elle a une équation cartésienne ax + by + c = 0 ; si elle n'est pas parallèle à l'axe des ordonnées, elle a une équation réduite y = mx + p, où m est la pente (coefficient directeur) et p l'ordonnée à l'origine." },
    { h: "Les notions clés", items: ["Vecteur directeur de ax + by + c = 0 : u→(−b ; a).", "Pente passant par A et B : m = (y_B − y_A)/(x_B − x_A).", "Droite verticale : x = k (pas d'équation réduite).", "Deux droites y = mx + p et y = m'x + p' sont parallèles ⇔ m = m'.", "Le point d'intersection de deux droites sécantes se trouve en résolvant un système."] },
    { h: "Le vocabulaire", pairs: [["vecteur directeur", "vecteur qui donne la direction de la droite"], ["pente", "coefficient directeur m"], ["ordonnée à l'origine", "valeur p, ordonnée du point d'abscisse 0"], ["sécantes", "droites qui se coupent en un point"]] },
    { h: "Un exemple", t: "Droite passant par A(1 ; 2) et B(3 ; 6) : m = (6 − 2)/(3 − 1) = 2 ; 2 = 2 × 1 + p donne p = 0 ; équation y = 2x." },
    { h: "À retenir", items: ["y = mx + p : m pente, p ordonnée à l'origine.", "Parallèles ⇔ même pente."] }
  ], questions: [
    [1, "notion", "Ordonnée à l'origine", "Pour x = 0.", "Pour la droite y = 3x − 2, quelle est l'ordonnée à l'origine ?", ["−2", "3", "2", "0"], "p = −2 : la droite coupe l'axe des ordonnées en (0 ; −2)."],
    [1, "notion", "Pente", "Le coefficient de x.", "Dans y = −4x + 1, quel nombre indique l'inclinaison ?", ["−4", "1", "4", "−1"], "Dans y = mx + p, m est la pente."],
    [1, "calcul", "Point sur une droite", "Remplacer x.", "Le point (2 ; 5) appartient-il à la droite y = 2x + 1 ?", ["oui, car 2 × 2 + 1 = 5", "non", "oui, car 2 + 5 = 7", "on ne peut pas savoir"], "Les coordonnées vérifient l'équation."],
    [1, "notion", "Droite verticale", "x constant.", "Par le point (3 ; 7), on trace la verticale. Comment la décrire ?", ["x = 3", "y = 3", "y = 7", "y = 3x + 7"], "Tous ses points ont pour abscisse 3 ; elle n'a pas d'équation réduite."],
    [1, "notion", "Droites parallèles", "Même pente.", "Les droites y = 2x + 1 et y = 2x − 5 sont…", ["parallèles", "sécantes", "confondues", "perpendiculaires"], "Même pente (2) et ordonnées à l'origine différentes."],
    [2, "calcul", "Calculer une pente", "Δy / Δx.", "A(1 ; 3) et B(4 ; 9) : que vaut le coefficient directeur de (AB) ?", ["2", "3", "6", "1/2"], "(9 − 3)/(4 − 1) = 6/3 = 2."],
    [2, "calcul", "Équation réduite", "Pente puis ordonnée.", "Coefficient directeur 3, passage par (1 ; 5) : écris y = mx + p.", ["y = 3x + 2", "y = 3x + 5", "y = 5x + 3", "y = 3x − 2"], "5 = 3 × 1 + p donne p = 2."],
    [2, "calcul", "Vecteur directeur", "(−b ; a).", "2x + 3y − 1 = 0 : quel vecteur dirige cet ensemble de points ?", ["(−3 ; 2)", "(2 ; 3)", "(3 ; 2)", "(−1 ; 3)"], "Pour ax + by + c = 0, u→(−b ; a) = (−3 ; 2)."],
    [2, "calcul", "Passer à l'équation réduite", "Isoler y.", "Quelle est l'équation réduite de 2x + y − 4 = 0 ?", ["y = −2x + 4", "y = 2x − 4", "y = −2x − 4", "y = 4x + 2"], "On isole y : y = −2x + 4."],
    [2, "notion", "Droite horizontale", "Pente nulle.", "y = 6 : que vaut m ?", ["0", "6", "1", "elle n'existe pas"], "y = 0x + 6 : la droite est horizontale."],
    [2, "notion", "Signe de la pente", "Montée ou descente.", "Si la pente d'une droite est négative, comment est la droite (de gauche à droite) ?", ["descendante", "montante", "horizontale", "verticale"], "La fonction affine associée est décroissante."],
    [3, "calcul", "Point d'intersection", "Système.", "Quel est le point d'intersection des droites y = 2x + 1 et y = −x + 7 ?", ["(2 ; 5)", "(3 ; 4)", "(1 ; 3)", "(6 ; 1)"], "2x + 1 = −x + 7 donne x = 2, puis y = 5."],
    [3, "calcul", "Droite par deux points", "Pente puis p.", "Avec A(0 ; −1) et B(2 ; 3), trouve y = mx + p pour (AB).", ["y = 2x − 1", "y = x − 1", "y = 2x + 3", "y = −2x − 1"], "m = (3 + 1)/2 = 2 et p = −1 (point d'abscisse 0)."],
    [3, "calcul", "Équation cartésienne", "À partir d'un point et d'un vecteur.", "Écris une équation cartésienne de d, issue de A(1 ; 2) et dirigée par u→(1 ; 3).", ["3x − y − 1 = 0", "x + 3y − 7 = 0", "3x + y − 5 = 0", "x − 3y + 5 = 0"], "M(x ; y) : det(AM→, u→) = 3(x − 1) − (y − 2) = 3x − y − 1 = 0."],
    [3, "notion", "Droites confondues", "Mêmes points.", "Les équations 2x − y + 1 = 0 et 4x − 2y + 2 = 0 représentent…", ["la même droite", "deux droites parallèles distinctes", "deux droites sécantes", "aucune droite"], "La seconde est la première multipliée par 2."]
  ] }
  ]);
