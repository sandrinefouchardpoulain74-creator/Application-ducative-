const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const where = async p => p.evaluate(() => document.getElementById('menuScreen').hidden ? (document.getElementById('lettresScreen').hidden ? document.getElementById('cpTitle').textContent : 'Jeu des lettres') : 'ACCUEIL');
  for (const mode of ['android', 'navigateur']) {
    const p = await b.newPage({ viewport: { width: 400, height: 860 } }); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(m => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); localStorage.setItem('jeux-ma-classe', '"tle"'); if (m === 'android') window.AndroidTTS = { speak() {}, stop() {}, ready: () => true }; }, mode);
    await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
    const back = async () => { if (mode === 'android') return p.evaluate(() => window.__androidBack()); await p.goBack().catch(() => {}); await p.waitForTimeout(150); return p.url().startsWith('file:'); };
    const trace = [await where(p)];
    await p.click('.tab[data-tab="matieres"]'); trace.push(await where(p));
    await p.click('#catList [data-m="philosophie"]'); trace.push(await where(p));
    await p.click('button[data-i="0"]'); trace.push(await where(p));
    await p.click('#goBtn'); await p.keyboard.press('1'); trace.push(await where(p) + ' (test)');
    const out = [];
    for (let i = 0; i < 6; i++) { const r = await back(); out.push((r === false ? '[quitte] ' : '') + await where(p).catch(() => 'HORS APPLI')); if (r === false || (mode !== 'android' && (await where(p)) === 'ACCUEIL')) break; }
    // onglets : Progrès puis Jeux puis retour
    await p.click('.tab[data-tab="progres"]'); await p.click('.tab[data-tab="jeux"]'); await p.click('#cpBody .jeu-card[data-j="0"]');
    const out2 = [await where(p)]; for (let i = 0; i < 3; i++) { const r = await back(); out2.push((r === false ? '[quitte] ' : '') + await where(p).catch(() => 'HORS APPLI')); if (r === false || (mode !== 'android' && (await where(p)) === 'ACCUEIL')) break; }
    console.log(mode.toUpperCase(), '\n  aller :', trace.join(' → '), '\n  retour:', out.join(' → '), '\n  onglets:', out2.join(' → '));
    await p.close();
  }
  console.log('ERRORS', errs); await b.close();
})();
