const { chromium } = require('playwright');
(async () => { const b = await chromium.launch();
  for (const w of [320, 360, 412, 1200]) { const p = await b.newPage({ viewport: { width: w, height: 760 } }); await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
    await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
    const r = await p.evaluate(() => { const tb = document.querySelector('.tabbar'); const tabs = [...document.querySelectorAll('.tabbar .tab')];
      const rows = new Set(tabs.map(x => Math.round(x.getBoundingClientRect().top))).size;
      const cut = tabs.filter(x => { const s = x.querySelector('span'); return s.scrollWidth > s.clientWidth + 1; }).length;
      const act = tabs.find(x => x.getAttribute('aria-current')); const ic = act && act.querySelector('.ic'); const pil = ic ? Math.round(ic.getBoundingClientRect().width) : 0;
      const over = tb.scrollWidth > tb.clientWidth + 1;
      const tabW = Math.round(tabs[0].getBoundingClientRect().width);
      return { rows, cut, pil, over, barW: Math.round(tb.getBoundingClientRect().width), tabW }; });
    console.log(w + 'px : lignes=' + r.rows + ' libellés coupés=' + r.cut + ' pastille=' + r.pil + 'px (onglet ' + r.tabW + 'px) débordement=' + r.over + ' barre=' + r.barW + 'px');
    await p.close(); }
  await b.close(); })();
