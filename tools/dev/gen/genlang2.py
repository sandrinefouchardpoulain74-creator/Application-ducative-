# Chapitres de langue à partir de listes de vocabulaire + questions écrites à la main
import sys; sys.path.insert(0, '/tmp/claude-0/-home-user-Application-ducative-/83bf41ce-d5a9-5ed1-95df-953d47e135c8/scratchpad/gen')
from genlang import chap, fichier
def C(lang, theme, titre, intro, cles, ex, ret, items, pool_extra=(), pairs=None):
    """items : 15 entrées ; ('v', difficulté, mot, sens) = question de vocabulaire automatique, sinon tuple complet
       (difficulté, notion, question, réponses, explication)."""
    voc = [(it[2], it[3]) for it in items if it[0] == 'v']
    pool = voc + list(pool_extra)
    qs, k = [], 0
    for it in items:
        if it[0] != 'v': qs.append(it); continue
        _, d, mot, sens = it
        others = [p for p in pool if p[0] != mot and p[1] != sens]
        dis = [others[(k + j) % len(others)] for j in range(3)]
        if k % 2 == 0:
            q = (d, sens[0].upper() + sens[1:], "Que veut dire « %s » ?" % mot, [sens] + [x[1] for x in dis], "« %s » veut dire « %s »." % (mot, sens))
        else:
            q = (d, sens[0].upper() + sens[1:], "Comment dit-on « %s » en %s ?" % (sens, lang), [mot] + [x[0] for x in dis], "En %s, « %s » se dit « %s »." % (lang, sens, mot))
        qs.append(q); k += 1
    vocab_txt = " ; ".join("%s (%s)" % (m, s) for m, s in voc)
    ess = intro + (" Vocabulaire du chapitre : " + vocab_txt + "." if voc else "")
    return chap(theme, titre, ess, cles, pairs or [list(v) for v in voc[:4]], ex, ret, qs)
