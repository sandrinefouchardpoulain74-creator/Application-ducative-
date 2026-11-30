# Client Pronote « maison » (remplaçant de Pawnote)

But : remplacer la bibliothèque **Pawnote (GPL-3.0)** par notre **propre** client, afin que tout le
code nous appartienne et puisse rester fermé. Interface cible = celle que `src/ecole.js` utilise déjà
(remplaçant direct via `window.PronoteMaison`, voir `src/ecole-maison.js`).

## Avertissements (assumés)

1. **Clean-room non garanti.** Il n'existe aucune documentation **officielle** du protocole Pronote.
   La connaissance du protocole vient de travaux de rétro-ingénierie existants. On n'ouvre, ne copie,
   ni n'adapte Pawnote ou un autre code GPL — mais on ne peut pas certifier que le résultat n'en
   dérive pas dans le fond.
2. **Conditions d'Index-Education.** Accéder à Pronote sans leur accord reste à nos risques, **que le
   code soit le nôtre ou non**. Remplacer Pawnote ne supprime pas ce risque.
3. **Entretien permanent.** Index-Education fait évoluer le protocole sans préavis (souvent à chaque
   rentrée). Chaque changement casse la connexion et oblige à re-observer et corriger.

## La seule source « propre » : observer SON propre compte (capture)

On ne peut pas écrire le client « de mémoire ». Les faits nécessaires (endpoints, forme de l'enveloppe
chiffrée, dérivations de clés, numéros d'ordre, étapes CAS) doivent être **observés sur un vrai compte**.

### Ce qu'il faut capturer
- La **négociation de session** (première requête : clés RSA/AES, numéro d'ordre initial).
- Une **authentification** complète (identifiant/mot de passe) : challenge et réponse.
- Si possible : une connexion **par jeton**, une connexion **par QR**, et surtout le **tunnel ENT/CAS**
  (suite de redirections jusqu'au jeton SSO Pronote) propre à l'établissement.
- Une requête de **données** par onglet (EDT, devoirs, notes, vie scolaire, cantine).

### Comment capturer (il faut déchiffrer le TLS)
Un simple « voir le réseau » ne suffit pas : le trafic est en HTTPS. Il faut un **proxy d'interception**
avec un certificat de confiance installé sur l'appareil. Réaliste surtout **avec un PC** :
- Outils : **mitmproxy**, **HTTP Toolkit**, ou les **DevTools** du navigateur pour la version web
  (`.../mobile.eleve.html`).
- Étapes : lancer le proxy → installer son certificat → router le téléphone (ou un navigateur) via le
  proxy → se connecter à Pronote → **exporter** les échanges (HAR/flux) en **retirant le mot de passe**.

> ⚠️ **Téléphone seul, sans PC : très difficile.** L'app Pronote peut refuser un certificat ajouté
> (« certificate pinning »), et installer un proxy proprement sans ordinateur est compliqué. Si on ne
> peut pas produire de capture, les incréments I2+ **ne peuvent pas avancer** : il faudra alors
> reconsidérer (isoler Pawnote, ou retirer Pronote).

### Hygiène des captures
- **Jamais** committer une capture (elle contient cookies/jetons). Garder hors du dépôt.
- Masquer le mot de passe et les jetons avant de me transmettre un extrait.
- On s'en sert pour écrire des **rejouables** (faux-serveur) et des tests, pas pour copier du code.

## Plan par incréments
- **I1** Échafaudage (`src/ecole-maison.js`) + ce guide — *fait*.
- **I2** Transport (enveloppe, cookies, numéro d'ordre) — *dépend d'une capture*.
- **I3** Chiffrement de session (RSA→AES, chiffrer/déchiffrer chaque requête) — *capture*.
- **I4** Auth identifiant/mot de passe (challenge-réponse) — *capture*.
- **I5** Jeton (reconnexion) + QR code.
- **I6** ENT / ÉduConnect (CAS) — le plus dur, propre à l'établissement.
- **I7** Données : EDT, devoirs, notes, vie scolaire, cantine.
- **I8** Retrait complet de Pawnote + audit « zéro GPL/copyleft ».

## Tests
- **Faux-serveur** : rejoue des réponses capturées (format figé) pour tester déchiffrement + parsing
  sans toucher au vrai serveur.
- **Test réel** : sur **ton** compte uniquement, en lecture, en comparant à l'affichage Pronote.

## Bascule et retrait de Pawnote
Tant que le client maison n'est pas prouvé, **Pawnote reste actif**. Quand I4–I7 passent au vert :
1. `ecole.js` : charger `ecole-maison.js` au lieu de `ecole/pawnote-lts.js` (une ligne).
2. Supprimer `ecole/pawnote-lts.js` et `ecole/LICENSE.md` (GPL), retirer la copie dans `release.js`
   et `android/build.gradle`.
3. Auditer qu'aucun fichier GPL/copyleft ne subsiste, puis seulement ensuite durcir (obfuscation).
