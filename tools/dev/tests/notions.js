const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p.goto('file:///home/user/Application-ducative-/index.html#audit'); await p.waitForTimeout(300);
  const T = process.argv.slice(2);
  const r = await p.evaluate(T => { const out = []; window.__AUDIT.PROGRAMME.matieres.forEach(m => Object.keys(m.chapitres).forEach(n => m.chapitres[n].forEach(ch => {
    if (T.some(t => ch.titre.includes(t))) out.push('### ' + m.id + ' / ' + n + ' / ' + ch.titre + '\n' + (ch.questions || []).map((q, i) => (i + 1) + '. [' + q[0] + '] notion=' + q[2] + ' | ' + q[4] + ' → ' + q[5][0]).join('\n')); }))); return out.join('\n'); }, T);
  console.log(r); await b.close(); })();
