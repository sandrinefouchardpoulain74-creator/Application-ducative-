#!/usr/bin/env bash
# Construit la version LIVRÉE (obscurcie) dans release/ : build.py puis tools/release.js.
# C'est release/ qui part dans l'APK et l'installateur Windows, jamais la version lisible.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 build.py
node -e "require.resolve('javascript-obfuscator')" 2>/dev/null || npm install --no-save javascript-obfuscator@5.11.0
node tools/release.js
