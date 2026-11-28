// Contrôle : questions dont la bonne réponse apparaît telle quelle dans le « Rappel de cours » (x[3]).
// Usage : node tools/dev/rappels-fuite.js [--liste]  (depuis la racine du dépôt)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.resolve('index.html') + '#audit'); await p.waitForFunction(() => window.__AUDIT, null, { timeout: 120000 });
  const res = await p.evaluate(() => {
    const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%°]+/g, ' ').trim();
    const estVF = opts => Array.isArray(opts) && opts.length === 2 && opts.every(o => /^(vrai|faux)$/i.test(String(o).trim()));
    const out = [];
    for (const m of window.__AUDIT.PROGRAMME.matieres) {
      for (const niv of Object.keys(m.chapitres)) {
        (m.chapitres[niv] || []).forEach(ch => { if (!ch.questions) return; ch.questions.forEach((q, i) => {
          if (!q[3]) return;                 // pas de rappel : rien à fuiter
          if (estVF(q[5])) return;           // Vrai / Faux exclus
          const rappel = norm(q[3]), bonne = norm(q[5] && q[5][0]);
          if (!bonne) return;
          // réponse entière présente dans le rappel, en tant que mots (évite les sous-chaînes fortuites)
          const re = new RegExp('(^| )' + bonne.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( |$)');
          if (re.test(rappel)) out.push({ m: m.id, niv, titre: ch.titre, i, q: q[4], rappel: q[3], bonne: q[5][0] });
        }); });
      }
    }
    return out;
  });
  console.log('Questions dont la réponse est dans le rappel : ' + res.length);
  if (process.argv.includes('--liste')) res.forEach(r => console.log(`- ${r.m}/${r.niv}/${r.titre} #${r.i} | rép: ${r.bonne} | rappel: ${r.rappel}`));
  require('fs').writeFileSync(process.argv[3] || '/tmp/rappels-fuite.json', JSON.stringify(res, null, 1));
  await b.close();
})();
