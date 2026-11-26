  // =====================================================================
  //  PROGRAMME : la structure de données unique de l'application.
  //  - PROGRAMME.niveaux  : les 12 classes, dans l'ordre (id, nom, cycle, clé de l'ancien moteur)
  //  - PROGRAMME.matieres : une entrée par matière ou langue
  //      { id, nom, emoji, couleur, section: "matieres" | "langues", niveaux: [ids],
  //        resume, programme (références officielles), notes: { niveau: "remarque" },
  //        chapitres: { niveau: [ CHAPITRE, … ] } }
  //  - CHAPITRE = { theme, titre, fiche: [SECTION…], questions: [QUESTION…] }
  //      fiche et questions sont facultatives : sans elles, le chapitre s'affiche « en préparation ».
  //  - SECTION de fiche = { h: "titre", t: "texte" } ou { h, items: [..] } ou { h, pairs: [[a, b], ..] }
  //  - QUESTION = [difficulté 1|2|3, type, notion, rappel, question, [bonne, piège1, piège2, piège3], explication]
  //      (la bonne réponse est toujours écrite en premier ; l'ordre est mélangé à l'affichage)
  //  Pour ajouter du contenu : ajouterChapitres("histoire", "3e", [ … ]) dans un fichier src/data/<matiere>.js
  // =====================================================================
  const PROGRAMME = {
    niveaux: [
      { id: "cp", nom: "CP", cycle: "Cycle 2", ancien: "cp" },
      { id: "ce1", nom: "CE1", cycle: "Cycle 2", ancien: "ce1" },
      { id: "ce2", nom: "CE2", cycle: "Cycle 2", ancien: "ce2" },
      { id: "cm1", nom: "CM1", cycle: "Cycle 3", ancien: "cm1" },
      { id: "cm2", nom: "CM2", cycle: "Cycle 3", ancien: "cm2" },
      { id: "6e", nom: "6e", cycle: "Cycle 3", ancien: "c6" },
      { id: "5e", nom: "5e", cycle: "Cycle 4", ancien: "c5" },
      { id: "4e", nom: "4e", cycle: "Cycle 4", ancien: "c4" },
      { id: "3e", nom: "3e", cycle: "Cycle 4", ancien: "c3" },
      { id: "2nde", nom: "2nde", cycle: "Lycée", ancien: "l2" },
      { id: "1re", nom: "1re", cycle: "Lycée", ancien: "l1" },
      { id: "tle", nom: "Terminale", cycle: "Lycée", ancien: "lt" }
    ],
    matieres: []
  };
  const NIV_IDS = PROGRAMME.niveaux.map(n => n.id);
  const de = (a, b) => NIV_IDS.slice(NIV_IDS.indexOf(a), NIV_IDS.indexOf(b) + 1);
  const matiere = m => PROGRAMME.matieres.push(Object.assign({ section: "matieres", notes: {}, chapitres: {}, plan: {}, programme: "" }, m));
  const langue = m => matiere(Object.assign({ section: "langues" }, m));
  // Les passages en écriture de droite à gauche (arabe, hébreu) insérés dans une phrase française sont isolés
  // (caractères Unicode FSI … PDI) pour que la ponctuation et l'ordre des mots s'affichent correctement.
  const RTL_RUN = /[֐-ࣿיִ-﷿ﹰ-﻿](?:[֐-ࣿיִ-﷿ﹰ-﻿٠-٩ ]*[֐-ࣿיִ-﷿ﹰ-﻿٠-٩])?/g;
  const isolerRtl = v => typeof v === "string" ? (v.indexOf("⁨") >= 0 ? v : v.replace(RTL_RUN, s => "⁨" + s + "⁩"))
    : Array.isArray(v) ? v.map(isolerRtl)
    : v && typeof v === "object" ? Object.keys(v).reduce((o, k) => (o[k] = isolerRtl(v[k]), o), {}) : v;
  function ajouterChapitres(id, niveau, liste) {
    const m = PROGRAMME.matieres.find(x => x.id === id);
    if (!m) throw new Error("Matière inconnue : " + id);
    liste = isolerRtl(liste);
    m.chapitres[niveau] = (m.chapitres[niveau] || []).concat(liste);
  }
  // ---------- Chargement des matières à la demande (lot 9) ----------
  // index.html ne contient qu'un sommaire des chapitres (titre, thème, nombre de questions : « lazy ») ;
  // le contenu (fiches et questions) est dans data/<matière>.js, chargé à l'ouverture de la matière, hors ligne.
  const DONNEES = { aCharger: new Set(), etat: {}, attente: {} };
  function DONNEES_A_CHARGER(ids) { ids.forEach(id => DONNEES.aCharger.add(id)); }
  const matiereChargee = id => !DONNEES.aCharger.has(id) || DONNEES.etat[id] === true;
  window.DONNEES_CHARGEES = (id, remplir) => {
    const m = PROGRAMME.matieres.find(x => x.id === id), neuf = {};
    remplir((id2, niv, liste) => { (neuf[niv] = neuf[niv] || []).push(...isolerRtl(liste)); });
    Object.keys(neuf).forEach(niv => {
      const l = m.chapitres[niv] || [];
      m.chapitres[niv] = l.map(c => c.lazy ? (neuf[niv].find(x => x.titre === c.titre) || c) : c);
      neuf[niv].forEach(x => { if (!m.chapitres[niv].includes(x)) m.chapitres[niv].push(x); });
    });
    DONNEES.etat[id] = true;
    (DONNEES.attente[id] || []).forEach(f => f.ok()); delete DONNEES.attente[id];
  };
  function chargerMatiere(id) {
    if (matiereChargee(id)) return Promise.resolve();
    return new Promise((ok, ko) => {
      const first = !DONNEES.attente[id];
      (DONNEES.attente[id] = DONNEES.attente[id] || []).push({ ok: ok, ko: ko });
      if (!first) return;
      const s = document.createElement("script");
      s.src = "data/" + id + ".js"; s.async = true;
      s.onerror = () => { (DONNEES.attente[id] || []).forEach(f => f.ko(new Error("data/" + id + ".js introuvable"))); delete DONNEES.attente[id]; s.remove(); };
      document.head.appendChild(s);
    });
  }
  const chargerTout = () => Promise.all([...DONNEES.aCharger].map(chargerMatiere));
  // Chapitres au programme d'une classe (titres, dans l'ordre du programme) : ceux qui ne sont pas encore écrits
  // s'affichent « en préparation » et comptent dans le suivi (X chapitres prêts sur Y).
  // prevoir("francais", "cp", ["Titre 1", "Titre 2", …]) ; un chapitre écrit plus tard avec le même titre prend sa place.
  function prevoir(id, niveau, titres, theme) {
    const m = PROGRAMME.matieres.find(x => x.id === id);
    if (!m) throw new Error("Matière inconnue : " + id);
    m.plan[niveau] = titres.map(t => typeof t === "string" ? { titre: t, theme: theme } : t);
  }

  // ---------- Matières ----------
  matiere({ id: "francais", nom: "Français", emoji: "📖", couleur: "#ffd9cc", niveaux: de("cp", "1re"), resume: "Lecture, écriture, grammaire, orthographe, littérature",
    programme: "Cycles 2 et 3 : programmes 2024-2025. Lycée : épreuve anticipée en 1re." });
  matiere({ id: "maths", nom: "Mathématiques", emoji: "🔢", couleur: "#cfe8ff", niveaux: de("cp", "tle"), resume: "Nombres, calcul, géométrie, grandeurs, données" });
  matiere({ id: "histoire", nom: "Histoire", emoji: "🏛️", couleur: "#f8d9a8", niveaux: de("cp", "tle"), resume: "Se repérer dans le temps, de la Préhistoire au monde d'aujourd'hui",
    programme: "" });
  matiere({ id: "geographie", nom: "Géographie", emoji: "🗺️", couleur: "#c6f1ee", niveaux: de("cp", "tle"), resume: "Se repérer dans l'espace, habiter, territoires et mondialisation" });
  matiere({ id: "emc", nom: "EMC", emoji: "🤝", couleur: "#ffe9a8", niveaux: de("cp", "tle"), resume: "Enseignement moral et civique : valeurs, droits, citoyenneté" });
  matiere({ id: "sciences", nom: "Sciences et technologie", emoji: "🔬", couleur: "#d4f0c0", niveaux: de("cp", "6e"), resume: "Matière, vivant, corps humain, objets techniques" });
  matiere({ id: "svt", nom: "SVT", emoji: "🌱", couleur: "#c9f0d2", niveaux: de("5e", "tle"), resume: "Sciences de la vie et de la Terre" });
  matiere({ id: "pc", nom: "Physique-chimie", emoji: "⚗️", couleur: "#e3d4ff", niveaux: de("5e", "tle"), resume: "Matière, mouvement, énergie, signaux" });
  matiere({ id: "techno", nom: "Technologie", emoji: "⚙️", couleur: "#dfe3ea", niveaux: de("5e", "3e"), resume: "Objets techniques, matériaux, programmation" });
  matiere({ id: "ens-sci", nom: "Enseignement scientifique", emoji: "🧪", couleur: "#cfe8ff", niveaux: ["1re", "tle"], resume: "Tronc commun du lycée : climat, énergie, vivant, son" });
  matiere({ id: "snt", nom: "SNT", emoji: "💻", couleur: "#d6e4ff", niveaux: ["2nde"], resume: "Sciences numériques et technologie : Internet, Web, données…" });
  matiere({ id: "nsi", nom: "NSI", emoji: "🖥️", couleur: "#d6e4ff", niveaux: ["1re", "tle"], resume: "Numérique et sciences informatiques (spécialité)" });
  matiere({ id: "si", nom: "Sciences de l'ingénieur", emoji: "🛠️", couleur: "#dfe3ea", niveaux: ["1re", "tle"], resume: "Spécialité : systèmes, modélisation, innovation" });
  matiere({ id: "ses", nom: "SES", emoji: "📊", couleur: "#ffcfe0", niveaux: de("2nde", "tle"), resume: "Sciences économiques et sociales" });
  matiere({ id: "philosophie", nom: "Philosophie", emoji: "🦉", couleur: "#e3d4ff", niveaux: ["tle"], resume: "Les notions du programme de Terminale",
    programme: "Programme de philosophie de Terminale, arrêté du 17 juillet 2019 (BO spécial n° 8 du 25 juillet 2019) : 17 notions en voie générale, 7 en voie technologique." });
  matiere({ id: "hggsp", nom: "HGGSP", emoji: "🌐", couleur: "#f8d9a8", niveaux: ["1re", "tle"], resume: "Histoire-géographie, géopolitique et sciences politiques" });
  matiere({ id: "hlp", nom: "HLP", emoji: "✒️", couleur: "#ffe3c9", niveaux: ["1re", "tle"], resume: "Humanités, littérature et philosophie" });
  matiere({ id: "llcer", nom: "LLCER", emoji: "🌍", couleur: "#ffd9cc", niveaux: ["1re", "tle"], resume: "Langues, littératures et cultures étrangères et régionales" });
  matiere({ id: "dgemc", nom: "Droit et grands enjeux", emoji: "⚖️", couleur: "#ffe9a8", niveaux: ["tle"], resume: "DGEMC : droit et grands enjeux du monde contemporain (option)" });

  // ---------- Langues (repères CECRL : A1 fin d'école, A2 / B1 fin de 3e, B1 / B2 fin de Terminale) ----------
  const LV_ECOLE = de("cp", "tle"), LV_COLLEGE = de("5e", "tle");
  // Icône : le drapeau quand la langue correspond clairement à un pays ; sinon une pastille avec le nom de la langue
  // écrit dans la langue elle-même. [id, nom, drapeau ou "", couleur, niveaux, nom natif, code de langue, 1 = droite à gauche]
  [
    ["anglais", "Anglais", "🇬🇧", "#cfe8ff", LV_ECOLE], ["espagnol", "Espagnol", "🇪🇸", "#ffe9a8", LV_ECOLE], ["allemand", "Allemand", "🇩🇪", "#ffd9cc", LV_ECOLE],
    ["italien", "Italien", "🇮🇹", "#c9f0d2", LV_ECOLE], ["portugais", "Portugais", "🇵🇹", "#c9f0d2", LV_ECOLE], ["chinois", "Chinois", "🇨🇳", "#ffcfe0", LV_ECOLE],
    ["arabe", "Arabe", "", "#c6f1ee", LV_ECOLE, "العربية", "ar", 1], ["russe", "Russe", "🇷🇺", "#d6e4ff", LV_COLLEGE], ["japonais", "Japonais", "🇯🇵", "#ffe3e3", LV_COLLEGE],
    ["hebreu", "Hébreu", "🇮🇱", "#d6e4ff", LV_COLLEGE], ["neerlandais", "Néerlandais", "🇳🇱", "#ffe3c9", LV_COLLEGE], ["polonais", "Polonais", "🇵🇱", "#ffe3e3", LV_COLLEGE],
    ["turc", "Turc", "🇹🇷", "#ffd9cc", LV_COLLEGE],
    ["breton", "Breton", "", "#e6e6e6", LV_ECOLE, "Brezhoneg", "br"], ["basque", "Basque", "", "#ffd9cc", LV_ECOLE, "Euskara", "eu"], ["corse", "Corse", "", "#c6f1ee", LV_ECOLE, "Corsu", "co"],
    ["occitan", "Occitan", "", "#ffe9a8", LV_ECOLE, "Occitan", "oc"], ["catalan", "Catalan", "", "#ffe9a8", LV_ECOLE, "Català", "ca"], ["creole", "Créole", "", "#c9f0d2", LV_ECOLE, "Kreyòl", ""],
    ["latin", "Latin", "", "#f8d9a8", de("5e", "tle"), "Latina", "la"], ["grec", "Grec ancien", "", "#e3d4ff", de("5e", "tle"), "Ἑλληνική", "grc"], ["lsf", "LSF", "", "#ffcfe0", LV_ECOLE, "LSF", "fr"]
  ].forEach(x => langue({ id: x[0], nom: x[1], emoji: x[2], couleur: x[3], niveaux: x[4], natif: x[5], natifLang: x[6], rtl: !!x[7],
    resume: x[0] === "latin" || x[0] === "grec" ? "Langues et cultures de l'Antiquité" : x[0] === "lsf" ? "Langue des signes française" : "Thèmes, vocabulaire et grammaire selon le CECRL" }));
