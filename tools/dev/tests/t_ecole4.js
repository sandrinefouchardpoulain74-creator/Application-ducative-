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
  await p.waitForSelector('.ec-vie, .ec-menu', { timeout: 120000 }); await p.waitForTimeout(500);
  console.log('vie scolaire :', (await p.textContent('.ec-vie')).replace(/\s+/g, ' ').trim().slice(0, 220));
  console.log('cantine :', (await p.textContent('.ec-menu')).replace(/\s+/g, ' ').trim().slice(0, 200));
  console.log('séances gardées :', await p.evaluate(() => (window.__ECO.ECO.cache.contenus || []).length), '| maths :', await p.evaluate(() => (window.__ECO.ECO.cache.contenus || []).filter(x => /MATH/.test(x.m)).slice(0, 2).map(x => x.t.slice(0, 80)).join(' / ')));
  // évaluation simulée : un cours « évaluation » en maths dans 2 jours + un devoir « Contrôle » en histoire-géo
  await p.evaluate(() => { const E = window.__ECO.ECO, n = Date.now(); E.cache.cours.push({ d: n + 2 * 864e5, f: n + 2 * 864e5 + 36e5, m: 'MATHÉMATIQUES', s: '207', p: 'PROFESSEUR M.', c: '#FF8040', a: false, st: '', t: true, x: false });
    E.cache.devoirs.push({ id: 'x', m: 'HISTOIRE-GÉOGRAPHIE', c: '#2ED1E8', t: 'Contrôle sur la Première Guerre mondiale', fait: false, pour: n + 3 * 864e5, pj: 0 }); window.__ECO.peindre(); });
  console.log('évaluations :', (await p.textContent('.ec-eval')).replace(/\s+/g, ' ').trim(), '|', await p.$$eval('.ec-eval', l => l.length));
  await p.$eval('.ec-eval', e => e.scrollIntoView()); await p.screenshot({ path: S + '/e4-evaluations.png' });
  await p.click('[data-rev="0"]'); await p.waitForSelector('.rv-trouve', { timeout: 60000 });
  console.log('Réviser maths ->', await p.textContent('#cpTitle').catch(() => ''), '| classe', await p.inputValue('#scN'), '| matière', await p.inputValue('#scM'), '|', (await p.textContent('.rv-trouve')).replace(/\s+/g, ' ').trim().slice(0, 260));
  await p.screenshot({ path: S + '/e4-reviser.png', fullPage: true });
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('[data-rev="1"]'); await p.click('[data-rev="1"]'); await p.waitForSelector('.rv-trouve', { timeout: 60000 });
  console.log('Réviser histoire-géo ->', await p.inputValue('#scM'), '|', (await p.textContent('.rv-trouve')).replace(/\s+/g, ' ').trim().slice(0, 260));
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('.ec-vie'); await p.$eval('.ec-vie', e => e.scrollIntoView()); await p.screenshot({ path: S + '/e4-vie.png' });
  console.log('ERRORS', errs); await b.close(); })();
