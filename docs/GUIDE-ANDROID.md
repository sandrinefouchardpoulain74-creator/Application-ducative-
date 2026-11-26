# Installer et diffuser l'APK Android

L'APK est construit par GitHub (workflow **APK**, avec Gradle), signé avec ta clé (schémas v1, v2 et v3),
puis joint à une Release. La clé et son mot de passe sont uniquement dans les secrets GitHub
(Settings > Secrets and variables > Actions : `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`),
jamais dans le dépôt. Le workflow vérifie à chaque fois que le certificat est toujours le même
(empreinte SHA-256 `973c2f88…7c38`) : sinon, les mises à jour ne pourraient pas s'installer par-dessus.

L'appli ne demande qu'une autorisation : Internet, utilisée uniquement par l'onglet École pour joindre le serveur Pronote de l'établissement. Elle n'envoie aucune donnée ailleurs.

## 1. Installer l'APK sur un téléphone
1. Sur le téléphone, ouvre la Release sur GitHub et télécharge `application-educative.apk`.
2. Ouvre le fichier. Android demande d'autoriser le navigateur (ou « Fichiers ») à installer des applis :
   **Paramètres > Autoriser cette source**, puis reviens en arrière.
3. Appuie sur **Installer**. Une mise à jour s'installe par-dessus sans perdre la progression.

## 2. Google Play Protect affiche « Appli bloquée » ou « Appli non sécurisée »
C'est l'avertissement habituel pour une appli installée en dehors du Play Store et encore peu connue de Google.
- Dans la fenêtre, touche **Plus de détails**, puis **Installer quand même**.
- Si Play Protect propose **Envoyer l'appli pour analyse**, accepte : cela aide Google à la reconnaître.
- À éviter : désactiver Play Protect pour tout le téléphone. Ce n'est pas nécessaire.
- Quand l'appli sera publiée sur le Play Store (voir § 4), cet avertissement disparaît.

## 3. Norton (ou un autre antivirus) signale l'APK
Un antivirus peut signaler à tort une appli récente et rare (« faux positif »).
1. Vérifie que le fichier vient bien de **ta** Release GitHub.
2. Optionnel : analyse le fichier sur virustotal.com (plusieurs antivirus à la fois).
3. Déclare le faux positif à Norton : site **submit.norton.com**, choix « faux positif » (False Positive),
   en joignant l'APK et le lien de la Release. Norton répond en général sous quelques jours.
4. En attendant, dans Norton : **Sécurité > Historique**, choisis l'élément, puis **Restaurer et exclure**.

## 4. Publier sur le Google Play Store (facultatif)
- **Compte développeur** Google Play Console : 25 $ une seule fois, avec vérification d'identité.
- **Format** : pour une nouvelle appli, Google demande un **Android App Bundle (.aab)**, pas un APK.
  Gradle le produit avec `cd android && gradle bundleRelease`.
- **Version d'Android visée** : Google impose une version récente (`targetSdk`). Vérifie le niveau
  demandé dans la Play Console au moment de publier ; l'appli vise aujourd'hui l'API 34.
- **Comptes personnels récents** : Google peut exiger un test fermé (plusieurs testeurs pendant
  plusieurs jours) avant la mise en production. Les conditions exactes sont affichées dans la Play Console.
- **Questionnaires** : « Sécurité des données » (réponse : aucune donnée collectée ni partagée),
  classification du contenu, public cible (enfants : règles « Familles » de Google).
- **Signature Play** : Google gère la clé de diffusion ; garde ta clé actuelle comme clé d'importation.

Les conditions du Play Store changent souvent : en cas de doute, la Play Console fait foi.
