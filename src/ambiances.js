  // =====================================================================
  //  LOT 7 — THÈMES (AMBIANCES) À DÉBLOQUER
  //  Des ambiances de couleur complètes (Nature, Bonbon, Rétro, Espace, Néon)
  //  débloquées avec l'XP, en plus de Clair/Sombre/Lecture facile. Appliquées
  //  partout via l'attribut data-ambiance sur :root (palette claire ET sombre
  //  définies en CSS, toujours lisibles). Retenues dans REGL.ambiance (donc
  //  déjà dans l'Export/Import). « Classique » = pas d'ambiance (désactivé).
  //  Choix dans Récompenses ; une ambiance verrouillée retombe sur Classique.
  // =====================================================================
  //  [id, nom, emoji, aperçu-fond, aperçu-couleur]  — déblocage via ÉVÉNEMENT.
  const AMBIANCES = [
    ["defaut", "Classique", "🎨", "#f6f7fb", "#4f46e5"],
    ["nature", "Nature", "🌿", "#eef6ec", "#2f9e52"],
    ["bonbon", "Bonbon", "🍭", "#fdeef6", "#e0479b"],
    ["retro", "Rétro", "📻", "#f3e9d2", "#c2611f"],
    ["espace", "Espace", "🚀", "#0a0e23", "#8b7cf6"],
    ["neon", "Néon", "⚡", "#0b0b14", "#ff3dbb"]
  ];
  function ambPossede(id) { return typeof cosmoPossede === "function" ? cosmoPossede("amb:" + id) : true; }
  function ambianceChoisie() {
    const id = (typeof regl === "function" ? regl().ambiance : "") || "defaut";
    const a = AMBIANCES.find(x => x[0] === id);
    return (a && ambPossede(id)) ? a : AMBIANCES[0];
  }
  function appliquerAmbiance() {
    const root = document.documentElement, a = ambianceChoisie();
    if (a[0] === "defaut") root.removeAttribute("data-ambiance"); else root.setAttribute("data-ambiance", a[0]);
  }

  // Section « Ambiance » (thème complet). Déblocage via ÉVÉNEMENT (cosmoPossede).
  function ambSectionHTML() {
    const sel = ambianceChoisie()[0];
    const cards = AMBIANCES.map(a => {
      const ok = ambPossede(a[0]);
      return '<button class="amb-card' + (sel === a[0] && ok ? " sel" : "") + (ok ? "" : " lock") + '" type="button"' +
        (ok ? ' data-amb="' + a[0] + '"' : ' disabled aria-disabled="true"') + ' title="' + esc(a[1]) + '">' +
        '<span class="amb-prev" aria-hidden="true" style="background:' + a[3] + '"><i style="background:' + a[4] + '"></i></span>' +
        '<b>' + a[2] + ' ' + esc(a[1]) + '</b><small>' + (ok ? (sel === a[0] ? "Choisi" : "Choisir") : "🔒 En événement") + '</small></button>';
    }).join("");
    return '<section class="home-sec"><h2 class="eyebrow">🌈 Ambiance complète</h2>' +
      '<p class="muted" style="margin:-4px 0 10px">Change toute l\'ambiance de l\'appli. S\'ajoute à Clair / Sombre.</p>' +
      '<div class="rc-grid amb-grid">' + cards + '</div></section>';
  }
  function ambSectionWire(root, rerender) {
    (root || document).querySelectorAll("[data-amb]").forEach(b => {
      b.onclick = () => { setRegl({ ambiance: b.dataset.amb }); if (typeof rerender === "function") rerender(); };
    });
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__AMB = { choisie: ambianceChoisie, appliquer: appliquerAmbiance, liste: AMBIANCES };
  /*TEST-DEV-FIN*/
