// Mon carnet d'erreurs : affichage regroupé (matière/chapitre/bonne réponse), « Vider les réussies »,
// « Refaire mes erreurs » et règle « 2 réussites de suite → sort du carnet ».
const { chromium } = require('playwright');
const K = 'jeux-notions-a-revoir';
const E1 = { mid: 'maths', niv: '6e', idx: 0, titre: 'Nombres entiers et décimaux', notion: 'Chiffre des dixièmes', rep: '8', ok: 0 };
const KEY1 = 'maths|6e|Nombres entiers et décimaux|Chiffre des dixièmes';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', JSON.stringify('6e')); });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  const toRevision = async () => { await p.click('.tab[data-tab="revision"]'); await p.waitForSelector('#rvGo', { timeout: 20000 }); };
  const carnetCount = () => p.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('jeux-notions-a-revoir') || '{}')).length; } catch (e) { return -1; } });

  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForSelector('.tab[data-tab="revision"]', { timeout: 60000 });

  // --- A. Affichage + « Vider les réussies » ---
  await p.evaluate(d => localStorage.setItem('jeux-notions-a-revoir', JSON.stringify(d)), {
    'maths|6e|Nombres entiers et décimaux|Chiffre des dixièmes': E1,
    'maths|6e|Nombres entiers et décimaux|Écriture décimale d\'un centième': { mid: 'maths', niv: '6e', idx: 0, titre: 'Nombres entiers et décimaux', notion: "Écriture décimale d'un centième", rep: '0,01', ok: 1 }
  });
  await toRevision();
  const vue = await p.evaluate(() => { const s = document.body.textContent; return { titre: /Mon carnet d'erreurs · 2/.test(s), rep: /Bonne réponse\s*:\s*8/.test(s), revu: /déjà réussie 1 fois/.test(s), boutons: !!document.getElementById('carnetGo') && !!document.getElementById('carnetVider') }; });
  dire('Carnet : regroupe les 2 erreurs avec la bonne réponse', vue.titre && vue.rep, JSON.stringify(vue));
  dire('Carnet : boutons Refaire / Vider présents', vue.boutons);
  dire('Carnet : une erreur déjà réussie est marquée', vue.revu);
  await p.click('#carnetVider');
  await p.waitForSelector('#rvGo', { timeout: 20000 });
  dire('« Vider les réussies » retire l\'erreur déjà réussie (reste 1)', (await carnetCount()) === 1, 'reste ' + (await carnetCount()));

  // --- B. « Refaire mes erreurs » + règle des 2 réussites de suite ---
  await p.evaluate((d) => localStorage.setItem('jeux-notions-a-revoir', JSON.stringify(d)), { 'maths|6e|Nombres entiers et décimaux|Chiffre des dixièmes': E1 });
  await toRevision();
  await p.click('#carnetGo');
  await p.waitForSelector('.opt', { timeout: 60000 });
  dire('« Refaire mes erreurs » lance un test', true);
  const repondre = async () => {
    await p.waitForSelector('.opt', { timeout: 20000 });
    await p.evaluate(() => { const b = [...document.querySelectorAll('.opt')].find(x => x.textContent.trim() === '8'); (b || document.querySelector('.opt')).click(); });
    await p.waitForTimeout(120);
    await p.evaluate(() => { const c = document.querySelector('#tAct button'); if (c) c.click(); });
    await p.waitForSelector('#rvBack', { timeout: 20000 });
  };
  await repondre();
  dire('1re réussite : l\'erreur reste dans le carnet (ok=1)', (await carnetCount()) === 1, 'reste ' + (await carnetCount()));
  await p.click('#rvBack'); await p.waitForSelector('#carnetGo', { timeout: 20000 });
  await p.click('#carnetGo'); await repondre();
  dire('2e réussite de suite : l\'erreur sort du carnet (0)', (await carnetCount()) === 0, 'reste ' + (await carnetCount()));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
