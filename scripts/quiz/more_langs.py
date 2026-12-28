"""Grec et polonais des lots 3 à 17 (28 déc. 2026). Ces lots ont été écrits en onze langues ; le grec et le polonais sont tenus à part,
dans translate_el.py et translate_pl.py, qui produisent data/seeds/quiz/el-001.json et pl-001.json (une entrée par question, clé : la phrase anglaise).
Chaque script de lot appelle add() juste avant d'écrire son fichier : régénérer un lot garde donc ses treize langues.
Un NOUVEAU lot (18 et suivants) s'écrit directement en treize langues dans son propre script, comme le lot 3, sans passer par ici."""
import json, os

SEEDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'seeds', 'quiz')
LANGS = ('el', 'pl')

def add(out):
    for lang in LANGS:
        path = os.path.join(SEEDS, f'{lang}-001.json')
        if not os.path.exists(path): continue   # langue pas encore traduite
        tr = {t['question']: t for t in json.load(open(path))}
        for q in out:
            t = tr.get(q['question'])
            assert t, f"{lang} : pas de traduction pour « {q['question']} » (compléter translate_{lang}.py)"
            q['i18n'][lang] = {'question': t['prompt'], **({'options': t['options']} if 'options' in t else {})}
    return out

# Usage direct : python3 scripts/quiz/more_langs.py  → ajoute le grec et le polonais aux fichiers lot-003.json à lot-017.json, sans rien changer d'autre.
# C'est la voie à suivre pour ces lots : leurs FICHIERS font foi. Plusieurs ont été corrigés à la main après les audits du 22 déc. 2026
# (mauvaises réponses « défendables » de la migration 087, portugais du Brésil, chinois) sans que leur script soit repris :
# relancer lot_003, 004, 006, 007, 008, 011, 012 ou 013 remettrait les anciens défauts.
if __name__ == '__main__':
    for n in range(3, 18):
        path = os.path.join(SEEDS, f'lot-{n:03d}.json')
        raw = open(path).read()
        indent = 1 if raw.startswith('[\n {') else 0
        data = add(json.loads(raw))
        json.dump(data, open(path, 'w'), ensure_ascii=False, indent=indent)
        print(f'lot {n:03d}', len(data), 'questions,', sorted(data[0]['i18n']))
