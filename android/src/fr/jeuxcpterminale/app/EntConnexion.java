package fr.jeuxcpterminale.app;

import android.app.Dialog;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;

/**
 * Connexion par ENT / ÉduConnect : ouvre la page officielle de l'ENT dans une WebView.
 * L'élève tape ses identifiants DIRECTEMENT sur la page de l'ENT ; l'appli ne les voit ni ne les stocke.
 * Une fois l'authentification faite, l'ENT redirige vers Pronote ; on charge la page de l'appli mobile et on
 * récupère le « jetonConnexionAppliMobile » que l'appli utilise ensuite pour se connecter (loginToken).
 *
 * À valider avec un vrai compte ENT : le serveur de démonstration n'a pas d'ENT, ce chemin n'a pas pu être testé.
 */
public final class EntConnexion implements Runnable {
    private final MainActivity a;
    private final String id, casURL, base, host;
    private Dialog dlg;
    private WebView web;
    private boolean fini = false, surPronote = false;

    EntConnexion(MainActivity a, String id, String casURL, String base) {
        this.a = a; this.id = id; this.casURL = casURL; this.base = base.replaceAll("/+$", "");
        this.host = hote(this.base);
    }

    private static String hote(String u) { try { return android.net.Uri.parse(u).getHost(); } catch (Exception e) { return ""; } }

    @Override public void run() {
        LinearLayout col = new LinearLayout(a); col.setOrientation(LinearLayout.VERTICAL); col.setBackgroundColor(Color.WHITE);
        Button fermer = new Button(a); fermer.setText("Annuler"); fermer.setOnClickListener(v -> termine(null, "annulé"));
        LinearLayout bar = new LinearLayout(a); bar.setGravity(Gravity.END); bar.addView(fermer); col.addView(bar);
        web = new WebView(a);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);
        web.setLayoutParams(new LinearLayout.LayoutParams(-1, -1));
        web.setWebViewClient(new EntClient(this));
        col.addView(web);
        dlg = new Dialog(a, android.R.style.Theme_Light_NoTitleBar_Fullscreen);
        dlg.setContentView(col);
        dlg.setOnCancelListener(d -> termine(null, "annulé"));
        dlg.show();
        web.loadUrl(casURL);
    }

    boolean estPronote(String url) { String h = hote(url); return h != null && h.equals(host); }

    void page(String url) {
        if (fini) return;
        if (!surPronote && estPronote(url)) {   // l'ENT a redirigé vers Pronote : on ouvre la page de l'appli mobile
            surPronote = true;
            web.loadUrl(base + "/mobile.eleve.html?fd=1&login=true");
            return;
        }
        if (surPronote && estPronote(url)) extraireJeton();
    }

    private void extraireJeton() {
        // on cherche le jeton de connexion de l'appli mobile dans la page Pronote authentifiée
        web.evaluateJavascript(
            "(function(){try{var h=document.documentElement.outerHTML;" +
            "var j=h.match(/jetonConnexionAppliMobile\"?\\s*:\\s*\"([^\"]+)\"/);" +
            "var l=h.match(/\"identifiant(?:Nav)?\"?\\s*:\\s*\"([^\"]+)\"/);" +
            "if(j)return JSON.stringify({token:j[1],username:l?l[1]:'',navigatorIdentifier:''});return '';}catch(e){return '';}})()",
            v -> {
                if (fini) return;
                String r = v == null ? "" : v.replaceAll("^\"|\"$", "").replace("\\\"", "\"").replace("\\\\", "\\");
                if (r.length() > 2 && r.contains("token")) termine(r, null);
            });
    }

    private void termine(String payload, String err) {
        if (fini) return; fini = true;
        if (web != null) { web.stopLoading(); web.destroy(); web = null; }
        if (dlg != null) { try { dlg.dismiss(); } catch (Exception e) {} }
        a.entFini(id, payload, err);
    }
}
