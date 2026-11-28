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

## Un seul code, deux versions
Tout part des mêmes sources (`src/`, `maps/`) et du même `build.py` :

| Version | Ce qui est construit | Comment | Quand |
|---|---|---|---|
| Android | APK signé (v1, v2, v3) | Gradle (`android/`) | workflow **APK**, à chaque push ; Release créée par version |
| Windows | installateur `application-educative-windows.exe` | Tauri 2 (`src-tauri/`, fichiers assemblés par `tools/site.sh`) | workflow **Windows**, à chaque Release publiée ou lancé à la main |

Les deux versions fonctionnent hors ligne, sans serveur ni clé d'API.

## Application Android (APK)
`dist/jeux-cp-terminale.apk` : l'application installable sur Android (5.0 et plus), hors ligne, sans autorisation.
Elle embarque `index.html` dans une WebView ; la voix passe par la synthèse vocale du téléphone ; le bouton
« retour » suit la navigation de l'appli. Sources : `android/` ; reconstruction :

    ANDROID_HOME=/chemin/sdk ./android/build-apk.sh   # SDK : platforms;android-34 + build-tools;35.0.0

Garder la même clé de signature (KEYSTORE=…) pour que les mises à jour s'installent par-dessus sans perdre la progression.

## Licence
Application éducative est un **logiciel libre** sous licence **GNU GPL version 3 ou ultérieure** (texte complet : `LICENSE.md`).
Tu peux l'utiliser, l'étudier, la modifier et la redistribuer, à condition de garder la même licence et de fournir le code source.

Composants tiers :
- onglet École : **Pawnote-LTS** (`@blockshub/pawnote-lts` 1.6.4, équipe Papillon, d'après Pawnote de LiterateInk), GPL-3.0-or-later,
  fichier `ecole/pawnote-lts.js` (dépendances : node-forge BSD-3-Clause, pako MIT/Zlib, html-entities MIT, @literate.ink/utilities MIT) ;
- lecture de texte web/Windows : Tesseract (tesseract.js, Apache-2.0), dossier `ocr/` ;
- cartes : Natural Earth (domaine public).

**Onglet École : application non officielle, sans lien avec Index-Education.** PRONOTE est une marque d'Index-Education.
L'appareil se connecte directement au serveur Pronote de l'établissement : aucun serveur intermédiaire, aucune donnée envoyée ailleurs.

## Version livrée (obscurcie)
La version **lisible et commentée** reste dans ce dépôt : c'est elle qu'on modifie.
La version **livrée** (APK, installateur Windows) est produite par une étape finale qui **minifie et obscurcit** notre code :

    ./tools/build-release.sh    # build.py puis tools/release.js -> dossier release/ (obscurci)

- `tools/release.js` obscurcit `index.html` et `data/*.js` (javascript-obfuscator, MIT) : noms illisibles, chaînes encodées, aplatissement du flot de contrôle, code mort, sans commentaire.
- Restent **lisibles** dans la version livrée : le **module Pronote** `ecole/pawnote-lts.js` (Pawnote, GPL-3.0) — conformément à la licence — ainsi que `qr/`, `ocr/` (tiers-partie) et `maps/` (Natural Earth, domaine public).
- Android : R8/ProGuard et réduction des ressources activés (`minifyEnabled`, `shrinkResources`) ; débogage WebView désactivé ; sélection de texte et menu contextuel bloqués hors champs de saisie.
- Windows : build release optimisé (LTO), sans outils de développement.

> ⚠️ **Important** : ce procédé rend le code **difficile à lire, mais pas impossible à extraire**. Une application installée sur un appareil peut toujours être décompressée et analysée. L'obscurcissement ralentit la copie, il ne l'empêche pas. De plus, l'onglet École utilise **Pawnote (GPL-3.0)** : la licence impose que le code source correspondant reste disponible si l'application est distribuée.

