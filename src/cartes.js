  // ===== Jeu « Cartes » : cartes géographiques interactives (SVG intégrés, hors ligne) =====
  // Données : Natural Earth (domaine public), simplifiées par tools/build_maps.py.
  // Chaque carte est un fichier maps/<id>.js chargé seulement à l'ouverture (CARTE_CHARGEE).
  // Clé localStorage : jeux-cartes-scores (meilleurs scores par carte et mode, territoires déjà trouvés).
  // Les territoires ratés reviennent plus souvent grâce à la répétition espacée commune (clés « carte:mode:id »).

  // ----- Catalogue des cartes -----
  const infoDep = id => { const d = CARTES_DEPS[id] || {}; return { nom: d.nom || id, num: id, cap: d.cap || "", capLabel: "Préfecture", drapeau: "", note: "Département n° " + id, pays: false }; };
  const infoReg = id => { const r = CARTES_REGIONS[id] || {}; return { nom: r.nom || id, cap: r.cap || "", capLabel: "Chef-lieu", drapeau: "", note: "", pays: false }; };
  const infoListe = T => id => { const x = T[id] || {}; return { nom: x.nom || id, cap: "", drapeau: "", note: x.note || "", pays: false }; };
  const paysDe = co => Object.keys(CARTES_PAYS).filter(id => CARTES_PAYS[id].co.includes(co));
  const MODES_PAYS = ["trouve", "quel", "cap", "drap", "libre"];   // pas de « num » : réservé aux départements
  const CARTES = [
    { id: "monde", titre: "Monde", sous: "Tous les pays", ico: "🌍", classes: "Collège (5e – 3e) et lycée", fichier: "monde", depart: [1080, 330],
      jouables: () => Object.keys(CARTES_PAYS), mot: "pays", modes: MODES_PAYS },
    { id: "fr-regions", titre: "France : régions", sous: "Les 18 régions et leurs chefs-lieux", ico: "🇫🇷", classes: "CM1 – 6e", fichier: "france-regions",
      jouables: () => Object.keys(CARTES_REGIONS), info: infoReg, mot: "région", motF: true, capNom: "Chefs-lieux", modes: ["trouve", "quel", "cap", "libre"] },
    { id: "fr-departements", titre: "France : départements", sous: "Nom et numéro des 101 départements", ico: "🔢", classes: "CM2 – 3e", fichier: "france-departements",
      jouables: () => Object.keys(CARTES_DEPS), info: infoDep, mot: "département", modes: ["trouve", "num", "quel", "libre"] },
    { id: "fr-prefectures", titre: "France : préfectures", sous: "La préfecture de chaque département", ico: "🏛️", classes: "CM2 – 3e", fichier: "france-departements",
      jouables: () => Object.keys(CARTES_DEPS), info: infoDep, mot: "département", capNom: "Préfectures", modes: ["cap", "libre"] },
    { id: "fr-fleuves", titre: "France : fleuves", sous: "Seine, Loire, Garonne, Rhône, Rhin", ico: "🌊", classes: "CM1 – 6e", fichier: "france-fleuves",
      jouables: () => Object.keys(CARTES_FLEUVES), info: infoListe(CARTES_FLEUVES), mot: "fleuve", modes: ["trouve", "quel", "libre"] },
    { id: "fr-massifs", titre: "France : massifs montagneux", sous: "Alpes, Pyrénées, Massif central, Jura, Vosges, Ardennes", ico: "⛰️", classes: "CM1 – 6e", fichier: "france-massifs",
      jouables: () => Object.keys(CARTES_MASSIFS), info: infoListe(CARTES_MASSIFS), mot: "massif", modes: ["trouve", "quel", "libre"] },
    { id: "europe", titre: "Europe", sous: "Les pays d'Europe et leurs capitales", ico: "🇪🇺", classes: "CM2 – 3e", fichier: "monde",
      jouables: () => paysDe("EU"), cadreDe: () => paysDe("EU").filter(x => x !== "RUS"), mot: "pays", modes: MODES_PAYS },
    { id: "ue", titre: "Union européenne", sous: "Les 27 États membres", ico: "⭐", classes: "CM2 – 3e", fichier: "monde",
      jouables: () => CARTES_UE.slice(), mot: "pays", modes: MODES_PAYS },
    { id: "afrique", titre: "Afrique", sous: "Les 54 pays d'Afrique", ico: "🌍", classes: "6e – 3e", fichier: "monde",
      jouables: () => paysDe("AF"), mot: "pays", modes: MODES_PAYS },
    { id: "asie", titre: "Asie", sous: "Les pays d'Asie et leurs capitales", ico: "🌏", classes: "6e – 3e", fichier: "monde",
      jouables: () => paysDe("AS"), cadreDe: () => paysDe("AS").filter(x => x !== "RUS"), mot: "pays", modes: MODES_PAYS },
    { id: "ameriques", titre: "Amériques", sous: "Amérique du Nord, centrale et du Sud", ico: "🌎", classes: "6e – 3e", fichier: "monde",
      jouables: () => paysDe("AM"), mot: "pays", modes: MODES_PAYS },
    { id: "oceanie", titre: "Océanie", sous: "Australie, Nouvelle-Zélande et îles du Pacifique", ico: "🏝️", classes: "6e – 3e", fichier: "oceanie",
      jouables: () => paysDe("OC"), cadreDe: () => paysDe("OC"), mot: "pays", modes: MODES_PAYS },
    { id: "continents", titre: "Continents et océans", sous: "Les 6 continents et les 5 océans", ico: "🧒", classes: "CP – CE2", fichier: "continents",
      jouables: () => Object.keys(CARTES_CONTINENTS), info: infoListe(CARTES_CONTINENTS), mot: "continent ou océan", modes: ["trouve", "quel", "libre"] }
  ];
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
    svg.innerHTML = '<rect class="mer" x="-5000" y="-5000" width="' + (data.w + 10000) + '" height="' + (data.h + 10000) + '"/><g class="vp"><g class="deco">' + (data.deco || "") + '</g><g class="terres"></g><g class="cercles"></g><g class="points"></g><g class="curseur"></g></g>';
    const vp = svg.querySelector(".vp"), gT = svg.querySelector(".terres"), gC = svg.querySelector(".cercles"), gK = svg.querySelector(".curseur"), gP = svg.querySelector(".points");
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
      if (opt.cadre) return cadrer(opt.cadre, 0.02);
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
      if (pts.size === 1) { glisse = false; depart = { x: e.clientX, y: e.clientY, tx: v.tx, ty: v.ty, cible: e.target }; }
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
        if (!glisse && depart && e.type === "pointerup") {
          const t = (depart.cible && depart.cible.closest) ? depart.cible.closest("[data-id]") : null;
          if (t && opt.onChoix) opt.onChoix(t.dataset.id);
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
    return {
      svg: svg, el: EL,
      zoom: f => zoomAutour(f, (data.w / 2 - v.tx) / v.s, (data.h / 2 - v.ty) / v.s),
      reinit: reinit, cadrer: cadrer,
      montrer: id => { const it = EL[id] && EL[id].item; if (it) cadrer(it.b[2] - it.b[0] < 4 ? [it.c[0] - 40, it.c[1] - 40, it.c[0] + 40, it.c[1] + 40] : it.b, 0.6); },
      etat: etat,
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
    cpTitle.textContent = "Cartes"; cpSub.textContent = "Trouve les pays, les capitales et les drapeaux sur la carte";
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Choisis une carte</h2><div class="cartes-grid">' +
      CARTES.map(c => '<button class="carte-card" type="button" data-carte="' + c.id + '"><span class="cc-ico" aria-hidden="true">' + c.ico + '</span><span class="cc-txt"><b>' + c.titre + '</b><small>' + c.sous + '</small><span class="cc-cl">Conseillé : ' + c.classes + '</span></span></button>').join("") +
      '</div></section><p class="refs">Cartes réalisées à partir des données Natural Earth (domaine public), simplifiées pour l\'appli.</p>';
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
    { id: "quel", ico: "❓", nom: "Quel est ce pays ?", desc: "Un territoire est surligné : choisis ou écris son nom." },
    { id: "cap", ico: "🏙️", nom: "Capitales", desc: "Une capitale : trouve le pays, ou l'inverse." },
    { id: "drap", ico: "🚩", nom: "Drapeaux", desc: "Un drapeau s'affiche : touche le bon pays." },
    { id: "num", ico: "🔢", nom: "Numéros", desc: "Un numéro s'affiche : touche le bon département." },
    { id: "libre", ico: "🧭", nom: "Entraînement libre", desc: "Touche un territoire : nom, capitale, drapeau et voix." }
  ];
  const cartePrefs = { n: 10, quel: "qcm", cap: "cap2pays" };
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
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Choisis un mode</h2><div class="cartes-grid">' +
      modes.map(m => { const L = modeLib(c, m), R = m.id === "libre" ? null : meilleur(c.id, m.id); return '<button class="carte-card" type="button" data-mode="' + m.id + '"><span class="cc-ico" aria-hidden="true">' + m.ico + '</span><span class="cc-txt"><b>' + L.nom + '</b><small>' + L.desc + '</small>' + (R ? '<span class="cc-cl">🏆 ' + recordTxt(R) + '</span>' : "") + '</span></button>'; }).join("") + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Réglages de la partie</h2><div class="qcard set-card">' +
      '<div class="set-row col"><span>Nombre de questions</span><div class="chips" role="group" aria-label="Nombre de questions">' + chip("n", 10, "10") + chip("n", 20, "20") + chip("n", 0, "Tous") + '</div></div>' +
      (modes.some(m => m.id === "quel" || m.id === "cap") ? '<div class="set-row col"><span>Réponses à donner</span><div class="chips" role="group" aria-label="Difficulté">' + chip("quel", "qcm", "4 réponses") + chip("quel", "saisie", "Difficile : j'écris") + '</div></div>' : "") +
      (modes.some(m => m.id === "cap") ? (() => { const cn = c.capNom === "Préfectures" ? ["Préfecture", "Département"] : c.capNom === "Chefs-lieux" ? ["Chef-lieu", "Région"] : ["Capitale", "Pays"]; return '<div class="set-row col"><span>' + (c.capNom || "Capitales") + '</span><div class="chips" role="group" aria-label="Sens">' + chip("cap", "cap2pays", cn[0] + " → " + cn[1].toLowerCase()) + chip("cap", "pays2cap", cn[1] + " → " + cn[0].toLowerCase()) + '</div></div>'; })() : "") +
      '</div></section>';
    cpBody.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => {
      const k = b.dataset.pk, v = b.dataset.pv; cartePrefs[k] = k === "n" ? +v : v;
      cpBody.querySelectorAll('[data-pk="' + k + '"]').forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    });
    cpBody.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => b.dataset.mode === "libre" ? viewLibre(cid) : lancerPartie(cid, b.dataset.mode));
  }

  // Meilleur record d'un mode, toutes variantes confondues
  function meilleur(cid, mode) {
    const B = carteScores().b, k0 = scoreCle(cid, mode);
    return Object.keys(B).filter(k => k === k0 || k.indexOf(k0 + "|") === 0).map(k => B[k]).sort((a, b) => b.p - a.p || a.t - b.t)[0] || null;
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
    const sub = mode === "cap" ? cartePrefs.cap : mode === "quel" ? cartePrefs.quel : "";
    let pool = liste;
    if (!pool) {     // tirage pondéré : les territoires ratés auparavant reviennent plus souvent
      const tous = poolMode(c, mode, sub), n = cartePrefs.n ? Math.min(cartePrefs.n, tous.length) : tous.length;
      pool = melange(srsPick(tous, id => "carte:" + mode + ":" + id, n));
    }
    CJ = { cid: cid, c: c, info: info, mode: mode, sub: sub, saisie: cartePrefs.quel === "saisie", q: pool, i: 0, err: 0, res: {}, t0: 0, fini: false, tick: 0, verrou: false };
    stopSay(); show("cp"); enter("cartes:" + cid + ":jeu", () => lancerPartie(cid, mode, pool));
    const m = CARTES_MODES.find(x => x.id === mode);
    gabarit(c, modeLib(c, m).nom);
    const g = CJ;
    ouvrirVisionneuse(c, { onChoix: id => clicCarte(id), clavierJouables: true }).then(v => {
      if (!v || CJ !== g) return;
      CJ.t0 = Date.now(); CJ.tick = setInterval(majStats, 1000); question();
    });
  }
  const carteSurClic = () => CJ && (CJ.mode === "trouve" || CJ.mode === "drap" || CJ.mode === "num" || (CJ.mode === "cap" && CJ.sub === "cap2pays"));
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
    const id = CJ.q[CJ.i], i = CJ.info(id), box = $("carteInfo"), cons = $("carteConsigne");
    majStats();
    if (CJ.mode === "trouve") { cons.textContent = "Trouve : " + i.nom; box.innerHTML = '<p class="ci-vide">Touche ' + esc(i.nom) + ' sur la carte.</p>'; say(i.nom); }
    else if (CJ.mode === "num") { cons.textContent = "Trouve le n° " + id; box.innerHTML = '<p class="ci-vide">Touche le département qui porte le numéro ' + esc(id) + '.</p>'; say("Numéro " + id.replace(/^0/, "")); }
    else if (CJ.mode === "drap") { cons.innerHTML = 'Trouve ce pays : <span class="cons-drap" role="img" aria-label="drapeau à identifier">' + i.drapeau + '</span>'; box.innerHTML = '<p class="ci-vide">Touche le pays de ce drapeau sur la carte.</p>'; }
    else if (CJ.mode === "cap" && CJ.sub === "cap2pays") { const cl = i.capLabel || "Capitale"; cons.textContent = cl + " : " + i.cap; box.innerHTML = '<p class="ci-vide">Touche ' + (CJ.c.motF ? "la " : "le ") + (CJ.c.mot || "pays") + ' qui a pour ' + cl.toLowerCase() + ' ' + esc(i.cap) + '.</p>'; say(cl + " : " + i.cap); }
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
  function repondre(ok, donne) {
    if (!CJ || CJ.verrou) return;
    const id = CJ.q[CJ.i], i = CJ.info(id), ret = $("ciRetour") || $("carteInfo");
    if (ok) {
      CJ.verrou = true; CJ.res[id] = ptsCarte(CJ.err); srsUpdate("carte:" + CJ.mode + ":" + id, CJ.err ? "presque" : "ok");
      VIS.effacer("hl"); VIS.etat(id, CJ.err ? "ok2" : "ok1");
      const txt = CJ.mode === "cap" && CJ.sub === "pays2cap" ? i.cap + " (" + i.nom + ")" : i.nom;
      if (ret) ret.innerHTML = '<span class="bon-txt">✓ Bravo : ' + esc(txt) + '</span>';
      vibrate(30); majStats();
      plusTard(suivante, 900);
      return;
    }
    CJ.err++;
    if (CJ.err >= 3) {
      CJ.verrou = true; CJ.res[id] = 0; srsUpdate("carte:" + CJ.mode + ":" + id, "ko");
      VIS.effacer("hl"); VIS.etat(id, "rate"); VIS.etat(id, "clign"); VIS.montrer(id);
      const rep = CJ.mode === "cap" && CJ.sub === "pays2cap" ? i.cap + " (" + i.nom + ")" : i.nom;
      if (ret) ret.innerHTML = '<span class="faux-txt">✗ La bonne réponse était : ' + esc(rep) + '</span>';
      say("C'était " + (CJ.mode === "cap" && CJ.sub === "pays2cap" ? i.cap : i.nom));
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
    VIS.effacer("hl"); VIS.reinit();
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
