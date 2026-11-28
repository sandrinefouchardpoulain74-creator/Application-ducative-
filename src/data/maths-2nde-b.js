  // ===== MATHÉMATIQUES — 2nde (suite) =====
  ajouterChapitres("maths", "2nde", [
  { theme: "Nombres et calculs, algèbre", titre: "Puissances, racines et inégalités", fiche: [
    { h: "L'essentiel", t: "On consolide les règles de calcul sur les puissances entières relatives et les racines carrées, et l'on apprend à manipuler des inégalités : additionner deux inégalités de même sens, multiplier une inégalité par un nombre (le sens change si le nombre est négatif), comparer deux nombres par leur différence ou par leur quotient." },
    { h: "Les notions clés", items: ["aⁿ × aᵐ = aⁿ⁺ᵐ ; aⁿ / aᵐ = aⁿ⁻ᵐ ; (aⁿ)ᵐ = aⁿᵐ ; a⁻ⁿ = 1/aⁿ ; a⁰ = 1 (a ≠ 0).", "Pour a, b ≥ 0 : √(ab) = √a × √b ; √(a/b) = √a / √b (b > 0) ; en général √(a + b) ≠ √a + √b.", "Si a < b, alors a + c < b + c ; si c > 0, ac < bc ; si c < 0, ac > bc.", "Comparer : a − b > 0 ⇔ a > b ; pour a, b > 0, a/b > 1 ⇔ a > b.", "Isoler une variable dans une formule : U = RI ⇒ I = U/R."] },
    { h: "Le vocabulaire", pairs: [["exposant", "nombre de facteurs dans une puissance"], ["inégalité", "comparaison avec <, >, ≤ ou ≥"], ["comparaison additive", "par différence"], ["comparaison multiplicative", "par quotient (ratio)"]] },
    { h: "Un exemple", t: "√50 = √(25 × 2) = 5√2. Si −2x < 6, on divise par −2 et on change le sens : x > −3." },
    { h: "À retenir", items: ["Multiplier par un négatif inverse le sens d'une inégalité.", "√(a + b) ≠ √a + √b."] }
  ], questions: [
    [1, "calcul", "Produit de puissances", "On ajoute les exposants.", "Que vaut 10³ × 10⁴ ?", ["10⁷", "10¹²", "100⁷", "10¹"], "aⁿ × aᵐ = aⁿ⁺ᵐ : 3 + 4 = 7."],
    [1, "calcul", "Exposant négatif", "Un inverse.", "Que vaut 2⁻³ ?", ["1/8", "−8", "−6", "8"], "2⁻³ = 1/2³ = 1/8 : un exposant négatif donne un inverse, pas un nombre négatif."],
    [1, "calcul", "Racine d'un produit", "√(ab) = √a√b.", "Que vaut √(4 × 9) ?", ["6", "13", "36", "√13"], "√4 × √9 = 2 × 3 = 6."],
    [1, "calcul", "Exposant nul", "Toute puissance d'exposant zéro (base non nulle) donne le même résultat, quel que soit le nombre.", "Que vaut 5⁰ ?", ["1", "0", "5", "−5"], "Pour tout a ≠ 0, a⁰ = 1."],
    [1, "notion", "Ajouter à une inégalité", "Le sens est conservé.", "Si a < b, que peut-on dire de a + 3 et b + 3 ?", ["a + 3 < b + 3", "a + 3 > b + 3", "a + 3 = b + 3", "on ne peut rien dire"], "Ajouter un même nombre conserve le sens de l'inégalité."],
    [2, "notion", "Multiplier par un négatif", "Le sens change.", "Si a < b, que peut-on dire de −2a et −2b ?", ["−2a > −2b", "−2a < −2b", "−2a = −2b", "on ne peut rien dire"], "Multiplier par un nombre négatif inverse le sens."],
    [2, "calcul", "Simplifier une racine", "Un carré parfait.", "Quelle est l'écriture simplifiée de √50 ?", ["5√2", "25√2", "2√5", "10√5"], "√50 = √(25 × 2) = √25 × √2 = 5√2."],
    [2, "calcul", "Puissance de puissance", "On multiplie.", "Que vaut (3²)³ ?", ["3⁶", "3⁵", "3⁸", "3⁹"], "(aⁿ)ᵐ = aⁿᵐ : 2 × 3 = 6. On multiplie les exposants, on ne les additionne pas (3⁵)."],
    [2, "notion", "Racine d'une somme", "Piège classique.", "√(9 + 16) est-il égal à √9 + √16 ?", ["non : √25 = 5 alors que √9 + √16 = 7", "oui, toujours", "oui, si les nombres sont positifs", "oui, car 9 et 16 sont des carrés"], "La racine ne se distribue pas sur une somme."],
    [2, "calcul", "Résoudre une inégalité", "Diviser par un négatif.", "Quelles sont les solutions de −3x ≥ 12 ?", ["x ≤ −4", "x ≥ −4", "x ≤ 4", "x ≥ 4"], "On divise par −3 < 0 : le sens change."],
    [2, "calcul", "Isoler une variable", "Formule physique.", "À partir de U = R × I, comment exprimer I ?", ["I = U / R", "I = U × R", "I = R / U", "I = U − R"], "On divise les deux membres par R (R ≠ 0)."],
    [3, "calcul", "Quotient de puissances", "Exposants soustraits.", "Que vaut (2⁵ × 2⁻²) / 2⁴ ?", ["2⁻¹", "2¹", "2⁷", "2⁻¹¹"], "5 − 2 − 4 = −1, donc 2⁻¹ = 1/2."],
    [3, "notion", "Comparaison par quotient", "Rapport à 1.", "Deux nombres positifs a et b vérifient a/b = 1,2. Que peut-on dire ?", ["a est 20 % plus grand que b", "a est plus petit que b", "a = b + 1,2", "a = 1,2 − b"], "Le rapport supérieur à 1 indique que a > b ; a = 1,2 × b."],
    [3, "notion", "Somme d'inégalités", "Même sens.", "Si a < b et c < d, que peut-on dire ?", ["a + c < b + d", "a − c < b − d", "ac < bd", "a/c < b/d"], "On peut additionner membre à membre deux inégalités de même sens, pas les soustraire ni les multiplier sans précaution."],
    [3, "calcul", "Rendre un dénominateur rationnel", "Multiplier par √2.", "Quelle écriture est égale à 1/√2 ?", ["√2 / 2", "2 / √2 seulement", "√2", "1/2"], "1/√2 = √2 / (√2 × √2) = √2 / 2."]
  ] },
  { theme: "Nombres et calculs, algèbre", titre: "Équations, inéquations et tableaux de signes", fiche: [
    { h: "L'essentiel", t: "On résout des équations et inéquations du premier degré, des équations produit nul et des équations quotient. Pour étudier le signe d'un produit ou d'un quotient de facteurs du premier degré, on construit un tableau de signes." },
    { h: "Les notions clés", items: ["ax + b = 0 (a ≠ 0) a pour solution x = −b/a.", "Produit nul : A × B = 0 ⇔ A = 0 ou B = 0.", "Quotient : A/B = 0 ⇔ A = 0 et B ≠ 0 ; une valeur qui annule B est « interdite ».", "Signe de ax + b : signe de −a avant la racine −b/a, signe de a après.", "Équation x² = a : deux solutions √a et −√a si a > 0, une seule (0) si a = 0, aucune si a < 0."] },
    { h: "Le vocabulaire", pairs: [["racine", "valeur qui annule une expression"], ["valeur interdite", "valeur qui annule un dénominateur"], ["tableau de signes", "tableau donnant le signe d'une expression selon x"], ["ensemble des solutions", "noté S"]] },
    { h: "Un exemple", t: "(x − 2)(x + 3) > 0 : les racines sont 2 et −3. Le produit est positif à l'extérieur des racines : S = ]−∞ ; −3[ ∪ ]2 ; +∞[." },
    { h: "À retenir", items: ["Produit nul : un des facteurs est nul.", "Tableau de signes : une ligne par facteur, puis la règle des signes."] }
  ], questions: [
    [1, "calcul", "Équation du premier degré", "Isoler x.", "Quelle est la solution de 3x − 6 = 0 ?", ["x = 2", "x = −2", "x = 6", "x = 3"], "On ajoute 6 : 3x = 6, puis on divise par 3 : x = 2."],
    [1, "notion", "Produit nul", "Un facteur nul.", "Que dit la propriété du produit nul ?", ["A × B = 0 équivaut à A = 0 ou B = 0", "A × B = 0 équivaut à A = B", "A + B = 0 équivaut à A = 0", "un produit n'est jamais nul"], "C'est la clé pour résoudre une équation factorisée."],
    [1, "calcul", "Résoudre un produit nul", "Deux solutions.", "Quelles sont les solutions de (x − 1)(x + 4) = 0 ?", ["x = 1 ou x = −4", "x = −1 ou x = 4", "x = 1 seulement", "x = 4"], "x − 1 = 0 donne 1 ; x + 4 = 0 donne −4."],
    [1, "calcul", "Inéquation simple", "Ajouter puis diviser.", "Quelles sont les solutions de 2x + 1 < 7 ?", ["x < 3", "x > 3", "x < 4", "x < 8"], "On retire 1 : 2x < 6, puis on divise par 2 > 0 (sens conservé) : x < 3."],
    [1, "calcul", "Équation x² = a", "Deux solutions opposées.", "Quelles sont les solutions de x² = 25 ?", ["5 et −5", "5 seulement", "12,5", "aucune"], "Si a > 0, x² = a a deux solutions : √a et −√a."],
    [2, "calcul", "Équation avec x des deux côtés", "Regrouper.", "Quelle est la solution de 5x − 3 = 2x + 9 ?", ["x = 4", "x = 2", "x = −4", "x = 12"], "3x = 12, donc x = 4."],
    [2, "notion", "Valeur interdite", "Dénominateur nul.", "Quelle est la valeur interdite de l'expression (x + 1)/(x − 3) ?", ["3", "−1", "0", "1"], "On ne peut pas diviser par 0 : x − 3 ≠ 0."],
    [2, "notion", "Signe d'une fonction affine", "Selon le signe de a.", "Quel est le signe de 2x − 4 pour x > 2 ?", ["positif", "négatif", "nul", "on ne peut pas savoir"], "a = 2 > 0 : l'expression est positive après sa racine x = 2."],
    [2, "calcul", "Équation quotient", "Numérateur nul.", "Quelle est la solution de (x − 5)/(x + 2) = 0 ?", ["x = 5", "x = −2", "x = 5 ou x = −2", "aucune"], "Le numérateur doit être nul et le dénominateur non nul."],
    [2, "calcul", "Équation x² = a impossible", "Un carré n'est jamais négatif.", "Combien de solutions a l'équation x² = −9 ?", ["aucune", "une", "deux", "une infinité"], "Un carré est toujours positif ou nul."],
    [2, "notion", "Ensemble des solutions", "Notation S.", "Comment écrit-on l'ensemble des solutions de x ≥ −1 ?", ["S = [−1 ; +∞[", "S = ]−1 ; +∞[", "S = {−1}", "S = ]−∞ ; −1]"], "−1 est inclus car l'inégalité est large."],
    [3, "calcul", "Inéquation produit", "Tableau de signes.", "Quelles sont les solutions de (x − 2)(x + 3) < 0 ?", ["]−3 ; 2[", "]−∞ ; −3[ ∪ ]2 ; +∞[", "[−3 ; 2]", "]2 ; +∞["], "Le produit est négatif entre les racines −3 et 2."],
    [3, "calcul", "Inéquation quotient", "Exclure la valeur interdite.", "Quelles sont les solutions de (x + 1)/(x − 4) ≥ 0 ?", ["]−∞ ; −1] ∪ ]4 ; +∞[", "[−1 ; 4]", "[−1 ; 4[", "]−∞ ; −1[ ∪ [4 ; +∞["], "Le quotient est positif hors de l'intervalle entre les racines ; 4 est interdit, −1 est inclus."],
    [3, "calcul", "Factoriser pour résoudre", "Facteur commun.", "Quelles sont les solutions de x² − 3x = 0 ?", ["0 et 3", "3 seulement", "−3 et 0", "√3"], "x(x − 3) = 0, donc x = 0 ou x = 3."],
    [3, "calcul", "Identité remarquable", "a² − b².", "Quelles sont les solutions de x² − 16 = 0 en factorisant ?", ["(x − 4)(x + 4) = 0, donc 4 et −4", "x = 16", "(x − 4)² = 0, donc 4", "aucune"], "x² − 16 = (x − 4)(x + 4), puis produit nul."]
  ] }
  ]);
