package fr.jeuxcpterminale.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.view.View;
import android.view.Window;

/** Applique la couleur de la barre d'état et de la barre de navigation (et la couleur de leurs icônes). */
public final class BarsTask implements Runnable {
    private final Activity a;
    private final String status, nav;
    private final boolean lightStatus, lightNav;

    public BarsTask(Activity a, String status, boolean lightStatus, String nav, boolean lightNav) {
        this.a = a; this.status = status; this.lightStatus = lightStatus; this.nav = nav; this.lightNav = lightNav;
    }

    @Override
    public void run() {
        Window w = a.getWindow();
        try {
            w.setStatusBarColor(Color.parseColor(status));
            w.setNavigationBarColor(Color.parseColor(nav));
        } catch (IllegalArgumentException e) { return; }
        View d = w.getDecorView();
        int flags = d.getSystemUiVisibility();
        if (Build.VERSION.SDK_INT >= 23) {
            flags = lightStatus ? flags | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : flags & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        }
        if (Build.VERSION.SDK_INT >= 26) {
            flags = lightNav ? flags | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : flags & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        d.setSystemUiVisibility(flags);
    }
}
