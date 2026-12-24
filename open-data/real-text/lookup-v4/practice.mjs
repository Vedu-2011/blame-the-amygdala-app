// node real-text/lookup-v4/practice.mjs <lookup bundle> [all]   The 300 sentences of the first three tests, used as practice. Not a score.
import {readFileSync as rd} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const J=f=>JSON.parse(rd(f)),R=import.meta.dirname+'/..',{lookup}=await import(pathToFileURL(resolve(process.argv[2])))
const ids=J(R+'/../config/areas.json').areas,all=process.argv[3]
for(const d of ['lookup','lookup-v2','lookup-v3']){
  const S=J(`${R}/${d}/sentences.json`),A=J(`${R}/${d}/labels_a.json`),B=J(`${R}/${d}/labels_b.json`),n={right:0,wrong:0,ask:0,none:0}
  for(const s of S){
    const l=lookup(s.text),pairs=l.flatMap(x=>x.pairs).map(p=>({a:ids.find(i=>i.label===p.area).id,t:p.halves?.topic.id,w:p.areaWord+' / '+p.topicWord})),p=pairs[0],asks=l.find(x=>x.pairs.length)?.unsure
    const ok=(p)=>[A,B].every(L=>L[s.id].areas.includes(p.a)&&[L[s.id].main,...L[s.id].also].includes(p.t))
    const g=!p?.t?'none':asks?'ask':ok(p)?'right':'wrong';n[g]++
    if(g==='wrong'||g==='ask'||all) console.log(`[${g}${g==='ask'?(pairs.some(ok)?' has it':' lacks it'):''}] ${s.id} ${s.text}\n    said: ${pairs.map(p=>`${p.a}+${p.t} (${p.w})`).join(' | ')}\n    A ${JSON.stringify(A[s.id])}\n    B ${JSON.stringify(B[s.id])}`)
  }
  console.log(d,n)
}
