const { chromium, devices } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch();
  for (const [nom, opt] of [['pc', { viewport: { width: 1200, height: 800 } }], ['android', devices['Pixel 7']], ['iphone', Object.assign({}, devices['iPhone 13'], { defaultBrowserType: undefined })]]) {
    const ctx = await b.newContext(opt); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file:///home/user/Application-ducative-/page/index.html');
    const vis = async s => p.isVisible(s);
    console.log(nom, '| bouton Windows', await vis('#surPC'), '| Android', await vis('#surAndroid'), '| lien PC', await vis('#versPC'), '| iPhone', await vis('#iphone'), '| largeur', await p.evaluate(() => document.documentElement.scrollWidth), errs);
    await p.screenshot({ path: S + '/dl-' + nom + '.png', fullPage: true }); await ctx.close(); }
  await b.close(); })();
