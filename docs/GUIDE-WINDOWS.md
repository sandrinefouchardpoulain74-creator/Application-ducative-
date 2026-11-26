# Version Windows : installer, avertissement SmartScreen et signature

L'installateur `application-educative-<version>-windows.exe` est construit par GitHub (workflow **Windows**,
Tauri 2) et joint à chaque Release publiée. Il s'installe pour l'utilisateur courant, sans droits
administrateur. L'appli fonctionne hors ligne ; elle utilise WebView2, déjà présent dans Windows 10 et 11
(sinon l'installateur le télécharge une fois).

## 1. Installer
1. Télécharge l'installateur depuis la Release GitHub.
2. Lance-le. Si Windows affiche « Windows a protégé votre ordinateur » (SmartScreen) :
   clique **Informations complémentaires**, puis **Exécuter quand même**.
3. L'appli apparaît dans le menu Démarrer : « Application éducative ».

## 2. Pourquoi cet avertissement ?
SmartScreen avertit pour tout programme **non signé** ou encore peu téléchargé. Ce n'est pas un virus :
c'est l'absence de signature numérique (une identité vérifiée de l'éditeur).

## 3. Options pour signer (et faire disparaître l'avertissement)
Prix indicatifs, à vérifier au moment d'acheter : ils changent souvent.

| Option | Prix indicatif | Ce que ça change | Points d'attention |
|---|---|---|---|
| Ne pas signer | gratuit | avertissement SmartScreen à l'installation | suffisant pour la famille ou une classe, avec la consigne du § 1 |
| Microsoft Store | inscription gratuite pour un particulier (à vérifier) | le Store signe et distribue l'appli : plus d'avertissement | compte développeur, validation par Microsoft, paquet MSIX à préparer |
| Azure Trusted Signing (« Artifact Signing ») | environ 10 $ par mois | signature reconnue par Microsoft, sans clé matérielle, intégrable au workflow | éligibilité limitée selon le pays et le statut (particulier / entreprise) : à vérifier |
| Certificat de signature de code « OV » | environ 200 à 400 € par an | signature à ton nom ; l'avertissement disparaît quand la réputation grandit | depuis 2023, la clé doit être sur une clé USB sécurisée ou un service cloud : plus compliqué à utiliser dans GitHub |
| Certificat « EV » | environ 300 à 600 € par an | identité vérifiée renforcée | ne supprime plus d'office l'avertissement SmartScreen ; peu utile ici |

Recommandation : rester **sans signature** pour l'instant (les élèves suivent le § 1) ; si l'appli doit être
largement diffusée sur Windows, viser le **Microsoft Store** (gratuit) ou **Azure Trusted Signing**.

Quelle que soit l'option, le certificat ou ses mots de passe se mettent dans les secrets GitHub,
jamais dans le dépôt.
