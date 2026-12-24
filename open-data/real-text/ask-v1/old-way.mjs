// node real-text/ask-v1/old-way.mjs <lookup bundle>   The lookup that guessed, on the same 100: its first area and feeling, no questions. Runs once.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const D=import.meta.dirname,J=f=>JSON.parse(rd(`${D}/${f}`)),file=resolve(process.argv[2]);if(existsSync(D+'/results-old.json')) throw Error('Already scored. This runs once.')
const {lookup}=await import(pathToFileURL(file)),ids=JSON.parse(rd(D+'/../../config/areas.json')).areas,[A,B]=['labels_a.json','labels_b.json'].map(J),n={right:0,wrong:0,none:0}
for(const s of J('sentences.json')){const p=lookup(s.text).flatMap(x=>x.pairs)[0],a=p&&ids.find(i=>i.label===p.area).id,t=p?.halves?.topic.id,ok=l=>l.areas.includes(a)&&[l.main,...l.also].includes(t);n[!t?'none':ok(A[s.id])&&ok(B[s.id])?'right':'wrong']++}
wr(D+'/results-old.json',JSON.stringify({lookup_sha256:createHash('sha256').update(rd(file)).digest('hex'),...n},null,1)+'\n');console.log(n)
