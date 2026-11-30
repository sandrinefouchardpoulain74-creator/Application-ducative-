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
      coursPendant: j => { window.__pendant = j; }, widget: j => { window.__widget = j; }, partagerIcs: (n, ct) => { window.__ics = ct; }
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
    return { visible: el && !el.hidden, txt: el ? el.textContent : '', vert: el ? el.className.indexOf('encours') >= 0 : false, place: document.body.classList.contains('avec-bandeau') };
  });
  dire('Bandeau visible pendant un cours', bd.visible && /fin dans/.test(bd.txt), bd.txt);
  dire('Bandeau vert (en cours)', bd.vert);
  dire('Bandeau : place réservée en bas (ne cache rien)', bd.place);
  // quand il n'y a plus de cours, la place est libérée (puis on remet un cours en cours pour la suite des tests)
  const libre = await p.evaluate(() => {
    window.__ECO.setCache({ cours: [], synchro: Date.now() }); window.__ECO.ecBandeauTick();
    const r = !document.body.classList.contains('avec-bandeau') && document.getElementById('ecBandeau').hidden;
    const now = Date.now();
    window.__ECO.setCache({ cours: [{ d: now - 600000, f: now + 1200000, m: 'SVT', s: '203', a: false, st: '', t: false, x: false }], synchro: now });
    return r;
  });
  dire('Bandeau masqué hors cours → place libérée', libre);

  // 7) Point 5 : les cours du jour sont confiés à Android quand « pendant » est activé
  const pend = await p.evaluate(() => {
    try { localStorage.setItem('jeux-ecole-notifs', JSON.stringify({ on: true, pendant: true, bandeau: true })); } catch (e) {}
    window.__pendant = null; window.__ECO.planifierPendant();
    try { return JSON.parse(window.__pendant); } catch (e) { return null; }
  });
  dire('coursPendant envoyé à Android (on:true, cours)', !!pend && pend.on === true && Array.isArray(pend.cours) && pend.cours.length >= 1, JSON.stringify(pend));

  // 8) Libellés lycée réels (2nde)
  const lyc = await p.evaluate(() => { const f = window.__ECO.matiereApp, s = window.__ECO.sansRevision; return {
    ses: f('SC. ECONO.& SOCIALES'), ses2: f('SC. ECO & SOCIALES'), emc: f('ENS. MORAL & CIVIQUE'), emc2: f('ENS MORALE ET CIVIQUE'),
    pc: f('PHYSIQUE-CHIMIE'), hg: f('HISTOIRE-GEOGRAPHIE'), ang: f('ANGLAIS LV1'), esp: f('ESPAGNOL LV2'), math: f('MATHEMATIQUES'), fr: f('FRANCAIS'),
    epsR: s('ED.PHYSIQUE & SPORT.'), apR: s('AP PP'), sesR: s('SC. ECONO.& SOCIALES') }; });
  dire('SES (SC. ECONO.& SOCIALES, SC. ECO & SOCIALES)', lyc.ses === 'ses' && lyc.ses2 === 'ses', JSON.stringify([lyc.ses, lyc.ses2]));
  dire('EMC (ENS. MORAL & CIVIQUE, ENS MORALE ET CIVIQUE)', lyc.emc === 'emc' && lyc.emc2 === 'emc');
  dire('PHYSIQUE-CHIMIE / HISTOIRE-GEOGRAPHIE', lyc.pc === 'pc' && lyc.hg === 'histoire');
  dire('ANGLAIS LV1 / ESPAGNOL LV2 / MATHEMATIQUES / FRANCAIS', lyc.ang === 'anglais' && lyc.esp === 'espagnol' && lyc.math === 'maths' && lyc.fr === 'francais');
  dire('EPS & AP sans révision (bouton masqué), SES révisable', lyc.epsR === true && lyc.apR === true && lyc.sesR === false, JSON.stringify([lyc.epsR, lyc.apR, lyc.sesR]));

  // 9) Réviser sur SC. ECONO.& SOCIALES (élève de 2nde) → Révision avec SES visible + curseur
  await p.evaluate(() => { window.__ECO.setCompte({ classe: '2nde 4' }); window.__ECO.reviserPour({ m: 'SC. ECONO.& SOCIALES', d: Date.now() + 2 * 86400000, quoi: 'DS sur le marché' }); });
  await p.waitForSelector('#rvTxt', { timeout: 30000 });
  const rs = await p.evaluate(() => ({ b: (document.querySelector('.rv-bandeau.ok') || {}).textContent || '', f: document.activeElement && document.activeElement.id, sel: (document.getElementById('rvM') || {}).value || '' }));
  dire('Réviser SES → bandeau SES + curseur dans le champ', /✓/.test(rs.b) && rs.sel === 'ses' && rs.f === 'rvTxt', rs.b.trim() + ' | sel=' + rs.sel + ' | focus=' + rs.f);

  // 10) Même prof, un seul cours annulé → l'autre pas étiqueté
  const pp = await p.evaluate(() => { const al = window.__ECO.alerteCours;
    return { ko: al({ m: 'EMC', p: 'M. Martin', a: true, st: 'Prof absent', s: '', d: 0, f: 0 }), autre: al({ m: 'Histoire-Géographie', p: 'M. Martin', a: false, st: '', s: '', d: 0, f: 0 }) }; });
  dire('Même prof, 1 seul annulé → l\'autre non étiqueté', pp.ko && pp.ko[0] === 'ko' && pp.autre === null, JSON.stringify(pp));

  // 11) Carte : cours un autre jour → titre « Prochain cours », pas « Aujourd'hui »
  const caj = await p.evaluate(() => { const now = Date.now(); const mid = new Date(); mid.setHours(0, 0, 0, 0);
    const d = mid.getTime() + 2 * 86400000 + 9 * 3600000, f = d + 3600000;
    window.__ECO.setCompte({ classe: '2nde 4' }); window.__ECO.setCache({ cours: [{ d: d, f: f, m: 'SVT', s: 'B12', p: '', a: false, st: '', t: false, x: false }], synchro: now });
    const h = window.__ECO.carteAuj(); return { auj: /<h3>Aujourd.hui<\/h3>/.test(h), proch: /Prochain cours/.test(h) }; });
  dire('Carte : autre jour → « Prochain cours » (pas « Aujourd\'hui »)', !caj.auj && caj.proch, 'aujourdhui=' + caj.auj + ' prochain=' + caj.proch);

  // 12) Moyenne générale calculée quand Pronote ne la fournit pas (gen null)
  const moy = await p.evaluate(() => { const now = Date.now();
    const g = (v, sur, co) => ({ m: 'Maths', d: now - co * 86400000, v: v, k: 0, sur: sur, co: co, moy: null, com: '', bonus: false, opt: false });
    window.__ECO.setCache({ notesPeriode: 'Trimestre 1', periodes: ['Trimestre 1'], notes: { grades: [g(8, 20, 1), g(12, 20, 2), g(21, 21, 1)], matieres: [], gen: null, cl: null } });
    const h = window.__ECO.blocNotes(); return { tiret: /<b>—/.test(h), calc: /calcul/i.test(h), svg: /ec-courbe/.test(h), titre: /Évolution de ta moyenne/.test(h), axes: (h.match(/>(0|10|20)</g) || []).length }; });
  dire('Moyenne générale calculée (plus de « — »)', !moy.tiret && moy.calc, 'tiret=' + moy.tiret + ' calc=' + moy.calc);
  dire('Graphique : échelle 0–20 (repères 0/10/20) + titre', moy.svg && moy.titre && moy.axes >= 3, JSON.stringify(moy));

  // 13) Devoirs : un devoir à J+2 sous « (dans 2 jours) », un sans date en bas
  const dv = await p.evaluate(() => { const mid = new Date(); mid.setHours(0, 0, 0, 0); const j0 = mid.getTime();
    window.__ECO.setCache({ devoirs: [
      { id: 'a', m: 'Maths', c: '', t: 'Exercices p.42', fait: false, pour: j0 + 2 * 86400000 + 36e5, pj: 0 },
      { id: 'b', m: 'Anglais', c: '', t: 'Lire le texte', fait: false, pour: NaN, pj: 0 } ] });
    const h = window.__ECO.blocDevoirs(); return { dans2: /dans 2 jours/.test(h), sans: /Sans date/.test(h) }; });
  dire('Devoir à J+2 → « (dans 2 jours) » ; sans date groupé en bas', dv.dans2 && dv.sans, 'dans2=' + dv.dans2 + ' sans=' + dv.sans);

  // 14) HORS LIGNE : classification des erreurs (réseau vs refus de jeton)
  const cls = await p.evaluate(() => { const r = window.__ECO.estReseau; return {
    res1: r({ message: 'réseau indisponible' }), res2: r({ horsLigne: true }), res3: r({ message: 'fetch failed' }), res4: r({ message: 'network timeout' }),
    auth1: r({ name: 'Unauthorized', message: 'token refused' }), auth2: r({ message: 'SuspendedIP' }), auth3: r({ name: 'BadCredentials' }) }; });
  dire('estReseau : erreurs réseau détectées', cls.res1 && cls.res2 && cls.res3 && cls.res4, JSON.stringify(cls));
  dire('estReseau : refus de jeton NON classé réseau', !cls.auth1 && !cls.auth2 && !cls.auth3, JSON.stringify(cls));

  // 15) HORS LIGNE : réseau coupé + cache existant → on reste sur les données en cache avec bandeau, PAS l'écran de reconnexion
  await p.evaluate(() => {
    const mid = new Date(); mid.setHours(0, 0, 0, 0); const d = mid.getTime() + 9 * 3600000, f = d + 3600000;
    window.AndroidEcole.sauver('compte', JSON.stringify({ nom: 'Léa', classe: '2nde 4', url: 'https://x.index-education.net/pronote/', kind: 6, username: 'lea', token: 'JETON' }));
    window.__ECO.ECO.compte = null; window.__ECO.ECO.session = null; window.__ECO.ECO.pret = true;
    window.__ECO.setCache({ synchro: Date.now() - 36e5, cours: [{ d: d, f: f, m: 'SVT', s: 'B12', p: '', a: false, st: '', t: false, x: false }], devoirs: [], notes: null });
  });
  await p.click('.tab[data-tab="ecole"]');
  await p.waitForSelector('.ec-compte', { timeout: 30000 });
  await p.waitForFunction(() => /Hors ligne/.test(document.body.textContent), null, { timeout: 30000 }).catch(() => {});
  const off = await p.evaluate(() => ({ connexion: !!document.getElementById('ecGo'), compte: !!document.querySelector('.ec-compte'), banniere: /Hors ligne/.test(document.body.textContent) }));
  dire('Hors ligne : pas renvoyé vers l\'écran de reconnexion', off.connexion === false && off.compte === true, JSON.stringify(off));
  dire('Hors ligne : bandeau « Hors ligne · dernière synchro… »', off.banniere === true, JSON.stringify(off));

  // 16) Point 6 : planning « avant un contrôle » pour une évaluation SES dans 3 jours
  const plan = await p.evaluate(() => {
    const now = Date.now(), d = now + 3 * 86400000;
    window.__ECO.setCompte({ classe: '2nde 4' });
    window.__ECO.setCache({ synchro: now, cours: [{ d: d, f: d + 3600000, m: 'SC. ECONO.& SOCIALES', s: '', p: '', a: false, st: '', t: true, x: false }], devoirs: [] });
    const h = window.__ECO.blocEvaluations();
    return { titre: /Avant tes contrôles/.test(h), plan: /plan-list/.test(h), auj: /Aujourd'hui/.test(h), jour: /J-\d/.test(h), reviser: /data-rev=/.test(h) };
  });
  dire('Planning de révision affiché (étapes J-n + aujourd\'hui)', plan.titre && plan.plan && plan.auj && plan.jour, JSON.stringify(plan));
  dire('Bouton « Réviser cette matière » présent sur le plan', plan.reviser);

  // 17) Point 10 : rappel de devoir programmé la veille, retiré quand le devoir est coché
  const dev = await p.evaluate(() => {
    const now = Date.now();
    window.__ECO.setCache({ synchro: now, cours: [{ d: now + 36e5, f: now + 72e5, m: 'Maths', s: '', p: '', a: false, st: '', t: false, x: false }], devoirs: [{ id: 'd1', m: 'Maths', c: '', t: 'Exercices p.42', fait: false, pour: now + 3 * 86400000, pj: 0 }] });
    try { localStorage.setItem('jeux-ecole-notifs', JSON.stringify({ on: true, devoirs: true })); } catch (e) {}
    const al = window.__ECO.planifier();
    return Array.isArray(al) && al.some(a => /N'oublie pas/.test(a.titre) && /Maths/.test(a.titre));
  });
  dire('Rappel de devoir programmé (la veille)', dev);
  const dev2 = await p.evaluate(() => {
    const now = Date.now();
    window.__ECO.setCache({ synchro: now, cours: [], devoirs: [{ id: 'd1', m: 'Maths', c: '', t: 'Exercices', fait: true, pour: now + 3 * 86400000, pj: 0 }] });
    const al = window.__ECO.planifier();
    return Array.isArray(al) && !al.some(a => /N'oublie pas/.test(a.titre));
  });
  dire('Devoir coché → plus de rappel', dev2);

  // 18) Point 11 : mini-cache du widget (prochain cours + devoirs du jour)
  const wid = await p.evaluate(() => {
    const now = Date.now(), mid = new Date(); mid.setHours(0, 0, 0, 0); const h = n => mid.getTime() + n * 3600000;
    window.__widget = null;
    window.__ECO.setCache({ synchro: now, cours: [{ d: h(23), f: h(24) - 1, m: 'SVT', s: 'B12', p: '', a: false, st: '', t: false, x: false }], devoirs: [{ id: 'd', m: 'Maths', c: '', t: 'Exos', fait: false, pour: h(20), pj: 0 }] });
    window.__ECO.majWidget();
    try { return JSON.parse(window.__widget); } catch (e) { return null; }
  });
  dire('Widget : mini-cache (cours + devoirs du jour + maj)', !!wid && /SVT|Prochain|cours/.test(wid.cours) && /devoir/i.test(wid.devoirs) && !!wid.maj, JSON.stringify(wid));

  // 19) Point 12 : export .ics de l'emploi du temps (partage natif)
  const ics = await p.evaluate(() => {
    const now = Date.now();
    window.__ics = null;
    window.__ECO.setCache({ synchro: now, cours: [{ d: now + 36e5, f: now + 72e5, m: 'SVT', s: 'B12', p: 'M. Durand', a: false, st: '', t: false, x: false }, { d: now + 2 * 36e5, f: now + 3 * 36e5, m: 'Maths', s: '', p: '', a: true, st: 'Cours annulé', t: false, x: false }], devoirs: [] });
    window.__ECO.exporterAgenda();
    const c = window.__ics || '';
    return { envoye: !!window.__ics, cal: /BEGIN:VCALENDAR/.test(c) && /END:VCALENDAR/.test(c), vevent: (c.match(/BEGIN:VEVENT/g) || []).length, svt: /SUMMARY:SVT/.test(c), salle: /LOCATION:B12/.test(c) };
  });
  dire('Agenda : .ics généré et partagé (natif)', ics.envoye && ics.cal, JSON.stringify(ics));
  dire('Agenda : un VEVENT par cours non annulé (cours annulé exclu)', ics.vevent === 1 && ics.svt && ics.salle, JSON.stringify(ics));

  dire('Aucune erreur JavaScript', errs.length === 0, errs.join(' | '));
  await b.close();
  console.log(ok ? '\nTOUT EST VERT' : '\nÉCHECS CI-DESSUS');
  process.exit(ok ? 0 : 1);
})();
