// Service worker de la version web (GitHub Pages) — produit par build.py, ne pas modifier sw.js à la racine.
// Tout est mis en cache à l'installation : l'appli marche ensuite sans connexion. Aucune donnée n'est envoyée.
const CACHE = "appli-educative-216065a82c0d";
const FICHIERS = [
"index.html",
"manifest.webmanifest",
"icons/icon-192.png",
"icons/icon-512.png",
"maps/continents.js",
"maps/france-departements.js",
"maps/france-fleuves.js",
"maps/france-massifs.js",
"maps/france-regions.js",
"maps/monde.js",
"maps/oceanie.js",
"data/allemand.js",
"data/anglais.js",
"data/arabe.js",
"data/basque.js",
"data/breton.js",
"data/catalan.js",
"data/chinois.js",
"data/corse.js",
"data/creole.js",
"data/dgemc.js",
"data/emc.js",
"data/ens-sci.js",
"data/espagnol.js",
"data/francais.js",
"data/geographie.js",
"data/grec.js",
"data/hebreu.js",
"data/hggsp.js",
"data/histoire.js",
"data/hlp.js",
"data/italien.js",
"data/japonais.js",
"data/latin.js",
"data/llcer.js",
"data/lsf.js",
"data/maths.js",
"data/neerlandais.js",
"data/nsi.js",
"data/occitan.js",
"data/pc.js",
"data/polonais.js",
"data/portugais.js",
"data/russe.js",
"data/sciences.js",
"data/ses.js",
"data/si.js",
"data/snt.js",
"data/svt.js",
"data/techno.js",
"data/turc.js",
"ocr/fra.traineddata.gz",
"ocr/tesseract-core-lstm.wasm.js",
"ocr/tesseract-core-simd-lstm.wasm.js",
"ocr/tesseract.min.js",
"ocr/worker.min.js"
];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
