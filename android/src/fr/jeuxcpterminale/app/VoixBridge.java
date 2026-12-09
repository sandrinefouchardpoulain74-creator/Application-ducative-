package fr.jeuxcpterminale.app;

import android.content.res.AssetManager;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;

import com.k2fsa.sherpa.onnx.GeneratedAudio;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsVitsModelConfig;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Objet « AndroidVoix » : voix neuronale EMBARQUÉE (modèles Piper via sherpa-onnx), 100 % hors ligne.
 *
 * RÈGLE ABSOLUE : rien ici ne doit empêcher l'appli de démarrer. Le moteur de voix n'est JAMAIS
 * initialisé au lancement : il l'est PARESSEUSEMENT, seulement au premier « Écouter », et toute
 * erreur (bibliothèque native absente/mauvaise architecture, modèle introuvable, échec d'init ou de
 * synthèse) est attrapée. En cas de problème, {@link #pret()} renvoie false : la page bascule alors
 * d'elle-même sur la voix du téléphone (speechSynthesis), ou reste muette proprement.
 *
 * Détail technique important : le moteur espeak-ng de sherpa-onnx lit son dossier de données
 * (espeak-ng-data) par des accès FICHIER classiques — il ne sait PAS lire dans les assets de l'APK.
 * On copie donc ce dossier une fois dans le stockage interne de l'appli et on y pointe dataDir
 * (les modèles .onnx et tokens.txt, eux, restent lus directement depuis les assets).
 */
public final class VoixBridge {
    private static final String TAG = "VoixBridge";

    private final MainActivity a;
    private final AssetManager assets;
    private final ExecutorService exec = Executors.newSingleThreadExecutor();

    private OfflineTts engine;         // UN SEUL modèle en mémoire à la fois (jamais FR et EN ensemble)
    private boolean engineEn;          // langue du modèle actuellement chargé
    private String dataDirFs;          // chemin FILESYSTEM d'espeak-ng-data (préparé au 1er usage)
    private volatile int etat = 0;     // 0 = pas encore essayé, 1 = voix OK, -1 = indisponible (repli)

    public VoixBridge(MainActivity activity) {
        a = activity;
        assets = activity.getAssets();
        // AUCUNE initialisation du moteur ici : le démarrage de l'appli reste toujours propre.
    }

    /**
     * true tant que la voix embarquée n'a pas échoué. La page s'en sert pour router la lecture vers
     * cette voix ; au premier échec réel (1er synth), on passe à -1 et la page repart sur la voix du
     * téléphone. Volontairement optimiste et sans coût : on ne touche pas au moteur ici.
     */
    @JavascriptInterface
    public boolean pret() { return etat >= 0; }

    /** Demande asynchrone : synthèse d'un segment, réponse via window.__voixAudio / __voixErr. */
    @JavascriptInterface
    public void synth(String id, String text, String lang, float speed) {
        try {
            exec.submit(new VoixTache(this, id, text, lang, speed));
        } catch (Throwable t) {
            Log.e(TAG, "soumission synth impossible", t);
            erreur(id, "voix indisponible");
        }
    }

    /** Génère le WAV d'un segment (appelé depuis VoixTache, fil de fond). null = repli voix système. */
    byte[] rendre(String text, String lang, float speed) {
        if (etat < 0) return null;                 // déjà en repli : on n'insiste pas
        boolean en = lang != null && lang.toLowerCase().startsWith("en");
        OfflineTts tts;
        try {
            tts = moteur(en);                      // init PARESSEUSE (copie espeak + chargement modèle)
        } catch (Throwable t) {                    // UnsatisfiedLinkError, modèle absent, etc.
            etat = -1;
            Log.e(TAG, "voix embarquee indisponible, repli sur la voix du telephone : " + t, t);
            return null;
        }
        if (tts == null) { etat = -1; Log.e(TAG, "moteur voix nul : repli"); return null; }
        try {
            float sp = speed <= 0 ? 1f : speed;
            GeneratedAudio ga = tts.generate(text, 0, sp);
            etat = 1;
            return wav(ga.getSamples(), ga.getSampleRate());
        } catch (Throwable t) {
            Log.e(TAG, "echec de synthese sur ce segment : " + t, t);
            return null;                           // repli ponctuel, sans désactiver la voix
        }
    }

    /**
     * Donne le moteur de la langue demandée. UN SEUL modèle est gardé en mémoire : si on change de
     * langue, on libère l'ancien avant de charger le nouveau (jamais FR et EN chargés ensemble).
     */
    private OfflineTts moteur(boolean anglais) throws Exception {
        prerequis();
        if (engine != null && engineEn == anglais) return engine;
        if (engine != null) { try { engine.release(); } catch (Throwable t) {} engine = null; }
        engine = charger(anglais ? "voix/en" : "voix/fr");
        engineEn = anglais;
        return engine;
    }

    /** Vérifie la présence des modèles et copie l'espeak-ng-data partagé dans le stockage interne (une fois). */
    private void prerequis() throws Exception {
        if (dataDirFs != null) return;
        verifAsset("voix/fr/model.onnx");          // lève si le modèle n'est pas embarqué
        File dest = new File(a.getFilesDir(), "voix-espeak2");
        File marque = new File(dest, ".pret");
        if (!marque.exists()) {
            copierAssets("voix/espeak-ng-data", dest);   // ~2 Mo, une seule fois, partagé FR + EN
            new FileOutputStream(marque).close();
        }
        dataDirFs = dest.getAbsolutePath();
    }

    private OfflineTts charger(String dir) {
        OfflineTtsVitsModelConfig vits = new OfflineTtsVitsModelConfig();
        vits.setModel(dir + "/model.onnx");        // chemin ASSET (lu par newFromAsset)
        vits.setTokens(dir + "/tokens.txt");       // chemin ASSET
        vits.setDataDir(dataDirFs);                // chemin FICHIER réel (espeak-ng lit sur le disque)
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

    /** Ouvre puis referme un asset pour confirmer sa présence (lève sinon). */
    private void verifAsset(String path) throws Exception {
        InputStream is = assets.open(path);
        is.close();
    }

    /** Copie récursive d'un dossier d'assets vers un dossier du stockage interne. */
    private void copierAssets(String src, File dest) throws Exception {
        String[] enfants = assets.list(src);
        if (enfants == null || enfants.length == 0) {
            // soit un fichier, soit un dossier vide
            try (InputStream in = assets.open(src)) {
                File parent = dest.getParentFile();
                if (parent != null) parent.mkdirs();
                try (OutputStream out = new FileOutputStream(dest)) {
                    byte[] buf = new byte[8192];
                    int n;
                    while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                }
            } catch (FileNotFoundException dossierVide) {
                dest.mkdirs();
            }
            return;
        }
        dest.mkdirs();
        for (String e : enfants) copierAssets(src + "/" + e, new File(dest, e));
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
