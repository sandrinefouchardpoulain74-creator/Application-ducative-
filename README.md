# Jeux du CP à la Terminale

Application éducative en **un seul fichier** : `index.html` (autonome, hors ligne, installable sur téléphone).

- Accueil par matière et par langue → page matière (chapitres classés du CP à la Terminale, recherche, filtre par niveau)
  → fiche de cours → test (rappel de cours, difficulté variée, explications) → score et notions à revoir.
- Accueil : bienvenue, « Ma classe » (mémorisée), « Reprendre », rangée de jeux et d'entraînements.
- Entraînement (moteur commun, `src/train.js`) : QCM dans les deux sens, écriture tolérante, écoute, dictée, pluriels,
  images, frise, séries chrono, répétition espacée. Banques dans `src/data/train-*.js` (format « mot|traduction|… »).
- Les exercices interactifs, la synthèse vocale, le zoom, le plein écran et le Jeu des lettres sont conservés.

Clés localStorage : `jeux-tests-meilleurs-scores`, `jeux-primaire-progression`, `jeux-entrainement-progression`,
`jeux-entrainement-records`, `jeux-derniere-activite`, `jeux-ma-classe` ; depuis la 1.3 : `jeux-profil`, `jeux-reglages`,
`jeux-jours-actifs`, `jeux-compteurs`, `jeux-notions-a-revoir`.

Navigation (1.3, `src/shell.js`) : chaque écran appelle `enter(clé, affichage, transitoire)` ; une pile d'écrans gère
la flèche retour, le bouton retour du navigateur (entrée d'historique sentinelle) et celui d'Android (`window.__androidBack`).

## Modifier le contenu
Les sources sont dans `src/` ; la structure de données unique `PROGRAMME` est décrite en tête de `src/data/00-structure.js`.
Ajouter un fichier `src/data/<matiere>.js` qui appelle `ajouterChapitres("<matiere>", "<niveau>", [ … ])`, puis :

    python3 build.py      # écrit index.html (accueil et sommaire) et data/<matière>.js (contenu chargé à l'ouverture)

## Un seul code, trois versions
Tout part des mêmes sources (`src/`, `maps/`) et du même `build.py` :

| Version | Ce qui est construit | Comment | Quand |
|---|---|---|---|
| Web installable (PWA) | `index.html`, `data/`, `maps/`, `sw.js`, manifeste et icônes (`web/`) | `./tools/site.sh` → dossier `site/` | workflow **Pages**, à chaque Release publiée |
| Android | APK signé (v1, v2, v3) | `android/build-apk.sh` | workflow **APK**, à chaque push ; Release créée par version |
| Windows | installateur | à venir (étape 6, Tauri) | — |

Toutes les versions fonctionnent hors ligne, sans serveur ni clé d'API. Pour activer la version web :
Settings > Pages > Source : « GitHub Actions » (une seule fois), puis publier une Release.

## Application Android (APK)
`dist/jeux-cp-terminale.apk` : l'application installable sur Android (5.0 et plus), hors ligne, sans autorisation.
Elle embarque `index.html` dans une WebView ; la voix passe par la synthèse vocale du téléphone ; le bouton
« retour » suit la navigation de l'appli. Sources : `android/` ; reconstruction :

    ANDROID_HOME=/chemin/sdk ./android/build-apk.sh   # SDK : platforms;android-34 + build-tools;35.0.0

Garder la même clé de signature (KEYSTORE=…) pour que les mises à jour s'installent par-dessus sans perdre la progression.
