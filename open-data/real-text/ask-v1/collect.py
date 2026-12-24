"""Collects new sentences that name a place in the brain. See PLAN.md.
python3 -I real-text/ask-v1/collect.py <nih|digest|wiki> <how many sentences>
python3 -I real-text/ask-v1/collect.py merge <folder outside git for the bare list>
One line per page read in cache/, so a stop loses nothing. Only the chosen sentence is kept, never the page."""
import sys,re,json,hashlib,random,time,urllib.request,urllib.parse
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
H=Path(__file__).resolve().parent;R=H.parent.parent;C=H/'cache';C.mkdir(exist_ok=True)
PLACE=re.compile(r'''\b(?:amygdal\w*|hippocamp\w*|parahippocamp\w*|insula|insular\s+cort\w+|cingulate\w*|precuneus|cort(?:ex|ices)|gyr(?:us|i)|sulc(?:us|i)|(?:frontal|temporal|parietal|occipital)\s+lobes?|lobules?|striat(?:um|al)|putamen|caudate|(?:nucleus\s+)?accumbens|thalam(?:us|ic)|hypothalam(?:us|ic)|cerebell(?:um|ar)|pallidum|basal\s+ganglia|brain\s?stem|midbrain|forebrain|ventral\s+tegmental|substantia\s+nigra|habenula|claustrum|locus\s+coeruleus|(?:broca|wernicke)['’]?s?\s+area|temporoparietal\s+junction|olfactory\s+bulbs?|(?:area|areas|region|regions|part|parts)\s+of\s+(?:the|your|our|their)\s+brain|brain\s+(?:area|region|structure)s?|(?:fear|pleasure|reward|love|pain|disgust|empathy|anger|memory|language|emotion\w*|addiction|happiness)\s+(?:cent(?:er|re)s?|hubs?|circuits?|systems?))\b''',re.I)
flat=lambda s:re.sub(r'\W+','',s.lower())
used=[s for p in (H.parent/'sentences.json',H.parent/'v2/sentences.json',H.parent/'lookup/pool.json',H.parent/'lookup-v2/pool.json',H.parent/'lookup-v3/pool.json',H.parent/'lookup-v4/pool.json') for s in json.loads(p.read_text())]
LINKS={s['link'] for s in used}|set((R/'eval/pages.txt').read_text().split())|set((H.parent/'lookup-v4/read-before.txt').read_text().split());TEXTS={flat(s['text']) for s in used}
h=lambda s:hashlib.sha256(('ask-v1|'+s).encode()).hexdigest()
def get(u,pause=.6,tries=6):
    for i in range(tries):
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
NIH={'nida':('https://nida.nih.gov/sitemap.xml',r'nih\.gov/(news-events|publications|research-topics|about-nida/noras-blog|drug-topics)/'),
 'nichd':('https://www.nichd.nih.gov/sitemap.xml',r'nih\.gov/(health/topics|newsroom/(releases|news)|publications)/'),
 'niaaa':('https://www.niaaa.nih.gov/sitemap.xml',r'nih\.gov/(news-events/(news|spectrum|research)|publications|alcohols-effects-health|health-professionals-communities/core)'),
 'nidcd':('https://www.nidcd.nih.gov/sitemap.xml',r'nih\.gov/(news/(?!grantee)|health|about/nidcd-director-message)'),
 'irp':('https://irp.nih.gov/sitemap.xml?page=%d',r'nih\.gov/(blog/post|catalyst)/')}
def nih(n):
    items=[]
    for k,(u,ok) in NIH.items():
        x=''.join(get(u%i) for i in (1,2,3)) if '%d' in u else get(u)
        L={l.strip().replace('http://nidcd','https://www.nidcd') for l in re.findall(r'<loc>([^<]+)',x) if re.search(ok,l) and not re.search(r'/es/|meetings|events/20|\.pdf|staff|espanol',l)};print(k,len(L),flush=True);items+=[dict(link=l,by=k.upper()) for l in sorted(L)]
    def page(r):
        try: x=get(r['link'],tries=3)
        except RuntimeError: return {**r,'skip':'dead link'}
        if not re.search('<title',x[:20000],re.I): return {**r,'skip':'refused, or a PDF'}
        p=T();p.feed(x);return {**r,'title':re.sub(r'\s+',' ',p.title).strip(),'licence':'US government work, public domain','text':pick(''.join(b) for b in p.out)}
    # Six pages at a time over five sites, answers kept in hash order.
    read('nih',items,n,lambda b:list(ThreadPoolExecutor(6).map(page,b)),6)
def digest(n):
    W=['amygdala','hippocampus','insula','cingulate','cortex','striatum','accumbens','thalamus','hypothalamus','cerebellum','basal ganglia','brainstem','midbrain','brain region','brain regions','brain areas'];pool={}
    # Year by year, 100 rows at a time: Europe PMC timed out on bigger requests. Same papers, and the years must add up to the whole.
    def ask(q,cur='*',n=100): return json.loads(get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urllib.parse.urlencode(dict(query=q,format='json',pageSize=n,cursorMark=cur))))
    def year(q):
        cur='*';got=[]
        while True:
            d=ask(q,cur);got+=d['resultList']['result'];nxt=d.get('nextCursorMark')
            if len(got)>=d['hitCount'] or not nxt or nxt==cur: print(q[-15:],len(got),flush=True);return d['hitCount'],got
            cur=nxt
    J=('JOURNAL:"eLife"','(JOURNAL:"PLoS Biol" OR JOURNAL:"PLoS Comput Biol" OR JOURNAL:"PLoS Genet")');Q=[f'OPEN_ACCESS:y AND IN_EPMC:y AND LICENSE:"cc by" AND {j} AND ('+' OR '.join(f'ABSTRACT:"{w}"' for w in W)+')' for j in J]
    with ThreadPoolExecutor(3) as T3: whole=sum(T3.map(lambda q:ask(q,n=1)['hitCount'],Q));parts=list(T3.map(year,[f'{q} AND PUB_YEAR:{y}' for q in Q for y in range(2003,2027)]))
    for _,got in parts:
        for r in got:
            if r.get('pmcid'): l='https://pmc.ncbi.nlm.nih.gov/articles/'+r['pmcid']+'/';pool[l]=dict(link=l,id=r['pmcid'],title=r['title'],by=r.get('authorString','').split(',')[0]+' et al., '+r.get('journalTitle','')+' '+r.get('pubYear',''))
    print('whole',whole,'years',sum(n for n,_ in parts),flush=True);assert whole==sum(n for n,_ in parts)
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
    for f in ('nih','digest','wiki'):
        for l in open(C/f'{f}.jsonl'):
            p=json.loads(l)
            if not p.get('text') or flat(p['text']) in seen: continue
            seen.add(flat(p['text']));out.append(dict(id=h(p['text'])[:10],source=f,text=p['text'],link=p['link'],title=p['title'],by=p['by'],licence=p['licence']))
    out.sort(key=lambda r:h(r['link']));(H/'pool.json').write_text(json.dumps(out,indent=1,ensure_ascii=False))
    mix=out[:];random.Random(1).shuffle(mix);o=Path(folder);o.mkdir(parents=True,exist_ok=True);(o/'screen.txt').write_text('\n'.join(r['id']+'\t'+r['text'] for r in mix)+'\n');print(len(out),'to screen')
globals()[sys.argv[1]](int(sys.argv[2]) if sys.argv[1]!='merge' else sys.argv[2])
