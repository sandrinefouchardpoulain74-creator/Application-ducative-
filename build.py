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

  data/<matière>.js     : (produit) contenu des chapitres d'une matière, chargé seulement à l'ouverture de la matière ;
                          index.html n'en garde qu'un sommaire (titres, nombre de questions). Nécessite node.

Usage : python3 build.py   ->   écrit index.html et data/*.js (hors ligne, sans dépendance externe)
"""
import pathlib
root = pathlib.Path(__file__).parent
src = root / "src"
page = (src / "app.html").read_text(encoding="utf-8")
# Données découpées par matière (lot 9) : le contenu des chapitres de chaque matière va dans data/<matière>.js,
# chargé seulement quand on ouvre la matière ; index.html ne garde qu'un sommaire (titre, thème, nombre de questions).
import json, subprocess, shutil
info = json.loads(subprocess.run(["node", str(root / "tools" / "index_donnees.js")], check=True, capture_output=True, text=True).stdout)
bloque = {i for r in info if not r["ok"] for i in r["ids"]}          # matières qui ont un fichier non découpable
paresseux = sorted({r["ids"][0] for r in info if r["ok"]} - bloque)
sortie = root / "data"
shutil.rmtree(sortie, ignore_errors=True); sortie.mkdir()
morceaux, sommaire = [], {}
for r in info:
    txt = (src / "data" / r["f"]).read_text(encoding="utf-8")
    if r["ok"] and r["ids"][0] in paresseux:
        mid = r["ids"][0]
        sommaire.setdefault(mid, []).extend(r["ch"])
        (sortie / (mid + ".js")).open("a", encoding="utf-8").write(txt + "\n")
    else:
        morceaux.append(txt)
for mid in paresseux:
    f = sortie / (mid + ".js")
    f.write_text("DONNEES_CHARGEES(" + json.dumps(mid) + ", function (ajouterChapitres) {\n" + f.read_text(encoding="utf-8") + "});\n", encoding="utf-8")
# sommaire : des chapitres « résumés » (lazy) qui prennent la place des vrais jusqu'au chargement de la matière
stub = []
for mid, chs in sommaire.items():
    par = {}
    for niv, titre, theme, nq, fiche in chs:
        par.setdefault(niv, []).append({"titre": titre, "theme": theme, "fiche": fiche, "questions": {"length": nq}, "lazy": 1})
    for niv, l in par.items():
        stub.append("ajouterChapitres(%s, %s, %s);" % (json.dumps(mid), json.dumps(niv), json.dumps(l, ensure_ascii=False, separators=(",", ":"))))
morceaux.append("  DONNEES_A_CHARGER(%s);\n  " % json.dumps(paresseux) + "\n  ".join(stub))
data = "\n".join(morceaux)
page = page.replace("/*@@CSS@@*/", (src / "style.css").read_text(encoding="utf-8"))
page = page.replace("/*@@THEME@@*/", (src / "theme.css").read_text(encoding="utf-8"))
page = page.replace("/*@@DATA@@*/", data)
page = page.replace("/*@@APP@@*/", (src / "app.js").read_text(encoding="utf-8"))
page = page.replace("/*@@RECHERCHE@@*/", (src / "recherche.js").read_text(encoding="utf-8"))
page = page.replace("/*@@DICTEES@@*/", (src / "dictees.js").read_text(encoding="utf-8"))
page = page.replace("/*@@PRONONCIATION@@*/", (src / "prononciation.js").read_text(encoding="utf-8"))
page = page.replace("/*@@TRAIN@@*/", (src / "train.js").read_text(encoding="utf-8"))
page = page.replace("/*@@AIDE@@*/", (src / "aidememoire.js").read_text(encoding="utf-8"))
page = page.replace("/*@@ECOLE@@*/", (src / "ecole.js").read_text(encoding="utf-8"))
page = page.replace("/*@@REVISION@@*/", (src / "revision.js").read_text(encoding="utf-8"))
page = page.replace("/*@@ANNALES@@*/", (src / "annales.js").read_text(encoding="utf-8"))
page = page.replace("/*@@SYNC@@*/", (src / "sync.js").read_text(encoding="utf-8"))
page = page.replace("/*@@AMIS@@*/", (src / "amis.js").read_text(encoding="utf-8"))
page = page.replace("/*@@CARTES@@*/", (src / "cartes.js").read_text(encoding="utf-8"))
import re as _re
VERSION = _re.search(r'android:versionName="([^"]+)"', (root / "android" / "AndroidManifest.xml").read_text(encoding="utf-8")).group(1)
page = page.replace("/*@@SHELL@@*/", (src / "shell.js").read_text(encoding="utf-8").replace("@@VERSION@@", VERSION))
page = page.replace("/*@@STATS@@*/", (src / "stats.js").read_text(encoding="utf-8"))
page = page.replace("/*@@FLASH@@*/", (src / "flashcards.js").read_text(encoding="utf-8"))
page = page.replace("/*@@QUIZ@@*/", (src / "quizrapide.js").read_text(encoding="utf-8"))
page = page.replace("/*@@DEFI@@*/", (src / "defi.js").read_text(encoding="utf-8"))
page = page.replace("/*@@LIGUE@@*/", (src / "ligue.js").read_text(encoding="utf-8"))
page = page.replace("/*@@BOUTIQUE@@*/", (src / "boutique.js").read_text(encoding="utf-8"))
page = page.replace("/*@@COFFRES@@*/", (src / "coffres.js").read_text(encoding="utf-8"))
page = page.replace("/*@@SAISONS@@*/", (src / "saisons.js").read_text(encoding="utf-8"))
page = page.replace("/*@@ATELIER@@*/", (src / "atelier.js").read_text(encoding="utf-8"))
page = page.replace("/*@@JOKERS@@*/", (src / "jokers.js").read_text(encoding="utf-8"))
page = page.replace("/*@@TITRES@@*/", (src / "titres.js").read_text(encoding="utf-8"))
page = page.replace("/*@@AMBIANCES@@*/", (src / "ambiances.js").read_text(encoding="utf-8"))
page = page.replace("/*@@PARTAGE@@*/", (src / "partage.js").read_text(encoding="utf-8"))
page = page.replace("/*@@CONCENTRATION@@*/", (src / "concentration.js").read_text(encoding="utf-8"))
page = page.replace("/*@@EVENEMENTS@@*/", (src / "evenements.js").read_text(encoding="utf-8"))
page = page.replace("/*@@AVENT@@*/", (src / "avent.js").read_text(encoding="utf-8"))
page = page.replace("/*@@RECOMPENSES@@*/", (src / "recompenses.js").read_text(encoding="utf-8"))
page = page.replace("/*@@MASCOTTE@@*/", (src / "mascotte.js").read_text(encoding="utf-8"))
page = page.replace("/*@@EFFETS@@*/", (src / "effets.js").read_text(encoding="utf-8"))
page = page.replace("/*@@COLLECTION@@*/", (src / "collection.js").read_text(encoding="utf-8"))
(root / "index.html").write_text(page, encoding="utf-8")
print("index.html :", len(page.encode("utf-8")) // 1024, "Ko ;", len(paresseux), "matières dans data/ :", sum(f.stat().st_size for f in sortie.glob("*.js")) // 1024, "Ko")
