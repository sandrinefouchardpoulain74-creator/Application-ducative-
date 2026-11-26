const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 }, colorScheme: 'light', hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="jeux"]'); await p.waitForTimeout(200);
  await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.waitForTimeout(200);
  const S = process.argv[2];
  await p.screenshot({ path: S + '/c1-choix.png' });
  await p.click('[data-carte="monde"]'); await p.click('[data-mode="libre"]'); await p.waitForSelector('.carte-svg path[data-id="FRA"]');
  await p.waitForTimeout(300);
  // clic sur la France
  const box = await p.locator('path[data-id="FRA"]').boundingBox(); console.log('FRA box', JSON.stringify(box));
  await p.evaluate(() => { const el = document.querySelector('path[data-id="BRA"]'); const r = el.getBoundingClientRect(); window.__bra = [r.x + r.width / 2, r.y + r.height / 2]; });
  const bra = await p.evaluate(() => window.__bra);
  await p.mouse.click(bra[0], bra[1]); await p.waitForTimeout(200);
  console.log('info après clic Brésil :', (await p.textContent('#carteInfo')).trim());
  // zoom molette sur l'Europe
  const fr = await p.evaluate(() => { const r = document.querySelector('path[data-id="FRA"]').getBoundingClientRect(); return [r.x + r.width * 0.75, r.y + r.height * 0.25]; });
  await p.mouse.move(fr[0], fr[1]); for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -300); await p.waitForTimeout(30); }
  await p.waitForTimeout(200);
  const mc = await p.evaluate(() => { const c = document.querySelector('circle[data-id="MCO"]'); const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, +c.getAttribute('r')]; });
  console.log('cercle Monaco r =', mc[2]);
  await p.mouse.click(mc[0], mc[1]); await p.waitForTimeout(150);
  console.log('info clic Monaco :', (await p.textContent('#carteInfo')).trim());
  await p.screenshot({ path: S + '/c2-zoom.png' });
  // glisser
  const before = await p.getAttribute('.vp', 'transform');
  await p.mouse.move(200, 400); await p.mouse.down(); await p.mouse.move(120, 380, { steps: 5 }); await p.mouse.up();
  console.log('glisser change la vue :', before !== await p.getAttribute('.vp', 'transform'));
  // pincer (2 doigts) via CDP
  await p.click('#cz-zero'); await p.waitForTimeout(100);
  const cdp = await p.context().newCDPSession(p);
  const t0 = await p.getAttribute('.vp', 'transform');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 400, id: 1 }, { x: 220, y: 400, id: 2 }] });
  for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 180 - i * 15, y: 400, id: 1 }, { x: 220 + i * 15, y: 400, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await p.waitForTimeout(100);
  console.log('pincer :', t0, '->', await p.getAttribute('.vp', 'transform'));
  // clavier
  await p.click('#cz-zero'); await p.focus('.carte-svg'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
  console.log('clavier :', (await p.textContent('#carteConsigne')).trim(), '|', (await p.textContent('#carteInfo')).trim().slice(0, 60));
  // page Géographie
  await p.click('.tab[data-tab="matieres"]'); await p.waitForTimeout(150); await p.click('[data-m="geographie"]'); await p.waitForTimeout(150);
  console.log('bouton Cartes sur Géographie :', await p.isVisible('#mCartes'));
  // dark mode screenshot of map
  await p.emulateMedia({ colorScheme: 'dark' }); await p.click('#mCartes'); await p.click('[data-carte="monde"]'); await p.click('[data-mode="libre"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: S + '/c3-sombre.png' });
  console.log('ERRORS', errs); await b.close(); })();
