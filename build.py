#!/usr/bin/env python3
"""Assemble le fichier unique index.html à partir de src/.

  src/app.html          : page, styles et moteur existant (synthèse vocale, jeux, zoom, PWA)
  src/style.css         : styles de la nouvelle navigation
  src/theme.css         : thème visuel (couleurs, typographie, mode sombre) qui s'applique par-dessus
  src/data/*.js         : LA structure de données PROGRAMME (00-structure.js), puis le contenu
                          de chaque matière (un fichier par matière, ordre alphabétique)
  src/app.js            : accueil, page matière, fiche de cours, test, bilan
  src/train.js          : moteur commun « Entraînement » et exercices propres à chaque matière
  src/cartes.js         : jeu « Cartes » (visionneuse SVG, modes de jeu) ; les cartes sont dans maps/*.js
  src/shell.js          : navigation (pile d'écrans, onglets, retour), premier lancement, Progrès, Réglages

Usage : python3 build.py   ->   écrit index.html (autonome, sans dépendance externe)
"""
import pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
page = (src / "app.html").read_text(encoding="utf-8")
data = "\n".join(f.read_text(encoding="utf-8") for f in sorted((src / "data").glob("*.js")))
page = page.replace("/*@@CSS@@*/", (src / "style.css").read_text(encoding="utf-8"))
page = page.replace("/*@@THEME@@*/", (src / "theme.css").read_text(encoding="utf-8"))
page = page.replace("/*@@DATA@@*/", data)
page = page.replace("/*@@APP@@*/", (src / "app.js").read_text(encoding="utf-8"))
page = page.replace("/*@@TRAIN@@*/", (src / "train.js").read_text(encoding="utf-8"))
page = page.replace("/*@@CARTES@@*/", (src / "cartes.js").read_text(encoding="utf-8"))
page = page.replace("/*@@SHELL@@*/", (src / "shell.js").read_text(encoding="utf-8"))
(root / "index.html").write_text(page, encoding="utf-8")
print("index.html :", len(page.encode("utf-8")) // 1024, "Ko")
