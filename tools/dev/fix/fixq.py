# Remplace une question (repérée par un extrait unique de son énoncé) dans src/data/*.js
import glob, json, sys
FILES = sorted(glob.glob('/home/user/Application-ducative-/src/data/*.js'))
def J(x): return json.dumps(x, ensure_ascii=False)
def repl(extrait, notion, rappel, question, reps, expl, diff=None, fichier=None):
    hits = []
    for f in FILES if not fichier else [f for f in FILES if fichier in f]:
        L = open(f, encoding='utf-8').read().split('\n')
        for i, l in enumerate(L):
            t = l.strip()
            if t.startswith('[') and extrait in l and t.count('"') >= 10: hits.append((f, i))
    if len(hits) != 1: sys.exit('Extrait %r : %d occurrences %s' % (extrait, len(hits), hits[:3]))
    f, i = hits[0]; L = open(f, encoding='utf-8').read().split('\n'); old = L[i]
    ind = old[:len(old) - len(old.lstrip())]
    d0 = int(old.strip()[1]); typ = old.strip().split(',')[1].strip()
    L[i] = ind + '[%d, %s, %s, %s, %s, [%s], %s],' % (diff or d0, typ, J(notion), J(rappel), J(question), ', '.join(J(r) for r in reps), J(expl))
    if not old.rstrip().endswith(','): L[i] = L[i][:-1]
    open(f, 'w', encoding='utf-8').write('\n'.join(L))
    print('OK', f.split('/')[-1], '|', old.strip()[:90], '\n   →', question[:90])
def texte(extrait, avant, apres):
    hits = [(f, l) for f in FILES for l in open(f, encoding='utf-8').read().split('\n') if extrait in l]
    if len(hits) != 1: sys.exit('Extrait %r : %d occurrences' % (extrait, len(hits)))
    f = hits[0][0]; s = open(f, encoding='utf-8').read(); assert s.count(avant) == 1, avant
    open(f, 'w', encoding='utf-8').write(s.replace(avant, apres)); print('OK texte', f.split('/')[-1], avant[:60], '→', apres[:60])
