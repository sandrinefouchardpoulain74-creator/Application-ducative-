const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const out = [];
  for (const f of process.argv.slice(2)) { const p = await b.newPage(); await p.goto('file://' + f + '#audit'); await p.waitForFunction(() => window.__AUDIT, null, { timeout: 90000 });
    out.push(await p.evaluate(() => JSON.stringify(window.__AUDIT.PROGRAMME.matieres.map(m => [m.id, Object.keys(m.chapitres).sort().map(n => [n, m.chapitres[n].map(c => c.titre)])])))); await p.close(); }
  console.log(out[0] === out[1] ? 'ORDRE IDENTIQUE' : 'DIFFÉRENT'); await b.close(); })();
