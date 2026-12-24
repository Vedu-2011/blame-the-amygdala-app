// node open-data/real-text/v2/check80.mjs <old reader.mjs> <new reader.mjs> <all80.json, not shared: it holds the sealed sentences>
// The 80 older sentences, old reader against new. All 80 were seen or scored before, so this is NOT a new blind score.
import {readFileSync as rd,writeFileSync as wr} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const [o,n,f]=process.argv.slice(2).map(x=>resolve(x)),R={old:await import(pathToFileURL(o)),new:await import(pathToFileURL(n))},S=JSON.parse(rd(f)),E=import.meta.dirname+'/../../eval/',open=new Set(JSON.parse(rd(E+'open_score.json')).rows.map(r=>r.id))
const out={note:'A check that nothing got worse. Not a new blind score.'}
for(const [set,ok] of [['open_40',r=>open.has(r.id)],['formerly_sealed_40',r=>!open.has(r.id)]]) for(const v of ['old','new']){const rows=S.filter(ok).map(r=>[r.label,R[v].read(r.text).label])
  ;(out[set]??={})[v]={of:rows.length,right:rows.filter(([a,b])=>a===b).length,caught:rows.filter(([a,b])=>a==='too_strong'&&b===a).length,too_strong:rows.filter(([a])=>a==='too_strong').length,wrong_flags:rows.filter(([a,b])=>a!=='too_strong'&&b==='too_strong').length}}
out.answers_changed=S.filter(r=>R.old.read(r.text).label!==R.new.read(r.text).label).map(r=>({id:r.id,label:r.label,old:R.old.read(r.text).label,new:R.new.read(r.text).label}))
wr(import.meta.dirname+'/check80.json',JSON.stringify(out,null,1)+'\n');console.log(JSON.stringify(out,null,1))
