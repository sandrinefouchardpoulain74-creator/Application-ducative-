package fr.jeuxcpterminale.app;

import android.speech.tts.UtteranceProgressListener;

/** Relaie la fin de chaque phrase lue vers la page (onend / onerror). */
public final class TtsListener extends UtteranceProgressListener {
    private final MainActivity a;

    public TtsListener(MainActivity activity) { a = activity; }

    @Override public void onStart(String id) { }
    @Override public void onDone(String id) { a.notifyJs(id, "end"); }
    @Override public void onError(String id) { a.notifyJs(id, "error"); }
    @Override public void onStop(String id, boolean interrupted) { a.notifyJs(id, "end"); }
}
