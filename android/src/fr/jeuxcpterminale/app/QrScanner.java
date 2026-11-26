package fr.jeuxcpterminale.app;

import android.webkit.JavascriptInterface;

/**
 * Objet « AndroidQr » : scanne le QR code affiché par Pronote (ordinateur) avec le scanner de Google Play services.
 * Aucune autorisation caméra n'est demandée par l'appli : c'est Play services qui affiche l'écran de scan.
 * Construit seulement par Gradle (dépendance play-services-code-scanner).
 */
public final class QrScanner {
    private final MainActivity a;

    public QrScanner(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public void scanner(String id) {
        a.runOnUiThread(new QrLancement(a, id));
    }
}
