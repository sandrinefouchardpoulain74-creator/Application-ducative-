# Outils de développement (hors appli)
- `gen/` : générateurs Python des chapitres de langues régionales (CP→6e). Toujours corriger le générateur puis régénérer, jamais le fichier produit.
- `fix/fixq.py` : remplacement ciblé de questions dans `src/data`.
- `tests/` : tests Playwright de non-régression (`NODE_PATH=$(npm root -g) node tests/X.js <dossier>`).
Les chemins absolus internes renvoient au dossier de travail de la session ; adaptez-les si besoin.
