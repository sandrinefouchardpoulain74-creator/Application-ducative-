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


# Classe un morceau de la France (par centroïde lon/lat) : DROM d'outre-mer ou None = métropole/Corse.
def _drom_id(lon, lat):
    if -56 <= lon <= -50 and 1 <= lat <= 7:       return "GUF"   # Guyane
    if 54 <= lon <= 57 and -23 <= lat <= -19:     return "REU"   # La Réunion
    if 43 <= lon <= 47 and -14.5 <= lat <= -11.5: return "MYT"   # Mayotte
    if -62.5 <= lon <= -60.3 and 15.5 <= lat <= 16.7: return "GLP"  # Guadeloupe
    if -61.6 <= lon <= -60.5 and 14.0 <= lat <= 15.2: return "MTQ"  # Martinique
    return None


def build_monde(src, lon0=0, garder=None, simp="1.6%", nd=1):
    tmp = pathlib.Path(tempfile.mkdtemp())
    fra = json.load(open(src / "ne_10m_admin_0_countries_fra.geojson"))
    dft = json.load(open(src / "ne_10m_admin_0_countries.geojson"))
    base = []
    for f in fra["features"]:
        p = f["properties"]
        if p["ADM0_A3"] in DROP:
            continue
        if garder and not garder(f):
            continue
        if p["ADM0_A3"] == "FRA":
            # La France métropolitaine et les DROM (Guyane, Guadeloupe, Martinique, La Réunion, Mayotte) sont
            # un seul tracé dans Natural Earth : on les SÉPARE pour que toucher la Guyane ne compte pas « France »
            # (et que chaque DROM soit cliquable comme « rattaché à la France »).
            g = f["geometry"]
            polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
            groupes = {}
            for poly in polys:
                c = ring_centroid(poly[0])
                did = _drom_id(c[0], c[1]) or "FRA"
                groupes.setdefault(did, []).append(poly)
            for did, plist in groupes.items():
                base.append({"type": "Feature", "properties": {"id": did}, "geometry": {"type": "MultiPolygon", "coordinates": plist}})
            continue
        base.append({"type": "Feature", "properties": {"id": p["ADM0_A3"]}, "geometry": f["geometry"]})
    sah = [{"type": "Feature", "properties": {"id": "SAH"}, "geometry": f["geometry"]}
           for f in dft["features"] if f["properties"]["ADM0_A3"] == "SAH"]
    json.dump({"type": "FeatureCollection", "features": base}, open(tmp / "base.json", "w"))
    json.dump({"type": "FeatureCollection", "features": sah}, open(tmp / "sah.json", "w"))
    # Le Sahara occidental, au statut non réglé, est retiré du Maroc et tracé à part
    sh(f"mapshaper {tmp/'base.json'} -erase {tmp/'sah.json'} -o {tmp/'er.json'} format=geojson")
    sh(f"mapshaper -i {tmp/'er.json'} {tmp/'sah.json'} combine-files -merge-layers force "
       f"-proj +proj=robin +lon_0={lon0} -simplify {simp} weighted keep-shapes "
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
    items = to_svg(w["features"], scale, min(xs), max(ys), nd=nd)
    H = round((max(ys) - min(ys)) * scale)
    return {"w": W, "h": H, "items": items}


LAMBERT93 = "+proj=lcc +lat_1=49 +lat_2=44 +lat_0=46.5 +lon_0=3 +x_0=700000 +y_0=6600000 +ellps=GRS80 +units=m"
DROM = {"FR-GP": "971", "FR-MQ": "972", "FR-GF": "973", "FR-RE": "974", "FR-YT": "976"}
REGION_ID = {"Auvergne-Rhône-Alpes": "ARA", "Bourgogne-Franche-Comté": "BFC", "Bretagne": "BRE", "Centre-Val de Loire": "CVL",
             "Corse": "COR", "Grand Est": "GES", "Hauts-de-France": "HDF", "Île-de-France": "IDF", "Normandie": "NOR",
             "Nouvelle-Aquitaine": "NAQ", "Occitanie": "OCC", "Pays de la Loire": "PDL", "Provence-Alpes-Côte-d'Azur": "PAC",
             "Guadeloupe": "971", "Martinique": "972", "Guyane française": "973", "Réunion": "974", "Mayotte": "976"}
RIVIERES = {"Seine": "SEINE", "Loire": "LOIRE", "Garonne": "GARONNE", "Rhône": "RHONE", "Rhone": "RHONE", "Rhin": "RHIN", "Rhine": "RHIN"}
MASSIFS = {"Vosges": "VOSGES", "Jura": "JURA", "Massif Central": "MCENTRAL", "PYRENEES": "PYRENEES", "ALPS": "ALPES", "Ardennes": "ARDENNES"}


def projeter(features, proj, simp, extra=""):
    tmp = pathlib.Path(tempfile.mkdtemp())
    json.dump({"type": "FeatureCollection", "features": features}, open(tmp / "in.json", "w"))
    sh(f"mapshaper {tmp/'in.json'} {extra} -proj {proj} " + (f"-simplify {simp} weighted keep-shapes " if simp else "") +
       f"-o {tmp/'out.json'} format=geojson precision=1")
    return json.load(open(tmp / "out.json"))["features"]


def anneaux(f):
    g = f["geometry"]
    if not g:
        return []
    if g["type"] in ("LineString", "MultiLineString"):
        return [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    return [r for p in polys for r in p]


def bbox_feats(feats):
    xs = [x for f in feats for r in anneaux(f) for x, _ in r]
    ys = [y for f in feats for r in anneaux(f) for _, y in r]
    return min(xs), min(ys), max(xs), max(ys)


def transformer(f, fx):
    g = f["geometry"]
    def rec(c):
        return fx(c) if isinstance(c[0], (int, float)) else [rec(x) for x in c]
    g["coordinates"] = rec(g["coordinates"])
    return f


def lignes_svg(features, scale, ox, oy):
    items = []
    for f in features:
        d, pts = [], []
        for ligne in anneaux(f):
            q = [(round((x - ox) * scale, 1), round((oy - y) * scale, 1)) for x, y in ligne]
            if len(q) < 2:
                continue
            s = "M" + num(q[0][0]) + " " + num(q[0][1])
            for (x0, y0), (x1, y1) in zip(q, q[1:]):
                s += "l" + num(x1 - x0) + " " + num(y1 - y0)
            d.append(s.replace(" -", "-")); pts += q
        if not d:
            continue
        xs, ys = [x for x, _ in pts], [y for _, y in pts]
        m = pts[len(pts) // 2]
        items.append({"id": f["properties"]["id"], "d": "".join(d), "c": [m[0], m[1]],
                      "b": [round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))], "a": 0, "l": 1})
    return items


def build_france(src, niveau, simp=None):
    """Régions ou départements de France, l'outre-mer en encadrés sous la métropole."""
    adm1 = json.load(open(src / "ne_10m_admin_1_states_provinces.geojson"))
    metro, outre = [], {}
    for f in adm1["features"]:
        p = f["properties"]
        if p["adm0_a3"] != "FRA":
            continue
        iso = p["iso_3166_2"]
        code = DROM.get(iso) or iso.split("-")[1]
        feat = {"type": "Feature", "properties": {"id": code if niveau == "dep" else REGION_ID[p["region"]], "reg": REGION_ID[p["region"]]}, "geometry": f["geometry"]}
        if iso in DROM:
            outre[code] = feat
        else:
            metro.append(feat)
    diss = "-dissolve id copy-fields=reg" if niveau == "reg" else ""
    m = projeter(metro, LAMBERT93, simp or ("7%" if niveau == "dep" else "5%"), diss)
    x0, y0, x1, y1 = bbox_feats(m)
    W = 1000
    scale = W / (x1 - x0)
    # encadrés : 5 cases sous la métropole (en mètres, repère Lambert-93)
    case = (x1 - x0) / 5
    marge = case * 0.08
    items_dec, feats = [], list(m)
    for k, code in enumerate(["971", "972", "973", "974", "976"]):
        f = outre[code]
        lon = sum(x for r in anneaux(f) for x, _ in r) / max(1, sum(1 for r in anneaux(f) for _ in r))
        g = projeter([f], f"+proj=merc +lon_0={lon:.3f} +ellps=GRS80", "12%")[0]
        bx0, by0, bx1, by1 = bbox_feats([g])
        k_ = (case - 2 * marge) / max(bx1 - bx0, by1 - by0)
        cx0 = x0 + k * case + marge + ((case - 2 * marge) - (bx1 - bx0) * k_) / 2
        cy1 = y0 - marge * 1.5 - ((case - 2 * marge) - (by1 - by0) * k_) / 2
        transformer(g, lambda c, bx0=bx0, by1=by1, k_=k_, cx0=cx0, cy1=cy1: [cx0 + (c[0] - bx0) * k_, cy1 - (by1 - c[1]) * k_])
        g["properties"] = {"id": code if niveau == "dep" else REGION_ID[{"971": "Guadeloupe", "972": "Martinique", "973": "Guyane française", "974": "Réunion", "976": "Mayotte"}[code]], "reg": code}
        feats.append(g)
        rx = (x0 + k * case + marge * 0.4 - x0) * scale
        ry = (y1 - (y0 - marge * 0.6)) * scale
        items_dec.append('<rect class="encadre" x="%.1f" y="%.1f" width="%.1f" height="%.1f" rx="6"/>' % (rx, ry, (case - marge * 0.8) * scale, (case - marge * 0.8) * scale))
    H = round((y1 - (y0 - case)) * scale)
    items = to_svg(feats, scale, x0, y1, min_ring=0.3)
    return {"w": W, "h": H, "items": items, "deco": "".join(items_dec)}


def build_france_relief(src, quoi, fond_simp="3%"):
    """Fleuves ou massifs : la France et ses voisins en fond, les éléments jouables par-dessus."""
    BB = (-5.6, 41.2, 10.6, 51.4)
    fra = json.load(open(src / "ne_10m_admin_0_countries_fra.geojson"))
    fond = [{"type": "Feature", "properties": {"id": "fond-" + f["properties"]["ADM0_A3"]}, "geometry": f["geometry"]}
            for f in fra["features"] if f["properties"]["ADM0_A3"] in ("FRA", "ESP", "AND", "PRT", "ITA", "CHE", "DEU", "BEL", "LUX", "NLD", "GBR", "MCO", "LIE", "AUT")]
    # cadre : la France métropolitaine en Lambert-93, avec une marge ; la découpe se fait plus loin, hors de vue
    x0, y0, x1, y1 = 60000, 6020000, 1260000, 7130000
    big = (x0 - 400000, y0 - 400000, x1 + 400000, y1 + 400000)
    clip = f"-clip bbox={BB[0] - 4},{BB[1] - 3},{BB[2] + 4},{BB[3] + 3}"
    base = projeter(fond, LAMBERT93, fond_simp, clip)
    tmp = pathlib.Path(tempfile.mkdtemp())
    json.dump({"type": "FeatureCollection", "features": base}, open(tmp / "b.json", "w"))
    sh(f"mapshaper {tmp/'b.json'} -clip bbox={big[0]},{big[1]},{big[2]},{big[3]} -o {tmp/'c.json'} format=geojson precision=1")
    base = json.load(open(tmp / "c.json"))["features"]
    W = 1000
    scale = W / (x1 - x0)
    if quoi == "fleuves":
        riv = json.load(open(src / "ne_10m_rivers_lake_centerlines.geojson"))
        groupes = {}
        for f in riv["features"]:
            n = f["properties"].get("name")
            if n in RIVIERES:
                g = f["geometry"]
                ls = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
                groupes.setdefault(RIVIERES[n], []).extend(ls)
        feats = [{"type": "Feature", "properties": {"id": k}, "geometry": {"type": "MultiLineString", "coordinates": v}} for k, v in groupes.items()]
        jou = projeter(feats, LAMBERT93, "", f"-clip bbox={BB[0]},{BB[1]},{BB[2]},{BB[3]}")
        items = to_svg(base, scale, x0, y1, min_ring=2) + lignes_svg(jou, scale, x0, y1)
    else:
        geo = json.load(open(src / "ne_10m_geography_regions_polys.geojson"))
        feats = []
        for f in geo["features"]:
            n = f["properties"].get("NAME") or f["properties"].get("name")
            if n in MASSIFS and (f["properties"].get("FEATURECLA") or f["properties"].get("featurecla")) in ("Range/mtn", "Plateau"):
                feats.append({"type": "Feature", "properties": {"id": MASSIFS[n]}, "geometry": f["geometry"]})
        tmp = pathlib.Path(tempfile.mkdtemp())
        json.dump({"type": "FeatureCollection", "features": [f for f in fond if f["properties"]["id"] == "fond-FRA"]}, open(tmp / "fr.json", "w"))
        jou = projeter(feats, LAMBERT93, "20%", f"-clip {tmp/'fr.json'}")
        items = to_svg(base, scale, x0, y1, min_ring=2) + to_svg(jou, scale, x0, y1, min_ring=2)
    H = round((y1 - y0) * scale)
    # les éléments hors cadre (outre-mer du fond) sont retirés
    items = [it for it in items if it["b"][2] > -50 and it["b"][0] < W + 50 and it["b"][3] > -50 and it["b"][1] < H + 50]
    return {"w": W, "h": H, "items": items}


def centre_lon(f):
    xs = [x for r in anneaux(f) for x, _ in r]
    return (min(xs) + max(xs)) / 2 if xs else 0


def pacifique(f):
    """Pays et territoires du Pacifique occidental et de l'Océanie (pour la carte centrée sur le Pacifique)."""
    xs = [x for r in anneaux(f) for x, _ in r]
    if not xs:
        return False
    return min(xs) > 60 or max(xs) < -125 or f["properties"]["ADM0_A3"] in ("FJI", "KIR", "TUV", "WSM", "TON", "NZL", "RUS", "WLF", "PYF", "COK", "NIU", "ASM", "PCN")


def build_continents(src, simp="0.4%"):
    geo = json.load(open(src / "ne_10m_geography_regions_polys.geojson"))
    noms = {"EUROPE": "EUROPE", "ASIA": "ASIE", "AFRICA": "AFRIQUE", "NORTH AMERICA": "AMERIQUE", "SOUTH AMERICA": "AMERIQUE", "ANTARCTICA": "ANTARCTIQUE"}
    feats = []
    for f in geo["features"]:
        q = f["properties"]
        if (q.get("FEATURECLA") or q.get("featurecla")) == "Continent" and q.get("NAME") in noms:
            feats.append({"type": "Feature", "properties": {"id": noms[q["NAME"]]}, "geometry": f["geometry"]})
    pays = json.load(open(src / "ne_10m_admin_0_countries_fra.geojson"))
    cont = {"Oceania": "OCEANIE", "Europe": "EUROPE", "Asia": "ASIE", "Africa": "AFRIQUE", "North America": "AMERIQUE", "South America": "AMERIQUE"}
    a_cheval = {"RUS", "TUR", "KAZ", "GEO", "AZE", "ARM", "EGY"}
    for f in pays["features"]:
        q = f["properties"]
        if q["CONTINENT"] in cont and q["ADM0_A3"] not in a_cheval:
            feats.append({"type": "Feature", "properties": {"id": cont[q["CONTINENT"]]}, "geometry": f["geometry"]})
    mar = json.load(open(src / "ne_50m_geography_marine_polys.geojson"))
    oc = {"océan Arctique": "ARCTIQUE", "océan Austral": "AUSTRAL", "océan Atlantique": "ATLANTIQUE", "océan Pacifique": "PACIFIQUE", "océan Indien": "INDIEN"}
    mers = [{"type": "Feature", "properties": {"id": oc[f["properties"]["name_fr"]]}, "geometry": f["geometry"]}
            for f in mar["features"] if f["properties"].get("featurecla") == "ocean" and f["properties"].get("name_fr") in oc]
    for f in mers:   # trous intérieurs (mers enclavées comme la mer des Sargasses) rebouchés
        g = f["geometry"]
        g["coordinates"] = [p[:1] for p in g["coordinates"]] if g["type"] == "MultiPolygon" else g["coordinates"][:1]
    tmp = pathlib.Path(tempfile.mkdtemp())
    json.dump({"type": "FeatureCollection", "features": mers + feats}, open(tmp / "in.json", "w"))
    sh(f"mapshaper {tmp/'in.json'} -dissolve id -filter-islands min-area=1500km2 -filter-slivers min-area=5000km2 -proj +proj=robin -simplify {simp} weighted keep-shapes -o {tmp/'w.json'} format=geojson precision=100")
    w = json.load(open(tmp / "w.json"))["features"]
    x0, y0, x1, y1 = bbox_feats(w)
    W = 2000
    scale = W / (x1 - x0)
    mers_d = [f for f in w if f["properties"]["id"] in oc.values()]
    terres = [f for f in w if f["properties"]["id"] not in oc.values()]
    items = to_svg(mers_d, scale, x0, y1, min_ring=6, nd=0) + to_svg(terres, scale, x0, y1, min_ring=6, nd=0)
    for it in items:
        if it["id"] in oc.values():
            it["o"] = 1
    return {"w": W, "h": round((y1 - y0) * scale), "items": items}


# =====================================================================
# Géographie physique (cartes B) : fleuves, chaînes de montagnes, déserts, lacs, mers du monde et d'Europe.
# Source : Natural Earth (domaine public). Chaque élément jouable reçoit un identifiant commun monde/Europe
# (ex. « fl-volga » apparaît dans « fleuves du monde » et « fleuves d'Europe »).
# =====================================================================
ROBIN = "+proj=robin"
EUROPE = "+proj=laea +lat_0=52 +lon_0=15"       # Lambert azimutal équivalent, centré sur l'Europe
EUROPE_BBOX = "-28,30,68,72"                      # xmin,ymin,xmax,ymax (lon/lat) : de l'Islande à l'Oural

# Fleuves : tronçons Natural Earth (champ « name ») regroupés sous un identifiant.
FLEUVES = {
    "Nile": "fl-nil", "Victoria Nile": "fl-nil", "Albert Nile": "fl-nil", "Bahr el Jebel": "fl-nil", "El Bahr el Abyad": "fl-nil",
    "Amazonas": "fl-amazone", "Ucayali": "fl-amazone",
    "Mississippi": "fl-mississippi", "Missouri": "fl-mississippi",
    "Chang Jiang": "fl-yangzi", "Yangtze": "fl-yangzi", "Jinsha": "fl-yangzi", "Tongtian": "fl-yangzi", "Tuotuo": "fl-yangzi",
    "Huang": "fl-huanghe",
    "Congo": "fl-congo", "Lualaba": "fl-congo",
    "Niger": "fl-niger",
    "Ob": "fl-ob", "Irtysh": "fl-ob", "Ertis": "fl-ob", "Ertix": "fl-ob",
    "Yenisey": "fl-ienissei", "Angara": "fl-ienissei", "Bol’shoy Yenisey": "fl-ienissei", "Malyy Yenisey": "fl-ienissei",
    "Lena": "fl-lena",
    "Amur": "fl-amour", "Heilong Jiang": "fl-amour", "Argun’": "fl-amour", "Shilka": "fl-amour",
    "Mekong": "fl-mekong", "Lancang": "fl-mekong",
    "Ganges": "fl-gange", "Padma": "fl-gange",
    "Indus": "fl-indus",
    "Brahmaputra": "fl-brahmapoutre", "Dihang": "fl-brahmapoutre", "Maquan": "fl-brahmapoutre",
    "Volga": "fl-volga", "Danube": "fl-danube", "Donau": "fl-danube",
    "Paraná": "fl-parana", "Zambezi": "fl-zambeze", "Murray": "fl-murray", "Darling": "fl-murray",
    # ajouts relief par continent (Amériques, Afrique, Asie) — noms vérifiés dans Natural Earth
    "Rio Grande": "fl-riogrande", "Yukon": "fl-yukon", "Columbia": "fl-columbia", "Nelson": "fl-nelson",
    "Orinoco": "fl-orenoque", "São  Francisco": "fl-saofrancisco",
    "Sénégal": "fl-senegal", "Orange": "fl-orange", "Euphrates": "fl-euphrate", "Tigris": "fl-tigre",
    # fleuves surtout européens
    "Rhine": "fl-rhin", "Rhein": "fl-rhin", "Loire": "fl-loire", "Rhône": "fl-rhone", "Seine": "fl-seine",
    "Garonne": "fl-garonne", "Po": "fl-po", "Elbe": "fl-elbe", "Tajo": "fl-tage", "Duero": "fl-douro",
    "Ebro": "fl-ebre", "Vistula": "fl-vistule", "Oder": "fl-oder", "Dnipro": "fl-dniepr", "Don": "fl-don",
}
MONTAGNES = {
    "HIMALAYAS": "mt-himalaya", "ANDES": "mt-andes", "ROCKY MOUNTAINS": "mt-rocheuses", "APPALACHIAN MTS.": "mt-appalaches",
    "ALPS": "mt-alpes", "PYRENEES": "mt-pyrenees", "URAL MOUNTAINS": "mt-oural", "CAUCASUS MTS.": "mt-caucase",
    "ATLAS MOUNTAINS": "mt-atlas", "GREAT DIVIDING RANGE": "mt-grande-cordillere", "TIAN SHAN": "mt-tianshan",
    "ZAGROS MOUNTAINS": "mt-zagros", "DRAKENSBERG": "mt-drakensberg", "CARPATHIAN MOUNTAINS": "mt-carpates",
    "ETHIOPIAN HIGHLANDS": "mt-ethiopien", "APPENNINI": "mt-apennins", "KJØLEN MOUNTAINS": "mt-scandinaves",
    "Balkan Mts.": "mt-balkans", "Dinaric Alps": "mt-dinariques",
    # ajouts relief par continent
    "SIERRA MADRE OCCIDENTAL": "mt-sierramadre", "SIERRA MADRE ORIENTAL": "mt-sierramadre",
    "ALTAY MOUNTAINS": "mt-altai", "HINDU KUSH": "mt-hindoukouch",
}
DESERTS = {
    "SAHARA": "de-sahara", "RUB’ AL KHALI": "de-arabie", "GOBI DESERT": "de-gobi", "KALAHARI DESERT": "de-kalahari",
    "NAMIB DESERT": "de-namib", "DESIERTO DE ATACAMA": "de-atacama", "SYRIAN DESERT": "de-syrie",
    "GREAT VICTORIA DESERT": "de-victoria", "TAKLIMAKAN DESERT": "de-taklamakan", "THAR DESERT": "de-thar",
    "SONORAN DESERT": "de-sonora", "LIBYAN DESERT": "de-libye",
}
LACS = {
    "Lake Superior": "lac-superieur", "Lake Victoria": "lac-victoria", "Lake Huron": "lac-huron", "Lake Michigan": "lac-michigan",
    "Lake Tanganyika": "lac-tanganyika", "Lake Baikal": "lac-baikal", "Great Bear Lake": "lac-ours", "Lake Malawi": "lac-malawi",
    "Great Slave Lake": "lac-esclaves", "Lake Erie": "lac-erie", "Lake Winnipeg": "lac-winnipeg", "Lake Ontario": "lac-ontario",
    "Lake Ladoga": "lac-ladoga", "Lake Chad": "lac-tchad", "Lago Titicaca": "lac-titicaca", "Lake Balkhash": "lac-balkhach",
    "Lake Tana": "lac-tana",
}
OCEANS = {"océan Pacifique": "oc-pacifique", "océan Atlantique": "oc-atlantique", "océan Indien": "oc-indien",
          "océan Arctique": "oc-arctique", "océan Austral": "oc-austral"}
MERS = {
    "Mediterranean Sea": "mer-mediterranee", "North Sea": "mer-nord", "Baltic Sea": "mer-baltique", "Black Sea": "mer-noire",
    "Red Sea": "mer-rouge", "Arabian Sea": "mer-arabie", "South China Sea": "mer-chinesud", "Sea of Japan": "mer-japon",
    "Caribbean Sea": "mer-caraibes", "Coral Sea": "mer-corail", "Caspian Sea": "mer-caspienne",
    "Adriatic Sea": "mer-adriatique", "Aegean Sea": "mer-egee", "Tyrrhenian Sea": "mer-tyrrhenienne",
    "Ionian Sea": "mer-ionienne", "Norwegian Sea": "mer-norvege", "English Channel": "mer-manche",
    "Gulf of Mexico": "g-mexique", "Persian Gulf": "g-persique", "Gulf of Guinea": "g-guinee",
}
# Identifiants attendus sur chaque carte (doivent correspondre à src/data/zz-cartes-physique.js)
IDS = {
    "monde-mers": ["oc-pacifique", "oc-atlantique", "oc-indien", "oc-arctique", "oc-austral", "mer-mediterranee", "mer-nord",
                   "mer-baltique", "mer-noire", "mer-rouge", "mer-arabie", "mer-chinesud", "mer-japon", "mer-caraibes",
                   "mer-corail", "mer-caspienne", "g-mexique", "g-persique", "g-guinee"],
    "monde-fleuves": ["fl-nil", "fl-amazone", "fl-mississippi", "fl-yangzi", "fl-huanghe", "fl-congo", "fl-niger", "fl-ob",
                      "fl-ienissei", "fl-lena", "fl-amour", "fl-mekong", "fl-gange", "fl-indus", "fl-brahmapoutre",
                      "fl-volga", "fl-danube", "fl-parana", "fl-zambeze", "fl-murray",
                      "fl-riogrande", "fl-yukon", "fl-columbia", "fl-nelson", "fl-orenoque", "fl-saofrancisco",
                      "fl-senegal", "fl-orange", "fl-euphrate", "fl-tigre"],
    "monde-montagnes": ["mt-himalaya", "mt-andes", "mt-rocheuses", "mt-appalaches", "mt-alpes", "mt-pyrenees", "mt-oural",
                        "mt-caucase", "mt-atlas", "mt-grande-cordillere", "mt-tianshan", "mt-zagros", "mt-drakensberg",
                        "mt-carpates", "mt-ethiopien", "mt-sierramadre", "mt-altai", "mt-hindoukouch"],
    "monde-deserts": ["de-sahara", "de-arabie", "de-gobi", "de-kalahari", "de-namib", "de-atacama", "de-syrie",
                      "de-victoria", "de-taklamakan", "de-thar", "de-sonora", "de-libye"],
    "monde-lacs": ["lac-caspienne", "lac-superieur", "lac-victoria", "lac-huron", "lac-michigan", "lac-tanganyika",
                   "lac-baikal", "lac-ours", "lac-malawi", "lac-esclaves", "lac-erie", "lac-winnipeg", "lac-ontario",
                   "lac-ladoga", "lac-tchad", "lac-titicaca", "lac-balkhach", "lac-tana"],
    "europe-fleuves": ["fl-volga", "fl-danube", "fl-rhin", "fl-loire", "fl-rhone", "fl-seine", "fl-garonne", "fl-po",
                       "fl-elbe", "fl-tage", "fl-douro", "fl-ebre", "fl-vistule", "fl-oder", "fl-dniepr", "fl-don"],
    "europe-montagnes": ["mt-alpes", "mt-pyrenees", "mt-carpates", "mt-oural", "mt-caucase", "mt-apennins",
                         "mt-scandinaves", "mt-balkans", "mt-dinariques"],
    "europe-mers": ["mer-mediterranee", "mer-nord", "mer-baltique", "mer-noire", "mer-adriatique", "mer-egee",
                    "mer-tyrrhenienne", "mer-ionienne", "mer-norvege", "mer-manche"],
}


def _fond(src, proj, simp, bbox=None):
    fra = json.load(open(src / "ne_10m_admin_0_countries_fra.geojson"))
    feats = [{"type": "Feature", "properties": {"id": "fond-" + f["properties"]["ADM0_A3"]}, "geometry": f["geometry"]}
             for f in fra["features"] if f["properties"]["ADM0_A3"] not in DROP]
    return projeter(feats, proj, simp, f"-clip bbox={bbox}" if bbox else "")


def _physique(src, proj, jouf, lignes, bbox, fond_simp, jou_simp, W=2000, min_ring=2):
    fond = _fond(src, proj, fond_simp, bbox)
    jou = projeter(jouf, proj, jou_simp, f"-clip bbox={bbox}" if bbox else "")
    x0, y0, x1, y1 = bbox_feats(fond + jou)
    scale = W / (x1 - x0)
    items = to_svg(fond, scale, x0, y1, min_ring=min_ring)
    items += lignes_svg(jou, scale, x0, y1) if lignes else to_svg(jou, scale, x0, y1, min_ring=min_ring)
    # on garde ce qui tombe dans le cadre (évite les tronçons lointains après un clip)
    H = round((y1 - y0) * scale)
    return {"w": W, "h": H, "items": items}


def _grouper_lignes(src, mapping, ids):
    riv = json.load(open(src / "ne_10m_rivers_lake_centerlines.geojson"))
    groupes = {}
    for f in riv["features"]:
        tid = mapping.get(f["properties"].get("name"))
        if not tid or tid not in ids:
            continue
        g = f["geometry"]
        ls = [g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]
        groupes.setdefault(tid, []).extend(ls)
    return [{"type": "Feature", "properties": {"id": k}, "geometry": {"type": "MultiLineString", "coordinates": v}} for k, v in groupes.items()]


def _grouper_polys(feats, mapping, ids, filt=None, caspienne=None):
    groupes = {}
    for f in feats:
        p = f["properties"]
        tid = mapping.get(p.get("name") or p.get("NAME"))
        if not tid or tid not in ids or (filt and not filt(p)):
            continue
        groupes.setdefault(tid, []).append(f["geometry"])
    if caspienne:
        groupes.setdefault("lac-caspienne", []).append(caspienne)
    out = []
    for k, geoms in groupes.items():
        coords = []
        for g in geoms:
            coords.extend(g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])
        out.append({"type": "Feature", "properties": {"id": k}, "geometry": {"type": "MultiPolygon", "coordinates": coords}})
    return out


