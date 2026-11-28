const { chromium } = require('playwright');
const setLS = (p, obj) => p.evaluate(o => { for (const k in o) localStorage.setItem(k, JSON.stringify(o[k])); }, obj);
(async () => { const b = await chromium.launch(); const errs = [];
  // Appareil A
  const A = await b.newPage(); A.on('pageerror', e => errs.push('A:' + e.message));
  await A.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true, prenom: 'Lina', depuis: 1000 })));
  await A.goto('file:///home/user/Application-ducative-/index.html#test'); await A.waitForTimeout(300);
  await setLS(A, { 'jeux-jours-actifs': ['2026-11-01','2026-11-02'], 'jeux-tests-meilleurs-scores': { 'maths|3e|Pythagore': 12 }, 'jeux-cartes-scores': { b: { 'europe|trouve|': { p: 80, t: 5000, n: 1, d: 1 } }, ok: { pays: ['FRA','DEU'] }, parties: 3, parfait: 0, v: 2 }, 'jeux-mes-revisions': [{ cle: 'x', titre: 'Frac', date: 100 }] });
  await A.evaluate(() => { for (let i=0;i<5;i++) window.__SAUV.bump('tests'); }); // appareil A : 5 tests
  const fichierA = await A.evaluate(() => JSON.stringify(window.__SAUV.donnees()));
  const devA = JSON.parse(fichierA).dev; console.log('A exporté : jours', JSON.parse(fichierA).data['jeux-jours-actifs'], '| compteur tests', JSON.parse(fichierA).data['jeux-compteurs']);
  // Appareil B
  const B = await b.newPage(); B.on('pageerror', e => errs.push('B:' + e.message));
  await B.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true, prenom: 'Léo', depuis: 2000 })));
  await B.goto('file:///home/user/Application-ducative-/index.html#test'); await B.waitForTimeout(300);
  await setLS(B, { 'jeux-jours-actifs': ['2026-11-02','2026-11-03'], 'jeux-tests-meilleurs-scores': { 'maths|3e|Pythagore': 8, 'francais|6e|Verbe': 15 }, 'jeux-cartes-scores': { b: { 'europe|trouve|': { p: 90, t: 9000, n: 1, d: 2 } }, ok: { pays: ['DEU','ESP'] }, parties: 2, parfait: 1, v: 2 }, 'jeux-mes-revisions': [{ cle: 'x', titre: 'Fractions (maj)', date: 500 }] });
  await B.evaluate(() => { for (let i=0;i<3;i++) window.__SAUV.bump('tests'); }); // appareil B : 3 tests
  await B.evaluate(f => window.__SAUV.importer(JSON.parse(f)), fichierA);
  const res = await B.evaluate(() => ({ jours: JSON.parse(localStorage['jeux-jours-actifs']), score: JSON.parse(localStorage['jeux-tests-meilleurs-scores']), cartes: JSON.parse(localStorage['jeux-cartes-scores']), rev: JSON.parse(localStorage['jeux-mes-revisions']), total: window.__SAUV.total().tests }));
  console.log('jours fusionnés :', res.jours);
  console.log('scores max :', res.score);
  console.log('cartes b (max p) :', res.cartes.b['europe|trouve|'].p, '| ok pays (réunion) :', res.cartes.ok.pays.sort().join(','), '| parties/parfait :', res.cartes.parties, res.cartes.parfait);
  console.log('révisions (plus récente) :', res.rev.map(r=>r.titre+'@'+r.date).join(' ; '));
  console.log('compteur tests total (B=3 + A=5) :', res.total);
  await B.evaluate(f => window.__SAUV.importer(JSON.parse(f)), fichierA); // ré-import : pas de double comptage
  console.log('compteur tests après ré-import (doit rester 8) :', await B.evaluate(() => window.__SAUV.total().tests));
  // QR
  await B.goto('file:///home/user/Application-ducative-/index.html'); await B.waitForTimeout(200);
  await B.click('.js-settings').catch(()=>B.evaluate(()=>document.querySelector('.js-settings').click())); await B.waitForTimeout(300);
  await B.click('#setSauv'); await B.waitForSelector('#svExp');
  await B.waitForFunction(() => { const q=document.querySelector('#svQrImg svg'); return q || document.querySelector('#svQr .muted'); }, null, { timeout: 8000 });
  console.log('QR affiché ?', await B.evaluate(() => !!document.querySelector('#svQrImg svg')), '| ou message trop grand :', await B.evaluate(() => (document.querySelector('#svQr') || {}).textContent.includes('Trop de données')));
  console.log('ERRORS', errs); await b.close(); })();
