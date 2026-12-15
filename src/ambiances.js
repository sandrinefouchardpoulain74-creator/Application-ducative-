  // =====================================================================
  //  LOT 7 — THÈMES (AMBIANCES) À DÉBLOQUER
  //  Des ambiances de couleur complètes (Nature, Bonbon, Rétro, Espace, Néon)
  //  débloquées avec l'XP, en plus de Clair/Sombre/Lecture facile. Appliquées
  //  partout via l'attribut data-ambiance sur :root (palette claire ET sombre
  //  définies en CSS, toujours lisibles). Retenues dans REGL.ambiance (donc
  //  déjà dans l'Export/Import). « Classique » = pas d'ambiance (désactivé).
  //  Choix dans Récompenses ; une ambiance verrouillée retombe sur Classique.
  // =====================================================================
  //  [id, nom, emoji, aperçu-fond, aperçu-couleur, niveau requis]
  const AMBIANCES = [
    ["defaut", "Classique", "🎨", "#f6f7fb", "#4f46e5", 1],
    ["nature", "Nature", "🌿", "#eef6ec", "#2f9e52", 2],
    ["bonbon", "Bonbon", "🍭", "#fdeef6", "#e0479b", 4],
    ["retro", "Rétro", "📻", "#f3e9d2", "#c2611f", 6],
    ["espace", "Espace", "🚀", "#0a0e23", "#8b7cf6", 8],
    ["neon", "Néon", "⚡", "#0b0b14", "#ff3dbb", 11]
  ];
  function ambianceChoisie() {
    const id = (typeof regl === "function" ? regl().ambiance : "") || "defaut";
    const a = AMBIANCES.find(x => x[0] === id), lvl = typeof recompNiv === "function" ? recompNiv() : 1;
    return (a && a[5] <= lvl) ? a : AMBIANCES[0];
  }
  function appliquerAmbiance() {
    const root = document.documentElement, a = ambianceChoisie();
    if (a[0] === "defaut") root.removeAttribute("data-ambiance"); else root.setAttribute("data-ambiance", a[0]);
  }

  // Section « Thème de couleur » dans Récompenses.
  function ambSectionHTML() {
    const lvl = typeof recompNiv === "function" ? recompNiv() : 1, sel = ambianceChoisie()[0];
    const cards = AMBIANCES.map(a => {
      const ok = a[5] <= lvl;
      return '<button class="amb-card' + (sel === a[0] && ok ? " sel" : "") + (ok ? "" : " lock") + '" type="button"' +
        (ok ? ' data-amb="' + a[0] + '"' : ' disabled aria-disabled="true"') + ' title="' + esc(a[1]) + '">' +
        '<span class="amb-prev" aria-hidden="true" style="background:' + a[3] + '"><i style="background:' + a[4] + '"></i></span>' +
        '<b>' + a[2] + ' ' + esc(a[1]) + '</b><small>' + (ok ? (sel === a[0] ? "Choisi" : "Débloqué") : "Niveau " + a[5]) + '</small></button>';
    }).join("");
    const next = AMBIANCES.filter(a => a[5] > lvl).sort((x, y) => x[5] - y[5])[0];
    return '<section class="home-sec"><h2 class="eyebrow">🌈 Thème de couleur</h2>' +
      '<p class="muted" style="margin:-4px 0 10px">Change toute l\'ambiance de l\'appli. S\'ajoute à Clair / Sombre.</p>' +
      '<div class="rc-grid amb-grid">' + cards + '</div>' +
      (next ? '<p class="rc-next">Prochaine ambiance : ' + next[2] + ' ' + esc(next[1]) + ' au niveau ' + next[5] + '.</p>' : '') +
      '</section>';
  }
  function ambSectionWire(root, rerender) {
    (root || document).querySelectorAll("[data-amb]").forEach(b => {
      b.onclick = () => { setRegl({ ambiance: b.dataset.amb }); if (typeof rerender === "function") rerender(); };
    });
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__AMB = { choisie: ambianceChoisie, appliquer: appliquerAmbiance, liste: AMBIANCES };
  /*TEST-DEV-FIN*/
