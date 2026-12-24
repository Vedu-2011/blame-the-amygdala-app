"""python3 -I open-data/real-text/analyse.py    Writes results.json. See PLAN.md for what each number means."""
import json,random
from collections import Counter,defaultdict
from pathlib import Path
H=Path(__file__).resolve().parent;J=lambda f:json.loads((H/f).read_text())
S=J('sentences.json');A={r['id']:r for r in J('answers.json')['rows']};D=J('draw.json');L={r['id']:r for r in J('labels.json')['rows']};R=set(D['random_150'])
def wil(k,n):
    z=1.96
    if not n: return None
    p=k/n;d=1+z*z/n;c=p+z*z/(2*n);e=z*(p*(1-p)/n+z*z/(4*n*n))**.5
    return dict(count=k,of=n,share=round(p,4),low=round(max(0,(c-e)/d),4),high=round(min(1,(c+e)/d),4))
flag=lambda i:A[i]['label']=='too_strong'
def core(rows,lab):
    "Everything that needs the labels. rows may hold repeats (page resampling)."
    N=len(rows);F=[i for i in rows if flag(i)];lf=[i for i in F if i in L];tp=sum(lab(i)=='too_strong' for i in lf)
    ru=[i for i in rows if i in R and not flag(i)];m=sum(lab(i)=='too_strong' for i in ru)
    if not lf or not ru: return None
    prec=tp/len(lf);miss=m/len(ru)*(N-len(F));strong=prec*len(F)+miss;fa=(1-prec)*len(F)
    return dict(flagged=len(F)/N,precision=prec,false_alarms=fa,not_too_strong=N-strong,false_alarm_share=fa/(N-strong),caught_share=prec*len(F)/strong if strong else None)
ids=[s['id'] for s in S];pages=defaultdict(list)
for s in S: pages[s['link']].append(s['id'])
P=sorted(pages);rnd=random.Random(20261223);lab1=lambda i:L[i]['label'];B=defaultdict(list)
for _ in range(4000):
    c=core([i for _ in P for i in pages[P[int(rnd.random()*len(P))]]],lab1)
    for k,v in (c or {}).items():
        if v is not None: B[k].append(v)
ci=lambda k:[round(sorted(B[k])[int(len(B[k])*q)],4) for q in (.025,.975)]
out=dict(note='Done after the main test. All labels are by an AI. No person has checked them.',sentences=len(S),pages=len(P),answers=Counter(A[i]['label'] for i in ids))
out['flagged_all']={**wil(sum(map(flag,ids)),len(ids)),'range_resampling_pages':ci('flagged')}
out['flagged_by_source']={k:wil(sum(flag(s['id']) for s in S if s['source']==k),sum(s['source']==k for s in S)) for k in ('pmc','wiki','nih')}
ar=defaultdict(list)
for s in S:
    for a in s['areas']: ar[a].append(s['id'])
out['flagged_by_area']={a:wil(sum(map(flag,v)),len(v)) for a,v in sorted(ar.items(),key=lambda x:-len(x[1])) if len(v)>=20}
out['areas_under_20']=sorted(a for a,v in ar.items() if len(v)<20)
def block(lab,keep=lambda i:True):
    r=[i for i in D['random_150'] if keep(i)];f=[i for i in ids if flag(i) and i in L and keep(i)];nt=[i for i in r if lab(i)!='too_strong'];ts=[i for i in r if lab(i)=='too_strong']
    return dict(random_labels=Counter(map(lab,r)),random_false_alarms=wil(sum(map(flag,nt)),len(nt)),random_misses=wil(sum(not flag(i) for i in ts),len(ts)),random_precision=wil(sum(lab(i)=='too_strong' for i in r if flag(i)),sum(map(flag,r))),precision_all_labelled_flags=wil(sum(lab(i)=='too_strong' for i in f),len(f)),false_alarm_labels=Counter(lab(i) for i in f if lab(i)!='too_strong'))
out['main']=block(lab1);c=core(ids,lab1)
out['headline']=dict(false_alarms=round(c['false_alarms'],1),not_too_strong=round(c['not_too_strong'],1),share=round(c['false_alarm_share'],4),range_resampling_pages=ci('false_alarm_share'),caught_share=round(c['caught_share'],4),caught_range_resampling_pages=ci('caught_share'))
lab2=lambda i:L[i]['second'];same=sum(lab1(i)==lab2(i) for i in L);n=len(L);pe=sum(sum(lab1(i)==k for i in L)*sum(lab2(i)==k for i in L) for k in ('too_strong','fair','neither'))/n/n
two=sum((lab1(i)=='too_strong')==(lab2(i)=='too_strong') for i in L)
out['agreement']=dict(same=same,of=n,kappa=round((same/n-pe)/(1-pe),3),same_on_too_strong_or_not=two,table=Counter(f'{lab1(i)} / {lab2(i)}' for i in L))
c2=core(ids,lab2);out['with_second_labels']={**block(lab2),'false_alarm_share':round(c2['false_alarm_share'],4),'caught_share':c2['caught_share'] and round(c2['caught_share'],4)}
out['without_reported_claims']=block(lab1,lambda i:'reported' not in L[i]['note'])
rl=defaultdict(Counter)
for i in ids:
    if flag(i): rl[A[i]['rule']]['flags']+=1;rl[A[i]['rule']]['labelled']+=i in L;rl[A[i]['rule']]['false_alarms']+=i in L and lab1(i)!='too_strong'
out['flags_by_rule']=dict(sorted(rl.items(),key=lambda x:-x[1]['flags']));out['three_way_right_random_150']=wil(sum(A[i]['label']==lab1(i) for i in R),150)
(H/'results.json').write_text(json.dumps(out,indent=1));print(json.dumps(out,indent=1))
