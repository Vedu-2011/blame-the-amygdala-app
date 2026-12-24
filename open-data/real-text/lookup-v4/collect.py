"""Collects new sentences that name a place in the brain. See PLAN.md.
python3 -I real-text/lookup-v4/collect.py <kids|kids2|digest|wiki> <how many sentences>
python3 -I real-text/lookup-v4/collect.py merge <folder outside git for the bare list>
One line per page read in cache/, so a stop loses nothing. Only the chosen sentence is kept, never the page."""
import sys,re,json,hashlib,random,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
H=Path(__file__).resolve().parent;R=H.parent.parent;C=H/'cache';C.mkdir(exist_ok=True)
PLACE=re.compile(r'''\b(?:amygdal\w*|hippocamp\w*|parahippocamp\w*|insula|insular\s+cort\w+|cingulate\w*|precuneus|cort(?:ex|ices)|gyr(?:us|i)|sulc(?:us|i)|(?:frontal|temporal|parietal|occipital)\s+lobes?|lobules?|striat(?:um|al)|putamen|caudate|(?:nucleus\s+)?accumbens|thalam(?:us|ic)|hypothalam(?:us|ic)|cerebell(?:um|ar)|pallidum|basal\s+ganglia|brain\s?stem|midbrain|forebrain|ventral\s+tegmental|substantia\s+nigra|habenula|claustrum|locus\s+coeruleus|(?:broca|wernicke)['’]?s?\s+area|temporoparietal\s+junction|olfactory\s+bulbs?|(?:area|areas|region|regions|part|parts)\s+of\s+(?:the|your|our|their)\s+brain|brain\s+(?:area|region|structure)s?|(?:fear|pleasure|reward|love|pain|disgust|empathy|anger|memory|language|emotion\w*|addiction|happiness)\s+(?:cent(?:er|re)s?|hubs?|circuits?|systems?))\b''',re.I)
flat=lambda s:re.sub(r'\W+','',s.lower())
used=[s for p in (H.parent/'sentences.json',H.parent/'v2/sentences.json',H.parent/'lookup/pool.json',H.parent/'lookup-v2/pool.json',H.parent/'lookup-v3/pool.json') for s in json.loads(p.read_text())]
LINKS={s['link'] for s in used}|set((R/'eval/pages.txt').read_text().split())|set((H/'read-before.txt').read_text().split());TEXTS={flat(s['text']) for s in used}
h=lambda s:hashlib.sha256(('lookup-v4|'+s).encode()).hexdigest()
def get(u,pause=.6):
    for i in range(6):
        time.sleep(pause)
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'open-text-sampler/1.0'}),timeout=60) as r: return r.read().decode('utf8','replace')
        except Exception as e:
            if getattr(e,'code',0) in (403,404,405,410): return ''
            err=e;time.sleep(6*(i+1))
    raise RuntimeError(f'could not fetch {u}: {err}')
def split(b):
    b=re.sub(r'\s+',' ',b).strip()
    b=re.sub(r'\b(Dr|Mr|Ms|Mrs|Prof|vs|St|Fig|Figs|cf|approx|e\.g|i\.e|et al|[A-Z])\. ',lambda m:m[1]+'.\u00a0',b)
    q=re.split(r'(?<=[.!?])(["”’)]*)\s+(?=["“‘(]?[A-Z])',b)+['']
    for x,e in zip(q[::2],q[1::2]): yield (x+e).replace('\u00a0',' ').strip()
def pick(blocks):
    "One sentence a page, the first by hash."
    o={}
    for b in blocks:
        for x in split(b):
            x=re.sub(r'\s*[\[(][\d\s,;–-]*[\])]','',x)
            if 5<=len(x.split())<=60 and x[-1] in '.!?"”’)' and PLACE.search(x) and flat(x) not in TEXTS: o[flat(x)]=x
    return min(o.values(),key=h) if o else None
