// Mode examen blanc : chronométré, sans aide ni indice, note /20 + bilan par chapitre, enregistré à part (export).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', JSON.stringify('6e')); });
  let ok = true; const dire = (n, c, i) => { console.log((c ? '✅' : '❌') + ' ' + n + (i ? ' — ' + i : '')); if (!c) ok = false; };

  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.click('.tab[data-tab="revision"]'); await p.waitForSelector('#rvExam', { timeout: 60000 });
  await p.click('#rvExam'); await p.waitForSelector('#examGo', { timeout: 20000 });
  dire('Écran de configuration de l\'examen', !!(await p.$('[data-xm]')));
  await p.click('[data-xn="10"]');
  await p.click('#examGo');
  await p.waitForSelector('.opt', { timeout: 60000 });
  const cond = await p.evaluate(() => ({ chrono: !!document.getElementById('examChrono'), hint: !!document.getElementById('hintBtn'), rappel: !!document.getElementById('tRappel') }));
  dire('Examen : chrono affiché, pas d\'indice ni de rappel', cond.chrono && !cond.hint && !cond.rappel, JSON.stringify(cond));

  // répondre à toutes les questions
  for (let i = 0; i < 40; i++) {
    if (await p.$('#examRe')) break;
    const opt = await p.$('.opt'); if (!opt) break;
    await opt.click().catch(() => {});
    await p.waitForTimeout(70);
    const c = await p.$('#tAct button'); if (c) await c.click().catch(() => {});
    await p.waitForTimeout(70);
  }
  await p.waitForSelector('#examRe', { timeout: 60000 });
  const bilan = await p.evaluate(() => ({ note: /\/ 20/.test(document.body.textContent), parChap: /Par chapitre/.test(document.body.textContent) }));
  dire('Résultat : note sur 20 + bilan par chapitre', bilan.note && bilan.parChap, JSON.stringify(bilan));

  const store = await p.evaluate(() => { try { const l = JSON.parse(localStorage.getItem('jeux-examens') || '[]'); return { n: l.length, note: l[0] && l[0].note, sep: !('jeux-examens' in {}) }; } catch (e) { return { n: -1 }; } });
  dire('Note enregistrée à part (jeux-examens)', store.n === 1 && typeof store.note === 'number', JSON.stringify(store));
  const exp = await p.evaluate(() => { try { return Array.isArray(window.__SAUV.donnees().data['jeux-examens']); } catch (e) { return false; } });
  dire('Examens inclus dans l\'export de progression', exp === true);

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
