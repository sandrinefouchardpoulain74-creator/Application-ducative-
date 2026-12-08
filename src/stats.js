  // =====================================================================
  //  STATISTIQUES DE PROGRESSION (Lot B3) : écran détaillé dans « Progrès ».
  //  - Points forts / à renforcer par matière (calculés depuis stats()).
  //  - Courbe des scores dans le temps (historique HISTO, agrégé par jour).
  //  - Ce qu'il te reste à revoir (notions ratées + éléments d'entraînement).
  //  Noms préfixés « st2 » pour ne pas heurter la variable globale st.
  // =====================================================================
  function st2Chart() {
    const H = lsGet(HISTO, {}), days = Object.keys(H).sort();
    if (days.length < 2) return '<p class="lvl-empty">Fais quelques tests : ta courbe de scores apparaîtra ici, jour après jour.</p>';
    const pts = days.slice(-40).map(d => ({ d: d, v: H[d].n ? H[d].s / H[d].n : 0 }));
    const W = 320, Hh = 132, padL = 20, padR = 10, padT = 10, padB = 20, iw = W - padL - padR, ih = Hh - padT - padB;
    const x = i => padL + (pts.length === 1 ? iw / 2 : iw * i / (pts.length - 1));
    const y = v => padT + ih * (1 - v);
    const line = pts.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.v).toFixed(1)).join(" ");
    const area = line + " L" + x(pts.length - 1).toFixed(1) + " " + (padT + ih) + " L" + x(0).toFixed(1) + " " + (padT + ih) + " Z";
    const grid = [0, 0.5, 1].map(g => '<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + y(g).toFixed(1) + '" y2="' + y(g).toFixed(1) + '" style="stroke:var(--line)" stroke-width="1"/>' +
      '<text x="' + (padL - 3) + '" y="' + (y(g) + 3).toFixed(1) + '" text-anchor="end" style="fill:var(--muted)" font-size="8">' + Math.round(g * 100) + '</text>').join("");
    const dots = pts.length <= 20 ? pts.map((p, i) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p.v).toFixed(1) + '" r="2.6" style="fill:var(--brand)"/>').join("") : "";
    const fmt = d => { const p = d.split("-"); return p[2] + "/" + p[1]; };
    return '<svg class="st-svg" viewBox="0 0 ' + W + " " + Hh + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Courbe des scores dans le temps">' +
      grid + '<path d="' + area + '" style="fill:var(--brand);fill-opacity:.12"/>' +
      '<path d="' + line + '" style="stroke:var(--brand);fill:none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>' + dots +
      '<text x="' + padL + '" y="' + (Hh - 5) + '" style="fill:var(--muted)" font-size="8">' + fmt(pts[0].d) + '</text>' +
      '<text x="' + (W - padR) + '" y="' + (Hh - 5) + '" text-anchor="end" style="fill:var(--muted)" font-size="8">' + fmt(pts[pts.length - 1].d) + '</text></svg>';
  }

  function st2Rows(S) {
    return Object.entries(S.per).map(function (ent) {
      const mid = ent[0], g = ent[1], m = MAT(mid); if (!m) return null;
      const pct = g.tests ? g.pct / g.tests : g.ex ? g.stars / (3 * g.ex) : g.seen ? g.ok / g.seen : 0;
      const parts = [];
      if (g.tests) parts.push(g.tests + " test" + (g.tests > 1 ? "s" : "") + " · moyenne " + Math.round(g.pct / g.tests * 100) + " %");
      if (g.ex) parts.push(g.ex + " exercice" + (g.ex > 1 ? "s" : "") + " · " + g.stars + " ★");
      if (g.seen) parts.push(g.ok + " / " + g.seen + " éléments maîtrisés");
      return { m: m, pct: pct, txt: parts.join(" · "), w: g.tests * 10 + g.ex * 3 + g.seen };
    }).filter(Boolean);
  }
  const st2RowHTML = r => '<button class="prog-row" type="button" data-m="' + r.m.id + '" style="--c:' + r.m.couleur + '">' + iconHTML(r.m, "pr-ico") +
    '<span class="pr-main"><span class="pr-top"><b>' + r.m.nom + '</b><span>' + Math.round(r.pct * 100) + ' %</span></span>' +
    '<span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(r.pct * 100) + '"><i style="width:' + Math.round(r.pct * 100) + '%"></i></span>' +
    '<small>' + r.txt + '</small></span></button>';

  function viewStats() {
    st = null; T = null; nav = { view: "stats" }; show("cp"); enter("stats", viewStats);
    cpTitle.textContent = "Statistiques"; cpSub.textContent = "Tes points forts, tes progrès, ce qu'il te reste";
    const S = stats(), N = Object.values(lsGet(NOTIONS, {})).sort((a, b) => b.t - a.t);
    const rows = st2Rows(S);
    const forts = rows.filter(r => r.pct >= 0.7).sort((a, b) => b.pct - a.pct);
    const faibles = rows.filter(r => r.pct < 0.6).sort((a, b) => a.pct - b.pct);
    const moyens = rows.filter(r => r.pct >= 0.6 && r.pct < 0.7).sort((a, b) => b.pct - a.pct);
    const review = S.toReview.slice(0, 10), canReview = S.toReview.length || N.length;
    // Moyenne récente (7 derniers jours d'historique)
    const H = lsGet(HISTO, {}), dd = Object.keys(H).sort().slice(-7);
    let sr = 0, nr = 0; dd.forEach(d => { sr += H[d].s; nr += H[d].n; });
    const moyRecent = nr ? Math.round(sr / nr * 100) : null;

    cpBody.innerHTML =
      '<section class="home-sec first"><h2 class="eyebrow">Courbe de mes scores</h2><div class="qcard st-card">' +
        '<p class="am-note">Moyenne de tes tests, jour après jour.' + (moyRecent !== null ? ' Ces 7 derniers jours : <b>' + moyRecent + ' %</b>.' : '') + '</p>' +
        st2Chart() + '</div></section>' +
      '<section class="home-sec"><h2 class="eyebrow">💪 Points forts</h2>' +
        (forts.length ? '<div class="qcard prog-list">' + forts.map(st2RowHTML).join("") + '</div>'
          : '<p class="lvl-empty">Continue : tes matières les mieux réussies apparaîtront ici (70 % et plus).</p>') + '</section>' +
      '<section class="home-sec"><h2 class="eyebrow">🎯 À renforcer</h2>' +
        (faibles.length ? '<div class="qcard prog-list">' + faibles.map(st2RowHTML).join("") + '</div>'
          : '<p class="lvl-empty">Rien de fragile pour l\'instant, bravo !</p>') + '</section>' +
      (moyens.length ? '<section class="home-sec"><h2 class="eyebrow">En bonne voie</h2><div class="qcard prog-list">' + moyens.map(st2RowHTML).join("") + '</div></section>' : "") +
      '<section class="home-sec"><h2 class="eyebrow">À revoir</h2>' +
        '<button class="btn" id="stRevise" type="button"' + (canReview ? "" : " disabled") + '>Réviser maintenant</button>' +
        (canReview ? '<div class="qcard review">' +
          N.slice(0, 8).map((x, i) => '<button class="rv-row" type="button" data-nt="' + i + '"><span class="rv-tag">Notion</span><span><b>' + esc(x.notion) + '</b><small>' + esc(x.titre) + ' · ' + ((MAT(x.mid) || {}).nom || "") + '</small></span><span class="chev" aria-hidden="true">›</span></button>').join("") +
          review.map(x => '<div class="rv-row"><span class="rv-tag">' + ((MAT(x.mid) || {}).nom || "") + '</span><span><b>' + esc(x.label) + '</b></span></div>').join("") + '</div>'
          : '<p class="lvl-empty">Aucune erreur à revoir pour l\'instant. 👏</p>') + '</section>';

    cpBody.querySelectorAll("[data-m]").forEach(b => b.onclick = () => openMatiere(MAT(b.dataset.m), maClasse()));
    cpBody.querySelectorAll("[data-nt]").forEach(b => b.onclick = () => { const x = N[+b.dataset.nt], m = MAT(x.mid); if (!m) return; const i = (m.chapitres[x.niv] || []).findIndex(c => c.titre === x.titre); if (i >= 0) viewFiche(m, x.niv, i); });
    if ($("stRevise")) $("stRevise").onclick = () => reviseNow(S, N);
    window.scrollTo(0, 0);
  }
