package fr.jeuxcpterminale.app;

import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

/** Ouvre le sélecteur d'images d'Android quand la page demande un fichier (« Scanner mon cours »). */
public final class ChooserClient extends WebChromeClient {
    private final MainActivity a;

    public ChooserClient(MainActivity activity) { a = activity; }

    @Override
    public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
        return a.choisirFichier(callback, params);
    }
}
