// Niveaux & XP : XP calculée depuis la progression DÉJÀ enregistrée (rétroactive), barre sur l'accueil et dans Progrès.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('6e'));
    localStorage.setItem('jeux-compteurs', JSON.stringify({ tests: 5, sansFaute: 2, cartesParties: 3, series: 4 }));
    localStorage.setItem('jeux-jours-actifs', JSON.stringify(['2026-11-20', '2026-11-21']));
    localStorage.setItem('jeux-examens', JSON.stringify([{ date: 1700000000000, niv: '6e', mids: ['maths'], n: 10, note: 12, duree: 30, parChap: [] }]));
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  // XP attendue = 5*20 + 2*15 + 3*10 + 4*8 + 2*12 + 1*25 = 241  → niveau 2 (seuils 100 puis 150)
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('.xp-card', { timeout: 60000 });
  const home = await p.textContent('.xp-card');
  dire('Barre d\'XP sur l\'accueil', true);
  dire('XP rétroactive calculée depuis l\'existant (241 XP)', /241\s*XP/.test(home), home.replace(/\s+/g, ' ').trim());
  dire('Niveau déduit de l\'XP (Niveau 2)', /Niveau\s*2/.test(home), home.replace(/\s+/g, ' ').trim());

  await p.click('.tab[data-tab="progres"]'); await p.waitForSelector('.kpis', { timeout: 20000 });
  const dansProgres = await p.evaluate(() => { const k = document.querySelector('.kpis'); return !!(k && k.parentElement.querySelector('.xp-card')); });
  dire('Barre d\'XP aussi dans Progrès', dansProgres);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
