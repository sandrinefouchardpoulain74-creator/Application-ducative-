// École : « Réviser » prépare la révision + étiquettes (annulé/absent) sur le bon cours.
// Pont AndroidEcole simulé, données injectées via le hook de développement #test (hors réseau).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 400, height: 860 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true }));
    const coffre = {}; window.__pendant = null;
    window.AndroidEcole = {
      requete: (id) => window.__ecoleRetour(id, 0, '{}', '', 'réseau indisponible'),
      coffreDisponible: () => true, lire: k => coffre[k] || '',
      sauver: (k, v) => { coffre[k] = v; return true; }, effacerTout: () => { for (const k in coffre) delete coffre[k]; },
      notifier: () => {}, planifier: () => {}, synchroFond: () => {}, notifAutorisees: () => true,
      coursPendant: j => { window.__pendant = j; }
    };
  });
  await p.goto('file:///home/user/Application-ducative-/index.html#test');
  await p.waitForFunction(() => window.__ECO, null, { timeout: 60000 });
  let ok = true; const dire = (nom, cond, info) => { console.log((cond ? '✅' : '❌') + ' ' + nom + (info ? ' — ' + info : '')); if (!cond) ok = false; };

  // 1) matiereApp : libellés Pronote réels
  const map = await p.evaluate(() => {
    const f = window.__ECO.matiereApp;
    return {
      a: f('SC. VIE & TERRE'), b: f('SCIENCES VIE & TERRE'), c: f('SVT'),
      d: f('PHYS-CHIMIE'), e: f('PHYSIQUE CHIMIE'), g: f('HIST-GEO'), h: f('HISTOIRE-GEOGRAPHIE'),
      i: f('EMC'), j: f('ENS. MORALE & CIVIQUE'), k: f('ANGLAIS LV1'), l: f('ANGLAIS LV2'),
      eps: f('ÉDUCATION PHYSIQUE ET SPORTIVE'), m: f('MATHÉMATIQUES')
    };
  });
  dire('SVT (3 libellés)', map.a === 'svt' && map.b === 'svt' && map.c === 'svt', JSON.stringify([map.a, map.b, map.c]));
  dire('Physique-chimie', map.d === 'pc' && map.e === 'pc', JSON.stringify([map.d, map.e]));
  dire('Histoire-géo', map.g === 'histoire' && map.h === 'histoire', JSON.stringify([map.g, map.h]));
  dire('EMC', map.i === 'emc' && map.j === 'emc', JSON.stringify([map.i, map.j]));
  dire('Anglais LV1/LV2', map.k === 'anglais' && map.l === 'anglais', JSON.stringify([map.k, map.l]));
  dire('EPS ≠ physique-chimie', map.eps !== 'pc', 'eps=' + JSON.stringify(map.eps));
  dire('Mathématiques', map.m === 'maths', map.m);

  // 2) étiquettes annulé/absent sur le bon cours (faux emploi du temps)
  const edt = await p.evaluate(() => {
    const mid0 = new Date(); mid0.setHours(0, 0, 0, 0); const day = mid0.getTime(); const h = n => day + n * 3600000;
    const C = (d, f, m, s, a, st) => ({ d: h(d), f: h(f), m: m, s: s, p: 'Prof', c: '', a: a, st: st, t: false, x: false });
    const cours = [
      C(8, 9, 'Mathématiques', '201', true, 'Cours annulé'),   // annulé
      C(9, 10, 'Français', '202', false, ''),                   // cours suivant, normal
      C(10, 11, 'Anglais', '203', false, 'Prof absent'),        // prof absent sur le 2e cours réel
      C(11, 12, 'Histoire-Géographie', '204', true, 'Cours annulé'), // superposition : annulé
      C(11, 12, 'Histoire-Géographie', '301', false, '')              // superposition : remplacement
    ];
    window.__ECO.setCache({ cours: cours, devoirs: [], synchro: Date.now() });
    window.__ECO.setCompte({ classe: '3A' });
    window.__ECO.vue.mode = 'jour'; window.__ECO.vue.jour = day;
    const al = window.__ECO.alerteCours;
    return {
      aMaths: al(cours[0]), aFr: al(cours[1]), aAng: al(cours[2]), aHistAnn: al(cours[3]), aHistRemp: al(cours[4]),
      html: window.__ECO.blocEDT()
    };
  });
  dire('Maths annulé → étiquette "ko"', edt.aMaths && edt.aMaths[0] === 'ko');
  dire('Français (cours suivant) → AUCUNE étiquette', edt.aFr === null);
  dire('Anglais → prof absent "ko"', edt.aAng && edt.aAng[0] === 'ko');
  dire('Superposition : version annulée → "ko"', edt.aHistAnn && edt.aHistAnn[0] === 'ko');
  dire('Superposition : remplacement → AUCUNE étiquette', edt.aHistRemp === null);
  // dans le rendu EDT : exactement 2 cours marqués « annule » (Maths + Histoire annulée)
  const nAnnule = (edt.html.match(/ec-cours[^"]*annule/g) || []).length;
  dire('EDT : 2 cours annulés rendus', nAnnule === 2, 'trouvé ' + nAnnule);

  // 3) MOTS_EVAL élargis
  const me = await p.evaluate(() => { const re = window.__ECO.MOTS_EVAL; return ['TP évalué', 'TP noté', 'DS demain', 'devoir surveillé', 'interro', 'exposé noté', 'oral de français', 'examen', 'contrôle'].map(t => re.test(t)); });
  dire('MOTS_EVAL couvre TP/DS/oral/exposé…', me.every(Boolean), JSON.stringify(me));

  // 4) « Réviser » sur une évaluation de SVT → Révision avec SVT visible + curseur dans le champ + texte pré-rempli
  await p.evaluate(() => { const d = Date.now() + 2 * 86400000; window.__ECO.reviserPour({ m: 'SC. VIE & TERRE', d: d, quoi: 'Contrôle sur les volcans' }); });
  await p.waitForSelector('#rvTxt', { timeout: 60000 });
  const r = await p.evaluate(() => ({
    bandeau: (document.querySelector('.rv-bandeau.ok') || {}).textContent || '',
    focus: document.activeElement && document.activeElement.id,
    txt: (document.getElementById('rvTxt') || {}).value || '',
    matSel: (document.getElementById('rvM') || {}).value || ''
  }));
  dire('Bandeau « Matière … ✓ » visible', /✓/.test(r.bandeau) && /Mati/.test(r.bandeau), r.bandeau.trim());
  dire('Matière SVT sélectionnée', r.matSel === 'svt', r.matSel);
  dire('Curseur dans « Ce que je dois réviser »', r.focus === 'rvTxt', 'focus=' + r.focus);
  dire('Champ pré-rempli avec le titre', /volcans/i.test(r.txt), r.txt.slice(0, 60));

  // 5) matière non reconnue → Révision ouverte avec « Choisis ta matière »
  await p.evaluate(() => { window.__ECO.reviserPour({ m: 'LIBELLÉ INCONNU XYZ', d: Date.now() + 86400000, quoi: 'Évaluation' }); });
  await p.waitForSelector('#rvM', { timeout: 30000 });
  const r2 = await p.evaluate(() => ({ choix: !!document.querySelector('.rv-bandeau.choix'), focus: document.activeElement && document.activeElement.id }));
  dire('Matière inconnue → « Choisis ta matière »', r2.choix);
  dire('… curseur sur le menu Matière', r2.focus === 'rvM', 'focus=' + r2.focus);

  // 6) Point 4 : bandeau compte à rebours (cours en cours)
  const bd = await p.evaluate(() => {
    const now = Date.now();
    window.__ECO.setCompte({ classe: '3A' });
    window.__ECO.setCache({ cours: [{ d: now - 600000, f: now + 1200000, m: 'SVT', s: '203', a: false, st: '', t: false, x: false }], synchro: now });
    try { localStorage.setItem('jeux-ecole-notifs', JSON.stringify({ bandeau: true })); } catch (e) {}
    window.__ECO.ecBandeauTick();
    const el = document.getElementById('ecBandeau');
    return { visible: el && !el.hidden, txt: el ? el.textContent : '', vert: el ? el.className.indexOf('encours') >= 0 : false };
  });
  dire('Bandeau visible pendant un cours', bd.visible && /fin dans/.test(bd.txt), bd.txt);
  dire('Bandeau vert (en cours)', bd.vert);

  // 7) Point 5 : les cours du jour sont confiés à Android quand « pendant » est activé
  const pend = await p.evaluate(() => {
    try { localStorage.setItem('jeux-ecole-notifs', JSON.stringify({ on: true, pendant: true, bandeau: true })); } catch (e) {}
    window.__pendant = null; window.__ECO.planifierPendant();
    try { return JSON.parse(window.__pendant); } catch (e) { return null; }
  });
  dire('coursPendant envoyé à Android (on:true, cours)', !!pend && pend.on === true && Array.isArray(pend.cours) && pend.cours.length >= 1, JSON.stringify(pend));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