def _fusionner(feats):
    """Regroupe les features de même id en une seule (plusieurs polygones → un item surlignable)."""
    groupes, ordre = {}, []
    for f in feats:
        k = f["properties"]["id"]
        if k not in groupes:
            groupes[k] = []; ordre.append(k)
        g = f["geometry"]
        if g:
            groupes[k].extend(g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]])
    return [{"type": "Feature", "properties": {"id": k},
             "geometry": {"type": "MultiPolygon", "coordinates": groupes[k]}} for k in ordre]


def build_fleuves(src, ids, bbox=None, proj=ROBIN, fond_simp="2%"):
    return _physique(src, proj, _grouper_lignes(src, FLEUVES, set(ids)), True, bbox, fond_simp, "")


def build_regions_polys(src, mapping, ids, filt, bbox=None, proj=ROBIN, fond_simp="2%", jou_simp="12%"):
    geo = json.load(open(src / "ne_10m_geography_regions_polys.geojson"))["features"]
    return _physique(src, proj, _grouper_polys(geo, mapping, set(ids), filt), False, bbox, fond_simp, jou_simp, min_ring=1)


def build_lacs(src, ids, bbox=None, proj=ROBIN, fond_simp="2%"):
    lk = json.load(open(src / "ne_10m_lakes.geojson"))["features"]
    casp = None
    if "lac-caspienne" in ids:
        mar = json.load(open(src / "ne_50m_geography_marine_polys.geojson"))["features"]
        for f in mar:
            if f["properties"].get("name") == "Caspian Sea":
                casp = f["geometry"]
    jouf = _grouper_polys(lk, LACS, set(ids), caspienne=casp)
    return _physique(src, proj, jouf, False, bbox, fond_simp, "10%", min_ring=1)


