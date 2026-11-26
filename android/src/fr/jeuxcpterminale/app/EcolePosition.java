package fr.jeuxcpterminale.app;

import android.Manifest;
import android.content.Context;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Looper;

/**
 * Position approximative du téléphone, pour « Trouver mon établissement › Autour de moi » (onglet École).
 * Demandée seulement quand l'élève touche le bouton (autorisation ACCESS_COARSE_LOCATION, à l'exécution).
 * La position sert uniquement à chercher les établissements Pronote proches ; elle n'est pas gardée.
 */
public final class EcolePosition implements LocationListener {
    static final int DEMANDE = 43;
    private final MainActivity a;
    private String id;

    EcolePosition(MainActivity a) { this.a = a; }

    void demander(String id) {
        this.id = id;
        if (Build.VERSION.SDK_INT >= 23 && a.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            a.requestPermissions(new String[] { Manifest.permission.ACCESS_COARSE_LOCATION }, DEMANDE);
            return;
        }
        lancer();
    }

    void reponse(boolean accordee) { if (accordee) lancer(); else a.positionFinie(id, 0, 0, "refusée"); }

    @SuppressWarnings("MissingPermission")
    private void lancer() {
        try {
            LocationManager lm = (LocationManager) a.getSystemService(Context.LOCATION_SERVICE);
            Location best = null;
            for (String p : lm.getProviders(true)) {
                Location l = lm.getLastKnownLocation(p);
                if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
            }
            if (best != null && System.currentTimeMillis() - best.getTime() < 30 * 60 * 1000L) { a.positionFinie(id, best.getLatitude(), best.getLongitude(), null); return; }
            if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) { lm.requestSingleUpdate(LocationManager.NETWORK_PROVIDER, this, Looper.getMainLooper()); return; }
            if (best != null) { a.positionFinie(id, best.getLatitude(), best.getLongitude(), null); return; }
            a.positionFinie(id, 0, 0, "introuvable");
        } catch (Exception e) { a.positionFinie(id, 0, 0, "introuvable"); }
    }

    @Override public void onLocationChanged(Location l) { a.positionFinie(id, l.getLatitude(), l.getLongitude(), null); }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }
}
