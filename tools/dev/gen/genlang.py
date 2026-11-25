# Génère src/data/<langue>-<niveau>.js à partir de descriptions compactes (fiche + 15 questions)
import json
J = lambda x: json.dumps(x, ensure_ascii=False)
R = "Relis le vocabulaire de la fiche."
def chap(theme, titre, ess, cles, voc, ex, ret, qs):
    assert len(qs) == 15, (titre, len(qs))
    d = [q[0] for q in qs]; assert (d.count(1), d.count(2), d.count(3)) == (5, 6, 4), (titre, d)
    L = ['  { theme: %s, titre: %s, fiche: [' % (J(theme), J(titre)),
         '    { h: "L\'essentiel", t: %s },' % J(ess),
         '    { h: "Les notions clés", items: %s },' % J(cles),
         '    { h: "Le vocabulaire", pairs: %s },' % J(voc),
         '    { h: "Un exemple", t: %s },' % J(ex),
         '    { h: "À retenir", items: %s }' % J(ret),
         '  ], questions: [']
    for i, q in enumerate(qs):
        dif, notion, question, reps, expl = q[:5]; rap = q[5] if len(q) > 5 else R
        if len(expl) < 20: expl = expl.rstrip('.') + ' : un mot à retenir.'
        assert len(reps) == 4 and len(set(reps)) == 4, (titre, question)
        L.append('    [%d, "notion", %s, %s, %s, [%s], %s]%s' % (dif, J(notion), J(rap), J(question), ", ".join(J(r) for r in reps), J(expl), "," if i < 14 else ""))
    L.append('  ] }')
    return "\n".join(L)
def fichier(path, entete, lang, niv, chapitres):
    s = "  // ===== %s =====\n  ajouterChapitres(%s, %s, [\n%s\n  ]);\n" % (entete, J(lang), J(niv), ",\n".join(chapitres))
    open(path, "w", encoding="utf-8").write(s); print("écrit", path)
