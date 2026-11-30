// Synchro chiffrée (point 13) : crypto, identifiant = SHA-256(clé), envoi/fusion via un serveur SIMULÉ en mémoire,
// appairage par QR et par code à 6 chiffres. La clé n'est jamais envoyée en clair.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('6e'));
    window.__KV = {};
    const vrai = window.fetch.bind(window);
    window.fetch = async (u, opts) => {
      u = String(u); opts = opts || {}; const m = opts.method || 'GET';
      const path = u.replace(/^https?:\/\/[^/]+/, '');
      if (/^\/(b|p|f)\//.test(path)) {
        if (m === 'PUT') { window.__KV[path] = opts.body; return new Response('{"ok":true}', { status: 200 }); }
        if (m === 'GET') { const v = window.__KV[path]; if (v == null) return new Response('', { status: 404 }); if (path.indexOf('/p/') === 0) delete window.__KV[path]; return new Response(v, { status: 200 }); }
        if (m === 'DELETE') { delete window.__KV[path]; return new Response('{}', { status: 200 }); }
      }
      return vrai(u, opts);
    };
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForFunction(() => window.__SYNC, null, { timeout: 60000 });

  // 1) Crypto : chiffrer/déchiffrer + identifiant = SHA-256(clé)
  const cr = await p.evaluate(async () => {
    const S = window.__SYNC, cle = S.genCle();
    const blob = await S.chiffrer(cle, 'coucou 123 éàü');
    const clair = await S.dechiffrer(cle, blob);
    const id = await S.id(cle);
    return { rt: clair === 'coucou 123 éàü', id64: /^[0-9a-f]{64}$/.test(id), opaque: blob.indexOf('coucou') < 0 };
  });
  dire('Chiffrement/déchiffrement (aller-retour)', cr.rt);
  dire('Identifiant = SHA-256(clé), 64 hex', cr.id64);
  dire('Blob opaque (le texte clair n\'y apparaît pas)', cr.opaque);

  // 2) Envoi puis fusion : jours actifs réunis après un aller-retour serveur
  const sync = await p.evaluate(async () => {
    const S = window.__SYNC, cle = S.genCle();
    S.set({ url: 'https://mock.workers.dev', cle: cle, on: false });
    localStorage.setItem('jeux-jours-actifs', JSON.stringify(['2026-11-01']));
    await S.pousser();
    const envoye = !!window.__KV['/b/' + await S.id(cle)];
    localStorage.setItem('jeux-jours-actifs', JSON.stringify(['2026-11-02']));
    await S.tirer();
    const j = JSON.parse(localStorage.getItem('jeux-jours-actifs') || '[]');
    return { envoye: envoye, union: j.indexOf('2026-11-01') >= 0 && j.indexOf('2026-11-02') >= 0 };
  });
  dire('Progression chiffrée envoyée au serveur', sync.envoye);
  dire('Fusion après récupération (jours réunis)', sync.union, '');

  // 3) Appairage par QR : la charge contient la clé + l'adresse ; parQr configure l'appareil
  const qr = await p.evaluate(async () => {
    const S = window.__SYNC; S.set({ url: 'https://mock.workers.dev', cle: S.genCle(), on: false });
    const payload = S.qrPayload(), o = JSON.parse(payload);
    S.set({ cle: '', on: false });                 // appareil B « vierge »
    await S.parQr(payload);
    return { aUrlEtCle: !!o.u && !!o.k, lie: S.cfg().cle === o.k && S.cfg().on === true };
  });
  dire('QR : contient l\'adresse + la clé', qr.aUrlEtCle);
  dire('QR : l\'autre appareil est lié (clé + activé)', qr.lie);

  // 4) Appairage par code à 6 chiffres : la clé est déposée CHIFFRÉE par le code, récupérée avec le même code
  const code = await p.evaluate(async () => {
    const S = window.__SYNC, cle = S.genCle();
    S.set({ url: 'https://mock.workers.dev', cle: cle, on: false });
    const c = await S.creerCode();
    const depot = window.__KV['/p/' + c] || '';
    const clePasEnClair = depot.indexOf(cle) < 0;     // le dépôt ne contient pas la clé en clair
    S.set({ cle: '', on: false });                    // appareil B
    await S.parCode(c);
    return { code6: /^\d{6}$/.test(c), clePasEnClair: clePasEnClair, recupere: S.cfg().cle === cle };
  });
  dire('Code à 6 chiffres généré', code.code6);
  dire('Clé déposée chiffrée (jamais en clair sur le serveur)', code.clePasEnClair);
  dire('Clé récupérée avec le code sur l\'autre appareil', code.recupere);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
