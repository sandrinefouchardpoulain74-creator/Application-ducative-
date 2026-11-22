package fr.jeuxcpterminale.app;

import android.webkit.WebView;

/** Exécute un petit bout de JavaScript dans la page, sur le fil de l'interface. */
public final class JsCall implements Runnable {
    private final WebView web;
    private final String code;

    public JsCall(WebView web, String code) { this.web = web; this.code = code; }

    @Override public void run() { web.evaluateJavascript(code, null); }
}
