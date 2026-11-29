// Minuteur de révision (Pomodoro) : démarrage, décompte, persistance entre onglets, arrêt, durées réglées + sauvegardées.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', JSON.stringify('6e')); });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };

  await p.goto('file:///home/user/Application-ducative-/index.html');
  await p.click('.tab[data-tab="revision"]'); await p.waitForSelector('#pomoCard', { timeout: 60000 });
  dire('Minuteur présent dans Révision', !!(await p.$('#pomoGo')));
  // Point 8 : fiches Méthodo présentes dans Révision
  const metho = await p.evaluate(() => { const d = [...document.querySelectorAll('.methodo')]; return { n: d.length, dys: d.some(x => /dissertation/i.test(x.textContent)), app: d.some(x => /Apprendre une leçon/i.test(x.textContent)) }; });
  dire('Méthodo : fiches « comment faire » présentes', metho.n >= 5 && metho.app && metho.dys, JSON.stringify(metho));

  // régler la durée de travail et vérifier la sauvegarde dans les réglages
  await p.fill('#pomoT', '30'); await p.$eval('#pomoT', e => e.blur());
  await p.waitForTimeout(100);
  const saved = await p.evaluate(() => { try { return (JSON.parse(localStorage.getItem('jeux-reglages') || '{}')).pomoTravail; } catch (e) { return null; } });
  dire('Durée de travail sauvegardée dans les réglages (export)', saved === 30, 'pomoTravail=' + saved);

  await p.click('#pomoGo');
  await p.waitForSelector('#pomoBar', { state: 'visible', timeout: 10000 });
  const t1 = await p.textContent('#pomoBar');
  dire('Minuteur lancé : pastille « Travail » visible', /Travail/.test(t1), t1);
  await p.waitForTimeout(2300);
  const t2 = await p.textContent('#pomoBar');
  const sec = s => { const m = s.match(/(\d+):(\d\d)/); return m ? +m[1] * 60 + +m[2] : -1; };
  dire('Le décompte avance', sec(t2) >= 0 && sec(t2) < sec(t1), t1 + ' → ' + t2);

  // persiste quand on change d'onglet (continue pendant les exercices)
  await p.click('.tab[data-tab="jeux"]'); await p.waitForTimeout(300);
  dire('Minuteur toujours visible sur un autre onglet', await p.isVisible('#pomoBar'));

  // arrêt
  await p.click('.tab[data-tab="revision"]'); await p.waitForSelector('#pomoStop', { timeout: 10000 });
  await p.click('#pomoStop'); await p.waitForTimeout(200);
  dire('Arrêt : pastille masquée', !(await p.isVisible('#pomoBar')));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