def build_mers(src, ids, bbox=None, proj=ROBIN, fond_simp="2%"):
    mar = json.load(open(src / "ne_50m_geography_marine_polys.geojson"))["features"]
    ids = set(ids)
    water = []
    for f in mar:
        p = f["properties"]
        if p.get("featurecla") == "ocean" and OCEANS.get(p.get("name_fr")) in ids:
            g = f["geometry"]
            g["coordinates"] = [pp[:1] for pp in g["coordinates"]] if g["type"] == "MultiPolygon" else g["coordinates"][:1]
            water.append({"type": "Feature", "properties": {"id": OCEANS[p["name_fr"]]}, "geometry": g})
        elif MERS.get(p.get("name")) in ids:
            water.append({"type": "Feature", "properties": {"id": MERS[p["name"]]}, "geometry": f["geometry"]})
    clip = f"-clip bbox={bbox}" if bbox else ""
    fond = _fond(src, proj, fond_simp, bbox)
    wj = projeter(water, proj, "2%", clip)
    x0, y0, x1, y1 = bbox_feats(fond + wj)
    W = 2000
    scale = W / (x1 - x0)
    ocids = set(OCEANS.values())
    wj = _fusionner(wj)  # un océan = plusieurs bassins (N/S) → un seul item surlignable
    ocp = [f for f in wj if f["properties"]["id"] in ocids]
    sep = [f for f in wj if f["properties"]["id"] not in ocids]
    items = to_svg(fond, scale, x0, y1, min_ring=4)
    items += to_svg(ocp, scale, x0, y1, min_ring=6, nd=0)
    items += to_svg(sep, scale, x0, y1, min_ring=2)
    for it in items:
        if it["id"] in ocids:
            it["o"] = 1
    return {"w": W, "h": round((y1 - y0) * scale), "items": items}


