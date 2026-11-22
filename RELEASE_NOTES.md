# Application éducative 1.4 — Lot 0 : structure, nettoyage, installation

## Fait
- **Statut automatique des matières** : « Complet », « En cours » ou « Bientôt » (aucun contenu). Les matières « Bientôt » sont cachées de l'accueil et rangées, grisées, en bas de l'onglet Matières. Chaque carte affiche « X/Y chapitres » pour la classe choisie.
- **Page matière** : chaque classe affiche « X chapitres prêts sur Y » ; les chapitres prévus au programme mais pas encore écrits sont listés « en préparation ». Les anciens exercices interactifs restent accessibles tant que la classe n'est pas complète.
- **Plans du programme** (`src/data/01-plans.js`, fonction `prevoir`) et **tableau SUIVI** (constante `SUIVI`, calculée à partir des données).
- **Anti-doublons au tirage** : un test ne pose jamais deux questions de la même notion ; une série d'entraînement jamais deux fois le même élément ; un ancien exercice jamais deux fois la même entrée (la version « vrai ou faux » et la version QCM d'une entrée ont désormais la même notion), ni deux fois la même réponse de connaissance, ni le même verbe au même temps.
- **Contrôle automatique** `node tools/audit.js` : 4 réponses distinctes, une seule bonne, difficulté 1 à 3, rappel, notion, explication ; doublons par chapitre (même notion, même bonne réponse, textes trop proches, rappel ou autre question qui donne la réponse) ; anciens exercices (≈ 24 000 questions tirées) ; banques d'entraînement.
- **Nettoyage** : 8 doublons supprimés et remplacés dans les anciens exercices, 3 rappels qui donnaient la réponse et 3 réponses trahies par une autre question corrigés en philosophie, 1 question remplacée, répartition des difficultés 5/6/4 rétablie dans les 9 notions de philosophie.
- **Installation** : `resources.arsc` et PNG non compressés, alignement 4 octets, signature v1 + v2 (+ v3), même clé ; versionCode 5. Workflow GitHub Actions `.github/workflows/apk.yml` : construit, contrôle, signe et publie la Release à chaque push (clé dans les secrets).

## Reste
- Lot 1 : français et mathématiques du CP au CM2 (0/31 chapitres au début de ce lot), puis les lots 2 à 10.
