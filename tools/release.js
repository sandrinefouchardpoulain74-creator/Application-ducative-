// Construit la version LIVRÉE (obscurcie) dans release/ à partir de index.html + data/*.js (produits par build.py).
// Notre code (index.html, data/*.js) est minifié et obscurci ; le tiers-partie et les données publiques restent tels quels :
//   ecole/pawnote-lts.js (module Pronote, Pawnote GPL-3.0), qr/, ocr/, maps/ (Natural Earth, domaine public).
// La version lisible et commentée reste dans le dépôt : c'est elle qu'on modifie. L'obscurcissement n'est qu'une étape finale.
// Rappel : ce procédé rend le code DIFFICILE à lire mais pas impossible à extraire — une appli installée peut être décompressée.
const fs = require("fs"), path = require("path"), JO = require("javascript-obfuscator");
const root = path.resolve(__dirname, ".."), out = path.join(root, "release");
const OPT = {
  compact: true, simplify: true,
  controlFlowFlattening: true, controlFlowFlatteningThreshold: 0.6,
  deadCodeInjection: true, deadCodeInjectionThreshold: 0.2,
  stringArray: true, stringArrayThreshold: 0.7, stringArrayEncoding: ["base64"],
  identifierNamesGenerator: "hexadecimal",
  numbersToExpressions: true,
  transformObjectKeys: false,     // garder la forme des données et les ponts window.*
  renameGlobals: false,           // garder les globales (DONNEES_CHARGEES, CARTE_CHARGEE, window.__*)
  unicodeEscapeSequence: false,
  selfDefending: false, debugProtection: false
};
const obf = code => JO.obfuscate(code, OPT).getObfuscatedCode();

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
// 1) index.html : obscurcir le gros <script> final (le bundle de l'appli)
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/<!--[\s\S]*?-->/g, "");   // retirer les commentaires HTML
// Retirer les portes de service de développement (#audit → window.__AUDIT, #test → window.__ECO) :
// elles ne doivent pas exister dans la version livrée.
const avantAudit = html.length;
html = html.replace(/\/\*AUDIT-DEV-DEBUT\*\/[\s\S]*?\/\*AUDIT-DEV-FIN\*\//g, "");
html = html.replace(/\/\*ECOLE-DEV-DEBUT\*\/[\s\S]*?\/\*ECOLE-DEV-FIN\*\//g, "");
html = html.replace(/\/\*TEST-DEV-DEBUT\*\/[\s\S]*?\/\*TEST-DEV-FIN\*\//g, "");
if (/__AUDIT/.test(html)) { console.error("ERREUR : window.__AUDIT encore présent dans la version livrée — abandon."); process.exit(1); }
if (/__ECO\b/.test(html)) { console.error("ERREUR : window.__ECO encore présent dans la version livrée — abandon."); process.exit(1); }
if (/__SAUV/.test(html)) { console.error("ERREUR : window.__SAUV encore présent dans la version livrée — abandon."); process.exit(1); }
if (/__SYNC/.test(html)) { console.error("ERREUR : window.__SYNC encore présent dans la version livrée — abandon."); process.exit(1); }
if (/__AMIS/.test(html)) { console.error("ERREUR : window.__AMIS encore présent dans la version livrée — abandon."); process.exit(1); }
console.log("portes #audit / #test retirées :", avantAudit - html.length, "octets supprimés");
let nScripts = 0;
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (whole, code) => { nScripts++; return "<script>" + obf(code) + "</script>"; });
fs.writeFileSync(path.join(out, "index.html"), html);
console.log("index.html :", Math.round(fs.statSync(path.join(out, "index.html")).size / 1024), "Ko,", nScripts, "scripts obscurcis");
// 2) data/*.js : obscurcir (contenu des chapitres)
fs.mkdirSync(path.join(out, "data"));
let nd = 0;
for (const f of fs.readdirSync(path.join(root, "data")).filter(x => x.endsWith(".js"))) {
  fs.writeFileSync(path.join(out, "data", f), obf(fs.readFileSync(path.join(root, "data", f), "utf8"))); nd++;
}
console.log("data/ :", nd, "fichiers obscurcis");
// 3) tel quel : maps (public), ecole (module Pronote GPL), qr, ocr (tiers-partie)
for (const d of ["maps", "ecole", "qr", "ocr", "fonts"]) {
  if (fs.existsSync(path.join(root, d))) { fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true }); }
}
console.log("maps/ ecole/ qr/ ocr/ fonts/ : copiés tels quels");
