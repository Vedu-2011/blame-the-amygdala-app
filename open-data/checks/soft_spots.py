"""Recount for the write-ups, added after the results (Dec 23, 2026). Reads the raw NeuroQuery files with its own code
and rescores the saved model. Does not import scripts/. Writes data/soft_spots.json.  .venv/bin/python checks/soft_spots.py"""
import csv, gzip, hashlib, json, re
from collections import Counter, defaultdict
from pathlib import Path
import numpy as np, scipy.sparse as sp
R = Path(__file__).resolve().parent.parent
RAW = str(R / 'raw/data-neuroquery_version-1_')
cfg = json.load(open(R / 'config/topics.json')); skip = set(cfg['skip_phrases_with'])
words = {t['id']: t['words'] for t in cfg['topics']}
centers = next(a['centers'] for a in json.load(open(R / 'config/areas.json'))['areas'] if a['id'] == 'amygdala')

def table(name):
    with gzip.open(f'{RAW}{name}.tsv.gz', 'rt', newline='') as f: return list(csv.DictReader(f, delimiter='\t'))
meta = table('metadata'); ids = [m['id'] for m in meta]; N = len(ids)
points = defaultdict(list)
for c in table('coordinates'): points[c['id']].append((float(c['x']), float(c['y']), float(c['z'])))
vocab = open(RAW + 'vocab-neuroquery156521_vocabulary.txt').read().splitlines()
F = [sp.load_npz(f'{RAW}vocab-neuroquery156521_source-{s}_type-count_features.npz').tocsr() for s in ('title', 'abstract')]

def studies_with(wordlist):
    pat = re.compile(r'(?:^| )(?:' + '|'.join(map(re.escape, wordlist)) + r')(?= |$)')
    cols = {j for j, v in enumerate(vocab) if pat.search(v) and not skip & set(v.split())}
    return {i for M in F for i in range(N) if cols.intersection(M.indices[M.indptr[i]:M.indptr[i + 1]])}

lit = {i for i, k in enumerate(ids) if any(sum((a - b) ** 2 for a, b in zip(p, c)) <= 64 for p in points[k] for c in centers)}
fear, emo = studies_with(words['fear_anxiety']), studies_with(words['emotion'])
never = lit - fear
amyg = dict(studies=N, lit=len(lit), mention_fear=len(lit & fear), never=len(never), emotion=len(lit & emo),
    never_but_emotion=len(never & emo), fear_or_emotion=len(lit & (fear | emo)), all_fear=len(fear), all_fear_or_emotion=len(fear | emo))

# The saved model, scored again on the held-out studies that mention exactly one of the eight topics.
model = json.load(open(R / 'data/model.json')); mt = cfg['model_topics']
norm = lambda t: re.sub(r'[^a-z0-9]+', ' ', t.lower()).strip()
held = [i for i, m in enumerate(meta) if int(hashlib.sha256(('amygdala-heldout-v1|' + norm(m['title'])).encode()).hexdigest(), 16) % 4 == 0]
has = {k: set().union(*(studies_with(words[t]) for t in v)) for k, v in mt.items()}
test = [(i, next(k for k in mt if i in has[k])) for i in held if sum(i in has[k] for k in mt) == 1]
grid, W, b = np.array(model['grid'], float), np.array(model['weights']), np.array(model['intercept'])

def guess(i):
    P = np.array(points[ids[i]])
    near = np.exp(-((P[:, None] - grid[None]) ** 2).sum(2) / (2 * model['blur'] ** 2)).sum(0)
    return model['labels'][int(np.argmax(W @ (1 - np.exp(-near)) + b))]
got = [(t, guess(i)) for i, t in test]
def score(rows):
    top, n = Counter(t for t, _ in rows).most_common(1)[0]
    return dict(right=sum(t == g for t, g in rows), of=len(rows), best_single_answer=top, single_right=n)
topic_model = dict(held_out=len(held), one_topic=len(test), all=score(got),
    without={k: score([r for r in got if r[0] != k]) for k in mt}, said_memory=sum(g == 'memory' for _, g in got))

# The studies with a point near a named area: the model against the one area whose training studies agree most.
areas = json.load(open(R / 'config/areas.json'))['areas']; everything = {k: i for i, k in enumerate(ids)}
xyz = np.array([p for k in ids for p in points[k]]); owner = np.array([everything[k] for k in ids for _ in points[k]])
def near(area, mm=8): return set(owner[np.min([((xyz - np.array(c)) ** 2).sum(1) for c in area['centers']], 0) <= mm * mm].tolist())
in_held = set(held); topic_of = {i: next(k for k in mt if i in has[k]) for i in range(N) if sum(i in has[k] for k in mt) == 1}
train = {i: t for i, t in topic_of.items() if i not in in_held}
best = []
for a in areas:
    if a.get('joined_from'): continue
    L = near(a); c = Counter(train[i] for i in L if i in train); top, n = max(c.items(), key=lambda kv: (kv[1], -list(mt).index(kv[0])))
    best.append((n / sum(c.values()), top, L))
named = [(i, t, g) for (i, t), (_, g) in zip(test, got) if any(i in L for _, _, L in best)]
topic_model.update(train=len(train), named_area=dict(of=len(named), model=sum(t == g for _, t, g in named),
    best_single_area=sum(max((b for b in best if i in b[2]), key=lambda b: b[0])[1] == t for i, t, _ in named)))
by_id = {a['id']: a for a in areas}; love = studies_with(words['love'])
insula = dict(love_all=len(love), **{f'lit_{mm}mm': len(near(by_id['insula'], mm)) for mm in (6, 8, 10, 12)}, love_8mm=len(near(by_id['insula']) & love))
amyg['never_share_by_mm'] = {mm: round(1 - len(near(by_id['amygdala'], mm) & fear) / len(near(by_id['amygdala'], mm)), 4) for mm in (6, 8, 10, 12)}

rows = json.load(open(R / 'eval/final_score.json'))['rows']
def sent(rs): return dict(of=len(rs), reader=sum(r['reader'] == r['truth'] for r in rs), rule=sum(r['baseline'] == r['truth'] for r in rs))
sentences = dict(all=sent(rows), fair=sent([r for r in rows if r['truth'] == 'fair']), not_fair=sent([r for r in rows if r['truth'] != 'fair']),
    rule_ever_said_fair=any(r['baseline'] == 'fair' for r in rows))
out = dict(amygdala=amyg, insula=insula, topic_model=topic_model, sentences=sentences)
(R / 'data/soft_spots.json').write_text(json.dumps(out, indent=1) + '\n')
print(json.dumps(out, indent=1))
