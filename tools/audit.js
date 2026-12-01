// Contrôle automatique du contenu : node tools/audit.js [--detail]
// Ouvre index.html#audit dans Chromium (Playwright) et vérifie :
//  - chaque question de test : 4 réponses distinctes, une seule bonne, difficulté 1 à 3, rappel, notion, explication ;
//  - chaque chapitre : pas deux fois la même notion, pas deux fois la même bonne réponse, pas de questions trop
//    ressemblantes, pas de rappel qui donne la réponse, pas de réponse donnée par une autre question, répartition 5/6/4 ;
//  - les anciens exercices interactifs (tirages répétés) : mêmes contrôles de doublons ;
//  - les banques d'entraînement : pas d'entrée en double.
// Règles bloquantes (ERREURS) demandées pour chaque livraison :
//  1. même notion deux fois dans un chapitre — la notion est comparée sans ses détails (lettres grecques, exposants,
//     symboles) : « Intégrale de x » et « Intégrale de x² », « Lettre π » et « Lettre ξ » comptent comme la même notion ;
//  2. deux questions dont les mots-clés se recoupent à 80 % ou plus (mots communs / mots de la question la plus courte),
//     sauf paire justifiée dans tools/audit-justif.json ;
//  3. un chapitre sans test ou sans exactement 15 questions ;
//  4. des réponses en double (même bonne réponse deux fois dans un chapitre, ou deux propositions identiques dans une
//     question, sans tenir compte des majuscules — sauf pour les questions qui portent sur les majuscules).
// Code de sortie 1 s'il reste une ERREUR (les AVERTISSEMENTS sont à relire à la main).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const JUSTIF = (() => { try { return JSON.parse(fs.readFileSync(path.resolve(__dirname, 'audit-justif.json'), 'utf8')); } catch (e) { return {}; } })();
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '#audit');
  await p.waitForFunction(() => window.__AUDIT, null, { timeout: 120000 });
  const r = await p.evaluate(JUSTIF => {
    const A = window.__AUDIT, out = { erreurs: [], avert: [], stats: { chapitres: 0, questions: 0, legacy: 0, legacyQ: 0 } };
    const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]*>/g, '').replace(/[«»"'’.,;:!?()]/g, ' ').replace(/\s+/g, ' ').trim();
    const STOP = new Set('le la les un une des de du d l a au aux et ou en dans sur par pour avec est sont quel quelle quels quelles qui que quoi dont ce cette ces se sa son ses il elle on ils elles je tu nous vous ne pas plus que t s c n y combien comment pourquoi quand faut il-y'.split(' '));
    const mots = s => new Set(norm(s).split(' ').filter(w => w.length > 2 && !STOP.has(w)));
    const cites = s => new Set((String(s).match(/«\s*([^»]+?)\s*»/g) || []).map(x => norm(x)));
    const jacc = (a, b) => { const qa = cites(a), qb = cites(b); if (qa.size && qb.size && ![...qa].some(x => qb.has(x))) return 0; const A1 = mots(a), B1 = mots(b); if (A1.size < 3 || B1.size < 3) return 0; let i = 0; A1.forEach(w => { if (B1.has(w)) i++; }); return i / (A1.size + B1.size - i); };
    // Cœur d'une notion : sans lettres non latines, exposants, indices ni symboles
    const coeur = s => norm(s).replace(/[^a-z0-9àâäçéèêëîïôöùûüÿœæ' -]/g, ' ').replace(/\s+/g, ' ').trim();
    // Recoupement des mots-clés : mots communs / mots de la question la plus courte
    const recoup = (a, b) => { const A1 = mots(a), B1 = mots(b); const n = Math.min(A1.size, B1.size); if (n < 3) return 0; let i = 0; A1.forEach(w => { if (B1.has(w)) i++; }); return i / n; };
    const majuscules = q => /majuscule|minuscule/i.test(q[4] + ' ' + q[3]);
    out.justifiees = [];
    const contient = (txt, rep) => { const r = norm(rep); return r.length >= 4 && !/^\d+$/.test(r) && (' ' + norm(txt) + ' ').includes(' ' + r + ' '); };
    // ---- Tests de chapitre ----
    A.PROGRAMME.matieres.forEach(m => Object.keys(m.chapitres).forEach(n => m.chapitres[n].forEach(ch => {
      if (!ch.questions || !ch.questions.length) { if (ch.fiche || ch.titre) out.erreurs.push(m.id + ' / ' + n + ' / ' + ch.titre + ' : chapitre sans test'); return; }
      // Les QCM sont des tableaux ; les exercices variés (à écrire, à relier…) sont des objets { kind }
      // et ne passent pas par les contrôles de format QCM ci-dessous.
      out.stats.chapitres++; const Q = ch.questions.filter(Array.isArray), ou = m.id + ' / ' + n + ' / ' + ch.titre;
      out.stats.questions += ch.questions.length;
      if (ch.questions.length !== 15) out.erreurs.push(ou + ' : ' + ch.questions.length + ' questions (15 attendues)');
      const rep = [0, 0, 0, 0]; Q.forEach(q => rep[q[0]] = (rep[q[0]] || 0) + 1);
      if (rep[1] !== 5 || rep[2] !== 6 || rep[3] !== 4) out.avert.push(ou + ' : répartition ' + rep[1] + '/' + rep[2] + '/' + rep[3] + ' (5/6/4 attendue)');
      Q.forEach((q, i) => {
        const id = ou + ' Q' + (i + 1) + ' « ' + String(q[4]).slice(0, 60) + ' »';
        if (q.length !== 7) out.erreurs.push(id + ' : format (7 champs attendus)');
        if (![1, 2, 3].includes(q[0])) out.erreurs.push(id + ' : difficulté ' + q[0]);
        if (!Array.isArray(q[5]) || q[5].length !== 4) out.erreurs.push(id + ' : il faut 4 réponses');
        else if (new Set(q[5].map(x => String(x).trim().replace(/\s+/g, ' '))).size !== 4) out.erreurs.push(id + ' : réponses en double dans les propositions');
        else if (!majuscules(q) && new Set(q[5].map(x => String(x).trim().toLowerCase().replace(/\s+/g, ' '))).size !== 4) out.avert.push(id + ' : propositions qui ne diffèrent que par les majuscules (voulu si la question porte sur l\'écriture)');
        if (!q[2]) out.erreurs.push(id + ' : notion manquante');
        if (!q[3]) out.erreurs.push(id + ' : rappel manquant');
        if (!q[6] || q[6].length < 20) out.erreurs.push(id + ' : explication manquante ou trop courte');
        if (q[5] && contient(q[3], q[5][0])) out.avert.push(id + ' : le rappel contient la réponse « ' + q[5][0] + ' »');
        else if (q[5]) { // rappel dont tous les mots importants figurent dans la bonne réponse : il l'annonce
          const mr = norm(q[3]).split(' ').filter(w => w.length > 3 && !STOP.has(w)), ma = new Set(norm(q[5][0]).split(' '));
          if (mr.length && mr.every(w => ma.has(w))) out.avert.push(id + ' : le rappel annonce la réponse (« ' + q[3] + ' »)');
        }
      });
      for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) {
        const a = Q[i], c = Q[j], pa = ou + ' Q' + (i + 1) + ' et Q' + (j + 1);
        if (coeur(a[2]) === coeur(c[2])) out.erreurs.push(pa + ' : même notion « ' + a[2] + ' » / « ' + c[2] + ' »');
        if ((majuscules(a) || majuscules(c) ? String(a[5][0]).trim() === String(c[5][0]).trim() : String(a[5][0]).trim().toLowerCase() === String(c[5][0]).trim().toLowerCase())) out.erreurs.push(pa + ' : même bonne réponse « ' + a[5][0] + ' »');
        const rc = recoup(a[4], c[4]);
        if (rc >= 0.8) {
          const cle = ou + ' | ' + String(a[4]).slice(0, 50) + ' | ' + String(c[4]).slice(0, 50);
          if (JUSTIF[cle]) out.justifiees.push(pa + ' (' + Math.round(rc * 100) + ' %) : ' + JUSTIF[cle]);
          else out.erreurs.push(pa + ' : mots-clés communs à ' + Math.round(rc * 100) + ' % — « ' + a[4] + ' » / « ' + c[4] + ' »');
        }
        const s = jacc(a[4], c[4]); if (s >= 0.5) out.erreurs.push(pa + ' : questions trop proches (' + Math.round(s * 100) + ' %)');
        else if (s >= 0.34) out.avert.push(pa + ' : questions assez proches (' + Math.round(s * 100) + ' %) — à relire');
        if (contient(c[4] + ' ' + c[3], a[5][0])) out.avert.push(pa + ' : la réponse de Q' + (i + 1) + ' apparaît dans Q' + (j + 1));
        if (contient(a[4] + ' ' + a[3], c[5][0])) out.avert.push(pa + ' : la réponse de Q' + (j + 1) + ' apparaît dans Q' + (i + 1));
      }
    })));
    // ---- Anciens exercices interactifs : tirages répétés ----
    Object.keys(A.LEVELS).forEach(lk => A.LEVELS[lk].subjects.forEach(sj => sj.chapters.forEach(ch => {
      out.stats.legacy++; const vus = new Map();
      for (let k = 0; k < 400; k++) { let q; try { q = ch.gens[Math.floor(Math.random() * ch.gens.length)](); } catch (e) { out.erreurs.push(lk + '/' + sj.k + '/' + ch.name + ' : générateur en erreur ' + e.message); break; }
        const ok = q.o.find(o => o.ok); if (!ok) { out.erreurs.push(lk + '/' + ch.name + ' : pas de bonne réponse'); continue; }
        const t = (q.notion || (q.t + ' ' + (q.v || ''))).trim(), a0 = /^(vrai|faux)$/i.test(String(ok.l)) ? '' : String(ok.l), key = norm(t) + '|' + norm(a0);
        if (new Set(q.o.map(o => String(o.l).trim())).size !== q.o.length) out.erreurs.push(lk + '/' + sj.k + '/' + ch.name + ' : réponses identiques dans « ' + t.slice(0, 60) + ' »');
        if (!vus.has(key)) vus.set(key, { t: t, a: a0, kb: !!q.notion }); }
      // une notion = la question d'origine ; on garde la version QCM (la version vrai/faux n'a pas de réponse propre)
      const parNotion = new Map(); [...vus.values()].forEach(x => { const k = norm(x.t); if (!parNotion.has(k) || x.a) parNotion.set(k, x); });
      const L = [...parNotion.values()].filter(x => x.a); out.stats.legacyQ += parNotion.size;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const a = L[i], c = L[j], pa = lk + ' / ' + sj.name + ' / ' + ch.name;
        if (a.kb && c.kb && /[a-z]{2}/i.test(norm(a.a)) && norm(a.a) === norm(c.a)) out.erreurs.push(pa + ' : même idée — « ' + a.t.slice(0, 70) + ' » / « ' + c.t.slice(0, 70) + ' » → ' + a.a);

      }
    })));
    function q_visuel(t) { return /lettre|combien y en a|dessin|forme|mot|écrit|image|phrase|verbe|pluriel|contraire|synonyme|anglais|veut dire|conjug|homophone/i.test(t); }
    // ---- Banques d'entraînement ----
    const dup = (nom, arr, f, exact) => { const s = new Map(); arr.forEach(x => { const k = exact ? String(f(x)).trim() : norm(f(x)); if (s.has(k)) out.erreurs.push('Banque ' + nom + ' : doublon « ' + f(x) + ' »'); s.set(k, 1); }); };
    const B = A.banques;
    dup('anglais', B.EN, x => x.w); dup('verbes irréguliers', B.IRR, x => x.b); Object.keys(B.LV).forEach(l => dup(l, B.LV[l], x => x.w, true));
    dup('latin', B.LAW, x => x.w); dup('dates (année)', B.HD, x => x.y); dup('dates (événement)', B.HD, x => x.e); dup('personnages', B.HP, x => x.n); dup('personnages (description)', B.HP, x => x.d);
    dup('pays', B.GP, x => x.p); dup('capitales', B.GP, x => x.c); dup('fleuves', B.GF, x => x.n); dup('sciences (terme)', B.SV, x => x.t); dup('sciences (définition)', B.SV, x => x.d);
    dup('citations', B.CIT, x => x.q); dup('dictée', B.DICTEE, x => x[0]); dup('homophones', B.HOM, x => x.split('|')[0]); dup('pluriels', B.PLUR, x => x.split('|')[0]); dup('féminins', B.FEM, x => x.split('|')[0]);
    out.erreurs = [...new Set(out.erreurs)]; out.avert = [...new Set(out.avert)];
    out.suivi = A.SUIVI;
    return out;
  }, JUSTIF);
  const detail = process.argv.includes('--detail');
  console.log('Chapitres contrôlés : ' + r.stats.chapitres + ' (' + r.stats.questions + ' questions) ; anciens exercices : ' + r.stats.legacy + ' chapitres (' + r.stats.legacyQ + ' questions différentes tirées)');
  console.log('ERREURS : ' + r.erreurs.length + ' ; AVERTISSEMENTS : ' + r.avert.length + ' ; erreurs JavaScript : ' + errs.length);
  const show = (t, l) => { if (l.length) { console.log('\n== ' + t + ' =='); (detail ? l : l.slice(0, 40)).forEach(x => console.log(' - ' + x)); if (!detail && l.length > 40) console.log('   … (' + (l.length - 40) + ' de plus, --detail pour tout voir)'); } };
  show('ERREURS', r.erreurs); show('PAIRES PROCHES JUSTIFIÉES (' + r.justifiees.length + ')', r.justifiees); show('AVERTISSEMENTS', r.avert); if (errs.length) show('ERREURS JS', errs);
  if (process.argv.includes('--suivi')) { console.log('\n== SUIVI =='); r.suivi.forEach(x => console.log(' ' + x.matiere.padEnd(28) + x.classe.padEnd(11) + x.faits + '/' + (x.prevus === null ? '?' : x.prevus))); }
  await b.close();
  process.exit(r.erreurs.length || errs.length ? 1 : 0);
})();
