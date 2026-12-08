#!/usr/bin/env bash
# Récupère les modèles de VOIX NEURONALE embarquée (Piper via sherpa-onnx) et les range
# dans <dest>/{fr,en}. Appelé au moment du build (CI) ; les modèles ne sont jamais commités.
# Une fois dans l'APK / l'installeur, tout fonctionne 100 % hors ligne.
#
#   Voix validées (« voix 3 ») :
#     FR : fr_FR-upmc-medium   EN : en_GB-cori-high
set -euo pipefail

DEST="${1:-release/voix}"
BASE="https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

fetch() {  # <paquet> <dossier-sortie> <nom-de-base-du-modele>
  local pkg="$1" out="$2" vb="$3"
  echo ">> $pkg"
  curl -fsSL --retry 4 --retry-delay 3 -o "$tmp/$pkg.tar.bz2" "$BASE/$pkg.tar.bz2"
  tar xjf "$tmp/$pkg.tar.bz2" -C "$tmp"
  rm -rf "$out"; mkdir -p "$out"
  cp "$tmp/$pkg/$vb.onnx"      "$out/model.onnx"
  cp "$tmp/$pkg/tokens.txt"    "$out/tokens.txt"
  cp -r "$tmp/$pkg/espeak-ng-data" "$out/espeak-ng-data"
  # licence / origine de la voix, pour les crédits
  [ -f "$tmp/$pkg/MODEL_CARD" ] && cp "$tmp/$pkg/MODEL_CARD" "$out/MODEL_CARD" || true
}

fetch "vits-piper-fr_FR-upmc-medium" "$DEST/fr" "fr_FR-upmc-medium"
fetch "vits-piper-en_GB-cori-high"   "$DEST/en" "en_GB-cori-high"

echo "Voix prêtes dans $DEST :"
du -sh "$DEST"/* 2>/dev/null || true
