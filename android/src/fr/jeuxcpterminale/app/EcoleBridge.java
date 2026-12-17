package fr.jeuxcpterminale.app;

import android.content.Context;
import android.webkit.JavascriptInterface;

/**
 * Objet « AndroidEcole » (onglet École, Pronote via Pawnote-LTS) :
 *  - requete() : requête HTTPS directe du téléphone vers le serveur Pronote (aucun serveur intermédiaire) ;
 *  - coffre chiffré (Coffre : AES-GCM, clé dans l'Android Keystore) ; effacerTout() ;
 *  - notifications : notifier(), planifier() (rappels à heure fixe), synchronisation en arrière-plan.
 */
public final class EcoleBridge {
    private final Hote h;

    public EcoleBridge(Hote hote) { h = hote; }

    @JavascriptInterface
    public void requete(String id, String methode, String url, String entetes, String corps, boolean suivre) {
        new Thread(new EcoleRequete(h, id, methode, url, entetes, corps, suivre)).start();
    }

    /** Autorise l'hôte Pronote de l'établissement dans la liste blanche de requete() (appelé à la connexion). */
    @JavascriptInterface
    public void autoriserHote(String host) { EcoleRequete.autoriser(host); }

    /** Connexion par ENT / ÉduConnect : ouvre la page officielle de l'ENT (l'appli ne voit pas les identifiants). */
    @JavascriptInterface
    public void ouvrirEnt(String id, String casURL, String base) {
        if (h instanceof MainActivity) { MainActivity a = (MainActivity) h; a.runOnUiThread(new EntConnexion(a, id, casURL, base)); }
        else h.js("window.__entRetour && window.__entRetour(" + MainActivity.jsString(id) + ",null,'indisponible')");
    }

    /** Position approximative pour chercher les établissements proches (seulement dans l'appli au premier plan). */
    @JavascriptInterface
    public void position(String id) {
        if (h instanceof MainActivity) { MainActivity a = (MainActivity) h; a.runOnUiThread(new EcolePositionLancement(a, id)); }
        else h.js("window.__posRetour && window.__posRetour(" + MainActivity.jsString(id) + ",0,0,'introuvable')");
    }

    @JavascriptInterface public boolean coffreDisponible() { return Coffre.disponible(); }
    @JavascriptInterface public boolean sauver(String nom, String valeur) { return Coffre.sauver(h.contexte(), nom, valeur); }
    @JavascriptInterface public String lire(String nom) { return Coffre.lire(h.contexte(), nom); }

    /** Se déconnecter et tout effacer : données chiffrées, clé du Keystore, rappels et synchronisation. */
    @JavascriptInterface
    public void effacerTout() {
        Notifs.annulerTout(h.contexte());
        Coffre.effacerTout(h.contexte());
    }

    // ----- Notifications -----
    @JavascriptInterface public boolean notifAutorisees() { return Notifs.autorisees(h.contexte()); }

    /** Demande l'autorisation d'afficher des notifications (Android 13+) ; réponse : window.__notifPerm(id, accordée). */
    @JavascriptInterface
    public void demanderNotif(String id) {
        if (h instanceof MainActivity) ((MainActivity) h).demanderNotif(id);
        else h.js("window.__notifPerm && window.__notifPerm(" + MainActivity.jsString(id) + "," + Notifs.autorisees(h.contexte()) + ")");
    }

    /** Notifications immédiates : [{titre, texte, action}] (nouvelle note, cours annulé, changement de salle). */
    @JavascriptInterface public void notifier(String liste) { Notifs.afficherListe(h.contexte(), liste); }

    /** Rappels à heure fixe calculés par la page : {"alarmes":[{t, titre, texte, action}]} ; remplace les précédents. */
    @JavascriptInterface
    public void planifier(String plan) {
        Coffre.sauver(h.contexte(), "plan", plan);
        Planif.reprogrammer(h.contexte());
    }

    /** Synchronisation en arrière-plan (WorkManager) : activée tant qu'une notification est demandée. */
    @JavascriptInterface public void synchroFond(boolean active) { Notifs.synchro(h.contexte(), active); }

    /** Notification « en cours » : {"on":bool,"cours":[{d,f,m,s}]} (cours du jour) ; gardée chiffrée, puis (re)programmée. */
    @JavascriptInterface
    public void coursPendant(String json) {
        Coffre.sauver(h.contexte(), "cours_pendant", json);
        CoursNotif.reprogrammer(h.contexte());
    }

    @JavascriptInterface public void syncTermine() { h.syncTermine(); }

    /** Widget écran d'accueil : mini-cache {cours, devoirs, maj} écrit après chaque synchro, puis widgets rafraîchis. */
    @JavascriptInterface
    public void widget(String json) {
        h.contexte().getSharedPreferences(WidgetEDT.PREFS, Context.MODE_PRIVATE).edit().putString("data", json).apply();
        WidgetEDT.majTous(h.contexte());
    }

    /** Partage l'emploi du temps en .ics : écrit un fichier temporaire et ouvre le sélecteur Android (agenda, mail…). */
    @JavascriptInterface
    public void partagerIcs(String nom, String contenu) {
        android.content.Context c = h.contexte();
        try {
            java.io.File dir = new java.io.File(c.getCacheDir(), "partage"); dir.mkdirs();
            java.io.File f = new java.io.File(dir, (nom != null && nom.endsWith(".ics")) ? nom : "emploi-du-temps.ics");
            java.io.FileOutputStream o = new java.io.FileOutputStream(f); o.write(contenu.getBytes("UTF-8")); o.close();
            android.net.Uri uri = androidx.core.content.FileProvider.getUriForFile(c, "fr.jeuxcpterminale.app.fileprovider", f);
            android.content.Intent envoi = new android.content.Intent(android.content.Intent.ACTION_SEND)
                .setType("text/calendar").putExtra(android.content.Intent.EXTRA_STREAM, uri)
                .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            android.content.Intent ch = android.content.Intent.createChooser(envoi, "Ajouter à mon agenda")
                .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK | android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            c.startActivity(ch);
        } catch (Exception e) { /* partage impossible : la page propose aussi le téléchargement direct */ }
    }
}
