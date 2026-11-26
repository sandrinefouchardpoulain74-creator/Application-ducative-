const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 }, colorScheme: 'light' });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.addInitScript(() => { if (!localStorage.getItem('jeux-profil')) localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  const tap = id => p.evaluate(id => { const el = document.querySelector('.carte-svg .lh[data-id="' + id + '"], .carte-svg path[data-id="' + id + '"], .carte-svg circle.hit[data-id="' + id + '"]'); const o = { bubbles: true, pointerId: 1, clientX: 5, clientY: 5 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); }, id);
  const cons = async () => (await p.textContent('#carteConsigne')).trim();
  const info = async () => (await p.textContent('#carteInfo')).trim();
  const fs = require('fs'), src = fs.readFileSync('/home/user/Application-ducative-/src/data/zz-cartes-pays.js', 'utf8');
  const NOM = {}; src.split('`')[1].split('\n').forEach(l => { const q = l.split('|'); NOM[q[1]] = q[0]; });
  const CO = { 'Afrique': 'AFRIQUE', 'Amérique': 'AMERIQUE', 'Antarctique': 'ANTARCTIQUE', 'Asie': 'ASIE', 'Europe': 'EUROPE', 'Océanie': 'OCEANIE', 'océan Pacifique': 'PACIFIQUE', 'océan Atlantique': 'ATLANTIQUE', 'océan Indien': 'INDIEN', 'océan Arctique': 'ARCTIQUE', 'océan Austral': 'AUSTRAL' };
  Object.assign(NOM, CO);
  async function ouvrir(carte) { await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="' + carte + '"]'); }
  async function start(carte, mode, prefs) {
    await ouvrir(carte); for (const [k, v] of prefs || []) await p.click('[data-pk="' + k + '"][data-pv="' + v + '"]');
    await p.click('[data-mode="' + mode + '"]'); await p.waitForSelector('.carte-svg path'); await p.waitForTimeout(250);
  }
  await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")');
  console.log('cartes :', await p.$$eval('[data-carte] b', x => x.map(e => e.textContent).join(' | ')));
  await p.screenshot({ path: S + '/c9-choix.png', fullPage: true });
  for (const c of ['europe', 'ue', 'afrique', 'asie', 'ameriques', 'oceanie', 'continents']) {
    await start(c, 'trouve', [['n', 10]]);
    const nj = await p.$$eval('.carte-svg .t.j', x => new Set(x.map(e => e.dataset.id)).size);
    let fautes = 0;
    for (let k = 0; k < 10; k++) {
      const t = await cons(); if (!t.startsWith('Trouve : ')) break;
      const id = NOM[t.slice(9)]; if (!id) { console.log('nom inconnu', t); break; }
      if (k === 0 && c === 'europe') { await tap(id === 'FRA' ? 'DEU' : 'FRA'); fautes++; await p.waitForTimeout(100); }
      await tap(id); await p.waitForTimeout(1000);
    }
    await p.waitForTimeout(300);
    console.log(c, 'jouables', nj, '|', await cons(), '|', (await info()).slice(0, 160));
    if (c === 'europe') await p.screenshot({ path: S + '/c10-fin-europe.png' });
    if (c === 'continents') await p.screenshot({ path: S + '/c11-continents.png' });
  }
  await start('europe', 'trouve', [['n', 10]]); await p.screenshot({ path: S + '/c12-europe-jeu.png' });
  await ouvrir('europe'); console.log('records europe :', await p.$$eval('[data-mode] .cc-cl', x => x.map(e => e.textContent).join(' | ')));
  await start('continents', 'quel', [['n', 0], ['quel', 'qcm']]); console.log('quel continents :', await cons(), '|', await p.textContent('.ci-choix'));
  await start('oceanie', 'libre'); await tap('FJI'); await p.waitForTimeout(150); console.log('libre Fidji :', await info());
  await p.click('.tab[data-tab="progres"]').catch(() => {}); await p.waitForTimeout(200);
  const pg = await p.evaluate(() => { const h = [...document.querySelectorAll('h2')].find(x => x.textContent === 'Cartes'); return h ? h.parentElement.innerText : 'pas de section'; });
  console.log('Progrès :', pg.replace(/\n+/g, ' / '));
  console.log('badges :', await p.$$eval('.bdg', x => x.filter(e => /Carto|Europe|monde|départements|sans faute/i.test(e.innerText)).map(e => e.innerText.replace(/\n/g, ' ')).join(' | ')));
  await p.screenshot({ path: S + '/c13-progres.png', fullPage: true });
  const sc = await p.evaluate(() => localStorage.getItem('jeux-cartes-scores')); console.log('stockage :', sc.slice(0, 200));
  const srsK = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('jeux-entrainement-progression') || '{}')).filter(k => k.startsWith('carte:')).length); console.log('clés SRS carte :', srsK);
  console.log('ERRORS', errs); await b.close(); })();
