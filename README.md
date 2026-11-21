# Jeux du CP à la Terminale

Application éducative en **un seul fichier** : `index.html` (autonome, hors ligne, installable sur téléphone).

- Accueil par matière et par langue → page matière (chapitres classés du CP à la Terminale, recherche, filtre par niveau)
  → fiche de cours → test (rappel de cours, difficulté variée, explications) → score et notions à revoir.
- Les exercices interactifs, la synthèse vocale, le zoom, le plein écran et le Jeu des lettres sont conservés.

## Modifier le contenu
Les sources sont dans `src/` ; la structure de données unique `PROGRAMME` est décrite en tête de `src/data/00-structure.js`.
Ajouter un fichier `src/data/<matiere>.js` qui appelle `ajouterChapitres("<matiere>", "<niveau>", [ … ])`, puis :

    python3 build.py
