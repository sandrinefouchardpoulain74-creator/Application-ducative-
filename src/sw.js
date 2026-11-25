// Service worker de la version web (GitHub Pages) — produit par build.py, ne pas modifier sw.js à la racine.
// Tout est mis en cache à l'installation : l'appli marche ensuite sans connexion. Aucune donnée n'est envoyée.
const CACHE = "appli-educative-@@VERSION@@";
const FICHIERS = /*@@FICHIERS@@*/;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
