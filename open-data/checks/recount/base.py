import csv,io,gzip,json,os,re,numpy as np
from scipy import sparse
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..',''); P=R+'raw/data-neuroquery_version-1_'; OUT=R+'checks/recount/out/'; os.makedirs(OUT,exist_ok=True)
def tsv(n):
    L=list(csv.reader(io.StringIO(gzip.open(P+n+".tsv.gz","rt",encoding="utf8",newline="").read(),newline=""),delimiter="\t"))
    return [l for l in L if l][1:]
meta=tsv('metadata'); ids=[r[0] for r in meta]; titles=[r[1] for r in meta]
N=len(ids); pos={i:k for k,i in enumerate(ids)}
co=tsv('coordinates'); cs=np.array([pos.get(r[0],-1) for r in co]); X=np.array([[float(v) for v in r[-3:]] for r in co])
areas=json.load(open(R+'config/areas.json'))['areas']; T=json.load(open(R+'config/topics.json')); topics=T['topics']
def loadlit(D=(6,8,10,12)):
    lit={}
    ok=cs>=0
    for a in areas:
        C=np.array(a['centers'],float); d=np.sqrt(((X[:,None]-C[None])**2).sum(2)).min(1)
        for m in D:
            v=np.zeros(N,bool); v[cs[ok&(d<=m)]]=True; lit[a['id'],m]=v
    return lit
def features():
    V=open(P+'vocab-neuroquery156521_vocabulary.txt',encoding='utf8').read().split('\n')
    if V[-1]=='':V.pop()
    M=[sparse.load_npz(P+f'vocab-neuroquery156521_source-{s}_type-count_features.npz').tocsc() for s in('title','abstract')]
    return V,M
def mentions(V,M,skip=True):
    S=set(T['skip_phrases_with']) if skip else set()
    toks=[v.split() for v in V]; first={}
    for j,t in enumerate(toks):
        if S&set(t):continue
        for w in set(t): first.setdefault(w,[]).append(j)
    B=((M[0]!=0).astype(int)+(M[1]!=0).astype(int)).tocsc(); out={}; cols={}
    for t in topics:
        J=set()
        for w in t['words']:
            q=w.split()
            for j in first.get(q[0],[]):
                k=toks[j]
                if any(k[i:i+len(q)]==q for i in range(len(k)-len(q)+1)):J.add(j)
        cols[t['id']]=J
        out[t['id']]=np.asarray(B[:,sorted(J)].sum(1)).ravel()>0
    return out,cols
