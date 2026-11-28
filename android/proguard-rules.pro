# Conserver tout le code de l'appli : il est petit et exposé à JavaScript (ponts WebView, Class.forName).
-keep class fr.jeuxcpterminale.app.** { *; }
-keepclassmembers class fr.jeuxcpterminale.app.** { @android.webkit.JavascriptInterface <methods>; }
# Les bibliothèques (ML Kit, WorkManager, Play services, keyring) fournissent leurs propres règles.
