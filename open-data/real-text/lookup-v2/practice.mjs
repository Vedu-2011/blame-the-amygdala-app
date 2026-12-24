// node real-text/lookup-v2/practice.mjs <lookup bundle>   Sorts the first test's 68 sentences with no full answer: why then, and what the wider lookup does now. Practice, not a result.
import {readFileSync as rd,writeFileSync as wr} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const D=import.meta.dirname+'/../lookup',J=f=>JSON.parse(rd(`${D}/${f}`)),{lookup}=await import(pathToFileURL(resolve(process.argv[2])))
const S=J('sentences.json'),A=J('labels_a.json'),B=J('labels_b.json'),was=Object.fromEntries(J('answers.json').map(r=>[r.id,r])),ids=JSON.parse(rd(import.meta.dirname+'/../../config/areas.json')).areas
const now=s=>{const l=lookup(s.text),p=l.flatMap(x=>x.pairs)[0],a=ids.find(i=>i.label===p?.area)?.id,t=p?.halves?.topic.id,ok=x=>x.areas.includes(a)&&[x.main,...x.also].includes(t)
  return{got:!t?(l.some(x=>x.near)?'no count, nearest places offered':'no answer'):ok(A[s.id])&&ok(B[s.id])?'right':'wrong',p,t}}
const why=['nothing to count','missed the area','missed the feeling'],got=['right','wrong','no count, nearest places offered','no answer'],rows=S.map(s=>({s,w:was[s.id],n:now(s)})),miss=rows.filter(r=>r.w.main==='none')
let o=`# The first test's 68 sentences with no full answer\nThese 100 sentences were used to widen the word lists, so this is **practice, not a score**. Made by \`practice.mjs\`.\n\n| Why there was no answer, Dec 23 | Sentences | ${got.map(g=>'Now: '+g).join(' | ')} |\n|---|---|${got.map(()=>'---|').join('')}\n`
for(const y of why){const m=miss.filter(r=>r.w.none===y);o+=`| ${y} | ${m.length} | ${got.map(g=>m.filter(r=>r.n.got===g).length).join(' | ')} |\n`}
o+=`| **All** | ${miss.length} | ${got.map(g=>miss.filter(r=>r.n.got===g).length).join(' | ')} |\n\nAll 100 now: ${['right','wrong'].map(g=>rows.filter(r=>r.n.got===g).length+' '+g).join(', ')}, ${rows.filter(r=>r.n.got.startsWith('no')).length} with no full answer.\n`
for(const y of why){o+=`\n## ${y[0].toUpperCase()+y.slice(1)}\n`;for(const r of miss.filter(r=>r.w.none===y))o+=`- **${r.n.got}**${r.n.t?` (“${r.n.p.areaWord}”, ${r.n.p.halves.topic.label})`:''}: ${r.s.text}\n`}
wr(import.meta.dirname+'/PRACTICE-SORT.md',o);console.log(o.slice(0,900))
