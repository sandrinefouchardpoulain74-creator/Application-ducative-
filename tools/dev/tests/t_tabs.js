const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch();
  for (const w of [320, 360, 400, 1200]) { const p = await b.newPage({ viewport: { width: w, height: 760 } }); await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
    await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
    const r = await p.$$eval('.tabbar .tab', t => [...new Set(t.map(x => Math.round(x.getBoundingClientRect().top)))].length + ' ligne(s) ; libellés coupés : ' + t.filter(x => x.querySelector('span').scrollWidth > x.querySelector('span').clientWidth).length);
    console.log(w + ' px :', r); if (w === 360) await p.screenshot({ path: S + '/e1-onglets-360.png' }); await p.close(); }
  await b.close(); })();
