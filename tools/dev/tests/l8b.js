const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  async function ouvrir(c) { await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="' + c + '"]'); await p.click('[data-mode="libre"]'); await p.waitForSelector('.carte-svg path'); await p.waitForTimeout(400); }
  const nbPts = () => p.$$eval('.carte-svg circle.pt', x => x.filter(e => +e.getAttribute('r') > 0).length);
  await ouvrir('monde'); console.log('monde points visibles :', await nbPts()); await p.screenshot({ path: S + '/l8-apres-monde.png' });
  const tap = id => p.evaluate(id => { const el = document.querySelector('.carte-svg path[data-id="' + id + '"]'); const o = { bubbles: true, pointerId: 1, clientX: 5, clientY: 5 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); }, id);
  await tap('GRL'); await p.waitForTimeout(200); console.log('Groenland :', (await p.textContent('#carteInfo')).trim());
  await p.screenshot({ path: S + '/l8-apres-groenland.png' });
  // zoom Europe : 4 clics sur +
  const box = await p.$('.carte-svg'); const r = await box.boundingBox();
  for (let i = 0; i < 6; i++) { await p.mouse.move(r.x + r.width * 0.53, r.y + r.height * 0.39); await p.mouse.wheel(0, -300); await p.waitForTimeout(120); }
  await p.waitForTimeout(300); console.log('Europe zoomée points visibles :', await nbPts()); await p.screenshot({ path: S + '/l8-apres-europe-zoom.png' });
  await ouvrir('oceanie'); await p.screenshot({ path: S + '/l8-apres-oceanie.png' });
  await ouvrir('fr-departements'); await p.screenshot({ path: S + '/l8-apres-departements.png' });
  await ouvrir('continents'); await p.screenshot({ path: S + '/l8-apres-continents.png' });
  console.log('errs', errs); await b.close(); })();
