const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(400);
  for (const id of ['breton','basque','corse','occitan','catalan','creole','lsf']) {
    await p.click('.tab[data-tab="matieres"]'); await p.waitForTimeout(150);
    await p.evaluate(id => document.querySelector('#catList [data-m="' + id + '"]').click(), id); await p.waitForTimeout(250);
    const t = (await p.textContent('#cpBody')).replace(/\s+/g, ' ');
    const n = ['CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e'].map(l => { const m = t.match(new RegExp(l + 'Cycle \\d(\\d+) chapitres prêts sur (\\d+)')); return l + ':' + (m ? m[1] + '/' + m[2] : '?'); });
    console.log(id, n.join(' '));
    if (id === 'corse') { await p.click('.chap-card[data-n="ce2"]'); await p.waitForTimeout(300); await p.screenshot({ path: S + '/co-ce2.png' }); }
  }
  console.log('ERRORS', errs); await b.close(); })();
