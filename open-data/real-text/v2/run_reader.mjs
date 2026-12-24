// node open-data/real-text/v2/run_reader.mjs <old reader.mjs> <new reader.mjs>
// Rebuild them: check out 4d91640 of this repo for the old one, use this copy for the new one, npm ci, node scripts/build-reader.mjs. The hashes are checked.
// Prints totals only, so whoever runs it can't see which reader flagged what.
import {readFileSync as rd,writeFileSync as wr} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const D=import.meta.dirname,want=['f33033e7fd5225ee910b8bdca135bb59a8232a87557ed4a3fed894898f1cee0f','365805368c4da82f0cf4d99615670cf34f9a55dda3c6fba2490cb3aee9e63f3c'],files=process.argv.slice(2,4).map(f=>resolve(f))
files.forEach((f,i)=>{if(createHash('sha256').update(rd(f)).digest('hex')!==want[i]) throw Error('Not the reader named in PLAN.md: '+f)})
const [O,N]=await Promise.all(files.map(f=>import(pathToFileURL(f)))),S=JSON.parse(rd(D+'/sentences.json'))
const rows=S.map(s=>({id:s.id,old:O.read(s.text),new:N.read(s.text)}))
wr(D+'/answers.json','{"old_sha256":"'+want[0]+'","new_sha256":"'+want[1]+'","rows":[\n'+rows.map(r=>JSON.stringify(r)).join(',\n')+'\n]}\n')
console.log(rows.length,'read by both. Flagged by at least one:',rows.filter(r=>r.old.label==='too_strong'||r.new.label==='too_strong').length)
