package fr.jeuxcpterminale.app;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

/** Une requête HTTPS vers Pronote, faite hors du fil de l'interface ; la réponse est renvoyée à la page. */
public final class EcoleRequete implements Runnable {
    private final MainActivity a;
    private final String id, methode, url, entetes, corps;
    private final boolean suivre;

    EcoleRequete(MainActivity a, String id, String methode, String url, String entetes, String corps, boolean suivre) {
        this.a = a; this.id = id; this.methode = methode; this.url = url; this.entetes = entetes; this.corps = corps; this.suivre = suivre;
    }

    @Override
    public void run() {
        HttpURLConnection c = null;
        try {
            URL u = new URL(url);
            if (!"https".equals(u.getProtocol())) { a.ecoleFini(id, 0, "{}", "", "connexion non sécurisée refusée"); return; }
            c = (HttpURLConnection) u.openConnection();
            c.setInstanceFollowRedirects(suivre);
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setRequestMethod("POST".equals(methode) ? "POST" : "GET");
            JSONObject h = new JSONObject(entetes == null || entetes.isEmpty() ? "{}" : entetes);
            for (Iterator<String> it = h.keys(); it.hasNext(); ) { String k = it.next(); c.setRequestProperty(k, h.getString(k)); }
            if (corps != null && !corps.isEmpty() && "POST".equals(methode)) {
                c.setDoOutput(true);
                OutputStream o = c.getOutputStream();
                o.write(corps.getBytes("UTF-8"));
                o.close();
            }
            int st = c.getResponseCode();
            JSONObject rh = new JSONObject();
            for (Map.Entry<String, List<String>> e : c.getHeaderFields().entrySet()) {
                if (e.getKey() == null) continue;
                StringBuilder v = new StringBuilder();
                for (String x : e.getValue()) { if (v.length() > 0) v.append(", "); v.append(x); }
                rh.put(e.getKey().toLowerCase(java.util.Locale.ROOT), v.toString());
            }
            InputStream in = st >= 400 ? c.getErrorStream() : c.getInputStream();
            String texte = "";
            if (in != null) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] t = new byte[16384]; int n;
                while ((n = in.read(t)) > 0) b.write(t, 0, n);
                in.close();
                texte = b.toString("UTF-8");
            }
            a.ecoleFini(id, st, rh.toString(), texte, null);
        } catch (Exception e) {
            a.ecoleFini(id, 0, "{}", "", "réseau indisponible");
        } finally {
            if (c != null) c.disconnect();
        }
    }
}
