  // =====================================================================
  //  PLANS : chapitres au programme, classe par classe (un chapitre = une grande partie du programme).
  //  Ils servent au suivi (constante SUIVI : X chapitres prêts sur Y) et s'affichent « en préparation »
  //  tant que le chapitre n'est pas écrit. Les sources sont notées dans le champ programme de la matière.
  // =====================================================================
  (function () {
    const set = (id, champ, v) => { const m = PROGRAMME.matieres.find(x => x.id === id); m[champ] = v; };
    set("francais", "programme", "Cycle 2 (CP, CE1, CE2) : programme de français, arrêté du 10 octobre 2024, BO n° 41 du 31 octobre 2024. Cycle 3 (CM1, CM2) : programme de français, arrêté du 4 avril 2025, BO n° 16 du 17 avril 2025 (CM1 et CM2 à la rentrée 2025 et 2026). Les chapitres reprennent les grandes parties de ces programmes : lecture et compréhension, écriture, vocabulaire, grammaire, orthographe, conjugaison, culture littéraire.");
    set("maths", "programme", "Cycle 2 (CP, CE1, CE2) : programme de mathématiques, arrêté du 10 octobre 2024, BO n° 41 du 31 octobre 2024. Cycle 3 (CM1, CM2) : programme de mathématiques, arrêté du 4 avril 2025, BO n° 16 du 17 avril 2025. Les chapitres reprennent les domaines de ces programmes : nombres, calcul, résolution de problèmes, grandeurs et mesures, espace et géométrie, organisation et gestion de données, probabilités.");

    // ---------- Français ----------
    prevoir("francais", "cp", ["Les lettres et les sons", "Lire et comprendre", "Écrire des mots et des phrases", "Le vocabulaire", "La phrase, le nom et le verbe"]);
    prevoir("francais", "ce1", ["Lire et comprendre", "Écrire des textes", "Le vocabulaire", "La phrase et les classes de mots", "L'orthographe : accords et homophones", "Le verbe et le présent"]);
    prevoir("francais", "ce2", ["Lire et comprendre", "Écrire des textes", "Le vocabulaire", "La phrase et ses groupes", "L'orthographe : accords et homophones", "Le verbe : présent, futur, imparfait, passé composé"]);
    prevoir("francais", "cm1", ["Lire et comprendre", "Écrire des textes", "Le lexique", "La phrase : sujet, verbe, compléments", "L'orthographe grammaticale", "Le verbe : les temps de l'indicatif", "Culture littéraire et artistique"]);
    prevoir("francais", "cm2", ["Lire et comprendre", "Écrire des textes", "Le lexique", "La phrase simple et la phrase complexe", "L'orthographe grammaticale", "Le verbe : temps simples et temps composés", "Culture littéraire et artistique"]);

    // ---------- Mathématiques ----------
    prevoir("maths", "cp", ["Les nombres jusqu'à 100", "Additionner et soustraire", "Résoudre des problèmes", "Grandeurs et mesures", "Espace et géométrie"]);
    prevoir("maths", "ce1", ["Les nombres jusqu'à 1 000", "Calculer", "Résoudre des problèmes", "Grandeurs et mesures", "Espace et géométrie", "Organiser des données"]);
    prevoir("maths", "ce2", ["Les nombres jusqu'à 10 000", "Calculer : les quatre opérations", "Résoudre des problèmes", "Grandeurs et mesures", "Espace et géométrie", "Organiser des données"]);
    prevoir("maths", "cm1", ["Les grands nombres", "Fractions et nombres décimaux", "Calculer", "Problèmes et proportionnalité", "Grandeurs et mesures", "Espace et géométrie", "Données et probabilités"]);
    prevoir("maths", "cm2", ["Les grands nombres", "Fractions et nombres décimaux", "Calculer", "Problèmes et proportionnalité", "Grandeurs et mesures", "Espace et géométrie", "Données et probabilités"]);

    // ---------- Philosophie (Terminale) : les 17 notions du programme de 2019, dans l'ordre du programme ----------
    prevoir("philosophie", "tle", ["L'art", "Le bonheur", "La conscience", "Le devoir", "L'État", "L'inconscient", "La justice", "Le langage", "La liberté",
      "La nature", "La raison", "La religion", "La science", "La technique", "Le temps", "Le travail", "La vérité"]);
  })();
