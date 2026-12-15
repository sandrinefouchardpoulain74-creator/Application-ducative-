# Version 2.25 (versionCode 61)

**Nettoyage du code mort (lot 2) — aucun changement visible.**

- Suppression de code **jamais utilisé** sur la version source lisible : ancien écran de navigation hérité (`viewClass`/`viewSubject` + repères `REFS`), petites fonctions mortes (`ecBest`, `viewAllTrain`, `lessonParts`) et une classe CSS inutilisée (`.class-pick`).
- Suppression d'un **échafaudage abandonné** « Pronote maison » (`src/ecole-maison.js` + son plan), jamais inclus dans l'application. **La partie Pronote active (Pawnote) n'est pas touchée.**
- **0 régression** : build, audit (0 erreur JS) et parcours (onglets, matière → chapitre → test, fiches, voix, dictée) vérifiés.

# Version 2.24 (versionCode 60)

**Voix plus forte + APK nettement plus léger (nettoyage, lot 1).**

- **Volume de la voix corrigé** : la voix embarquée était trop faible, surtout en dictée. Le son est maintenant **normalisé au pic puis amplifié** avant lecture, avec un **limiteur** qui évite toute saturation. S'applique partout (dictée, compréhension orale, lecture des fiches et des questions), sur Android, Windows et navigateur.
- Nouveau réglage **« Volume de la voix »** (Doux / Normal / Fort) dans Réglages › Son. La voix sort sur le canal multimédia : les boutons de volume du téléphone la contrôlent.
- **APK allégé** : on ne garde que le **64 bits (arm64-v8a)** et on retire toutes les bibliothèques natives **32 bits** (onnxruntime, sherpa-onnx, ML Kit). Compatible avec tous les téléphones récents.

# Version 2.23 (versionCode 59)

**Prononciation (reconnaissance vocale) + rappel « Me rappeler » par devoir.**

- **🎤 Prononciation** (nouveau jeu, langues) : un mot ou une phrase s'affiche, tu l'écoutes (voix modèle, vitesse réglable) puis tu le **dis** ; l'appli te montre **ce qu'elle a entendu**, surligne les mots justes/à retravailler et donne un pourcentage. Anglais, espagnol, allemand, italien, en 3 niveaux (mots simples, mots difficiles, phrases).
  - La reconnaissance se fait **sur l'appareil** quand c'est possible (hors ligne) ; sinon l'appli l'indique clairement. **Micro** demandé au 1er usage, comparaison **tolérante** (accents, casse, petites erreurs). **Désactivable** dans Réglages › Son. Rien de personnel n'est enregistré, jamais le français sensible, jamais Pronote.
  - Meilleurs scores ajoutés à l'**Export/Import** et au bouton **« Réinitialiser »**.
- **🔔 Me rappeler** (onglet École) : sur chaque devoir, un bouton pour programmer un **rappel local** avec le délai de ton choix (ce soir, demain matin, la veille, 2 jours avant), en plus du rappel automatique. **100 % sur l'appareil** (rien ne quitte le téléphone) ; cocher le devoir annule son rappel. Ajouté au bouton « Réinitialiser ».

# Version 2.22 (versionCode 58)

**Récompenses à débloquer : avatars et couleurs de l'appli, avec tes XP.**

- Nouvel écran **« Récompenses »** (depuis l'accueil en touchant l'avatar, ou depuis **Progrès**) : des **avatars** (🦊 🐱 🐼 🦉 🐯 🐺 🦁 🐲 🦄 🚀 🌟 👑) et des **thèmes de couleur** (Indigo, Océan, Forêt, Rose, Violet, Rubis, Ardoise) se **débloquent au fil des niveaux**.
- Les niveaux sont **calculés à partir des XP existants** (progression, séries, examens…) : **rien n'est ajouté ni modifié** aux badges et aux séries. Chaque récompense indique son niveau requis et le **prochain déblocage**.
- L'**avatar choisi** apparaît sur l'accueil ; la **couleur choisie** s'applique à toute l'appli, en clair comme en sombre.
- Préférences cosmétiques rangées dans le profil et les réglages : donc **dans l'Export/Import**. « Réinitialiser la progression » conserve ces préférences (comme le thème).

# Version 2.21 (versionCode 57)

**Espace parent : suivre la progression de l'élève, en lecture seule.**

- Nouveau **« Espace parent »** dans Réglages, protégé par un **code à 4 chiffres** (créé au premier accès).
- **Lecture seule** : il affiche la progression de l'élève sans rien pouvoir modifier — **temps passé** (cette semaine et au total), **série de jours**, **points forts** et **points à renforcer** (dont les notions à revoir), et les **derniers examens blancs** avec la note.
- Le **code** est enregistré sur l'appareil, **ajouté à l'Export/Import et au bouton « Réinitialiser »**. Rien d'autre n'est modifié.

# Version 2.20 (versionCode 56)

**Objectifs de la semaine : fixe-toi un but et débloque un trophée.**

- Sur l'accueil, choisis un **objectif hebdomadaire** : soit un **nombre de jours de révision** (📅), soit un **nombre de minutes** (⏱️) par semaine.
- **Suivi en direct** : barre de progression « X / objectif », avec le nombre qu'il reste à faire.
- **Récompense** : quand l'objectif est atteint, un **🏆 trophée** apparaît avec une petite animation, et le nombre de **semaines réussies** (🏅) s'accumule.
- Le **temps actif** est mesuré sur l'appareil (hors ligne), uniquement quand l'appli est utilisée.
- Nouvelles données (objectif, temps, trophées) **ajoutées à l'Export/Import et au bouton « Réinitialiser »**. Rien d'autre n'est modifié.

# Version 2.19 (versionCode 55)

**Dictées et compréhension orale (avec la voix embarquée).**

- **Dictées** (✍️, onglet Jeux) : la voix lit une phrase, tu l'écris, l'appli **corrige mot à mot** — chaque mot est vert (juste) ou rouge souligné (faute), avec la bonne orthographe affichée. **Français** (orthographe, accords), **anglais** et **espagnol**, chacun en **3 niveaux**. Les accents comptent. **Réécoute** + **réglage de vitesse** (🐢 / normale / ⚡) et bilan en %.
- **Compréhension orale** (🎧, langues) : la voix lit un court texte en **anglais / espagnol**, puis pose des **questions** (QCM + réponse à écrire) sur ce qui a été entendu. **Réécoute** à volonté ; correction avec le texte affiché.
- Les deux activités **réutilisent la voix embarquée Piper**, avec repli automatique sur la voix du téléphone.
- Contenu **100 % original et hors ligne**. Les meilleurs scores sont enregistrés et **ajoutés à l'Export/Import et au bouton « Réinitialiser »**.

# Version 2.18 (versionCode 54)

**Recherche globale : retrouve n'importe quoi dans toute l'appli.**

