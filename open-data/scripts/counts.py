"""Step 2: counts for every area x topic x distance. Writes data/counts.json (for the app) and data/counts.csv (open table)."""
from common import *
def wilson(k,n,z=1.959964):
    if n==0: return (None,None)
    p=k/n;d=1+z*z/n;c=p+z*z/(2*n);w=z*np.sqrt(p*(1-p)/n+z*z/(4*n*n));return round((c-w)/d,4),round((c+w)/d,4)
def main():
    m,xyz,s=load();n=len(m);V,F=phrases();M=mentions(V,F);assert n==F.shape[0]==13459
    topics=[dict(id=t['id'],label=t['label'],words=t['words'],studies=int(M[t['id']].sum())) for t in TOPICS]
    Mm=np.stack([M[t['id']] for t in TOPICS],1); rows=[]; areas=[]
    for a in AREAS:
        L={r:lit(xyz,s,n,a['centers'],r) for r in DIST}
        both={r:Mm[L[r]].sum(0).astype(int).tolist() for r in DIST}
        areas.append(dict({k:a[k] for k in('id','label','names','centers','source')},joined_from=a.get('joined_from'),
            lit={str(r):int(L[r].sum()) for r in DIST},both={str(r):both[r] for r in DIST}))
        for r in DIST:
            for j,t in enumerate(topics):
                k,nl=both[r][j],int(L[r].sum());lo,hi=wilson(k,nl)
                rows.append((a['id'],t['id'],r,n,nl,t['studies'],k,round(k/nl,4),lo,hi,round(t['studies']/n,4),round((k/nl)/(t['studies']/n),3)))
    json.dump(dict(about='Counts of published brain-scan studies. "Mentions" means a listed word is in the title or abstract, not that the study was about it.',
        source='NeuroQuery data, BSD-3-Clause, commit 4580f86267fb7c14ac1f601e298cbed898d79f2d',studies=n,distances=list(DIST),main_distance=8,
        topics=topics,areas=areas,too_broad=A['too_broad'],no_count=A['no_count']),open(R/'data/counts.json','w'),ensure_ascii=False,separators=(',',':'))
    d=pd.DataFrame(rows,columns='area topic distance_mm studies lit_up mention both share_of_lit_up share_low share_high share_of_all times_as_common'.split());d.to_csv(R/'data/counts.csv',index=False)
    print(len(d),'rows');print(d[(d.area=='amygdala')&d.topic.isin(['fear_threat','fear_anxiety','emotion'])].to_string())
    print(d[d.area.isin(['insula','insula_front'])&(d.topic=='love')].to_string())
    q=d[(d.distance_mm==8)&(d.both>=20)].sort_values('times_as_common',ascending=False);print(q.head(12).to_string())
if __name__=='__main__': main()
