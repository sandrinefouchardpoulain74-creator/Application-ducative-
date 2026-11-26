; =====================================================================
;  « Installer-Application-educative.exe » : petit installateur façon Chrome.
;  Au double-clic : il télécharge la dernière version de l'Application éducative depuis GitHub,
;  vérifie le fichier (empreinte SHA-256 publiée avec la version), l'installe et l'ouvre.
;  Construit par le workflow Windows (makensis) ; aucun droit administrateur.
; =====================================================================
Unicode true
!include "MUI2.nsh"

!define DEPOT "https://github.com/sandrinefouchardpoulain74-creator/Application-ducative-/releases/latest/download"
!define APPLI "application-educative-windows.exe"

Name "Application éducative"
Caption "Installer Application éducative"
OutFile "Installer-Application-educative.exe"
RequestExecutionLevel user
ShowInstDetails show
BrandingText "Application éducative · logiciel libre (GPL-3.0)"

!define MUI_ICON "icone.ico"
!define MUI_INSTFILESPAGE_FINISHHEADER_TEXT "Application éducative est installée"
!define MUI_INSTFILESPAGE_FINISHHEADER_SUBTEXT "Tu la trouveras dans le menu Démarrer."
!define MUI_FINISHPAGE_TITLE "C'est prêt !"
!define MUI_FINISHPAGE_TEXT "Application éducative est installée sur cet ordinateur.$\r$\n$\r$\nTu la retrouveras dans le menu Démarrer."
!define MUI_FINISHPAGE_RUN "$LOCALAPPDATA\Application éducative\application-educative.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Ouvrir Application éducative"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_LANGUAGE "French"

Section "Installer"
  SetDetailsPrint both
  InitPluginsDir

  DetailPrint "Téléchargement de la dernière version…"
  ; PowerShell (présent sur Windows 10 et 11) télécharge en HTTPS
  nsExec::ExecToLog `powershell -NoProfile -ExecutionPolicy Bypass -Command "$$ProgressPreference='SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -UseBasicParsing -Uri '${DEPOT}/${APPLI}' -OutFile '$PLUGINSDIR\appli.exe'; Invoke-WebRequest -UseBasicParsing -Uri '${DEPOT}/${APPLI}.sha256' -OutFile '$PLUGINSDIR\appli.sha256'"`
  Pop $0
  StrCmp $0 "0" +3
    MessageBox MB_ICONSTOP "Le téléchargement n'a pas abouti. Vérifie ta connexion Internet, puis relance l'installation."
    Abort

  DetailPrint "Vérification du fichier…"
  nsExec::ExecToLog `powershell -NoProfile -ExecutionPolicy Bypass -Command "$$h=(Get-FileHash -Algorithm SHA256 '$PLUGINSDIR\appli.exe').Hash.ToLower(); $$e=((Get-Content '$PLUGINSDIR\appli.sha256' -Raw).Trim() -split '\s+')[0].ToLower(); if ($$h -eq $$e) { exit 0 } else { exit 1 }"`
  Pop $0
  StrCmp $0 "0" +3
    MessageBox MB_ICONSTOP "Le fichier téléchargé est abîmé ou ne correspond pas à la version officielle. Relance l'installation."
    Abort

  DetailPrint "Installation…"
  ExecWait `"$PLUGINSDIR\appli.exe" /S` $0
  StrCmp $0 "0" +3
    MessageBox MB_ICONSTOP "L'installation n'a pas abouti (code $0)."
    Abort

  DetailPrint "Terminé."
SectionEnd
