  // =====================================================================
  //  LOT 4 — DÉFI DU JOUR  (préfixe dj* / DEFIJOUR pour éviter toute
  //  collision avec le « défi entre amis » d'amis.js : defiLancer, etc.)
  //  Un petit challenge quotidien (10 questions tirées dans les matières de la
  //  classe, contre la montre) avec une récompense : une carte à collectionner.
  //  Un seul par jour, visible sur l'accueil. Réutilise le moteur du Quiz rapide.
  //  Donnée persistante : DEFIJOUR = "jeux-defi" { date, fait, score, total, carte }.
  //  AJOUTÉE à l'Export/Import et au « Réinitialiser » (progression de jeu).
  // =====================================================================
  const DEFIJOUR = "jeux-defi";
  function djDate() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function djHier() { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function djEtat() { const e = lsGet(DEFIJOUR, {}) || {}; return e.date === djDate() ? e : { date: djDate(), fait: false }; }
  function djFait() { return djEtat().fait === true; }
  // Série en cours : nombre de jours d'affilée. Valide seulement si le dernier défi réussi
  // date d'aujourd'hui (déjà fait) ou d'hier (on peut la prolonger) ; sinon la série est retombée à 0.
  function djSerieVivante() { const e = lsGet(DEFIJOUR, {}) || {}, s = +e.serie || 0; if (!s) return 0; return (e.dernier === djDate() || e.dernier === djHier()) ? s : 0; }
  const DJ_LABELS = [
    "10 questions dans tes matières, contre la montre ⏱️",
    "Quiz surprise : 10 questions de ta classe 🎲",
    "10 questions au hasard : vise le sans-faute ! 🎯",
    "Défi chrono : 10 questions en 2 minutes ⚡"
  ];
  function djLabel() { const j = djDate(); let h = 0; for (let i = 0; i < j.length; i++) h = (h * 31 + j.charCodeAt(i)) >>> 0; return DJ_LABELS[h % DJ_LABELS.length]; }

  function djSerieChip() { const s = djSerieVivante(); return s > 1 ? '<span class="dj-serie" title="Jours de suite">🔥 ' + s + '</span>' : ''; }
  function djHomeHTML() {
    if (!maClasse()) return "";
    if (djFait()) return '<div class="resume defi-ok"><span class="rs-ico" aria-hidden="true">✅</span><span class="rs-txt"><small>Défi du jour ' + djSerieChip() + '</small><b>Défi réussi, bravo !</b><small>Reviens demain pour garder ta série.</small></span></div>';
    return '<button class="resume defi" id="djBtn" type="button"><span class="rs-ico" aria-hidden="true">🎯</span><span class="rs-txt"><small>Défi du jour ' + djSerieChip() + '</small><b>' + djLabel() + '</b><small>Récompense : ✨ des étoiles de fête + une carte 🃏</small></span><span class="chev" aria-hidden="true">›</span></button>';
  }
  function djLancer() {
    const cl = maClasse(); if (!cl) { goHome(); return; }
    if (djFait()) { goHome(); return; }
    st = null; T = null; nav = { view: "quiz" }; show("cp"); enter("quiz", djLancer);
    cpTitle.textContent = "Défi du jour"; cpSub.textContent = "Prépare-toi…";
    cpBody.innerHTML = '<section class="home-sec first"><div class="qcard"><p class="muted" id="djMsg">Préparation du défi…</p></div></section>';
    window.scrollTo(0, 0);
    chargerTout().then(() => {
      if (nav.view !== "quiz") return;
      const pool = (typeof qrPool === "function") ? qrPool(cl) : [];
      if (!pool.length) { const m = $("djMsg"); if (m) m.textContent = "Aucune question disponible pour l'instant."; return; }
      qrStart(Math.min(10, pool.length), 120, pool); if (typeof qrS !== "undefined" && qrS) qrS.defi = true;
    }, () => { const m = $("djMsg"); if (m) m.textContent = "Impossible de charger le défi."; });
  }
  // Appelé par qrFinish quand la partie était un défi : enregistre + récompense (une seule fois/jour).
  // Récompense = étoiles de fête (base + sans-faute + bonus de série) et une carte à collectionner.
  function djTerminer(score, total) {
    if (djFait()) return null;
    const prev = lsGet(DEFIJOUR, {}) || {};
    // série : +1 si le dernier défi réussi était hier, sinon on repart à 1
    const serie = (prev.dernier === djHier() ? (+prev.serie || 0) : 0) + 1;
    const parfait = total > 0 && score >= total;
    const bonusSerie = Math.min(serie - 1, 6) * 2;             // jusqu'à +12 à partir de 7 jours d'affilée
    const etoiles = 10 + (parfait ? 5 : 0) + bonusSerie;       // base 10, +5 sans-faute, + série
    const carte = (typeof carteGagner === "function") ? carteGagner() : null;
    if (typeof etoilesAjout === "function") etoilesAjout(etoiles);
    // tous les 7 jours de série : un coffre bronze en récompense
    const coffre = (serie % 7 === 0 && typeof coffreGagner === "function");
    if (coffre) coffreGagner("bronze", 1);
    lsSet(DEFIJOUR, { date: djDate(), fait: true, score: score, total: total, carte: carte ? carte.c.id : null, serie: serie, dernier: djDate() });
    if (typeof celebrer === "function") celebrer("record");
    return { carte: carte, etoiles: etoiles, serie: serie, parfait: parfait, coffre: coffre ? "bronze" : null };
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__DEFI = { fait: djFait, label: djLabel, lancer: djLancer, terminer: djTerminer, etat: djEtat, serie: djSerieVivante };
  /*TEST-DEV-FIN*/
