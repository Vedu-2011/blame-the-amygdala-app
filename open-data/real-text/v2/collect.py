"""Collects sentences that name a brain area. The second round: see PLAN.md here. A copy of ../collect.py with new days, the next pages in the same order, and every page read before left out.
python3 -I open-data/real-text/v2/collect.py <new cache folder> <pmc|wiki|nih [site ...]|merge> with OLD=<first round's cache folder>
Each source writes <cache>/<source>.jsonl, one line per page read, so a stop loses nothing. merge writes sentences.json.
Only sentences are saved, never pages."""
import os,sys,re,json,hashlib,random,time,datetime,urllib.request,urllib.parse
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
H=Path(__file__).resolve().parent;R=H.parent.parent;C=Path(sys.argv[1]);C.mkdir(exist_ok=True,parents=True)
A=json.loads((R/'config/areas.json').read_text())['areas']
NAMES=sorted({n for a in A for n in a['names']},key=len,reverse=True)
AREA=re.compile(r'(?<![\w-])(?:'+'|'.join(map(re.escape,NAMES))+r')(?![\w])',re.I)
OLD=Path(os.environ['OLD']);USED={json.loads(l)['link'] for f in OLD.glob('*.jsonl') for l in open(f)}|{s['link'] for s in json.loads((H.parent/'sentences.json').read_text())}|set((R/'eval/pages.txt').read_text().split())
assert len(USED)>3000
h=lambda s:hashlib.sha256(('real-text-v1|'+s).encode()).hexdigest()
def get(u,tries=6,pause=0):
    "A page that isn't there gives ''. Any other failure stops the run, so a gap can't pass unseen."
    for i in range(tries):
        time.sleep(pause)
        try:
            with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'open-text-sampler/1.0'}),timeout=60) as r: return r.read().decode('utf8','replace')
        except Exception as e:
            if getattr(e,'code',0) in (403,404,405,410) or 'nodename nor servname' in str(e) and 'nih.gov/news/' in u: return ''  # some old NIDCD links forward to a dead address
            err=e;w=getattr(e,'headers',None);w=(w.get('Retry-After') if w else None) or '';time.sleep(min(int(w),120) if w.isdigit() else 5*(i+1))
    raise RuntimeError(f'could not fetch {u}: {err}')
def split(b):
    b=re.sub(r'\s+',' ',b).strip()
    b=re.sub(r'\b(Dr|Mr|Ms|Mrs|Prof|vs|St|Fig|Figs|cf|approx|e\.g|i\.e|et al|[A-Z])\. ',lambda m:m[1]+'.\u00a0',b)
    q=re.split(r'(?<=[.!?])(["”’)]*)\s+(?=["“‘(]?[A-Z])',b)+['']
    for x,e in zip(q[::2],q[1::2]): yield (x+e).replace('\u00a0',' ').strip()
def pick(blocks):
    o={}
    for b in blocks:
        for x in split(b):
            if 5<=len(x.split())<=60 and x[-1] in '.!?"”’)' and AREA.search(x): o[re.sub(r'\W+','',x.lower())]=x
    return sorted(o.values(),key=h)[:3]
def run(name,items,fn,workers=1):
    f=C/f'{name}.jsonl';done={json.loads(l)['link'] for l in open(f)} if f.exists() else set();todo=[i for i in items if i['link'] not in done]
    with open(f,'a') as out,ThreadPoolExecutor(workers) as ex:
        for r in ex.map(fn,todo): out.write(json.dumps(r,ensure_ascii=False)+'\n');out.flush()
    rows=[json.loads(l) for l in open(f)];print(name,len(rows),'pages read,',sum(bool(r.get('sentences')) for r in rows),'with sentences,',sum(len(r.get('sentences',[])) for r in rows),'sentences',flush=True)
