  // ===== MATHÉMATIQUES — spécialité de 1re : exponentielle et trigonométrie =====
  ajouterChapitres("maths", "1re", [
  { theme: "Spécialité", titre: "Spé : fonction exponentielle", fiche: [
    { h: "L'essentiel", t: "La fonction exponentielle est l'unique fonction f dérivable sur ℝ telle que f' = f et f(0) = 1. On la note exp(x) ou eˣ, avec e = exp(1) ≈ 2,718. Elle transforme les sommes en produits : e^(x + y) = eˣ × eʸ. Elle est strictement positive et strictement croissante sur ℝ. Elle prolonge les suites géométriques et modélise les croissances et décroissances exponentielles." },
    { h: "Les notions clés", items: ["exp' = exp ; exp(0) = 1 ; e ≈ 2,718.", "e^(x + y) = eˣ eʸ ; e^(−x) = 1/eˣ ; (eˣ)ⁿ = e^(nx).", "Pour tout x, eˣ > 0 ; exp est strictement croissante sur ℝ.", "eᵃ = eᵇ ⇔ a = b ; eᵃ < eᵇ ⇔ a < b.", "Dérivée de t ↦ e^(at) : t ↦ a e^(at)."] },
    { h: "Le vocabulaire", pairs: [["e", "nombre d'Euler, exp(1) ≈ 2,718"], ["croissance exponentielle", "e^(kt) avec k > 0"], ["décroissance exponentielle", "e^(−kt) avec k > 0"], ["méthode d'Euler", "construction approchée pas à pas d'une fonction à partir de sa dérivée"]] },
    { h: "Un exemple", t: "Résoudre e^(2x − 1) = e³ : la fonction exp étant strictement croissante, 2x − 1 = 3, donc x = 2." },
    { h: "À retenir", items: ["exp' = exp, exp(0) = 1, exp > 0 et croissante.", "Sommes → produits."] }
  ], questions: [
    [1, "notion", "Définition de exp", "Une équation différentielle.", "Quelle propriété définit la fonction exponentielle ?", ["sa dérivée est égale à elle-même et elle vaut 1 en 0", "elle est égale à x²", "elle s'annule en 0", "sa dérivée est nulle"], "L'existence et l'unicité d'une telle fonction sont admises."],
    [1, "calcul", "Valeur en 0", "Un nombre simple.", "Que vaut e⁰ ?", ["1", "0", "e", "−1"], "C'est l'une des conditions de la définition."],
    [1, "notion", "Signe de l'exponentielle", "Jamais négative.", "Quel est le signe de eˣ ?", ["strictement positif pour tout réel x", "négatif si x < 0", "nul en 0", "il dépend de x"], "Même pour x très négatif, eˣ reste strictement positif."],
    [1, "calcul", "Valeur de e", "Nombre d'Euler.", "Quelle est la valeur approchée du nombre e ?", ["2,718", "3,14", "1,414", "1,618"], "3,14 est π, 1,414 est √2 et 1,618 le nombre d'or."],
    [1, "calcul", "Produit d'exponentielles", "Les exposants s'ajoutent.", "Comment simplifier e² × e³ ?", ["e⁵", "e⁶", "e^(2/3)", "2e³"], "e^(x + y) = eˣ × eʸ."],
    [2, "calcul", "Quotient", "Les exposants se soustraient.", "Comment simplifier e⁷ / e³ ?", ["e⁴", "e^(7/3)", "e¹⁰", "4"], "eˣ / eʸ = e^(x − y)."],
    [2, "calcul", "Dérivée de e^(at)", "Facteur a.", "Quelle est la dérivée de t ↦ e^(3t) ?", ["3e^(3t)", "e^(3t)", "e³", "3t e^(3t − 1)"], "La dérivée de t ↦ e^(at) est t ↦ a e^(at)."],
    [2, "calcul", "Équation exponentielle", "Comparer les exposants.", "Quelle est la solution de e^(2x − 1) = e³ ?", ["x = 2", "x = 1", "x = 3", "x = 1,5"], "exp étant strictement croissante : 2x − 1 = 3."],
    [2, "notion", "Sens de variation", "exp' = exp.", "Pourquoi la fonction exponentielle est-elle strictement croissante sur ℝ ?", ["sa dérivée, égale à elle-même, est strictement positive", "elle est paire", "elle est constante", "elle s'annule en 0"], "Sa dérivée est elle-même, donc strictement positive : la fonction est strictement croissante."],
    [2, "calcul", "Inverse", "e^(−x).", "À quoi est égal e^(−2) ?", ["1/e²", "−e²", "−2e", "e/2"], "e^(−x) = 1/eˣ : un exposant négatif donne un inverse, pas un nombre négatif."],
    [2, "notion", "Décroissance radioactive", "Un modèle.", "Quel modèle décrit le nombre N(t) de noyaux radioactifs au cours du temps ?", ["N(t) = N₀ e^(−λt), une décroissance exponentielle", "N(t) = N₀ − λt", "N(t) = N₀ t²", "N(t) = constante"], "Le nombre de désintégrations est proportionnel au nombre de noyaux présents."],
    [3, "calcul", "Inéquation", "Croissance de exp.", "Quelles sont les solutions de e^(x + 1) > 1 ?", ["x > −1", "x > 1", "x > 0", "x < −1"], "1 = e⁰, donc x + 1 > 0."],
    [3, "calcul", "Dérivée d'un produit avec exp", "u'v + uv'.", "Quelle est la dérivée de f(x) = x eˣ ?", ["(x + 1)eˣ", "eˣ", "x eˣ", "(x − 1)eˣ"], "u = x, v = eˣ : eˣ + x eˣ."],
    [3, "notion", "Lien avec les suites géométriques", "Des points alignés en exponentiel.", "Que dire de la suite uₙ = e^(n) ?", ["elle est géométrique de raison e", "elle est arithmétique de raison e", "elle est constante", "elle est décroissante"], "uₙ₊₁ = e^(n + 1) = e × eⁿ."],
    [3, "notion", "Méthode d'Euler", "Pas à pas.", "Sur quelle idée repose la méthode d'Euler pour construire l'exponentielle ?", ["approcher f(x + h) par f(x) + h f(x), puisque f' = f", "dériver deux fois", "calculer une aire", "tirer des nombres au hasard"], "On avance de proche en proche avec un petit pas h."]
  ] },
  { theme: "Spécialité", titre: "Spé : trigonométrie", fiche: [
    { h: "L'essentiel", t: "On enroule la droite des réels sur le cercle trigonométrique (cercle de centre O et de rayon 1, orienté dans le sens inverse des aiguilles d'une montre). À chaque réel x correspond un point M ; ses coordonnées sont (cos x ; sin x). Les angles se mesurent en radians : un tour complet vaut 2π rad, un demi-tour π rad. On retrouve les valeurs remarquables et les liens avec la trigonométrie du triangle rectangle." },
    { h: "Les notions clés", items: ["π rad = 180° ; longueur d'un arc de rayon R et d'angle θ (en rad) : Rθ.", "Pour tout x : cos²x + sin²x = 1 ; −1 ≤ cos x ≤ 1.", "cos 0 = 1, sin 0 = 0 ; cos(π/2) = 0, sin(π/2) = 1 ; cos π = −1.", "cos(π/3) = 1/2, sin(π/3) = √3/2 ; cos(π/4) = sin(π/4) = √2/2 ; cos(π/6) = √3/2, sin(π/6) = 1/2.", "x et x + 2π correspondent au même point du cercle."] },
    { h: "Le vocabulaire", pairs: [["radian", "unité d'angle : arc de longueur égale au rayon"], ["cercle trigonométrique", "cercle de rayon 1 orienté"], ["sens direct", "sens inverse des aiguilles d'une montre"], ["valeurs remarquables", "cosinus et sinus de 0, π/6, π/4, π/3, π/2"]] },
    { h: "Un exemple", t: "Le point associé à π/3 a pour coordonnées (1/2 ; √3/2) ; celui associé à −π/3 a pour coordonnées (1/2 ; −√3/2)." },
    { h: "À retenir", items: ["π rad = 180°.", "cos² + sin² = 1."] }
  ], questions: [
    [1, "calcul", "Radians et degrés", "π rad = 180°.", "Combien de degrés vaut π/2 radian ?", ["90°", "180°", "45°", "60°"], "π rad = 180°, donc π/2 rad = 90°."],
    [1, "notion", "Cercle trigonométrique", "Rayon 1.", "Quelle est la longueur du diamètre du cercle trigonométrique ?", ["2", "π", "4π", "10"], "Son rayon vaut 1, donc son diamètre vaut 2 ; ses points ont pour coordonnées (cos x ; sin x)."],
    [1, "calcul", "Cosinus de 0", "Point de départ.", "Que vaut cos 0 ?", ["1", "0", "−1", "1/2"], "Le point associé à 0 a pour coordonnées (1 ; 0)."],
    [1, "notion", "Sens direct", "L'orientation.", "Dans quel sens tourne-t-on sur le cercle trigonométrique quand x augmente ?", ["dans le sens inverse des aiguilles d'une montre", "dans le sens des aiguilles d'une montre", "on ne tourne pas", "aléatoirement"], "C'est le sens direct (ou trigonométrique)."],
    [1, "calcul", "Tour complet", "En radians.", "Combien de radians vaut un tour complet ?", ["2π", "π", "360", "1"], "La circonférence du cercle de rayon 1 vaut 2π."],
    [2, "calcul", "Valeur remarquable π/3", "Triangle équilatéral.", "Que vaut cos(π/3) ?", ["1/2", "√3/2", "√2/2", "0"], "Le point associé à π/3 a pour coordonnées (1/2 ; √3/2) : cos(π/3) = 1/2."],
    [2, "calcul", "Valeur remarquable π/4", "Diagonale du carré.", "Que vaut sin(π/4) ?", ["√2/2", "1/2", "√3/2", "1"], "cos(π/4) = sin(π/4) = √2/2."],
    [2, "notion", "Relation fondamentale", "Pythagore.", "Quelle égalité est vraie pour tout réel x ?", ["cos²x + sin²x = 1", "cos x + sin x = 1", "cos x = sin x", "cos²x − sin²x = 0"], "Le point (cos x ; sin x) est sur le cercle de rayon 1."],
    [2, "calcul", "Longueur d'arc", "Rθ.", "Quelle est la longueur d'un arc de rayon 3 cm et d'angle 2 radians ?", ["6 cm", "1,5 cm", "6π cm", "3 cm"], "L = Rθ = 3 × 2 = 6 cm."],
    [2, "calcul", "Cosinus de π", "Demi-tour.", "Que vaut cos π ?", ["−1", "1", "0", "π"], "Le point associé à π a pour coordonnées (−1 ; 0)."],
    [2, "calcul", "Conversion en radians", "× π/180.", "Combien de radians vaut un angle de 45° ?", ["π/4", "π/6", "π/2", "4π"], "On multiplie par π/180 : 45 × π/180 = π/4."],
    [3, "calcul", "Angle associé", "Symétrie.", "Quelle est l'ordonnée du point du cercle associé à −π/6 ?", ["−1/2", "1/2", "√3/2", "−√3/2"], "Le sinus est impair : sin(−x) = −sin x."],
    [3, "calcul", "Même point", "Modulo 2π.", "Quel réel est associé au même point du cercle que 7π/3 ?", ["π/3", "7π", "2π/3", "−π/3"], "7π/3 = π/3 + 2π : ajouter un tour complet ramène au même point."],
    [3, "calcul", "Cosinus d'un angle obtus", "Symétrie par rapport à l'axe des ordonnées.", "Quelle est l'abscisse du point du cercle associé à 5π/6 ?", ["−√3/2", "√3/2", "−1/2", "1/2"], "Le point de 5π/6 est le symétrique de celui de π/6 par rapport à l'axe des ordonnées : cos(5π/6) = −√3/2."],
    [3, "calcul", "Utiliser la relation fondamentale", "Trouver sin x.", "x est dans [0 ; π] et cos x = 3/5. Que vaut sin x ?", ["4/5", "−4/5", "2/5", "16/25"], "sin²x = 1 − 9/25 = 16/25 ; sin x ≥ 0 sur [0 ; π]."]
  ] }
  ]);
