"""Draws the sentences to label. python3 -I open-data/real-text/draw.py <folder outside the repo for the bare list>
The bare list has sentences only. draw.json (which ones are the random 150) is written before any label exists."""
import json,random,sys
from pathlib import Path
H=Path(__file__).resolve().parent;S=json.loads((H/'sentences.json').read_text());A={r['id']:r['label'] for r in json.loads((H/'answers.json').read_text())['rows']}
r=random.Random(150);ids=sorted(s['id'] for s in S);rand=r.sample(ids,150)
flag=[i for i in ids if A[i]=='too_strong' and i not in set(rand)];extra=flag if len(flag)<=150 else r.sample(flag,150)
mix=rand+extra;r.shuffle(mix);T={s['id']:s['text'] for s in S}
(H/'draw.json').write_text(json.dumps(dict(random_150=sorted(rand),extra_flagged=sorted(extra),flagged_not_labelled=len(flag)-len(extra)),indent=1))
o=Path(sys.argv[1]);o.mkdir(parents=True,exist_ok=True);(o/'list.txt').write_text('\n'.join(f'{i}\t{T[i]}' for i in mix)+'\n');print(len(mix),'to label')
