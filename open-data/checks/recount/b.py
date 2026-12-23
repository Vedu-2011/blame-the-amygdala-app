import sys
from base import *
import hashlib,collections,difflib,time
NORM=sys.argv[1]
f={'lowerws':lambda t:' '.join(t.lower().split()),'an':lambda t:' '.join(re.findall(r'[a-z0-9]+',t.lower())),'an0':lambda t:re.sub('[^a-z0-9]','',t.lower()),'raw':lambda t:t}[NORM]
key=[f(t) for t in titles]
H=np.array([int(hashlib.sha256(('amygdala-heldout-v1|'+k).encode()).hexdigest(),16)%4==0 for k in key])
bc=json.load(open(R+'eval/browser_check.json'));bi={b['id']:b['p'] for b in bc}
print('held',H.sum(),'train',(~H).sum(),'same ids',set(bi)=={ids[i] for i in np.where(H)[0]})
men=np.load(OUT+'men.npz');lab=list(T['model_topics']);mj=json.load(open(R+'data/model.json'));assert lab==mj['labels']
Y=np.array([np.any([men[t] for t in T['model_topics'][k]],axis=0) for k in lab]).T
one=Y.sum(1)==1;y=Y.argmax(1);tr=np.where(one&~H)[0];te=np.where(one&H)[0]
print('train/test',len(tr),len(te))
G=np.array(mj['grid'],float);W=np.array(mj['weights']);b0=np.array(mj['intercept'])
order=np.argsort(cs,kind='stable');st=np.searchsorted(cs[order],np.arange(N+1))
def feat(i):
    p=X[order[st[i]:st[i+1]]];return 1-np.exp(-np.exp(-((G[:,None]-p[None])**2).sum(2)/72).sum(1))
def soft(z):z=z-z.max(1,keepdims=True);e=np.exp(z);return e/e.sum(1,keepdims=True)
h=np.where(H)[0];Fh=np.array([feat(i) for i in h]);P=soft(Fh@W.T+b0);B=np.array([bi[ids[i]] for i in h]);print('max chance gap all held',np.abs(P-B).max(),'diff answers',(P.argmax(1)!=B.argmax(1)).sum())
mp=dict(zip(h,range(len(h))));Pt=P[[mp[i] for i in te]];g=Pt.argmax(1);yt=y[te];ok=(g==yt)*1.
top2=(np.argsort(-Pt,1)[:,:2]==yt[:,None]).any(1)*1.
maj=np.bincount(y[tr]).argmax();mc=(yt==maj)*1.
lit=np.load(OUT+'lit8.npz');A=[a['id'] for a in areas if a['id'] not in('insula','acc','striatum','anterior_cingulate') and not a.get('joined_from')];print('named areas',len(A),[a['id'] for a in areas if a['id'] not in A])
ag={}
for a in A:
    c=np.bincount(y[tr][lit[a][tr]],minlength=8);ag[a]=(int(c.argmax()),c.max()/c.sum(),int(c.sum()),(c==c.max()).sum())
R_=json.load(open(R+'data/model_results.json'))
print('area guess diffs',[(a,ag[a],R_['area_guesses'].get(a)) for a in A if R_['area_guesses'][a]['guess']!=lab[ag[a][0]] or R_['area_guesses'][a]['train_studies']!=ag[a][2] or abs(R_['area_guesses'][a]['agree']-ag[a][1])>6e-5],'ties',[a for a in A if ag[a][3]>1],'fear-guess areas',[a for a in A if ag[a][0]==0])
b1=np.full(len(te),np.nan);b2=b1.copy()
for n,i in enumerate(te):
    l=[a for a in A if lit[a][i]]
    if l:
        b1[n]=np.mean([ag[a][0]==yt[n] for a in l]);b2[n]=ag[max(l,key=lambda a:ag[a][1])][0]==yt[n]
