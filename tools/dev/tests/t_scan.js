const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="revision"]'); await p.click('#rvScan'); await p.waitForTimeout(200);
  await p.selectOption('#scN', process.argv[4] || '6e'); await p.waitForTimeout(200);
  await p.fill('#scTxt', process.argv[3]);
  await p.click('#scGo'); await p.waitForSelector('.rv-trouve', { timeout: 30000 });
  console.log((await p.textContent('.rv-trouve')).replace(/\s+/g, ' ').slice(0, 800));
  await p.screenshot({ path: S + '/l10-scan.png', fullPage: true });
  if (await p.$('#rvStart')) { await p.click('#rvStart'); let k = 0; while (await p.$('.opt')) { await p.click('.opt >> nth=0'); await p.click('#nextBtn'); k++; } console.log('test de', k, 'questions ; bilan :', (await p.textContent('#cpScreen')).replace(/\s+/g, ' ').slice(0, 160)); }
  console.log('ERRORS', errs); await b.close(); })();
