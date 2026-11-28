#!/usr/bin/env bash
# Assemble dans site/ les fichiers (obscurcis) affichés par la version Windows (Tauri).
set -euo pipefail
cd "$(dirname "$0")/.."
./tools/build-release.sh
rm -rf site && mkdir -p site
cp -r release/* site/
echo "site/ prêt : $(du -sh site | cut -f1)"
