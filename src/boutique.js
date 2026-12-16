  // =====================================================================
  //  LOT 6 — BOUTIQUE D'ÉVÉNEMENT
  //  On DÉPENSE des étoiles de fête (gagnées dans les événements : Avent, défi,
  //  ligue, coffres, cartes en double) pour débloquer des cosmétiques. L'XP et
  //  les niveaux ne s'achètent PAS et ne servent JAMAIS ici : la boutique ne
  //  touche qu'au porte-monnaie d'étoiles (etoilesRetire) et à l'inventaire
  //  (cosmoDebloquer). Aucune nouvelle donnée persistante : tout passe par
  //  jeux-inventaire, déjà couvert par l'Export/Import et le « Réinitialiser ».
  // =====================================================================
  const BOUT_PRIX = { ms: 60, mc: 40, th: 50, amb: 90, av: 30, ban: 45, cad: 55 };

  // Catalogue : on réutilise les listes de cosmétiques des autres modules (lues au
  // moment de l'affichage, jamais à l'évaluation → pas de dépendance d'ordre).
  function boutCatalogue() {
    const c = [];
    if (typeof MASC_SKINS !== "undefined") c.push({ cat: "ms", titre: "🐣 Mascottes", items: MASC_SKINS.map(s => ({ id: s[0], nom: s[1] })) });
    if (typeof MASC_COLORS !== "undefined") c.push({ cat: "mc", titre: "🎨 Couleurs de mascotte", items: MASC_COLORS.map(x => ({ id: x[0], nom: x[1], sw: x[2] })) });
    if (typeof RC_THEMES !== "undefined") c.push({ cat: "th", titre: "🖌️ Couleurs de l'appli", items: RC_THEMES.map(x => ({ id: x[0], nom: x[1], sw: x[2] })) });
    if (typeof AMBIANCES !== "undefined") c.push({ cat: "amb", titre: "🌈 Ambiances complètes", items: AMBIANCES.map(x => ({ id: x[0], nom: x[1], em: x[2], sw: x[4] })) });
    if (typeof BANNIERES !== "undefined") c.push({ cat: "ban", titre: "🎏 Bannières de profil", items: BANNIERES.map(x => ({ id: x[0], nom: x[1], grad: x[2] })) });
    if (typeof CADRES !== "undefined") c.push({ cat: "cad", titre: "⭕ Cadres d'avatar", items: CADRES.map(x => ({ id: x[0], nom: x[1], grad: x[2] })) });
    if (typeof RC_AVATARS !== "undefined") c.push({ cat: "av", titre: "😀 Avatars", items: RC_AVATARS.map(x => ({ id: x[0], nom: x[1], em: x[0] })) });
    return c;
  }
  function boutPreview(cat, it) {
    if (cat === "ms") return '<span class="masc-mini" aria-hidden="true">' + (typeof mascotteSVG === "function" ? mascotteSVG("idle", { skin: it.id, size: 40 }) : "🐣") + '</span>';
    if (cat === "mc" || cat === "th") return '<span class="bout-sw" aria-hidden="true" style="background:' + it.sw + '"></span>';
    if (cat === "amb") return '<span class="bout-sw" aria-hidden="true" style="background:' + it.sw + '"><span class="bout-amb-em">' + it.em + '</span></span>';
    if (cat === "ban") return '<span class="bout-grad" aria-hidden="true" style="background:' + it.grad + '"></span>';
    if (cat === "cad") return '<span class="bout-ring" aria-hidden="true" style="background:' + it.grad + '"></span>';
    if (cat === "av") return '<span class="bout-em" aria-hidden="true">' + it.em + '</span>';
    return "";
  }
  // Achète un cosmétique : "deja" / "pauvre" / "ok". Ne dépense QUE des étoiles de fête.
  function boutAcheter(cat, id) {
    const key = cosmoK(cat, id);
    if (cosmoPossede(key)) return "deja";
    const prix = BOUT_PRIX[cat] || 50;
    if (etoiles() < prix) return "pauvre";
    etoilesRetire(prix);
    cosmoDebloquer(key);
    return "ok";
  }
  // Nombre d'objets encore achetables (non possédés, hors gratuits) — pour la pastille d'accueil.
  function boutDispo() {
    let n = 0;
    boutCatalogue().forEach(g => g.items.forEach(it => { const k = cosmoK(g.cat, it.id); if (!COSMO_DEF_SET.has(k) && !cosmoPossede(k)) n++; }));
    return n;
  }

  function viewBoutique() {
    st = null; T = null; nav = { view: "boutique" }; show("cp"); enter("boutique", viewBoutique);
    cpTitle.textContent = "Boutique d'événement"; cpSub.textContent = "Dépense tes étoiles de fête";
    const solde = etoiles();
    const sections = boutCatalogue().map(g => {
      const items = g.items.filter(it => !COSMO_DEF_SET.has(cosmoK(g.cat, it.id)));
      if (!items.length) return "";
      const prix = BOUT_PRIX[g.cat] || 50;
      const cards = items.map(it => {
        const key = cosmoK(g.cat, it.id), poss = cosmoPossede(key), assez = solde >= prix;
        return '<div class="bout-card' + (poss ? " poss" : "") + '">' + boutPreview(g.cat, it) +
          '<b class="bout-nom">' + esc(it.nom) + '</b>' +
          (poss ? '<span class="bout-etat">✓ Possédé</span>'
            : '<button class="bout-buy' + (assez ? "" : " off") + '" type="button" data-buy="' + g.cat + "\u001f" + it.id + '"' + (assez ? "" : " disabled aria-disabled=\"true\"") + '>✨ ' + prix + '</button>') +
          '</div>';
      }).join("");
      return '<section class="home-sec"><div class="sec-head"><h2 class="eyebrow">' + g.titre + '</h2><span class="muted">✨ ' + prix + ' / pièce</span></div><div class="bout-grid">' + cards + '</div></section>';
    }).join("");
    cpBody.innerHTML =
      '<div class="collec-hero bout-hero"><div class="ch-wallet"><span class="ch-star" aria-hidden="true">✨</span><b>' + solde + '</b><small>étoiles de fête</small></div></div>' +
      '<p class="muted collec-intro">Dépense <b>uniquement</b> tes étoiles de fête, gagnées dans les événements (Avent, défi du jour, ligue, coffres, cartes en double). ' +
      'L\'XP et les niveaux ne s\'achètent pas et ne servent jamais ici. Équipe ensuite tes objets dans « Ma collection ».</p>' +
      (sections || '<p class="muted">Tu possèdes déjà tous les cosmétiques, bravo ! 🎉</p>');
    cpBody.querySelectorAll("[data-buy]").forEach(b => b.onclick = () => {
      const parts = b.dataset.buy.split("\u001f"), r = boutAcheter(parts[0], parts[1]);
      if (r === "ok" && typeof celebrer === "function") celebrer("record");
      if (r === "ok" && typeof appliquerCadre === "function") appliquerCadre();
      viewBoutique();
    });
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__BOUT = { catalogue: boutCatalogue, acheter: boutAcheter, prix: BOUT_PRIX, dispo: boutDispo, voir: viewBoutique };
  /*TEST-DEV-FIN*/
