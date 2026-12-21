#!/usr/bin/env node
// Nettoie les .onnx.json des voix Piper pour la version Windows.
//
// Le binaire Piper embarqué (rhasspy/piper 2023.11.14) REFUSE un phoneme_id_map dont une clé n'est pas un unique
// point de code Unicode (« "aɪ" is not a single codepoint ») : les voix récentes de HuggingFace contiennent des
// clés de diphtongues (aɪ aʊ ɔɪ eɪ oʊ) sur 2 points de code → la voix ne se charge pas et la synthèse plante.
// On retire donc du phoneme_id_map toute clé qui n'est pas un unique point de code (les diphtongues, et toute
// autre entrée multi-codepoints) ; les phonèmes simples et les jetons spéciaux (_ ^ $ …) sont conservés.
//
// Usage : node tools/voix-nettoie.js <fichier1.onnx.json> [fichier2.onnx.json ...]
"use strict";
const fs = require("fs");

let total = 0, fichiers = 0;
for (const f of process.argv.slice(2)) {
  let j;
  try { j = JSON.parse(fs.readFileSync(f, "utf8")); }
  catch (e) { console.error("  ✗ illisible : " + f + " (" + e.message + ")"); process.exitCode = 1; continue; }
  const m = j && j.phoneme_id_map;
  if (!m || typeof m !== "object") { console.log("  (pas de phoneme_id_map) " + f); continue; }
  let n = 0;
  for (const k of Object.keys(m)) {
    // [...k] découpe en points de code (gère les paires de substitution) : longueur !== 1 ⇒ multi-codepoints.
    if ([...k].length !== 1) { delete m[k]; n++; }
  }
  fs.writeFileSync(f, JSON.stringify(j));
  console.log("  " + f + " : " + n + " clé(s) multi-codepoints retirée(s)");
  total += n; fichiers++;
}
console.log("✓ voix nettoyées : " + fichiers + " fichier(s), " + total + " clé(s) retirée(s) au total");
