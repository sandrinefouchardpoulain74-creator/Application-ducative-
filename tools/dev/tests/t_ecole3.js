const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 860 }, hasTouch: true }); const p = await ctx.newPage();
  const errs = [], hosts = new Set(); let horsLigne = false; p.on('pageerror', e => errs.push(e.message));
  await p.exposeFunction('__nodeFetch', async (id, m, url, h, body, follow) => {
    const host = new URL(url).host; hosts.add(host);
    if (horsLigne) return [id, 0, '{}', '', 'réseau indisponible'];
    if (host === 'geo.api.gouv.fr') return [id, 200, '{}', JSON.stringify([{ nom: 'Marseille', centre: { type: 'Point', coordinates: [5.3698, 43.2965] }, codesPostaux: ['13001'] }]), null];   // simulé (service bloqué ici)
    try { const r = await fetch(url, { method: m, headers: JSON.parse(h), body: m === 'POST' ? body : undefined, redirect: follow ? 'follow' : 'manual' });
      const hs = {}; r.headers.forEach((v, k) => { hs[k] = v; }); const sc = r.headers.getSetCookie(); if (sc.length) hs['set-cookie'] = sc.join(', ');
      return [id, r.status, JSON.stringify(hs), await r.text(), null]; } catch (e) { return [id, 0, '{}', '', 'réseau indisponible']; } });
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); const coffre = {};
    window.AndroidEcole = { requete: (id, m, u, h, c, f) => window.__nodeFetch(id, m, u, h, c, f).then(a => window.__ecoleRetour(...a)), position: id => setTimeout(() => window.__posRetour(id, 43.2965, 5.3698, null), 50),
      coffreDisponible: () => true, sauver: (k, v) => { coffre[k] = v; return true; }, lire: k => coffre[k] || '', effacerTout: () => { for (const k in coffre) delete coffre[k]; } }; window.__coffre = coffre; });
  await p.goto('file:///home/user/Application-ducative-/index.html#test'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecGo');
  await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/'); await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
  await p.waitForSelector('.ec-dv, .ec-gen', { timeout: 120000 }); await p.waitForTimeout(500);
  console.log('devoirs :', (await p.textContent('.ec-devoirs-titre')), '|', (await p.$$eval('.ec-dv', l => l.map(x => x.querySelector('b').textContent + ' (' + x.querySelector('small').textContent + ')').slice(0, 3).join(' ; '))));
  await p.click('.ec-dv input'); await p.waitForTimeout(1500); console.log('après cocher :', await p.textContent('.ec-devoirs-titre'), '| coché gardé :', await p.evaluate(() => window.__ECO.ECO.cache.devoirs.some(d => d.fait)));
  console.log('notes :', (await p.textContent('.ec-gen')).replace(/\s+/g, ' ').trim().slice(0, 160));
  await p.$eval('.ec-gen', e => e.scrollIntoView()); await p.screenshot({ path: S + '/e3-notes.png', fullPage: true });
  const t1 = await p.$('[data-per="Trimestre 1"]'); if (t1) { await t1.click(); await p.waitForFunction(() => /Trimestre 1/.test(document.querySelector('h2.eyebrow:not(.ec-devoirs-titre)') && [...document.querySelectorAll('h2.eyebrow')].map(h => h.textContent).join()), null, { timeout: 60000 });
    console.log('Trimestre 1 :', (await p.textContent('.ec-gen')).replace(/\s+/g, ' ').trim().slice(0, 140), '| notes listées', await p.$$eval('.ec-note', l => l.length), '| matières', await p.$$eval('.ec-mat', l => l.length)); }
  await p.screenshot({ path: S + '/e3-tout.png', fullPage: true });
  // décocher pour remettre le serveur de démonstration dans son état
  await p.click('.ec-dv input:checked').catch(() => {}); await p.waitForTimeout(1500);
  console.log('ERRORS', errs); await b.close(); })();
