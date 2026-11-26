package fr.jeuxcpterminale.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Objet « AndroidEcole » (onglet École, Pronote via Pawnote-LTS) :
 *  - requete() : envoie une requête HTTPS directement du téléphone au serveur Pronote (pas de serveur intermédiaire) ;
 *  - coffre : identifiants et jetons chiffrés (AES-GCM) avec une clé gardée dans l'Android Keystore ;
 *  - effacerTout() : « Se déconnecter et tout effacer ».
 */
public final class EcoleBridge {
    private static final String CLE = "ecole-coffre";
    private final MainActivity a;

    public EcoleBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public void requete(String id, String methode, String url, String entetes, String corps, boolean suivre) {
        new Thread(new EcoleRequete(a, id, methode, url, entetes, corps, suivre)).start();
    }

    /** Position approximative pour chercher les établissements proches (autorisation demandée à ce moment-là). */
    @JavascriptInterface
    public void position(String id) { a.runOnUiThread(new EcolePositionLancement(a, id)); }

    @JavascriptInterface
    public boolean coffreDisponible() { return Build.VERSION.SDK_INT >= 23; }

    @JavascriptInterface
    public boolean sauver(String nom, String valeur) {
        if (Build.VERSION.SDK_INT < 23) return false;
        try {
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.ENCRYPT_MODE, cle());
            byte[] iv = c.getIV(), ct = c.doFinal(valeur.getBytes("UTF-8"));
            byte[] tout = new byte[iv.length + ct.length];
            System.arraycopy(iv, 0, tout, 0, iv.length);
            System.arraycopy(ct, 0, tout, iv.length, ct.length);
            prefs().edit().putString(nom, Base64.encodeToString(tout, Base64.NO_WRAP)).apply();
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public String lire(String nom) {
        if (Build.VERSION.SDK_INT < 23) return "";
        try {
            String v = prefs().getString(nom, null);
            if (v == null) return "";
            byte[] tout = Base64.decode(v, Base64.NO_WRAP);
            Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
            c.init(Cipher.DECRYPT_MODE, cle(), new GCMParameterSpec(128, tout, 0, 12));
            return new String(c.doFinal(tout, 12, tout.length - 12), "UTF-8");
        } catch (Exception e) { return ""; }
    }

    /** Se déconnecter et tout effacer : données chiffrées et clé du Keystore. */
    @JavascriptInterface
    public void effacerTout() {
        prefs().edit().clear().apply();
        if (Build.VERSION.SDK_INT >= 23) {
            try { KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null); ks.deleteEntry(CLE); } catch (Exception e) { /* rien à effacer */ }
        }
    }

    private SharedPreferences prefs() { return a.getSharedPreferences("ecole", Context.MODE_PRIVATE); }

    private static SecretKey cle() throws Exception {
        KeyStore ks = KeyStore.getInstance("AndroidKeyStore");
        ks.load(null);
        if (ks.containsAlias(CLE)) return ((KeyStore.SecretKeyEntry) ks.getEntry(CLE, null)).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore");
        g.init(new KeyGenParameterSpec.Builder(CLE, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
        return g.generateKey();
    }

}
