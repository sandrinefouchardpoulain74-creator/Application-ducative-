package fr.jeuxcpterminale.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebChromeClient;
import android.content.res.Configuration;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;

import java.util.Locale;

/**
 * « Application éducative » : affiche le fichier unique index.html (dans assets/), hors ligne.
 * La WebView d'Android ne fournit pas la synthèse vocale du web : le pont « AndroidTTS » (TtsBridge)
 * la relie au moteur de synthèse vocale du téléphone.
 * (Pas de classe interne ni anonyme : l'outil d8 du build-tools 34 plante sur celles compilées par le JDK 21.)
 */
public class MainActivity extends Activity implements TextToSpeech.OnInitListener, ValueCallback<String>, Hote {
    WebView web;
    TextToSpeech tts;
    volatile boolean ttsReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        // La page reste cachée derrière l'écran de démarrage (thème AppTheme) jusqu'à la fin de son chargement
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setVisibility(View.INVISIBLE);
        setContentView(web);

        WebView.setWebContentsDebuggingEnabled(false);   // pas d'inspection à distance de la page
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // localStorage : progression, scores, classe choisie
        s.setAllowFileAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        web.addJavascriptInterface(new TtsBridge(this), "AndroidTTS");
        web.addJavascriptInterface(new AppBridge(this), "AndroidApp");
        web.setWebViewClient(new LocalOnlyClient(this));
        web.setWebChromeClient(new ChooserClient(this));
        web.addJavascriptInterface(new EcoleBridge(this), "AndroidEcole");   // onglet École (Pronote)   // sélecteur d'images (« Scanner mon cours »)
        // Lecture de texte ML Kit : présente seulement dans l'APK construit par Gradle (build-apk.sh l'omet)
        try {
            Object ocr = Class.forName("fr.jeuxcpterminale.app.OcrBridge").getConstructor(MainActivity.class).newInstance(this);
            web.addJavascriptInterface(ocr, "AndroidOcr");
        } catch (Throwable t) { /* pas d'OCR : la page propose de coller le texte */ }
        try {   // scanner de QR code (Pronote) : seulement dans l'APK construit par Gradle
            Object qr = Class.forName("fr.jeuxcpterminale.app.QrScanner").getConstructor(MainActivity.class).newInstance(this);
            web.addJavascriptInterface(qr, "AndroidQr");
        } catch (Throwable t) { /* pas de scanner : connexion par identifiant */ }
        try {   // voix neuronale embarquée (modèles Piper via sherpa-onnx), hors ligne
            web.addJavascriptInterface(new VoixBridge(this), "AndroidVoix");
        } catch (Throwable t) { /* pas de voix embarquée : repli sur la voix du téléphone */ }
        try {   // reconnaissance vocale (exercice de prononciation) : SpeechRecognizer du système, hors ligne si possible
            micro = new MicroBridge(this);
            web.addJavascriptInterface(micro, "AndroidMicro");
        } catch (Throwable t) { micro = null; /* pas de reconnaissance : l'exercice est masqué */ }

