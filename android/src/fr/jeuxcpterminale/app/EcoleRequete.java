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
    // Liste blanche FIXE : seuls Pronote hébergé + l'annuaire des établissements (index-education.net / .com) et
    // l'infrastructure officielle sont joignables. Elle est CÂBLÉE ici et ne peut PAS être étendue par le JavaScript
    // de la page (plus de méthode `autoriser`/`autoriserHote`) : aucun script ne peut ajouter une adresse pour y
    // exfiltrer des données. Tout le reste est refusé (anti-exfiltration / anti-SSRF).
    private static final String[] SUFFIXES = { "index-education.net", "index-education.com", "education.gouv.fr", "education.fr", "api.gouv.fr" };
    private static final String[] EXACTS = { "lively-feather-1f7a.sandrine-fouchardpoulain74.workers.dev" };
    private static final String[] INTERNES = { ".local", ".internal", ".lan", ".intranet", ".home", ".home.arpa", ".localhost" };

    private static String norm(String host) { String h = host == null ? "" : host.trim().toLowerCase(java.util.Locale.ROOT); while (h.endsWith(".")) h = h.substring(0, h.length() - 1); return h; }
    private static boolean estIp(String h) { return h.indexOf(':') >= 0 || h.matches("^[0-9.]+$"); }
    private static boolean ipInterne(java.net.InetAddress ip) { return ip.isLoopbackAddress() || ip.isSiteLocalAddress() || ip.isLinkLocalAddress() || ip.isAnyLocalAddress() || ip.isMulticastAddress(); }

    static boolean autorise(String host) {
        String h = norm(host);
        for (String x : EXACTS) if (h.equals(x)) return true;
        for (String s : SUFFIXES) if (h.equals(s) || h.endsWith("." + s)) return true;
        return false;
    }
    static boolean interne(String host) {
        String h = norm(host);
        if (h.isEmpty() || h.equals("localhost")) return true;
        for (String suf : INTERNES) if (h.endsWith(suf)) return true;
        if (estIp(h)) { try { return ipInterne(java.net.InetAddress.getByName(h)); } catch (Exception e) { return true; } }
        return !h.contains(".");
    }

    private final Hote a;
    private final String id, methode, url, entetes, corps;
    private final boolean suivre;

    EcoleRequete(Hote a, String id, String methode, String url, String entetes, String corps, boolean suivre) {
        this.a = a; this.id = id; this.methode = methode; this.url = url; this.entetes = entetes; this.corps = corps; this.suivre = suivre;
    }

    @Override
    public void run() {
        HttpURLConnection c = null;
        try {
            URL u = new URL(url);
            if (!"https".equals(u.getProtocol())) { a.ecoleFini(id, 0, "{}", "", "connexion non sécurisée refusée"); return; }
            String host = u.getHost();
            if (host == null || interne(host) || !autorise(host)) { a.ecoleFini(id, 0, "{}", "", "hôte non autorisé"); return; }
            // Anti-SSRF : refuser si le nom se résout vers une adresse interne / privée.
            try { for (java.net.InetAddress ip : java.net.InetAddress.getAllByName(host)) { if (ipInterne(ip)) { a.ecoleFini(id, 0, "{}", "", "adresse interne refusée"); return; } } } catch (Exception ignore) {}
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
