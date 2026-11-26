package fr.jeuxcpterminale.app;

/** Délai maximal de la synchronisation en arrière-plan. */
public final class SyncFin implements Runnable {
    private final SyncHote h;
    SyncFin(SyncHote h) { this.h = h; }
    @Override public void run() { h.syncTermine(); }
}
