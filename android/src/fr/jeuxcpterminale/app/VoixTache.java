package fr.jeuxcpterminale.app;

/** Tâche de fond : synthèse d'un segment par la voix neuronale, puis réponse à la page. */
public final class VoixTache implements Runnable {
    private final VoixBridge b;
    private final String id, text, lang;
    private final float speed;

    public VoixTache(VoixBridge b, String id, String text, String lang, float speed) {
        this.b = b; this.id = id; this.text = text; this.lang = lang; this.speed = speed;
    }

    @Override public void run() {
        try {
            byte[] wav = b.rendre(text, lang, speed);
            if (wav == null) b.erreur(id, "indispo"); else b.fini(id, wav);
        } catch (Throwable t) {
            b.erreur(id, "synth");
        }
    }
}