q=~np.isnan(b1);rng=np.random.default_rng(987123)
def ci(v):
    m=np.array([v[rng.integers(0,len(v),len(v))].mean() for _ in range(10000)]);return '%.4f [%.4f, %.4f]'%(v.mean(),*np.percentile(m,[2.5,97.5]))
print('most common',lab[maj]);print('model',ci(ok));print('mc',ci(mc));print('m-mc',ci(ok-mc));print('top2',ci(top2))
print('named n',q.sum());print('model',ci(ok[q]));print('mc',ci(mc[q]));print('b1',ci(b1[q]));print('b2',ci(b2[q]));print('m-b1',ci((ok-b1)[q]));print('m-b2',ci((ok-b2)[q]))
rec=[(lab[k],int(ok[yt==k].sum()),int((yt==k).sum()),round(ok[yt==k].mean(),4)) for k in range(8)];print(rec,'avg',np.mean([r[3] for r in rec]))
C=np.zeros((8,8),int);np.add.at(C,(yt,g),1);print('confusion same',C.tolist()==R_['confusion']['rows_true_columns_guessed'])
print('model guesses',dict(zip(lab,np.bincount(g,minlength=8).tolist())),'precision',[round(float(C[k,k]/C[:,k].sum()),3) for k in range(8)])
# guess studies
gs=json.load(open(R+'data/guess_studies.json'));e=0;tes=set(te.tolist());right=0
for s in gs['studies']:
    i=pos[s['id']];n=list(te).index(i) if i in tes else None
    e+= n is None or s['title'].split()!=titles[i].split() or s['topic']!=lab[yt[n]] or s['model_guess']!=lab[g[n]];right+=n is not None and ok[n]
print('guess_studies n',len(gs['studies']),'errors',e,'right',right,gs['model_right'])
# leakage
tk=['' .join(re.findall(r'[a-z0-9]+',t.lower())) for t in titles]
ts=collections.defaultdict(list)
for i,k in enumerate(tk):ts[k].append(i)
print('dup ids',N-len(set(ids)),'dup title groups',[( [ids[i] for i in v],[bool(H[i]) for i in v],titles[v[0]][:80]) for v in ts.values() if len(v)>1])
sig=collections.defaultdict(list)
for i in range(N):sig[tuple(sorted(set(map(tuple,X[order[st[i]:st[i+1]]]))))].append(i)
S=[v for v in sig.values() if len(v)>1];print('identical point sets groups',len(S),'cross split',sum(len({bool(H[i]) for i in v})>1 for v in S),'npts',collections.Counter(st[v[0]+1]-st[v[0]] for v in S).most_common(4), [[titles[i][:70] for i in v] for v in S if st[v[0]+1]-st[v[0]]>4][:6])
# near-dup titles: token cosine then difflib
from sklearn.feature_extraction.text import TfidfVectorizer
Z=TfidfVectorizer(token_pattern=r'[a-z0-9]+').fit_transform([t.lower() for t in titles]);hi=[]
hh=np.where(H)[0];tt=np.where(~H)[0];Q=(Z[hh]@Z[tt].T).tocoo();k=Q.data>.7
for r,c in zip(Q.row[k],Q.col[k]):
    i,j=hh[r],tt[c];s=difflib.SequenceMatcher(None,' '.join(titles[i].lower().split()),' '.join(titles[j].lower().split())).ratio();hi.append((s,i,j))
for t in(.95,.9,.85,.8):
    z=[x for x in hi if x[0]>=t];print('near-dup >=',t,'pairs',len(z),'held studies',len({x[1] for x in z}),'test one-topic vs train one-topic',len({x[1] for x in z if one[x[1]] and one[x[2]]}))
for s,i,j in sorted(hi,reverse=True)[:8]:print(round(s,3),ids[i],titles[i][:110],'||',ids[j],titles[j][:110])
np.savez(OUT+'split.npz',tr=tr,te=te,y=y)
