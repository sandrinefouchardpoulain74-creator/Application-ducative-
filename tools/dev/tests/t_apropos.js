const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const S = process.argv[2];
  for (const [nom, sig] of [['web', null], ['android-ok', '973c2f8862e25399a2d05f4dd323d6c011f0516244c7ed194714ec97e6ba7c38'], ['android-autre', 'abcd']]) {
    const p = await b.newPage({ viewport: { width: 400, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(sig => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); if (sig) window.AndroidApp = { setBars() {}, version: () => '1.30', signature: () => sig }; }, sig);
    await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(400);
    await p.click('#settingsBtn, [data-tab="reglages"], button[aria-label="Réglages"]').catch(async () => { await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /Réglages/.test(x.getAttribute('aria-label') || x.textContent)).click()); });
    await p.waitForTimeout(300);
    const t = await p.$eval('.about', e => e.innerText).catch(() => 'about introuvable');
    console.log(nom, '|', t.split('\n').filter(l => /Version|chapitres|Signature|signature|Confidentialité/.test(l)).join(' || ').slice(0, 400), '| erreurs', errs);
    if (nom === 'android-ok') { await p.$eval('.about', e => e.scrollIntoView()); await p.screenshot({ path: S + '/l7-apropos.png' }); }
    await p.close(); }
  await b.close(); })();
