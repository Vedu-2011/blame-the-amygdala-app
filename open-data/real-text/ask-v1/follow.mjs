// Follows what a careful reader would tap for one sentence, given two sets of labels. The rules are in PLAN.md.
// This reader knows what the labels say and picks nothing else. No person took part.
const topics=l=>[l.main,...l.also].filter(Boolean)
export function follow(ask,text,a,b){
  const read=ask.readPaste(text),Q=ask.QUICK,okA=a.areas.filter(x=>b.areas.includes(x)),okT=topics(a).filter(x=>topics(b).includes(x)),can=okA.length>0&&okT.length>0
  const said={area:read.area?.id??null,topic:read.topic?.id??null,sureArea:read.sureArea,sureTopic:read.sureTopic,can}
  // Anything settled without asking has to be right, both halves. The reader is not expected to notice and tap Change.
  const badArea=read.sureArea&&!okA.includes(said.area),badTopic=read.sureTopic&&!okT.includes(said.topic)
  if(badArea||badTopic) return {...said,end:'wrong without asking',which:badArea&&badTopic?'both':badArea?'area':'feeling',taps:null}
  if(!can) return {...said,end:'no pair both labellers accept',why:okA.length?'feeling':okT.length||!a.main&&!b.main?'area':'both',taps:null}
  // One tap for a button on show. Two for one in the list: open it, then pick (typing is not counted).
  const pick=(list,ok)=>{const i=list.findIndex(x=>ok.includes(x));return{id:list[i],taps:i<Q?1:2}}
  const A=read.sureArea?{id:said.area,taps:0}:pick(read.areas,okA),quickT=ask.feelings(read.text,A.id),T=read.sureTopic?{id:said.topic,taps:0}:pick(quickT,okT)
  const taps=A.taps+T.taps
  return {...said,quickAreas:read.areas.slice(0,Q),quickTopics:quickT.slice(0,Q),picked:[A.id,T.id],taps,end:`right, ${taps} taps`,missed:[A.taps>1&&'area',T.taps>1&&'feeling'].filter(Boolean)}
}
