  // =====================================================================
  //  LOT 9 — PERSONNALISER SA MASCOTTE (atelier)
  //  Un écran dédié pour COMPOSER le look de sa mascotte à partir de ce qu'on a
  //  gagné : chapeau/accessoire (skin) + couleur du corps, avec un grand aperçu
  //  en direct et plusieurs humeurs. Un bouton « Surprise » tire une combinaison
  //  au hasard parmi les éléments possédés. Les éléments non possédés sont
  //  verrouillés (« 🔒 En événement ») : ils se gagnent dans les événements ou à
  //  la boutique — la règle « cosmétiques via événements » reste respectée.
  //  Aucune nouvelle donnée : le choix est enregistré dans profil().masc comme
  //  avant (déjà couvert par l'Export/Import et le « Réinitialiser »).
  // =====================================================================
  let atelierMood = "content";
  const ATELIER_MOODS = [["content", "😊 Content"], ["fete", "🎉 Fête"], ["encourage", "💪 Motivé"], ["idle", "😌 Calme"]];

  function viewMascotteAtelier() {
    if (typeof mascParams !== "function") return;
    st = null; T = null; nav = { view: "atelier-masc" }; show("cp"); enter("atelier-masc", viewMascotteAtelier);
    const p = mascParams();
    cpTitle.textContent = "Ma mascotte"; cpSub.textContent = "Compose ton look avec ce que tu as gagné";
    const skins = MASC_SKINS.map(s => {
      const open = mascSkinPossede(s[0]), on = s[0] === p.skinId;
      return '<button class="rc-ava' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button"' +
        (open ? ' data-askin="' + s[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="masc-mini" aria-hidden="true">' + mascotteSVG("idle", { skin: s[0], size: 40 }) + '</span>' +
        '<b>' + s[1] + '</b><small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    const cols = MASC_COLORS.map(c => {
      const open = mascColPossede(c[0]), on = c[0] === p.colorId;
      return '<button class="rc-th' + (on ? " on" : "") + (open ? "" : " lock") + '" type="button" style="--sw:' + c[2] + '"' +
        (open ? ' data-acol="' + c[0] + '"' : ' disabled aria-disabled="true"') + '>' +
        '<span class="rc-sw" aria-hidden="true"></span><b>' + c[1] + '</b>' +
        '<small>' + (open ? (on ? "✓ Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    const moodBtns = ATELIER_MOODS.map(m => '<button class="atl-mood' + (m[0] === atelierMood ? " on" : "") + '" type="button" data-mood="' + m[0] + '">' + m[1] + '</button>').join("");
    const nbSkins = MASC_SKINS.filter(s => mascSkinPossede(s[0])).length, nbCols = MASC_COLORS.filter(c => mascColPossede(c[0])).length;
    cpBody.innerHTML =
      '<section class="home-sec first"><div class="qcard atl-preview">' +
      '<div class="atl-scene">' + mascotteSVG(atelierMood, { skin: p.skinId, color: p.color, size: 150 }) + '</div>' +
      '<div class="atl-moods">' + moodBtns + '</div>' +
      '<button class="btn alt atl-surprise" id="atlSurprise" type="button">🎲 Surprise</button>' +
      '<small class="atl-compte">' + nbSkins + ' chapeau' + (nbSkins > 1 ? "x" : "") + ' · ' + nbCols + ' couleur' + (nbCols > 1 ? "s" : "") + ' débloqués</small></div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">🎩 Chapeau & accessoire</h2><div class="rc-grid">' + skins + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">🎨 Couleur du corps</h2><div class="rc-grid">' + cols + '</div></section>' +
      '<p class="muted" style="text-align:center">Il te manque un look ? Gagne-le dans les événements (Avent, défi, ligue, coffres) ou à la boutique.</p>';
    cpBody.querySelectorAll("[data-askin]").forEach(b => b.onclick = () => { mascSet({ skin: b.dataset.askin }); viewMascotteAtelier(); });
    cpBody.querySelectorAll("[data-acol]").forEach(b => b.onclick = () => { mascSet({ color: b.dataset.acol }); viewMascotteAtelier(); });
    cpBody.querySelectorAll("[data-mood]").forEach(b => b.onclick = () => { atelierMood = b.dataset.mood; viewMascotteAtelier(); });
    if ($("atlSurprise")) $("atlSurprise").onclick = () => {
      const sk = MASC_SKINS.filter(s => mascSkinPossede(s[0])), co = MASC_COLORS.filter(c => mascColPossede(c[0]));
      if (sk.length) mascSet({ skin: sk[Math.floor(Math.random() * sk.length)][0] });
      if (co.length) mascSet({ color: co[Math.floor(Math.random() * co.length)][0] });
      if (typeof celebrer === "function") try { celebrer("bien"); } catch (e) {}
      viewMascotteAtelier();
    };
    window.scrollTo(0, 0);
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__ATELIER = { voir: viewMascotteAtelier, mood: () => atelierMood };
  /*TEST-DEV-FIN*/
