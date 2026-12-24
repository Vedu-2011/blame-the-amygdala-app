// node real-text/ask-v1/recheck.mjs <ask bundle> <out.json>   Runs a later version of the app on the same 100. A check that nothing broke, not a new score.
// The sentences were already seen when that version was written. The score is results.json, and this never touches it.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {follow} from './follow.mjs'
const D=import.meta.dirname,J=f=>JSON.parse(rd(`${D}/${f}`)),file=resolve(process.argv[2]),out=resolve(process.argv[3])
if(existsSync(out)) throw Error('That file exists already.')
const ask=await import(pathToFileURL(file)),[A,B]=['labels_a.json','labels_b.json'].map(J),was=new Map(J('answers.json').map(r=>[r.id,r]))
const rows=J('sentences.json').map(s=>({id:s.id,...follow(ask,s.text,A[s.id],B[s.id])})),n=f=>rows.filter(f).length
const changed=rows.filter(r=>{const w=was.get(r.id);return r.end!==w.end||r.sureArea!==w.sureArea||r.sureTopic!==w.sureTopic}).map(r=>{const w=was.get(r.id);return{id:r.id,was:[w.end,w.sureArea,w.sureTopic],now:[r.end,r.sureArea,r.sureTopic]}})
const res={ask_sha256:createHash('sha256').update(rd(file)).digest('hex'),scored_version:J('results.json').ask_sha256,sentences:rows.length,wrong_without_asking:n(r=>r.end==='wrong without asking'),right_in_2_taps:n(r=>r.taps!==null&&r.taps<=2),by_taps:Object.fromEntries([0,1,2,3,4].map(t=>[t,n(r=>r.taps===t)])),no_pair_both_accept:n(r=>r.end.startsWith('no pair')),changed}
wr(out,JSON.stringify(res,null,1)+'\n');console.log(JSON.stringify(res,null,1))
