// Checks that the browser model gives the same answer as the Python one for every held-out study. node eval/check_browser_model.mjs
import {readFileSync as rd} from 'node:fs'
import {guessTopic} from '../lib/model.mjs'
const model=JSON.parse(rd('data/model.json')),T=JSON.parse(rd('eval/browser_check.json'));let diff=0,max=0
for(const t of T){const g=guessTopic(model,t.points),b=t.p.indexOf(Math.max(...t.p));if(model.labels[b]!==g.topic)diff++;t.p.forEach((v,i)=>{max=Math.max(max,Math.abs(v-g.chances[i]))})}
console.log(`${T.length} studies, ${diff} different answers, largest gap in any chance ${max.toExponential(1)}`);process.exit(diff||max>1e-5?1:0)
