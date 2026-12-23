"""Step 3: the topic model. `python scripts/model.py tune` picks settings by cross-validation inside the training studies.
`python scripts/model.py final` trains, rounds the weights, writes data/model.json, and scores ONCE on the held-out studies."""
import sys, os
os.environ.setdefault('OMP_NUM_THREADS','1'); os.environ.setdefault('OPENBLAS_NUM_THREADS','1')
from common import *
from concurrent.futures import ProcessPoolExecutor
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold
LAB=list(MODEL)
def grid(sp_):
    g=np.stack(np.meshgrid(np.arange(-66,67,sp_),np.arange(-102,73,sp_),np.arange(-48,79,sp_),indexing='ij'),-1).reshape(-1,3).astype(float)
    return g
def features(xyz,s,n,g,sig):
    "1 - exp(-sum of blurred points): near 1 if the study has points there, 0 if none. Repeated points add little."
    ax=[];u=[]
    for k in range(3): v,w=np.unique(g[:,k],return_inverse=True);ax.append(v);u.append(w)
    X=np.zeros((n,len(g)),np.float64); o=np.argsort(s,kind='stable'); b=np.searchsorted(s[o],np.arange(n+1)); xs=xyz[o]
    for i in range(n):
        q=xs[b[i]:b[i+1]]
        if len(q):
            e=[np.exp(-(q[:,[k]]-ax[k][None])**2/(2*sig*sig)) for k in range(3)]  # the blur splits by axis, so this is exact
            X[i]=np.einsum('pi,pj,pk->ijk',*e,optimize=True)[u[0],u[1],u[2]]
    return 1-np.exp(-X)
def setup():
    m,xyz,s=load();V,F=phrases();M=mentions(V,F)
    Y=np.stack([np.any([M[x] for x in v],0) for v in MODEL.values()],1);one=Y.sum(1)==1
    return m,xyz,s,Y.argmax(1),one,heldout(m.title)
def sub(xyz,s,idx):
    mp=np.full(s.max()+1,-1);mp[idx]=np.arange(len(idx));k=mp[s]>=0;return xyz[k],mp[s[k]]
def one_cfg(a):
    sp_,sig,Cs=a;m,xyz,s,y,one,h=setup();tr=np.flatnonzero(one&~h);x2,s2=sub(xyz,s,tr);g=grid(sp_)
    X=features(x2,s2,len(tr),g,sig);X=X[:,X.mean(0)>.005].astype(np.float32);yy=y[tr];out=[]
    for C in Cs:
        r=[]
        for a_,b_ in StratifiedKFold(5,shuffle=True,random_state=0).split(X,yy):
            c=LogisticRegression(alpha=1/C,max_iter=400,tol=1e-3).fit(X[a_],yy[a_]);r.append((c.predict(X[b_])==yy[b_]).mean())
        out.append(dict(grid=sp_,blur=sig,C=C,cv_accuracy=round(float(np.mean(r)),4)))
    return out
def tune():
    cf=[(g,b,(.001,.003,.01,.03,.1,.3,1.)) for g in(12,10) for b in(6,9,12)]  # the grid and blur choices are fixed in docs/PREREG.md
    with ProcessPoolExecutor(3) as ex: res=sum(ex.map(one_cfg,cf),[])
    res.sort(key=lambda r:-r['cv_accuracy']);json.dump(res,open(R/'data/model_tuning.json','w'),indent=1)
    for r in res: print(r)
def ci(d,rng,B=10000):
    d=np.asarray(d,float);b=np.array([d[rng.integers(0,len(d),len(d))].mean() for _ in range(B)]);return [round(float(v),4) for v in(d.mean(),*np.percentile(b,[2.5,97.5]))]
