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

    // ---------- Lot 2 : sources ----------
    set("sciences", "programme", "Programmes de sciences et technologie des cycles 2 et 3, arrêté du 5 juin 2026, BO n° 24 du 11 juin 2026 (CP et CM1 à la rentrée 2026 ; CE1, CE2, CM2 et 6e à la rentrée 2027). Il remplace la partie « Questionner le monde du vivant, de la matière et des objets » du cycle 2 et l'ancien programme de sciences et technologie du cycle 3. Domaines : la matière, les mesures, l'électricité (cycle 2) ou la matière, les mouvements et les signaux (cycle 3) ; les êtres vivants dans leur environnement ; le corps humain et la santé ; les objets techniques au cœur de la société.");
    set("histoire", "programme", "Cycles 2 et 3 : programmes d'histoire-géographie, BO n° 22 du 28 mai 2026 (CP et CM1 à la rentrée 2026 ; CE1, CE2, CM2 et 6e à la rentrée 2027 ; en 2026-2027, les classes de CE1, CE2, CM2 et 6e suivent encore les anciens programmes, dont les exercices restent disponibles). 5e, 4e, 3e : programme du cycle 4 de 2015 modifié en 2020. Lycée : programmes de 2019 (BO spécial n° 1 du 22 janvier 2019).");
    set("geographie", "programme", "Cycles 2 et 3 : programmes d'histoire-géographie, BO n° 22 du 28 mai 2026 (CP et CM1 à la rentrée 2026 ; CE1, CE2, CM2 et 6e à la rentrée 2027). 5e, 4e, 3e : programme du cycle 4 de 2015 modifié en 2020. Lycée : programmes de 2019 (BO spécial n° 1 du 22 janvier 2019).");
    set("emc", "programme", "Programme d'enseignement moral et civique du CP à la terminale, arrêté du 29 mai 2024, BO n° 24 du 13 juin 2024 (mise en œuvre progressive, tous les niveaux à la rentrée 2026). Chaque classe a un thème annuel : CP « Se reconnaître comme individu et élève », CE1 « Respecter les autres », CE2 « Apprendre ensemble et vivre ensemble », CM1 « Faire société », CM2 « Vivre en République », 6e « Apprendre à vivre dans une société démocratique ».");

    // ---------- Sciences et technologie (cycles 2 et 3, 2026) ----------
    prevoir("sciences", "cp", ["Masse, volumes et température", "Les états de l'eau", "Le vivant et son environnement", "Alimentation, croissance et mouvement", "Santé et hygiène de vie", "Les objets techniques"]);
    prevoir("sciences", "ce1", ["Masse, volumes et états de la matière", "L'électricité", "Nutrition des êtres vivants", "Sens et perception chez les animaux", "Le corps humain et la santé", "Les objets techniques"]);
    prevoir("sciences", "ce2", ["Masse, volumes et mesure du temps", "États physiques de la matière", "Unité, diversité et développement du vivant", "Locomotion chez les animaux", "Le corps humain et la santé", "Les objets techniques"]);
    prevoir("sciences", "cm1", ["États et constitution de la matière", "Mouvements et signaux", "Unité et diversité du vivant", "Reproduction, croissance et écosystèmes", "La Terre, une planète active", "Le cerveau, la puberté et la reproduction", "Les objets techniques et la programmation"]);
    prevoir("sciences", "cm2", ["États et constitution de la matière", "Mouvements et signaux", "Le vivant et les écosystèmes", "La Terre, une planète active", "Alimentation humaine, puberté et reproduction", "Concevoir et programmer un objet technique"]);
    prevoir("sciences", "6e", ["États et constitution de la matière", "Mouvements et signaux", "Unité et diversité du vivant", "Reproduction, croissance et écosystèmes", "Alimentation humaine, puberté et reproduction", "Les objets techniques"]);

    // ---------- Histoire (cycles 2 et 3, 2026) ----------
    prevoir("histoire", "cp", ["Les manifestations naturelles du temps", "Les représentations humaines du temps", "Situer des évènements dans le temps"]);
    prevoir("histoire", "ce1", ["Du passé proche au passé lointain", "Les grandes périodes de l'histoire", "Les traces du passé"]);
    prevoir("histoire", "ce2", ["Paléolithique et Néolithique", "Vivre à Rome et en Gaule romaine", "La construction du royaume de France"]);
    prevoir("histoire", "cm1", ["La vie quotidienne au Moyen Âge", "La monarchie en France (XVIe-XVIIe siècles)", "Explorations et conquêtes européennes", "1789, une année révolutionnaire"]);
    prevoir("histoire", "cm2", ["De la République à l'Empire (1792-1815)", "Vers une France républicaine (1848-1914)", "L'âge industriel en France", "La France dans la Première Guerre mondiale", "La France pendant la Seconde Guerre mondiale", "La France depuis 1945"]);
    prevoir("histoire", "6e", ["Du Paléolithique au Néolithique", "Proche-Orient et Égypte pharaonique", "Le monde grec", "Les mondes celtes"]);

    // ---------- Géographie (cycles 2 et 3, 2026) ----------
    prevoir("geographie", "cp", ["Autour de l'école", "Des représentations du monde"]);
    prevoir("geographie", "ce1", ["La Terre est peuplée", "Les lieux où vivent les êtres humains"]);
    prevoir("geographie", "ce2", ["La population en France", "Se loger en France", "Travailler en France"]);
    prevoir("geographie", "cm1", ["Se nourrir", "Les inégalités dans le monde", "Se déplacer", "Communiquer dans le monde avec Internet"]);
    prevoir("geographie", "cm2", ["L'organisation du territoire français", "Les usages de l'eau douce en France", "L'Union européenne"]);
    prevoir("geographie", "6e", ["Se repérer à la surface de la Terre", "Le peuplement de la Terre", "Habiter une métropole", "Habiter un espace aux contraintes naturelles", "Habiter un espace exposé aux risques"]);

    // ---------- EMC (programme 2024) ----------
    prevoir("emc", "cp", ["Connaissance et maîtrise de soi", "Les règles collectives et l'autonomie", "Règles d'hygiène et intimité", "Être élève à l'école de la République"]);
    prevoir("emc", "ce1", ["Altérité et sociabilité", "Règles collectives et prise d'initiative", "Principes et symboles de la République"]);
    prevoir("emc", "ce2", ["L'engagement pour le bien commun", "La République et son fonctionnement"]);
    prevoir("emc", "cm1", ["Civisme et citoyenneté", "L'égalité dans la dignité", "Comment faire société"]);
    prevoir("emc", "cm2", ["Citoyenneté et nationalité", "Libertés et droits fondamentaux", "Respecter les droits de tous", "À l'école laïque"]);
    prevoir("emc", "6e", ["Représenter les autres et servir l'intérêt général", "La laïcité à l'École", "Le droit à la vie privée"]);

    // ---------- Lot 3 : anglais ----------
    set("anglais", "programme", "École (CP au CM2) : programmes de langues vivantes étrangères et régionales du cycle 2 et du cours moyen, arrêté du 26 février 2026, BO n° 12 du 19 mars 2026 (CP et CM1 à la rentrée 2026 ; CE1, CE2 et CM2 à la rentrée 2027). Ces programmes sont organisés par activités langagières (pré-A1 au CP, A1 en fin de CM2) ; les chapitres de l'école regroupent ces attendus par situations de communication. Collège et lycée : programmes d'anglais du BO n° 22 du 29 mai 2025 (6e et 2de à la rentrée 2025, 5e et cycle terminal en 2026, 4e en 2027, 3e en 2028) ; un chapitre par axe culturel, avec les outils linguistiques de l'année (A1/A1+ en 6e, A1+/A2 en 5e, A1+/A2+ en 4e, A2/B1 en 3e, jusqu'à B1+/B2 en terminale pour la LVA).");
    prevoir("anglais", "cp", ["Saluer et se présenter", "Les couleurs et les nombres", "La famille et les animaux", "Le corps et les émotions", "Fêtes et traditions"]);
    prevoir("anglais", "ce1", ["Parler de soi et de sa famille", "La classe et la maison", "Les aliments et les goûts", "Les vêtements et la météo", "Fêtes et traditions anglophones"]);
    prevoir("anglais", "ce2", ["Décrire une personne", "Le temps : jours, mois, heure", "Les animaux et la nature", "Les loisirs et les capacités", "Lire et écrire des mots familiers"]);
    prevoir("anglais", "cm1", ["Se présenter et présenter les autres", "La journée et les habitudes", "Se repérer en ville", "Les goûts et les activités", "Raconter une histoire simple", "Repères culturels du monde anglophone"]);
    prevoir("anglais", "cm2", ["Décrire son environnement", "Raconter au passé", "Exprimer ses émotions et ses souhaits", "Comprendre un texte court", "Écrire pour décrire et informer", "Le monde anglophone"]);
    prevoir("anglais", "6e", ["Personnes et personnages", "Le quotidien : vivre, jouer, apprendre", "Pays et paysages", "Imaginaire, contes et légendes", "Arts et expression des sentiments"]);
    prevoir("anglais", "5e", ["Portrait, autoportrait", "Le quotidien : lieux, rythmes, saisons", "Le réel et l'imaginaire", "École et loisirs", "Des langues, des lieux, des histoires", "Le Royaume-Uni"]);
    prevoir("anglais", "4e", ["Sport et société", "Voyages et explorations", "Villes, villages, quartiers", "Inventer, innover, créer", "Langages et messages artistiques", "L'Irlande"]);
    prevoir("anglais", "3e", ["À la rencontre de l'autre", "Travailler hier, aujourd'hui, demain", "Voyages et migrations", "Langages et médias", "Formes de l'engagement", "Les États-Unis"]);
    prevoir("anglais", "2nde", ["Représentation de soi et rapport à autrui", "Vivre entre générations", "Le passé dans le présent", "Défis et transitions", "Créer et recréer", "Les pays du Commonwealth"]);
    prevoir("anglais", "1re", ["Identités et échanges", "Diversité et inclusion", "Art et pouvoir", "Innovations scientifiques et responsabilité", "L'être humain et la nature", "Les aires anglophones américaines"]);
    prevoir("anglais", "tle", ["Espace privé et espace public", "Territoire et mémoire", "Fictions et réalités", "Enjeux et formes de la communication", "Citoyenneté et mondes virtuels", "Le Royaume-Uni et ses nations"]);

    // ---------- Philosophie (Terminale) : les 17 notions du programme de 2019, dans l'ordre du programme ----------
    prevoir("philosophie", "tle", ["L'art", "Le bonheur", "La conscience", "Le devoir", "L'État", "L'inconscient", "La justice", "Le langage", "La liberté",
      "La nature", "La raison", "La religion", "La science", "La technique", "Le temps", "Le travail", "La vérité"]);
  })();
