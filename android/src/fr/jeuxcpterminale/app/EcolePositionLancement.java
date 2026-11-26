package fr.jeuxcpterminale.app;

/** Lance la demande de position sur le fil de l'interface. */
public final class EcolePositionLancement implements Runnable {
    private final MainActivity a;
    private final String id;

    EcolePositionLancement(MainActivity a, String id) { this.a = a; this.id = id; }

    @Override public void run() { a.position().demander(id); }
}
