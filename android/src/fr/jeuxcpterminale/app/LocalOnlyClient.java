package fr.jeuxcpterminale.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Garde l'application dans ses fichiers locaux ; un éventuel lien externe s'ouvre dans le navigateur. */
public final class LocalOnlyClient extends WebViewClient {
    private final Activity a;

    public LocalOnlyClient(Activity activity) { a = activity; }

    @Override
    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri u = request.getUrl();
        String scheme = u.getScheme();
        if ("file".equals(scheme) || "blob".equals(scheme) || "data".equals(scheme)) return false;
        try { a.startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* aucun navigateur */ }
        return true;
    }

    @Override
    public void onPageFinished(WebView view, String url) {
        if (a instanceof MainActivity) ((MainActivity) a).pageReady();
    }
}
