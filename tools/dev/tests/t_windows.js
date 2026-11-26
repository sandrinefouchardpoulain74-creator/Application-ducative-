// Onglet École sous Windows : window.__TAURI__.core.invoke simulé (requêtes par Node, coffre en mémoire) -> serveur de démonstration
const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1100, height: 760 } }); const errs = [], appels = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.exposeFunction('__inv', async (cmd, a) => { appels.push(cmd);
    if (cmd === 'requete') { const r = await fetch(a.url, { method: a.methode, headers: JSON.parse(a.entetes), body: a.methode === 'POST' ? a.corps : undefined, redirect: a.suivre ? 'follow' : 'manual' });
      const hs = {}; r.headers.forEach((v, k) => { hs[k] = v; }); const sc = r.headers.getSetCookie(); if (sc.length) hs['set-cookie'] = sc.join(', ');
      return { statut: r.status, entetes: JSON.stringify(hs), corps: await r.text() }; }
    return null; });
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); const disque = JSON.parse(sessionStorage.getItem('disque') || '{}'); const ecrire = () => sessionStorage.setItem('disque', JSON.stringify(disque));
    window.__TAURI__ = { core: { invoke: (cmd, a) => cmd === 'coffre_lire_tout' ? Promise.resolve(Object.assign({}, disque)) : cmd === 'coffre_sauver' ? (disque[a.nom] = a.valeur, ecrire(), Promise.resolve()) : cmd === 'coffre_effacer' ? (Object.keys(disque).forEach(k => delete disque[k]), Promise.resolve()) : window.__inv(cmd, a) } };
    window.__TAURI_INTERNALS__ = {}; window.__disque = disque; });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecGo');
  console.log('QR code proposé :', !!(await p.$('#ecQr')), '| « Autour de moi » :', !!(await p.$('#ecPos')));
  await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/'); await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
  await p.waitForSelector('.ec-gen', { timeout: 120000 }); console.log('connecté :', (await p.textContent('.ec-compte b')), '| prochain cours :', (await p.textContent('.ec-auj')).replace(/\s+/g, ' ').slice(0, 90));
  console.log('coffre sur le disque :', await p.evaluate(() => Object.keys(window.__disque).join(', ')), '| notifications proposées :', !!(await p.$('#ecNotifOn')));
  await p.screenshot({ path: S + '/e6-windows.png' });
  // nouvelle ouverture de l'appli : coffre relu au démarrage
  await p.reload(); await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('.ec-compte', { timeout: 60000 }); console.log('après redémarrage :', await p.textContent('.ec-compte b'));
  const ap = await p.$eval('.tab[data-tab="ecole"]', () => 1); await p.click('.js-settings >> nth=0').catch(() => p.evaluate(() => document.querySelector('.js-settings').click())); await p.waitForTimeout(300);
  console.log('À propos :', (await p.textContent('.about')).match(/Application Windows|Version web/)[0], '| réglages École (notifs Android) :', !!(await p.$('#enOn')));
  console.log('commandes appelées :', [...new Set(appels)].join(', '), '| ERRORS', errs); await b.close(); })();
