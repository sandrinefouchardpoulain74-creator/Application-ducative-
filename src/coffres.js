  // =====================================================================
  //  LOT 7 — COFFRES SURPRISES
  //  Des coffres (bronze / argent / or) qui s'ouvrent pour une récompense
  //  aléatoire : étoiles de fête, une carte, ou un cosmétique. On en gagne dans
  //  les événements (série du défi, promotion en ligue) ou on les achète avec
  //  des étoiles de fête (jamais d'XP). Ouvrir un coffre reste un ÉVÉNEMENT : les
  //  cosmétiques y restent conformes à la règle (débloqués par événement).
  //  Donnée persistante : COFFRES = "jeux-cadeaux" { bronze, argent, or, ouverts }.
  //  (Nom volontairement sans « coffre » : le filtre de sécurité SANS_PRONOTE écarte
  //  toute clé contenant « coffre » de l'Export/Import ; ce serait perdre les coffres.)
  //  AJOUTÉE à l'Export/Import et au « Réinitialiser ».
  // =====================================================================
  const COFFRES = "jeux-cadeaux";
  const COFFRE_DEF = {
    bronze: { nom: "Coffre bronze", e: "🥉", prix: 30, c: "#cd7f32" },
    argent: { nom: "Coffre argent", e: "🥈", prix: 70, c: "#9aa3ad" },
    or: { nom: "Coffre or", e: "🥇", prix: 140, c: "#e0a800" }
  };
  const COFFRE_ORDRE = ["bronze", "argent", "or"];
  function coffresData() { const d = lsGet(COFFRES, {}) || {}; return { bronze: +d.bronze || 0, argent: +d.argent || 0, or: +d.or || 0, ouverts: +d.ouverts || 0 }; }
  function coffresSave(d) { lsSet(COFFRES, { bronze: Math.max(0, d.bronze | 0), argent: Math.max(0, d.argent | 0), or: Math.max(0, d.or | 0), ouverts: Math.max(0, d.ouverts | 0) }); }
  function coffreGagner(tier, n) { if (!COFFRE_DEF[tier]) return; const d = coffresData(); d[tier] = (d[tier] || 0) + (n || 1); coffresSave(d); }
  function coffresTotal() { const d = coffresData(); return d.bronze + d.argent + d.or; }
  function coffreAcheter(tier) { const def = COFFRE_DEF[tier]; if (!def) return "non"; if (etoiles() < def.prix) return "pauvre"; etoilesRetire(def.prix); coffreGagner(tier, 1); return "ok"; }

  // Un cosmétique encore verrouillé, au hasard (toutes catégories). null si tout possédé.
  function coffreCosmoAleatoire() {
    const pool = [];
    (typeof boutCatalogue === "function" ? boutCatalogue() : []).forEach(g => g.items.forEach(it => {
      const k = cosmoK(g.cat, it.id); if (!COSMO_DEF_SET.has(k) && !cosmoPossede(k)) pool.push({ cat: g.cat, id: it.id, nom: it.nom, key: k });
    }));
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  // Tire et APPLIQUE la récompense d'un coffre. Renvoie un objet décrivant le gain.
  function coffreRoll(tier) {
    const seuils = { bronze: [0.70, 0.95], argent: [0.45, 0.80], or: [0.25, 0.55] }[tier] || [0.70, 0.95];
    const r = Math.random();
    if (r < seuils[0]) {
      const amt = { bronze: 8 + Math.floor(Math.random() * 8), argent: 18 + Math.floor(Math.random() * 13), or: 40 + Math.floor(Math.random() * 31) }[tier] || 10;
      if (typeof etoilesAjout === "function") etoilesAjout(amt);
      return { type: "etoiles", n: amt };
    }
    if (r < seuils[1] && typeof carteTirer === "function") {
      const tir = carteTirer();
      if (tir.doublon) return { type: "carteDouble", carte: tir.carte, etoiles: tir.etoiles };
      return { type: "carte", carte: tir.carte, album: tir.pick ? tir.pick.al : null, bonus: tir.pick ? tir.pick.bonus : 0, albumFini: tir.pick ? tir.pick.albumFini : false };
    }
    const c = coffreCosmoAleatoire();
    if (c) { if (typeof cosmoDebloquer === "function") cosmoDebloquer(c.key); return { type: "cosmo", nom: c.nom, cat: c.cat }; }
    const amt = 20; if (typeof etoilesAjout === "function") etoilesAjout(amt); return { type: "etoiles", n: amt };
  }
  function coffreOuvrir(tier) { const d = coffresData(); if ((d[tier] || 0) <= 0) return null; d[tier]--; d.ouverts++; coffresSave(d); return coffreRoll(tier); }

  function coffreDetail(rec) {
    if (!rec) return { em: "🎁", t: "" };
    if (rec.type === "etoiles") return { em: "✨", t: "+" + rec.n + " étoiles de fête" };
    if (rec.type === "carte") return { em: rec.carte.emoji, t: "Carte « " + rec.carte.nom + " »" + (rec.albumFini ? " · album complété ✨ +" + rec.bonus : "") };
    if (rec.type === "carteDouble") return { em: rec.carte.emoji, t: "Carte en double → ✨ +" + rec.etoiles + " étoiles" };
    if (rec.type === "cosmo") return { em: "🎁", t: "Cosmétique débloqué : " + rec.nom + " — à équiper dans « Ma collection »" };
    return { em: "🎁", t: "" };
  }

  // Carte d'accueil, seulement si on a au moins un coffre à ouvrir.
  function coffresHomeHTML() {
    if (!maClasse() || coffresTotal() <= 0) return "";
    const n = coffresTotal();
    return '<button class="resume coffre-home" id="coffresBtn" type="button"><span class="rs-ico" aria-hidden="true">🎁</span>' +
      '<span class="rs-txt"><small>Coffres surprises</small><b>' + n + ' coffre' + (n > 1 ? "s" : "") + ' à ouvrir !</b><small>Étoiles, cartes ou cosmétiques</small></span>' +
      '<span class="chev" aria-hidden="true">›</span></button>';
  }

  function viewCoffres() {
    st = null; T = null; nav = { view: "coffres" }; show("cp"); enter("coffres", viewCoffres);
    cpTitle.textContent = "Coffres surprises"; cpSub.textContent = "Ouvre tes coffres ou achète-en avec tes étoiles";
    const d = coffresData(), solde = etoiles();
    const cartes = COFFRE_ORDRE.map(tier => {
      const def = COFFRE_DEF[tier], nb = d[tier] || 0, assez = solde >= def.prix;
      return '<div class="cof-card" style="--cof:' + def.c + '"><div class="cof-em" aria-hidden="true">' + def.e + '</div>' +
        '<b class="cof-nom">' + def.nom + '</b><span class="cof-nb">' + (nb > 0 ? "× " + nb : "aucun") + '</span>' +
        (nb > 0 ? '<button class="btn cof-open" type="button" data-open="' + tier + '">Ouvrir</button>' : '<span class="cof-vide">—</span>') +
        '<button class="bout-buy' + (assez ? "" : " off") + '" type="button" data-buycof="' + tier + '"' + (assez ? "" : " disabled aria-disabled=\"true\"") + '>✨ ' + def.prix + '</button></div>';
    }).join("");
    cpBody.innerHTML =
      '<div class="collec-hero bout-hero"><div class="ch-wallet"><span class="ch-star" aria-hidden="true">✨</span><b>' + solde + '</b><small>étoiles de fête</small></div></div>' +
      '<p class="muted collec-intro">Chaque coffre donne une récompense au hasard : des étoiles de fête, une carte à collectionner ou un cosmétique. On gagne des coffres au fil des événements (série du défi, montée en ligue) ou on en achète ici avec ses étoiles. Les coffres d\'or offrent le plus de cosmétiques.</p>' +
      '<div class="cof-grid">' + cartes + '</div>' +
      '<p class="muted" style="text-align:center;margin-top:14px">Coffres ouverts en tout : ' + d.ouverts + '</p>' +
      '<div class="av-pop" id="cofPop" hidden><div class="av-pop-card"><span class="av-pop-em" id="cofPopEm" aria-hidden="true">🎁</span><h3 id="cofPopT">Surprise !</h3><p id="cofPopD"></p><button class="btn" id="cofPopOk" type="button">Super !</button></div></div>';
    cpBody.querySelectorAll("[data-buycof]").forEach(b => b.onclick = () => { if (coffreAcheter(b.dataset.buycof) === "ok" && typeof son === "function") try { son("clic"); } catch (e) {} viewCoffres(); });
    cpBody.querySelectorAll("[data-open]").forEach(b => b.onclick = () => {
      const rec = coffreOuvrir(b.dataset.open);
      if (!rec) { viewCoffres(); return; }
      const det = coffreDetail(rec), pop = $("cofPop");
      if ($("cofPopEm")) $("cofPopEm").textContent = det.em;
      if ($("cofPopD")) $("cofPopD").textContent = det.t;
      if (pop) pop.hidden = false;
      if (typeof celebrer === "function") try { celebrer(rec.type === "cosmo" ? "record" : "bien"); } catch (e) {}
      if ($("cofPopOk")) $("cofPopOk").onclick = () => { if (pop) pop.hidden = true; viewCoffres(); };
    });
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__COFFRE = { data: coffresData, gagner: coffreGagner, acheter: coffreAcheter, ouvrir: coffreOuvrir, roll: coffreRoll, total: coffresTotal, voir: viewCoffres };
  /*TEST-DEV-FIN*/
