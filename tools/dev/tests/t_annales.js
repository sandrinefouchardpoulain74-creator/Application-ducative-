// Annales Brevet/Bac : liste par examen avec source officielle, lancement d'un sujet, bilan noté /20.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', JSON.stringify('3e')); });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };

  await p.goto('file:///home/user/Application-ducative-/index.html');
  await p.click('.tab[data-tab="revision"]'); await p.waitForSelector('#rvAnnales', { timeout: 60000 });
  await p.click('#rvAnnales'); await p.waitForSelector('[data-an]', { timeout: 20000 });
  const liste = await p.evaluate(() => ({ n: document.querySelectorAll('[data-an]').length, brevet: /Brevet/.test(document.body.textContent), bac: /Bac/.test(document.body.textContent), src: /éduscol|Éducation nationale/.test(document.body.textContent) }));
  dire('Liste des annales (plusieurs sujets, Brevet + Bac)', liste.n >= 6 && liste.brevet && liste.bac, JSON.stringify(liste));
  dire('Source officielle indiquée', liste.src);

  await p.click('[data-an]');
  await p.waitForSelector('.opt', { timeout: 20000 });
  dire('Un sujet lance un test', true);
  for (let i = 0; i < 40; i++) {
    if (await p.$('#anBack')) break;
    const opt = await p.$('.opt'); if (!opt) break;
    await opt.click().catch(() => {}); await p.waitForTimeout(60);
    const c = await p.$('#tAct button'); if (c) await c.click().catch(() => {}); await p.waitForTimeout(60);
  }
  await p.waitForSelector('#anBack', { timeout: 30000 });
  dire('Bilan noté sur 20', /\/ 20/.test(await p.evaluate(() => document.body.textContent)));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
