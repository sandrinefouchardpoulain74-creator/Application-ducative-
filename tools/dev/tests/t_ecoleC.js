const { chromium } = require('playwright');
const fetchExpose = async (p) => p.exposeFunction('__nodeFetch', async (id, m, url, h, body, follow) => {
  try { const r = await fetch(url, { method: m, headers: JSON.parse(h), body: m === 'POST' ? body : undefined, redirect: follow ? 'follow' : 'manual' });
    const hs = {}; r.headers.forEach((v, k) => { hs[k] = v; }); const sc = r.headers.getSetCookie(); if (sc.length) hs['set-cookie'] = sc.join(', ');
    return [id, r.status, JSON.stringify(hs), await r.text(), null]; } catch (e) { return [id, 0, '{}', '', 'réseau indisponible']; } });
const bridge = (prefill) => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); window.__piege = 'Réviser <img src=x onerror="window.__xss=1">';
  const coffre = prefill ? { compte: JSON.stringify({ url: 'https://x.index-education.net/pronote', kind: 6, username: 'u', token: 't', motDePasse: 'ancien-secret' }) } : {};
  window.AndroidEcole = { requete: (id, m, u, h, c, f) => window.__nodeFetch(id, m, u, h, c, f).then(a => window.__ecoleRetour(...a)), coffreDisponible: () => true, sauver: (k, v) => { coffre[k] = v; return true; }, lire: k => coffre[k] || '', effacerTout: () => { for (const k in coffre) delete coffre[k]; } };
  window.__coffre = coffre; };
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const errs = [];
  // Phase 1 : ancien mot de passe nettoyé au démarrage
  { const p = await b.newPage({ viewport: { width: 400, height: 860 } }); p.on('pageerror', e => errs.push('p1:' + e.message)); await fetchExpose(p);
    await p.addInitScript(bridge, true); await p.goto('file:///home/user/Application-ducative-/index.html#test'); await p.waitForTimeout(400);
    await p.click('.tab[data-tab="ecole"]'); await p.waitForTimeout(1500);
    console.log('(9) ancien mot de passe nettoyé :', await p.evaluate(() => { try { return !('motDePasse' in JSON.parse(window.__coffre.compte)); } catch (e) { return 'coffre vidé'; } }));
    await p.close(); }
  // Phase 2 : connexion réelle (démo) + devoir piégé + couleur + gestes
  { const p = await b.newPage({ viewport: { width: 400, height: 860 }, hasTouch: true }); p.on('pageerror', e => errs.push('p2:' + e.message)); await fetchExpose(p);
    await p.addInitScript(bridge, false); await p.goto('file:///home/user/Application-ducative-/index.html#test'); await p.waitForTimeout(400);
    await p.click('.tab[data-tab="ecole"]'); await p.waitForSelector('#ecGo', { timeout: 20000 });
    await p.fill('#ecUrl', 'https://demo.index-education.net/pronote/'); await p.fill('#ecUser', 'demonstration'); await p.fill('#ecPass', 'pronotevs'); await p.click('#ecGo');
    await p.waitForSelector('.ec-dv, .ec-gen', { timeout: 120000 }); await p.waitForTimeout(400);
    console.log('(9) coffre après connexion : motDePasse ?', await p.evaluate(() => 'motDePasse' in JSON.parse(window.__coffre.compte)), '| jeton ?', await p.evaluate(() => !!JSON.parse(window.__coffre.compte).token));
    await p.evaluate(() => { const E = window.__ECO.ECO, n = Date.now(); E.cache.devoirs.unshift({ id: 'xss', m: 'TEST', c: 'red;}</style><script>window.__badcol=1</script>', t: window.__piege, fait: false, pour: n + 864e5, pj: 0 }); window.__ECO.peindre(); });
    await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const d = document.querySelector('.ec-dv'); return { xss: !!window.__xss, badcol: !!window.__badcol, img: !!document.querySelector('.ec-dv img'), style: d ? d.getAttribute('style') : '', texte: (d && d.querySelector('.ec-dv-t') || {}).textContent }; });
    console.log('(6) onerror exécuté ?', r.xss, '| img injecté ?', r.img, '| texte :', JSON.stringify(r.texte));
    console.log('(7) couleur avec code dans style ?', /script|<|style/i.test(r.style || ''), '| style =', JSON.stringify(r.style));
    await p.click('.tab[data-tab="matieres"]'); await p.waitForTimeout(200);
    await p.evaluate(() => { const bd = document.getElementById('cpBody'); const t = y => [{ clientX: 100, clientY: y }]; window.scrollTo(0, 0); if (bd.ontouchstart) bd.ontouchstart({ touches: t(10) }); if (bd.ontouchmove) bd.ontouchmove({ touches: t(300) }); if (bd.ontouchend) bd.ontouchend({}); });
    await p.waitForTimeout(400);
    console.log('(8) tirer sur Matières : École réapparu ?', await p.isVisible('.ec-compte'), '| encore Matières ?', await p.isVisible('.subj-card'), '| handlers détachés ?', await p.evaluate(() => !document.getElementById('cpBody').ontouchstart));
    await p.close(); }
  console.log('ERRORS', errs); await b.close(); })();
