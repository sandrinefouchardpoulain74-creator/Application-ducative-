package fr.jeuxcpterminale.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Rappels à heure fixe (soir, veille d'évaluation, 10 min avant un cours) : le plan est calculé par la page et gardé
 * chiffré ; une seule alarme est posée, pour le prochain rappel (setAndAllowWhileIdle : pas d'autorisation « alarme exacte »,
 * Android peut décaler de quelques minutes pour économiser la batterie).
 */
public final class Planif {
    private Planif() { }

    static void reprogrammer(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = alarme(c);
        am.cancel(pi);
        long prochain = prochain(c, System.currentTimeMillis());
        if (prochain <= 0) return;
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, prochain, pi);
        else am.set(AlarmManager.RTC_WAKEUP, prochain, pi);
    }

    static void annuler(Context c) { ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(alarme(c)); }

    /** Affiche les rappels arrivés à échéance (pas encore affichés, et pas trop anciens), puis pose l'alarme suivante. */
    static void declencher(Context c) {
        long now = System.currentTimeMillis();
        SharedPreferences p = c.getSharedPreferences("ecole-notifs", Context.MODE_PRIVATE);
        long dernier = p.getLong("dernier", 0);
        try {
            JSONArray l = new JSONObject(Coffre.lire(c, "plan")).getJSONArray("alarmes");
            long max = dernier;
            for (int i = 0; i < l.length(); i++) {
                JSONObject o = l.getJSONObject(i);
                long t = o.getLong("t");
                if (t > dernier && t <= now + 60000 && t > now - 45 * 60000) {
                    Notifs.afficher(c, o.optString("titre"), o.optString("texte"), o.optString("action", "ecole"), o.optString("bouton", ""));
                }
                if (t <= now + 60000 && t > max) max = t;
            }
            p.edit().putLong("dernier", max).apply();
        } catch (Exception e) { /* pas de plan */ }
        reprogrammer(c);
    }

    private static long prochain(Context c, long now) {
        long dernier = c.getSharedPreferences("ecole-notifs", Context.MODE_PRIVATE).getLong("dernier", 0), best = 0;
        try {
            JSONArray l = new JSONObject(Coffre.lire(c, "plan")).getJSONArray("alarmes");
            for (int i = 0; i < l.length(); i++) {
                long t = l.getJSONObject(i).getLong("t");
                if (t > now && t > dernier && (best == 0 || t < best)) best = t;
            }
        } catch (Exception e) { return 0; }
        return best;
    }

    private static PendingIntent alarme(Context c) {
        Intent i = new Intent(c, AlarmeRecepteur.class);
        return PendingIntent.getBroadcast(c, 7, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }
}