def build_physique(src, mid):
    ids = IDS[mid]
    eu = mid.startswith("europe-")
    bb, pj, fs = (EUROPE_BBOX, EUROPE, "4%") if eu else (None, ROBIN, "2%")
    if mid.endswith("mers"):
        return build_mers(src, ids, bb, pj, fs)
    if mid.endswith("fleuves"):
        return build_fleuves(src, ids, bb, pj, fs)
    if mid.endswith("lacs"):
        return build_lacs(src, ids, bb, pj, fs)
    if mid.endswith("montagnes"):
        return build_regions_polys(src, MONTAGNES, ids, lambda p: (p.get("featurecla") or p.get("FEATURECLA")) in ("Range/mtn", "Plateau"), bb, pj, fs)
    if mid.endswith("deserts"):
        return build_regions_polys(src, DESERTS, ids, lambda p: (p.get("featurecla") or p.get("FEATURECLA")) == "Desert", bb, pj, fs)
    raise SystemExit("carte physique inconnue : " + mid)


def write(mid, data):
    OUT.mkdir(exist_ok=True)
    js = "CARTE_CHARGEE(" + json.dumps(mid) + "," + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ");\n"
    (OUT / (mid + ".js")).write_text(js, encoding="utf-8")
    ids_obt = sorted({it["id"] for it in data["items"] if not str(it["id"]).startswith("fond-")})
    manquants = [i for i in IDS.get(mid, []) if i not in ids_obt] if mid in IDS else []
    print(mid, len(data["items"]), "items,", len(js.encode()) // 1024, "Ko",
          ("| MANQUANTS: " + ",".join(manquants)) if manquants else "| ok")


