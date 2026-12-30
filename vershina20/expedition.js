/* Two hikers. All comparisons use integer grams, independently dated records
   and the direction of each goal. A rounded label can never unlock a stop. */
const Expedition=(()=>{
 const title=['Лесная изба','Водопад','Подвесной мост','Горный приют','Перевал','Вершина']
 const names=['Оранжевый','Бирюзовый']
 const clamp=n=>Math.min(100,Math.max(0,n)),number=x=>Number(String(x).trim().replace(',','.'))
 const grams=x=>Math.round(number(x)*1000)
 const fmt=n=>(n/1000).toLocaleString('ru-RU',{maximumFractionDigits:3,minimumFractionDigits:1})
 const left=n=>n<1000?n+' г':fmt(n)+' кг'
 const date=n=>new Date(n).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Novokuznetsk'}).replace(' г.','')
 const value=n=>Number.isFinite(n)&&n>0
 function read(rows){
   if(!Array.isArray(rows)||rows.length!==2)return null
   const owners=rows.map((r,id)=>{
     if(!Array.isArray(r?.entries))return null
     const entries=r.entries.filter(Boolean).map(({weight,timestamp})=>{
       const ms=Number(timestamp)||Date.parse(timestamp)
       return {g:grams(weight),ms:ms>0&&ms<1e11?ms*1000:ms}
     }).filter(o=>value(o.g)&&value(o.ms)&&o.ms<8.64e15).sort((a,b)=>a.ms-b.ms)
     if(!entries.length)return null
     const start=grams(r.start)||entries[0].g,goal=grams(r.target)
     if(!value(start)||!value(goal)||start===goal)return null
     const dir=Math.sign(goal-start),span=Math.abs(goal-start)
     let best=0
     for(const e of entries){
       e.delta=(e.g-start)*dir
       e.p=clamp(Math.floor(e.delta*100/span))
       best=Math.max(best,e.p)
     }
     const last=entries.at(-1),prev=entries.at(-2)||last
     return {id,name:names[id],entries,start,goal,dir,span,last,prev,best,
       need:p=>Math.max(0,Math.ceil(span*p/100)-last.delta)}
   })
   if(owners.includes(null))return null
   const pair=owners.map(a=>a.last.p),high=owners.map(a=>a.best)
   const newest=Math.max(...owners.map(a=>a.last.ms))
   const before=owners.map(a=>a.last.ms===newest?a.prev.p:a.last.p)
   const main=Altai.sites
   const stops=[...main,...Trail.stops.map(o=>o.p)].sort((a,b)=>a-b).map((p,index)=>{
     const j=main.indexOf(p),o=Trail.match(p)
     const first=owners.map(a=>a.entries.find(e=>e.p>=p)||null)
     const both=first.every(Boolean),when=Math.max(...first.map(e=>e?.ms||0))
     return {p,index,j,o,name:title[j]||o.title,first,both,when}
   })
   for(const a of owners)a.next=stops.find(s=>!s.first[a.id])||null
   const gap=pair[0]-pair[1],lead=gap>0?0:1,behind=1-lead
   const oldGap=before[0]-before[1],n=Math.abs(gap)
   const catching=n<Math.abs(oldGap)&&oldGap*gap>0&&pair[behind]>before[behind]
   const label=n===0?(pair[0]===100?'Вместе на вершине':'Вы идёте рядом'):catching?
     names[behind]+' догоняет · '+n+' п. п.':names[lead]+' впереди на '+n+' п. п.'
   const next=stops.find(s=>!s.both)
   return {pair,before,high,owners,stops,label,next,lead,n,
     together:stops.filter(s=>s.both).length,
     key:owners.map(a=>[a.start,a.goal,a.entries[0].ms].join('-')).join('_').split('').reduce((h,ch)=>Math.imul(h^ch.charCodeAt(0),16777619)>>>0,2166136261).toString(36)}
 }
 // Use only the minimum fields from the authenticated dashboard. Do not copy
 // authorization, Telegram IDs, activity logs or profile details to the frame.
 function extract(source){
   const users=Object.values(source||{}).filter(Boolean)
   if(users.length!==2||users.some(u=>!Array.isArray(u.entries)))return null
   const firstName=u=>String(u.name||'').match(/[a-zа-яё]{2,14}/i)?.[0]||''
   const match=re=>users.filter(u=>re.test(firstName(u)))
   const first=match(/^(?:вад|vad)/i),second=match(/^(?:алек|ал[её]|л[её]|ale|leh|lyo)/i)
   if(first.length>1||second.length>1||(!first.length&&!second.length))return null
   const a=first[0]||users.find(u=>u!==second[0])
   const b=second[0]||users.find(u=>u!==a)
   if(!a||!b||a===b)return null
   names[0]=firstName(a)||'Оранжевый'
   names[1]=firstName(b)||'Бирюзовый'
   return [a,b].map(u=>({start:u.start,target:u.target,
     entries:u.entries.filter(Boolean).map(({weight,timestamp})=>({weight,timestamp}))}))
 }
 function journal(d,store){
   const id='altai.meetings.v2.'+d.key
   let state={}
   try{state=JSON.parse(store?.getItem(id)||'{}')||{}}catch{}
   const seen=new Set(Array.isArray(state.seen)?state.seen:[])
   const events=[]
   const save=()=>{try{store?.setItem(id,JSON.stringify({seen:[...seen]}))}catch{}}
   for(const s of d.stops){
     if(!s.when)continue
     const code=s.p+'-'+(s.both?'both':s.first[0]?'a':'b')
     if(seen.has(code))continue
     // A first visit imports history silently. Later visits replay only new
     // crossings, even when the first brother has since moved away.
     if(!state.seen){seen.add(code);if(s.both){seen.add(s.p+'-a');seen.add(s.p+'-b')}continue}
     const who=s.first[1]?.ms===s.when?1:0
     events.push({s,code,who})
   }
   save()
   events.sort((a,b)=>a.s.when-b.s.when||a.s.p-b.s.p)
   return {events,consume(e){seen.add(e.code);if(e.s.both){seen.add(e.s.p+'-a');seen.add(e.s.p+'-b')}save()}}
 }
 return {read,extract,journal,fmt,date,left,title,names}
})()
if(typeof module!=='undefined')module.exports=Expedition