- **Barre de recherche** accessible depuis l'**accueil** (🔎) et depuis **Matières** (🔎).
- Trouve **n'importe quel chapitre, notion, mot de vocabulaire ou définition** dans toute l'appli, puis **ouvre directement** la fiche ou le test concerné (même si la matière n'était pas encore chargée).
- **Tolérante aux accents** (« revolution » trouve « Révolution ») **et aux petites fautes de frappe** (« pythagre » → « Pythagore »).
- **Résultats groupés par matière**, la matière la plus pertinente en tête, avec pour chaque chapitre : classe · thème · 📄 fiche · ✏️ nombre de questions · aperçu des notions.
- **Rapide et hors ligne** : l'index est construit une seule fois au premier usage puis gardé en mémoire ; rien n'est chargé tant qu'on ne cherche pas (chargement paresseux respecté). Aucune donnée enregistrée (rien à exporter ni à réinitialiser).

# Version 2.17.2 (versionCode 53)

**Appli beaucoup plus légère et mémoire sécurisée (fini le plantage au lancement).**

- **Voix embarquées allégées** : français « siwis » (~20 Mo) et anglais britannique « cori » en qualité *medium* (~60 Mo) au lieu de *high* (114 Mo). Les voix restent **100 % embarquées et hors ligne** (rien à télécharger).
- **espeak-ng-data nettoyé** : seulement anglais + français (une seule copie) au lieu de toutes les langues en double.
- **Mémoire** : `largeHeap` activé ; chargement **paresseux** (aucune voix au démarrage, seulement au 1er « Écouter »), **une seule langue en mémoire à la fois**, tout sous try/catch → en cas de souci, repli sur la voix du téléphone, jamais de plantage.
- **Débit** plus naturel (voix accélérée) + réglage de vitesse dans Réglages › Son.
- APK nettement plus petit.

# Version 2.17.1 (versionCode 52)

**Correctif important : l'appli démarre toujours, même si la voix embarquée n'est pas disponible.**

- Le moteur de voix n'est plus initialisé au lancement : il l'est seulement au premier « Écouter », entièrement protégé. Plus aucun risque de fermeture au démarrage.
- Préparation correcte des données du moteur de voix (espeak-ng) sur l'appareil : la synthèse fonctionne vraiment hors ligne.
- Repli automatique et silencieux sur la voix du téléphone si la voix embarquée échoue, pour quelque raison que ce soit.

# Version 2.17 (versionCode 51)

**Une vraie voix humaine, embarquée dans l'appli, hors ligne.**

- **Voix neuronale intégrée** (moteur Piper via sherpa-onnx) : la lecture n'utilise plus la voix du téléphone mais une **voix naturelle embarquée**, la même pour tout le monde, **100 % hors ligne et gratuite**. Fiches, questions, jeux, École : tout est lu avec cette voix.
- **Voix française naturelle** + **voix anglaise britannique native** : le texte anglais est lu par la **voix anglaise** → fini l'épellation « I-S-A-I-D ».
- **Pause / reprise** conservées ; réglage de la **vitesse** et **repli automatique** sur la voix du téléphone si besoin (jamais de plantage).
- Contenu 100 % original, **0 erreur JavaScript**.

# Version 2.16 (versionCode 50)

**Dix nouveautés pour réviser mieux — et tout reste hors ligne.**

- **Recherche globale** : une barre sur l'accueil pour retrouver instantanément un chapitre, une matière ou une notion, dans toutes les classes.
- **Aide-mémoire** : les références essentielles à consulter (tables, formules, repères), regroupées et accessibles d'un geste.
- **Statistiques de progression** : une courbe de ta progression, tes points forts, ce qui est en bonne voie et ce qui reste à renforcer.
- **Révision audio en continu** : écoute une fiche lue d'une section à l'autre, avec lecture/pause et reprise là où tu t'étais arrêté (touche **L**).
- **Mes flashcards** : crée tes propres cartes recto-verso ; révision espacée automatique (méthode Leitner, 5 boîtes) pour revoir au bon moment.
- **Quiz rapide général** : un quiz minuté qui pioche dans l'ensemble de tes matières et langues principales — parfait pour 5 minutes d'entraînement.
- **Objectif de la semaine** : fixe un nombre de séances à faire et suis ta progression, du lundi au dimanche.
- **Palette daltonien** : un mode de couleurs plus lisibles (Okabe-Ito), activable dans Réglages › Affichage.
- **« Ma séance du jour » fiabilisée** : toujours proposée, même sans erreurs en attente (repli sur une révision générale).
- **Rappel quotidien intelligent (Android)** : une notification « ta révision du jour (5 min) » à l'heure de ton choix, basée sur ton carnet d'erreurs. Permission demandée, heure réglable, désactivable dans Réglages. **Aucune donnée Pronote** n'apparaît dans les rappels.
- Chaque nouvelle donnée (flashcards, objectif, réglage du rappel, préférence daltonien) est **incluse dans l'Export/Import** et **effacée par « Réinitialiser »**. Contenu 100 % original, **hors ligne**, **0 erreur JavaScript**.

# Version 2.15 (versionCode 49)

**Le compte par mot de passe est de retour — terminé et sécurisé. Plus aucune erreur 404.**

- **Réglages › Synchronisation** : connecte-toi avec un **e-mail ou pseudo + mot de passe** et ta progression de révision te suit sur tous tes appareils, **fusionnée** (rien n'est écrasé : jours réunis, scores au mieux, révisions les plus récentes, compteurs cumulés par appareil).
- **Chiffrement de bout en bout** : la clé de chiffrement est **dérivée du mot de passe sur l'appareil** et n'est **jamais envoyée** ; le serveur ne stocke qu'un **hachage salé** (PBKDF2, 310 000 itérations) et un blob **chiffré** qu'il ne peut pas lire. Aucun mot de passe en clair, aucun secret dans l'appli, **HTTPS** obligatoire.
- **Sécurité renforcée** : anti-force-brute (**blocage après 5 essais**), jetons de session **expirables et révocables** (déconnexion, suppression de compte, et **rotation au changement de mot de passe** qui coupe les autres appareils), comparaison en temps constant.
- **Pronote n'est JAMAIS synchronisé** : emploi du temps, devoirs, notes, identifiants et coffre restent sur l'appareil. **Seule la progression de révision** est envoyée.
- **Avertissement clair** : sans e-mail vérifié, pas de récupération de mot de passe → garde ton **Export de progression** comme sauvegarde.
- Le **bug 404** de « Créer un compte » est corrigé : les boutons appellent les vraies routes du serveur. Tout reste **hors ligne** quand il n'y a pas de réseau, **0 erreur**.

# Version 2.14 (versionCode 48)

**Correction : plus aucune erreur 404 (synchronisation par compte masquée).**

- La section **Réglages › Synchronisation** (compte pseudo + mot de passe) appelait des routes serveur non déployées : le bouton **« Créer un compte »** provoquait une **erreur 404**. Cette section est **masquée** tant que le serveur n'est pas prêt, et la **synchronisation automatique en arrière-plan est désactivée** (aucune requête, donc aucune 404).
- **Aucun bouton** de l'appli ne déclenche plus de requête vers un endpoint inexistant. La progression reste **enregistrée localement** sur l'appareil ; l'**export / import** de sauvegarde (Réglages › Sauvegarde) reste disponible.
- Le reste est inchangé : contenu, jeux, cartes et tests fonctionnent **hors ligne**, 0 erreur.

# Version 2.13 (versionCode 47)

**Toutes les fiches enrichies : chaque chapitre de chaque matière a désormais ses 4 sections.**

- **Enrichissement complet** de toutes les matières restantes (Français, Latin, Grec, Sciences primaire/6e, et les 20 langues vivantes et régionales) : chaque chapitre reçoit un **schéma** visuel (adapté clair/sombre), un **exercice résolu** (ou méthode guidée), une rubrique **« Pièges à éviter »** et **« À quoi ça sert »**.
- **~1 750 chapitres** au total disposent maintenant de ces sections. Les **questions sont inchangées** : la progression de révision est intégralement conservée.
- Contenu 100 % original, hors-ligne, conforme aux programmes. Contrôle qualité : **0 erreur, 0 erreur JavaScript**.

# Version 2.11 (versionCode 45)

**Jeu « Cartes » : de vraies cartes détaillées.**

- **Toutes les cartes** sont retravaillées à partir des données **Natural Earth** (domaine public), bien plus détaillées : côtes, îles, fjords et frontières nets, fini les contours anguleux. Cela concerne le **Monde** (et donc Europe, Union européenne, Afrique, Asie, Amériques), l'**Océanie**, les **Continents et océans**, et la **France** (régions, départements, préfectures, fleuves, massifs).
- Rendu **net en clair et en sombre**, **zoom et déplacement fluides** (chaque carte se charge à la demande).
- Les finitions du jeu restent les mêmes : le bon territoire **clignote** quand on se trompe, couleurs **trouvé du premier coup / après erreur / raté**, **chrono**, barre de progression, bilan et bouton **« Rejouer les erreurs »**.
- Sources **Natural Earth** citées dans l'appli.

# Version 2.10 (versionCode 44)

**Sciences 6e plus fines et nouveaux types d'exercices dans les tests.**

- **Sciences 6e** : le chapitre « Alimentation humaine, puberté et reproduction » est **découpé en deux** (Alimentation humaine / Puberté et reproduction), chacun avec fiche enrichie (schéma, exercice résolu, « Pièges à éviter », « À quoi ça sert ») et un test de 15 questions. Progression conservée.
- **Exercices variés** : en plus des QCM, les tests de chapitre proposent désormais des questions **à écrire** (nombre ou mot, avec tolérance aux fautes), **à compléter** (formule/calcul à trou), **à remettre dans l'ordre** et **à relier** (mot ↔ définition). Un exemple de chaque figure dans le chapitre « Solutions aqueuses et concentration » (Physique-chimie 2nde).

# Version 2.9 (versionCode 43)

**Maths : chapitres plus fins et fiches enrichies.**

- 4 chapitres de maths qui regroupaient plusieurs leçons sont **découpés en 9 chapitres distincts** (4e : Puissances / Racine carrée, et Transformations / Solides et volumes ; 3e : Diviseurs et nombres premiers / Puissances / Fractions ; 5e : Angles et triangles / Parallélogrammes et quadrilatères).
- Chaque chapitre a une **fiche enrichie** : schéma (grille de carré, arbre de décomposition, cercle d'aire, parallélogramme…), un **exercice résolu pas à pas**, une section **« Pièges à éviter »** et une section **« À quoi ça sert »**, plus un **test de 15 questions** propre, de plus en plus difficile.
- Ta progression est conservée : les scores des anciens chapitres sont **répartis** sur les nouveaux.

# Version 2.8 (versionCode 42)

**Sciences physiques : chapitres plus fins et fiches enrichies.**

- 5 chapitres qui regroupaient plusieurs leçons sont **découpés en 11 chapitres distincts**, dans l'ordre d'enseignement (PC 5e : corps purs / mélanges ; PC 2nde : transformations physiques, chimiques, nucléaires ; PC 3e : ions et conduction / acidité et pH ; PC 1re : oxydoréduction / titrages ; PC 2nde : réfraction et dispersion / lentilles et images).
- Chaque chapitre a désormais une **fiche enrichie** : schéma en couleurs (lisible en clair comme en sombre), un **exercice résolu pas à pas**, une section **« Pièges à éviter »** et une section **« À quoi ça sert »** (exemple concret), plus un **test de 15 questions** propre au chapitre, de plus en plus difficile.
- Ta progression est conservée : les scores des anciens chapitres sont **répartis** sur les nouveaux.

# Version 2.7 (versionCode 41)

**Durcissement : appli plus difficile à lire et à altérer (sauf la partie Pronote, qui reste ouverte).**

- **HTTP en clair interdit** (Android) : toutes les connexions passent obligatoirement en HTTPS.
- **Fichier livré plus illisible** : commentaires CSS supprimés, feuille de style compactée, et code JavaScript obscurci au maximum (noms hexadécimaux, chaînes encodées/pivotées, flot de contrôle aplati). Démarrage vérifié (~0,4 s en test), aucune erreur.
- La **partie Pronote** (bibliothèque Pawnote, sous licence GPL) **reste volontairement lisible**, comme l'exige sa licence.
- Rappel : obscurcir rend le code **plus difficile** à lire, jamais impossible ; la vraie protection reste le **chiffrement de bout en bout** de tes données et l'**absence de tout secret** dans l'appli.

# Version 2.6 (versionCode 40)

**Synchronisation par compte (pseudo + mot de passe) — fini le QR code / le code à 6 chiffres.**

- **Un compte au lieu d'une clé** : tu crées un compte avec un **pseudo** (pas d'email) et un **mot de passe**. Sur un autre appareil, tu te connectes avec les deux mêmes identifiants et ta progression arrive automatiquement. Plus besoin de scanner un QR code ni de recopier un code.
- **Chiffrement de bout en bout** : la clé est **dérivée de ton mot de passe sur l'appareil** (PBKDF2). Le serveur ne reçoit jamais ton mot de passe et ne stocke que du **chiffré** — il ne peut pas lire ta progression. L'identifiant du compte est une empreinte du pseudo, pas le pseudo en clair.
- **Important** : **mot de passe oublié = données perdues** (personne ne peut les déchiffrer). Garde l'**Export** comme sauvegarde. Boutons **Se déconnecter**, **Changer de mot de passe**, **Supprimer mon compte et mes données**.
- Aucun lien avec Pronote ni avec ton établissement. L'adresse du serveur est déjà intégrée : rien à coller.
- Tout le reste fonctionne toujours hors connexion.

# Version 2.5 (versionCode 39)

**Synchronisation entre appareils et défis entre amis (facultatifs, chiffrés, désactivés par défaut).**

- **Synchronisation entre mes appareils** : ta progression se retrouve sur tous tes appareils. Elle est **chiffrée sur l'appareil** avant l'envoi ; la clé secrète n'est jamais envoyée au serveur ; rien de Pronote n'est partagé. On lie les appareils une fois (QR code ou code à 6 chiffres). Nécessite de déployer le petit serveur fourni (dossier `server/`, gratuit).
- **Défis & classement entre amis** : ajoute des amis par « code ami », compare vos points, et lance des défis (mêmes questions, on compare les scores). On n'échange qu'un pseudo libre et un score — jamais de vrai nom, pas de messagerie. Tout est désactivé par défaut.
- Rappel : tout le reste de l'appli fonctionne sans Internet et sans ces options.

# Version 2.4 (versionCode 38)

**École : rappels de devoirs, widget d'accueil et export de l'emploi du temps.**

- **Rappels de devoirs** : cocher/décocher un devoir programme (ou annule) un rappel la veille. Réglable dans Réglages › École.
- **Widget écran d'accueil** (Android) : le prochain cours et les devoirs du jour, sans ouvrir l'appli ; fonctionne hors connexion (dernière synchro).
- **Ajouter à mon agenda** : exporte ton emploi du temps en fichier .ics (partage Android ou téléchargement sur Windows). Aucune permission d'agenda demandée.
- Durcissement : plus aucun accès de développement dans la version livrée.

# Version 2.3 (versionCode 37)

**Nouveaux outils pour réviser : séance du jour, carnet d'erreurs, minuteur, examen blanc, niveaux, accessibilité.**

- **Ma séance du jour** (accueil) : un test court (~10 questions) qui mélange tes erreurs récentes et les chapitres de tes contrôles à venir ; une par jour, comptée dans ta série.
- **Mon carnet d'erreurs** (Révision) : toutes tes questions ratées regroupées, avec la bonne réponse ; « Refaire mes erreurs » ; une question réussie 2 fois de suite en sort.
- **Minuteur de révision** (Pomodoro) : 25 min de travail / 5 min de pause (réglables), qui continue pendant que tu fais tes exercices.
- **Examen blanc** : test chronométré, sans aide, noté sur 20, avec bilan par chapitre ; notes gardées à part.
- **Niveaux et points d'expérience** : une barre de niveau sur l'accueil et dans Progrès, calculée à partir de toute ta progression.
- **Avant un contrôle** (École) : un petit planning de révision réparti sur les jours restants, avec le bouton Réviser déjà prêt.
- **Accessibilité** (Réglages › Affichage) : police pour la dyslexie (OpenDyslexic, embarquée) et thème « lecture facile ».
- **Méthodo** (Révision) : fiches courtes « comment faire » (apprendre une leçon, réviser, rédaction, dissertation, oral…).
- Tout fonctionne hors ligne, sans publicité ni collecte de données.

# Version 2.2 (versionCode 36)

**Onglet École : révision mieux préparée et affichage des notes/devoirs corrigé (données réelles de lycée).**

- **Bouton « Réviser »** : reconnaît les libellés Pronote du lycée (SC. ECONO.& SOCIALES → SES, ENS. MORAL & CIVIQUE → EMC, PHYSIQUE-CHIMIE, HISTOIRE-GEOGRAPHIE, ANGLAIS/ESPAGNOL LV1-LV2…). Les matières sans contenu dans l'appli (EPS, AP, vie de classe) n'affichent plus le bouton.
- **Carte du jour** : titrée « Aujourd'hui » seulement s'il y a cours le jour même ; sinon « Prochain cours » avec le vrai jour et la bonne heure (fini le cours de lundi affiché « Aujourd'hui » le week-end).
- **Étiquettes absent/annulé** rattachées au seul cours concerné (plus de propagation à un autre cours du même professeur).
- **Moyenne générale** : affichée même quand Pronote ne la donne pas (calculée par l'appli, pondérée par les coefficients, sur 20).
- **Graphique des notes** refait : échelle fixe 0–20 avec repère à 10, un point par note, lisible en mode sombre.
- **Devoirs** rangés par jour relatif (« Demain », « lundi (dans 2 jours) », « Plus tard »…), les devoirs sans date regroupés à part.

# Version 2.1 (versionCode 35)

**Onglet École plus utile : la révision se prépare toute seule, un compte à rebours pendant les cours.**

- **Bouton « Réviser »** : ouvre la Révision avec la bonne classe, la matière déjà sélectionnée (bandeau « Matière : SVT ✓ ») et le thème pré-rempli (titre de l'évaluation + dernières séances) — le curseur est placé dans le champ, il n'y a plus qu'à compléter. Plus de matières reconnues depuis les libellés Pronote (SC. VIE & TERRE, PHYS-CHIMIE, HIST-GEO, ENS. MORALE & CIVIQUE, ANGLAIS LV1/LV2…).
- **Rappels de révision** : davantage de mots repérés (TP évalué/noté, DS, interro, exposé noté, oral…), bouton « Réviser » dans la notification de la veille, et **évaluations des 7 prochains jours mises en avant sur l'accueil**.
- **Étiquettes d'emploi du temps** (absent / annulé / changement de salle) rattachées au bon cours, même en cas de cours superposés.
- **Bandeau compte à rebours** pendant les cours (« fin dans X »), visible sur tous les onglets, et pendant l'intercours (« prochain cours dans X »).
- **Notification « en cours »** (Android, optionnelle, désactivée par défaut) : reste affichée pendant l'heure avec le temps restant, même appli fermée.
- Protection renforcée : les accès de développement (#audit, #test) sont retirés de la version livrée.

# Version 2.0 (versionCode 34)

**Version finale : jeux corrigés, onglet École plus complet et plus sûr, sauvegarde de la progression.**

- **Jeux Cartes** : score corrigé — 1 point du premier coup, 0,5 après une erreur, 0,25 après deux, 0 si raté ; le pourcentage baisse dès la première erreur. Plus de mode « Numéros » sur les cartes de pays.
- **Tests** : le rappel de cours ne s'affiche plus d'office — un bouton « 💡 Indice » le montre (la question compte alors 0,5 point). Un test tout faux donne 0 étoile.
- **École (Pronote)** : connexion par QR code, par **ENT / ÉduConnect** (page officielle de l'ENT, l'appli ne voit jamais les identifiants) ou par identifiant. Onglet plus sûr : contenus Pronote lus sans risque, mot de passe plus jamais stocké (jeton seul), session expirée gérée.
- **Ma progression** : Réglages › Sauvegarde — exporter / importer (fichier ou QR code), avec **fusion** (rien n'est écrasé) entre deux appareils. Pronote n'est jamais inclus.
- **Finitions** : interface sans mention de chantier, tutoiement, « Sources officielles » repliées, barre d'onglets soignée.
- Contenu : 1 753 chapitres, 26 295 questions, audit 0 erreur.
- **Onglet École : application non officielle, sans lien avec Index-Education.** Logiciel libre (GPL-3.0).

---

# Version 1.32 (versionCode 33)

**Nouvel onglet « École » : Pronote dans l'appli (Android et Windows).**

- Connexion à Pronote : QR code (Android) ou identifiant ; recherche de l'établissement autour de soi ou par ville. L'appareil se connecte directement au serveur Pronote de l'établissement, sans serveur intermédiaire ; identifiants et données chiffrés sur l'appareil (Android Keystore / Gestionnaire d'identification de Windows). Bouton « Se déconnecter et tout effacer ».
- Aujourd'hui : cours en cours et prochain cours avec compte à rebours ; cours annulés, profs absents et changements de salle mis en évidence.
- Emploi du temps jour et semaine (glisser pour changer), devoirs à cocher, notes (moyennes, évolution), évaluations à venir avec un bouton « Réviser » qui ouvre la Révision sur les bons chapitres, vie scolaire et cantine.
- Hors ligne : dernières données gardées, dernière synchronisation affichée ; actualisation à l'ouverture et en tirant vers le bas.
- Android : notifications réglables (rappel du soir, veille d'évaluation, nouvelle note, cours annulé, changement de salle, 10 min avant un cours) et synchronisation en arrière-plan économe (toutes les 1 à 2 h, jamais la nuit).
- Bibliothèque Pawnote-LTS (équipe Papillon, GPL-3.0) : l'appli devient un logiciel libre sous licence GPL-3.0 ; code source public.
- **Application non officielle, sans lien avec Index-Education.**

---

# Version 1.31 (versionCode 32)

**Onglet « Révision », appli beaucoup plus rapide, version Windows.**

- Nouvel onglet **Révision** :
  - **Mon contrôle** : choisis ta classe et une matière (ou toutes), écris ce que tu dois réviser (ex. : « fractions, nombres décimaux, capitales d'Europe ») ou coche des chapitres. L'appli retrouve les questions déjà présentes (chapitres et cartes), te dit quand un sujet n'a pas de question, puis compose un test de 10, 20 ou 30 questions, du plus facile au plus difficile. Bilan par sujet avec les fiches à relire.
  - **Scanner mon cours** : photo ou image du cours (lue sur l'appareil, sans connexion), ou texte collé ; l'appli repère les notions et fait un test avec ses propres questions. Aucune question n'est inventée, rien n'est envoyé.
  - **Mes révisions** : pour refaire un test avant le contrôle.
- **Vitesse** : l'accueil s'ouvre en moins d'une seconde (3,5 s avant sur un téléphone lent) ; chaque matière se charge quand on l'ouvre.
- **Nouvelles langues dès le CP** : catalan, créole guadeloupéen et LSF (3 chapitres par classe du CP à la 6e), en plus du breton, du basque, du corse et de l'occitan.
- **Cartes** : le monde entier s'affiche au départ (plus rien de coupé sur téléphone), les petits pays ne se chevauchent plus, le Groenland est indiqué comme territoire rattaché au Danemark.
- **Réglages › À propos** : « ✓ Signature vérifiée » pour un APK officiel, nombre de chapitres et de questions, mention de confidentialité.
- **Version Windows** : installateur `application-educative-windows.exe` (sans droits administrateur).
- Android : APK construit avec Gradle, signé v1 + v2 + v3 avec la même clé ; toujours aucune autorisation réseau. L'APK passe à 16 Mo (lecture de texte intégrée).
- Contrôle : 1 753 chapitres, 26 295 questions, audit 0 erreur.

---

# Version 1.30 (versionCode 31)

**Nouveau jeu « Cartes » et voix plus naturelle.**

- Jeu « Cartes » (onglet Jeux et page Géographie), hors ligne, à partir des données Natural Earth (domaine public) : Monde, Europe, Union européenne, Afrique, Asie, Amériques, Océanie, Continents et océans ; France : régions, départements (nom et numéro), préfectures, fleuves, massifs. Classes conseillées sur chaque carte.
- Modes : Trouve sur la carte, Quel est ce pays ?, Capitales (dans les deux sens), Drapeaux, Numéros, Entraînement libre. Zoom au doigt et à la molette, jeu au clavier, couleurs adaptées aux daltoniens, mode sombre.
- Chronomètre, pourcentage, record par carte et par mode, carte récapitulative et « Rejouer les erreurs » ; les territoires ratés reviennent plus souvent. Section « Cartes » et 5 badges dans « Mes progrès ».
- Voix : choix automatique de la voix la plus naturelle installée (Android : voix de haute qualité, hors ligne d'abord ; navigateur : voix Natural, Neural, Google, Premium…), débit posé, lecture phrase par phrase.
- Lecture correcte des sigles (ADN, PIB, UE…), siècles et rois (XVIIe siècle, Louis XIV), ordinaux, dates, fractions, unités (km², °C, km/h…) et symboles.
- Réglages > Son : voix par langue avec « Écouter un exemple », vitesse, hauteur ; aide pour installer une voix plus naturelle (affichée une fois si l'appareil n'a que des voix de qualité standard).

---

# Version 1.29 (versionCode 30)

**Toutes les langues sont terminées : catalan, créole et LSF complets de la 5e à la Terminale** (fin du lot 10).

- Catalan, 36 chapitres : programme de catalan (BO n° 21 du 21 mai 2026, annexes 7 et 8). Sixième axe propre : le catalan parmi les langues du monde (5e), parmi les langues de France (4e), variations de la langue (3e), langue vivante contemporaine (2nde), parmi les langues romanes (1re), langue écrite depuis le Moyen Âge (Terminale).
- Créole, 36 chapitres : programme de créole guadeloupéen (même BO, annexes 11 et 12), exemples en créole guadeloupéen. Sixième axe : présence du créole dans le monde, langues régionales enseignées, créoles d'outre-mer, Louisiane, Mascareignes, Haïti.
- LSF, 36 chapitres : programme de LSF au collège (BO n° 29 du 16 juillet 2009 : description, information, argumentation, grammaire spatiale, culture sourde) et programme de LSF langue seconde au lycée (BO n° 32 du 27 août 2020, annexe 2 : « L'art de vivre ensemble », « Gestes fondateurs et mondes en mouvement », étude de la langue). Les signes sont notés en gloses (majuscules) ; les fiches expliquent la langue et sa culture, elles ne remplacent pas la pratique signée.
- Ces trois langues sont désormais proposées à partir de la 5e.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.28 (versionCode 29)

**Langues régionales : breton, basque, corse et occitan complets de la 5e à la Terminale** (lot 10).

- Programmes de langues vivantes régionales (BO n° 21 du 21 mai 2026) : annexes 5-6 (breton), 3-4 (basque), 9-10 (corse), 22-23 (occitan). Un chapitre par axe culturel, avec le sixième axe propre à chaque langue.
- Breton, basque, corse, occitan : 36 chapitres chacun (5e → Terminale), soit 144 chapitres ; ces langues sont désormais proposées à partir de la 5e.
- Occitan (exemples en languedocien, graphie classique) : se présenter, quotidien et fêtes, Calandreta, Joan de l'Ors et le Drac, vidas, espace occitan et langues sœurs ; sports traditionnels, chemins de mémoire, capitales occitanes, canal du Midi, troubadours, langues de France ; fin'amor, métiers, croisade et migrations, médias, résistances et renaissances, variétés ; toponymie et patronymie, monde roman ; diglossie, sirventés, parcs naturels, reconnaissance de la langue ; Oradour, mythes fondateurs, traduction, numérique, diaspora.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé. Restent à venir : catalan, créole, LSF.

---

# Version 1.27 (versionCode 28)

**Grec ancien : seconde et première, 12 chapitres** (lot 10).

- Programme de l'enseignement optionnel de langues et cultures de l'Antiquité (BO spécial n° 1 du 22 janvier 2019) : les objets d'étude, communs au latin et au grec, sont traités ici avec des contenus grecs, sans reprendre les exemples du latin.
- 2nde : L'homme et l'animal (Épiméthée et Prométhée, Aristote, Circé, Argos, Ésope) ; L'Homme et le divin (Delphes, la Pythie, Héraclès, l'hubris, Niobé, Charon) ; Soi-même et l'autre (le barbare, Hérodote, la xenia, Polyphème, Médée, Diogène) ; Méditerranée : voyager, explorer, découvrir (Odyssée, Argonautes, colonies grecques, Pythéas).
- 2nde, langue (liste officielle) : 3e déclinaison (κόραξ, δαίμων, σῶμα), adjectifs de 2e classe, πᾶς, μέγας, πολύς, comparatif et superlatif, pronoms personnels ; futur et aoriste sigmatiques, aoriste thématique, aoristes usuels, présent moyen-passif, participe présent.
- 1re : Vivre dans la cité (agora, Héliée, misthos, liturgies) ; Les dieux dans la cité (Panathénées, sacrifice, Éleusis, Asclépios) ; Masculin, féminin (Antigone, Lysistrata, Sappho, Andromaque) ; Méditerranée : conflits, influences et échanges (Troie, koinè, Alexandrie, Septante, pierre de Rosette).
- 1re, langue (liste officielle) : parfait, οἶδα, φημί ; τεῖχος, πόλις, βασιλεύς, ἀληθής ; négations οὐ et μή, complément d'agent, participe apposé, participe aoriste, substantivation, τίς / τις, relatif ὅς.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.26 (versionCode 27)

**Grec ancien : collège complet (5e, 4e, 3e), 18 chapitres** (lot 10).

- Programme d'enseignement de complément de langues et cultures de l'Antiquité, cycle 4 (arrêté du 8 février 2016, BO n° 11 du 17 mars 2016).
- 5e : l'alphabet grec ; lire le grec (esprits, accents, diphtongues, ponctuation) ; les mots grecs dans le français ; légendes de fondation (Athéna et Poséidon, Thésée, Cadmos, Marseille) ; les dieux grecs et leurs noms romains ; jeux, théâtre et fêtes.
- 4e : une langue à déclinaison (cinq cas) ; l'article ὁ, ἡ, τό ; le verbe εἰμί et la phrase simple ; l'éducation (la paideia) ; maîtres et esclaves, assemblées et votes ; puissances terrestres et maritimes (hoplites et trières).
- 3e : les 1re et 2e déclinaisons ; le présent et l'imparfait des verbes en -ω ; Minoens et Mycéniens ; Athènes et Sparte ; des guerres médiques à Alexandre ; Socrate, Périclès, Démosthène.
- Le plan du lycée (2nde → Terminale) est en place ; ses chapitres arrivent dans les prochaines versions.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.25 (versionCode 26)

**Polonais complet : 5e → Terminale, 36 chapitres** (lot 10).

- Collège (5e-3e), 18 nouveaux chapitres : le BO n° 22 du 29 mai 2025 ne publie pas de programme de polonais pour le collège ; les contenus sont construits à partir du cadre commun des langues à faible diffusion (même BO, annexe 24 : axes culturels du cycle 4) et du CECRL (A1 → A2), et rien n'est présenté comme un programme officiel propre au polonais.
- Langue : alphabet et prononciation (ą, ę, ł, ó, ż, sz, cz, rz), być et mieć, genre des noms, accord de l'adjectif, verbes en -ać, iść / jechać, locatif, instrumental (transports, métiers), accusatif et génitif après la négation, passé accordé au genre, futur avec będę, vocatif dans les lettres, impératif.
- Culture, sans reprendre les thèmes déjà traités au lycée : légendes (Lech, Czech et Rus, Pan Twardowski, Wars et Sawa, les chevreaux de Poznań), symboles de la Pologne, sportifs, Strzelecki et Joseph Conrad, Cracovie et le hejnał, inventeurs (Łukasiewicz, Funk, Rejewski et Enigma), arts (wycinanki, Matejko, Moniuszko, Szymborska), Gdańsk et la Baltique, Łódź, Mazurie et Wieliczka, Kościuszko, Janusz Korczak, le scoutisme, Copernic et Toruń.
- Correction : 36 rappels de cours (latin et polonais) qui laissaient deviner la réponse ont été remplacés.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.24 (versionCode 25)

**Latin complet : 5e → Terminale, 36 chapitres, et un entraînement latin enrichi** (lot 10).

- Collège : programme d'enseignement de complément de langues et cultures de l'Antiquité (arrêté du 8 février 2016, BO n° 11 du 17 mars 2016). Prononciation, les cas et leurs fonctions, les cinq déclinaisons, les adjectifs, présent, imparfait et parfait, sum et ses composés ; civilisation : origines de Rome, famille, République, religion, César et Auguste, Empire et Gaule, vie quotidienne, étymologie.
- Lycée : programme de l'enseignement optionnel de langues et cultures de l'Antiquité (BO spécial n° 1 du 22 janvier 2019) : les quatre objets d'étude de chaque année (2nde : L'homme et l'animal, L'Homme et le divin, Soi-même et l'autre, Méditerranée : voyager, explorer, découvrir ; 1re : Vivre dans la cité, Les dieux dans la cité, Masculin, féminin, Méditerranée : conflits, influences et échanges ; Terminale : Leçons de sagesse antique, Comprendre le monde, Inventer, créer, fabriquer, produire, Méditerranée : présence des mondes antiques).
- Langue au lycée : subjonctif et impératif, proposition infinitive, relative et ablatif absolu (2nde) ; passif et verbes déponents, participe, gérondif et adjectif verbal (1re) ; en Terminale, deux chapitres de méthode (traduire une phrase latine ; César, Cicéron, Virgile, Ovide présentés avec nos mots).
- Entraînement latin : 93 mots de plus (près de 250 au total) ; d'autres noms sur chaque modèle de déclinaison, y compris la 3e neutre (tempus, nomen, flumen, caput, litus), la 4e (exercitus, fructus) et la 5e (dies). Correction : l'accusatif singulier des neutres de la 3e déclinaison est bien identique au nominatif, et la consigne écrit « l'ablatif », « l'accusatif ».
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.23 (versionCode 24)

**Turc complet : 5e → Terminale, 36 chapitres, et un entraînement turc** (lot 10).

- Contenus construits à partir du cadre commun des langues à faible diffusion (BO n° 22 du 29 mai 2025, annexes 24 et 25) et du CECRL : il n'existe pas de programme officiel propre au turc, et rien n'est présenté comme tel.
- Collège (A1 → A2) : alphabet et prononciation (ç, ğ, ı, ö, ş, ü), salutations, se présenter, nombres, date et heure, couleurs, famille, école, maison, nourriture ; harmonie vocalique, pluriel -ler/-lar, possessifs, présent en -iyor, négation, questions avec mi.
- Lycée (A2 → B1) : cas (accusatif, datif, locatif, ablatif), passé en -di et en -miş, futur en -ecek, aoriste, comparaison, phrases plus longues ; voyages, loisirs, environnement, médias, Istanbul et la Turquie, littérature et chansons (présentées avec nos mots, sans paroles recopiées).
- Entraînement : 300 mots courants (QCM dans les deux sens, écriture, écoute, dictée, images) et un mode « Les suffixes » (pluriel, locatif, ablatif, datif, particule mi, possessif « mon »), avec les formes calculées par l'harmonie vocalique ; les mots à exception sont écartés.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.22 (versionCode 23)

**Néerlandais complet (5e → Terminale, 36 chapitres) et polonais complet (2de → Terminale, 18 chapitres)** (lot 10, sixième et septième langues).

- Néerlandais : programme du BO n° 22 du 29 mai 2025 (annexes 17 et 18), un chapitre par axe, avec les sixièmes axes propres au néerlandais : le rapport au corps et à la santé (5e), chez soi ailleurs (4e), le réel imaginaire (3e), symboles et sentiments nationaux (2nde), la création de richesses (1re), les choix de vie (Terminale). Pays-Bas, Flandre et Suriname.
- Polonais : programme du BO n° 22 du 29 mai 2025 (annexe 19). Ce BO ne publie un programme de polonais que pour le lycée : le polonais est donc proposé de la 2de à la Terminale. Sixièmes axes : société polonaise et engagement(s) individuel(s) (2nde), passé polonais et formes de commémoration (1re), nature et art (Terminale).
- Sujets sensibles (colonisation et esclavage, Shoah, relations polono-juives, Katyń, débats de société) présentés de façon factuelle.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.21 (versionCode 22)

**Japonais complet : 5e → Terminale, 36 chapitres** (lot 10, cinquième langue).

- Programme de japonais du BO n° 22 du 29 mai 2025 (annexes 15 et 16), un chapitre par axe, avec les sixièmes axes propres au japonais : Kantō et Kansai (5e), mangas et anime (4e), les diasporas au Japon (3e), le Japon des régions (2nde), les Japonais face aux catastrophes (1re), d'Edo à Meiji (Terminale).
- Écriture japonaise (hiragana, katakana, kanji) avec lecture en rōmaji ; sujets historiques et sensibles (bombardements atomiques, colonisation de la Corée, frontières contestées, Fukushima) présentés de façon factuelle.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.20 (versionCode 21)

**Hébreu complet : 5e → Terminale, 36 chapitres** (lot 10, quatrième langue).

- Programme d'hébreu du BO n° 22 du 29 mai 2025 (annexes 11 et 12), un chapitre par axe, avec les sixièmes axes propres à l'hébreu : Tel Aviv-Jaffa et la plaine côtière (5e), Haïfa et le Nord (4e), Jérusalem (3e), Nation et État (2nde), la Shoah – un passé toujours présent (1re), les défis d'Israël de 1948 à nos jours (Terminale).
- Écriture hébraïque (de droite à gauche, bien isolée dans les phrases en français) avec translittération ; sujets sensibles (conflit israélo-arabe, 7 octobre 2023, guerre à Gaza, réforme judiciaire) présentés de façon factuelle.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.19 (versionCode 20)

**Russe complet : 5e → Terminale, 36 chapitres** (lot 10, troisième langue).

- Programme de russe du BO n° 22 du 29 mai 2025 (annexes 22 et 23), un chapitre par axe, avec les sixièmes axes propres au russe : la Russie, lieu d'échanges (5e), la Russie impériale (4e), le monde soviétique (3e), Russie-Europe (2nde), l'URSS et sa culture commune (1re), la Russie face aux défis du XXIe siècle (Terminale).
- Alphabet cyrillique avec translittération ; sujets récents (Crimée 2014, guerre en Ukraine depuis 2022, censure) présentés de façon factuelle.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé.

---

# Version 1.18 (versionCode 19)

**Chinois complet : CP → Terminale, 68 chapitres** (lot 10, deuxième langue).

- École (CP → CM2) : programmes de langues vivantes du BO n° 12 du 19 mars 2026 ; caractères simplifiés avec pinyin et tons, premiers caractères, fêtes et repères culturels.
- Collège et lycée : programme de chinois du BO n° 22 du 29 mai 2025 (annexes 7 et 8), un chapitre par axe, avec les sixièmes axes propres au chinois : les quartiers chinois dans le monde (5e), Singapour (4e), Taïwan (3e), le monde sinophone (2nde), identités taïwanaises (1re), la Chine et le monde (Terminale). Les sujets sensibles sont présentés de façon factuelle.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Rien d'autre n'a changé : fiches, tests, entraînements, Jeu des lettres, voix et progression conservés.

---

# Version 1.17 (versionCode 18)

**Arabe complet : CP → Terminale, 68 chapitres** (lot 10, première langue).

- École (CP → CM2) : programmes de langues vivantes du BO n° 12 du 19 mars 2026 ; arabe moderne standard avec translittération, alphabet, racines, fêtes et repères culturels.
- Collège et lycée : programme d'arabe du BO n° 22 du 29 mai 2025 (annexes 5 et 6), un chapitre par axe culturel, avec les sixièmes axes propres à l'arabe : Maghreb (5e), Égypte et Soudan (4e), Liban et Syrie (3e), Péninsule arabique (2nde), trois pays du Maghreb (1re), Égypte et Liban (Terminale).
- Affichage : les passages en arabe insérés dans une phrase française sont isolés (Unicode) pour garder le bon ordre de lecture.
- 15 questions par chapitre, fiche complète, audit : 0 erreur.
- Latin : en attente du texte officiel (le site du ministère refuse le téléchargement automatique).
- Rien d'autre n'a changé : fiches, tests, entraînements, Jeu des lettres, voix et progression conservés.

---

# Version 1.16 (versionCode 17)

**Portugais complet : CP → Terminale, 68 chapitres** (programmes de langues vivantes, BO n° 22 du 29 mai 2025, annexes 20 et 21).

- Lycée : 2nde, 1re et Terminale suivent les axes officiels du programme de portugais, avec les objets d'étude de l'annexe (Pessoa et ses hétéronymes, quilombos, Macao, Pantanal, anthropophagie, Sousa Mendes, Chico Mendes, Lisbonne 1755, Cais do Valongo, guerre coloniale, Saramago…).
- Portugais européen, variantes brésiliennes signalées.
- 15 questions par chapitre (5 faciles, 6 moyennes, 4 difficiles), fiche de cours complète, aucun doublon (audit : 0 erreur).
- Rien d'autre n'a changé : fiches, tests, entraînements, Jeu des lettres, voix et progression conservés.

---

# Application éducative 1.15 — Lot 8c : italien du CP à la Terminale

## Fait
L'italien est entièrement rédigé : **68 chapitres**, du CP à la Terminale.
Chaque chapitre a une fiche de cours et un test de 15 questions (5 faciles, 6 moyennes, 4 difficiles).

- **École (CP → CM2)** : 28 chapitres. Saluer, compter, la famille, l'heure, Pinocchio, la Befana, découvrir l'Italie.
  - Niveau A1.
- **Collège (6e → 3e)** : 23 chapitres. Ce sont les axes culturels officiels, avec les objets d'étude du programme d'italien.
  - Exemples : commedia dell'arte, città ideale, Galilée, Sanremo, Slow Food, Libera.
  - Axes propres à l'italien : « Rome » (5e), « Florence » (4e), « Milan » (3e).
- **Lycée (2nde → Terminale)** : 18 chapitres, les 6 axes officiels de chaque classe.
  - Axes propres à l'italien : « La Renaissance », « Construction de l'Italie et avènement des Italiens », « De la République à l'Europe ».
- **Source** : programme d'italien du BO n° 22 du 29 mai 2025 (annexes 13 et 14), relu dans le texte.
  - Le titre de l'axe 2 de 5e a été aligné sur l'annexe d'italien : « Le quotidien : lieux, rythmes et saisons ».
- **Contrôle** :
  - 0 erreur sur 883 chapitres (13 245 questions).
  - Un rappel trop révélateur, vu sur les captures, a été corrigé.
- **Rien de cassé** : les tests de navigation, de réinitialisation et des anciens exercices passent sans erreur.
- **APK 1.15** (versionCode 16) : même clé (v1 + v2), aligné sur 4 octets, `resources.arsc` stocké sans compression.

## SUIVI
- Espagnol, allemand : CP → Terminale (68/68 chacun).
- **Italien : CP → Terminale (68/68).**

## Reste
- Portugais (même structure).
- Latin (vérification du programme en vigueur).
- Autres langues.

---

# Application éducative 1.14 — Lot 8b : allemand du CP à la Terminale

## Fait
L'allemand est entièrement rédigé : **68 chapitres**, du CP à la Terminale.
Chaque chapitre a une fiche de cours et un test de 15 questions (5 faciles, 6 moyennes, 4 difficiles).

- **École (CP → CM2)** : 28 chapitres. Saluer, compter, la famille, l'heure, raconter au passé, les contes de Grimm, les pays germanophones.
  - Niveau A1.
- **Collège (6e → 3e)** : 23 chapitres. Ce sont les axes culturels officiels de chaque classe.
  - Les objets d'étude proposés par le programme sont repris : Ampelmann, Mensch ärgere dich nicht, carnaval, Vereine, Hanse.
  - Axes propres à l'allemand : « 16 nuances d'Allemagne », « Suisse et Autriche », « Le monde franco-allemand ».
- **Lycée (2nde → Terminale)** : 18 chapitres, les 6 axes officiels de chaque classe.
  - Axes propres à l'allemand : « Les pays germanophones au carrefour de l'Europe », « L'Allemagne dans le monde », « Deutsch, Sprache der Dichter, Denker und Künstler ».
- **Source** : programme d'allemand du BO n° 22 du 29 mai 2025 (annexes 1 et 2). Il a été relu dans le texte ; la source est notée dans la matière.
- **Contrôle** :
  - 0 erreur sur 815 chapitres (12 225 questions).
  - Les rappels de cours ne donnent pas la réponse.
  - Aucune bonne réponse ni aucune notion n'apparaît deux fois dans un même test.
- **Rien de cassé** : les tests de navigation, de réinitialisation et des anciens exercices passent sans erreur.
- **APK 1.14** (versionCode 15) : même clé (v1 + v2), aligné sur 4 octets, `resources.arsc` stocké sans compression.

## SUIVI
- Toutes les matières déjà livrées restent complètes (voir 1.13).
- Espagnol : CP → Terminale (68/68).
- **Allemand : CP → Terminale (68/68).**

## Reste
- Italien et portugais (même structure).
- Latin (vérification du programme en vigueur).
- Autres langues.

---

# Application éducative 1.13 — Lot 8a : espagnol du CP à la Terminale

## Fait
L'espagnol est entièrement rédigé : **68 chapitres**, du CP à la Terminale.
Chaque chapitre a une fiche de cours et un test de 15 questions (5 faciles, 6 moyennes, 4 difficiles).

- **École (CP → CM2)** : 28 chapitres de communication, de lecture-écriture et de repères culturels du monde hispanique.
  - Niveau A1.
  - Exemples : saluer, se présenter, la journée, raconter au passé, comprendre un texte court.
- **Collège (6e → 3e)** : 23 chapitres. Ce sont les axes culturels officiels de chaque classe, avec leur intitulé exact.
  - 6e : 5 axes.
  - 5e → 3e : 6 axes, dont l'axe propre à l'espagnol (le Mexique, l'Andalousie, 1492).
- **Lycée (2nde → Terminale)** : 18 chapitres. Ce sont les 6 axes officiels de chaque classe.
  - Axes propres à l'espagnol : « L'Espagne au-delà des clichés », « L'espace andin, la colonne vertébrale de l'Amérique du Sud », « La richesse des métissages dans le monde hispanique ».
- **Source** : programmes de langues vivantes du BO n° 22 du 29 mai 2025 (arrêté du 5 mai 2025).
  - Les annexes officielles d'espagnol ont été relues dans le texte : axes, objets d'étude proposés et chiffres cités (nombre de locuteurs, 8 500 km pour les Andes, etc.).
  - La source est notée dans le champ programme de la matière.
- **Contrôle** :
  - 0 erreur sur 747 chapitres (11 205 questions).
  - Les rappels de cours ne donnent pas la réponse.
  - Aucune bonne réponse ni aucune notion n'apparaît deux fois dans un même test.
- **Rien de cassé** : fiches, tests, entraînements, Jeu des lettres, voix et clés de sauvegarde. Les tests de navigation et de réinitialisation ont été repassés sans erreur.
- **APK 1.13** (versionCode 14) : signé avec la même clé (v1 + v2), aligné sur 4 octets, `resources.arsc` stocké sans compression.

## SUIVI
- Mathématiques : CP → Terminale, spécialités comprises.
- Français : CP → 1re.
- Histoire, géographie, EMC : CP → Terminale.
- Sciences et technologie : CP → 6e. Technologie : 5e → 3e.
- SVT et physique-chimie : 5e → Terminale.
- SNT ; enseignement scientifique 1re et Terminale.
- SES : 2nde → Terminale.
- Spécialités : HGGSP, NSI, HLP, SI, LLCER anglais (1re et Terminale).
- Options : DGEMC.
- Philosophie : 17/17.
- Anglais : CP → Terminale.
- **Espagnol : CP → Terminale (68/68).**

## Reste
- Lot 8b : allemand. Lot 8c : italien. Lot 8d : portugais. Même structure que l'espagnol.
- Lot 8e : latin, de la 5e à la Terminale. Le programme officiel en vigueur sera vérifié avant rédaction.
- Lot 10 : autres langues. Les annexes officielles sont déjà téléchargées.

---

# Application éducative 1.12 — Lot 7 : toutes les spécialités et la DGEMC

## Fait
Toutes les spécialités de 1re et de Terminale sont désormais couvertes, ainsi que l'option DGEMC.
Chaque chapitre a une fiche de cours et un test de 15 questions (5 faciles, 6 moyennes, 4 difficiles).

- **Mathématiques** (livrées en 1.11) : 10 chapitres de spécialité en 1re et 10 en Terminale.
- **Physique-chimie** : 11 chapitres en 1re, 13 en Terminale.
  - Source : programmes de 2019 (BO spécial n° 1 du 22 janvier 2019 et BO spécial n° 8 du 25 juillet 2019), toujours en vigueur.
- **SVT** : 9 chapitres en 1re, 10 en Terminale.
  - Source : programmes de 2019.
- **SES** : 12 chapitres en 1re, 12 en Terminale, soit une question du programme par chapitre, avec son intitulé officiel.
  - Source : programmes de 2019.
- **HGGSP** : les 5 thèmes de 1re et les 6 thèmes de Terminale.
  - Source : programmes de 2019.
- **NSI** : 10 chapitres en 1re, 10 en Terminale.
  - Contenu : représentation des données, Web, réseaux, Python, algorithmique, structures de données, bases de données, SQL, sécurité, récursivité.
- **HLP** : les 6 entrées de 1re (« Les pouvoirs de la parole », « Les représentations du monde ») et les 6 de Terminale (« La recherche de soi », « L'humanité en question »).
  - Les fiches suivent le format de la philosophie.
- **Sciences de l'ingénieur** : 8 chapitres en 1re, 7 en Terminale.
  - Répartition selon les indications « 1e » et « Tale » du programme officiel (BO spécial n° 1 du 22 janvier 2019), relu dans le texte.
- **LLCER anglais** : les thématiques « Imaginaires » et « Rencontres » en 1re ; « Arts et débats d'idées », « Expression et construction de soi », « Voyages, territoires, frontières » en Terminale.
  - Les listes d'œuvres des programmes limitatifs, renouvelées régulièrement, ne sont pas reproduites.
- **DGEMC** (option de Terminale) : l'introduction et les 8 thèmes du programme.
  - Source : BO spécial n° 8 du 25 juillet 2019, modifié au JORF du 4 mai 2022, relu dans le texte.
- **Correction d'affichage** : dans la SNT et la NSI, les exemples de balises HTML (`<p>`, `<a>`…) étaient invisibles à l'écran. Ils s'affichent maintenant.
- **Contrôle** :
  - 0 erreur sur 679 chapitres (10 185 questions).
  - Les rappels de cours ne donnent pas la réponse.
  - Aucune bonne réponse ni aucune notion n'apparaît deux fois dans un même test.
- **Rien de cassé** : fiches, tests, entraînements, Jeu des lettres, voix et clés de sauvegarde. Les tests de navigation et de réinitialisation ont été repassés sans erreur.
- **APK 1.12** (versionCode 13) : signé avec la même clé (v1 + v2), aligné sur 4 octets, `resources.arsc` stocké sans compression.

## SUIVI
- Mathématiques : CP → Terminale, spécialités comprises.
- Français : CP → 1re.
- Histoire, géographie, EMC : CP → Terminale.
- Sciences et technologie : CP → 6e. Technologie : 5e → 3e.
- SVT et physique-chimie : 5e → Terminale.
- SNT ; enseignement scientifique 1re et Terminale.
- SES : 2nde → Terminale.
- Spécialités : HGGSP, NSI, HLP, SI, LLCER anglais (1re et Terminale).
- Options : DGEMC.
- Philosophie : 17/17.
- Anglais : CP → Terminale.

## Reste
- Lot 8 : espagnol, allemand, italien, portugais, latin.
- Lot 10 : autres langues.
