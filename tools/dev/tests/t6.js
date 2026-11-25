const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('jeux-profil')) localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html');
  await p.click('.jeu-card[data-j="0"]'); await p.click('#drawBtn'); await p.waitForTimeout(6500);
  console.log('lettre:', await p.textContent('#letterDisplay'), '| badge:', await p.textContent('#categoryBadge'));
  await p.click('#backLettres');
  await p.click('.tab[data-tab="matieres"]'); await p.click('#catList [data-m="philosophie"]'); await p.click('button[data-i="0"]'); await p.click('#goBtn');
  for (let i = 0; i < 15; i++) { await p.keyboard.press('1'); await p.click('#nextBtn'); }
  console.log('test philo:', await p.textContent('.score'));
  await p.click('#backCp'); await p.click('#backCp');
  await p.evaluate(() => localStorage.setItem('jeux-derniere-activite', JSON.stringify({ kind: 'legacy', mid: 'sciences', niv: 'ce1', name: 'Les animaux', label: 'Les animaux', sub: 'x', t: Date.now() }))); await p.click('.tab[data-tab="home"]'); await p.click('#resumeBtn'); await p.click('#goBtn'); await p.click('.opt');
  console.log('exercice ancien:', (await p.textContent('#cpFb')).slice(0, 40));
  for (let k = 0; k < 5 && !(await p.isVisible('#menuScreen')); k++) { if (await p.isVisible('#backCp')) await p.click('#backCp'); else await p.click('.tab[data-tab="home"]'); }
  console.log('accueil visible:', await p.isVisible('#menuScreen'), '| manifest:', !!(await p.getAttribute('#manifestLink', 'href')));
  console.log('ERRORS', errs); await b.close();
})();
