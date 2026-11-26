const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p.goto('file:///home/user/Application-ducative-/index.html#audit'); await p.waitForTimeout(300);
  const [re, mat] = process.argv.slice(2);
  console.log(await p.evaluate(([re, mat]) => { const R = new RegExp(re, 'i'), out = []; window.__AUDIT.PROGRAMME.matieres.forEach(m => { if (mat && m.id !== mat) return; Object.keys(m.chapitres).forEach(n => m.chapitres[n].forEach(ch => (ch.questions || []).forEach((q, i) => { if (R.test(q[2] + ' ' + q[4])) out.push(m.id + '/' + n + '/' + ch.titre + ' Q' + (i + 1) + ' [' + q[2] + '] ' + q[4] + ' → ' + q[5][0]); }))); }); return out.join('\n'); }, [re, mat]));
  await b.close(); })();
