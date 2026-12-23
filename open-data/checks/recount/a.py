import sys
from base import *
import math,collections
print(N,len(set(ids)),len(co),'orphans',(cs<0).sum(),'studies w/ pts',len(set(cs)),'badcols',sum(len(r)!=6 for r in co),sum(len(r)!=2 for r in meta),'nan',np.isnan(X).sum(),'absmax',np.abs(X).max(0))
print('quoted titles',sum('"' in t for t in titles),'centers match prereg?')
V,M=features();print(len(V),[m.shape for m in M],'empty abs',(np.asarray(M[1].sum(1)).ravel()==0).sum())
# row alignment: title words present
Mr=M[0].tocsr();ok=0
for i in range(0,N,50):
    tk=set(' '.join(V[j] for j in Mr[i].indices).split()); tt=set(re.findall(r'\w+',titles[i].lower())); ok+= tk<=tt
print('aligned',ok,'of',len(range(0,N,50)))
lit=loadlit();men,cols=mentions(V,M);men0,_=mentions(V,M,False)
np.savez(OUT+'men.npz',**men); np.savez(OUT+'lit8.npz',**{a['id']:lit[a['id'],8] for a in areas})
def wil(k,n,z=1.959963984540054):
    p=k/n;c=(p+z*z/2/n)/(1+z*z/n);h=z*math.sqrt(p*(1-p)/n+z*z/4/n/n)/(1+z*z/n);return round(c-h,4),round(c+h,4)
def show(a,t,D=(6,8,10,12),mm=men):
    for d in D:
        L=lit[a,d];m=mm[t];b=(L&m).sum();l=L.sum();print(a,t,d,'lit',l,'m',m.sum(),'both',b,'none',l-b,'share %.4f none %.4f all %.4f x%.3f'%(b/l,1-b/l,m.mean(),b/l/m.mean()),'wil',wil(b,l),'none',wil(l-b,l),'fwd %.4f litall %.4f'%(b/m.sum(),L.mean()))
for t in('fear_anxiety','fear_threat'):show('amygdala',t)
show('insula','love');show('insula_front','love')
print('no skip rule:');show('amygdala','fear_anxiety',(8,),men0)
J=json.load(open(R+'data/counts.json'));dl=db=dt=0;n=0
tid=[t['id'] for t in topics]
print('order same',[t['id'] for t in J['topics']]==tid,[a['id'] for a in J['areas']]==[a['id'] for a in areas], 'words same',all(a['words']==b['words'] for a,b in zip(J['topics'],topics)),'centers',all(a['centers']==b['centers'] for a,b in zip(J['areas'],areas)))
for t in J['topics']:
    if t['studies']!=men[t['id']].sum():dt+=1;print('topic',t['id'],t['studies'],men[t['id']].sum())
for a in J['areas']:
    for d in(6,8,10,12):
        L=lit[a['id'],d]
        if a['lit'][str(d)]!=L.sum():dl+=1;print('lit',a['id'],d,a['lit'][str(d)],L.sum())
        for k,t in enumerate(tid):
            n+=1
            if a['both'][str(d)][k]!=(L&men[t]).sum():db+=1
print('diff topic',dt,'lit',dl,'both',db,'of',n)
# csv
import csv;bad=0;r=0
for row in csv.DictReader(open(R+'data/counts.csv')):
    r+=1;L=lit[row['area'],int(row['distance_mm'])];m=men[row['topic']];b=(L&m).sum();l=L.sum();w=wil(b,l)
    e=[(int(row['lit_up']),l),(int(row['mention']),m.sum()),(int(row['both']),b)]
    f=[(row['share_of_lit_up'],b/l,6e-5),(row['share_low'],w[0],1.1e-4),(row['share_high'],w[1],1.1e-4),(row['share_of_all'],m.mean(),6e-5),(row['times_as_common'],b/l/m.mean(),6e-4)]
    bad+=any(x!=y for x,y in e) or any(abs(float(x)-y)>q for x,y,q in f)
print('csv rows',r,'bad',bad)
# PREREG table check
s=open(R+'docs/PREREG.md').read();
rows=dict(re.findall(r'^\| ([^|]+?) \| ([^|]+?) \|',s,re.M))
for a in areas:
    c=[tuple(map(int,x)) for x in re.findall(r'\((-?\d+), (-?\d+), (-?\d+)\)',rows.get(a['label'],''))]
    if c!=[tuple(x) for x in a['centers']]:print('PREREG center diff',a['id'],c,a['centers'])
for t in topics:
    if [x.strip() for x in rows.get(t['label'],'').split(',')]!=t['words']:print('PREREG words diff',t['id'])
print('fear phrases',len(cols['fear_anxiety']),sorted(V[j] for j in cols['fear_anxiety'])[:60])
# skipped phrases with nonzero effect
sk=set(T['skip_phrases_with']);print('topics changed by skip',{t:int(men0[t].sum()-men[t].sum()) for t in tid if men0[t].sum()!=men[t].sum()})
print('non-lower vocab',sum(v!=v.lower() for v in V),'nonalnum',[v for v in V if re.search(r'[^\w ]',v)][:10])
dup=collections.Counter(t.strip().lower() for t in titles);print('dup titles',sum(c-1 for c in dup.values() if c>1))
i=lit['amygdala',8]; print('amyg studies pts median',np.median(np.bincount(cs,minlength=N)[i]),'all',np.median(np.bincount(cs,minlength=N)))
# exactly-equal-distance edge
