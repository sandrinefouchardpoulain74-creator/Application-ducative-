#!/usr/bin/env bash
# Assemble dans site/ les fichiers affichés par la version Windows (Tauri) : appli, cartes, données, OCR.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 build.py
rm -rf site && mkdir -p site
cp index.html site/
cp -r maps data ocr ecole qr site/
echo "site/ prêt : $(du -sh site | cut -f1)"
