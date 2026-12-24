"""python3 -I real-text/lookup-v4/draw.py <folder outside git>  Takes the first yes sentences by hash: 40, 40 and 20. Writes sentences.json, and a bare shuffled list to label."""
import json,random,sys
from pathlib import Path
H=Path(__file__).resolve().parent;P=json.loads((H/'pool.json').read_text());Y=json.loads((H/'screen.json').read_text());o=Path(sys.argv[1]);S=[]
assert set(Y)=={p['id'] for p in P}
for k,n in dict(kids=40,digest=40,wiki=20).items():
    q=[p for p in P if p['source']==k and Y[p['id']]=='yes'];print(k,len(q),'of',sum(p['source']==k for p in P),'said yes')
    if len(q)<n: sys.exit(f'{k} is short: collect more')
    S+=q[:n]
(H/'sentences.json').write_text(json.dumps(S,indent=1,ensure_ascii=False));random.Random(2).shuffle(S)
(o/'list.txt').write_text('\n'.join(s['id']+'\t'+s['text'] for s in S)+'\n')
A=json.loads((H.parent.parent/'config/areas.json').read_text())['areas'];T=json.loads((H.parent.parent/'config/topics.json').read_text())['topics']
(o/'choices.md').write_text('# Areas\n'+'\n'.join(f"- `{a['id']}`: {a['label']}" for a in A)+'\n\n# Topics\n'+'\n'.join(f"- `{t['id']}`: {t['label']}" for t in T if t['id']!='fear_threat')+'\n')
(o/'LABEL-RULES.md').write_text((H/'LABEL-RULES.md').read_text());print(len(S),'to label')
