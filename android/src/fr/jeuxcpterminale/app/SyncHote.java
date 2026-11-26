package fr.jeuxcpterminale.app;

import android.annotation.SuppressLint;
import android.content.Context;
import android.os.Handler;
import android.webkit.WebSettings;
import android.webkit.WebView;

import androidx.concurrent.futures.CallbackToFutureAdapter;
import androidx.work.ListenableWorker;

/** WebView invisible qui exécute index.html#sync (synchronisation de l'onglet École) en arrière-plan. */
public final class SyncHote implements Hote, Runnable {
    private final Context c;
    private final CallbackToFutureAdapter.Completer<ListenableWorker.Result> fin;
    private final Handler h;
    private WebView web;
    private boolean fini = false;

    SyncHote(Context c, CallbackToFutureAdapter.Completer<ListenableWorker.Result> fin, Handler h) { this.c = c; this.fin = fin; this.h = h; }

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void run() {
        try {
            web = new WebView(c);
            WebSettings s = web.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setAllowFileAccess(true);
            web.addJavascriptInterface(new EcoleBridge(this), "AndroidEcole");
            web.loadUrl("file:///android_asset/index.html#sync");
        } catch (Throwable t) { syncTermine(); }
    }

    @Override public Context contexte() { return c; }

    @Override public void ecoleFini(String id, int statut, String entetes, String corps, String erreur) {
        js("window.__ecoleRetour && window.__ecoleRetour(" + MainActivity.jsString(id) + "," + statut + "," + MainActivity.jsString(entetes) + "," +
            MainActivity.jsString(corps == null ? "" : corps) + "," + (erreur == null ? "null" : MainActivity.jsString(erreur)) + ")");
    }

    @Override public void js(String code) { if (web != null) web.post(new JsCall(web, code)); }

    @Override public void syncTermine() { h.post(new SyncArret(this)); }

    void arreter() {
        if (fini) return;
        fini = true;
        if (web != null) { web.destroy(); web = null; }
        fin.set(ListenableWorker.Result.success());
    }
}
