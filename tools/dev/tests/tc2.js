const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 }, colorScheme: 'light' });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.addInitScript(() => { localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })); });
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  const tap = id => p.evaluate(id => { const el = document.querySelector('.carte-svg [data-id="' + id + '"]'); const o = { bubbles: true, pointerId: 1, clientX: 5, clientY: 5 }; el.dispatchEvent(new PointerEvent('pointerdown', o)); el.dispatchEvent(new PointerEvent('pointerup', o)); }, id);
  const nomVersId = nom => p.evaluate(n => { for (const k in CARTES_PAYS_LOOKUP) {} return null; }, nom).catch(() => null);
  const idDe = async (champ, val) => p.evaluate(([champ, val]) => { const t = document.documentElement.__pays; return null; }, [champ, val]);
  // table pays depuis la page (via la carte des noms affichés en Explorer : on lit le nom de chaque path)
  async function start(mode, prefs) {
    await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="monde"]');
    for (const [k, v] of prefs || []) await p.click('[data-pk="' + k + '"][data-pv="' + v + '"]');
    await p.click('[data-mode="' + mode + '"]'); await p.waitForSelector('.carte-svg path'); await p.waitForTimeout(150);
  }
  // nom -> id : on teste chaque territoire jouable (comparaison au texte affiché en Explorer impossible ici) => on utilise le DOM de la fiche : clic puis lecture
  const NOMS = JSON.parse(require('fs').readFileSync(S + '/noms.json', 'utf8'));
  const CAPS = JSON.parse(require('fs').readFileSync(S + '/caps.json', 'utf8'));
  const cons = () => p.textContent('#carteConsigne');
  // 1) Trouve : 2 bonnes, 1 avec erreur, 1 ratée (3 erreurs)
  await start('trouve', [['n', 10]]);
  for (let k = 0; k < 10; k++) {
    const c = (await cons()).replace('Trouve : ', '').trim(), id = NOMS[c];
    if (k === 2) { await tap(id === 'FRA' ? 'DEU' : 'FRA'); await p.waitForTimeout(100); console.log('  après erreur :', (await p.textContent('#carteInfo')).trim()); }
    if (k === 3) { for (const w of ['BRA', 'CHN', 'AUS', 'CAN'].filter(x => x !== id).slice(0, 3)) { await tap(w); await p.waitForTimeout(80); } await p.waitForTimeout(200); console.log('  3 erreurs :', (await p.textContent('#carteInfo')).trim(), '| clignote :', await p.evaluate(id => !!document.querySelector('[data-id="' + id + '"].clign'), id)); await p.waitForTimeout(2800); continue; }
    await tap(id); await p.waitForTimeout(1000);
  }
  await p.waitForTimeout(300);
  console.log('Trouve fin :', (await cons()).trim(), '|', (await p.textContent('#carteStats')).trim());
  console.log('  bouton Rejouer les erreurs :', await p.isVisible('#cRejErr'), '| couleurs :', await p.evaluate(() => ['ok1', 'ok2', 'rate'].map(c => c + '=' + document.querySelectorAll('.carte-svg path.' + c).length).join(' ')));
  await p.screenshot({ path: S + '/c4-fin.png' });
  await p.click('#cRejErr'); await p.waitForTimeout(300); console.log('  rejouer les erreurs :', (await p.textContent('#carteStats')).trim());
  // 2) Quel est ce pays (QCM)
  await start('quel', [['n', 10], ['quel', 'qcm']]);
  const hl = await p.evaluate(() => document.querySelector('.carte-svg path.hl, .carte-svg circle.hl').dataset.id);
  const bonNom = Object.keys(NOMS).find(n => NOMS[n] === hl);
  await p.screenshot({ path: S + '/c5-partie.png' });
  await p.click('.ci-choix button:has-text("' + bonNom + '")'); await p.waitForTimeout(200);
  console.log('Quel QCM :', hl, bonNom, '->', (await p.textContent('#ciRetour')).trim());
  // 3) Quel est ce pays (saisie sans accents, minuscules)
  await start('quel', [['n', 10], ['quel', 'saisie']]);
  const hl2 = await p.evaluate(() => document.querySelector('.carte-svg .hl').dataset.id);
  const nom2 = Object.keys(NOMS).find(n => NOMS[n] === hl2);
  await p.fill('#repIn', nom2.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
  console.log('Quel saisie :', nom2, '->', (await p.textContent('#ciRetour')).trim());
  // 4) Capitales capitale -> pays
  await start('cap', [['n', 10], ['cap', 'cap2pays']]);
  const capName = (await cons()).replace('Capitale : ', '').trim(); await tap(CAPS[capName]); await p.waitForTimeout(200);
  console.log('Cap→pays :', capName, '->', (await p.textContent('#carteInfo')).trim());
  // 5) Capitales pays -> capitale (QCM)
  await start('cap', [['n', 10], ['cap', 'pays2cap'], ['quel', 'qcm']]);
  console.log('Pays→cap :', (await cons()).trim(), '| choix :', (await p.textContent('.ci-choix')).trim());
  // 6) Drapeaux
  await start('drap', [['n', 10]]);
  console.log('Drapeau :', (await cons()).trim());
  console.log('ERRORS', errs); await b.close(); })();
