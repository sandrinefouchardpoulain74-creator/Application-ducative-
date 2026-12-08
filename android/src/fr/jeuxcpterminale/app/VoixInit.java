package fr.jeuxcpterminale.app;

/** Précharge la voix française en arrière-plan au démarrage. */
public final class VoixInit implements Runnable {
    private final VoixBridge b;
    public VoixInit(VoixBridge b) { this.b = b; }
    @Override public void run() { b.preparerFr(); }
}
