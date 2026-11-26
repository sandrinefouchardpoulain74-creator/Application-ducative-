// Utilisé par build.py : pour chaque fichier de src/data, dit quelles matières il remplit et résume ses chapitres
// (titre, thème, nombre de questions, présence d'une fiche), sans rien garder du contenu.
// Un fichier « découpable » ne contient que des appels ajouterChapitres() pour UNE seule matière.
const fs = require('fs'), vm = require('vm'), path = require('path');
const D = path.resolve(__dirname, '..', 'src', 'data'), out = [];
for (const f of fs.readdirSync(D).filter(x => x.endsWith('.js')).sort()) {
  const r = { f: f, ids: [], ok: false, ch: [] };
  if (!/^(00|01|zz)-/.test(f)) {
    try {
      vm.runInNewContext(fs.readFileSync(path.join(D, f), 'utf8'), { ajouterChapitres: (id, niv, liste) => {
        if (!r.ids.includes(id)) r.ids.push(id);
        liste.forEach(c => r.ch.push([niv, c.titre, c.theme == null ? null : c.theme, c.questions ? c.questions.length : 0, c.fiche ? 1 : 0]));
      } });
      r.ok = r.ids.length === 1;
    } catch (e) {   // le fichier dépend d'un autre (variable commune) : il reste dans index.html, avec toute sa matière
      r.ok = false;
      const txt = fs.readFileSync(path.join(D, f), 'utf8'), re = /ajouterChapitres\(\s*"([^"]+)"/g; let m;
      while ((m = re.exec(txt))) if (!r.ids.includes(m[1])) r.ids.push(m[1]);
    }
  }
  if (!r.ok) r.ch = [];
  out.push(r);
}
process.stdout.write(JSON.stringify(out));
