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
  function djEtat() { const e = lsGet(DEFIJOUR, {}) || {}; return e.date === djDate() ? e : { date: djDate(), fait: false }; }
  function djFait() { return djEtat().fait === true; }
  const DJ_LABELS = [
    "10 questions dans tes matières, contre la montre ⏱️",
    "Quiz surprise : 10 questions de ta classe 🎲",
    "10 questions au hasard : vise le sans-faute ! 🎯",
    "Défi chrono : 10 questions en 2 minutes ⚡"
  ];
  function djLabel() { const j = djDate(); let h = 0; for (let i = 0; i < j.length; i++) h = (h * 31 + j.charCodeAt(i)) >>> 0; return DJ_LABELS[h % DJ_LABELS.length]; }

  function djHomeHTML() {
    if (!maClasse()) return "";
    if (djFait()) return '<div class="resume defi-ok"><span class="rs-ico" aria-hidden="true">✅</span><span class="rs-txt"><small>Défi du jour</small><b>Défi réussi, bravo !</b><small>Reviens demain pour un nouveau défi.</small></span></div>';
    return '<button class="resume defi" id="djBtn" type="button"><span class="rs-ico" aria-hidden="true">🎯</span><span class="rs-txt"><small>Défi du jour</small><b>' + djLabel() + '</b><small>Récompense : une carte à collectionner 🃏</small></span><span class="chev" aria-hidden="true">›</span></button>';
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
  function djTerminer(score, total) {
    if (djFait()) return null;
    const carte = (typeof carteGagner === "function") ? carteGagner() : null;
    lsSet(DEFIJOUR, { date: djDate(), fait: true, score: score, total: total, carte: carte ? carte.c.id : null });
    if (typeof celebrer === "function") celebrer("record");
    return carte;
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__DEFI = { fait: djFait, label: djLabel, lancer: djLancer, terminer: djTerminer, etat: djEtat };
  /*TEST-DEV-FIN*/
