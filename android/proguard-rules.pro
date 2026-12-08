# R8 renomme et réduit le code natif en release. On ne garde EN CLAIR que les classes
# dont le nom est imposé de l'extérieur ; toutes les autres (Coffre, EcoleBridge, EntConnexion,
# Notifs, Planif, EcoleRequete…) sont renommées en noms courts illisibles.

# 1) Points d'entrée déclarés dans AndroidManifest.xml (le système les instancie par leur nom).
-keep class fr.jeuxcpterminale.app.MainActivity { *; }
-keep class fr.jeuxcpterminale.app.AlarmeRecepteur { *; }

# 2) Classes chargées par réflexion via Class.forName("...") : leur nom doit rester exact.
#    (MainActivity → OcrBridge, QrScanner ; Notifs → SyncWorker.programmer ; WorkManager → SyncWorker)
-keep class fr.jeuxcpterminale.app.OcrBridge { *; }
-keep class fr.jeuxcpterminale.app.QrScanner { *; }
-keep class fr.jeuxcpterminale.app.SyncWorker { *; }

# 3) Pour TOUTES les classes de l'appli (même renommées) : conserver les méthodes appelées
#    depuis JavaScript (ponts WebView). Le nom de binding (ex. "AndroidEcole") est une chaîne,
#    il n'est pas affecté ; seuls les noms des méthodes @JavascriptInterface doivent survivre.
-keepclassmembers class fr.jeuxcpterminale.app.** { @android.webkit.JavascriptInterface <methods>; }

# 4) Voix neuronale embarquée : sherpa-onnx s'appelle par JNI (noms de classes/méthodes imposés).
-keep class com.k2fsa.sherpa.onnx.** { *; }
-keep class fr.jeuxcpterminale.app.VoixBridge { *; }

# Les bibliothèques (ML Kit, WorkManager, Play services, keyring) fournissent leurs propres règles.
