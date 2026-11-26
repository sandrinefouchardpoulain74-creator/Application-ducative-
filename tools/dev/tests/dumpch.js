// Pour chaque chapitre à paires proches d'une matière : la question « pivot » à remplacer, la fiche, les autres questions
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => localStorage.setItem('jeux-profil', JSON.stringify({ onboarded: true })));
  await p.goto('file:///home/user/Application-ducative-/index.html#audit'); await p.waitForTimeout(300);
  const mat = process.argv[3];
  const pairs = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(l => l.includes('mots-clés communs')).map(l => { const m = l.match(/^ - (.*?) Q(\d+) et Q(\d+) :/); return m && [m[1], +m[2], +m[3]]; }).filter(x => x && x[0].startsWith(mat + ' /'));
  const r = await p.evaluate(([pairs, COURT]) => {
    const by = {}; pairs.forEach(([ou, i, j]) => { (by[ou] = by[ou] || []).push([i, j]); });
    return Object.entries(by).map(([ou, P]) => {
      const [m, n, ...t] = ou.split(' / '); const ch = window.__AUDIT.PROGRAMME.matieres.find(x => x.id === m).chapitres[n].find(c => c.titre === t.join(' / '));
      const cnt = {}; P.forEach(([i, j]) => { cnt[i] = (cnt[i] || 0) + 1; cnt[j] = (cnt[j] || 0) + 1; });
      // pivot : la question la plus souvent en cause, puis la plus longue ; on répète tant qu'il reste des paires
      const piv = []; let rest = P.slice();
      while (rest.length) { const c = {}; rest.forEach(([i, j]) => { c[i] = (c[i] || 0) + 1; c[j] = (c[j] || 0) + 1; }); const k = +Object.keys(c).sort((a, b) => c[b] - c[a] || ch.questions[b - 1][4].length - ch.questions[a - 1][4].length)[0]; piv.push(k); rest = rest.filter(([i, j]) => i !== k && j !== k); }
      const ess = (ch.fiche || []).map(s => s.t || (s.items || []).join(' ') || '').join(' ').slice(0, 1400);
      if (COURT) return '### ' + ou + '\n' + piv.map(k => 'R Q' + k + ' [' + ch.questions[k - 1][0] + '] ' + ch.questions[k - 1][4] + ' → ' + ch.questions[k - 1][5][0]).join('\n') + '\nT: ' + ch.questions.map((q, i) => piv.includes(i + 1) ? '' : (i + 1) + ') ' + q[4].replace(/^Que veut dire /, '').replace(/ \?$/, '') + '→' + q[5][0]).filter(Boolean).join(' | ');
      return '### ' + ou + '\nREMPLACER: ' + piv.map(k => 'Q' + k + ' [' + ch.questions[k - 1][0] + '] « ' + ch.questions[k - 1][4] + ' »').join(' ; ') + '\nFICHE: ' + ess + '\nNOTIONS: ' + ch.questions.map((q, i) => (i + 1) + ':' + q[2]).join(' | ');
    }).join('\n\n'); }, [pairs, !!process.env.COURT]);
  console.log(r); await b.close(); })();
