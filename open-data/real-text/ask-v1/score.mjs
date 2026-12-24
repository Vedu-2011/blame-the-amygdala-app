// node real-text/ask-v1/score.mjs <ask bundle>   Follows the careful reader through the 100 and scores it once. See PLAN.md.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {follow} from './follow.mjs'
const D=import.meta.dirname,J=f=>JSON.parse(rd(`${D}/${f}`)),file=resolve(process.argv[2]),sha=createHash('sha256').update(rd(file)).digest('hex')
if(existsSync(D+'/results.json')) throw Error('Already scored. This runs once.')
if(!rd(D+'/PLAN.md','utf8').includes(sha)) throw Error('This is not the frozen version.')
const ask=await import(pathToFileURL(file)),S=J('sentences.json'),[A,B]=['labels_a.json','labels_b.json'].map(J)
const ids=JSON.parse(rd(D+'/../../config/areas.json')).areas.map(a=>a.id),tops=JSON.parse(rd(D+'/../../config/topics.json')).topics.map(t=>t.id)
if(S.length!==100) throw Error('Not 100 sentences')
for(const L of [A,B]) for(const s of S){const l=L[s.id];if(!l||l.areas.some(a=>!ids.includes(a))||[l.main,...l.also].some(t=>t&&!tops.includes(t))) throw Error('Bad label for '+s.id)}
const wilson=(k,n)=>{if(!n)return{count:k,of:n};const z=1.96,p=k/n,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n/n)/d;return{count:k,of:n,share:k/n,low:Math.max(0,m-h),high:Math.min(1,m+h)}}
const rows=S.map(s=>({id:s.id,source:s.source,...follow(ask,s.text,A[s.id],B[s.id])})),W='wrong without asking'
const tally=R=>{const n=f=>wilson(R.filter(f).length,R.length);return{wrong_without_asking:n(r=>r.end===W),right_in_2_taps:n(r=>r.taps!==null&&r.taps<=2),right_in_any_taps:n(r=>r.taps!==null),within_the_buttons_shown:n(r=>r.taps!==null&&!r.missed.length),no_pair_both_accept:n(r=>r.end.startsWith('no pair')),by_taps:Object.fromEntries([0,1,2,3,4].map(t=>[t,R.filter(r=>r.taps===t).length]))}}
const by=(R,k)=>R.reduce((o,r)=>(r[k]&&(o[r[k]]=(o[r[k]]??0)+1),o),{}),same=f=>S.filter(s=>f(A[s.id],B[s.id])).length,set=x=>[...x].sort().join(),main=tally(rows)
const alone=L=>tally(S.map(s=>follow(ask,s.text,L[s.id],L[s.id])))
const can=rows.filter(r=>r.can),out={ask_sha256:sha,sentences:S.length,target:{wrong_at_most:2,right_in_2_taps_at_least:60},hit:main.wrong_without_asking.count<=2&&main.right_in_2_taps.count>=60,main,
  settled_without_asking:{area:rows.filter(r=>r.sureArea).length,feeling:rows.filter(r=>r.sureTopic).length,both:rows.filter(r=>r.sureArea&&r.sureTopic).length},
  both_labellers_share_a_pair:can.length,of_those_right_in_2_taps:wilson(can.filter(r=>r.taps!==null&&r.taps<=2).length,can.length),no_pair_split:by(rows.filter(r=>r.end.startsWith('no pair')),'why'),
  by_source:Object.fromEntries(['nih','digest','wiki'].map(k=>[k,tally(rows.filter(r=>r.source===k))])),labeller_a:alone(A),labeller_b:alone(B),
  agreement:{same_areas:same((a,b)=>set(a.areas)===set(b.areas)),same_main_topic:same((a,b)=>a.main===b.main),of:S.length}}
wr(D+'/results.json',JSON.stringify(out,null,1)+'\n');wr(D+'/answers.json','[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]\n');console.log(JSON.stringify(out,null,1))
