  // ===== Jeu « Cartes » : cartes géographiques interactives (SVG intégrés, hors ligne) =====
  // Données : Natural Earth (domaine public), simplifiées par tools/build_maps.py.
  // Chaque carte est un fichier maps/<id>.js chargé seulement à l'ouverture (CARTE_CHARGEE).
  // Clés localStorage : jeux-cartes-scores (meilleurs scores, étape suivante).

  // ----- Catalogue des cartes -----
  const CARTES = [
    { id: "monde", titre: "Monde", sous: "Tous les pays", ico: "🌍", classes: "Collège (5e – 3e) et lycée", fichier: "monde", depart: [1080, 330],
      jouables: () => Object.keys(CARTES_PAYS) }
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
  function creerVisionneuse(box, data, opt) {
    opt = opt || {};
    const jouable = new Set(opt.jouables || []);
    const svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + data.w + " " + data.h);
    svg.setAttribute("class", "carte-svg"); svg.setAttribute("role", "application");
    svg.setAttribute("aria-label", opt.label || "Carte"); svg.setAttribute("tabindex", "0");
    svg.innerHTML = '<rect class="mer" x="-5000" y="-5000" width="' + (data.w + 10000) + '" height="' + (data.h + 10000) + '"/><g class="vp"><g class="terres"></g><g class="cercles"></g><g class="points"></g><g class="curseur"></g></g>';
    const vp = svg.querySelector(".vp"), gT = svg.querySelector(".terres"), gC = svg.querySelector(".cercles"), gK = svg.querySelector(".curseur"), gP = svg.querySelector(".points");
    const EL = {};   // id -> { path, circ, item }
    let html = "", chtml = "", phtml = "";
    data.items.forEach(it => {
      const cls = jouable.has(it.id) ? "t j" : "t n";
      if (it.d) html += '<path class="' + cls + '" data-id="' + it.id + '" d="' + it.d + '"/>';
      chtml += '<circle class="hit ' + (jouable.has(it.id) ? "j" : "n") + '" data-id="' + it.id + '" cx="' + it.c[0] + '" cy="' + it.c[1] + '" r="0"/>';
      // petit point visible : repère des petits territoires jouables (îles, micro-États)
      if (jouable.has(it.id)) phtml += '<circle class="pt" data-id="' + it.id + '" cx="' + it.c[0] + '" cy="' + it.c[1] + '" r="0"/>';
    });
    gT.innerHTML = html; gC.innerHTML = chtml; gP.innerHTML = phtml;
    gT.querySelectorAll("path").forEach(p => { (EL[p.dataset.id] = EL[p.dataset.id] || {}).path = p; });
    gC.querySelectorAll("circle").forEach(c => { (EL[c.dataset.id] = EL[c.dataset.id] || {}).circ = c; });
    gP.querySelectorAll("circle").forEach(c => { EL[c.dataset.id].pt = c; });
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
      for (const id in EL) {
        const e = EL[id], b = e.item.b, big = Math.max(b[2] - b[0], b[3] - b[1]) * k;
        if (e.circ) e.circ.setAttribute("r", big < SMALL_PX ? rHit : 0);
        if (e.pt) e.pt.setAttribute("r", big < SMALL_PX ? 3.2 / k : 0);
      }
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
      v.s = 1; v.tx = 0; v.ty = 0;
      // écran en hauteur (téléphone) : on part d'une vue rapprochée plutôt que d'un monde minuscule
      const r = svg.getBoundingClientRect();
      if (r.width && r.height / r.width > data.h / data.w * 1.6) {
        const s = Math.min(2.6, (r.height / r.width) / (data.h / data.w) * 0.62), c = opt.depart || [data.w / 2, data.h / 2];
        v.s = s; v.tx = data.w / 2 - c[0] * s; v.ty = data.h / 2 - c[1] * s;
      }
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

  // ----- Écran « Cartes » : choix de la carte -----
  let VIS = null;
  function viewCartes() {
    stopSay(); if (VIS) { VIS.detruire(); VIS = null; }
    st = null; T = null; nav = { view: "cartes" }; show("cp"); enter("cartes", viewCartes);
    cpTitle.textContent = "Cartes"; cpSub.textContent = "Trouve les pays, les capitales et les drapeaux sur la carte";
    cpBody.innerHTML = '<section class="home-sec first"><h2 class="eyebrow">Choisis une carte</h2><div class="cartes-grid">' +
      CARTES.map(c => '<button class="carte-card" type="button" data-carte="' + c.id + '"><span class="cc-ico" aria-hidden="true">' + c.ico + '</span><span class="cc-txt"><b>' + c.titre + '</b><small>' + c.sous + '</small><span class="cc-cl">Conseillé : ' + c.classes + '</span></span></button>').join("") +
      '</div></section><p class="refs">Cartes réalisées à partir des données Natural Earth (domaine public), simplifiées pour l\'appli.</p>';
    cpBody.querySelectorAll("[data-carte]").forEach(b => b.onclick = () => viewCarte(b.dataset.carte));
  }

  // ----- Écran d'une carte -----
  function viewCarte(cid) {
    const c = CARTE(cid); if (!c) return viewCartes();
    stopSay(); if (VIS) { VIS.detruire(); VIS = null; }
    st = null; T = null; nav = { view: "carte" }; show("cp"); enter("cartes:" + cid, () => viewCarte(cid));
    setLast({ kind: "carte", carte: cid, label: "Cartes : " + c.titre, sub: "Jeu" });
    cpTitle.textContent = c.ico + " " + c.titre; cpSub.textContent = "Explorer : touche un territoire";
    cpBody.innerHTML = '<div class="carte-jeu">' +
      '<div class="carte-barre"><span class="carte-consigne" id="carteConsigne" aria-live="polite">Chargement de la carte…</span>' +
      '<span class="carte-zoom"><button type="button" class="zbtn" id="cz-plus" aria-label="Zoomer">+</button><button type="button" class="zbtn" id="cz-moins" aria-label="Dézoomer">−</button><button type="button" class="zbtn" id="cz-zero" aria-label="Vue d\'ensemble">⤢</button></span></div>' +
      '<div class="carte-box" id="carteBox"></div>' +
      '<div class="carte-info" id="carteInfo" aria-live="polite"><p class="ci-vide">Touche un territoire pour voir son nom, sa capitale et son drapeau. Pincer ou utiliser la molette pour zoomer, glisser pour se déplacer. Au clavier : flèches pour se déplacer de pays en pays, Entrée pour choisir, + et − pour zoomer.</p></div></div>';
    chargerCarte(c.fichier).then(data => {
      if (!$("carteBox")) return;
      VIS = creerVisionneuse($("carteBox"), data, {
        jouables: c.jouables(), cadre: c.cadre, depart: c.depart, label: "Carte : " + c.titre,
        onChoix: id => explorer(id), onCurseur: id => { $("carteConsigne").textContent = carteInfo(id).nom; }
      });
      $("carteConsigne").textContent = "Touche un territoire";
      $("cz-plus").onclick = () => VIS.zoom(1.6); $("cz-moins").onclick = () => VIS.zoom(1 / 1.6); $("cz-zero").onclick = () => VIS.reinit();
    }).catch(() => {
      $("carteConsigne").textContent = "Impossible de charger la carte.";
      $("carteBox").innerHTML = '<p class="ci-vide">Le fichier de la carte est introuvable. Vérifie que l\'appli est complète (dossier « maps »).</p>';
    });
    function explorer(id) {
      const i = carteInfo(id);
      VIS.effacer("sel"); VIS.etat(id, "sel");
      $("carteInfo").innerHTML = '<div class="ci-fiche">' + (i.drapeau ? '<span class="ci-drap" aria-hidden="true">' + i.drapeau + '</span>' : "") +
        '<div><b class="ci-nom">' + esc(i.nom) + '</b>' + (i.cap ? '<span class="ci-l">Capitale : ' + esc(i.cap) + '</span>' : "") +
        (i.de ? '<span class="ci-l">Territoire : ' + esc(i.de) + '</span>' : "") + (i.note ? '<span class="ci-note">' + esc(i.note) + '</span>' : "") + '</div></div>';
      say(i.nom + (i.cap ? ". Capitale : " + i.cap : ""));
    }
  }
