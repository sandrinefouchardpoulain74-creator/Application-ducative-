#!/usr/bin/env bash
# Récupère les modèles de VOIX NEURONALE embarquée (Piper via sherpa-onnx) et les range dans
# <dest>/{fr,en} + une seule copie ALLÉGÉE d'espeak-ng-data dans <dest>/espeak-ng-data.
# Appelé au moment du build (CI) ; les modèles ne sont jamais commités. Tout est 100 % hors ligne.
#
# Voix LÉGÈRES (sécurité mémoire : plus de qualité « high ») :
#   FR : fr_FR-siwis-low   (~20 Mo)      EN : en_GB-cori-medium (~63 Mo, même voix « cori » que la high)
# espeak-ng-data : réduit à anglais + français + fichiers communs (une seule fois), au lieu de
# ~19 Mo par voix pour toutes les langues → ~2 Mo partagés.
set -euo pipefail

DEST="${1:-release/voix}"
BASE="https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

modele() {  # <paquet> <dossier-sortie> <nom-de-base-du-modele>
  local pkg="$1" out="$2" vb="$3"
  echo ">> $pkg"
  curl -fsSL --retry 4 --retry-delay 3 -o "$tmp/$pkg.tar.bz2" "$BASE/$pkg.tar.bz2"
  tar xjf "$tmp/$pkg.tar.bz2" -C "$tmp"
  rm -rf "$out"; mkdir -p "$out"
  cp "$tmp/$pkg/$vb.onnx"   "$out/model.onnx"
  cp "$tmp/$pkg/tokens.txt" "$out/tokens.txt"
  [ -f "$tmp/$pkg/MODEL_CARD" ] && cp "$tmp/$pkg/MODEL_CARD" "$out/MODEL_CARD" || true
}

# espeak-ng-data allégé : fichiers communs + dictionnaires/langues anglais et français seulement.
espeak_min() {  # <source-espeak-ng-data> <dossier-sortie>
  local src="$1" out="$2"
  rm -rf "$out"; mkdir -p "$out/lang/gmw" "$out/lang/roa"
  for f in phondata phonindex phontab intonations config phondata-manifest en_dict fr_dict; do
    [ -e "$src/$f" ] && cp -a "$src/$f" "$out/"
  done
  cp -a "$src"/lang/gmw/en* "$out/lang/gmw/" 2>/dev/null || true
  cp -a "$src"/lang/roa/fr* "$out/lang/roa/" 2>/dev/null || true
  [ -d "$src/voices" ] && cp -a "$src/voices" "$out/"
  rmdir "$out"/lang/* 2>/dev/null || true   # enlève les sous-dossiers lang restés vides
}

modele "vits-piper-fr_FR-siwis-low"   "$DEST/fr" "fr_FR-siwis-low"
modele "vits-piper-en_GB-cori-medium" "$DEST/en" "en_GB-cori-medium"
# une seule copie d'espeak-ng-data (prise depuis la voix FR), partagée par les deux voix
espeak_min "$tmp/vits-piper-fr_FR-siwis-low/espeak-ng-data" "$DEST/espeak-ng-data"

echo "Voix prêtes dans $DEST :"
du -sh "$DEST"/* 2>/dev/null || true
