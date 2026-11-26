package fr.jeuxcpterminale.app;

/** Ferme la WebView invisible sur le fil principal. */
public final class SyncArret implements Runnable {
    private final SyncHote h;
    SyncArret(SyncHote h) { this.h = h; }
    @Override public void run() { h.arreter(); }
}
