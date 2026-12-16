  // =====================================================================
  //  ÉVÉNEMENTS — LOT 2 : CALENDRIER DE L'AVENT (saisonnier, décembre)
  //  Du 1er au 25 décembre : une case par jour, ouverte pour gagner une
  //  récompense (mascotte de Noël, bannière, carte, thème, étoiles de fête,
  //  joker…). Les récompenses viennent de l'inventaire d'événement (LOT 1).
  //  Première année : on autorise à RATTRAPER les cases passées (on est déjà
  //  mi-décembre) pour ne pénaliser personne ; les cases futures restent fermées.
  //  Visible seulement en décembre (disparaît ensuite). Lisible clair ET sombre.
  //
  //  Donnée persistante : AVENT = "jeux-avent" = { "2026": { 1:ts, 2:ts, … } }
  //  AJOUTÉE à l'Export/Import ET au « Réinitialiser » (voir shell.js).
  // =====================================================================
  const AVENT = "jeux-avent";
  // Récompense de chaque jour (1→25). k: etoiles | carte | joker | cosmo | multi.
  //  key d'un cosmo = "cat:id" (voir evenements.js). e = emoji, t = libellé.
  const AVENT_JOURS = {
    1:  { e: "✨", t: "10 étoiles de fête", k: "etoiles", n: 10 },
    2:  { e: "🎨", t: "Couleur « Citron »", k: "cosmo", key: "mc:citron" },
    3:  { e: "🃏", t: "Une carte surprise", k: "carte" },
    4:  { e: "🎀", t: "Mascotte « Nœud chic »", k: "cosmo", key: "ms:noeud" },
    5:  { e: "✨", t: "15 étoiles de fête", k: "etoiles", n: 15 },
    6:  { e: "❄️", t: "Bannière « Flocons »", k: "cosmo", key: "ban:neige" },
    7:  { e: "🎨", t: "Couleur « Corail »", k: "cosmo", key: "mc:corail" },
    8:  { e: "🛡️", t: "Un joker de série", k: "joker" },
    9:  { e: "🌊", t: "Thème « Océan »", k: "cosmo", key: "th:ocean" },
    10: { e: "🃏", t: "Une carte surprise", k: "carte" },
    11: { e: "🧢", t: "Mascotte « Bonnet d'hiver »", k: "cosmo", key: "ms:bonnet" },
    12: { e: "✨", t: "20 étoiles de fête", k: "etoiles", n: 20 },
    13: { e: "🖼️", t: "Cadre « Argent »", k: "cosmo", key: "cad:argent" },
    14: { e: "🎨", t: "Couleur « Lavande »", k: "cosmo", key: "mc:lavande" },
    15: { e: "🌿", t: "Ambiance « Nature »", k: "cosmo", key: "amb:nature" },
    16: { e: "🃏", t: "Une carte surprise", k: "carte" },
    17: { e: "🤖", t: "Mascotte « Petit robot »", k: "cosmo", key: "ms:antennes" },
    18: { e: "✨", t: "25 étoiles de fête", k: "etoiles", n: 25 },
    19: { e: "🏅", t: "Bannière « Dorée »", k: "cosmo", key: "ban:or" },
    20: { e: "🌸", t: "Thème « Rose »", k: "cosmo", key: "th:rose" },
    21: { e: "🦄", t: "Mascotte « Licorne »", k: "cosmo", key: "ms:licorne" },
    22: { e: "🃏", t: "Une carte surprise", k: "carte" },
    23: { e: "🧊", t: "Cadre « Glace »", k: "cosmo", key: "cad:glace" },
    24: { e: "🎅", t: "Mascotte « Bonnet de Noël »", k: "cosmo", key: "ms:noel" },
    25: { e: "🎁", t: "Cadeau de Noël : Cadre « Houx » + 50 étoiles", k: "multi",
          items: [{ k: "cosmo", key: "cad:houx" }, { k: "etoiles", n: 50 }] }
  };

  function aventData() { const d = lsGet(AVENT, {}) || {}; return (d && typeof d === "object") ? d : {}; }
  function aventAnnee() { return String(new Date().getFullYear()); }
  function aventOuverts() { const d = aventData()[aventAnnee()]; return (d && typeof d === "object") ? d : {}; }
  // Décembre uniquement (mois 11). En dehors, le calendrier disparaît.
  function aventActif() { return new Date().getMonth() === 11; }
  // Jour courant du mois (1..31) ; borné à 25 pour l'ouverture.
  function aventJourCourant() { return aventActif() ? new Date().getDate() : 0; }
  function aventEstOuvert(n) { return !!aventOuverts()[n]; }
  // Ouvrable = en décembre, jour <= aujourd'hui (rattrapage des jours passés), pas déjà ouvert.
  function aventOuvrable(n) { return aventActif() && n >= 1 && n <= 25 && n <= aventJourCourant() && !aventEstOuvert(n); }
  function aventRestantsOuvrables() { let c = 0; for (let n = 1; n <= 25; n++) if (aventOuvrable(n)) c++; return c; }

  // Applique UNE récompense atomique ; renvoie un texte de détail.
  function aventAppliquerUn(rec) {
    if (rec.k === "etoiles") { if (typeof etoilesAjout === "function") etoilesAjout(rec.n); return "+" + rec.n + " étoiles de fête ✨"; }
    if (rec.k === "carte") {
      const pick = typeof carteGagner === "function" ? carteGagner() : null;
      if (pick) return "Carte « " + pick.c.nom + " » (album " + pick.al.nom + ")";
      if (typeof etoilesAjout === "function") etoilesAjout(12);
      return "Album déjà complet → +12 étoiles ✨";
    }
    if (rec.k === "joker") {
      try {
        const s = jokState();
        if (s.n < 2) { s.n = Math.min(2, s.n + 1); jokSave(s); return "Un joker de série en réserve 🛡️"; }
      } catch (e) {}
      if (typeof etoilesAjout === "function") etoilesAjout(15);
      return "Réserve de jokers pleine → +15 étoiles ✨";
    }
    if (rec.k === "cosmo") {
      const neuf = typeof cosmoDebloquer === "function" ? cosmoDebloquer(rec.key) : false;
      if (neuf) return "Débloqué ! À équiper dans « Ma collection ».";
      if (typeof etoilesAjout === "function") etoilesAjout(10);
      return "Déjà possédé → +10 étoiles ✨";
    }
    return "";
  }
  // Ouvre la case n (si ouvrable) : marque, applique, renvoie { jour, def, detail } ou null.
  function aventOuvrir(n) {
    if (!aventOuvrable(n)) return null;
    const def = AVENT_JOURS[n]; if (!def) return null;
    const d = aventData(), an = aventAnnee(); d[an] = d[an] || {}; d[an][n] = Date.now(); lsSet(AVENT, d);
    let detail;
    if (def.k === "multi") detail = def.items.map(aventAppliquerUn).join(" · ");
    else detail = aventAppliquerUn(def);
    return { jour: n, def: def, detail: detail };
  }

  // -------- Carte d'accueil (seulement en décembre) --------
  function aventHomeHTML() {
    if (!aventActif()) return "";
    const aOuvrir = aventRestantsOuvrables();
    const jc = Math.min(25, aventJourCourant());
    const sous = aOuvrir > 0
      ? (aOuvrir === 1 ? "1 case à ouvrir aujourd'hui !" : aOuvrir + " cases à ouvrir !")
      : (jc >= 25 ? "Joyeux Noël ! 🎄" : "Reviens demain pour la case suivante.");
    return '<button class="home-avent" id="homeAvent" type="button">' +
      '<span class="hav-ico" aria-hidden="true">🎄</span>' +
      '<span class="hav-txt"><b>Calendrier de l\'Avent</b><small>' + sous + '</small></span>' +
      (aOuvrir > 0 ? '<span class="hav-badge" aria-hidden="true">' + aOuvrir + '</span>' : '<span class="hav-chev" aria-hidden="true">›</span>') +
      '</button>';
  }

  // -------- Écran du calendrier --------
  function viewAvent() {
    st = null; T = null; nav = { view: "avent" }; show("cp"); enter("avent", viewAvent);
    cpTitle.textContent = "Calendrier de l'Avent"; cpSub.textContent = "Décembre · une surprise par jour";
    const jc = aventJourCourant(), ouverts = aventOuverts();
    const cases = [];
    for (let n = 1; n <= 25; n++) {
      const ouvert = !!ouverts[n], ouvrable = aventOuvrable(n), futur = n > jc;
      const def = AVENT_JOURS[n];
      const cls = "av-case" + (ouvert ? " ouvert" : "") + (ouvrable ? " ouvrable" : "") + (futur ? " futur" : "") + (n === 25 ? " noel" : "");
      const inner = ouvert
        ? '<span class="av-rec" aria-hidden="true">' + def.e + '</span>'
        : '<span class="av-num">' + n + '</span>' + (futur ? '' : '<span class="av-cad" aria-hidden="true">🎁</span>');
      cases.push('<button class="' + cls + '" type="button"' + (ouvrable || ouvert ? ' data-av="' + n + '"' : ' disabled aria-disabled="true"') +
        ' aria-label="Jour ' + n + (ouvert ? ' · ' + esc(def.t) : futur ? ' · à venir' : ' · à ouvrir') + '">' + inner + '</button>');
    }
    const restants = aventRestantsOuvrables();
    cpBody.innerHTML =
      '<div class="av-snow" aria-hidden="true"></div>' +
      '<div class="av-entete"><div class="av-wallet">' + (typeof walletHTML === "function" ? walletHTML() : "") + '</div>' +
      '<p class="av-intro">' + (restants > 0
        ? 'Tu peux ouvrir <b>' + restants + '</b> case' + (restants > 1 ? "s" : "") + ' ! Les jours déjà passés sont rattrapables cette année. 🎄'
        : (jc >= 25 ? 'Tu as ouvert toutes les cases disponibles. Joyeux Noël ! 🎄' : 'Reviens demain pour ouvrir la case suivante.')) + '</p></div>' +
      '<div class="av-grille">' + cases.join("") + '</div>' +
      '<div class="av-pop" id="avPop" hidden role="alertdialog" aria-labelledby="avPopT"><div class="av-pop-card">' +
      '<span class="av-pop-em" id="avPopEm" aria-hidden="true">🎁</span><b id="avPopT"></b><p id="avPopD"></p>' +
      '<button class="btn" id="avPopOk" type="button">Super !</button></div></div>';
    const pop = $("avPop");
    let doitRafraichir = false;
    const fermer = () => { if (pop) pop.hidden = true; if (doitRafraichir) viewAvent(); };
    cpBody.querySelectorAll("[data-av]").forEach(b => b.onclick = () => {
      const n = +b.dataset.av;
      if (aventEstOuvert(n)) {   // revoir la récompense déjà obtenue (pas de rafraîchissement)
        const def = AVENT_JOURS[n];
        doitRafraichir = false;
        montrerReveal(def.e, "Jour " + n, def.t);
        return;
      }
      const r = aventOuvrir(n);
      if (!r) return;
      if (typeof celebrer === "function") try { celebrer("record"); } catch (e) {}
      doitRafraichir = true;   // à la fermeture, on recharge la grille (case ouverte + portefeuille)
      montrerReveal(r.def.e, "Jour " + n + " · " + r.def.t, r.detail);
    });
    function montrerReveal(em, titre, detail) {
      if (!pop) return;
      $("avPopEm").textContent = em; $("avPopT").textContent = titre; $("avPopD").textContent = detail || "";
      pop.hidden = false; const ok = $("avPopOk"); if (ok) { ok.onclick = fermer; ok.focus(); }
    }
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__AVENT = {
    actif: aventActif, jour: aventJourCourant, ouvrable: aventOuvrable, ouvrir: aventOuvrir,
    ouverts: aventOuverts, restants: aventRestantsOuvrables, voir: () => viewAvent(), jours: AVENT_JOURS
  };
  /*TEST-DEV-FIN*/
