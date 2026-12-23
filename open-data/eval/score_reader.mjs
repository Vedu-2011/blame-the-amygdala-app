// node eval/score_reader.mjs <reader module>            scores the 40 open sentences and writes every row to eval/open_score.json
// node eval/score_reader.mjs <reader module> --final    scores the 40 sealed ones. It runs once and then refuses.
// The module must export read(sentence) -> {label}: too_strong, fair, neither or cant_tell.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash,createDecipheriv} from 'node:crypto'
import {resolve,dirname} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
const E=dirname(fileURLToPath(import.meta.url)),[file,flag]=process.argv.slice(2),fin=flag==='--final',J=p=>JSON.parse(rd(resolve(E,p)))
if(fin&&existsSync(resolve(E,'final_score.json'))) throw Error('The sealed sentences were already scored. See eval/final_score.json.')
const m=await import(pathToFileURL(resolve(file))),read=m.read??m.default
if(typeof read!=='function') throw Error('The module must export read(sentence). Nothing was scored.')
const OK=['too_strong','fair','neither','cant_tell'];let S
if(fin){const e=J('sentences_sealed.enc'),d=createDecipheriv('aes-256-gcm',Buffer.from(rd(resolve(E,'../sealed/key.txt'),'utf8').trim(),'hex'),Buffer.from(e.iv,'hex'));d.setAuthTag(Buffer.from(e.tag,'hex'))
  const t=Buffer.concat([d.update(Buffer.from(e.data,'base64')),d.final()]).toString('utf8');if(createHash('sha256').update(t).digest('hex')!==e.sha256_of_plain_text) throw Error('hash mismatch');S=JSON.parse(t)}
else S=J('../../tests/unit/open40.json')
// The baseline: any sentence naming both an area and a feeling or ability is flagged as too strong.
const alt=w=>new RegExp('(?<![\\w-])(?:'+w.sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?!\\w)','i')
const area=alt(J('../config/areas.json').areas.flatMap(a=>a.names)),topic=alt(J('../config/topics.json').topics.flatMap(t=>t.words))
const base=s=>area.test(s)&&topic.test(s)?'too_strong':'neither'
const rows=[];for(const r of S){const l=(await read(r.text))?.label;if(!OK.includes(l)) throw Error(`Bad answer "${l}" on ${r.id}. Nothing was scored or saved.`);rows.push({id:r.id,truth:r.label,reader:l,baseline:base(r.text)})}
let a=20261223;const rnd=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ci=d=>{const n=d.length,b=[];for(let i=0;i<10000;i++){let s=0;for(let j=0;j<n;j++)s+=d[rnd()*n|0];b.push(s/n)}b.sort((x,y)=>x-y);return{value:d.reduce((x,y)=>x+y,0)/n,low:b[250],high:b[9749]}}
const wilson=(k,n)=>{const z=1.96,p=k/n,d=1+z*z/n,c=p+z*z/(2*n),h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n));return{value:p,low:(c-h)/d,high:(c+h)/d}},hits=(k,f=r=>r[k]===r.truth)=>rows.filter(f).length
const flag2=(r,k)=>(r[k]==='too_strong')===(r.truth==='too_strong')
const sum=k=>({right:hits(k),of:rows.length,...wilson(hits(k),rows.length),two_way:{right:hits(k,r=>flag2(r,k)),...wilson(hits(k,r=>flag2(r,k)),rows.length)},cant_tell:rows.filter(r=>r[k]==='cant_tell').length,
  too_strong:{caught:rows.filter(r=>r.truth==='too_strong'&&r[k]==='too_strong').length,missed:rows.filter(r=>r.truth==='too_strong'&&r[k]!=='too_strong').length,wrong_flags:rows.filter(r=>r.truth!=='too_strong'&&r[k]==='too_strong').length},
  truth_then_answer:rows.reduce((o,r)=>((o[r.truth]??={})[r[k]]=(o[r.truth][r[k]]??0)+1,o),{})})
const diff=ci(rows.map(r=>(r.reader===r.truth)-(r.baseline===r.truth)))
const diff2=ci(rows.map(r=>flag2(r,'reader')-flag2(r,'baseline')))
const out={set:fin?'sealed 40, scored once':'open 40 (built with, so not a fair score)',reader_sha256:createHash('sha256').update(rd(resolve(file))).digest('hex'),reader:sum('reader'),baseline:sum('baseline'),reader_minus_baseline:diff,two_way_reader_minus_baseline:diff2,win:diff.low>0,note:'The baseline never says fair, so it cannot get those right. two_way counts only too strong against the rest, which is a fairer match. 40 sentences is a small test, so the interval is wide. Labels were made by an AI session, not an expert.'}
wr(resolve(E,fin?'final_score.json':'open_score.json'),JSON.stringify({...out,rows},null,1))
console.log(JSON.stringify(out,null,1));if(!fin) for(const r of rows) if(r.reader!==r.truth) console.log(r.truth.padEnd(11),'reader said',r.reader.padEnd(11),S.find(s=>s.id===r.id).text)
