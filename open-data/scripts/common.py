import json, hashlib, re, numpy as np, scipy.sparse as sp, pandas as pd
from pathlib import Path
R=Path(__file__).resolve().parent.parent
P=str(R/'raw/data-neuroquery_version-1_')
A=json.load(open(R/'config/areas.json')); TJ=json.load(open(R/'config/topics.json'))
AREAS=A['areas']; TOPICS=TJ['topics']; MODEL=TJ['model_topics']; DIST=(6,8,10,12)
def load():
    m=pd.read_csv(P+'metadata.tsv.gz',sep='\t',dtype={'id':str}); c=pd.read_csv(P+'coordinates.tsv.gz',sep='\t',dtype={'id':str})
    ix={k:i for i,k in enumerate(m.id)}; return m,c[['x','y','z']].to_numpy(float),c.id.map(ix).to_numpy()
def phrases():
    V=[l.rstrip('\n') for l in open(P+'vocab-neuroquery156521_vocabulary.txt')]
    F=sum(sp.load_npz(f'{P}vocab-neuroquery156521_source-{s}_type-count_features.npz') for s in('title','abstract')).tocsc()
    assert len(V)==F.shape[1]; return V,F
SKIP=set(TJ['skip_phrases_with']); _ix={}
def columns(words,V):
    "Columns whose phrase contains one of the words. Phrases that name a place ('motor cortex') do not count as a mention."
    if not _ix:
        for j,v in enumerate(V):
            k=v.split()
            if not SKIP&set(k):
                for t in set(k): _ix.setdefault(t,[]).append(j)
    return sorted({j for w in words for j in _ix.get(w.split()[0],[]) if f' {w} ' in f' {V[j]} '})
def mentions(V,F):
    return {t['id']:np.asarray(F[:,columns(t['words'],V)].sum(1)).ravel()>0 for t in TOPICS}
def lit(xyz,s,n,centers,r):
    h=np.zeros(n,bool)
    for q in centers: h[s[((xyz-np.array(q))**2).sum(1)<=r*r]]=True
    return h
def norm(t): return re.sub(r'[^a-z0-9]+',' ',str(t).lower()).strip()
def heldout(titles):
    "25% of studies, by title, so a repeated paper can never sit on both sides"
    return np.array([int(hashlib.sha256(('amygdala-heldout-v1|'+norm(t)).encode()).hexdigest(),16)%4==0 for t in titles])
