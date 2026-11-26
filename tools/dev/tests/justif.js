// usage : node justif.js '<json [[matiere, niveau, titre, i, j, raison], ...]>'
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p.goto('file:///home/user/Application-ducative-/index.html#audit'); await p.waitForTimeout(300);
  const L = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const keys = await p.evaluate(L => L.map(([m, n, t, i, j, r]) => { const M = window.__AUDIT.PROGRAMME.matieres.find(x => x.id === m); const ch = M.chapitres[n].find(c => c.titre === t); const Q = ch.questions;
    return [m + ' / ' + n + ' / ' + t + ' | ' + String(Q[i - 1][4]).slice(0, 50) + ' | ' + String(Q[j - 1][4]).slice(0, 50), r]; }), L);
  const f = '/home/user/Application-ducative-/tools/audit-justif.json', J = JSON.parse(fs.readFileSync(f, 'utf8'));
  keys.forEach(([k, r]) => J[k] = r); fs.writeFileSync(f, JSON.stringify(J, null, 1) + '\n'); console.log(keys.length, 'justifications');
  await b.close(); })();
