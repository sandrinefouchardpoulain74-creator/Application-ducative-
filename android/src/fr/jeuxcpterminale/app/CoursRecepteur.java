package fr.jeuxcpterminale.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Minuterie de la notification « en cours » : à chaque réveil, on actualise la notification et on pose la suivante. */
public final class CoursRecepteur extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) { CoursNotif.declencher(c); }
}
