// ============================================================================
//  Client Pronote « maison » — remplaçant de Pawnote (objectif : code 100 % à nous).
//  Expose la MÊME interface que window.Pawnote, pour être un remplaçant direct
//  (voir src/ecole.js : createSessionHandle / loginCredentials / loginToken /
//   loginQrCode / cleanURL / timetableFromIntervals / assignmentStatus /
//   gradesOverview / menus).
//
//  ÉTAT : ÉCHAFAUDAGE (I1). Rien n'est encore implémenté : chaque fonction
//  lève « non implémenté ». L'implémentation réelle (I2+) nécessite des FAITS
//  de protocole obtenus en observant le trafic d'un VRAI compte (voir
//  docs/PRONOTE-MAISON.md). On n'ouvre, ne copie ni n'adapte Pawnote ou tout
//  autre code GPL : clean-room non garanti, assumé par l'auteur.
//
//  Ce fichier n'est PAS encore inclus dans le build livré (build.py) : il sert
//  au développement. Bascule finale = une ligne dans ecole.js.
// ============================================================================
(function () {
  "use strict";
  const NON = n => () => { throw new Error("PronoteMaison." + n + " : non implémenté (en attente de capture du protocole, voir docs/PRONOTE-MAISON.md)"); };

  // --- Transport (I2) : enveloppe JSON Pronote, cookies, numéro d'ordre -------
  // À remplir à partir de la capture : forme exacte de la requête/réponse.
  function createSessionHandle(/* fetcher */) {
    // Un « handle » neutre ; sera enrichi par login* (clés de session, user, etc.).
    return { user: null, keys: null, ordre: 0, _fetch: arguments[0] || null };
  }
  const cleanURL = url => String(url || "").trim().replace(/\/+$/, "").replace(/\/(pronote|mobile\.[^/]*|eleve\.html).*$/i, "");

  // --- Connexions (I4–I6) -----------------------------------------------------
  const loginCredentials = NON("loginCredentials"); // {url, kind, username, password, deviceUUID}
  const loginToken       = NON("loginToken");       // {url, kind, username, token, deviceUUID, navigatorIdentifier}
  const loginQrCode      = NON("loginQrCode");       // {deviceUUID, pin, qr}

  // --- Données (I7) -----------------------------------------------------------
  const timetableFromIntervals = NON("timetableFromIntervals"); // (session, Date, Date)
  const assignmentStatus       = NON("assignmentStatus");       // (session, id, fait)
  const gradesOverview         = NON("gradesOverview");         // (session, periode)
  const menus                  = NON("menus");                  // (session, Date)

  window.PronoteMaison = {
    createSessionHandle, cleanURL,
    loginCredentials, loginToken, loginQrCode,
    timetableFromIntervals, assignmentStatus, gradesOverview, menus,
    __maison: true, __version: "0-echafaudage"
  };
})();
