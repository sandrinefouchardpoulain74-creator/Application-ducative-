const { chromium } = require('playwright');
(async () => { const S = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 860 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  // (2)
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="monde"]'); await p.waitForTimeout(200);
  const modes = await p.$$eval('[data-mode]', l => l.map(x => x.dataset.mode));
  console.log('Monde modes :', modes.join(','), '| num présent :', modes.includes('num'), '| drapeaux :', modes.includes('drap'));
  const depModes = await (async()=>{ await p.click('[data-carte="fr-departements"]').catch(()=>{}); await p.waitForTimeout(150); return p.$$eval('[data-mode]', l=>l.map(x=>x.dataset.mode)); })();
  console.log('Départements modes :', depModes.join(','), '| num présent :', depModes.includes('num'));
  // (1)
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(200);
  await p.click('.tab[data-tab="jeux"]'); await p.click('#cpScreen .jeu-card:has-text("Cartes")'); await p.click('[data-carte="europe"]');
  await p.click('[data-pk="n"][data-pv="5"]').catch(()=>{}); await p.click('[data-mode="trouve"]'); await p.waitForSelector('.carte-svg path'); await p.waitForTimeout(400);
  const pctNow = () => p.evaluate(() => { const sp = document.querySelectorAll('#carteStats span')[1]; const m = sp && sp.textContent.match(/(\d+)/); return m ? +m[1] : null; });
  const fs = require('fs'), src = fs.readFileSync('/home/user/Application-ducative-/src/data/zz-cartes-pays.js','utf8');
  const NOM = {}; src.split('`')[1].split('\n').forEach(l=>{const q=l.split('|'); if(q[1]) NOM[q[0]]=q[1];});
  const tap = id => p.evaluate(id => { const el=document.querySelector('.carte-svg .lh[data-id="'+id+'"],.carte-svg path[data-id="'+id+'"],.carte-svg circle.hit[data-id="'+id+'"]'); const o={bubbles:true,pointerId:1,clientX:5,clientY:5}; el.dispatchEvent(new PointerEvent('pointerdown',o)); el.dispatchEvent(new PointerEvent('pointerup',o)); }, id);
  let nom = (await p.textContent('#carteConsigne')).replace('Trouve : ','').trim(); let bon = Object.keys(NOM).find(id=>NOM[id]===nom);
  const jouables = await p.$$eval('.carte-svg .t.j', l=>[...new Set(l.map(x=>x.dataset.id))]); let faux = jouables.find(id=>id!==bon);
  console.log('départ % =', await pctNow());
  await tap(faux); await p.waitForTimeout(300); console.log('après 1re erreur % =', await pctNow());
  await tap(bon); await p.waitForTimeout(1200); const ap = await pctNow(); console.log('après trouvé (1 err) % =', ap, '| < 100 :', ap < 100);
  // (3)(4)
  await p.goto('file:///home/user/Application-ducative-/index.html'); await p.waitForTimeout(200);
  await p.click('.tab[data-tab="matieres"]'); await p.click('.subj-card[data-m="histoire"]'); await p.waitForTimeout(600); await p.click('.chap-card[data-i]'); await p.waitForTimeout(400); await p.click('#goBtn'); await p.waitForTimeout(300);
  console.log('rappel caché :', !(await p.isVisible('#tRappel')), '| bouton indice :', await p.isVisible('#hintBtn'));
  await p.click('#hintBtn'); console.log('indice -> rappel visible :', await p.isVisible('#tRappel'));
  await p.click('.opt >> nth=0'); await p.waitForTimeout(150);
  const bonChoix = await p.evaluate(()=>document.querySelectorAll('.opt')[0].classList.contains('right'));
  const scTxt = await p.evaluate(()=>document.querySelector('.stats').textContent.match(/([\d,]+) point/)[1]);
  console.log('1er choix juste :', bonChoix, '| score header après indice :', scTxt, '(attendu', bonChoix?'0,5)':'0)');
  console.log('rappel visible après réponse :', await p.isVisible('#tRappel'));
  for (let k=0;k<30;k++){ if(!(await p.$('#nextBtn'))) break; await p.click('#nextBtn'); await p.waitForTimeout(60); if(await p.$('.opt')){ await p.evaluate(()=>{ const r=[...document.querySelectorAll('.opt')]; (r[0].classList.contains('right')?r[1]:r[0]).click(); }); await p.waitForTimeout(80);} }
  await p.waitForSelector('.stars'); const stars = await p.textContent('.stars'); const sc = await p.evaluate(()=>document.querySelector('.score').textContent);
  console.log('bilan : score', sc, '| étoiles pleines :', (stars.match(/★/g)||[]).length);
  console.log('ERRORS', errs); await b.close(); })();