        tts = new TextToSpeech(this, this);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl("file:///android_asset/index.html");
        lireAction(getIntent());
    }

    /** Appelé par LocalOnlyClient quand la page est chargée : on remplace l'écran de démarrage par la page. */
    void pageReady() {
        if (web.getVisibility() == View.VISIBLE) return;
        boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        int bg = Color.parseColor(night ? "#0f1220" : "#f6f7fb");
        getWindow().setBackgroundDrawable(new ColorDrawable(bg));
        web.setBackgroundColor(bg);
        web.setVisibility(View.VISIBLE);
        if (actionEnAttente != null) { final String a = actionEnAttente; actionEnAttente = null; web.postDelayed(new JsCall(web, "window.__ecoleAction && window.__ecoleAction(" + jsString(a) + ")"), 600); }
    }

    String versionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
    }

    @Override
    public void onInit(int status) {
        ttsReady = status == TextToSpeech.SUCCESS;
        if (!ttsReady) return;
        tts.setLanguage(Locale.FRANCE);
        tts.setOnUtteranceProgressListener(new TtsListener(this));
        // la liste des voix est prête : la page peut choisir la plus naturelle
        web.post(new JsCall(web, "window.__ttsVoices && window.__ttsVoices()"));
    }

    /** Prévient la page qu'une phrase est terminée (ou a échoué). */
    // ----- Sélecteur d'images et lecture de texte -----
    private ValueCallback<Uri[]> fichiers;
    private static final int CHOIX = 42;

    boolean choisirFichier(ValueCallback<Uri[]> cb, WebChromeClient.FileChooserParams params) {
        if (fichiers != null) fichiers.onReceiveValue(null);
        fichiers = cb;
        try { startActivityForResult(params.createIntent(), CHOIX); return true; }
        catch (Exception e) { fichiers = null; return false; }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == CHOIX && fichiers != null) {
            fichiers.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fichiers = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    void ocrFini(String id, String texte, String erreur) {
        web.post(new JsCall(web, "window.__ocrRetour && window.__ocrRetour[" + jsString(id) + "] && window.__ocrRetour[" + jsString(id) + "](" +
            jsString(texte == null ? "" : texte) + "," + (erreur == null ? "null" : jsString(erreur)) + ")"));
    }

    void qrFini(String id, String texte, String erreur) {
        web.post(new JsCall(web, "window.__qrRetour && window.__qrRetour(" + jsString(id) + "," + (texte == null ? "null" : jsString(texte)) + "," + (erreur == null ? "null" : jsString(erreur)) + ")"));
    }

    private EcolePosition position;
    EcolePosition position() { if (position == null) position = new EcolePosition(this); return position; }

    // ----- Hote (onglet École) -----
    @Override public android.content.Context contexte() { return this; }
    @Override public void js(String code) { web.post(new JsCall(web, code)); }
    @Override public void syncTermine() { /* au premier plan : rien à arrêter */ }

    // ----- Notifications : autorisation (Android 13+) et ouverture depuis une notification -----
    static final int DEMANDE_NOTIF = 44;
    private String notifId;
    void demanderNotif(String id) {
        notifId = id;
        if (android.os.Build.VERSION.SDK_INT >= 33 && !Notifs.autorisees(this)) { requestPermissions(new String[] { "android.permission.POST_NOTIFICATIONS" }, DEMANDE_NOTIF); return; }
        js("window.__notifPerm && window.__notifPerm(" + jsString(id) + "," + Notifs.autorisees(this) + ")");
    }
    private String actionEnAttente;
    private void lireAction(Intent i) {
        String a = i == null ? null : i.getStringExtra("ecole_action");
        if (a == null) return;
        i.removeExtra("ecole_action");
        if (web.getVisibility() == View.VISIBLE) js("window.__ecoleAction && window.__ecoleAction(" + jsString(a) + ")");
        else actionEnAttente = a;
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); lireAction(i); }

    void entFini(String id, String payload, String erreur) {
        js("window.__entRetour && window.__entRetour(" + jsString(id) + "," + (payload == null ? "null" : jsString(payload)) + "," + (erreur == null ? "null" : jsString(erreur)) + ")");
    }

    void positionFinie(String id, double lat, double lon, String erreur) {
        web.post(new JsCall(web, "window.__posRetour && window.__posRetour(" + jsString(id) + "," + lat + "," + lon + "," + (erreur == null ? "null" : jsString(erreur)) + ")"));
    }

    // ----- Reconnaissance vocale (exercice de prononciation, Priorité 6) -----
    static final int DEMANDE_MICRO = 45;
    private MicroBridge micro;
    private String microId, microLang;
    void demanderMicro(String id, String lang) {
        microId = id; microLang = lang;
        requestPermissions(new String[] { android.Manifest.permission.RECORD_AUDIO }, DEMANDE_MICRO);
    }
    void microRetour(String id, String texte, String err) {
        web.post(new JsCall(web, "window.__microRetour && window.__microRetour(" + jsString(id) + "," +
            (texte == null ? "null" : jsString(texte)) + "," + (err == null ? "null" : jsString(err)) + ")"));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode == DEMANDE_MICRO) {
            boolean ok = results.length > 0 && results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED;
            if (micro != null) { if (ok) micro.demarrer(microId, microLang); else micro.echec(microId, "perm"); }
            return;
        }
        if (requestCode == DEMANDE_NOTIF) { js("window.__notifPerm && window.__notifPerm(" + jsString(notifId == null ? "" : notifId) + "," + Notifs.autorisees(this) + ")"); return; }
        if (requestCode == EcolePosition.DEMANDE) { position().reponse(results.length > 0 && results[0] == android.content.pm.PackageManager.PERMISSION_GRANTED); return; }
        super.onRequestPermissionsResult(requestCode, permissions, results);
    }

    @Override public void ecoleFini(String id, int statut, String entetes, String corps, String erreur) {
        web.post(new JsCall(web, "window.__ecoleRetour && window.__ecoleRetour(" + jsString(id) + "," + statut + "," + jsString(entetes) + "," +
            jsString(corps == null ? "" : corps) + "," + (erreur == null ? "null" : jsString(erreur)) + ")"));
    }

    void notifyJs(String id, String type) {
        web.post(new JsCall(web, "window.__ttsEvent && window.__ttsEvent(" + jsString(id) + "," + jsString(type) + ")"));
    }

    // ----- Voix neuronale embarquée : renvoi de l'audio (ou d'une erreur) à la page -----
    void voixAudio(String id, String b64) {
        web.post(new JsCall(web, "window.__voixAudio && window.__voixAudio(" + jsString(id) + "," + jsString(b64) + ")"));
    }
    void voixErreur(String id, String msg) {
        web.post(new JsCall(web, "window.__voixErr && window.__voixErr(" + jsString(id) + "," + jsString(msg == null ? "" : msg) + ")"));
    }

    static String jsString(String v) {
        return "'" + v.replace("\\", "\\\\").replace("'", "\\'").replace("\r", "").replace("\n", "\\n")
            .replace("\u2028", " ").replace("\u2029", " ") + "'";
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
