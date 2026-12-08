package fr.jeuxcpterminale.app;

import android.content.res.AssetManager;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;

import java.io.ByteArrayOutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Objet « AndroidVoix » : voix neuronale EMBARQUÉE (modèles Piper via sherpa-onnx), 100 % hors ligne.
 * Même voix pour tout le monde, jamais celle du téléphone. Les modèles sont dans les assets
 * (voix/fr, voix/en). La synthèse se fait sur un fil de fond ; l'audio WAV est renvoyé à la page
 * (window.__voixAudio). Repli géré côté page si le pont est absent ou en erreur.
 */
public final class VoixBridge {
    private final MainActivity a;
    private final AssetManager assets;
    private final ExecutorService exec = Executors.newSingleThreadExecutor();
    private OfflineTts ttsFr, ttsEn;
    private volatile boolean dispoFr = false;

    public VoixBridge(MainActivity activity) {
        a = activity;
        assets = activity.getAssets();
        exec.submit(new VoixInit(this));   // précharge le français en arrière-plan
    }

    /** true dès que la voix française est chargée : la page peut router la lecture vers cette voix. */
    @JavascriptInterface
    public boolean pret() { return dispoFr; }

    /** Demande asynchrone : synthèse d'un segment, réponse via window.__voixAudio / __voixErr. */
    @JavascriptInterface
    public void synth(String id, String text, String lang, float speed) {
        exec.submit(new VoixTache(this, id, text, lang, speed));
    }

    void preparerFr() {
        try { moteur(false); dispoFr = ttsFr != null; } catch (Throwable t) { dispoFr = false; }
    }

    private OfflineTts moteur(boolean anglais) {
        if (anglais) { if (ttsEn == null) ttsEn = charger("voix/en"); return ttsEn; }
        if (ttsFr == null) ttsFr = charger("voix/fr");
        return ttsFr;
    }

    private OfflineTts charger(String dir) {
        OfflineTtsVitsModelConfig vits = new OfflineTtsVitsModelConfig();
        vits.setModel(dir + "/model.onnx");
        vits.setTokens(dir + "/tokens.txt");
        vits.setDataDir(dir + "/espeak-ng-data");
        vits.setLexicon("");
        OfflineTtsModelConfig model = new OfflineTtsModelConfig();
        model.setVits(vits);
        model.setNumThreads(2);
        model.setProvider("cpu");
        OfflineTtsConfig cfg = new OfflineTtsConfig();
        cfg.setModel(model);
        cfg.setMaxNumSentences(1);
        return new OfflineTts(assets, cfg);
    }

    /** Génère le WAV d'un segment (appelé depuis VoixTache, fil de fond). */
    byte[] rendre(String text, String lang, float speed) {
        boolean en = lang != null && lang.toLowerCase().startsWith("en");
        OfflineTts tts = moteur(en);
        if (!en) dispoFr = ttsFr != null;
        if (tts == null) return null;
        float sp = speed <= 0 ? 1f : speed;
        GeneratedAudio ga = tts.generate(text, 0, sp);
        return wav(ga.getSamples(), ga.getSampleRate());
    }

    void fini(String id, byte[] wav) { a.voixAudio(id, Base64.encodeToString(wav, Base64.NO_WRAP)); }
    void erreur(String id, String msg) { a.voixErreur(id, msg); }

    /** Encode des échantillons flottants (-1..1) en WAV PCM 16 bits mono. */
    static byte[] wav(float[] s, int sr) {
        int n = s == null ? 0 : s.length, dataLen = n * 2;
        ByteArrayOutputStream o = new ByteArrayOutputStream(44 + dataLen);
        str(o, "RIFF"); i32(o, 36 + dataLen); str(o, "WAVE");
        str(o, "fmt "); i32(o, 16); i16(o, 1); i16(o, 1);
        i32(o, sr); i32(o, sr * 2); i16(o, 2); i16(o, 16);
        str(o, "data"); i32(o, dataLen);
        for (int k = 0; k < n; k++) {
            float v = s[k]; if (v > 1f) v = 1f; else if (v < -1f) v = -1f;
            int iv = (int) (v * 32767f);
            o.write(iv & 0xff); o.write((iv >> 8) & 0xff);
        }
        return o.toByteArray();
    }
    private static void str(ByteArrayOutputStream o, String s) { for (int k = 0; k < s.length(); k++) o.write(s.charAt(k)); }
    private static void i32(ByteArrayOutputStream o, int v) { o.write(v & 0xff); o.write((v >> 8) & 0xff); o.write((v >> 16) & 0xff); o.write((v >> 24) & 0xff); }
    private static void i16(ByteArrayOutputStream o, int v) { o.write(v & 0xff); o.write((v >> 8) & 0xff); }
}
