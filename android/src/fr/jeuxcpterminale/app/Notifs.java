package fr.jeuxcpterminale.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/** Notifications de l'onglet École (canal « École »). Toucher une notification ouvre l'appli sur l'onglet École ou sur la Révision. */
public final class Notifs {
    static final String CANAL = "ecole";
    static final String CANAL_COURS = "cours";     // notification « en cours » (ongoing), canal séparé : désactivable à part
    static final int ID_PENDANT = 0x7C0;           // identifiant fixe de la notification pendant le cours
    private Notifs() { }

    static boolean autorisees(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        return Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled();
    }

    static void afficherListe(Context c, String liste) {
        try {
            JSONArray l = new JSONArray(liste);
            for (int i = 0; i < l.length(); i++) {
                JSONObject o = l.getJSONObject(i);
                afficher(c, o.optString("titre"), o.optString("texte"), o.optString("action", "ecole"), o.optString("bouton", ""));
            }
        } catch (Exception e) { /* liste invalide : rien */ }
    }

    static void afficher(Context c, String titre, String texte, String action, String bouton) {
        if (!autorisees(c)) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL) == null) {
            NotificationChannel ch = new NotificationChannel(CANAL, "École (Pronote)", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Rappels du soir, évaluations, notes et changements d'emploi du temps");
            nm.createNotificationChannel(ch);
        }
        int id = (titre + texte).hashCode();
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_notif).setContentTitle(titre).setContentText(texte).setAutoCancel(true)
            .setStyle(new Notification.BigTextStyle().bigText(texte)).setContentIntent(ouvrir(c, "ecole", id));
        if (bouton != null && !bouton.isEmpty()) b.addAction(new Notification.Action.Builder(null, bouton, ouvrir(c, action, id + 1)).build());
        else if (action != null && !action.equals("ecole")) b.setContentIntent(ouvrir(c, action, id));
        nm.notify(id, b.build());
    }

    static PendingIntent ouvrir(Context c, String action, int code) {
        Intent i = new Intent(c, MainActivity.class).putExtra("ecole_action", action)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, code, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0));
    }

    /** Notification « en cours » (ongoing) : reste affichée pendant l'heure de cours, canal séparé « Pendant le cours »,
     *  faible importance (sans son), mise à jour chaque minute par CoursNotif. */
    static void pendant(Context c, String titre, String texte) {
        if (!autorisees(c)) return;
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL_COURS) == null) {
            NotificationChannel ch = new NotificationChannel(CANAL_COURS, "Pendant le cours", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("Affiche le cours en cours et le temps restant ; désactivable ici sans couper les autres rappels");
            nm.createNotificationChannel(ch);
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL_COURS) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_notif).setContentTitle(titre).setContentText(texte).setOngoing(true)
            .setOnlyAlertOnce(true).setContentIntent(ouvrir(c, "ecole", ID_PENDANT));
        if (Build.VERSION.SDK_INT >= 21) b.setVisibility(Notification.VISIBILITY_PUBLIC);
        nm.notify(ID_PENDANT, b.build());
    }

    static void annulerPendant(Context c) {
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ID_PENDANT);
    }

    /** Active ou arrête la synchronisation en arrière-plan (SyncWorker, WorkManager : présent seulement dans l'APK Gradle). */
    static void synchro(Context c, boolean active) {
        try { Class.forName("fr.jeuxcpterminale.app.SyncWorker").getDeclaredMethod("programmer", Context.class, boolean.class).invoke(null, c, active); }
        catch (Throwable t) { /* pas de WorkManager : les données s'actualisent à l'ouverture de l'onglet */ }
    }

    /** « Se déconnecter et tout effacer » : plus de rappel, plus de synchronisation, notifications retirées. */
    static void annulerTout(Context c) {
        Planif.annuler(c);
        CoursNotif.annuler(c);
        synchro(c, false);
        ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).cancelAll();
    }
}
