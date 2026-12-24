// node open-data/real-text/run_reader.mjs <frozen reader.mjs> <current reader.mjs>
// Rebuild the frozen one: check out 21f2052 of this repo, npm ci, node scripts/build-reader.mjs. The hash is checked.
import {readFileSync as rd,writeFileSync as wr} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const D=import.meta.dirname,sha=f=>createHash('sha256').update(rd(resolve(f))).digest('hex'),[a,b]=process.argv.slice(2)
if(sha(a)!=='e80b12c1f4f3efc8c5836e2d3bb969601db2ef923d9f55796979e41b6e81b3c3') throw Error('This is not the reader that was scored on the sealed sentences.')
const F=await import(pathToFileURL(resolve(a))),N=await import(pathToFileURL(resolve(b))),S=JSON.parse(rd(D+'/sentences.json'))
const rows=S.map(s=>({id:s.id,...F.read(s.text)})),diff=S.filter((s,i)=>{const n=N.read(s.text);return n.label!==rows[i].label||n.rule!==rows[i].rule}).map(s=>s.id)
wr(D+'/answers.json',JSON.stringify({reader_sha256:sha(a),current_reader_sha256:sha(b),different_in_current:diff,rows},null,1).replace(/\n {3}/g,' ').replace(/\n {2}\}/g,' }'))
console.log(rows.length,'read, current reader differs on',diff.length)
