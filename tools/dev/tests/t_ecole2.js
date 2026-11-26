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
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecPos');
  await p.click('#ecPos'); await p.waitForSelector('.ec-etabs li', { timeout: 30000 }); console.log('autour de moi :', await p.$$eval('.ec-etabs li', l => l.length), 'établissements ; 1er :', (await p.textContent('.ec-etabs li')).replace(/\s+/g, ' ').trim());
  await p.fill('#ecVille', 'Marseille'); await p.fill('#ecNomEt', 'thiers'); await p.click('#ecVilleGo'); await p.waitForTimeout(3000);
  console.log('ville + nom « thiers » :', (await p.textContent('#ecListe')).replace(/\s+/g, ' ').trim().slice(0, 160));
  await p.click('.ec-etabs [data-et]').catch(() => {}); console.log('adresse remplie :', await p.inputValue('#ecUrl'));
  await p.screenshot({ path: S + '/e2-recherche.png', fullPage: true });
  await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/'); await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
  await p.waitForSelector('.ec-auj', { timeout: 90000 }); console.log('aujourd\'hui :', (await p.textContent('.ec-auj')).replace(/\s+/g, ' ').trim().slice(0, 260));
  console.log('emploi du temps (jour) :', (await p.textContent('#ecEdt')).replace(/\s+/g, ' ').trim().slice(0, 200));
  await p.screenshot({ path: S + '/e2-aujourdhui.png', fullPage: true });
  const avant = await p.textContent('.ec-nav b'); const box = await (await p.$('#ecEdt')).boundingBox();
  await p.evaluate(([x, y]) => { const el = document.getElementById('ecEdt'); const t = (X) => [new Touch({ identifier: 1, target: el, clientX: X, clientY: y })];
    el.dispatchEvent(new TouchEvent('touchstart', { touches: t(x + 150), changedTouches: t(x + 150), bubbles: true })); el.dispatchEvent(new TouchEvent('touchend', { touches: [], changedTouches: t(x + 20), bubbles: true })); }, [box.x, box.y + 40]);
  await p.waitForTimeout(200); console.log('glisser à gauche :', avant, '→', await p.textContent('.ec-nav b'));
  await p.click('[data-vue="semaine"]'); console.log('semaine :', (await p.textContent('#ecEdt')).replace(/\s+/g, ' ').trim().slice(0, 160)); await p.screenshot({ path: S + '/e2-semaine.png', fullPage: true });
  // mise en évidence : on simule dans le cache un cours annulé, un prof absent et un changement de salle aujourd'hui
  await p.evaluate(() => { const { ECO, vue } = window.__ECO; const n = Date.now(), c = ECO.cache.cours; c.push({ d: n - 36e5, f: n - 18e5, m: 'HISTOIRE-GÉOGRAPHIE', s: '204', p: 'MARTIN A.', c: '#3b82f6', a: true, st: 'Cours annulé', t: false, x: false },
    { d: n + 9e5, f: n + 45e5, m: 'MATHÉMATIQUES', s: '112', p: 'DURAND P.', c: '#16a34a', a: false, st: 'Changement de salle', t: false, x: false }, { d: n + 6e6, f: n + 9e6, m: 'ANGLAIS', s: '8', p: 'SMITH J.', c: '#f59e0b', a: false, st: 'Prof. absent', t: false, x: false }); c.sort((a, b) => a.d - b.d); vue.mode = 'jour'; vue.jour = null; window.__ECO.peindre(); });
  console.log('avec changements :', (await p.textContent('.ec-auj')).replace(/\s+/g, ' ').trim().slice(0, 330)); await p.screenshot({ path: S + '/e2-changements.png', fullPage: true });
  // hors ligne : on rouvre l'onglet sans réseau -> données gardées + message
  horsLigne = true; await p.evaluate(() => { window.__ECO.ECO.session = null; window.__ECO.ECO.cache = null; }); await p.click('.tab[data-tab="home"]'); await p.click('.tab[data-tab="ecole"]'); await p.waitForTimeout(1500);
  console.log('hors ligne :', (await p.textContent('#cpScreen')).replace(/\s+/g, ' ').match(/Dernière synchronisation[^⟳]*|Pronote ne répond pas[^.]*\./g));
  console.log('serveurs :', [...hosts].join(', '), '| ERRORS', errs); await b.close(); })();
