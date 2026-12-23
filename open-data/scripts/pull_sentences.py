"""Step 4: pull every sentence that names a brain area from saved web pages.
python -I scripts/pull_sentences.py <folder of saved pages> <list of links, one per line> <output json>
Page 001.html is the first link, and so on. Pages are not kept in this repo (they belong to their publishers)."""
import sys,re,json,html,hashlib
from html.parser import HTMLParser
from pathlib import Path
R=Path(__file__).resolve().parent.parent
NAMES=sorted({n for a in json.loads((R/'config/areas.json').read_text())['areas'] for n in a['names']},key=len,reverse=True)
AREA=re.compile(r'(?<![\w-])(?:'+'|'.join(map(re.escape,NAMES))+r')(?![\w])',re.I)
class T(HTMLParser):
    SKIP={'script','style','noscript','nav','footer','svg','button','form','figure','aside','cite'}; BLOCK={'p','li','h1','h2','h3','h4','blockquote','div','td','br','section','article','title'}
    def __init__(s): super().__init__(convert_charrefs=True); s.skip=0; s.out=[[]]; s.title='';s.t=False
    def handle_starttag(s,t,a):
        if t in s.SKIP: s.skip+=1
        if t in s.BLOCK: s.out.append([])
        s.t=t=='title' and not s.title
    def handle_endtag(s,t):
        if t in s.SKIP and s.skip: s.skip-=1
        if t in s.BLOCK: s.out.append([])
        if t=='title': s.t=False
    def handle_data(s,d):
        if s.t: s.title+=d
        elif not s.skip: s.out[-1].append(d)
def sentences(b):
    "Yields (sentence, the same sentence before its closing quote mark). The second one makes the id."
    b=re.sub(r'\s+',' ',b).strip()
    b=re.sub(r'\b(Dr|Mr|Ms|Mrs|Prof|vs|St|e\.g|i\.e|et al|[A-Z])\. ',lambda m:m[1]+'.\u00a0',b)
    q=re.split(r'(?<=[.!?])(["”’)]*)\s+(?=["“‘(]?[A-Z])',b)+['']
    for x,e in zip(q[::2],q[1::2]):
        x=x.replace('\u00a0',' ');yield (x+e).strip(),x.strip()
def main(pages,links,out):
    L=[l.strip() for l in open(links) if l.strip()];res=[];seen=set()
    for i,u in enumerate(L,1):
        f=Path(pages)/f'{i:03d}.html'
        if not f.exists(): continue
        p=T();p.feed(f.read_text(errors='replace'));k=0
        for b in p.out:
            for x,bare in sentences(''.join(b)):
                w=len(x.split());key=re.sub(r'\W+','',x.lower())
                if 5<=w<=45 and x[-1] in '.!?"”’)' and AREA.search(x) and key not in seen:
                    seen.add(key);k+=1;res.append(dict(id=hashlib.sha256(bare.encode()).hexdigest()[:10],text=x,link=u,page=re.sub(r'\s+',' ',p.title).strip()))
        print(f'{i:03d} {k:3d} {p.title.strip()[:70]}')
    res.sort(key=lambda r:r['id'])  # the id is a hash of the sentence, so this order is random and repeatable
    Path(out).write_text(json.dumps(res,indent=1,ensure_ascii=False));print(len(res),'sentences')
main(*sys.argv[1:4])
