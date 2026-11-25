#!/usr/bin/env python3
"""Génère les cartes SVG du jeu « Cartes » (dossier maps/) à partir de Natural Earth.

Source : Natural Earth (https://www.naturalearthdata.com), données dans le domaine public.
Fichiers attendus dans le dossier passé en argument (téléchargés depuis
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) :
  ne_10m_admin_0_countries_fra.geojson   (frontières selon le point de vue français)
  ne_10m_admin_0_countries.geojson       (pour le contour du Sahara occidental)

Outil : mapshaper (npm i -g mapshaper) pour la projection et la simplification.
Usage : python3 tools/build_maps.py <dossier_natural_earth>
Chaque carte produit maps/<id>.js qui appelle CARTE_CHARGEE("<id>", {...}) : le fichier
n'est chargé par l'application qu'à l'ouverture de la carte.
"""
import json, math, pathlib, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "maps"
# Territoires sans intérêt pour le jeu (bases, récifs, zones minuscules) : non dessinés
DROP = {"ATA", "BRT", "PGA", "SCR", "USG", "ESB", "WSB", "BRI", "ATC", "CSI", "UMI", "CLP", "KAB", "CNM", "KAS"}


def sh(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode:
        sys.exit("échec : " + cmd + "\n" + r.stderr)
    return r.stdout


def ring_area(r):
    return sum(r[i - 1][0] * r[i][1] - r[i][0] * r[i - 1][1] for i in range(len(r))) / 2


def ring_centroid(r):
    a = ring_area(r)
    if abs(a) < 1e-9:
        xs, ys = zip(*r)
        return sum(xs) / len(xs), sum(ys) / len(ys)
    cx = cy = 0
    for i in range(len(r)):
        x0, y0 = r[i - 1]; x1, y1 = r[i]
        f = x0 * y1 - x1 * y0
        cx += (x0 + x1) * f; cy += (y0 + y1) * f
    return cx / (6 * a), cy / (6 * a)


def num(v):
    t = ("%.1f" % v).rstrip("0").rstrip(".")
    return "0" if t in ("-0", "") else t


def to_svg(features, scale, ox, oy, nd=1, min_ring=0.6):
    """Convertit les polygones projetés en chemins SVG (coordonnées arrondies, relatives)."""
    items = []
    for f in features:
        g = f["geometry"]
        if not g:
            continue
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        d, best, tot = [], None, 0
        minx = miny = 1e18; maxx = maxy = -1e18
        # anneaux extérieurs minuscules (îlots) retirés, sauf le plus grand du territoire
        big = max((abs(ring_area([(x * scale, y * scale) for x, y in pp[0]])) for pp in polys), default=0)
        for p in polys:
            if p is not None and abs(ring_area([(x * scale, y * scale) for x, y in p[0]])) < min_ring and abs(ring_area([(x * scale, y * scale) for x, y in p[0]])) < big:
                continue
            for k, ring in enumerate(p):
                pts = [((x - ox) * scale, (oy - y) * scale) for x, y in ring]
                q = []
                for x, y in pts:
                    x, y = round(x, nd), round(y, nd)
                    if not q or (x, y) != q[-1]:
                        q.append((x, y))
                if len(q) < 4:
                    continue
                a = abs(ring_area(q))
                if k == 0:
                    tot += a
                    if not best or a > best[0]:
                        best = (a, q)
                s = "M" + num(q[0][0]) + " " + num(q[0][1])
                px, py = q[0]
                for x, y in q[1:]:
                    s += "l" + num(x - px) + " " + num(y - py)
                    px, py = x, y
                d.append(s.replace(" -", "-") + "z")
        p = f["properties"]
        if not d:
            # territoire trop petit pour être dessiné (ex. Vatican) : simple point cliquable
            pts = [((x - ox) * scale, (oy - y) * scale) for pp in polys for x, y in pp[0]]
            if not pts:
                continue
            cx = sum(x for x, _ in pts) / len(pts); cy = sum(y for _, y in pts) / len(pts)
            items.append({"id": p["id"], "d": "", "c": [round(cx, 1), round(cy, 1)],
                          "b": [round(cx), round(cy), round(cx), round(cy)], "a": 0})
            continue
        cx, cy = ring_centroid(best[1])
        # cadre : celui du contour principal (ex. la France sans l'outre-mer)
        minx = min(x for x, _ in best[1]); maxx = max(x for x, _ in best[1])
        miny = min(y for _, y in best[1]); maxy = max(y for _, y in best[1])
        items.append({"id": p["id"], "d": "".join(d), "c": [round(cx, 1), round(cy, 1)],
                      "b": [round(minx), round(miny), round(maxx), round(maxy)], "a": round(tot)})
    return items


def build_monde(src):
    tmp = pathlib.Path(tempfile.mkdtemp())
    fra = json.load(open(src / "ne_10m_admin_0_countries_fra.geojson"))
    dft = json.load(open(src / "ne_10m_admin_0_countries.geojson"))
    base = []
    for f in fra["features"]:
        p = f["properties"]
        if p["ADM0_A3"] in DROP:
            continue
        base.append({"type": "Feature", "properties": {"id": p["ADM0_A3"]}, "geometry": f["geometry"]})
    sah = [{"type": "Feature", "properties": {"id": "SAH"}, "geometry": f["geometry"]}
           for f in dft["features"] if f["properties"]["ADM0_A3"] == "SAH"]
    json.dump({"type": "FeatureCollection", "features": base}, open(tmp / "base.json", "w"))
    json.dump({"type": "FeatureCollection", "features": sah}, open(tmp / "sah.json", "w"))
    # Le Sahara occidental, au statut non réglé, est retiré du Maroc et tracé à part
    sh(f"mapshaper {tmp/'base.json'} -erase {tmp/'sah.json'} -o {tmp/'er.json'} format=geojson")
    sh(f"mapshaper -i {tmp/'er.json'} {tmp/'sah.json'} combine-files -merge-layers force "
       f"-proj +proj=robin -simplify 1.6% weighted keep-shapes "
       f"-o {tmp/'w.json'} format=geojson precision=100")
    w = json.load(open(tmp / "w.json"))
    xs, ys = [], []
    for f in w["features"]:
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        for p in polys:
            for x, y in p[0]:
                xs.append(x); ys.append(y)
    W = 2000
    scale = W / (max(xs) - min(xs))
    items = to_svg(w["features"], scale, min(xs), max(ys))
    H = round((max(ys) - min(ys)) * scale)
    return {"w": W, "h": H, "items": items}


def write(mid, data):
    OUT.mkdir(exist_ok=True)
    js = "CARTE_CHARGEE(" + json.dumps(mid) + "," + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ");\n"
    (OUT / (mid + ".js")).write_text(js, encoding="utf-8")
    print(mid, len(data["items"]), "territoires,", len(js.encode()) // 1024, "Ko")


if __name__ == "__main__":
    src = pathlib.Path(sys.argv[1])
    write("monde", build_monde(src))
