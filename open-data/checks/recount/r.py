import sys
from base import *
import collections
from sklearn.linear_model import LogisticRegression
s=np.load(OUT+'split.npz');tr,te,y=s['tr'],s['te'],s['y']
mj=json.load(open(R+'data/model.json'));G=np.array(mj['grid'],float);W=np.array(mj['weights']);b0=np.array(mj['intercept'])
order=np.argsort(cs,kind='stable');st=np.searchsorted(cs[order],np.arange(N+1));pt=lambda i:X[order[st[i]:st[i+1]]]
F=lambda I:np.array([1-np.exp(-np.exp(-((G[:,None]-pt(i)[None])**2).sum(2)/72).sum(1)) for i in I])
D=collections.defaultdict(set)
for i in tr:D[tuple(sorted(set(map(tuple,pt(i)))))].add(int(i))
z=[(i,D[k]) for i in te for k in [tuple(sorted(set(map(tuple,pt(i)))))] if k in D]
print('test one-topic with identical points to a train one-topic',len(z),[(titles[i][:60],len(pt(i)),[titles[j][:60] for j in v],y[i]==y[list(v)[0]]) for i,v in z])
i,j=pos['25461705'],pos['26475097'];print('reprint: one-topic test?',i in te,'train?',j in tr,'points',len(pt(i)),len(pt(j)))
Ft,Fe=F(tr),F(te);n=np.bincount(cs,minlength=N);print('corr map total vs point count',np.corrcoef(Fe.sum(1),np.log(n[te]))[0,1])
m=LogisticRegression(C=.03,max_iter=2000,tol=1e-6).fit(Ft,y[tr])
cw=lambda A:A-A.mean(0)
print('refit: max weight gap',np.abs(cw(m.coef_)-cw(W)).max(),'weight scale',np.abs(W).max(),'intercept gap',np.abs((m.intercept_-m.intercept_.mean())-(b0-b0.mean())).max())
p=m.predict(Fe);q=(Fe@W.T+b0).argmax(1);print('refit acc',(p==y[te]).mean(),'same answers',(p==q).mean())
men=np.load(OUT+'men.npz')['fear_anxiety'];L=np.load(OUT+'lit8.npz')['amygdala']
b=np.digitize(n,np.quantile(n,np.linspace(0,1,11)[1:-1]));e=sum(L[b==k].sum()*men[b==k].mean() for k in range(10))/L.sum();print('fear share expected at same point count',e,'ratio',men[L].mean()/e)