def pmc():
    rnd=random.Random(20261224);d0=datetime.date(2015,1,1);n=(datetime.date(2025,12,31)-d0).days+1
    before=set(json.loads((OLD/'pmc_pool.json').read_text())['days']);days=sorted([k for k in rnd.sample(range(n),110) if (d0+datetime.timedelta(k)).isoformat() not in before][:60]);W=['amygdala','hippocampus','hippocampal','insula','anterior cingulate','posterior cingulate','precuneus','orbitofrontal','ventromedial prefrontal','dorsolateral prefrontal','inferior frontal gyrus','motor cortex','visual cortex','fusiform','temporoparietal junction','caudate','putamen','nucleus accumbens','striatum','thalamus','hypothalamus','cerebellum'][:20]
    def day(k):
        d=(d0+datetime.timedelta(k)).isoformat();o=[];cur='*'
        q='OPEN_ACCESS:y AND IN_EPMC:y AND LICENSE:"cc by" AND FIRST_PDATE:%s AND (%s)'%(d,' OR '.join(f'ABSTRACT:"{w}"' for w in W))
        while True:
            j=json.loads(get('https://www.ebi.ac.uk/europepmc/webservices/rest/search?'+urllib.parse.urlencode(dict(query=q,format='json',pageSize=1000,cursorMark=cur))) or '{}')
            o+=[dict(link='https://pmc.ncbi.nlm.nih.gov/articles/'+r['pmcid']+'/',id=r['pmcid'],title=r['title'],by=r.get('authorString','').split(',')[0]+' et al., '+r.get('journalTitle','')+' '+r.get('pubYear','')) for r in j['resultList']['result'] if r.get('pmcid')]
            nxt=j.get('nextCursorMark')
            if not nxt or nxt==cur: return o
            cur=nxt
    with ThreadPoolExecutor(4) as ex: pool={r['link']:r for o in ex.map(day,days) for r in o}
    (C/'pmc_pool.json').write_text(json.dumps(dict(days=[(d0+datetime.timedelta(k)).isoformat() for k in days],areas=W,articles=len(pool))));print('pmc pool',len(pool),flush=True)
    def text(e):
        if e.tag in ('fig','table-wrap','ref-list','disp-formula','fn','label') : return e.tail or ''
        if e.tag=='sup' and e.find('.//xref') is not None or e.tag=='xref' and e.get('ref-type')=='bibr' and e.find('sup') is not None : return e.tail or ''
        return (e.text or '')+''.join(text(c) for c in e)+(e.tail or '')
    top=sorted((r for r in pool.values() if r['link'] not in USED),key=lambda r:h(r['link']))[:500];files={}
    f=C/'pmc.jsonl';done={json.loads(l)['link'] for l in open(f)} if f.exists() else set();todo=[r for r in top if r['link'] not in done]
    def batch(b):
        x=ET.fromstring(get('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&retmode=xml&id='+','.join(r['id'][3:] for r in b),pause=.7))
        for t in x.iter('article'):
            for i in t.iter('article-id'):
                if i.get('pub-id-type') in ('pmcid','pmc','pmcaid'): files.setdefault('PMC'+re.sub(r'\D','',i.text or ''),t)
    def art(r):
        o=dict(link=r['link'],title=r['title'],by=r['by'],sentences=[]);t=files.pop(r['id'],None)
        if t is None: return {**o,'skip':'no file'}
        lic=' '.join(' '.join(l.attrib.values())+' '+' '.join(' '.join(c.attrib.values()) for c in l.iter())+' '+''.join(l.itertext()) for l in t.iter('license')).lower()
        if not re.search(r'licenses/by/\d|creative commons attribution (?!non|share)',lic) or re.search(r'licenses/by-|noncommercial|non-commercial',lic): return {**o,'skip':'licence not plain CC BY'}
        o['licence']='CC BY';bl=[]
        for root in [*t.iter('abstract'),*t.iter('body')]:
            skip={id(p) for k in ('fig','table-wrap','ref-list') for g in root.iter(k) for p in g.iter('p')}
            bl+=[text(p) for p in root.iter('p') if id(p) not in skip]
        return {**o,'sentences':pick(bl)}
    for i in range(0,len(todo),10): batch(todo[i:i+10]);run('pmc',todo[i:i+10],art)
def wiki():
    api='https://en.wikipedia.org/w/api.php?';pool={};used=USED
    f=OLD/'wiki_search.json';seen=json.loads(f.read_text()) if f.exists() else {}  # one search per area; a longer name that holds a shorter one adds nothing
    for a in A:
        if a['id'] in seen: continue
        ns=[n for n in a['names'] if '’' not in n and len(n)>4 and not any(m!=n and len(m)>4 and re.search(r'\b'+re.escape(m)+r'\b',n) for m in a['names'])];off=0;got={}
        while off is not None and off<10000:
            j=json.loads(get(api+urllib.parse.urlencode(dict(action='query',list='search',srsearch=' OR '.join(f'"{n}"' for n in ns),srlimit=500,srnamespace=0,srprop='',sroffset=off,format='json')),pause=2))
            for r in j['query']['search']: got[r['pageid']]=r['title']
            off=j.get('continue',{}).get('sroffset')
        seen[a['id']]=got;f.write_text(json.dumps(seen,ensure_ascii=False));print(a['id'],j['query']['searchinfo']['totalhits'],len(got),flush=True)
    for got in seen.values(): pool.update(got)
    link=lambda t:'https://en.wikipedia.org/wiki/'+urllib.parse.quote(t.replace(' ','_'),safe="()',_-:")
    items=[dict(link=link(t),id=i,title=t) for t,i in {t:i for i,t in pool.items()}.items() if link(t) not in used];(C/'wiki_pool.json').write_text(json.dumps(dict(articles=len(items))));print('wiki pool',len(items),flush=True)
    def art(r):  # the ordinary page, without tables, reference marks and side boxes
        x=get(r['link'],pause=.8);p=T();p.SKIP=T.SKIP|{'table','sup','figcaption'};p.feed(x);v=re.search(r'"wgRevisionId":(\d+)',x);t='\n'.join(''.join(b) for b in p.out)
        o=dict(link=r['link'],title=r['title'],by=f"Wikipedia contributors, revision {v[1] if v else ''}",licence='CC BY-SA 4.0',sentences=[])
        return {**o,'sentences':pick(t.split('\n'))} if re.search(r'brain|cortex|neuro',t,re.I) else {**o,'skip':'not about a brain' if t.strip() else 'no text'}
    run('wiki',sorted(items,key=lambda r:h(r['link']))[:1600],art,2)
