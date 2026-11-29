// Séance du jour (accueil) : lance un test depuis les notions ratées, le marque « fait » et l'ajoute à l'export.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true, prenom: 'Léa' }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('6e'));
    localStorage.setItem('jeux-notions-a-revoir', JSON.stringify({ 'maths|6e|Ch|n1': { mid: 'maths', niv: '6e', idx: 0, titre: 'Chapitre test', notion: 'addition', t: Date.now() } }));
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('#seanceBtn', { timeout: 60000 });
  dire('Bouton « Ma séance du jour » présent sur l\'accueil', true);

  await p.click('#seanceBtn');
  await p.waitForSelector('.opt', { timeout: 60000 });
  dire('La séance lance bien un test', true);

  // Répondre jusqu'au bilan (clic 1re option, puis bouton « continuer »)
  for (let i = 0; i < 40; i++) {
    if (await p.$('#rvBack')) break;
    const opt = await p.$('.opt'); if (!opt) break;
    await opt.click().catch(() => {});
    await p.waitForTimeout(80);
    const cont = await p.$('#tAct button'); if (cont) await cont.click().catch(() => {});
    await p.waitForTimeout(80);
  }
  await p.waitForSelector('#rvBack', { timeout: 60000 });
  dire('Bilan de la séance atteint', true);

  // Marquée faite et persistée : on recharge l'accueil → carte « C'est fait », plus de bouton
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('.resume', { timeout: 20000 }).catch(() => {});
  const etat = await p.evaluate(() => ({ fait: !!document.querySelector('.seance-ok'), bouton: !!document.getElementById('seanceBtn') }));
  dire('Séance marquée « faite » sur l\'accueil (persistée)', etat.fait && !etat.bouton, JSON.stringify(etat));

  // Export de progression : la clé de séance est incluse
  const exp = await p.evaluate(() => { try { return window.__SAUV ? window.__SAUV.donnees().data['jeux-seance-jour'] : null; } catch (e) { return 'err'; } });
  dire('Séance incluse dans l\'export de progression', !!exp && /^\d{4}-\d\d-\d\d$/.test(exp), 'valeur=' + exp);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