def final():
    cfg=json.load(open(R/'data/model_tuning.json'))[0];m,xyz,s,y,one,h=setup();n=len(m);g=grid(cfg['grid'])
    tr=np.flatnonzero(one&~h);te=np.flatnonzero(one&h)
    x2,s2=sub(xyz,s,tr);X=features(x2,s2,len(tr),g,cfg['blur']);keep=X.mean(0)>.005;g=g[keep];X=X[:,keep]
    c=LogisticRegression(alpha=1/cfg['C'],max_iter=3000,tol=1e-5).fit(X,y[tr])
    W=np.round(c.coef_,4);b=np.round(c.intercept_,4)
    json.dump(dict(about='Names a study topic from its reported points only. Trained on NeuroQuery data (BSD-3-Clause).',labels=LAB,blur=cfg['blur'],grid=g.astype(int).tolist(),weights=W.tolist(),intercept=b.tolist()),open(R/'data/model.json','w'),separators=(',',':'))
    allte=np.flatnonzero(h);x3,s3=sub(xyz,s,allte);XT=features(x3,s3,len(allte),g,cfg['blur']);Z=XT@W.T+b;Pr=np.exp(Z-Z.max(1,keepdims=True));Pr/=Pr.sum(1,keepdims=True)
    pos={k:i for i,k in enumerate(allte)};P=Pr[[pos[k] for k in te]];yt=y[te];ok=P.argmax(1)==yt
    common=np.bincount(y[tr],minlength=8).argmax();bA=yt==common
    single=[a for a in AREAS if not a.get('joined_from')]
    H=np.stack([lit(xyz,s,n,a['centers'],8) for a in single],1);T=np.stack([np.bincount(y[tr][H[tr,j]],minlength=8) for j in range(len(single))])
    guess=T.argmax(1);conf=T.max(1)/T.sum(1);Ht=H[te];q=Ht.any(1)
    b1=np.array([np.mean(guess[r]==t) if r.any() else np.nan for r,t in zip(Ht,yt)]);b2=np.array([guess[np.where(r,conf,-1).argmax()]==t if r.any() else np.nan for r,t in zip(Ht,yt)],float)
    rng=np.random.default_rng(20261223);C=lambda d:dict(zip(('value','low','high'),ci(d,rng)));k=ok.astype(float)
    cm=np.zeros((8,8),int);np.add.at(cm,(yt,P.argmax(1)),1);rec=cm.diagonal()/cm.sum(1)
    top2=(np.argsort(-P,1)[:,:2]==yt[:,None]).any(1)
    r=dict(settings=cfg,train_studies=len(tr),test_studies=len(te),test_with_named_area=int(q.sum()),grid_points=len(g),
      all_test=dict(model=C(k),most_common_topic=C(bA),model_minus_most_common=C(k-bA),model_top_two=C(top2)),
      named_area_test=dict(model=C(k[q]),most_common_topic=C(bA[q]),one_area_average=C(b1[q]),one_area_best=C(b2[q]),model_minus_area_average=C(k[q]-b1[q]),model_minus_area_best=C(k[q]-b2[q])),
      most_common_topic=LAB[common],recall_by_topic={l:dict(right=int(cm[i,i]),studies=int(cm[i].sum()),share=round(float(rec[i]),4)) for i,l in enumerate(LAB)},average_recall=round(float(rec.mean()),4),
      confusion=dict(labels=LAB,rows_true_columns_guessed=cm.tolist()),area_guesses={a['id']:dict(guess=LAB[guess[j]],agree=round(float(conf[j]),4),train_studies=int(T[j].sum())) for j,a in enumerate(single)})
    r['win']=dict(beats_most_common=r['all_test']['model_minus_most_common']['low']>0,beats_area_average=r['named_area_test']['model_minus_area_average']['low']>0,beats_area_best=r['named_area_test']['model_minus_area_best']['low']>0)
    json.dump(r,open(R/'data/model_results.json','w'),indent=1)
    # what the browser version must reproduce
    json.dump([dict(id=m.id[i],p=[round(float(v),6) for v in Pr[j]],points=x3[s3==j].tolist()) for j,i in enumerate(allte)],open(R/'eval/browser_check.json','w'),separators=(',',':'))
    # the guessing game: a seeded random sample of held-out one-topic studies with 3 to 60 points, picked without looking at the model's answer
    np_=np.bincount(s,minlength=n);el=[i for i in te if 3<=np_[i]<=60];pick=np.random.default_rng(7).choice(el,80,replace=False)
    G=[dict(id=m.id[i],title=m.title[i],link=f'https://pubmed.ncbi.nlm.nih.gov/{m.id[i]}/',topic=LAB[y[i]],model_guess=LAB[int(Pr[pos[i]].argmax())],model_chances=[round(float(v),3) for v in Pr[pos[i]]],points=x3[s3==pos[i]].tolist()) for i in pick]
    json.dump(dict(about='80 held-out studies the model never trained on, drawn at random.',labels=LAB,model_right=sum(z['topic']==z['model_guess'] for z in G),studies=G),open(R/'data/guess_studies.json','w'),ensure_ascii=False,separators=(',',':'))
    print(json.dumps({k:v for k,v in r.items() if k not in('confusion','area_guesses')},indent=1))
if __name__=='__main__': {'tune':tune,'final':final}[sys.argv[1]]()
