package fr.jeuxcpterminale.app;

import android.content.Context;

/** Ce qui héberge la page de l'onglet École : l'appli (MainActivity) ou la synchronisation en arrière-plan (SyncWorker). */
public interface Hote {
    Context contexte();
    /** Renvoie la réponse d'une requête Pronote à la page. */
    void ecoleFini(String id, int statut, String entetes, String corps, String erreur);
    /** Exécute du JavaScript dans la page (fil de l'interface). */
    void js(String code);
    /** Fin de la synchronisation en arrière-plan (ignoré par l'appli au premier plan). */
    void syncTermine();
}
