#!/usr/bin/env bash
# Prépare la voix embarquée pour la version Windows (Tauri) : binaire local Piper + 2 voix Piper
# (français « siwis-medium », anglais britannique « cori-medium ») — compatibles avec ce binaire Piper
# (l'ancien « upmc » plantait). Appelé par .github/workflows/windows.yml avant
# « tauri build », qui embarque le dossier obtenu comme ressources (voir bundle.resources).
# Usage : bash tools/voix-fetch-win.sh [dossier-destination]   (défaut : src-tauri/voix)
set -euo pipefail

DEST="${1:-src-tauri/voix}"
PIPER_URL="https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip"
HF="https://huggingface.co/rhasspy/piper-voices/resolve/main"

mkdir -p "$DEST/fr-en"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "→ Piper (binaire Windows)…"
curl -fsSL "$PIPER_URL" -o "$tmp/piper.zip"
# Extraction robuste : unzip (si présent), sinon PowerShell Expand-Archive (toujours dispo sur
# les runners Windows ; le tar de git-bash ne sait pas lire un .zip → ancien échec), sinon tar.
( cd "$tmp"
  if command -v unzip >/dev/null 2>&1; then
    unzip -q piper.zip
  elif command -v powershell >/dev/null 2>&1; then
    win="$(pwd -W 2>/dev/null || pwd)"
    powershell -NoProfile -Command "Expand-Archive -Force -LiteralPath '$win\\piper.zip' -DestinationPath '$win'"
  else
    tar -xf piper.zip
  fi )
if [ ! -d "$tmp/piper" ]; then echo "ERREUR : dossier piper introuvable après extraction" >&2; ls -la "$tmp" >&2; exit 1; fi
rm -rf "$DEST/piper"
mv "$tmp/piper" "$DEST/piper"

echo "→ Voix française (fr_FR-siwis-medium)…"
curl -fsSL "$HF/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx"      -o "$DEST/fr-en/fr_FR-siwis-medium.onnx"
curl -fsSL "$HF/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx.json" -o "$DEST/fr-en/fr_FR-siwis-medium.onnx.json"

echo "→ Voix anglaise britannique (en_GB-cori-medium)…"
curl -fsSL "$HF/en/en_GB/cori/medium/en_GB-cori-medium.onnx"          -o "$DEST/fr-en/en_GB-cori-medium.onnx"
curl -fsSL "$HF/en/en_GB/cori/medium/en_GB-cori-medium.onnx.json"     -o "$DEST/fr-en/en_GB-cori-medium.onnx.json"

echo "→ Nettoyage des voix (clés de diphtongues incompatibles avec ce Piper)…"
node tools/voix-nettoie.js "$DEST/fr-en/fr_FR-siwis-medium.onnx.json" "$DEST/fr-en/en_GB-cori-medium.onnx.json"

echo "✓ Voix Windows prête dans $DEST"
ls -l "$DEST/piper/piper.exe" "$DEST/fr-en/"*.onnx "$DEST/fr-en/"*.json