class T(HTMLParser):
    SKIP={'script','style','noscript','nav','footer','header','svg','button','form','figure','figcaption','aside','cite','table','sup'};BLOCK={'p','li','h1','h2','h3','h4','h5','blockquote','div','td','br','section','article','title','dt','dd'}
    def __init__(s): super().__init__(convert_charrefs=True);s.skip=0;s.out=[[]];s.title='';s.t=False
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
def read(name,items,want,fn,step=1):
    f=C/f'{name}.jsonl';rows=[json.loads(l) for l in open(f)] if f.exists() else [];done={r['link'] for r in rows};got=sum(bool(r.get('text')) for r in rows)
    todo=[i for i in sorted(items,key=lambda r:h(r['link'])) if i['link'] not in done and i['link'] not in LINKS]
    with open(f,'a') as out:
        for i in range(0,len(todo),step):
            if got>=want: break
            for r in fn(todo[i:i+step]): out.write(json.dumps(r,ensure_ascii=False)+'\n');got+=bool(r.get('text'));rows.append(r)
            out.flush()
    print(name,len(items),'in the pool,',len(rows),'pages read,',got,'sentences',flush=True);(C/f'{name}_pool.json').write_text(json.dumps(dict(pool=len(items),read=len(rows),sentences=got)))
def kids(n,again=False):
    x=get('https://kids.frontiersin.org/sitemap.xml');items=[dict(link=u) for u in sorted(set(re.findall(r'<loc>\s*(https://kids\.frontiersin\.org/articles/10\.3389/[^<\s]+)',x)))]
    def page(b):
        r=b[0];x=get(r['link'])
        if 'creativecommons.org/licenses/by/' not in x: return [{**r,'skip':'no CC BY on the page'}]
        p=T();p.feed(x);bl=[''.join(q) for q in p.out]
        end=next((i for i,q in enumerate(bl) if i>20 and q.strip().lower() in ('glossary','references','conflict of interest')),len(bl))
        au=re.findall(r'<meta name="citation_author" content="([^"]+)"',x)
        return [{**r,'title':re.sub(r'\s+',' ',p.title).strip(),'by':(au[0]+(' and others' if len(au)>1 else '') if au else 'see the page')+', Frontiers for Young Minds','licence':'CC BY 4.0','text':pick(bl[:end])}]
    # Three pages at a time, answers kept in hash order.
    fn=lambda b:[r for o in ThreadPoolExecutor(3).map(lambda i:page([i]),b) for r in o]
    if not again: return read('kids',items,n,fn,3)
    # The change in PLAN.md: a new sentence from articles read for tests 1 to 3 that never gave a sentence to a scored test.
    old={json.loads(l)['link'] for d in ('lookup','lookup-v2','lookup-v3') for l in open(H.parent/d/'cache/kids.jsonl') if json.loads(l).get('text')}
    old-={s['link'] for d in ('lookup','lookup-v2','lookup-v3') for s in json.loads((H.parent/d/'sentences.json').read_text())}|{s['link'] for f in ('sentences.json','v2/sentences.json') for s in json.loads((H.parent/f).read_text())}
    LINKS.difference_update(old);read('kids2',[dict(link=l) for l in old],n,fn,3)
