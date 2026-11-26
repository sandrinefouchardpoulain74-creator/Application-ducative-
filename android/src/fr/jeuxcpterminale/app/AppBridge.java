package fr.jeuxcpterminale.app;

import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.webkit.JavascriptInterface;

import java.security.MessageDigest;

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

    /** Empreinte SHA-256 (hexadécimal) du certificat qui a signé l'APK installé : la page la compare à celle de la clé officielle. */
    @JavascriptInterface
    public String signature() {
        try {
            PackageManager pm = a.getPackageManager();
            Signature[] sigs;
            if (Build.VERSION.SDK_INT >= 28) {
                PackageInfo pi = pm.getPackageInfo(a.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                sigs = pi.signingInfo.getApkContentsSigners();
            } else {
                @SuppressWarnings("deprecation") PackageInfo pi = pm.getPackageInfo(a.getPackageName(), PackageManager.GET_SIGNATURES);
                sigs = pi.signatures;
            }
            if (sigs == null || sigs.length == 0) return "";
            byte[] d = MessageDigest.getInstance("SHA-256").digest(sigs[0].toByteArray());
            StringBuilder b = new StringBuilder();
            for (byte x : d) b.append(String.format("%02x", x));
            return b.toString();
        } catch (Exception e) { return ""; }
    }
}
