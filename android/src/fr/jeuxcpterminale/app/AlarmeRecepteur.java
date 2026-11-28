package fr.jeuxcpterminale.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Heure d'un rappel (soir, veille d'évaluation, 10 min avant un cours) ; et au redémarrage du téléphone, on repose l'alarme. */
public final class AlarmeRecepteur extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) { Planif.reprogrammer(c); CoursNotif.reprogrammer(c); }
        else Planif.declencher(c);
    }
}
