# Jeux du CP à la Terminale

Application éducative en **un seul fichier** : `index.html` (autonome, hors ligne, installable sur téléphone).

- Accueil par matière et par langue → page matière (chapitres classés du CP à la Terminale, recherche, filtre par niveau)
  → fiche de cours → test (rappel de cours, difficulté variée, explications) → score et notions à revoir.
- Accueil : bienvenue, « Ma classe » (mémorisée), « Reprendre », rangée de jeux et d'entraînements.
- Entraînement (moteur commun, `src/train.js`) : QCM dans les deux sens, écriture tolérante, écoute, dictée, pluriels,
  images, frise, séries chrono, répétition espacée. Banques dans `src/data/train-*.js` (format « mot|traduction|… »).
- Les exercices interactifs, la synthèse vocale, le zoom, le plein écran et le Jeu des lettres sont conservés.

Clés localStorage : `jeux-tests-meilleurs-scores`, `jeux-primaire-progression` (existantes),
`jeux-entrainement-progression`, `jeux-entrainement-records`, `jeux-derniere-activite`, `jeux-ma-classe` (nouvelles).

## Modifier le contenu
Les sources sont dans `src/` ; la structure de données unique `PROGRAMME` est décrite en tête de `src/data/00-structure.js`.
Ajouter un fichier `src/data/<matiere>.js` qui appelle `ajouterChapitres("<matiere>", "<niveau>", [ … ])`, puis :

    python3 build.py
