package fr.jeuxcpterminale.app;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.webkit.JavascriptInterface;

import java.util.ArrayList;

/**
 * Objet « AndroidMicro » : reconnaissance vocale pour l'exercice de PRONONCIATION (Priorité 6).
 * Préfère la reconnaissance SUR L'APPAREIL (hors ligne, Android 12+) ; sinon le service du système
 * (qui peut nécessiter Internet). Aucune donnée n'est enregistrée ; seul le texte reconnu revient à la page.
 */
public final class MicroBridge {
    private final MainActivity a;
    private SpeechRecognizer reco;

    public MicroBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public boolean dispo() {
        try { return SpeechRecognizer.isRecognitionAvailable(a); } catch (Throwable t) { return false; }
    }

    @JavascriptInterface
    public boolean surAppareil() {
        try { return Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(a); } catch (Throwable t) { return false; }
    }

    /** Démarre une écoute. Demande d'abord l'autorisation micro si besoin (via l'activité). */
    @JavascriptInterface
    public void ecouter(final String id, final String lang) {
        boolean ok = Build.VERSION.SDK_INT < 23
            || a.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED;
        if (!ok) { a.demanderMicro(id, lang); return; }
        demarrer(id, lang);
    }

    @JavascriptInterface
    public void stop() {
        a.runOnUiThread(new Runnable() { public void run() { if (reco != null) try { reco.stopListening(); } catch (Throwable t) {} } });
    }

    /** Appelé depuis l'activité une fois l'autorisation accordée, ou directement si déjà accordée. */
    void demarrer(final String id, final String lang) {
        a.runOnUiThread(new Runnable() {
            public void run() {
                try {
                    liberer();
                    boolean dev = Build.VERSION.SDK_INT >= 31 && SpeechRecognizer.isOnDeviceRecognitionAvailable(a);
                    reco = dev ? SpeechRecognizer.createOnDeviceSpeechRecognizer(a) : SpeechRecognizer.createSpeechRecognizer(a);
                    reco.setRecognitionListener(new Ecoute(id));
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    if (lang != null && lang.length() > 0) {
                        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
                        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, lang);
                    }
                    i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 4);
                    i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                    reco.startListening(i);
                } catch (Throwable t) { a.microRetour(id, null, "err"); }
            }
        });
    }

    /** Échec signalé par l'activité (ex. autorisation refusée). */
    void echec(String id, String err) { a.microRetour(id, null, err); }

    private void liberer() { if (reco != null) { try { reco.destroy(); } catch (Throwable t) {} reco = null; } }

    private final class Ecoute implements RecognitionListener {
        private final String id;
        private boolean termine;
        Ecoute(String id) { this.id = id; }

        public void onResults(Bundle b) {
            if (termine) return; termine = true;
            ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
            StringBuilder sb = new StringBuilder();
            if (l != null) for (int k = 0; k < l.size(); k++) { if (sb.length() > 0) sb.append(" | "); sb.append(l.get(k)); }
            liberer();
            a.microRetour(id, sb.toString(), null);
        }

        public void onError(int e) {
            if (termine) return; termine = true;
            liberer();
            String m;
            if (e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS) m = "perm";
            else if (e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT) m = "reseau";
            else if (e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT) m = "rien";
            else m = "err";
            a.microRetour(id, null, m);
        }

        public void onReadyForSpeech(Bundle b) {}
        public void onBeginningOfSpeech() {}
        public void onRmsChanged(float v) {}
        public void onBufferReceived(byte[] b) {}
        public void onEndOfSpeech() {}
        public void onPartialResults(Bundle b) {}
        public void onEvent(int t, Bundle b) {}
    }
}
