"""Added after the results (Dec 24, 2026), because a reviewer asked. Does combining the named areas explain the model's lead over one area?
Trains the same kind of model on yes/no for each named area (a point within 8 mm), same studies and split as scripts/model.py.
It also asks how many points fall inside those areas, and trains the map model on only the points inside, then only the points outside.
The penalty is picked by cross-validation inside the training studies. Writes data/all_areas.json. It doesn't change the model or its score.
.venv/bin/python -W ignore checks/all_areas.py"""
import os, sys, json; os.environ.setdefault('OMP_NUM_THREADS', '2'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '2')
from pathlib import Path; sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'scripts'))
from model import *
m, xyz, s, y, one, h = setup(); n = len(m); tr = np.flatnonzero(one & ~h); te = np.flatnonzero(one & h)
single = [a for a in AREAS if not a.get('joined_from')]
H = np.stack([lit(xyz, s, n, a['centers'], 8) for a in single], 1).astype(float); q = H[te].any(1)
sv = json.load(open(R / 'data/model.json')); g = np.array(sv['grid'], float); x3, s3 = sub(xyz, s, te)
full = (features(x3, s3, len(te), g, sv['blur']) @ np.array(sv['weights']).T + np.array(sv['intercept'])).argmax(1) == y[te]
T = np.stack([np.bincount(y[tr][H[tr, j] > 0], minlength=8) for j in range(len(single))]); guess, conf = T.argmax(1), T.max(1) / T.sum(1)
best = np.array([r.any() and guess[np.where(r > 0, conf, -1).argmax()] == t for r, t in zip(H[te], y[te])])
def cv(C): return np.mean([(LogisticRegression(alpha=1/C, max_iter=1000).fit(H[tr][a], y[tr][a]).predict(H[tr][b]) == y[tr][b]).mean() for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(H[tr], y[tr])])
Cs = (.003, .01, .03, .1, .3, 1., 3.); acc = [float(cv(C)) for C in Cs]; C = Cs[int(np.argmax(acc))]
areas = LogisticRegression(alpha=1/C, max_iter=3000).fit(H[tr], y[tr]).predict(H[te]) == y[te]
rng = np.random.default_rng(20261224); f = lambda d: dict(zip(('value', 'low', 'high'), ci(np.asarray(d, float)[q], rng)))
pct = lambda d: f(d)
out = dict(areas=len(single), test_with_named_area=int(q.sum()), penalty_C=C, cv_accuracy=[round(a, 4) for a in acc], model=pct(full), all_areas_together=pct(areas), best_single_area=pct(best),
           model_minus_all_areas=pct(full.astype(float) - areas), all_areas_minus_best_single=pct(areas.astype(float) - best))
near = np.zeros(len(xyz), bool)
for a in single:
    for c in a['centers']: near |= ((xyz - np.array(c)) ** 2).sum(1) <= 64
intest = np.isin(s, te); cfg = json.load(open(R / 'data/model_tuning.json'))[0]; G = grid(cfg['grid'])
def map_on(keep):
    def X(ix):
        mp = np.full(n, -1); mp[ix] = np.arange(len(ix)); k = keep & (mp[s] >= 0); return features(xyz[k], mp[s[k]], len(ix), G, cfg['blur'])
    A = X(tr); u = A.mean(0) > .001
    return LogisticRegression(alpha=1/cfg['C'], max_iter=3000).fit(A[:, u], y[tr]).predict(X(te)[:, u]) == y[te]
out.update(share_of_test_points_inside_areas=round(float(near[intest].mean()), 4), map_model_points_inside_only=pct(map_on(near)), map_model_points_outside_only=pct(map_on(~near)))
(R / 'data/all_areas.json').write_text(json.dumps(out, indent=1) + '\n'); print(json.dumps(out, indent=1))