def kids2(n): kids(n,True)
def digest(n):
    W=['amygdala','hippocampus','insula','cingulate','cortex','striatum','accumbens','thalamus','hypothalamus','cerebellum','basal ganglia','brainstem','midbrain','brain region','brain regions','brain areas'];pool={}
    for j,lim in (('JOURNAL:"eLife"',99),('(JOURNAL:"PLoS Biol" OR JOURNAL:"PLoS Comput Biol" OR JOURNAL:"PLoS Genet")',99)):
        cur='*'
        for _ in range(lim):
            d=json.loads(get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urllib.parse.urlencode(dict(query=f'OPEN_ACCESS:y AND IN_EPMC:y AND LICENSE:"cc by" AND {j} AND ('+' OR '.join(f'ABSTRACT:"{w}"' for w in W)+')',format='json',pageSize=1000,cursorMark=cur))))
            for r in d['resultList']['result']:
                if r.get('pmcid'): l='https://pmc.ncbi.nlm.nih.gov/articles/'+r['pmcid']+'/';pool[l]=dict(link=l,id=r['pmcid'],title=r['title'],by=r.get('authorString','').split(',')[0]+' et al., '+r.get('journalTitle','')+' '+r.get('pubYear',''))
            nxt=d.get('nextCursorMark')
            if not nxt or nxt==cur: break
            cur=nxt
    def text(e):
        if e.tag in ('fig','table-wrap','ref-list','fn','label','title') or e.tag=='xref': return e.tail or ''
        return (e.text or '')+''.join(text(c) for c in e)+(e.tail or '')
    def batch(b):
        x=ET.fromstring(get('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&retmode=xml&id='+','.join(r['id'][3:] for r in b)));files={}
        for t in x.iter('article'):
            for i in t.iter('article-id'):
                if i.get('pub-id-type') in ('pmcid','pmc','pmcaid'): files['PMC'+re.sub(r'\D','',i.text or '')]=t
        out=[]
        for r in b:
            t=files.get(r['id']);o={k:r[k] for k in ('link','title','by')}
            if t is None: out.append({**o,'skip':'no file'});continue
            lic=' '.join(' '.join(l.attrib.values())+' '+' '.join(' '.join(c.attrib.values()) for c in l.iter())+' '+''.join(l.itertext()) for l in t.iter('license')).lower()
            if not re.search(r'licenses/by/\d|creative commons attribution (?!non|share)',lic) or re.search(r'licenses/by-|noncommercial|non-commercial',lic): out.append({**o,'skip':'licence not plain CC BY'});continue
            plain=[a for a in t.iter('abstract') if a.get('abstract-type') in ('executive-summary','plain-language-summary','summary','author-summary')]
            if not plain: out.append({**o,'skip':'no plain-words part'});continue
            out.append({**o,'licence':'CC BY','text':pick([text(p) for a in plain for p in a.iter('p')])})
        return out
    read('digest',list(pool.values()),n,batch,10)
def wiki(n):
    W=['amygdala','hippocampus','insula','cingulate cortex','prefrontal cortex','striatum','nucleus accumbens','thalamus','hypothalamus','cerebellum','basal ganglia','brainstem','temporal lobe','parietal lobe','brain region','reward system'];pool={}
    for w in W:
        for off in (0,500):
            j=json.loads(get('https://en.wikipedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',list='search',srsearch=f'"{w}" brain',srlimit=500,srnamespace=0,srprop='',sroffset=off,format='json')),2))
            for r in j['query']['search']: l='https://en.wikipedia.org/wiki/'+urllib.parse.quote(r['title'].replace(' ','_'),safe="()',_-:");pool[l]=dict(link=l,title=r['title'])
    def page(b):
        r=b[0];x=get(r['link'],1);p=T();p.feed(x);v=re.search(r'"wgRevisionId":(\d+)',x)
        return [{**r,'by':f"Wikipedia contributors, revision {v[1] if v else ''}",'licence':'CC BY-SA 4.0','text':pick(''.join(q) for q in p.out)}]
    read('wiki',list(pool.values()),n,page)
def merge(folder):
    out=[];seen=set()
    for f in ('kids','kids2','digest','wiki'):
        for l in open(C/f'{f}.jsonl'):
            p=json.loads(l)
            if not p.get('text') or flat(p['text']) in seen: continue
            seen.add(flat(p['text']));out.append(dict(id=h(p['text'])[:10],source=f[:4] if f=='kids2' else f,text=p['text'],link=p['link'],title=p['title'],by=p['by'],licence=p['licence'],**({'again':True} if f=='kids2' else {})))
    out.sort(key=lambda r:(bool(r.get('again')),h(r['link'])));(H/'pool.json').write_text(json.dumps(out,indent=1,ensure_ascii=False))
    mix=out[:];random.Random(1).shuffle(mix);o=Path(folder);o.mkdir(parents=True,exist_ok=True);(o/'screen.txt').write_text('\n'.join(r['id']+'\t'+r['text'] for r in mix)+'\n');print(len(out),'to screen')
globals()[sys.argv[1]](int(sys.argv[2]) if sys.argv[1]!='merge' else sys.argv[2])
