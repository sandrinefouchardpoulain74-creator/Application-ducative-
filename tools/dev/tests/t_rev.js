const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="revision"]'); await p.waitForTimeout(200);
  await p.selectOption('#rvN', '6e'); await p.waitForTimeout(200);
  await p.fill('#rvTxt', process.argv[3] || 'fractions, nombres décimaux, capitales d\'Europe, normes');
  await p.click('[data-rn="20"]'); await p.click('#rvGo');
  await p.waitForSelector('.rv-trouve', { timeout: 30000 });
  console.log((await p.textContent('.rv-trouve')).replace(/\s+/g, ' ').slice(0, 700));
  await p.screenshot({ path: S + '/l9-trouve.png', fullPage: true });
  if (await p.$('#rvStart')) {
    await p.click('#rvStart'); const ds = [];
    for (let k = 0; k < 40; k++) {
      if (!(await p.$('.opt'))) break;
      ds.push(await p.$eval('.pill', e => e.textContent));
      await p.click('.opt >> nth=' + (k % 2)); await p.click('#nextBtn');
    }
    console.log('difficultés :', ds.join(' > '));
    console.log((await p.textContent('#cpScreen')).replace(/\s+/g, ' ').slice(0, 500));
    await p.screenshot({ path: S + '/l9-bilan.png', fullPage: true });
    const f = await p.$('.rv-fiche'); if (f) { await f.click(); await p.waitForTimeout(300); console.log('fiche ouverte :', (await p.textContent('body')).includes('Passer le test')); }
    await p.click('.tab[data-tab="revision"]').catch(() => {}); await p.waitForTimeout(200);
    if (!(await p.$('#rvMes'))) { await p.goBack().catch(() => {}); }
    console.log('Mes révisions :', (await p.textContent('#rvMes').catch(() => '?')).replace(/\s+/g, ' ').slice(0, 200));
  }
  console.log('ERRORS', errs); await b.close(); })();
