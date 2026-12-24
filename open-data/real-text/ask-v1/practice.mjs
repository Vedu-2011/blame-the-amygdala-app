// node real-text/ask-v1/practice.mjs <ask bundle> [show]   The 400 sentences of the first four tests, used as practice. Not a score.
import {readFileSync as rd} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {follow} from './follow.mjs'
const J=f=>JSON.parse(rd(f)),R=import.meta.dirname+'/..',ask=await import(pathToFileURL(resolve(process.argv[2]))),show=process.argv[3],all={}
for(const d of ['lookup','lookup-v2','lookup-v3','lookup-v4']){
  const S=J(`${R}/${d}/sentences.json`),A=J(`${R}/${d}/labels_a.json`),B=J(`${R}/${d}/labels_b.json`),n={}
  for(const s of S){const r=follow(ask,s.text,A[s.id],B[s.id]);n[r.end]=(n[r.end]??0)+1
    if(show&&(show==='all'||r.end===show)&&(!process.argv[4]||process.argv[4]===d)) console.log(`[${r.end}] ${s.text}\n   read ${r.area}/${r.topic} sure ${r.sureArea}/${r.sureTopic} areas ${r.quickAreas} topics ${r.quickTopics}\n   A ${JSON.stringify(A[s.id])} B ${JSON.stringify(B[s.id])}`)}
  console.log(d,JSON.stringify(n));for(const k in n) all[k]=(all[k]??0)+n[k]
}
console.log('all',JSON.stringify(all))
