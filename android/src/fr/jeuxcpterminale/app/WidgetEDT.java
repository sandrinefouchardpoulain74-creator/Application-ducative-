package fr.jeuxcpterminale.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONObject;

/**
 * Widget écran d'accueil (point 11) : affiche le prochain cours et les devoirs du jour, sans ouvrir l'appli.
 * Il lit un MINI-CACHE dédié (SharedPreferences "widget-edt") que la page écrit après chaque synchronisation
 * (EcoleBridge.widget) ; aucune requête réseau depuis le widget. Mise à jour toutes les 30 min (widget_edt_info)
 * et à chaque écriture du mini-cache. Hors connexion : affiche la dernière synchro.
 */
public final class WidgetEDT extends AppWidgetProvider {
    static final String PREFS = "widget-edt";

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) peindre(c, m, id); }

    /** Rafraîchit tous les widgets posés (appelé quand la page met à jour le mini-cache). */
    static void majTous(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, WidgetEDT.class));
        for (int id : ids) peindre(c, m, id);
    }

    private static void peindre(Context c, AppWidgetManager m, int id) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_edt);
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONObject o = new JSONObject(p.getString("data", "{}"));
            v.setTextViewText(R.id.w_cours, o.optString("cours", "—"));
            v.setTextViewText(R.id.w_devoirs, o.optString("devoirs", ""));
            v.setTextViewText(R.id.w_maj, o.optString("maj", ""));
        } catch (Exception e) {
            v.setTextViewText(R.id.w_cours, "Ouvre l'appli pour synchroniser");
        }
        Intent i = new Intent(c, MainActivity.class).putExtra("ecole_action", "ecole")
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(c, 11, i, flags));
        m.updateAppWidget(id, v);
    }
}
