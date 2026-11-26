// Onglet École : le pont Android est simulé (les requêtes passent par Node, sans CORS) -> vrai serveur de démonstration Pronote
const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 400, height: 860 } }); const p = await ctx.newPage();
  const errs = [], hosts = new Set(); p.on('pageerror', e => errs.push(e.message));
  await p.exposeFunction('__nodeFetch', async (id, m, url, h, body, follow) => {
    hosts.add(new URL(url).host);
    try { const r = await fetch(url, { method: m, headers: JSON.parse(h), body: m === 'POST' ? body : undefined, redirect: follow ? 'follow' : 'manual' });
      const hs = {}; r.headers.forEach((v, k) => { hs[k] = v; }); const sc = r.headers.getSetCookie(); if (sc.length) hs['set-cookie'] = sc.join(', ');
      return [id, r.status, JSON.stringify(hs), await r.text(), null]; } catch (e) { return [id, 0, '{}', '', 'réseau indisponible']; } });
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); const coffre = {};
    window.AndroidEcole = { requete: (id, m, u, h, c, f) => window.__nodeFetch(id, m, u, h, c, f).then(a => window.__ecoleRetour(...a)),
      coffreDisponible: () => true, sauver: (k, v) => { coffre[k] = v; return true; }, lire: k => coffre[k] || '', effacerTout: () => { for (const k in coffre) delete coffre[k]; } };
    window.__coffre = coffre;
  });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecGo'); await p.screenshot({ path: S + '/e1-connexion.png', fullPage: true });
  await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'mauvais'); await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/eleve.html');
  await p.click('#ecGo'); await p.waitForFunction(() => /incorrect|échoué|introuvable|répond/.test(document.getElementById('ecEtat').textContent), null, { timeout: 60000 });
  console.log('mauvais mot de passe ->', (await p.textContent('#ecEtat')).trim());
  await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
  await p.waitForSelector('.ec-compte', { timeout: 60000 }); console.log('connecté ->', (await p.textContent('.ec-compte')).replace(/\s+/g, ' ').trim());
  const c = await p.evaluate(() => JSON.parse(window.__coffre.compte)); console.log('coffre : jeton', !!c.token, '| identifiant', c.username, '| url', c.url);
  await p.screenshot({ path: S + '/e1-connecte.png', fullPage: true });
  // nouvelle ouverture de l'appli : reconnexion automatique depuis le coffre
  await p.evaluate(() => { ECO.session = null; }).catch(() => {}); await p.click('.tab[data-tab="home"]'); await p.click('.tab[data-tab="ecole"]');
  await p.waitForSelector('.ec-compte', { timeout: 60000 }).then(() => console.log('reconnexion auto : OK')).catch(async () => console.log('reconnexion auto :', (await p.textContent('#cpScreen')).slice(0, 200)));
  p.once('dialog', d => d.accept()); await p.click('#ecOut'); await p.waitForSelector('#ecGo');
  console.log('après « tout effacer » : coffre vide =', await p.evaluate(() => Object.keys(window.__coffre).length === 0));
  // navigateur (sans pont) : message
  const p2 = await ctx.newPage(); await p2.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p2.goto('file:///home/user/Application-ducative-/index.html'); await p2.click('.tab[data-tab="ecole"]'); await p2.waitForTimeout(200);
  console.log('navigateur ->', (await p2.textContent('.ec-info h3')).trim()); await p2.screenshot({ path: S + '/e1-navigateur.png', fullPage: true });
  console.log('serveurs contactés :', [...hosts].join(', '), '| ERRORS', errs); await b.close(); })();
