package fr.jeuxcpterminale.app;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.util.Locale;

/**
 * Application « Jeux du CP à la Terminale » : affiche le fichier unique index.html (dans assets/), hors ligne.
 * La WebView d'Android ne fournit pas la synthèse vocale du web : le pont « AndroidTTS » (TtsBridge)
 * la relie au moteur de synthèse vocale du téléphone.
 * (Pas de classe interne ni anonyme : l'outil d8 du build-tools 34 plante sur celles compilées par le JDK 21.)
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener, ValueCallback<String> {
    WebView web;
    TextToSpeech tts;
    volatile boolean ttsReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#f5efdf"));
        setContentView(web);
        getWindow().setStatusBarColor(Color.parseColor("#f5efdf"));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage : progression, scores, classe choisie
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        web.addJavascriptInterface(new TtsBridge(this), "AndroidTTS");
        web.setWebViewClient(new LocalOnlyClient(this));

        tts = new TextToSpeech(this, this);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onInit(int status) {
        ttsReady = status == TextToSpeech.SUCCESS;
        if (!ttsReady) return;
        tts.setLanguage(Locale.FRANCE);
        tts.setOnUtteranceProgressListener(new TtsListener(this));
    }

    /** Prévient la page qu'une phrase est terminée (ou a échoué). */
    void notifyJs(String id, String type) {
        web.post(new JsCall(web, "window.__ttsEvent && window.__ttsEvent(" + jsString(id) + "," + jsString(type) + ")"));
    }

    static String jsString(String v) {
        return "'" + v.replace("\\", "\\\\").replace("'", "\\'") + "'";
    }

    @Override
    public void onBackPressed() {
        // Le bouton « retour » du téléphone suit la navigation de l'application ; sur l'accueil, il quitte.
        web.evaluateJavascript("window.__androidBack ? window.__androidBack() : false", this);
    }

    /** Réponse de window.__androidBack() : "true" si la page a géré le retour. */
    @Override
    public void onReceiveValue(String value) {
        if (!"true".equals(value)) super.onBackPressed();
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        web.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (ttsReady) tts.stop();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }
}
