// node real-text/lookup-v3/score.mjs <lookup bundle> [old]   Runs the lookup on the 100 and scores it once. "old" is for the earlier version. See PLAN.md.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const D=import.meta.dirname,J=f=>JSON.parse(rd(`${D}/${f}`)),file=resolve(process.argv[2]),X=process.argv[3]==='old'?'-old':''
if(existsSync(`${D}/results${X}.json`)) throw Error('Already scored. This runs once.')
const {lookup}=await import(pathToFileURL(file)),S=J('sentences.json'),[A,B]=['labels_a.json','labels_b.json'].map(J)
const ids=JSON.parse(rd(D+'/../../config/areas.json')).areas.map(a=>[a.id,a.label]),tops=JSON.parse(rd(D+'/../../config/topics.json')).topics.map(t=>t.id)
for(const L of [A,B]) for(const s of S){const l=L[s.id];if(!l||l.areas.some(a=>!ids.some(i=>i[0]===a))||[l.main,...l.also].some(t=>t&&!tops.includes(t))) throw Error('Bad label for '+s.id)}
const wilson=(k,n)=>{if(!n)return{count:k,of:n};const z=1.96,p=k/n,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return{count:k,of:n,share:k/n,low:Math.max(0,m-h),high:Math.min(1,m+h)}}
const areaOk=(l,p)=>l.areas.includes(p.area),topicOk=(l,p)=>[l.main,...l.also].filter(Boolean).includes(p.topic)
const rows=S.map(s=>{
  const said=lookup(s.text),near=said.some(x=>x.near),unsure=said.find(x=>x.pairs.length)?.unsure??null,pairs=said.flatMap(x=>x.pairs).map(p=>({area:ids.find(i=>i[1]===p.area)[0],topic:p.halves?.topic.id??null,nickname:p.nickname??null,place:p.place??null}))
  const first=pairs[0]??null,a=A[s.id],b=B[s.id],ok=p=>areaOk(a,p)&&topicOk(a,p)&&areaOk(b,p)&&topicOk(b,p),one=(l,p)=>areaOk(l,p)&&topicOk(l,p)
  const grade=f=>!first?.topic?'none':f(first)?'right':'wrong'
  // "Shows both": right only if you count it so, and this doesn't. If no pair it shows is accepted by both sessions, it is wrong.
  const g=f=>unsure&&first?.topic?(pairs.some(p=>p.topic&&f(p))?'both':'wrong'):grade(f),as_picked=grade(ok)
  const main=g(ok),nothing=l=>!l.areas.length||!l.main
  return{id:s.id,source:s.source,first,shown:pairs.length,...(unsure&&{unsure}),main,as_picked,a:g(p=>one(a,p)),b:g(p=>one(b,p)),either:g(p=>one(a,p)||one(b,p)),
    ...(main==='wrong'&&{why:[!(areaOk(a,first)&&areaOk(b,first))&&'area',!(topicOk(a,first)&&topicOk(b,first))&&'feeling'].filter(Boolean).join(' and ')||'pair'}),
    ...(main==='none'&&near&&{near}),...(main==='none'&&{none:nothing(a)&&nothing(b)?'nothing to count':first?'missed the feeling':'missed the area'}),
    ...(main!=='right'&&{later:pairs.slice(1).some(p=>p.topic&&ok(p))})}
})
const tally=(R,k)=>Object.fromEntries(['right','both','wrong','none'].map(g=>[g,wilson(R.filter(r=>r[k]===g).length,R.length)]))
const by=(R,k)=>R.reduce((o,r)=>(r[k]&&(o[r[k]]=(o[r[k]]??0)+1),o),{}),same=f=>S.filter(s=>f(A[s.id],B[s.id])).length,set=x=>[...x].sort().join()
const ans=rows.filter(r=>r.main==='right'||r.main==='wrong'),out={lookup_sha256:createHash('sha256').update(rd(file)).digest('hex'),sentences:S.length,main:tally(rows,'main'),if_the_first_shown_were_picked:tally(rows,'as_picked'),right_of_answers:wilson(ans.filter(r=>r.main==='right').length,ans.length),
  wrong_split:by(rows,'why'),none_split:by(rows,'none'),nearest_offered:rows.filter(r=>r.near).length,right_pair_further_down:rows.filter(r=>r.later).length,
  area_right_of_answers:wilson(ans.filter(r=>areaOk(A[r.id],r.first)&&areaOk(B[r.id],r.first)).length,ans.length),feeling_right_of_answers:wilson(ans.filter(r=>topicOk(A[r.id],r.first)&&topicOk(B[r.id],r.first)).length,ans.length),
  by_source:Object.fromEntries(['kids','digest','wiki'].map(k=>[k,tally(rows.filter(r=>r.source===k),'main')])),
  session_a:tally(rows,'a'),session_b:tally(rows,'b'),either:tally(rows,'either'),agreement:{same_areas:same((a,b)=>set(a.areas)===set(b.areas)),same_main_topic:same((a,b)=>a.main===b.main),of:S.length}}
wr(`${D}/results${X}.json`,JSON.stringify(out,null,1)+'\n');wr(`${D}/answers${X}.json`,'[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');console.log(JSON.stringify(out,null,1))
