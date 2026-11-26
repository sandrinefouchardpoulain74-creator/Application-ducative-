#!/usr/bin/env bash
# Assemble la version web (PWA) dans le dossier site/ : c'est ce que publie GitHub Pages.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 build.py
rm -rf site && mkdir -p site
cp index.html sw.js site/
cp -r maps data ocr site/
cp web/manifest.webmanifest web/telecharger.html site/
cp -r web/icons site/
touch site/.nojekyll
echo "site/ prêt : $(du -sh site | cut -f1)"
