// Splits the 80 labelled sentences into 40 open and 40 sealed, by a hash inside each label group. Run once: node eval/seal.mjs
// Reads sealed/all80.json and sealed/second.json (both kept out of git). Writes eval/sentences_open.json and eval/sentences_sealed.enc.
import {readFileSync as rd,writeFileSync as wr,existsSync} from 'node:fs'
import {createHash,createCipheriv,randomBytes} from 'node:crypto'
if(existsSync('eval/sentences_sealed.enc')) throw Error('already sealed')
const all=JSON.parse(rd('sealed/all80.json')),second=JSON.parse(rd('sealed/second.json')),h=s=>createHash('sha256').update(s).digest('hex')
const open=[],shut=[],take={too_strong:14,fair:13,neither:13}
for(const l in take) all.filter(r=>r.label===l).map(r=>({...r,second_label:second[r.id]})).sort((a,b)=>h('split'+a.id)<h('split'+b.id)?-1:1).forEach((r,i)=>(i<take[l]?open:shut).push(r))
const byId=(a,b)=>a.id<b.id?-1:1;open.sort(byId);shut.sort(byId)
const labels=['too_strong','fair','neither'],same=all.filter(r=>second[r.id]===r.label).length
const pe=labels.reduce((t,l)=>t+all.filter(r=>r.label===l).length/80*all.filter(r=>second[r.id]===l).length/80,0)
wr('eval/label_agreement.json',JSON.stringify({sentences:80,same,share:same/80,kappa:+((same/80-pe)/(1-pe)).toFixed(3),first_rows_second_columns:Object.fromEntries(labels.map(a=>[a,Object.fromEntries(labels.map(b=>[b,all.filter(r=>r.label===a&&second[r.id]===b).length]))])),who:'Both labellers are AI sessions (Claude Code). The first labels are the ones used. No expert and no person has checked them.'},null,1))
wr('eval/sentences_open.json',JSON.stringify(open,null,1))
const plain=JSON.stringify(shut),key=randomBytes(32),iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv),body=Buffer.concat([c.update(plain,'utf8'),c.final()])
wr('sealed/key.txt',key.toString('hex'))
wr('eval/sentences_sealed.enc',JSON.stringify({sentences:40,sha256_of_plain_text:h(plain),iv:iv.toString('hex'),tag:c.getAuthTag().toString('hex'),data:body.toString('base64')}))
console.log(open.length,shut.length,same)
