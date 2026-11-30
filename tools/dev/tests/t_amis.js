// Défis entre amis (point 14, option b) : code ami, classement par XP via serveur simulé, défi encodé (pseudo+score+questions).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('6e'));
    localStorage.setItem('jeux-sync', JSON.stringify({ url: 'https://mock.workers.dev', cle: '', on: false }));
    window.__KV = {};
    const vrai = window.fetch.bind(window);
    window.fetch = async (u, opts) => {
      u = String(u); opts = opts || {}; const m = opts.method || 'GET'; const path = u.replace(/^https?:\/\/[^/]+/, '');
      if (/^\/f\//.test(path)) {
        if (m === 'PUT') { window.__KV[path] = opts.body; return new Response('{"ok":true}', { status: 200 }); }
        if (m === 'GET') { const v = window.__KV[path]; return v == null ? new Response('{}', { status: 404 }) : new Response(v, { status: 200 }); }
        if (m === 'DELETE') { delete window.__KV[path]; return new Response('{}', { status: 200 }); }
      }
      return vrai(u, opts);
    };
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForFunction(() => window.__AMIS, null, { timeout: 60000 });

  // 1) Activer + publier mon profil (pseudo + XP seulement)
  const pub = await p.evaluate(async () => {
    const A = window.__AMIS; A.set({ on: true, pseudo: 'Léa74' }); const code = A.monCode(); await A.publier();
    const rec = JSON.parse(window.__KV['/f/' + code] || '{}');
    return { code12: /^[0-9a-f]{12}$/.test(code), pseudo: rec.pseudo === 'Léa74', xp: typeof rec.xp === 'number', pasDeNom: !('nom' in rec) && !('classe' in rec) };
  });
  dire('Code ami à 12 caractères', pub.code12);
  dire('Profil publié = pseudo + XP seulement (pas de nom/classe)', pub.pseudo && pub.xp && pub.pasDeNom, JSON.stringify(pub));

  // 2) Ajouter un ami + classement par XP
  const cl = await p.evaluate(async () => {
    const A = window.__AMIS, amiCode = 'aaaabbbbcccc';
    window.__KV['/f/' + amiCode] = JSON.stringify({ pseudo: 'Max', xp: 999 });
    const err = A.ajouter(amiCode); await A.rafraichir();
    const c = A.classement();
    return { err: err, premier: c[0] && c[0].pseudo, moiPresent: c.some(x => x.moi), maxXp: (A.cfg().liste[0] || {}).xp };
  });
  dire('Ajout d\'un ami par code (sans erreur)', cl.err === '', 'err=' + JSON.stringify(cl.err));
  dire('Classement par XP (Max 999 en tête, moi présent)', cl.premier === 'Max' && cl.moiPresent && cl.maxXp === 999, JSON.stringify(cl));

  // 3) Retrait d'un ami
  const rm = await p.evaluate(() => { const A = window.__AMIS; A.retirer('aaaabbbbcccc'); return A.cfg().liste.length; });
  dire('Retrait d\'un ami', rm === 0, 'reste ' + rm);

  // 4) Me retirer du serveur (DELETE)
  const quit = await p.evaluate(async () => { const A = window.__AMIS; const code = A.monCode(); await A.seRetirer(); return !window.__KV['/f/' + code]; });
  dire('« Me retirer » efface mon profil du serveur', quit);

  // 5) Défi : encodage/décodage (pseudo + score + questions), rien d'autre
  const defi = await p.evaluate(() => {
    const A = window.__AMIS;
    const obj = { v: 1, p: 'Léa74', s: 7, n: 10, niv: '6e', q: ['maths|6e|0|chiffre des dixiemes'] };
    const code = A.defiEncoder(obj), back = A.defiDecoder(code);
    return { rt: back && back.p === 'Léa74' && back.s === 7 && Array.isArray(back.q), champs: back ? Object.keys(back).sort().join(',') : '' };
  });
  dire('Défi : encode/décode (pseudo + score + questions)', defi.rt, defi.champs);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
