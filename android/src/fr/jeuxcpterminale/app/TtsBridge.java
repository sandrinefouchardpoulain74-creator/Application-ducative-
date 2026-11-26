package fr.jeuxcpterminale.app;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;

import java.util.Locale;
import java.util.Set;

/**
 * Objet « AndroidTTS » visible depuis JavaScript (voir le polyfill speechSynthesis en tête de index.html).
 * Il expose la liste des voix du moteur (qualité, hors ligne ou non) pour que la page choisisse la plus naturelle,
 * et lit le texte avec la voix demandée.
 */
public final class TtsBridge {
    private final MainActivity a;

    public TtsBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public boolean ready() { return a.ttsReady; }

    /** Nom du moteur de synthèse par défaut (ex. com.google.android.tts). */
    @JavascriptInterface
    public String engine() {
        TextToSpeech tts = a.tts;
        try { return a.ttsReady && tts != null && tts.getDefaultEngine() != null ? tts.getDefaultEngine() : ""; } catch (Exception e) { return ""; }
    }

    /** Voix installées, en JSON : [{name, lang, q (qualité 100-500), net (besoin d'Internet), local}] */
    @JavascriptInterface
    public String voices() {
        TextToSpeech tts = a.tts;
        StringBuilder sb = new StringBuilder("[");
        if (!a.ttsReady || tts == null) return "[]";
        try {
            Set<Voice> set = tts.getVoices();
            if (set == null) return "[]";
            boolean first = true;
            for (Voice v : set) {
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                if (!first) sb.append(',');
                first = false;
                sb.append("{\"name\":").append(json(v.getName()))
                  .append(",\"lang\":").append(json(v.getLocale().toLanguageTag()))
                  .append(",\"q\":").append(v.getQuality())
                  .append(",\"net\":").append(v.isNetworkConnectionRequired())
                  .append('}');
            }
        } catch (Exception e) { return "[]"; }
        return sb.append(']').toString();
    }

    @JavascriptInterface
    public void speak(String id, String text, String lang, float rate, float pitch) { speakVoice(id, text, lang, rate, pitch, ""); }

    @JavascriptInterface
    public void speakVoice(String id, String text, String lang, float rate, float pitch, String voiceName) {
        TextToSpeech tts = a.tts;
        if (!a.ttsReady || tts == null) { a.notifyJs(id, "error"); return; }
        boolean ok = false;
        if (voiceName != null && !voiceName.isEmpty()) {
            try {
                Set<Voice> set = tts.getVoices();
                if (set != null) for (Voice v : set) if (v.getName().equals(voiceName)) { ok = tts.setVoice(v) == TextToSpeech.SUCCESS; break; }
            } catch (Exception e) { ok = false; }
        }
        if (!ok) {   // voix de secours : la langue demandée, sinon la langue seule
            Locale loc = Locale.forLanguageTag(lang == null || lang.isEmpty() ? "fr-FR" : lang);
            if (tts.isLanguageAvailable(loc) < TextToSpeech.LANG_AVAILABLE) loc = new Locale(loc.getLanguage());
            tts.setLanguage(loc);
        }
        tts.setSpeechRate(rate > 0 ? rate : 1f);
        tts.setPitch(pitch > 0 ? pitch : 1f);
        tts.speak(text, TextToSpeech.QUEUE_ADD, new Bundle(), id);
    }

    @JavascriptInterface
    public void stop() { if (a.ttsReady && a.tts != null) a.tts.stop(); }

    private static String json(String s) {
        if (s == null) return "\"\"";
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            if (c == '"' || c == '\\') b.append('\\').append(c);
            else if (c < 0x20) b.append(' ');
            else b.append(c);
        }
        return b.append('"').toString();
    }
}
