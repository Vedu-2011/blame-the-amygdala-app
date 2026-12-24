// node real-text/lookup-v3/second-topic.mjs [folder]   Of the right answers, how many matched a topic neither or only one session called the main one.
import {readFileSync as rd,writeFileSync as wr} from 'node:fs'
import {resolve} from 'node:path'
const D=resolve(process.argv[2]??import.meta.dirname),J=f=>JSON.parse(rd(`${D}/${f}`)),A=J('labels_a.json'),B=J('labels_b.json'),R=J('answers.json').filter(r=>r.main==='right')
const out={right:R.length,right_on_a_second_topic:R.filter(r=>r.first.topic!==A[r.id].main||r.first.topic!==B[r.id].main).length,not_main_for_either:R.filter(r=>r.first.topic!==A[r.id].main&&r.first.topic!==B[r.id].main).length}
if(!process.argv[2]) wr(`${D}/second-topic.json`,JSON.stringify(out,null,1)+'\n');console.log(out)
