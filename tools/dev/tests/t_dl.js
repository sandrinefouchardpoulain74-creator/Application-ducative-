const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const S = process.argv[2];
  for (const [w, h, sch, n] of [[390, 844, 'light', 'tel'], [1100, 760, 'dark', 'pc']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: sch }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///home/user/Application-ducative-/site/telecharger.html');
    const sw = await p.evaluate(() => document.documentElement.scrollWidth); console.log(n, 'largeur', sw, '/', w, 'liens', await p.$$eval('a.btn', a => a.map(x => x.getAttribute('href').split('/').pop()).join(', ')), errs);
    await p.screenshot({ path: S + '/l8-telecharger-' + n + '.png', fullPage: true }); await p.close(); }
  await b.close(); })();
