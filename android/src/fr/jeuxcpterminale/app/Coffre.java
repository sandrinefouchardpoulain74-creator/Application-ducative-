package fr.jeuxcpterminale.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;

import java.security.KeyStore;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/** Coffre de l'onglet École : AES-GCM, clé gardée dans l'Android Keystore (Android 6+). */
public final class Coffre {
    private static final String CLE = "ecole-coffre";
    private Coffre() { }

    static boolean disponible() { return Build.VERSION.SDK_INT >= 23; }

    static boolean sauver(Context c, String nom, String valeur) {
        if (!disponible()) return false;
        try {
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.ENCRYPT_MODE, cle());
            byte[] iv = ci.getIV(), ct = ci.doFinal(valeur.getBytes("UTF-8"));
            byte[] tout = new byte[iv.length + ct.length];
            System.arraycopy(iv, 0, tout, 0, iv.length);
            System.arraycopy(ct, 0, tout, iv.length, ct.length);
            prefs(c).edit().putString(nom, Base64.encodeToString(tout, Base64.NO_WRAP)).apply();
            return true;
        } catch (Exception e) { return false; }
    }

    static String lire(Context c, String nom) {
        if (!disponible()) return "";
        try {
            String v = prefs(c).getString(nom, null);
            if (v == null) return "";
            byte[] tout = Base64.decode(v, Base64.NO_WRAP);
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.DECRYPT_MODE, cle(), new GCMParameterSpec(128, tout, 0, 12));
            return new String(ci.doFinal(tout, 12, tout.length - 12), "UTF-8");
        } catch (Exception e) { return ""; }
    }

    static void effacerTout(Context c) {
        prefs(c).edit().clear().apply();
        c.getSharedPreferences("ecole-notifs", Context.MODE_PRIVATE).edit().clear().apply();
        if (disponible()) {
            try { KeyStore ks = KeyStore.getInstance("AndroidKeyStore"); ks.load(null); ks.deleteEntry(CLE); } catch (Exception e) { /* rien */ }
        }
    }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("ecole", Context.MODE_PRIVATE); }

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
