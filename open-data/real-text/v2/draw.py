"""Draws the sentences to label. python3 -I open-data/real-text/v2/draw.py <folder outside the repo for the bare list>
Every sentence flagged by either reader, mixed with a random 150. Prints the total only."""
import json,random,sys
from pathlib import Path
H=Path(__file__).resolve().parent;S=json.loads((H/'sentences.json').read_text());A=json.loads((H/'answers.json').read_text())['rows']
r=random.Random(151);ids=sorted(s['id'] for s in S);rand=r.sample(ids,150);flag={a['id'] for a in A if 'too_strong' in (a['old']['label'],a['new']['label'])}
mix=sorted(set(rand)|flag);r.shuffle(mix);T={s['id']:s['text'] for s in S}
(H/'draw.json').write_text(json.dumps(dict(random_150=sorted(rand),to_label=sorted(mix)),indent=1))
o=Path(sys.argv[1]);o.mkdir(parents=True,exist_ok=True);(o/'list.txt').write_text('\n'.join(f'{i}\t{T[i]}' for i in mix)+'\n');print(len(mix),'to label')
