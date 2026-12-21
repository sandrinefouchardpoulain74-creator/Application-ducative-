  // ===== Jeu « Cartes » : cartes géographiques interactives (SVG intégrés, hors ligne) =====
  // Données : Natural Earth (domaine public), simplifiées par tools/build_maps.py.
  // Chaque carte est un fichier maps/<id>.js chargé seulement à l'ouverture (CARTE_CHARGEE).
  // Clé localStorage : jeux-cartes-scores (meilleurs scores par carte et mode, territoires déjà trouvés).
  // Les territoires ratés reviennent plus souvent grâce à la répétition espacée commune (clés « carte:mode:id »).

  // ----- Catalogue des cartes -----
  const infoDep = id => { const d = CARTES_DEPS[id] || {}; return { nom: d.nom || id, num: id, cap: d.cap || "", capLabel: "Préfecture", drapeau: "", note: "Département n° " + id, pays: false }; };
  const infoReg = id => { const r = CARTES_REGIONS[id] || {}; return { nom: r.nom || id, cap: r.cap || "", capLabel: "Chef-lieu", drapeau: "", note: "", pays: false }; };
  const infoListe = T => id => { const x = T[id] || {}; return { nom: x.nom || id, cap: "", drapeau: "", note: x.note || "", pays: false }; };
  // Territoires présents sur la carte (nom, drapeau, fiche) mais JAMAIS demandés comme « pays » dans les quiz,
  // par cohérence avec leur fiche : Taïwan, dont la France ne reconnaît pas l'État. On les voit (grisés),
  // on peut les explorer en mode libre avec l'explication, mais ils ne sont pas une réponse attendue.
  const NON_ETATS = new Set(["TWN"]);
  const paysDe = co => Object.keys(CARTES_PAYS).filter(id => !NON_ETATS.has(id) && CARTES_PAYS[id].co.includes(co));
  const MODES_PAYS = ["trouve", "epingle", "quel", "cap", "drap", "libre"];   // pas de « num » : réservé aux départements
  // Sous-régions : mêmes modes que les continents (Capitales et Drapeaux déclinés automatiquement).
  // On réutilise la carte « monde » et on cadre sur les pays de la liste ; la liste est TOUJOURS recoupée
  // avec les pays réellement présents dans les données (un code absent est simplement ignoré, jamais d'erreur).
  const srListe = ids => () => ids.filter(x => CARTES_PAYS[x]);
  const sousRegion = (id, titre, sous, ico, classes, ids) =>
    ({ id: id, titre: titre, sous: sous, ico: ico, classes: classes, fichier: "monde", jouables: srListe(ids), cadreDe: srListe(ids), mot: "pays", modes: MODES_PAYS });
  const AMN_CENTRALE = ["BLZ", "CRI", "SLV", "GTM", "HND", "NIC", "PAN"];
  const AMN_CARAIBES = ["CUB", "HTI", "DOM", "JAM", "BHS", "TTO", "BRB", "DMA", "GRD", "VCT", "LCA", "ATG", "KNA"];
  const CARTES_SR_AM = [
    // « Amérique du Nord » au sens géographique : Amérique septentrionale + centrale + Caraïbes (23 pays).
    sousRegion("am-nord", "Amérique du Nord", "Canada, USA, Mexique, Amérique centrale et Caraïbes", "🌎", "6e – 3e", ["CAN", "USA", "MEX"].concat(AMN_CENTRALE, AMN_CARAIBES)),
    sousRegion("am-centrale", "Amérique centrale", "Du Belize au Panama (7 pays)", "🌎", "6e – 3e", AMN_CENTRALE),
    sousRegion("am-caraibes", "Caraïbes", "Les îles de la mer des Caraïbes", "🏝️", "6e – 3e", AMN_CARAIBES),
    sousRegion("am-sud", "Amérique du Sud", "Les 12 pays d'Amérique du Sud", "🌎", "6e – 3e", ["ARG", "BOL", "BRA", "CHL", "COL", "ECU", "GUY", "PRY", "PER", "SUR", "URY", "VEN"])
  ];
  const CARTES_SR_AS = [
    sousRegion("as-est", "Asie de l'Est", "Chine, Japon, Corées, Mongolie", "🌏", "6e – 3e", ["CHN", "JPN", "KOR", "PRK", "MNG"]),
    sousRegion("as-sudest", "Asie du Sud-Est", "De la Birmanie aux Philippines (11 pays)", "🌏", "6e – 3e", ["BRN", "KHM", "IDN", "LAO", "MYS", "MMR", "PHL", "SGP", "THA", "TLS", "VNM"]),
    sousRegion("as-sud", "Asie du Sud", "Inde, Pakistan et pays voisins", "🌏", "6e – 3e", ["AFG", "BGD", "BTN", "IND", "MDV", "NPL", "PAK", "LKA"]),
    sousRegion("as-centrale", "Asie centrale", "Les cinq pays en « -stan »", "🌏", "6e – 3e", ["KAZ", "KGZ", "TJK", "TKM", "UZB"]),
    sousRegion("as-moyenorient", "Moyen-Orient", "Du Proche-Orient au golfe Persique", "🕌", "Collège – lycée", ["ARE", "ARM", "AZE", "BHR", "CYP", "GEO", "IRQ", "IRN", "ISR", "JOR", "KWT", "LBN", "OMN", "QAT", "SAU", "SYR", "TUR", "YEM", "PSX"])
  ];
  const CARTES_SR_AF = [
    sousRegion("af-nord", "Afrique du Nord", "Du Maroc au Soudan (6 pays)", "🌍", "6e – 3e", ["DZA", "EGY", "LBY", "MAR", "TUN", "SDN"]),
    sousRegion("af-ouest", "Afrique de l'Ouest", "Du Sénégal au Nigeria (16 pays)", "🌍", "6e – 3e", ["BEN", "BFA", "CPV", "CIV", "GMB", "GHA", "GIN", "GNB", "LBR", "MLI", "MRT", "NER", "NGA", "SEN", "SLE", "TGO"]),
    sousRegion("af-centrale", "Afrique centrale", "Du Cameroun à la RD Congo (9 pays)", "🌍", "6e – 3e", ["AGO", "CMR", "CAF", "TCD", "COG", "COD", "GNQ", "GAB", "STP"]),
    sousRegion("af-est", "Afrique de l'Est", "De l'Éthiopie au Mozambique (18 pays)", "🌍", "6e – 3e", ["BDI", "COM", "DJI", "ERI", "ETH", "KEN", "MDG", "MWI", "MUS", "MOZ", "RWA", "SYC", "SOM", "SDS", "TZA", "UGA", "ZMB", "ZWE"]),
    sousRegion("af-australe", "Afrique australe", "Afrique du Sud et pays voisins", "🌍", "6e – 3e", ["BWA", "SWZ", "LSO", "NAM", "ZAF"])
  ];
  // Géographie physique : une carte par thème (fichier maps/<id>.js). Contenu recoupé avec CARTES_PHYS :
  // un identifiant absent des données est ignoré (jamais d'erreur). Pas de capitale ni de drapeau ici.
  const carteP = (id, titre, sous, ico, classes, mot, motF) =>
    ({ id: id, titre: titre, sous: sous, ico: ico, classes: classes, fichier: id,
       jouables: () => (PHYS_CARTES[id] || []).filter(x => CARTES_PHYS[x]), info: infoListe(CARTES_PHYS),
       mot: mot, motF: !!motF, modes: ["trouve", "epingle", "quel", "libre"] });
  const CARTES_PHYS_L = [
    carteP("monde-mers", "Mers et océans du monde", "Les 5 océans et les grandes mers", "🌊", "6e – 3e", "mer ou océan"),
    carteP("monde-fleuves", "Fleuves du monde", "Les grands fleuves de la planète", "🏞️", "6e – 3e", "fleuve"),
    carteP("monde-montagnes", "Montagnes du monde", "Les grandes chaînes de montagnes", "⛰️", "6e – 3e", "massif"),
    carteP("monde-deserts", "Déserts du monde", "Les grands déserts de la planète", "🏜️", "6e – 3e", "désert"),
    carteP("monde-lacs", "Lacs du monde", "Les plus grands lacs", "💧", "6e – 3e", "lac"),
    carteP("europe-fleuves", "Europe : fleuves", "Les grands fleuves d'Europe", "🏞️", "CM2 – 3e", "fleuve"),
    carteP("europe-montagnes", "Europe : montagnes", "Les chaînes de montagnes d'Europe", "⛰️", "CM2 – 3e", "massif"),
    carteP("europe-mers", "Europe : mers", "Les mers qui bordent l'Europe", "🌊", "CM2 – 3e", "mer ou océan")
  ];
  // Relief décliné par continent : réutilise les cartes monde-* en les cadrant sur le continent.
  // Une liste de moins de 3 éléments ne donne pas de carte (quiz trop court).
  const RELIEF_TYPES = {
    eaux: { fichier: "monde-mers", titre: "Mers et océans", sous: "Les mers et océans", mot: "mer ou océan", ico: "🌊" },
    fleuves: { fichier: "monde-fleuves", titre: "Fleuves", sous: "Les grands fleuves", mot: "fleuve", ico: "🏞️" },
    montagnes: { fichier: "monde-montagnes", titre: "Montagnes", sous: "Les chaînes de montagnes", mot: "massif", ico: "⛰️" }
  };
  const CONT_NOM = { af: "Afrique", as: "Asie", amn: "Amérique du Nord", ams: "Amérique du Sud", oc: "Océanie" };
  const CARTES_RELIEF = [];
  Object.keys(PHYS_CONT).forEach(co => Object.keys(RELIEF_TYPES).forEach(t => {
    const ids = (PHYS_CONT[co][t] || []).filter(x => CARTES_PHYS[x]);
    if (ids.length < 3) return;
    const r = RELIEF_TYPES[t];
    CARTES_RELIEF.push({
      id: co + "-" + t, grp: co, titre: r.titre + " · " + CONT_NOM[co], sous: r.sous + " d'" + CONT_NOM[co],
      ico: r.ico, classes: "6e – 3e", fichier: r.fichier,
      jouables: () => ids.slice(), cadreDe: () => ids.slice(), info: infoListe(CARTES_PHYS),
      mot: r.mot, modes: ["trouve", "quel", "epingle", "libre"]
    });
  }));
  // Sous-régions d'Europe (pays + capitales + drapeaux), carte « monde » cadrée.
  const CARTES_SR_EU = [
    sousRegion("eu-ouest", "Europe de l'Ouest", "France, Allemagne et pays voisins", "🇪🇺", "CM2 – 3e", ["FRA", "BEL", "NLD", "LUX", "DEU", "AUT", "CHE", "LIE", "MCO"]),
    sousRegion("eu-nord", "Europe du Nord", "Pays nordiques, baltes et îles Britanniques", "🇪🇺", "CM2 – 3e", ["ISL", "IRL", "GBR", "DNK", "NOR", "SWE", "FIN", "EST", "LVA", "LTU"]),
    sousRegion("eu-sud", "Europe du Sud", "De la péninsule Ibérique aux Balkans", "🇪🇺", "CM2 – 3e", ["PRT", "ESP", "AND", "ITA", "VAT", "SMR", "MLT", "GRC", "SVN", "HRV", "BIH", "SRB", "MNE", "MKD", "ALB", "KOS"]),
    sousRegion("eu-est", "Europe de l'Est", "De la Pologne à la Russie", "🇪🇺", "CM2 – 3e", ["POL", "CZE", "SVK", "HUN", "ROU", "BGR", "MDA", "UKR", "BLR", "RUS"])
  ];
  const CARTES = [
    { id: "monde", titre: "Monde", sous: "Tous les pays", ico: "🌍", classes: "Collège (5e – 3e) et lycée", fichier: "monde", depart: [1080, 330],
      jouables: () => Object.keys(CARTES_PAYS).filter(id => !NON_ETATS.has(id)), mot: "pays", modes: MODES_PAYS },
    { id: "fr-regions", titre: "France : régions", sous: "Les 18 régions et leurs chefs-lieux", ico: "🇫🇷", classes: "CM1 – 6e", fichier: "france-regions",
      jouables: () => Object.keys(CARTES_REGIONS), info: infoReg, mot: "région", motF: true, capNom: "Chefs-lieux", modes: ["trouve", "epingle", "quel", "cap", "libre"] },
    { id: "fr-departements", titre: "France : départements", sous: "Nom et numéro des 101 départements", ico: "🔢", classes: "CM2 – 3e", fichier: "france-departements",
      jouables: () => Object.keys(CARTES_DEPS), info: infoDep, mot: "département", modes: ["trouve", "epingle", "num", "quel", "libre"] },
    { id: "fr-prefectures", titre: "France : préfectures", sous: "La préfecture de chaque département", ico: "🏛️", classes: "CM2 – 3e", fichier: "france-departements",
      jouables: () => Object.keys(CARTES_DEPS), info: infoDep, mot: "département", capNom: "Préfectures", modes: ["cap", "libre"] },
    { id: "fr-fleuves", titre: "France : fleuves", sous: "Seine, Loire, Garonne, Rhône, Rhin", ico: "🌊", classes: "CM1 – 6e", fichier: "france-fleuves",
      jouables: () => Object.keys(CARTES_FLEUVES), info: infoListe(CARTES_FLEUVES), mot: "fleuve", modes: ["trouve", "epingle", "quel", "libre"] },
    { id: "fr-massifs", titre: "France : massifs montagneux", sous: "Alpes, Pyrénées, Massif central, Jura, Vosges, Ardennes", ico: "⛰️", classes: "CM1 – 6e", fichier: "france-massifs",
      jouables: () => Object.keys(CARTES_MASSIFS), info: infoListe(CARTES_MASSIFS), mot: "massif", modes: ["trouve", "epingle", "quel", "libre"] },
    { id: "europe", titre: "Europe", sous: "Les pays d'Europe et leurs capitales", ico: "🇪🇺", classes: "CM2 – 3e", fichier: "monde",
      jouables: () => paysDe("EU"), cadreDe: () => paysDe("EU").filter(x => x !== "RUS"), mot: "pays", modes: MODES_PAYS },
    ...CARTES_SR_EU,
    { id: "ue", titre: "Union européenne", sous: "Les 27 États membres", ico: "⭐", classes: "CM2 – 3e", fichier: "monde",
      jouables: () => CARTES_UE.slice(), mot: "pays", modes: MODES_PAYS },
    { id: "afrique", titre: "Afrique", sous: "Les 54 pays d'Afrique", ico: "🌍", classes: "6e – 3e", fichier: "monde",
      jouables: () => paysDe("AF"), mot: "pays", modes: MODES_PAYS },
    ...CARTES_SR_AF,
    { id: "asie", titre: "Asie", sous: "Les pays d'Asie et leurs capitales", ico: "🌏", classes: "6e – 3e", fichier: "monde",
      jouables: () => paysDe("AS"), cadreDe: () => paysDe("AS").filter(x => x !== "RUS"), mot: "pays", modes: MODES_PAYS },
    ...CARTES_SR_AS,
    ...CARTES_SR_AM,
    { id: "oceanie", titre: "Océanie", sous: "Australie, Nouvelle-Zélande et îles du Pacifique", ico: "🏝️", classes: "6e – 3e", fichier: "oceanie",
      jouables: () => paysDe("OC"), cadreDe: () => paysDe("OC"), mot: "pays", modes: MODES_PAYS },
    { id: "continents", titre: "Continents et océans", sous: "Les 6 continents et les 5 océans", ico: "🧒", classes: "CP – CE2", fichier: "continents",
      jouables: () => Object.keys(CARTES_CONTINENTS), info: infoListe(CARTES_CONTINENTS), mot: "continent ou océan", modes: ["trouve", "epingle", "quel", "libre"] },
    ...CARTES_PHYS_L,
    ...CARTES_RELIEF
  ];
  // Groupe « continent » de chaque carte, pour le menu rangé par continent.
  // Ordre d'affichage des groupes :
  const GRP_ORDRE = ["eu", "amn", "ams", "af", "as", "oc", "monde", "fr"];
  const GRP_NOM = { eu: "Europe", amn: "Amérique du Nord", ams: "Amérique du Sud", af: "Afrique", as: "Asie", oc: "Océanie", monde: "Monde", fr: "France" };
  const GRP_ICO = { eu: "🇪🇺", amn: "🌎", ams: "🌎", af: "🌍", as: "🌏", oc: "🏝️", monde: "🌐", fr: "🇫🇷" };
  function grpParId(id) {
    if (id.indexOf("fr-") === 0) return "fr";
    if (id === "europe" || id === "ue" || id.indexOf("eu-") === 0 || id.indexOf("europe-") === 0) return "eu";
    if (id === "am-nord" || id === "am-centrale" || id === "am-caraibes" || id.indexOf("amn-") === 0) return "amn";
    if (id === "am-sud" || id.indexOf("ams-") === 0) return "ams";
    if (id === "afrique" || id.indexOf("af-") === 0) return "af";
    if (id === "asie" || id.indexOf("as-") === 0) return "as";
    if (id === "oceanie" || id.indexOf("oc-") === 0) return "oc";
    return "monde";   // monde, ameriques, continents, monde-*
  }
  CARTES.forEach(c => { if (!c.grp) c.grp = grpParId(c.id); });
  const CARTE = id => CARTES.find(c => c.id === id);

  // ----- Chargement à la demande -----
  const CARTES_DATA = {}, CARTES_ATTENTE = {};
  window.CARTE_CHARGEE = (id, data) => {
    CARTES_DATA[id] = data;
    (CARTES_ATTENTE[id] || []).forEach(f => f.ok(data)); delete CARTES_ATTENTE[id];
  };
  function chargerCarte(fichier) {
    if (CARTES_DATA[fichier]) return Promise.resolve(CARTES_DATA[fichier]);
    return new Promise((ok, ko) => {
      const first = !CARTES_ATTENTE[fichier];
      (CARTES_ATTENTE[fichier] = CARTES_ATTENTE[fichier] || []).push({ ok: ok, ko: ko });
      if (!first) return;
      const s = document.createElement("script");
      s.src = "maps/" + fichier + ".js"; s.async = true;
      s.onerror = () => { (CARTES_ATTENTE[fichier] || []).forEach(f => f.ko()); delete CARTES_ATTENTE[fichier]; s.remove(); };
      document.head.appendChild(s);
    });
  }

  // ----- Infos d'un territoire -----
  function carteInfo(id) {
    if (/^fond-/.test(id)) { const f = CARTES_PAYS[id.slice(5)]; return { nom: f ? f.nom : "", cap: "", drapeau: "", note: "", pays: false, fond: true }; }
    const p = CARTES_PAYS[id];
    if (p) return { nom: p.nom, cap: p.cap, drapeau: carteDrapeau(p.iso2), note: CARTES_NOTE[id] || "", pays: true };
    const t = CARTES_TERR[id];
    if (t) return { nom: t.nom, cap: "", drapeau: "", note: CARTES_NOTE[id] || "", de: t.de, pays: false };
    return { nom: id, cap: "", drapeau: "", note: "", pays: false };
  }

  // ----- Visionneuse : zoom, déplacement, sélection -----
  const SVGNS = "http://www.w3.org/2000/svg";
  const HIT_PX = 14;          // rayon (en pixels écran) de la zone de clic des petits territoires
  const SMALL_PX = 9;         // en dessous de cette taille à l'écran, un territoire reçoit un cercle
  const PT_PX = 2.2;          // rayon (en pixels écran) du point visible d'un petit territoire
  const PT_ECART_PX = 12;     // deux points plus proches que cela à l'écran : on les masque jusqu'au zoom
  function creerVisionneuse(box, data, opt) {
    opt = opt || {};
    const jouable = new Set(opt.jouables || []);
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + data.w + " " + data.h);
    svg.setAttribute("class", "carte-svg"); svg.setAttribute("role", "application");
    svg.setAttribute("aria-label", opt.label || "Carte"); svg.setAttribute("tabindex", "0");
    svg.innerHTML = '<rect class="mer" x="-5000" y="-5000" width="' + (data.w + 10000) + '" height="' + (data.h + 10000) + '"/><g class="vp"><g class="deco">' + (data.deco || "") + '</g><g class="terres"></g><g class="cercles"></g><g class="points"></g><g class="marques"></g><g class="curseur"></g></g>';
    const vp = svg.querySelector(".vp"), gT = svg.querySelector(".terres"), gC = svg.querySelector(".cercles"), gK = svg.querySelector(".curseur"), gP = svg.querySelector(".points"), gM = svg.querySelector(".marques");
    const EL = {};   // id -> { path, circ, item }
    let html = "", chtml = "", phtml = "";
    data.items.forEach(it => {
      const cls = (jouable.has(it.id) ? "t j" : "t n") + (/^fond-/.test(it.id) ? " fond" : "") + (it.o ? " o" : "");
      if (it.l) { html += '<path class="t l ' + (jouable.has(it.id) ? "j" : "n") + '" data-id="' + it.id + '" d="' + it.d + '"/><path class="lh" data-id="' + it.id + '" d="' + it.d + '"/>'; return; }
      if (it.d) html += '<path class="' + cls + '" data-id="' + it.id + '" d="' + it.d + '"/>';
      chtml += '<circle class="hit ' + (jouable.has(it.id) ? "j" : "n") + '" data-id="' + it.id + '" cx="' + it.c[0] + '" cy="' + it.c[1] + '" r="0"/>';
      // petit point visible : repère des petits territoires jouables (îles, micro-États)
      if (jouable.has(it.id)) phtml += '<circle class="pt" data-id="' + it.id + '" cx="' + it.c[0] + '" cy="' + it.c[1] + '" r="0"/>';
    });
    gT.innerHTML = html; gC.innerHTML = chtml; gP.innerHTML = phtml;
    gT.querySelectorAll("path:not(.lh)").forEach(p => { (EL[p.dataset.id] = EL[p.dataset.id] || {}).path = p; });
    gC.querySelectorAll("circle").forEach(c => { (EL[c.dataset.id] = EL[c.dataset.id] || {}).circ = c; });
    gP.querySelectorAll("circle").forEach(c => { EL[c.dataset.id].pt = c; });
    // les lignes (fleuves) n'ont pas de cercle : leur zone de clic est un trait large invisible
    data.items.forEach(it => { if (it.l && EL[it.id].circ) { EL[it.id].circ.remove(); delete EL[it.id].circ; } });
    data.items.forEach(it => { EL[it.id].item = it; });
    box.innerHTML = ""; box.appendChild(svg);

    // --- vue : échelle s et translation (tx, ty) dans les unités du viewBox ---
    const v = { s: 1, tx: 0, ty: 0 }, MAXS = opt.maxZoom || 40;
    const RPIN_PX = 8;                 // rayon ÉCRAN (px) des épingles : constant quel que soit le zoom
    const marques = [];                // épingles posées (rayon recalculé à chaque rendu → taille px fixe)
    let epProv = null, epProvEl = null, epDrag = false, epFige = false;   // épingle provisoire déplaçable
    let raf = 0;
    const pxPerUnit = () => { const r = svg.getBoundingClientRect(); return Math.min(r.width / data.w, r.height / data.h) || 1; };
    function borner() {
      v.s = Math.max(opt.minZoom || 1, Math.min(MAXS, v.s));
      const mx = data.w * 0.6, my = data.h * 0.6;
      v.tx = Math.min(mx, Math.max(data.w - data.w * v.s - mx, v.tx));
      v.ty = Math.min(my, Math.max(data.h - data.h * v.s - my, v.ty));
    }
    function dessiner() {
      raf = 0; borner();
      vp.setAttribute("transform", "matrix(" + v.s + ",0,0," + v.s + "," + v.tx + "," + v.ty + ")");
      const k = pxPerUnit() * v.s, rHit = HIT_PX / k;
      svg.style.setProperty("--trait", (0.9 / k).toFixed(4));
      svg.style.setProperty("--trait-fort", (2.6 / k).toFixed(4));
      // cercles de clic : seulement pour les territoires trop petits à l'écran
      // points visibles : plus petits, et masqués quand ils se chevauchent (Europe, Caraïbes) tant qu'on n'a pas zoomé ;
      // la zone de clic (cercle invisible de HIT_PX pixels) reste toujours là
      const pts = [];
      for (const id in EL) {
        const e = EL[id], b = e.item.b, big = Math.max(b[2] - b[0], b[3] - b[1]) * k;
        if (e.circ) e.circ.setAttribute("r", big < SMALL_PX ? rHit : 0);
        if (e.pt) { if (big < SMALL_PX) pts.push(e); else e.pt.setAttribute("r", 0); }
      }
      const proche = PT_ECART_PX / k;
      pts.forEach(e => {
        const c = e.item.c;
        const serre = pts.some(f => f !== e && Math.abs(f.item.c[0] - c[0]) < proche && Math.abs(f.item.c[1] - c[1]) < proche);
        e.pt.setAttribute("r", serre ? 0 : PT_PX / k);
      });
      // épingles : rayon fixe en pixels écran (ne grossit pas avec le zoom)
      if (marques.length || epProvEl) { const rp = RPIN_PX / k; marques.forEach(el => el.setAttribute("r", rp)); if (epProvEl) epProvEl.setAttribute("r", rp * 1.2); }
      if (cur) curseurDessin();
    }
    const planifier = () => { if (!raf) raf = requestAnimationFrame(dessiner); };
    function zoomAutour(f, cx, cy) {   // cx, cy : point fixe en unités du viewBox
      const ns = Math.max(opt.minZoom || 1, Math.min(MAXS, v.s * f)); f = ns / v.s;
      v.tx = cx - (cx - v.tx) * f; v.ty = cy - (cy - v.ty) * f; v.s = ns; planifier();
    }
    function versUnites(clientX, clientY) {
      const r = svg.getBoundingClientRect(), k = pxPerUnit();
      const ox = (r.width - data.w * k) / 2, oy = (r.height - data.h * k) / 2;
      return [(clientX - r.left - ox) / k, (clientY - r.top - oy) / k];
    }
    function cadrer(b, marge) {        // b = [x0, y0, x1, y1] en unités de la carte
      marge = marge == null ? 0.08 : marge;
      const w = Math.max(b[2] - b[0], 4), h = Math.max(b[3] - b[1], 4);
      const s = Math.min(data.w / (w * (1 + 2 * marge)), data.h / (h * (1 + 2 * marge)));
      v.s = Math.max(opt.minZoom || 1, Math.min(MAXS, s));
      v.tx = data.w / 2 - (b[0] + w / 2) * v.s; v.ty = data.h / 2 - (b[1] + h / 2) * v.s; planifier();
    }
    function reinit() {
      // marge généreuse : la zone n'est jamais rognée, même quand elle est haute et étroite (ex. Amérique du Sud)
      // dans une fenêtre large et basse (le nord — Venezuela, Colombie… — ne déborde plus en haut).
      if (opt.cadre) return cadrer(opt.cadre, 0.1);
      // vue de départ : toute la carte est visible, même sur un téléphone en hauteur (rien n'est coupé à droite)
      v.s = 1; v.tx = 0; v.ty = 0;
      planifier();
    }

    // --- pointeurs : glisser (1 doigt / souris), pincer (2 doigts) ---
    const pts = new Map();
    let glisse = false, depart = null, pinc = null;
    svg.addEventListener("pointerdown", e => {
      svg.setPointerCapture && svg.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { glisse = false; depart = { x: e.clientX, y: e.clientY, tx: v.tx, ty: v.ty, cible: e.target }; epDrag = opt.epingleMode && !epFige && surEpingle(e.clientX, e.clientY); }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pinc = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: v.s, c: versUnites((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), tx: v.tx, ty: v.ty };
        glisse = true;
      }
    });
    svg.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const k = pxPerUnit();
      if (pts.size === 1 && depart) {
        if (epDrag) { const u = versUnites(e.clientX, e.clientY); poserEpingleProv((u[0] - v.tx) / v.s, (u[1] - v.ty) / v.s); glisse = true; return; }
        const dx = e.clientX - depart.x, dy = e.clientY - depart.y;
        if (!glisse && Math.hypot(dx, dy) > 6) glisse = true;
        if (glisse) { v.tx = depart.tx + dx / k; v.ty = depart.ty + dy / k; planifier(); }
      } else if (pts.size === 2 && pinc) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        const ns = Math.max(opt.minZoom || 1, Math.min(MAXS, pinc.s * d / pinc.d)), f = ns / pinc.s;
        const m = versUnites((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        v.s = ns; v.tx = m[0] - (pinc.c[0] - pinc.tx) * f; v.ty = m[1] - (pinc.c[1] - pinc.ty) * f; planifier();
      }
    });
    const fin = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinc = null;
      if (pts.size === 0) {
        if (epDrag) { epDrag = false; depart = null; return; }
        if (!glisse && depart && e.type === "pointerup") {
          if (opt.epingleMode) {                   // mode épingle : un tap pose/déplace l'épingle provisoire
            if (!epFige) { const u = versUnites(e.clientX, e.clientY); poserEpingleProv((u[0] - v.tx) / v.s, (u[1] - v.ty) / v.s); }
          } else {
            const t = (depart.cible && depart.cible.closest) ? depart.cible.closest("[data-id]") : null;
            if (t && opt.onChoix) opt.onChoix(t.dataset.id);
          }
        }
        depart = null;
      } else if (pts.size === 1) {     // on reprend le glisser avec le doigt restant
        const [p] = [...pts.values()]; depart = { x: p[0], y: p[1], tx: v.tx, ty: v.ty, cible: null }; glisse = true;
      }
    };
    svg.addEventListener("pointerup", fin); svg.addEventListener("pointercancel", fin);
    svg.addEventListener("wheel", e => {
      e.preventDefault();
      const c = versUnites(e.clientX, e.clientY);
      zoomAutour(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018)), c[0], c[1]);
    }, { passive: false });

    // --- clavier : flèches = curseur vers le territoire voisin, Entrée = choisir, + / − / 0 = zoom ---
    let cur = null;
    const candidats = () => data.items.filter(it => !opt.clavierJouables || jouable.has(it.id));
    function curseurDessin() {
      const it = EL[cur] && EL[cur].item; if (!it) return;
      const k = pxPerUnit() * v.s;
      gK.innerHTML = '<circle class="kcur" cx="' + it.c[0] + '" cy="' + it.c[1] + '" r="' + (16 / k) + '"/>';
    }
    function curseur(id, centrer) {
      cur = id; curseurDessin();
      const it = EL[id].item, k = pxPerUnit() * v.s, r = svg.getBoundingClientRect();
      const sx = (it.c[0] * v.s + v.tx) * pxPerUnit(), sy = (it.c[1] * v.s + v.ty) * pxPerUnit();
      if (centrer || sx < 30 || sy < 30 || sx > r.width - 30 || sy > r.height - 30) { v.tx = data.w / 2 - it.c[0] * v.s; v.ty = data.h / 2 - it.c[1] * v.s; planifier(); }
      if (opt.onCurseur) opt.onCurseur(id);
      void k;
    }
    svg.addEventListener("keydown", e => {
      if (opt.epingleMode && !epFige) {   // mode épingle : flèches = déplacer l'épingle, Entrée = valider
        const ed = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (ed) {
          e.preventDefault();
          if (!epProv) { poserEpingleProv((data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s); return; }
          const pas = Math.max(data.w, data.h) * 0.03 / v.s;
          poserEpingleProv(epProv.x + ed[0] * pas, epProv.y + ed[1] * pas); return;
        }
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (opt.onValider) opt.onValider(); return; }
        // +, −, 0 : on laisse le zoom clavier ci-dessous fonctionner
      }
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (dirs[e.key]) {
        e.preventDefault();
        const list = candidats(); if (!list.length) return;
        if (!cur || !EL[cur]) {   // premier appui : territoire le plus proche du centre de la vue
          const cx = (data.w / 2 - v.tx) / v.s, cy = (data.h / 2 - v.ty) / v.s;
          let best = null, bd = 1e18;
          list.forEach(it => { const d = Math.hypot(it.c[0] - cx, it.c[1] - cy); if (d < bd) { bd = d; best = it; } });
          curseur(best.id); return;
        }
        const [dx, dy] = dirs[e.key], o = EL[cur].item.c;
        let best = null, bd = 1e18;
        list.forEach(it => {
          if (it.id === cur) return;
          const ex = it.c[0] - o[0], ey = it.c[1] - o[1], av = ex * dx + ey * dy;
          if (av <= 0) return;
          const lat = Math.abs(ex * dy - ey * dx), sc = av + lat * 2.2;
          if (sc < bd) { bd = sc; best = it; }
        });
        if (best) curseur(best.id);
      } else if (e.key === "Enter" || e.key === " ") {
        if (cur && opt.onChoix) { e.preventDefault(); opt.onChoix(cur); }
      } else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomAutour(1.4, (data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomAutour(1 / 1.4, (data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s); }
      else if (e.key === "0") { e.preventDefault(); reinit(); }
    });
    window.addEventListener("resize", planifier);
    reinit(); dessiner();

    // --- état visuel des territoires ---
    function etat(id, cls, on) {
      const e = EL[id]; if (!e) return;
      [e.path, e.circ, e.pt].forEach(x => { if (x) x.classList.toggle(cls, on !== false); });
    }
    // --- épingles (mode « placer l'épingle ») : repères posés dans .marques, RAYON FIXE EN PIXELS ÉCRAN ---
    function marque(x, y, cls) {
      const g = document.createElementNS(SVGNS, "circle");
      g.setAttribute("class", "epin " + (cls || "")); g.setAttribute("cx", x); g.setAttribute("cy", y);
      g.setAttribute("r", RPIN_PX / (pxPerUnit() * v.s));
      gM.appendChild(g); marques.push(g); return g;
    }
    function ligne(x1, y1, x2, y2) {
      const l = document.createElementNS(SVGNS, "line");
      l.setAttribute("class", "epline"); l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
      l.setAttribute("vector-effect", "non-scaling-stroke");
      gM.insertBefore(l, gM.firstChild);
    }
    // épingle provisoire déplaçable : position écran de (x,y) carte, test de proximité, pose et affichage
    function clientDeMap(x, y) {
      const r = svg.getBoundingClientRect(), k = pxPerUnit();
      const ox = (r.width - data.w * k) / 2, oy = (r.height - data.h * k) / 2;
      return [r.left + ox + (x * v.s + v.tx) * k, r.top + oy + (y * v.s + v.ty) * k];
    }
    function surEpingle(cx, cy) { if (!epProv) return false; const p = clientDeMap(epProv.x, epProv.y); return Math.hypot(cx - p[0], cy - p[1]) <= 26; }
    function poserEpingleProv(x, y) {
      epProv = { x: x, y: y };
      if (!epProvEl) { epProvEl = document.createElementNS(SVGNS, "circle"); epProvEl.setAttribute("class", "epin ep-moi ep-prov"); gM.appendChild(epProvEl); }
      epProvEl.setAttribute("cx", x); epProvEl.setAttribute("cy", y); epProvEl.setAttribute("r", RPIN_PX * 1.2 / (pxPerUnit() * v.s));
    }
    return {
      svg: svg, el: EL, w: data.w, h: data.h, cadre: opt.cadre || null,
      zoom: f => zoomAutour(f, (data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s),
      reinit: reinit, cadrer: cadrer,
      montrer: id => { const it = EL[id] && EL[id].item; if (it) cadrer(it.b[2] - it.b[0] < 4 ? [it.c[0] - 40, it.c[1] - 40, it.c[0] + 40, it.c[1] + 40] : it.b, 0.6); },
      etat: etat, marque: marque, ligne: ligne,
      effacerMarques: () => { gM.innerHTML = ""; marques.length = 0; epProv = null; epProvEl = null; },
      // mode épingle : pose provisoire au centre de la vue, lecture, verrou pendant la correction
      poserEpingleCentre: () => poserEpingleProv((data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s),
      poserEpingle: (x, y) => poserEpingleProv(x, y),
      epingleProvisoire: () => epProv,
      figerEpingle: b => { epFige = !!b; },
      effacer: cls => svg.querySelectorAll("." + cls).forEach(x => x.classList.remove(cls)),
      detruire: () => window.removeEventListener("resize", planifier)
    };
  }

  // ----- Scores et progression -----
  const CSCORES = "jeux-cartes-scores";
  const scoreCle = (cid, mode, sub) => cid + "|" + mode + (sub ? "|" + sub : "");
  const famille = c => c.fichier === "monde" || c.fichier === "oceanie" ? "pays" : c.fichier === "france-departements" ? (c.id === "fr-prefectures" ? "pref" : "dep") : c.id;
  function carteScores() { const x = lsGet(CSCORES, {}); x.b = x.b || {}; x.ok = x.ok || {}; x.parties = x.parties || 0; x.parfait = x.parfait || 0;
    if (x.v !== 2) { x.b = {}; x.v = 2; lsSet(CSCORES, x); }   // records d'avant 2.0 effacés : le calcul du score a été corrigé
    return x; }
  // Enregistre une partie ; renvoie l'ancien record (ou null) et indique si le record est battu
  const ptsCarte = e => e === 0 ? 1 : e === 1 ? 0.5 : e === 2 ? 0.25 : 0;
  function noterPartie(g, pct, temps) {
    const S = carteScores(), k = scoreCle(g.cid, g.mode, g.sub), old = S.b[k] || null;
    const mieux = !old || pct > old.p || (pct === old.p && temps < old.t);
    S.b[k] = { p: mieux ? pct : old.p, t: mieux ? temps : old.t, n: (old ? old.n : 0) + 1, d: Date.now() };
    const f = famille(g.c), vus = new Set(S.ok[f] || []);
    Object.keys(g.res).forEach(id => { if (g.res[id] > 0) vus.add(id); });
    S.ok[f] = [...vus]; S.parties++; if (g.q.length >= 10 && g.q.every(x => g.res[x] === 1)) S.parfait++;
    lsSet(CSCORES, S);
    return { old: old, mieux: mieux && !!old };
  }
  const recordTxt = r => r ? "Record : " + r.p + " % en " + fmtTemps(r.t) + " · " + r.n + " partie" + (r.n > 1 ? "s" : "") : "";
  // Badges du jeu Cartes (affichés dans « Mes progrès »)
  function cartesBadges() {
    const S = carteScores(), vus = f => new Set(S.ok[f] || []), P = vus("pays"), D = vus("dep");
    const eu = paysDe("EU"), nEu = eu.filter(x => P.has(x)).length;
    return [
      ["🗺️", "Cartographe", "Terminer une partie du jeu Cartes", S.parties, 1],
      ["🇪🇺", "Tous les pays d'Europe", "Trouver chaque pays d'Europe au moins une fois", nEu, eu.length],
      ["🌐", "Tour du monde", "Trouver 100 pays différents", Object.keys(CARTES_PAYS).filter(x => P.has(x)).length, 100],
      ["🇫🇷", "Tous les départements", "Trouver les 101 départements", Object.keys(CARTES_DEPS).filter(x => D.has(x)).length, 101],
      ["🎯", "Carte parfaite", "Tout trouver du premier coup dans une partie de 10 questions ou plus", S.parfait, 1]
    ];
  }
  // Section « Cartes » de « Mes progrès »
  function cartesProgresHTML() {
    const S = carteScores(), L = [];
    CARTES.forEach(c => (CARTES_MODES).forEach(m => {
      Object.keys(S.b).filter(k => k === scoreCle(c.id, m.id) || k.indexOf(scoreCle(c.id, m.id) + "|") === 0).forEach(k => {
        const r = S.b[k], sub = k.split("|")[2];
        L.push({ c: c, nom: modeLib(c, m).nom + (sub === "pays2cap" ? " (dans l'autre sens)" : sub === "saisie" ? " (écrit)" : ""), r: r });
      });
    }));
    if (!S.parties) return '<p class="lvl-empty">Joue une partie du jeu Cartes pour voir tes records ici.</p>';
    L.sort((a, b) => b.r.d - a.r.d);
    return '<div class="qcard prog-list">' + L.slice(0, 12).map(x => '<button class="prog-row" type="button" data-carte="' + x.c.id + '" style="--c:#0072b2"><span class="pr-ico" aria-hidden="true">' + x.c.ico + '</span>' +
      '<span class="pr-main"><span class="pr-top"><b>' + esc(x.c.titre) + '</b><span>' + x.r.p + ' %</span></span><span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + x.r.p + '"><i style="width:' + x.r.p + '%"></i></span><small>' + esc(x.nom) + ' · ' + recordTxt(x.r) + '</small></span></button>').join("") +
      '</div><p class="muted">' + S.parties + ' partie' + (S.parties > 1 ? "s" : "") + ' jouée' + (S.parties > 1 ? "s" : "") + ' · ' + (S.ok.pays || []).length + ' pays déjà trouvés</p>';
  }

  // ----- Écran « Cartes » : choix de la carte -----
  let VIS = null;
  function viewCartes() {
    arreterPartie(); stopSay(); if (VIS) { VIS.detruire(); VIS = null; }
    st = null; T = null; nav = { view: "cartes" }; show("cp"); enter("cartes", viewCartes);
    cpTitle.textContent = "Cartes"; cpSub.textContent = "Choisis un continent, puis une carte : pays, capitales, drapeaux et relief";
    const carteBtn = c => '<button class="carte-card" type="button" data-carte="' + c.id + '"><span class="cc-ico" aria-hidden="true">' + c.ico + '</span><span class="cc-txt"><b>' + esc(c.titre) + '</b><small>' + esc(c.sous) + '</small><span class="cc-cl">Conseillé : ' + esc(c.classes) + '</span></span></button>';
    let html = "";
    GRP_ORDRE.forEach((g, i) => {
      const liste = CARTES.filter(c => c.grp === g);
      if (!liste.length) return;
      html += '<section class="home-sec cartes-cont' + (i === 0 ? " first" : "") + '"><h2 class="eyebrow"><span class="cc-cont-ico" aria-hidden="true">' + GRP_ICO[g] + '</span> ' + GRP_NOM[g] + '</h2><div class="cartes-grid">' + liste.map(carteBtn).join("") + '</div></section>';
    });
    cpBody.innerHTML = html + '<p class="refs">Cartes réalisées à partir des données Natural Earth (domaine public), simplifiées pour l\'appli.</p>';
    cpBody.querySelectorAll("[data-carte]").forEach(b => b.onclick = () => viewCarte(b.dataset.carte));
  }


  // ----- Réponses écrites : noms acceptés en plus du nom officiel -----
  const CARTES_ALIAS = {
    COG: ["République du Congo", "Congo-Brazzaville"], COD: ["RDC", "Congo-Kinshasa"], CAF: ["Centrafrique"],
    BLR: ["Bélarus", "Belarus"], MMR: ["Myanmar"], CZE: ["République tchèque"], MKD: ["Macédoine"], SWZ: ["Swaziland"],
    TLS: ["Timor-Leste", "Timor"], CPV: ["Cabo Verde"], VNM: ["Vietnam"], USA: ["USA", "Amérique"], GBR: ["Angleterre", "Grande-Bretagne"],
    ARE: ["Émirats", "EAU"], NLD: ["Hollande"], MHL: ["Îles Marshall"], SLB: ["Îles Salomon"], FSM: ["États fédérés de Micronésie"],
    KOR: ["Corée"], PRK: ["Corée du Nord"], STP: ["Sao Tomé"], KNA: ["Saint-Kitts-et-Nevis"], BIH: ["Bosnie"], TTO: ["Trinidad"],
    PNG: ["Papouasie"], DOM: ["Dominicaine"], CHN: ["République populaire de Chine"], UKR: [], VAT: ["Saint-Siège", "Cité du Vatican"],
    // capitales
    "c:UKR": ["Kiev"], "c:BOL": ["La Paz"], "c:CIV": ["Abidjan"], "c:MDA": ["Chișinău"], "c:PRY": ["Asunción"], "c:STP": ["Sao Tomé"],
    "c:MNG": ["Oulan Bator", "Ulaanbaatar"], "c:BGD": ["Dhaka"], "c:IND": ["Delhi"], "c:LKA": ["Colombo", "Kotte"], "c:BDI": ["Bujumbura"],
    "c:USA": ["Washington DC", "Washington D.C."], "c:CHN": ["Beijing"], "c:BEN": ["Cotonou"], "c:NLD": ["La Haye"], "c:KAZ": ["Nour-Soultan"]
  };
  const normRep = s => norm(String(s)).replace(/[’'`´-]/g, " ").replace(/[^a-z0-9 ]/g, "").replace(/\b(le|la|les|l|de|du|des|et|d)\b/g, " ").replace(/\s+/g, " ").trim();
  function distance(a, b) {          // distance d'édition (pour tolérer une petite faute de frappe)
    const m = a.length, n = b.length, d = [];
    for (let i = 0; i <= m; i++) { d[i] = [i]; }
    for (let j = 0; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function reponseOk(saisie, attendus) {
    const s = normRep(saisie); if (!s) return false;
    return attendus.filter(Boolean).some(a => { const t = normRep(a); return t === s || (t.length >= 6 && distance(t, s) <= 1); });
  }

  // ----- Modes de jeu -----
  const CARTES_MODES = [
    { id: "trouve", ico: "📍", nom: "Trouve sur la carte", desc: "Un nom s'affiche : touche le bon territoire." },
    { id: "epingle", ico: "🎯", nom: "Place l'épingle", desc: "Un nom s'affiche : place l'épingle au bon endroit, le plus près possible." },
    { id: "quel", ico: "❓", nom: "Quel est ce pays ?", desc: "Un territoire est surligné : choisis ou écris son nom." },
    { id: "cap", ico: "🏙️", nom: "Capitales", desc: "Une capitale : trouve le pays, ou l'inverse." },
    { id: "drap", ico: "🚩", nom: "Drapeaux", desc: "Un drapeau s'affiche : touche le bon pays." },
    { id: "num", ico: "🔢", nom: "Numéros", desc: "Un numéro s'affiche : touche le bon département." },
    { id: "libre", ico: "🧭", nom: "Entraînement libre", desc: "Touche un territoire : nom, capitale, drapeau et voix." }
  ];
  const cartePrefs = { n: 10, quel: "qcm", cap: "cap2pays", capDiff: "qcm" };
  // Intitulés adaptés à la carte (pays, région, département, fleuve, massif)
  function modeLib(c, m) {
    const mot = c.mot || "pays", ce = c.motF ? "cette " : /^[aeiouéèh]/i.test(mot) ? "cet " : "ce ", le = c.motF ? "la bonne " : "le bon ";
    if (m.id === "quel") return { nom: "Quel" + (c.motF ? "le" : "") + " est " + ce + mot + " ?", desc: "Un" + (c.motF ? "e" : "") + " " + mot + " est surligné" + (c.motF ? "e" : "") + " : choisis ou écris son nom." };
    if (m.id === "trouve") return { nom: m.nom, desc: "Un nom s'affiche : touche " + le + mot + "." };
    if (m.id === "cap" && c.capNom) {
      const cl = c.capNom === "Préfectures" ? "préfecture" : "chef-lieu";
      return { nom: c.capNom, desc: "Un" + (cl === "préfecture" ? "e " : " ") + cl + " : trouve " + le + mot + ", ou l'inverse." };
    }
    return { nom: m.nom, desc: m.desc };
  }
  const melange = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const fmtTemps = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function poolMode(c, mode, sub) {
    const info = c.info || carteInfo;
    return c.jouables().filter(id => {
      const i = info(id);
      if (mode === "cap") return !!i.cap;
      if (mode === "drap") return !!i.drapeau && CARTES_PAYS[id] && CARTES_PAYS[id].iso2 !== "XK";
      return true;
    });
    void sub;
  }

  // ----- Écran d'une carte : choix du mode -----
  function viewCarte(cid) {
    const c = CARTE(cid); if (!c) return viewCartes();
    arreterPartie(); stopSay(); if (VIS) { VIS.detruire(); VIS = null; }
    st = null; T = null; nav = { view: "carte" }; show("cp"); enter("cartes:" + cid, () => viewCarte(cid));
    setLast({ kind: "carte", carte: cid, label: "Cartes : " + c.titre, sub: "Jeu" });
    cpTitle.textContent = c.ico + " " + c.titre; cpSub.textContent = "Conseillé : " + c.classes;
    const modes = CARTES_MODES.filter(m => !c.modes || c.modes.includes(m.id));
    const chip = (k, v, l) => '<button type="button" class="fchip" data-pk="' + k + '" data-pv="' + v + '" aria-pressed="' + (String(cartePrefs[k]) === String(v)) + '">' + l + '</button>';
    // Tuiles : le mode « Capitales » est décliné en deux entrées bien distinctes (facile QCM / j'écris).
    const capN = c.capNom || "Capitales";
    const tuiles = [];
    modes.forEach(m => {
      if (m.id === "cap") {
        tuiles.push({ mode: "cap", force: "qcm", ico: "🏙️", nom: capN + " — facile", desc: "4 réponses au choix : on tape juste la bonne.", R: meilleurCap(c.id, "qcm") });
        tuiles.push({ mode: "cap", force: "saisie", ico: "✍️", nom: capN + " — j'écris", desc: "On écrit la réponse — dans les deux sens.", R: meilleurCap(c.id, "saisie") });
      } else {
        const L = modeLib(c, m);
        tuiles.push({ mode: m.id, force: "", ico: m.ico, nom: L.nom, desc: L.desc, R: m.id === "libre" ? null : meilleur(c.id, m.id) });
      }
    });
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Choisis un mode</h2><div class="cartes-grid">' +
      tuiles.map(t => '<button class="carte-card" type="button" data-mode="' + t.mode + '" data-force="' + t.force + '"><span class="cc-ico" aria-hidden="true">' + t.ico + '</span><span class="cc-txt"><b>' + esc(t.nom) + '</b><small>' + esc(t.desc) + '</small>' + (t.R ? '<span class="cc-cl">🏆 ' + recordTxt(t.R) + '</span>' : "") + '</span></button>').join("") + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Réglages de la partie</h2><div class="qcard set-card">' +
      '<div class="set-row col"><span>Nombre de questions</span><div class="chips" role="group" aria-label="Nombre de questions">' + chip("n", 10, "10") + chip("n", 20, "20") + chip("n", 0, "Tous") + '</div></div>' +
      (modes.some(m => m.id === "quel") ? '<div class="set-row col"><span>« Quel est-ce ? » : réponses</span><div class="chips" role="group" aria-label="Difficulté">' + chip("quel", "qcm", "4 réponses") + chip("quel", "saisie", "Difficile : j\'écris") + '</div></div>' : "") +
      (modes.some(m => m.id === "cap") ? (() => { const cn = c.capNom === "Préfectures" ? ["Préfecture", "Département"] : c.capNom === "Chefs-lieux" ? ["Chef-lieu", "Région"] : ["Capitale", "Pays"]; return '<div class="set-row col"><span>' + capN + ' : sens</span><div class="chips" role="group" aria-label="Sens">' + chip("cap", "cap2pays", cn[0] + " → " + cn[1].toLowerCase()) + chip("cap", "pays2cap", cn[1] + " → " + cn[0].toLowerCase()) + '</div></div>'; })() : "") +
      '</div></section>';
    cpBody.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => {
      const k = b.dataset.pk, v = b.dataset.pv; cartePrefs[k] = k === "n" ? +v : v;
      cpBody.querySelectorAll('[data-pk="' + k + '"]').forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
    cpBody.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
      // Capitales facile/écrit : règle la difficulté PROPRE aux capitales (ne touche pas « Quel est-ce ? »).
      if (b.dataset.mode === "cap" && b.dataset.force) cartePrefs.capDiff = b.dataset.force;
      b.dataset.mode === "libre" ? viewLibre(cid) : lancerPartie(cid, b.dataset.mode);
    });
  }

  // Meilleur record d'un mode, toutes variantes confondues
  function meilleur(cid, mode) {
    const B = carteScores().b, k0 = scoreCle(cid, mode);
    return Object.keys(B).filter(k => k === k0 || k.indexOf(k0 + "|") === 0).map(k => B[k]).sort((a, b) => b.p - a.p || a.t - b.t)[0] || null;
  }
  // Meilleur record des capitales pour une DIFFICULTÉ donnée (facile/QCM ou écrit), les deux sens confondus :
  // ainsi « facile » et « j'écris » ont des records SÉPARÉS.
  function meilleurCap(cid, diff) {
    const B = carteScores().b, pre = scoreCle(cid, "cap") + "|", suf = "-" + (diff === "saisie" ? "ecrit" : "qcm");
    return Object.keys(B).filter(k => k.indexOf(pre) === 0 && k.slice(-suf.length) === suf).map(k => B[k]).sort((a, b) => b.p - a.p || a.t - b.t)[0] || null;
  }

  // ----- Gabarit commun : barre, carte, panneau -----
  function gabarit(c, titre) {
    if (VIS) { VIS.detruire(); VIS = null; }
    cpTitle.textContent = c.ico + " " + c.titre; cpSub.textContent = titre;
    cpBody.innerHTML = '<div class="carte-jeu">' +
      '<div class="carte-barre"><span class="carte-consigne" id="carteConsigne" aria-live="polite">Chargement de la carte…</span>' +
      '<span class="carte-zoom"><button type="button" class="zbtn" id="cz-plus" aria-label="Zoomer">+</button><button type="button" class="zbtn" id="cz-moins" aria-label="Dézoomer">−</button><button type="button" class="zbtn" id="cz-zero" aria-label="Vue d\'ensemble">⤢</button></span></div>' +
      '<div class="carte-stats" id="carteStats" aria-live="off"></div>' +
      '<div class="carte-box" id="carteBox"></div>' +
      '<div class="carte-info" id="carteInfo" aria-live="polite"></div></div>';
  }
  // Cadrage d'une carte régionale : rectangle englobant les territoires (partie principale)
  function cadreDe(data, ids) {
    if (!ids) return null;
    const S = new Set(ids), b = [1e9, 1e9, -1e9, -1e9];
    data.items.forEach(it => { if (S.has(it.id) && it.b) { b[0] = Math.min(b[0], it.b[0]); b[1] = Math.min(b[1], it.b[1]); b[2] = Math.max(b[2], it.b[2]); b[3] = Math.max(b[3], it.b[3]); } });
    return b[0] < b[2] ? b : null;
  }
  function ouvrirVisionneuse(c, opts) {
    return chargerCarte(c.fichier).then(data => {
      if (!$("carteBox")) return null;
      VIS = creerVisionneuse($("carteBox"), data, Object.assign({ jouables: c.jouables(), cadre: c.cadre || cadreDe(data, c.cadreDe ? c.cadreDe() : c.fichier === "monde" && c.id !== "monde" ? c.jouables() : null), depart: c.depart, label: "Carte : " + c.titre }, opts));
      $("cz-plus").onclick = () => VIS.zoom(1.6); $("cz-moins").onclick = () => VIS.zoom(1 / 1.6); $("cz-zero").onclick = () => VIS.reinit();
      return VIS;
    }).catch(() => {
      if ($("carteConsigne")) $("carteConsigne").textContent = "Impossible de charger la carte.";
      if ($("carteBox")) $("carteBox").innerHTML = '<p class="ci-vide">Le fichier de la carte est introuvable. Vérifie que l\'appli est complète (dossier « maps »).</p>';
      return null;
    });
  }

  // ----- Entraînement libre -----
  function viewLibre(cid) {
    const c = CARTE(cid), info = c.info || carteInfo;
    arreterPartie(); stopSay(); show("cp"); enter("cartes:" + cid + ":libre", () => viewLibre(cid));
    gabarit(c, "Entraînement libre");
    $("carteInfo").innerHTML = '<p class="ci-vide">Touche un territoire pour voir son nom, sa capitale et son drapeau. Pincer ou utiliser la molette pour zoomer, glisser pour se déplacer. Au clavier : flèches pour aller de territoire en territoire, Entrée pour choisir, + et − pour zoomer.</p>' + (famille(c) === "pays" ? '<p class="ci-vide">En gris : territoires rattachés à un autre pays (par exemple le Groenland, rattaché au Danemark). Les très petits pays apparaissent en points quand on zoome.</p>' : "");
    ouvrirVisionneuse(c, { onChoix: id => explorer(id), onCurseur: id => { $("carteConsigne").textContent = info(id).nom; } }).then(v => { if (v) $("carteConsigne").textContent = "Touche un territoire"; });
    function explorer(id) {
      const i = info(id);
      VIS.effacer("sel"); VIS.etat(id, "sel");
      $("carteInfo").innerHTML = '<div class="ci-fiche">' + (i.drapeau ? '<span class="ci-drap" aria-hidden="true">' + i.drapeau + '</span>' : "") +
        '<div><b class="ci-nom">' + esc(i.nom) + '</b>' + (i.cap ? '<span class="ci-l">' + (i.capLabel || "Capitale") + ' : ' + esc(i.cap) + '</span>' : "") +
        (i.de ? '<span class="ci-l">Territoire rattaché à : ' + esc(i.de) + ' (ce n\'est pas un pays indépendant)</span>' : "") + (i.note ? '<span class="ci-note">' + esc(i.note) + '</span>' : "") + '</div></div>';
      say(i.nom + (i.cap ? ". " + (i.capLabel || "Capitale") + " : " + i.cap : ""));
    }
  }

  // ----- Partie -----
  let CJ = null;
  function arreterPartie() { if (CJ) { clearInterval(CJ.tick); CJ.fini = true; } CJ = null; }
  const plusTard = (f, ms) => { const g = CJ; setTimeout(() => { if (CJ === g && g && VIS && $("carteConsigne")) f(); }, ms); };
  function lancerPartie(cid, mode, liste) {
    arreterPartie();
    const c = CARTE(cid), info = c.info || carteInfo;
    // sens (cap2pays / pays2cap) pour la LOGIQUE des capitales ; saisie = difficulté (QCM vs écrit), propre à chaque mode.
    const sens = mode === "cap" ? cartePrefs.cap : "";
    const saisie = mode === "cap" ? cartePrefs.capDiff === "saisie" : mode === "quel" ? cartePrefs.quel === "saisie" : false;
    // clé de record : les capitales facile/écrit (et chaque sens) ont des records séparés.
    const sub = mode === "cap" ? cartePrefs.cap + (saisie ? "-ecrit" : "-qcm") : mode === "quel" ? cartePrefs.quel : "";
    let pool = liste;
    if (!pool) {     // tirage pondéré : les territoires ratés auparavant reviennent plus souvent
      const tous = poolMode(c, mode, sub), n = cartePrefs.n ? Math.min(cartePrefs.n, tous.length) : tous.length;
      pool = melange(srsPick(tous, id => "carte:" + mode + ":" + id, n));
    }
    CJ = { cid: cid, c: c, info: info, mode: mode, sub: sub, sens: sens, saisie: saisie, q: pool, i: 0, err: 0, res: {}, t0: 0, fini: false, tick: 0, verrou: false };
    stopSay(); show("cp"); enter("cartes:" + cid + ":jeu", () => lancerPartie(cid, mode, pool));
    const m = CARTES_MODES.find(x => x.id === mode);
    gabarit(c, modeLib(c, m).nom);
    const g = CJ;
    const opts = mode === "epingle"
      ? { epingleMode: true, onValider: () => validerEpingle(), clavierJouables: true }
      : { onChoix: id => clicCarte(id), clavierJouables: true };
    ouvrirVisionneuse(c, opts).then(v => {
      if (!v || CJ !== g) return;
      CJ.t0 = Date.now(); CJ.tick = setInterval(majStats, 1000); question();
    });
  }
  const carteSurClic = () => CJ && (CJ.mode === "trouve" || CJ.mode === "drap" || CJ.mode === "num" || (CJ.mode === "cap" && CJ.sens === "cap2pays" && !CJ.saisie));
  function majStats() {
    if (!CJ || !$("carteStats")) { if (CJ) clearInterval(CJ.tick); return; }
    const done = Object.keys(CJ.res); let sum = 0; done.forEach(id => sum += CJ.res[id]); let seen = done.length;
    const cur = CJ.q[CJ.i];   // question en cours non résolue : points provisoires selon le nombre d'erreurs déjà faites
    if (cur !== undefined && CJ.res[cur] === undefined && CJ.i < CJ.q.length) { seen++; sum += ptsCarte(CJ.err); }
    $("carteStats").innerHTML = '<span>' + Math.min(CJ.i + 1, CJ.q.length) + ' / ' + CJ.q.length + '</span><span>' + (seen ? Math.round(100 * sum / seen) : 0) + ' % de réussite</span><span>⏱ ' + fmtTemps(Date.now() - CJ.t0) + '</span>';
  }
  function question() {
    if (!CJ) return;
    if (CJ.i >= CJ.q.length) return finPartie();
    CJ.err = 0; CJ.verrou = false; VIS.effacer("hl"); VIS.effacer("faux"); VIS.effacer("sel");
    if (VIS.effacerMarques) VIS.effacerMarques();
    const id = CJ.q[CJ.i], i = CJ.info(id), box = $("carteInfo"), cons = $("carteConsigne");
    majStats();
    if (CJ.mode === "trouve") { cons.textContent = "Trouve : " + i.nom; box.innerHTML = '<p class="ci-vide">Touche ' + esc(i.nom) + ' sur la carte.</p>'; say(i.nom); }
    else if (CJ.mode === "epingle") {
      cons.textContent = "Place l'épingle : " + i.nom;
      box.innerHTML = '<p class="ci-vide">Place l\'épingle 🔴 sur ' + esc(i.nom) + ' : glisse-la, ou touche la carte, puis valide. Au clavier : flèches puis Entrée.</p>' +
        '<div class="ci-choix"><button class="btn" type="button" id="epValider">Valider ma réponse</button></div><p class="ci-retour" id="ciRetour"></p>';
      if (VIS.figerEpingle) VIS.figerEpingle(false);
      VIS.reinit();                      // chaque question repart du cadre complet de la zone (pas du zoom précédent)
      if (VIS.poserEpingleCentre) VIS.poserEpingleCentre();
      const bt = $("epValider"); if (bt) bt.onclick = () => validerEpingle();
      say(i.nom);
    }
    else if (CJ.mode === "num") { cons.textContent = "Trouve le n° " + id; box.innerHTML = '<p class="ci-vide">Touche le département qui porte le numéro ' + esc(id) + '.</p>'; say("Numéro " + id.replace(/^0/, "")); }
    else if (CJ.mode === "drap") { cons.innerHTML = 'Trouve ce pays : <span class="cons-drap" role="img" aria-label="drapeau à identifier">' + i.drapeau + '</span>'; box.innerHTML = '<p class="ci-vide">Touche le pays de ce drapeau sur la carte.</p>'; }
    else if (CJ.mode === "cap" && CJ.sens === "cap2pays") {
      const cl = i.capLabel || "Capitale", motDet = CJ.c.motF ? "la " : "le ", mot = CJ.c.mot || "pays";
      cons.textContent = cl + " : " + i.cap;
      if (CJ.saisie) {   // « j'écris » dans le sens capitale → pays : on écrit le nom du pays
        box.innerHTML = '<p class="ci-vide">Écris ' + motDet + mot + ' qui a pour ' + cl.toLowerCase() + ' ' + esc(i.cap) + '.</p>' +
          '<form class="ci-form" id="repForm"><input class="search" id="repIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" placeholder="Nom ' + (CJ.c.motF ? "de la " : "du ") + mot + '"><button class="btn" type="submit">Valider</button></form><p class="ci-retour" id="ciRetour"></p>';
        $("repForm").onsubmit = e => { e.preventDefault(); repondre(reponseOk($("repIn").value, [i.nom].concat(CARTES_ALIAS[id] || [])), $("repIn").value); };
        setTimeout(() => { const x = $("repIn"); if (x) x.focus({ preventScroll: true }); }, 60);
      } else {           // facile : on touche le pays sur la carte
        box.innerHTML = '<p class="ci-vide">Touche ' + motDet + mot + ' qui a pour ' + cl.toLowerCase() + ' ' + esc(i.cap) + '.</p>';
      }
      say(cl + " : " + i.cap);
    }
    else {   // un territoire est surligné : on répond par choix ou par écrit
      VIS.etat(id, "hl"); VIS.montrer(id);
      const capQ = CJ.mode === "cap";
      const cl = (i.capLabel || "capitale").toLowerCase();
      cons.textContent = capQ ? "Quel" + (cl === "chef-lieu" ? " est son " : "le est sa ") + cl + " ? (" + i.nom + ")" : modeLib(CJ.c, { id: "quel" }).nom;
      if (capQ) say(cl + " ? " + i.nom);
      if (CJ.saisie) {
        box.innerHTML = '<form class="ci-form" id="repForm"><input class="search" id="repIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" placeholder="' + (capQ ? "Nom de la capitale" : "Nom du territoire") + '"><button class="btn" type="submit">Valider</button></form><p class="ci-retour" id="ciRetour"></p>';
        $("repForm").onsubmit = e => { e.preventDefault(); repondre(reponseOk($("repIn").value, capQ ? [i.cap].concat(CARTES_ALIAS["c:" + id] || []) : [i.nom].concat(CARTES_ALIAS[id] || [], i.num ? [i.num, i.num.replace(/^0/, "")] : [])), $("repIn").value); };
        setTimeout(() => { const x = $("repIn"); if (x) x.focus({ preventScroll: true }); }, 60);
      } else {
        const choix = melange([id].concat(leurres(id, capQ)));
        box.innerHTML = '<div class="ci-choix" role="group" aria-label="Réponses">' + choix.map(x => '<button class="btn alt" type="button" data-rep="' + x + '">' + esc(capQ ? CJ.info(x).cap : (CJ.info(x).num ? CJ.info(x).num + " · " : "") + CJ.info(x).nom) + '</button>').join("") + '</div><p class="ci-retour" id="ciRetour"></p>';
        box.querySelectorAll("[data-rep]").forEach(b => b.onclick = () => { if (CJ.verrou || b.disabled) return; const ok = b.dataset.rep === id; if (!ok) { b.disabled = true; b.classList.add("faux"); } else b.classList.add("bon"); repondre(ok, b.textContent); });
      }
    }
  }
  // Trois mauvaises réponses proches : même continent si possible
  // Trois mauvaises réponses choisies parmi les voisins sur la carte (plus difficiles qu'au hasard)
  function leurres(id, capQ) {
    const pool = poolMode(CJ.c, CJ.mode).filter(x => x !== id && (!capQ || CJ.info(x).cap));
    const o = VIS && VIS.el[id] && VIS.el[id].item.c;
    if (!o || pool.length < 8) return melange(pool).slice(0, 3);
    const proches = pool.filter(x => VIS.el[x]).sort((a, b) => { const p = VIS.el[a].item.c, q = VIS.el[b].item.c; return Math.hypot(p[0] - o[0], p[1] - o[1]) - Math.hypot(q[0] - o[0], q[1] - o[1]); }).slice(0, 8);
    return melange(proches).slice(0, 3);
  }
  function clicCarte(id) {
    if (!CJ || CJ.fini || CJ.verrou || !carteSurClic() || /^fond-/.test(id)) return;
    const cible = CJ.q[CJ.i];
    if (id === cible) return repondre(true);
    const i = CJ.info(id);
    VIS.etat(id, "faux"); plusTard(() => VIS.etat(id, "faux", false), 700);
    repondre(false, i.nom);
  }
  // Valide l'épingle provisoire posée par l'élève (bouton « Valider » ou touche Entrée).
  function validerEpingle() {
    if (!CJ || CJ.fini || CJ.verrou || CJ.mode !== "epingle") return;
    const p = VIS.epingleProvisoire && VIS.epingleProvisoire();
    if (!p) return;   // rien posé pour l'instant
    placerEpingle(p.x, p.y);
  }
  // Mode « placer l'épingle » : une seule pose, notée selon la distance au bon endroit.
  function placerEpingle(px, py) {
    if (!CJ || CJ.fini || CJ.verrou || CJ.mode !== "epingle") return;
    const id = CJ.q[CJ.i], e = VIS.el[id]; if (!e || !e.item) return;
    const c = e.item.c, b = e.item.b || [c[0], c[1], c[0], c[1]];
    // tolérance proportionnelle à la zone VISIBLE (cadre), pas à la carte entière :
    // ainsi « tout près » veut bien dire près à l'échelle du continent affiché.
    const cad = VIS.cadre, ref = cad ? Math.max(cad[2] - cad[0], cad[3] - cad[1]) : Math.max(VIS.w || 2000, VIS.h || 1000);
    const hb = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2;
    const d = Math.hypot(px - c[0], py - c[1]);
    const r1 = Math.max(hb + 0.03 * ref, 0.05 * ref), r2 = r1 + 0.10 * ref, r3 = r1 + 0.22 * ref;
    const tier = d <= r1 ? 1 : d <= r2 ? 0.5 : d <= r3 ? 0.25 : 0;
    CJ.verrou = true;
    if (VIS.figerEpingle) VIS.figerEpingle(true);   // gèle l'épingle provisoire pendant la correction
    VIS.effacerMarques();
    VIS.etat(id, "sel");
    if (tier < 1) {
      // montre LES DEUX épingles (la tienne + la bonne) et le trait qui les relie, sans sur-zoomer si proches
      VIS.ligne(px, py, c[0], c[1]); VIS.marque(c[0], c[1], "ep-bon"); VIS.marque(px, py, "ep-moi");
      const minSpan = 0.35 * ref, mx = (px + c[0]) / 2, my = (py + c[1]) / 2;
      const hw = Math.max(Math.abs(px - c[0]) / 2, minSpan / 2), hh = Math.max(Math.abs(py - c[1]) / 2, minSpan / 2);
      if (VIS.cadrer) VIS.cadrer([mx - hw, my - hh, mx + hw, my + hh], 0.22);
    } else {
      VIS.marque(px, py, "ep-moi ep-ok"); VIS.montrer(id);
    }
    CJ.res[id] = tier; srsUpdate("carte:" + CJ.mode + ":" + id, tier === 1 ? "ok" : tier > 0 ? "presque" : "ko");
    const i = CJ.info(id), ret = $("ciRetour") || $("carteInfo");
    const msg = tier === 1 ? "🎯 Dans le mille !" : tier >= 0.5 ? "👍 Tout près !" : tier > 0 ? "🙂 Pas loin." : "✗ C'était là.";
    if (ret) ret.innerHTML = '<span class="' + (tier ? "bon-txt" : "faux-txt") + '">' + msg + ' ' + esc(i.nom) + '</span>';
    vibrate(tier ? 30 : [20, 40, 20]); majStats();
    say(tier === 1 ? "Dans le mille. " + i.nom : tier > 0 ? "Pas loin. " + i.nom : "C'était " + i.nom);
    plusTard(suivante, tier === 1 ? 900 : 1900);
  }
  function repondre(ok, donne) {
    if (!CJ || CJ.verrou) return;
    const id = CJ.q[CJ.i], i = CJ.info(id), ret = $("ciRetour") || $("carteInfo");
    if (ok) {
      CJ.verrou = true; CJ.res[id] = ptsCarte(CJ.err); srsUpdate("carte:" + CJ.mode + ":" + id, CJ.err ? "presque" : "ok");
      VIS.effacer("hl"); VIS.etat(id, CJ.err ? "ok2" : "ok1");
      const txt = CJ.mode === "cap" && CJ.sens === "pays2cap" ? i.cap + " (" + i.nom + ")" : i.nom;
      if (ret) ret.innerHTML = '<span class="bon-txt">✓ Bravo : ' + esc(txt) + '</span>';
      vibrate(30); majStats();
      plusTard(suivante, 900);
      return;
    }
    CJ.err++;
    if (CJ.err >= 3) {
      CJ.verrou = true; CJ.res[id] = 0; srsUpdate("carte:" + CJ.mode + ":" + id, "ko");
      VIS.effacer("hl"); VIS.etat(id, "rate"); VIS.etat(id, "clign"); VIS.montrer(id);
      const rep = CJ.mode === "cap" && CJ.sens === "pays2cap" ? i.cap + " (" + i.nom + ")" : i.nom;
      if (ret) ret.innerHTML = '<span class="faux-txt">✗ La bonne réponse était : ' + esc(rep) + '</span>';
      say("C'était " + (CJ.mode === "cap" && CJ.sens === "pays2cap" ? i.cap : i.nom));
      majStats();
      plusTard(suivante, 2600);
      return;
    }
    const reste = 3 - CJ.err;
    if (ret) ret.innerHTML = '<span class="faux-txt">✗ ' + (donne ? (carteSurClic() ? "Non, ça c'est : " : "Non : ") + esc(donne) + ". " : "") + 'Encore ' + reste + ' essai' + (reste > 1 ? "s" : "") + '.</span>';
    majStats(); vibrate([20, 40, 20]);
  }
  function suivante() {
    if (!CJ) return;
    VIS.effacer("clign");
    CJ.i++; question();
  }
  function finPartie() {
    CJ.fini = true; clearInterval(CJ.tick);
    const ids = CJ.q, r = CJ.res, n = ids.length;
    const p1 = ids.filter(x => r[x] === 1).length, p2 = ids.filter(x => r[x] > 0 && r[x] < 1).length, rates = ids.filter(x => !r[x]);
    let som = 0; ids.forEach(x => som += (r[x] || 0));
    const pct = n ? Math.round(100 * som / n) : 0, temps = Date.now() - CJ.t0;
    VIS.effacer("hl"); if (VIS.effacerMarques) VIS.effacerMarques(); VIS.reinit();
    ids.forEach(x => VIS.etat(x, r[x] === 1 ? "ok1" : r[x] > 0 ? "ok2" : "rate"));
    $("carteConsigne").textContent = "Partie terminée : " + pct + " %";
    const rec = noterPartie(CJ, pct, temps); bump("cartesParties"); markActive();
    $("carteStats").innerHTML = '<span>' + (p1 + p2) + ' / ' + n + '</span><span>' + pct + ' % de bonnes réponses</span><span>⏱ ' + fmtTemps(temps) + '</span>';
    $("carteInfo").innerHTML = '<div class="ci-fin"><div class="ci-legende"><span><i class="lg ok1"></i>Trouvé du premier coup : ' + p1 + '</span><span><i class="lg ok2"></i>Trouvé après erreurs : ' + p2 + '</span><span><i class="lg rate"></i>Raté : ' + rates.length + '</span></div>' +
      (rates.length ? '<p class="ci-note">À revoir : ' + rates.map(x => esc(CJ.info(x).nom)).join(", ") + '</p>' : '<p class="bon-txt">' + (p2 ? "Aucun territoire raté, bravo !" : "Aucune erreur, bravo !") + '</p>') +
      (rec.mieux ? '<p class="bon-txt">🏆 Nouveau record ! (avant : ' + rec.old.p + ' % en ' + fmtTemps(rec.old.t) + ')</p>' : rec.old ? '<p class="ci-note">' + recordTxt(meilleur(CJ.cid, CJ.mode)) + '</p>' : '<p class="ci-note">Premier score enregistré pour ce mode.</p>') +
      '<div class="ci-choix">' + (rates.length ? '<button class="btn" type="button" id="cRejErr">Rejouer les erreurs</button>' : "") + '<button class="btn alt" type="button" id="cRejouer">Rejouer</button><button class="btn alt" type="button" id="cModes">Changer de mode</button></div></div>';
    say(pct >= 80 ? "Bravo ! " + pct + " pour cent." : pct + " pour cent de bonnes réponses.");
    const g = CJ;
    if ($("cRejErr")) $("cRejErr").onclick = () => lancerPartie(g.cid, g.mode, melange(rates));
    $("cRejouer").onclick = () => lancerPartie(g.cid, g.mode);
    $("cModes").onclick = () => viewCarte(g.cid);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__CARTES = {
    liste: () => CARTES.map(c => c.id),
    jouables: id => { const c = CARTE(id); return c ? c.jouables() : null; },
    cadreDe: id => { const c = CARTE(id); return c && c.cadreDe ? c.cadreDe() : null; },
    pool: (id, mode) => { const c = CARTE(id); return c ? poolMode(c, mode) : null; },
    modes: id => { const c = CARTE(id); return c ? c.modes : null; },
    grp: id => { const c = CARTE(id); return c ? c.grp : null; },
    groupes: () => GRP_ORDRE.map(g => ({ g: g, nom: GRP_NOM[g], ids: CARTES.filter(c => c.grp === g).map(c => c.id) })),
    physKeys: () => Object.keys(CARTES_PHYS),
    menu: () => viewCartes(),
    ouvrir: id => viewCarte(id),
    jouer: (id, mode) => lancerPartie(id, mode),
    etat: () => CJ ? { mode: CJ.mode, i: CJ.i, n: CJ.q.length, cible: CJ.q[CJ.i], res: CJ.res, verrou: CJ.verrou, sub: CJ.sub, sens: CJ.sens, saisie: CJ.saisie } : null,
    poser: (x, y) => placerEpingle(x, y),
    prov: () => VIS && VIS.epingleProvisoire ? VIS.epingleProvisoire() : null,
    poserEpingleAt: (x, y) => VIS && VIS.poserEpingle ? VIS.poserEpingle(x, y) : null,
    valider: () => validerEpingle(),
    prefs: () => Object.assign({}, cartePrefs),
    setPref: (k, v) => { cartePrefs[k] = v; },
    centre: id => { const e = VIS && VIS.el[id]; return e && e.item ? e.item.c : null; },
    vis: () => VIS ? { w: VIS.w, h: VIS.h } : null,
    info: carteInfo
  };
  /*TEST-DEV-FIN*/
