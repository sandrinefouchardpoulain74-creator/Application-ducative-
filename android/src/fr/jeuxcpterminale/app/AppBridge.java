package fr.jeuxcpterminale.app;

import android.webkit.JavascriptInterface;

/**
 * Objet « AndroidApp » visible depuis JavaScript : la page demande la couleur des barres système
 * pour qu'elles suivent le thème (clair, sombre ou automatique) choisi dans Réglages.
 */
public final class AppBridge {
    private final MainActivity a;

    public AppBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public void setBars(String statusColor, boolean lightStatus, String navColor, boolean lightNav) {
        a.runOnUiThread(new BarsTask(a, statusColor, lightStatus, navColor, lightNav));
    }

    @JavascriptInterface
    public String version() { return a.versionName(); }
}
