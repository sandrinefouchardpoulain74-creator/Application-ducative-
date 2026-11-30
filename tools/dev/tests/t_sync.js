// Synchro À COMPTE (pseudo + mot de passe), chiffrée de bout en bout, serveur SIMULÉ en mémoire.
// Vérifie : création, identifiant = SHA-256(pseudo), blob illisible côté serveur, connexion sur « 2e appareil » +
// fusion, mauvais mot de passe, pseudo déjà pris, changement de mot de passe, suppression de compte.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    localStorage.setItem('jeux-ma-classe', JSON.stringify('6e'));
    window.__ACC = {}; window.__TOK = {};
    const tok = () => Math.random().toString(16).slice(2).padEnd(64, '0').slice(0, 64);
    window.fetch = async (u, opts) => {
      u = String(u); opts = opts || {}; const path = u.replace(/^https?:\/\/[^/]+/, ''); let b = {}; try { b = JSON.parse(opts.body || '{}'); } catch (e) {}
      const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
      if (path === '/c/register') { if (window.__ACC[b.id]) return J({ erreur: 'pseudo-pris' }, 409); window.__ACC[b.id] = { salt: b.salt, authHash: b.authHash, blob: b.blob }; const t = tok(); window.__TOK[t] = b.id; return J({ ok: true, token: t }); }
      if (path === '/c/salt') { const a = window.__ACC[b.id]; return a ? J({ salt: a.salt }) : J({ erreur: 'compte-inconnu' }, 404); }
      if (path === '/c/login') { const a = window.__ACC[b.id]; if (!a) return J({ erreur: 'compte-inconnu' }, 404); if (a.authHash !== b.authHash) return J({ erreur: 'mot-de-passe-incorrect' }, 401); const t = tok(); window.__TOK[t] = b.id; return J({ ok: true, token: t, blob: a.blob }); }
      if (path === '/c/pull') { const id = window.__TOK[b.token]; if (!id || id !== b.id) return J({ erreur: 'session-expiree' }, 401); return J({ blob: window.__ACC[id].blob }); }
      if (path === '/c/push') { const id = window.__TOK[b.token]; if (!id || id !== b.id) return J({ erreur: 'session-expiree' }, 401); window.__ACC[id].blob = b.blob; return J({ ok: true }); }
      if (path === '/c/password') { const id = window.__TOK[b.token]; if (!id) return J({ erreur: 'session-expiree' }, 401); window.__ACC[id] = { salt: b.salt, authHash: b.authHash, blob: b.blob }; return J({ ok: true }); }
      if (path === '/c/delete') { const id = window.__TOK[b.token]; if (!id) return J({ erreur: 'session-expiree' }, 401); delete window.__ACC[id]; delete window.__TOK[b.token]; return J({ ok: true }); }
      return new Response('', { status: 404 });
    };
  });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForFunction(() => window.__SYNC, null, { timeout: 60000 });

  // 1) Création de compte + identifiant = SHA-256(pseudo) + blob illisible côté serveur
  const reg = await p.evaluate(async () => {
    const S = window.__SYNC;
    localStorage.setItem('jeux-jours-actifs', JSON.stringify(['2026-11-01']));
    await S.creer('Léa74', 'secret1');
    const id = await S.idPseudo('Léa74');
    const srv = window.__ACC[id] || {};
    return { connecte: S.connecte(), id64: /^[0-9a-f]{64}$/.test(id), idOk: S.cfg().id === id, opaque: (srv.blob || '').indexOf('2026-11-01') < 0, aBlob: !!srv.blob };
  });
  dire('Compte créé + connecté', reg.connecte);
  dire('Identifiant = SHA-256(pseudo), 64 hex', reg.id64 && reg.idOk);
  dire('Progression stockée CHIFFRÉE (illisible côté serveur)', reg.aBlob && reg.opaque, JSON.stringify({ aBlob: reg.aBlob, opaque: reg.opaque }));

  // 2) « 2e appareil » : déconnexion + données locales différentes, puis connexion → fusion (jours réunis)
  const dev2 = await p.evaluate(async () => {
    const S = window.__SYNC; S.deconnexion();
    localStorage.setItem('jeux-jours-actifs', JSON.stringify(['2026-11-02']));
    await S.connexion('Léa74', 'secret1');
    const j = JSON.parse(localStorage.getItem('jeux-jours-actifs') || '[]');
    return { connecte: S.connecte(), union: j.indexOf('2026-11-01') >= 0 && j.indexOf('2026-11-02') >= 0 };
  });
  dire('Reconnexion sur un autre appareil', dev2.connecte);
  dire('Fusion de la progression (jours réunis)', dev2.union);

  // 3) Mauvais mot de passe
  const bad = await p.evaluate(async () => { const S = window.__SYNC; S.deconnexion(); try { await S.connexion('Léa74', 'FAUX'); return 'devrait échouer'; } catch (e) { return e.message; } });
  dire('Mauvais mot de passe → refusé', /incorrect/i.test(bad), bad);

  // 4) Pseudo déjà pris
  const pris = await p.evaluate(async () => { const S = window.__SYNC; S.deconnexion(); try { await S.creer('Léa74', 'autre123'); return 'devrait échouer'; } catch (e) { return e.message; } });
  dire('Pseudo déjà pris → refusé', /pris/i.test(pris), pris);

  // 5) Changement de mot de passe : l'ancien ne marche plus, le nouveau oui
  const mdp = await p.evaluate(async () => {
    const S = window.__SYNC; await S.connexion('Léa74', 'secret1'); await S.changerMdp('nouveau9'); S.deconnexion();
    let ancien = false; try { await S.connexion('Léa74', 'secret1'); ancien = true; } catch (e) {}
    S.deconnexion(); let nouveau = false; try { await S.connexion('Léa74', 'nouveau9'); nouveau = S.connecte(); } catch (e) {}
    return { ancien: ancien, nouveau: nouveau };
  });
  dire('Changement de mot de passe (ancien refusé, nouveau accepté)', !mdp.ancien && mdp.nouveau, JSON.stringify(mdp));

  // 6) Suppression du compte : connexion ensuite impossible
  const del = await p.evaluate(async () => { const S = window.__SYNC; await S.connexion('Léa74', 'nouveau9'); await S.supprimer(); let apres = 'ok'; try { await S.connexion('Léa74', 'nouveau9'); } catch (e) { apres = e.message; } return { deconnecte: !S.connecte(), apres: apres }; });
  dire('Suppression du compte (connexion ensuite impossible)', del.deconnecte && /aucun compte/i.test(del.apres), JSON.stringify(del));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
