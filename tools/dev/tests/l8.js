const { chromium } = require('playwright');
(async () => { const S = process.argv[2], tag = process.argv[3] || 'avant'; const b = await chromium.launch();
  for (const [vw, vh, nm] of [[400, 860, 'tel'], [1280, 800, 'pc']]) {
  const p = await b.newPage({ viewport: { width: vw, height: vh } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  async function ouvrir(c, mode) { await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="' + c + '"]'); await p.click('[data-mode="' + (mode || 'libre') + '"]'); await p.waitForSelector('.carte-svg path'); await p.waitForTimeout(400); }
  for (const c of ['monde', 'oceanie', 'continents', 'europe', 'fr-departements']) {
    await ouvrir(c); await p.screenshot({ path: `${S}/l8-${tag}-${nm}-${c}.png` });
    const vis = await p.evaluate(() => { const r = document.querySelector('.carte-svg').getBoundingClientRect(); const ids = ['JPN', 'NZL', 'AUS', 'FJI', 'KAM', 'RUS']; const o = {}; ids.forEach(i => { const e = document.querySelector('.carte-svg path[data-id="' + i + '"]'); if (e) { const q = e.getBoundingClientRect(); o[i] = Math.round(q.right) <= Math.round(r.right) + 1 && q.left >= r.left - 1 ? 'entier' : 'coupé'; } }); return o; });
    console.log(nm, c, JSON.stringify(vis));
  }
  console.log('errs', errs); await p.close(); }
  await b.close(); })();