class T(HTMLParser):
    SKIP={'script','style','noscript','nav','footer','header','svg','button','form','figure','aside','cite'};BLOCK={'p','li','h1','h2','h3','h4','blockquote','div','td','br','section','article','title'}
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
NIH={'nida':('https://nida.nih.gov/sitemap.xml',r'nih\.gov/(news-events|publications|research-topics|about-nida/noras-blog|drug-topics)/'),
 'nichd':('https://www.nichd.nih.gov/sitemap.xml',r'nih\.gov/(health/topics|newsroom/(releases|news)|publications)/'),
 'niaaa':('https://www.niaaa.nih.gov/sitemap.xml',r'nih\.gov/(news-events/(news|spectrum|research)|publications|alcohols-effects-health|health-professionals-communities/core)'),
 'nidcd':('https://www.nidcd.nih.gov/sitemap.xml',r'nih\.gov/(news/(?!grantee)|health|about/nidcd-director-message)'),
 'irp':('https://irp.nih.gov/sitemap.xml?page=%d',r'nih\.gov/(blog/post|catalyst)/')}
def nih():
    def site(k):
        u,ok=NIH[k];x=''.join(get(u%i) for i in (1,2,3)) if '%d' in u else get(u)
        L=sorted({l.strip().replace('http://nidcd','https://www.nidcd') for l in re.findall(r'<loc>([^<]+)',x) if re.search(ok,l) and l.strip() not in USED and not re.search(r'/es/|meetings|events/20|\.pdf|staff|espanol',l)},key=h)
        def page(r):
            x=get(r['link'])
            if not re.search('<title',x[:20000],re.I): return dict(link=r['link'],title='',by=k.upper(),sentences=[],skip='refused, or a PDF')
            if re.search(r'<html[^>]*lang="es',x[:5000]): return dict(link=r['link'],title='',by=k.upper(),sentences=[],skip='Spanish')
            p=T();p.feed(x);return dict(link=r['link'],title=re.sub(r'\s+',' ',p.title).strip(),by=k.upper(),licence='US government work, public domain',sentences=pick(''.join(b) for b in p.out))
        print(k,len(L),'pages in the pool',flush=True);(C/f'nih_{k}_pool.json').write_text(json.dumps(dict(pages=len(L))))
        run('nih_'+k,[dict(link=l) for l in L[:700]],page,4)
    with ThreadPoolExecutor(5) as ex: list(ex.map(site,sys.argv[3:] or ['nichd','irp']))
def merge():
    main80={r['id'] for f in ('final_score.json','open_score.json') for r in (lambda d:d if isinstance(d,list) else d['rows'])(json.loads((R/'eval'/f).read_text()))};assert len(main80)==80;last=json.loads((H.parent/'sentences.json').read_text());old_ids={s['id'] for s in last}
    out=[];seen={re.sub(r'\W+','',s['text'].lower()) for s in last};dropped=0
    for f in sorted(C.glob('*.jsonl')):
        for l in open(f):
            p=json.loads(l)
            for s in p['sentences']:
                s=re.sub(r'\s*[\[(][\s,;–-]*[\])]','',s)  # brackets left empty once the citation numbers are gone
                i=hashlib.sha256(s.encode()).hexdigest()[:10];k=re.sub(r'\W+','',s.lower())
                if i in main80 or i in old_ids or p['link'] in USED or k in seen: dropped+=1;continue
                seen.add(k);low=s.lower();hit=[];taken=[]
                for n,a in sorted(((n,a['id']) for a in A for n in a['names']),key=lambda x:-len(x[0])):
                    for m in re.finditer(r'(?<![\w-])'+re.escape(n)+r'(?!\w)',low):
                        if not any(m.start()<e and b<m.end() for b,e in taken): taken.append((m.start(),m.end()));hit.append((m.start(),a))
                areas=list(dict.fromkeys(a for _,a in sorted(hit)))
                out.append(dict(id=i,source=f.stem.split('_')[0],areas=areas,text=s,link=p['link'],title=p['title'],by=p['by'],licence=p['licence']))
    out.sort(key=lambda r:h(r['id']));(H/'sentences.json').write_text(json.dumps(out,indent=1,ensure_ascii=False))
    pools={p.stem:json.loads(p.read_text()) for p in sorted(C.glob('*_pool.json'))};read={f.stem:dict(pages=sum(1 for _ in open(f)),skipped={}) for f in sorted(C.glob('*.jsonl'))}
    for f in C.glob('*.jsonl'):
        for l in open(f):
            s=json.loads(l).get('skip')
            if s: read[f.stem]['skipped'][s]=read[f.stem]['skipped'].get(s,0)+1
    from collections import Counter
    m=dict(sentences=len(out),pages=len({r['link'] for r in out}),by_source=Counter(r['source'] for r in out),dropped_repeats_or_main_test=dropped,pools=pools,read=read);(H/'collected.json').write_text(json.dumps(m,indent=1));print(json.dumps(m))
globals()[sys.argv[2]]()
