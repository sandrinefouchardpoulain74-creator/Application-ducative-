// Accessibilité (point 7) : police OpenDyslexic embarquée + thème « lecture facile », mémorisés et appliqués partout.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', JSON.stringify('6e')); });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };

  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('.js-settings', { timeout: 60000 });
  await p.click('.js-settings');
  await p.waitForSelector('[data-set="police"]', { timeout: 20000 });
  dire('Réglages › Affichage : options Police et Lecture facile', !!(await p.$('[data-set="police"][data-v="dys"]')) && !!(await p.$('[data-set="lecture"]')));

  await p.click('[data-set="police"][data-v="dys"]');
  await p.waitForTimeout(150);
  const dys = await p.evaluate(() => ({ cls: document.documentElement.classList.contains('police-dys'), ff: getComputedStyle(document.body).fontFamily }));
  dire('Police dyslexie appliquée (classe + font-family)', dys.cls && /opendyslexic/i.test(dys.ff), dys.ff);
  // le fichier de police est embarqué (chargé localement, pas depuis Internet)
  const chargee = await p.evaluate(async () => { try { await document.fonts.load('16px OpenDyslexic'); return document.fonts.check('16px OpenDyslexic'); } catch (e) { return false; } });
  dire('Fichier OpenDyslexic embarqué et chargé (hors ligne)', chargee === true);

  await p.click('[data-set="lecture"][data-v="1"]');
  await p.waitForTimeout(100);
  dire('Thème « lecture facile » appliqué', await p.evaluate(() => document.documentElement.classList.contains('lecture-facile')));

  // mémorisé : au rechargement, les choix sont réappliqués (et présents dans l'export via les réglages)
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('.js-settings', { timeout: 20000 });
  const persist = await p.evaluate(() => ({ dys: document.documentElement.classList.contains('police-dys'), lf: document.documentElement.classList.contains('lecture-facile'), reg: (JSON.parse(localStorage.getItem('jeux-reglages') || '{}')) }));
  dire('Choix mémorisés et réappliqués au démarrage', persist.dys && persist.lf, JSON.stringify({ dys: persist.dys, lf: persist.lf }));
  dire('Réglages police/lecture présents (donc dans l\'export)', persist.reg.police === 'dys' && persist.reg.lecture === true, JSON.stringify(persist.reg));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
