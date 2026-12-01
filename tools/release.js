// Construit la version LIVRÉE (obscurcie) dans release/ à partir de index.html + data/*.js (produits par build.py).
// Notre code (index.html, data/*.js) est minifié et obscurci ; le tiers-partie et les données publiques restent tels quels :
//   ecole/pawnote-lts.js (module Pronote, Pawnote GPL-3.0), qr/, ocr/, maps/ (Natural Earth, domaine public).
// La version lisible et commentée reste dans le dépôt : c'est elle qu'on modifie. L'obscurcissement n'est qu'une étape finale.
// Rappel : ce procédé rend le code DIFFICILE à lire mais pas impossible à extraire — une appli installée peut être décompressée.
const fs = require("fs"), path = require("path"), JO = require("javascript-obfuscator");
const root = path.resolve(__dirname, ".."), out = path.join(root, "release");
const COMMUN = {
  compact: true, simplify: true,          // sortie sur une seule ligne
  identifierNamesGenerator: "hexadecimal",
  numbersToExpressions: true,
  transformObjectKeys: false,     // garder la forme des données et les ponts window.*
  renameGlobals: false,           // garder les globales (DONNEES_CHARGEES, CARTE_CHARGEE, window.__*)
  unicodeEscapeSequence: false,
  selfDefending: false, debugProtection: false
};
// Profil MAX pour la logique (index.html) : chaînes toutes encodées (base64) + pivotées/mélangées +
// décalage d'index, enveloppées dans des fonctions, control-flow aplati, code mort injecté.
// (splitStrings volontairement désactivé : il doublait la taille du bundle pour un gain d'opacité faible.)
const OPT_CODE = Object.assign({}, COMMUN, {
  controlFlowFlattening: true, controlFlowFlatteningThreshold: 0.75,
  deadCodeInjection: true, deadCodeInjectionThreshold: 0.2,
  stringArray: true, stringArrayThreshold: 1, stringArrayEncoding: ["base64"],
  stringArrayRotate: true, stringArrayShuffle: true, stringArrayIndexShift: true,
  stringArrayWrappersCount: 2, stringArrayWrappersType: "function", stringArrayWrappersParametersMaxCount: 4
});
// Profil DONNÉES (data/*.js) : déjà illisibles ; on évite flattening/deadcode/splitStrings
// pour ne PAS gonfler la taille ni ralentir le démarrage (40 fichiers volumineux).
const OPT_DATA = Object.assign({}, COMMUN, {
  controlFlowFlattening: false, deadCodeInjection: false,
  stringArray: true, stringArrayThreshold: 1, stringArrayEncoding: ["base64"],
  stringArrayRotate: true, stringArrayShuffle: true, splitStrings: false
});
const obf = (code, opt) => JO.obfuscate(code, opt).getObfuscatedCode();

fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
// 1) index.html : obscurcir le gros <script> final (le bundle de l'appli)
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/<!--[\s\S]*?-->/g, "");   // retirer les commentaires HTML
// B5 : retirer les commentaires CSS et compacter le <style> (conservateur : on ne touche
// pas aux espaces simples sur une même ligne, pour ne pas altérer d'éventuelles chaînes content:"").
html = html.replace(/<style>([\s\S]*?)<\/style>/g, (whole, css) => {
  css = css.replace(/\/\*[\s\S]*?\*\//g, "");    // commentaires CSS
  css = css.replace(/\s*\n\s*/g, " ");            // retours à la ligne + indentation → un espace
  css = css.replace(/[ \t]{2,}/g, " ").trim();    // espaces/tabs multiples → un espace
  return "<style>" + css + "</style>";
});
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
if (/__TEST\b/.test(html)) { console.error("ERREUR : window.__TEST encore présent dans la version livrée — abandon."); process.exit(1); }
console.log("portes #audit / #test retirées :", avantAudit - html.length, "octets supprimés");
let nScripts = 0;
html = html.replace(/<script>([\s\S]*?)<\/script>/g, (whole, code) => { nScripts++; return "<script>" + obf(code, OPT_CODE) + "</script>"; });
fs.writeFileSync(path.join(out, "index.html"), html);
console.log("index.html :", Math.round(fs.statSync(path.join(out, "index.html")).size / 1024), "Ko,", nScripts, "scripts obscurcis");
// 2) data/*.js : obscurcir (contenu des chapitres)
fs.mkdirSync(path.join(out, "data"));
let nd = 0;
for (const f of fs.readdirSync(path.join(root, "data")).filter(x => x.endsWith(".js"))) {
  fs.writeFileSync(path.join(out, "data", f), obf(fs.readFileSync(path.join(root, "data", f), "utf8"), OPT_DATA)); nd++;
}
console.log("data/ :", nd, "fichiers obscurcis");
// 3) tel quel : maps (public), ecole (module Pronote GPL), qr, ocr (tiers-partie)
for (const d of ["maps", "ecole", "qr", "ocr", "fonts"]) {
  if (fs.existsSync(path.join(root, d))) { fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true }); }
}
console.log("maps/ ecole/ qr/ ocr/ fonts/ : copiés tels quels");
