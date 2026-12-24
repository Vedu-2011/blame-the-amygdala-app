"""python3 -I open-data/real-text/v2/analyse.py    Writes results.json. See PLAN.md for what each number means."""
import json,random
from collections import Counter,defaultdict
from pathlib import Path
H=Path(__file__).resolve().parent;J=lambda f:json.loads((H/f).read_text())
S=J('sentences.json');A={r['id']:r for r in J('answers.json')['rows']};D=J('draw.json');L={r['id']:r for r in J('labels.json')['rows']};R=D['random_150'];ids=[s['id'] for s in S]
assert set(D['to_label'])==set(L)
def wil(k,n):
    if not n: return None
    z=1.96;p=k/n;d=1+z*z/n;c=p+z*z/(2*n);e=z*(p*(1-p)/n+z*z/(4*n*n))**.5
    return dict(count=k,of=n,share=round(p,4),low=round(max(0,(c-e)/d),4),high=round(min(1,(c+e)/d),4))
flag=lambda v,i:A[i][v]['label']=='too_strong';V=('old','new')
def side(v,lab,rows):
    f=[i for i in rows if flag(v,i)];w=sum(not lab(i) for i in f);ts=[i for i in R if i in set(rows) and lab(i)]
    return dict(flags=wil(len(f),len(rows)),wrong_of_flags=wil(w,len(f)),right_of_flags=wil(len(f)-w,len(f)),wrong_of_all=wil(w,len(rows)),missed_in_random_150=wil(sum(not flag(v,i) for i in ts),len(ts)))
pages=defaultdict(list)
for s in S: pages[s['link']].append(s['id'])
P=sorted(pages)
def change(lab):
    w={p:sum((flag('new',i)-flag('old',i))*(not lab(i)) for i in v if i in L) for p,v in pages.items()};g={p:sum((flag('new',i)-flag('old',i))*lab(i) for i in v if i in L) for p,v in pages.items()}
    rnd=random.Random(20261223);W=[];G=[]
    for _ in range(4000):
        x=rnd.choices(P,k=len(P));W.append(sum(w[p] for p in x));G.append(sum(g[p] for p in x))
    q=lambda b:[sorted(b)[int(len(b)*k)] for k in (.025,.975)]
    return dict(wrong_flags=dict(change=sum(w.values()),range=q(W)),right_flags=dict(change=sum(g.values()),range=q(G)),
        wrong_removed=sum(flag('old',i) and not flag('new',i) and not lab(i) for i in L),wrong_added=sum(flag('new',i) and not flag('old',i) and not lab(i) for i in L),
        right_lost=sorted(i for i in L if flag('old',i) and not flag('new',i) and lab(i)),right_gained=sorted(i for i in L if flag('new',i) and not flag('old',i) and lab(i)))
out=dict(note='Done after the main test. All labels are by an AI. No person has checked them.',sentences=len(S),pages=len(P),by_source=Counter(s['source'] for s in S),labelled=len(L))
for name,k in (('main','label'),('with_second_labels','second')):
    lab=lambda i,k=k:L[i][k]=='too_strong'
    out[name]=dict(random_150=Counter(L[i][k] for i in R),**{v:side(v,lab,ids) for v in V},new_minus_old=change(lab))
lab=lambda i:L[i]['label']=='too_strong'
out['by_source']={k:{v:side(v,lab,[s['id'] for s in S if s['source']==k]) for v in V} for k in ('pmc','wiki','nih')}
n=len(L);same=sum(r['label']==r['second'] for r in L.values());K=('too_strong','fair','neither');pe=sum(sum(r['label']==k for r in L.values())*sum(r['second']==k for r in L.values()) for k in K)/n/n
out['agreement']=dict(same=same,of=n,kappa=round((same/n-pe)/(1-pe),3),same_on_too_strong_or_not=sum((r['label']=='too_strong')==(r['second']=='too_strong') for r in L.values()),table=Counter(f"{r['label']} / {r['second']}" for r in L.values()))
out['wrong_flags_by_rule']={v:Counter(A[i][v]['rule'] for i in L if flag(v,i) and not lab(i)) for v in V}
(H/'results.json').write_text(json.dumps(out,indent=1));print(json.dumps(out,indent=1))
