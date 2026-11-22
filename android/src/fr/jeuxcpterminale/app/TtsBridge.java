package fr.jeuxcpterminale.app;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;

import java.util.Locale;

/** Objet « AndroidTTS » visible depuis JavaScript (voir le polyfill speechSynthesis en tête de index.html). */
public final class TtsBridge {
    private final MainActivity a;

    public TtsBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public boolean ready() { return a.ttsReady; }

    @JavascriptInterface
    public void speak(String id, String text, String lang, float rate, float pitch) {
        TextToSpeech tts = a.tts;
        if (!a.ttsReady || tts == null) { a.notifyJs(id, "error"); return; }
        Locale loc = Locale.forLanguageTag(lang == null || lang.isEmpty() ? "fr-FR" : lang);
        if (tts.isLanguageAvailable(loc) < TextToSpeech.LANG_AVAILABLE) loc = new Locale(loc.getLanguage());
        tts.setLanguage(loc);
        tts.setSpeechRate(rate > 0 ? rate : 1f);
        tts.setPitch(pitch > 0 ? pitch : 1f);
        tts.speak(text, TextToSpeech.QUEUE_ADD, new Bundle(), id);
    }

    @JavascriptInterface
    public void stop() { if (a.ttsReady && a.tts != null) a.tts.stop(); }
}
