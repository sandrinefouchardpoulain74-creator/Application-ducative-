package fr.jeuxcpterminale.app;

import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Suit la navigation de la WebView ENT pour détecter l'arrivée sur Pronote. */
public final class EntClient extends WebViewClient {
    private final EntConnexion ent;
    EntClient(EntConnexion ent) { this.ent = ent; }
    @Override public void onPageFinished(WebView view, String url) { ent.page(url); }
}
