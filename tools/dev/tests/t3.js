const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { if (!localStorage.getItem('jeux-profil')) localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html');
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'home2.png', fullPage: true });
  const report = [];
  await p.click('.tab[data-tab="jeux"]');
  const subjects = await p.$$eval('#cpBody [data-m]', a => a.map(x => x.dataset.m));
  for (const s of subjects) {
    if (await p.isVisible('.mode-card')) await p.click('#backCp');
    if (await p.isVisible('#allTrain')) await p.click('.tab[data-tab="jeux"]');
    await p.click('#cpBody [data-m="' + s + '"]');
    const nModes = await p.$$eval('.mode-card', a => a.length);
    for (let i = 0; i < nModes; i++) {
      await p.click('.mode-card[data-i="' + i + '"]');
      const name = await p.textContent('#cpTitle');
      if (await p.$('#goTrain')) await p.click('#goTrain');
      let steps = 0; const chrono = !!(await p.$('#trClock'));
      while (steps < 25) {
        if (await p.$('.score')) break;
        const q = await p.$('.opt:not([disabled])'), w = await p.$('#wIn:not([disabled])'), mm = await p.$('input[data-m]:not([disabled])'), ord = await p.$('#ordOk:not([hidden])');
        if (q) { await p.keyboard.press(String(1 + (steps % 2))); }
        else if (w) { await w.fill(steps % 3 ? 'xyz' : 'abc'); await p.keyboard.press('Enter'); }
        else if (mm) { const ins = await p.$$('input[data-m]'); for (const x of ins) await x.fill('went'); await p.click('#wForm button[type=submit]'); }
        else if (ord) { await p.click('[data-down="0"]'); await p.click('#ordOk'); }
        await p.waitForTimeout(30);
        if (chrono && steps > 3) break;
        const nx = await p.$('#trNext'); if (nx) await nx.click();
        steps++;
      }
      const done = !!(await p.$('.score'));
      if (done && await p.$('#trRetry')) { await p.click('#trRetry'); await p.waitForTimeout(50); }
      report.push(s + ' | ' + name + ' | steps=' + steps + ' | bilan=' + done);
      for (let k = 0; k < 3 && !(await p.isVisible('.mode-card')); k++) await p.click('#backCp');
    }
  }
  console.log(report.join('\n'));
  console.log('ERRORS', errs);
  await b.close();
})();
