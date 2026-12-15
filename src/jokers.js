  // =====================================================================
  //  LOT 5 — PROTECTION DE SÉRIE (JOKER)
  //  Un « joker » sauve la série quand une seule journée est manquée.
  //  On gagne 1 joker tous les 7 jours actifs, 2 en réserve au maximum.
  //  Entretien branché sur markActive() (seul point d'activité quotidienne).
  //  streaks() compte les journées protégées comme présentes.
  //  Donnée persistante : JOKERS = "jeux-jokers" { n, prot:[ymd...], gained }.
  //  AJOUTÉE à l'Export/Import et au « Réinitialiser ». Désactivable en Réglages.
  // =====================================================================
  const JOKERS = "jeux-jokers";
  const JOKER_MAX = 2, JOKER_TOUS = 7;   // 2 en réserve max ; 1 gagné tous les 7 jours actifs
  function jokState() { const s = lsGet(JOKERS, {}) || {}; return { n: s.n || 0, prot: Array.isArray(s.prot) ? s.prot : [], gained: s.gained || 0 }; }
  function jokSave(s) { lsSet(JOKERS, { n: Math.max(0, Math.min(JOKER_MAX, s.n)), prot: (s.prot || []).slice(-60), gained: s.gained || 0 }); }
  function jokersActifs() { return typeof regl === "function" ? regl().jokers !== false : true; }
  function jokProtSet() { return jokersActifs() ? new Set(jokState().prot) : new Set(); }

  // Entretien quotidien : appelé par markActive() APRÈS avoir enregistré aujourd'hui.
  function jokerMaj() {
    if (!jokersActifs()) return;
    const s = jokState();
    const jours = lsGet(JOURS, []) || [];
    // 1) Accorder les jokers mérités (1 tous les 7 jours actifs), plafonné à JOKER_MAX en réserve.
    const merite = Math.floor(jours.length / JOKER_TOUS);
    if (merite > s.gained) { s.n = Math.min(JOKER_MAX, s.n + (merite - s.gained)); s.gained = merite; }
    // 2) Réparer un trou d'UNE seule journée juste avant aujourd'hui, si un joker est disponible
    //    et que la série continuait la veille de ce trou (sinon rien à sauver).
    const jour = 864e5, has = d => jours.includes(d) || s.prot.includes(d);
    if (jours.includes(ymd(Date.now()))) {
      const hier = ymd(Date.now() - jour), avh = ymd(Date.now() - 2 * jour);
      if (!has(hier) && has(avh) && s.n > 0) { s.n--; if (s.prot.indexOf(hier) < 0) s.prot.push(hier); }
    }
    jokSave(s);
  }

  // Petit encart à afficher près de la série (Progrès). "" si désactivé.
  function jokHTML() {
    if (!jokersActifs()) return "";
    const s = jokState();
    const recents = (s.prot || []).filter(d => { const x = new Date(d + "T12:00:00").getTime(); return Date.now() - x < 14 * 864e5; }).length;
    const pts = Array.from({ length: JOKER_MAX }, (_, i) => '<span class="jok-pt' + (i < s.n ? " on" : "") + '" aria-hidden="true">🛡️</span>').join("");
    return '<div class="jok-row"><div class="jok-pts">' + pts + '</div><div class="jok-txt"><b>' +
      (s.n > 0 ? s.n + ' joker' + (s.n > 1 ? "s" : "") + ' de série' : 'Aucun joker pour l\'instant') + '</b><small>' +
      (s.n > 0 ? 'Sauve ta série si tu oublies un jour.' : 'Un joker tous les 7 jours de révision.') +
      (recents ? ' · Série sauvée récemment 🎉' : '') + '</small></div></div>';
  }

  /*TEST-DEV-DEBUT*/
  if (location.hash === "#test") window.__JOK = { state: jokState, maj: jokerMaj, save: jokSave, html: jokHTML };
  /*TEST-DEV-FIN*/
