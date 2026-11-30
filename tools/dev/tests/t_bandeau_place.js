// BUG bandeau « cours en cours » : sur petit écran (320 px), pendant un cours, le bandeau est visible et la page
// réserve EXACTEMENT la place qu'il occupe (barre d'onglets + hauteur réelle du bandeau) — rien n'est caché dessous.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 320, height: 568 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('2nde'));
    const coffre = {};
    window.AndroidEcole = { requete: id => window.__ecoleRetour(id, 0, '{}', '', 'x'), coffreDisponible: () => true, lire: k => coffre[k] || '', sauver: (k, v) => { coffre[k] = v; return true; }, effacerTout: () => {} };
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForFunction(() => window.__ECO, null, { timeout: 60000 });

  const r = await p.evaluate(() => {
    const now = Date.now();
    window.__ECO.setCompte({ nom: 'Léa', classe: '2nde 4' });
    // libellé long, pour tester le pire cas sur 320 px
    window.__ECO.setCache({ synchro: now, cours: [{ d: now - 6e5, f: now + 12e5, m: 'SC. ECONO.& SOCIALES', s: 'B204', p: 'M. Durand', a: false, st: '', t: false, x: false }], devoirs: [] });
    window.__ECO.ecBandeauTick();
    const el = document.getElementById('ecBandeau');
    const rect = el.getBoundingClientRect();
    const need = window.innerHeight - rect.top;                 // bande occupée par le bandeau depuis le bas
    const pad = parseFloat(getComputedStyle(document.body).paddingBottom) || 0;
    const tb = document.getElementById('tabbar'), tbH = (tb && !tb.hidden && tb.offsetParent !== null) ? tb.offsetHeight : 0;
    return { visible: !el.hidden, dansEcran: rect.bottom <= window.innerHeight + 1, h: Math.round(rect.height), pad: Math.round(pad), need: Math.round(need), tbH: Math.round(tbH), couvre: pad >= need - 1 };
  });
  dire('Bandeau visible sur 320 px', r.visible);
  dire('Bandeau entièrement dans l\'écran', r.dansEcran, JSON.stringify(r));
  dire('Place réservée ≥ hauteur réelle (barre d\'onglets + bandeau)', r.couvre, 'pad=' + r.pad + ' need=' + r.need + ' bandeau=' + r.h + ' onglets=' + r.tbH);
  dire('Réservation inclut la barre d\'onglets', r.pad >= r.tbH + r.h - 1, 'pad=' + r.pad + ' onglets+bandeau=' + (r.tbH + r.h));

  // Hors cours : la marge est libérée (pas de place réservée inutile)
  const libre = await p.evaluate(() => { window.__ECO.setCache({ cours: [], synchro: Date.now() }); window.__ECO.ecBandeauTick(); return (document.body.style.paddingBottom === '') && document.getElementById('ecBandeau').hidden; });
  dire('Hors cours : marge libérée', libre);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
