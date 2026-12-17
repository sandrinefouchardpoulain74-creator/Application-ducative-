  // =====================================================================
  //  LOT 8 — CADRE D'ÉVÉNEMENTS SAISONNIERS
  //  Un petit moteur générique d'événements limités dans le temps (comme le
  //  calendrier de l'Avent, mais pour toutes les saisons). Chaque événement, le
  //  temps de sa fenêtre de dates, propose un BONUS QUOTIDIEN d'étoiles de fête
  //  et des PALIERS qui débloquent des cosmétiques thématiques (déjà existants) :
  //  c'est un événement, donc conforme à la règle « cosmétiques via événements ».
  //  100 % hors ligne. Pour ajouter un futur événement, il suffit d'une ligne.
  //  Donnée persistante : SAISONS = "jeux-saisons" { id:{ dernier, jours } }.
  //  AJOUTÉE à l'Export/Import et au « Réinitialiser ».
  // =====================================================================
  const SAISONS = "jeux-saisons";
  //  debut / fin = [mois(1-12), jour]. Une fenêtre qui enjambe le Nouvel An
  //  (debut > fin) est gérée. paliers = [[jours cumulés, clé cosmétique], …].
  const SAISON_DEF = [
    { id: "hiver", nom: "Fêtes d'hiver", e: "❄️", c: "#38bdf8", debut: [12, 15], fin: [1, 6], bonus: 8,
      paliers: [[2, "ban:neige"], [4, "cad:glace"], [6, "mc:nuit"], [9, "ms:bonnet"]] },
    { id: "valentin", nom: "Saint-Valentin", e: "💝", c: "#f472b6", debut: [2, 8], fin: [2, 16], bonus: 8,
      paliers: [[2, "mc:rose"], [4, "ban:bonbon"], [6, "ms:coeur"]] },
    { id: "printemps", nom: "Printemps & Pâques", e: "🌸", c: "#34d399", debut: [3, 20], fin: [4, 15], bonus: 8,
      paliers: [[2, "ban:foret"], [4, "mc:emeraude"], [6, "ms:couronnefleurs"]] },
    { id: "ete", nom: "Vacances d'été", e: "☀️", c: "#fbbf24", debut: [6, 21], fin: [7, 25], bonus: 8,
      paliers: [[2, "ban:ocean"], [4, "mc:citron"], [6, "ms:arcenciel"]] },
    { id: "rentree", nom: "La rentrée", e: "🎒", c: "#6366f1", debut: [8, 25], fin: [9, 12], bonus: 8,
      paliers: [[2, "ban:aurore"], [4, "th:indigo"], [6, "ms:diplome"]] },
    { id: "halloween", nom: "Halloween", e: "🎃", c: "#f97316", debut: [10, 24], fin: [11, 2], bonus: 8,
      paliers: [[2, "ban:nuit"], [4, "th:violet"], [6, "ms:sorciere"]] }
  ];
  function saisonMD(t) { const d = t ? new Date(t) : new Date(); return (d.getMonth() + 1) * 100 + d.getDate(); }
  function saisonYMD(t) { const d = t ? new Date(t) : new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function saisonDansFenetre(ev, md) {
    const deb = ev.debut[0] * 100 + ev.debut[1], fin = ev.fin[0] * 100 + ev.fin[1];
    return deb <= fin ? (md >= deb && md <= fin) : (md >= deb || md <= fin);   // gère le passage au Nouvel An
  }
  function saisonActive() { const md = saisonMD(); return SAISON_DEF.find(ev => saisonDansFenetre(ev, md)) || null; }
  function saisonData() { const d = lsGet(SAISONS, {}); return (d && typeof d === "object") ? d : {}; }
  function saisonSave(d) { lsSet(SAISONS, d || {}); }
  function saisonEtat(id) { const d = saisonData()[id] || {}; return { dernier: d.dernier || "", jours: +d.jours || 0 }; }
  function saisonReclamable(ev) { ev = ev || saisonActive(); return !!ev && saisonEtat(ev.id).dernier !== saisonYMD(); }
  function saisonJoursRestants(ev) {
    ev = ev || saisonActive(); if (!ev) return 0;
    const now = new Date(); let an = now.getFullYear(), fin = new Date(an, ev.fin[0] - 1, ev.fin[1], 23, 59, 59);
    if (fin < now) fin = new Date(an + 1, ev.fin[0] - 1, ev.fin[1], 23, 59, 59);
    return Math.max(0, Math.ceil((fin - now) / 864e5));
  }
  // Récupère le bonus quotidien de l'événement actif (une fois par jour). Débloque les
  // paliers thématiques atteints. Renvoie { etoiles, jours, debloques:[noms], carte } ou null.
  function saisonReclamer(id) {
    const ev = SAISON_DEF.find(e => e.id === id) || saisonActive();
    if (!ev || !saisonDansFenetre(ev, saisonMD())) return null;
    const st = saisonEtat(ev.id); if (st.dernier === saisonYMD()) return null;
    const jours = st.jours + 1;
    if (typeof etoilesAjout === "function") etoilesAjout(ev.bonus);
    const debloques = [];
    ev.paliers.forEach(pl => {
      if (jours >= pl[0] && typeof cosmoPossede === "function" && !cosmoPossede(pl[1])) {
        if (typeof cosmoDebloquer === "function" && cosmoDebloquer(pl[1])) debloques.push(pl[1]);
      }
    });
    // une carte un jour sur trois environ
    let carte = null;
    if (Math.random() < 0.34 && typeof carteTirer === "function") { const tir = carteTirer(); carte = tir.doublon ? null : (tir.pick || null); }
    const d = saisonData(); d[ev.id] = { dernier: saisonYMD(), jours: jours }; saisonSave(d);
    if (typeof celebrer === "function") try { celebrer(debloques.length ? "record" : "bien"); } catch (e) {}
    return { etoiles: ev.bonus, jours: jours, debloques: debloques, carte: carte };
  }
  // Nom lisible d'une clé cosmétique "cat:id" pour l'affichage des paliers.
  function saisonNomCosmo(key) {
    const parts = String(key).split(":"), cat = parts[0], id = parts[1];
    const trouve = (arr, i) => { const x = (arr || []).find(e => e[0] === id); return x ? x[i] : id; };
    if (cat === "ms" && typeof MASC_SKINS !== "undefined") return "Mascotte « " + trouve(MASC_SKINS, 1) + " »";
    if (cat === "mc" && typeof MASC_COLORS !== "undefined") return "Couleur « " + trouve(MASC_COLORS, 1) + " »";
    if (cat === "th" && typeof RC_THEMES !== "undefined") return "Thème « " + trouve(RC_THEMES, 1) + " »";
    if (cat === "ban" && typeof BANNIERES !== "undefined") return "Bannière « " + trouve(BANNIERES, 1) + " »";
    if (cat === "cad" && typeof CADRES !== "undefined") return "Cadre « " + trouve(CADRES, 1) + " »";
    if (cat === "amb" && typeof AMBIANCES !== "undefined") return "Ambiance « " + trouve(AMBIANCES, 1) + " »";
    if (cat === "av") return "Avatar " + id;
    return key;
  }

  function saisonHomeHTML() {
    if (!maClasse()) return "";
    const ev = saisonActive(); if (!ev) return "";
    const dispo = saisonReclamable(ev), jr = saisonJoursRestants(ev);
    return '<button class="resume saison-home" id="saisonBtn" type="button" style="--sai:' + ev.c + '"><span class="rs-ico" aria-hidden="true">' + ev.e + '</span>' +
      '<span class="rs-txt"><small>Événement · ' + esc(ev.nom) + '</small>' +
      '<b>' + (dispo ? "Bonus du jour à récupérer ✨" : "Reviens demain pour le bonus") + '</b>' +
      '<small>' + (jr <= 1 ? "dernier jour !" : "encore " + jr + " jours") + '</small></span>' +
      '<span class="chev" aria-hidden="true">›</span></button>';
  }

  function viewSaison() {
    const ev = saisonActive();
    nav = { view: "saison" }; show("cp"); enter("saison", viewSaison);
    if (!ev) { cpTitle.textContent = "Événement saisonnier"; cpSub.textContent = ""; cpBody.innerHTML = '<p class="muted">Aucun événement en ce moment. Reviens aux grandes occasions (Halloween, fêtes d\'hiver, printemps, été, rentrée, Saint-Valentin) !</p>'; return; }
    const st = saisonEtat(ev.id), dispo = saisonReclamable(ev), jr = saisonJoursRestants(ev);
    cpTitle.textContent = ev.nom; cpSub.textContent = "Événement de saison · bonus quotidien";
    const paliers = ev.paliers.map(pl => {
      // Un palier n'est « obtenu » que si le jour requis est ATTEINT *et* le cosmétique possédé.
      // Sinon un cosmétique obtenu autrement (boutique, coffre, édition précédente) marquait à tort
      // le palier « Jour 9 » comme obtenu alors qu'on n'y est pas encore arrivé cette fois-ci.
      const atteint = st.jours >= pl[0];
      const fait = atteint && typeof cosmoPossede === "function" && cosmoPossede(pl[1]);
      return '<div class="sai-palier' + (fait ? " ok" : atteint ? " pret" : "") + '"><span class="sai-jour">Jour ' + pl[0] + '</span>' +
        '<span class="sai-reco">' + esc(saisonNomCosmo(pl[1])) + '</span>' +
        '<span class="sai-etat">' + (fait ? "✓ obtenu" : atteint ? "à récupérer" : "🔒") + '</span></div>';
    }).join("");
    cpBody.innerHTML =
      '<section class="home-sec first"><div class="qcard sai-hero" style="--sai:' + ev.c + '">' +
      '<div class="sai-em" aria-hidden="true">' + ev.e + '</div><b class="sai-nom">' + esc(ev.nom) + '</b>' +
      '<div class="sai-meta">Jour ' + st.jours + ' · ' + (jr <= 1 ? "dernier jour" : "encore " + jr + " jours") + '</div>' +
      '<button class="btn sai-go" id="saiGo" type="button"' + (dispo ? "" : " disabled aria-disabled=\"true\"") + '>' + (dispo ? "Récupérer le bonus du jour ✨ +" + ev.bonus : "Bonus déjà pris — à demain") + '</button></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">Paliers de l\'événement</h2>' +
      '<p class="muted" style="margin:-4px 0 10px">Reviens chaque jour de l\'événement : tu gagnes des étoiles et tu débloques ces cosmétiques thématiques, à équiper dans « Ma collection ».</p>' +
      '<div class="qcard"><div class="sai-paliers">' + paliers + '</div></div></section>' +
      '<div class="av-pop" id="saiPop" hidden><div class="av-pop-card"><span class="av-pop-em" id="saiPopEm" aria-hidden="true">' + ev.e + '</span><h3 id="saiPopT">Bonus récupéré !</h3><p id="saiPopD"></p><button class="btn" id="saiPopOk" type="button">Super !</button></div></div>';
    if ($("saiGo")) $("saiGo").onclick = () => {
      const rec = saisonReclamer(ev.id); if (!rec) { viewSaison(); return; }
      let txt = "✨ +" + rec.etoiles + " étoiles de fête";
      if (rec.debloques.length) txt += " · débloqué : " + rec.debloques.map(saisonNomCosmo).join(", ");
      if (rec.carte) txt += " · carte « " + rec.carte.c.nom + " »";
      const pop = $("saiPop"); if ($("saiPopD")) $("saiPopD").textContent = txt; if (pop) pop.hidden = false;
      if ($("saiPopOk")) $("saiPopOk").onclick = () => { if (pop) pop.hidden = true; viewSaison(); };
    };
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__SAISON = { def: SAISON_DEF, active: saisonActive, reclamable: saisonReclamable, reclamer: saisonReclamer, etat: saisonEtat, voir: viewSaison, dansFenetre: saisonDansFenetre, md: saisonMD };
  /*TEST-DEV-FIN*/
