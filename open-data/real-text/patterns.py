# python3 -I open-data/real-text/patterns.py : how the reader did on negation, lesion, animal and quote sentences. Written after scoring.
import json, re
from pathlib import Path
D = Path(__file__).resolve().parent
rd = lambda f: json.loads((D / f).read_text())
S, A, L = rd('sentences.json'), {r['id']: r for r in rd('answers.json')['rows']}, {r['id']: r for r in rd('labels.json')['rows']}
R = set(rd('draw.json')['random_150'])
P = {'negation': r"\b(not|no|never|cannot|without|neither|nor)\b|n['’]t\b",
     'lesion or damage': r"\b(lesion\w*|damag\w*|injur\w*|atroph\w*|stroke)\b",
     'animal study': r"\b(mice|mouse|rats?|rodents?|monkeys?|primates?|animals?|zebrafish)\b",
     'quote marks': r'[“"]'}
out = {}
for name, p in P.items():
    ids = [s['id'] for s in S if re.search(p, s['text'], re.I)]
    flag = [i for i in ids if A[i]['label'] == 'too_strong']
    rnd = [i for i in ids if i in R]
    out[name] = {'sentences': len(ids), 'flagged': len(flag),
                 'false_alarms': [i for i in flag if L[i]['label'] != 'too_strong'],
                 'in_random_150': len(rnd),
                 'misses_in_random_150': [i for i in rnd if L[i]['label'] == 'too_strong' and A[i]['label'] != 'too_strong']}
    print(name, out[name])
(D / 'patterns.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
