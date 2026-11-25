const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const res = [];
  for (let k = 0; k < 2; k++) {
    const ctx = await b.newContext({ viewport: { width: 400, height: 860 } }); const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
    await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
    const t0 = Date.now(); await p.goto('file:///home/user/Application-ducative-/index.html', { waitUntil: 'commit' });
    await p.waitForFunction(() => { const h = document.querySelector('#homeBody'); return document.readyState !== 'loading' && h && h.offsetParent !== null; }, null, { timeout: 60000 }).catch(() => {});
    const t1 = Date.now() - t0;
    const nav = await p.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
    res.push({ visible: t1, ...nav }); await ctx.close();
  }
  console.log(JSON.stringify(res)); await b.close(); })();