if __name__ == "__main__":
    src = pathlib.Path(sys.argv[1])
    cible = sys.argv[2:] or ["monde", "oceanie", "continents", "france-regions", "france-departements", "france-fleuves", "france-massifs"]
    if "monde" in cible:
        write("monde", build_monde(src, simp="12%"))
    if "oceanie" in cible:
        o = build_monde(src, 160, pacifique, simp="12%"); o["items"] = [i for i in o["items"] if i["id"] != "SAH"]
        write("oceanie", o)
    if "continents" in cible:
        write("continents", build_continents(src, simp="6%"))
    if "france-regions" in cible:
        write("france-regions", build_france(src, "reg", simp="30%"))
    if "france-departements" in cible:
        write("france-departements", build_france(src, "dep", simp="30%"))
    if "france-fleuves" in cible:
        write("france-fleuves", build_france_relief(src, "fleuves", fond_simp="12%"))
    if "france-massifs" in cible:
        write("france-massifs", build_france_relief(src, "massifs", fond_simp="12%"))
    for mid in ["monde-mers", "monde-fleuves", "monde-montagnes", "monde-deserts", "monde-lacs",
                "europe-fleuves", "europe-montagnes", "europe-mers"]:
        if mid in cible:
            write(mid, build_physique(src, mid))
