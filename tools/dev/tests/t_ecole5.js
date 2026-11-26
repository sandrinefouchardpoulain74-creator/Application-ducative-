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
      coffreDisponible: () => true, notifier: l => window.__notifs.push(...JSON.parse(l)), planifier: p => { window.__plan = JSON.parse(p); }, synchroFond: a => { window.__fond = a; }, demanderNotif: id => setTimeout(() => window.__notifPerm(id, true), 30), syncTermine: () => { window.__fini = true; }, sauver: (k, v) => { coffre[k] = v; return true; }, lire: k => coffre[k] || '', effacerTout: () => { for (const k in coffre) delete coffre[k]; } }; window.__coffre = coffre; window.__notifs = []; });
  await p.goto('file:///home/user/Application-ducative-/index.html#test'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecGo');
  await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/'); await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
  await p.waitForSelector('#ecNotifOn', { timeout: 120000 }); await p.$eval('#ecNotifOn', e => e.scrollIntoView()); await p.screenshot({ path: S + '/e5-carte.png' });
  await p.click('#ecNotifOn'); await p.waitForTimeout(300);
  const plan = await p.evaluate(() => window.__plan.alarmes); console.log('rappels planifiés :', plan.length, '| synchro de fond :', await p.evaluate(() => window.__fond));
  plan.slice(0, 2).forEach(a => console.log('  ', new Date(a.t).toLocaleString('fr-FR'), '|', a.titre, '|', a.texte.slice(0, 110)));
  // réglages
  await p.click('.js-settings >> nth=0').catch(() => p.evaluate(() => document.querySelector('.js-settings').click())); await p.waitForSelector('#enOn');
  await p.$eval('#enOn', e => e.scrollIntoView()); await p.screenshot({ path: S + '/e5-reglages.png' });
  await p.check('[data-en="avant"]'); await p.fill('#enHeure', '20:30'); await p.dispatchEvent('#enHeure', 'change'); await p.waitForTimeout(200);
  const plan2 = await p.evaluate(() => window.__plan.alarmes); console.log('avec « 10 min avant » + 20:30 :', plan2.length, 'rappels | ex :', plan2.filter(a => /^Dans 10 min/.test(a.titre)).slice(0, 1).map(a => new Date(a.t).toLocaleString('fr-FR') + ' ' + a.titre + ' ' + a.texte).join(''), '| soir :', plan2.filter(a => /^Demain/.test(a.titre)).slice(0, 1).map(a => new Date(a.t).toLocaleTimeString('fr-FR')).join(''));
  // veille d'évaluation
  await p.evaluate(() => { const E = window.__ECO.ECO, n = Date.now(); E.cache.cours.push({ d: n + 2 * 864e5, f: n + 2 * 864e5 + 36e5, m: 'MATHÉMATIQUES', s: '207', p: 'PROF M.', c: '#f80', a: false, st: '', t: true, x: false }); window.__ECO.planifier(); });
  console.log('veille d\'évaluation :', await p.evaluate(() => window.__plan.alarmes.filter(a => /évaluation/.test(a.titre)).map(a => a.titre + ' | bouton : ' + a.bouton + ' | action : ' + a.action.slice(0, 30)).join(' / ')));
  // alertes après synchro
  const al = await p.evaluate(() => { const E = window.__ECO.ECO, avant = JSON.parse(JSON.stringify(E.cache)), apres = JSON.parse(JSON.stringify(E.cache)), n = Date.now();
    const fut = apres.cours.filter(x => x.f > n); fut[0].a = true; fut[0].st = 'Cours annulé'; fut[1].s = 'B12';
    apres.notes.grades.unshift({ m: 'ANGLAIS LV1', d: n, v: 16.5, k: 0, sur: 20, co: 1, moy: 12.4, com: 'Oral', bonus: false, opt: false }); return window.__ECO.alertes(avant, apres); });
  al.forEach(a => console.log('  alerte :', a.titre, '|', a.texte));
  // notification « Réviser » touchée
  await p.evaluate(() => window.__ecoleAction('reviser:MATHÉMATIQUES|' + (Date.now() + 2 * 864e5))); await p.waitForSelector('.rv-trouve', { timeout: 60000 });
  console.log('notification « Réviser » ->', await p.textContent('#cpTitle'), '|', (await p.textContent('.rv-trouve')).replace(/\s+/g, ' ').slice(0, 120));
  // synchronisation invisible (#sync) avec le coffre de cette page
  const coffre = await p.evaluate(() => JSON.stringify(window.__coffre)), reglages = await p.evaluate(() => localStorage.getItem('jeux-ecole-notifs'));
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push('sync: ' + e.message));
  await q.exposeFunction('__nodeFetch2', async (id, m, url, h, body, follow) => { try { const r = await fetch(url, { method: m, headers: JSON.parse(h), body: m === 'POST' ? body : undefined, redirect: follow ? 'follow' : 'manual' });
      const hs = {}; r.headers.forEach((v, k) => { hs[k] = v; }); const sc = r.headers.getSetCookie(); if (sc.length) hs['set-cookie'] = sc.join(', '); return [id, r.status, JSON.stringify(hs), await r.text(), null]; } catch (e) { return [id, 0, '{}', '', 'réseau indisponible']; } });
  await q.addInitScript(([c, rg]) => { localStorage.setItem('jeux-ecole-notifs', rg); const coffre = JSON.parse(c); window.__notifs = [];
    window.AndroidEcole = { requete: (id, m, u, h, cc, f) => window.__nodeFetch2(id, m, u, h, cc, f).then(a => window.__ecoleRetour(...a)), coffreDisponible: () => true, sauver: (k, v) => { coffre[k] = v; return true; }, lire: k => coffre[k] || '',
      effacerTout: () => {}, notifier: l => window.__notifs.push(...JSON.parse(l)), planifier: p => { window.__plan = JSON.parse(p); }, synchroFond: () => {}, demanderNotif: () => {}, syncTermine: () => { window.__fini = Date.now(); } }; }, [coffre, reglages]);
  const t0 = Date.now(); await q.goto('file:///home/user/Application-ducative-/index.html#sync'); await q.waitForFunction(() => window.__fini, null, { timeout: 120000 });
  console.log('synchro invisible : terminée en', Math.round((Date.now() - t0) / 1000), 's | rappels recalculés :', await q.evaluate(() => window.__plan && window.__plan.alarmes.length));
  console.log('ERRORS', errs); await b.close(); })();
