package fr.jeuxcpterminale.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Notification « en cours » (point 5) : pendant un cours, une notification ongoing affiche « matière · salle · fin dans X min »
 * et se met à jour chaque minute, même appli fermée. Aucun service de premier plan : une simple alarme qui se replanifie
 * toutes les minutes PENDANT le cours (setAndAllowWhileIdle : pas d'autorisation « alarme exacte », coût batterie minime —
 * rien entre les cours, et plus rien après le dernier cours du jour). La liste des cours est fournie par la page (coursPendant)
 * et gardée chiffrée dans le coffre. Désactivable dans Réglages › École, ou via le canal « Pendant le cours » d'Android.
 */
public final class CoursNotif {
    private CoursNotif() { }

    /** (Re)programme à partir de la config gardée : appelée quand la page envoie les cours ou au redémarrage du téléphone. */
    static void reprogrammer(Context c) { declencher(c); }

    /** Tout arrêter : plus d'alarme, notification retirée. */
    static void annuler(Context c) {
        ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).cancel(alarme(c));
        Notifs.annulerPendant(c);
    }

    /** Cœur : affiche/actualise la notification si un cours est en cours, sinon la retire, puis pose la prochaine alarme. */
    static void declencher(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        am.cancel(alarme(c));
        JSONObject cfg;
        try { cfg = new JSONObject(Coffre.lire(c, "cours_pendant")); } catch (Exception e) { Notifs.annulerPendant(c); return; }
        if (!cfg.optBoolean("on", false)) { Notifs.annulerPendant(c); return; }
        JSONArray cours = cfg.optJSONArray("cours"); if (cours == null) { Notifs.annulerPendant(c); return; }
        long now = System.currentTimeMillis(), prochainDebut = 0, finCours = 0;
        JSONObject enCours = null;
        for (int i = 0; i < cours.length(); i++) {
            JSONObject o = cours.optJSONObject(i); if (o == null) continue;
            long d = o.optLong("d"), f = o.optLong("f");
            if (d <= now && now < f) { enCours = o; finCours = f; }
            else if (d > now && (prochainDebut == 0 || d < prochainDebut)) prochainDebut = d;
        }
        if (enCours != null) {
            long resteMin = (finCours - now + 59999) / 60000;
            String salle = enCours.optString("s", "");
            String texte = (salle.isEmpty() ? "" : (salle.toLowerCase().startsWith("salle") ? salle : "Salle " + salle) + " · ")
                + (resteMin <= 1 ? "fin dans moins d'une minute" : "fin dans " + resteMin + " min");
            Notifs.pendant(c, enCours.optString("m", "Cours"), texte);
            // prochaine mise à jour : dans une minute, ou à la fin du cours si elle arrive avant
            poser(c, am, Math.min(now + 60000, finCours + 1000));
        } else {
            Notifs.annulerPendant(c);
            if (prochainDebut > now) poser(c, am, prochainDebut);   // réveil au début du prochain cours ; sinon plus rien aujourd'hui
        }
    }

    private static void poser(Context c, AlarmManager am, long quand) {
        if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, quand, alarme(c));
        else am.set(AlarmManager.RTC_WAKEUP, quand, alarme(c));
    }

    private static PendingIntent alarme(Context c) {
        Intent i = new Intent(c, CoursRecepteur.class);
        return PendingIntent.getBroadcast(c, 8, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }
}
