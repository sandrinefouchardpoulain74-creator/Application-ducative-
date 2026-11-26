  // ===== MATHÉMATIQUES — spécialité de 1re (programme de 2026, BO n° 14 du 2 avril 2026) =====
  ajouterChapitres("maths", "1re", [
  { theme: "Spécialité", titre: "Spé : suites numériques", fiche: [
    { h: "L'essentiel", t: "Une suite associe à chaque entier n un nombre uₙ. On la définit de façon explicite (uₙ = f(n)) ou par récurrence (uₙ₊₁ = f(uₙ) avec un premier terme). Les suites arithmétiques (on ajoute r) modélisent des évolutions à accroissements constants ; les suites géométriques (on multiplie par q) des évolutions à taux constant. On étudie leur sens de variation et, sur des exemples, leur comportement à l'infini (limite)." },
    { h: "Les notions clés", items: ["Arithmétique : uₙ = u₀ + nr ; géométrique : uₙ = u₀ × qⁿ.", "1 + 2 + … + n = n(n + 1)/2.", "1 + q + … + qⁿ = (1 − qⁿ⁺¹)/(1 − q) pour q ≠ 1.", "Croissante si uₙ₊₁ − uₙ ≥ 0 pour tout n ; pour une suite à termes positifs, on peut comparer uₙ₊₁/uₙ à 1.", "Limite (intuitive) : qⁿ tend vers +∞ si q > 1, vers 0 si 0 ≤ q < 1."] },
    { h: "Le vocabulaire", pairs: [["terme général", "expression de uₙ en fonction de n"], ["raison", "nombre ajouté (arithmétique) ou multiplicateur (géométrique)"], ["récurrence", "définition d'un terme à partir du précédent"], ["limite", "valeur dont les termes se rapprochent quand n devient grand"]] },
    { h: "Un exemple", t: "Somme des 100 premiers entiers : 1 + 2 + … + 100 = 100 × 101 / 2 = 5 050 (calcul attribué au jeune Gauss)." },
    { h: "À retenir", items: ["Arithmétique : + r ; géométrique : × q.", "Formules des sommes : n(n+1)/2 et (1 − qⁿ⁺¹)/(1 − q)."] }
  ], questions: [
    [1, "calcul", "Terme général arithmétique", "u₀ + nr.", "u est arithmétique de premier terme u₀ = 3 et de raison 5. Que vaut u₁₀ ?", ["53", "50", "35", "15"], "u₁₀ = 3 + 10 × 5 = 53."],
    [1, "calcul", "Terme général géométrique", "u₀ × qⁿ.", "On triple à chaque étape en partant de 2 (étape 0). Quelle valeur obtient-on à l'étape 4 ?", ["162", "24", "14", "81"], "v₄ = 2 × 3⁴ = 2 × 81 = 162."],
    [1, "notion", "Définition par récurrence", "Le terme suivant dépend du précédent.", "Quelle écriture définit une suite par récurrence ?", ["u₀ = 1 et uₙ₊₁ = 2uₙ + 1", "uₙ = 3n + 2", "uₙ = n²", "uₙ = 1/n"], "On a besoin d'un premier terme et d'une relation entre deux termes consécutifs."],
    [1, "calcul", "Somme des entiers", "n(n + 1)/2.", "Que vaut 1 + 2 + … + 100 ?", ["5 050", "10 100", "5 000", "100"], "100 × 101 / 2 = 5 050."],
    [1, "notion", "Sens de variation", "Signe d'une différence.", "Comment montrer qu'une suite est croissante ?", ["en montrant que uₙ₊₁ − uₙ ≥ 0 pour tout n", "en calculant seulement u₀", "en montrant que uₙ est positif", "en traçant un seul point"], "Pour une suite à termes strictement positifs, on peut aussi comparer uₙ₊₁/uₙ à 1."],
    [2, "calcul", "Somme géométrique", "(1 − qⁿ⁺¹)/(1 − q).", "Que vaut 1 + 2 + 4 + … + 2¹⁰ ?", ["2 047", "2 048", "1 024", "1 023"], "(1 − 2¹¹)/(1 − 2) = 2¹¹ − 1 = 2 047."],
    [2, "calcul", "Trouver la raison", "Deux termes connus.", "Une suite géométrique positive vérifie u₂ = 12 et u₄ = 48. Quelle est sa raison ?", ["2", "4", "36", "3"], "u₄ = u₂ × q², donc q² = 4 et q = 2 (suite positive)."],
    [2, "notion", "Limite de qⁿ", "Selon la valeur de q.", "Vers quoi tend 0,8ⁿ quand n devient très grand ?", ["0", "+∞", "0,8", "1"], "Pour 0 ≤ q < 1, qⁿ se rapproche de 0."],
    [2, "notion", "Suite géométrique et évolution", "Un taux constant.", "Une population diminue de 3 % par an. Quel modèle convient ?", ["une suite géométrique de raison 0,97", "une suite arithmétique de raison −3", "une suite géométrique de raison 1,03", "une suite constante"], "Diminuer de 3 %, c'est multiplier par 1 − 0,03 = 0,97."],
    [2, "calcul", "Somme arithmétique", "Nombre de termes × moyenne des extrêmes.", "Que vaut la somme 5 + 8 + 11 + … + 32 (termes d'une suite arithmétique) ?", ["185", "37", "370", "160"], "Il y a 10 termes ((32 − 5)/3 + 1) ; somme = 10 × (5 + 32)/2 = 185."],
    [2, "notion", "Emprunt", "Des annuités.", "Quel type de suite intervient dans le calcul d'un capital placé à intérêts composés ?", ["une progression où l'on multiplie chaque année par le même nombre", "une progression où l'on ajoute toujours le même montant", "une suite constante", "aucune suite"], "Le capital est multiplié chaque année par 1 + taux."],
    [3, "calcul", "Suite récurrente", "Calculer pas à pas.", "u₀ = 1 et uₙ₊₁ = 2uₙ − 1. Que vaut u₃ ?", ["1", "3", "5", "7"], "u₁ = 1, u₂ = 1, u₃ = 1 : la suite est constante car 1 est un point fixe."],
    [3, "notion", "Absence de limite", "Des termes qui oscillent.", "La suite uₙ = (−1)ⁿ a-t-elle une limite ?", ["non, elle oscille entre −1 et 1", "oui, 0", "oui, 1", "oui, +∞"], "Ses termes ne se rapprochent d'aucune valeur unique."],
    [3, "calcul", "Seuil avec une suite géométrique", "Algorithme ou logarithme plus tard.", "uₙ = 100 × 1,1ⁿ. Quel est le plus petit n tel que uₙ > 200 ?", ["8", "7", "10", "20"], "1,1⁷ ≈ 1,95 et 1,1⁸ ≈ 2,14 : n = 8."],
    [3, "notion", "Variation d'une suite géométrique", "Signe de u₀ et valeur de q.", "u₀ = −2 et chaque terme vaut 1,5 fois le précédent. Comment évolue la suite ?", ["décroissante", "croissante", "constante", "alternée"], "Les termes négatifs sont multipliés par 1,5 : ils deviennent de plus en plus négatifs."]
  ] },
  { theme: "Spécialité", titre: "Spé : second degré", fiche: [
    { h: "L'essentiel", t: "Une fonction polynôme du second degré s'écrit f(x) = ax² + bx + c (a ≠ 0). On l'étudie sous trois formes : développée, canonique a(x − α)² + β (sommet (α ; β)) et factorisée a(x − x₁)(x − x₂). Le discriminant Δ = b² − 4ac permet de résoudre ax² + bx + c = 0 : deux racines si Δ > 0, une racine double si Δ = 0, aucune racine réelle si Δ < 0." },
    { h: "Les notions clés", items: ["Δ = b² − 4ac ; si Δ > 0 : x = (−b ± √Δ)/(2a) ; si Δ = 0 : x = −b/(2a).", "Forme canonique : α = −b/(2a), β = f(α).", "Somme des racines : −b/a ; produit : c/a.", "Signe : celui de a à l'extérieur des racines, l'opposé entre elles.", "Si Δ < 0, f(x) garde le signe de a sur ℝ."] },
    { h: "Le vocabulaire", pairs: [["discriminant", "Δ = b² − 4ac"], ["racine", "solution de f(x) = 0"], ["forme canonique", "a(x − α)² + β"], ["racine évidente", "racine que l'on devine (souvent 1 ou −1)"]] },
    { h: "Un exemple", t: "x² − 5x + 6 = 0 : Δ = 25 − 24 = 1 ; x = (5 ± 1)/2, soit 2 et 3 ; donc x² − 5x + 6 = (x − 2)(x − 3)." },
    { h: "À retenir", items: ["Δ > 0 : 2 racines ; Δ = 0 : 1 ; Δ < 0 : 0.", "Signe de a hors des racines."] }
  ], questions: [
    [1, "calcul", "Discriminant", "b² − 4ac.", "Quel est le discriminant de 2x² + 3x − 2 ?", ["25", "−7", "17", "1"], "Δ = 9 − 4 × 2 × (−2) = 9 + 16 = 25."],
    [1, "notion", "Nombre de racines", "Le signe de Δ.", "Si Δ < 0, combien de racines réelles a l'équation ax² + bx + c = 0 ?", ["aucune", "une", "deux", "une infinité"], "La parabole ne coupe pas l'axe des abscisses."],
    [1, "calcul", "Racines par factorisation", "Produit nul.", "Quelles sont les racines de (x − 4)(x + 1) ?", ["4 et −1", "−4 et 1", "4 et 1", "−4 et −1"], "Chaque facteur s'annule : x = 4 ou x = −1."],
    [1, "notion", "Sommet", "Forme canonique.", "Quel est le sommet de la parabole de f(x) = 2(x − 3)² + 5 ?", ["(3 ; 5)", "(−3 ; 5)", "(3 ; −5)", "(2 ; 5)"], "Forme a(x − α)² + β : sommet (α ; β)."],
    [1, "notion", "Racine double", "Δ = 0.", "Que se passe-t-il si Δ = 0 ?", ["l'équation a une seule racine, dite double", "elle n'a pas de racine", "elle en a trois", "a est nul"], "La parabole est tangente à l'axe des abscisses en son sommet."],
    [2, "calcul", "Résoudre avec Δ", "Formules.", "Quelles sont les solutions de x² − 5x + 6 = 0 ?", ["2 et 3", "−2 et −3", "1 et 6", "5 et 6"], "Δ = 1, x = (5 ± 1)/2."],
    [2, "calcul", "Abscisse du sommet", "−b/(2a).", "Quelle est l'abscisse du sommet de f(x) = x² − 6x + 1 ?", ["3", "−3", "6", "1"], "α = −(−6)/(2 × 1) = 3."],
    [2, "calcul", "Somme et produit des racines", "−b/a et c/a.", "Les racines de x² − 7x + 10 ont pour somme et produit…", ["7 et 10", "−7 et 10", "10 et 7", "7 et −10"], "Somme = −b/a = 7, produit = c/a = 10 (racines 2 et 5)."],
    [2, "calcul", "Racine évidente", "Essayer 1.", "1 est racine de 3x² − 5x + 2. Quelle est l'autre racine ?", ["2/3", "3/2", "−2/3", "5/3"], "Produit des racines = c/a = 2/3, donc l'autre racine vaut 2/3."],
    [2, "calcul", "Signe d'un trinôme", "Signe de a hors des racines.", "Sur quel ensemble x² − 4 est-il négatif ?", ["[−2 ; 2]", "]−∞ ; −2] ∪ [2 ; +∞[", "ℝ", "aucun"], "a = 1 > 0 : négatif entre les racines −2 et 2."],
    [2, "notion", "Trinôme sans racine", "Toujours du même signe.", "Quel est le signe de x² + x + 1 sur ℝ ?", ["toujours strictement positif", "toujours négatif", "nul en 0", "change de signe"], "Δ = 1 − 4 = −3 < 0 et a = 1 > 0."],
    [3, "calcul", "Forme canonique", "Compléter le carré.", "Quelle est la forme canonique de x² + 4x + 7 ?", ["(x + 2)² + 3", "(x − 2)² + 3", "(x + 4)² + 7", "(x + 2)² − 3"], "x² + 4x + 7 = (x + 2)² − 4 + 7."],
    [3, "calcul", "Inéquation du second degré", "Tableau de signes.", "Quelles sont les solutions de −x² + 3x + 4 > 0 ?", ["]−1 ; 4[", "]−∞ ; −1[ ∪ ]4 ; +∞[", "[−1 ; 4]", "]−4 ; 1["], "Racines −1 et 4, a = −1 < 0 : positif entre les racines."],
    [3, "calcul", "Trinôme imposé", "Racines et un point.", "Quel trinôme s'annule en 1 et 3 et vaut 6 en 0 ?", ["2(x − 1)(x − 3)", "(x − 1)(x − 3)", "6(x − 1)(x − 3)", "−2(x − 1)(x − 3)"], "a(0 − 1)(0 − 3) = 3a = 6, donc a = 2."],
    [3, "calcul", "Paramètre et racine double", "Δ = 0.", "Pour quelle valeur de m l'équation x² + mx + 9 = 0 a-t-elle une racine double positive ?", ["m = −6", "m = 6", "m = 9", "m = 3"], "Δ = m² − 36 = 0 donne m = ±6 ; la racine −m/2 est positive si m = −6."]
  ] }
  ]);
