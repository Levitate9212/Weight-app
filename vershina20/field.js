// The same trail and the same album run inside the preview and the Telegram view.
const Field=(()=>{
 const {date,fmt,left,names}=Expedition
 const lead=d=>d.n?d.label.split(' · ')[0].split(' на ')[0]:d.label
 function home(d,real=false){
  const high=Math.max(...d.pair),low=Math.min(...d.pair)
  return `<div class="home climb20"><div class="hill">
  ${btn('atlas','','hit','aria-label="Рассмотреть склон"')}
  <div class="line topline">${real?circle('exit','left','Вернуться к дневнику','glass'):''}${btn('climate',weatherText(),'weather glass pill','id="weather"')+btn(real?'itinerary':'go:route',icon('map',17,'gold')+'Маршрут','pill glass mapPill')}</div>
  ${circle(real?'compare':'free',real?'repeat':'expand',real?'Изменение позиций':'Свободный обзор горы','simOpen glass')}
  ${btn('pathbook',icon('book',17,'gold')+'Альбом','pill glass walkLink')+btn(real?'free':'browse',real?icon('expand',15)+'Карта':icon('trail',16)+'Сцены','pill glass dailyLink')}
  <div id="arrivalNote" hidden aria-live="polite"></div><div class="lensLabel" hidden></div></div>
  <div class="homefoot">
  ${btn('compare',`<span class="raceIcon">${icon('mount',23)}</span><span class="upNextName"><b>${lead(d)}</b><small>${d.n?'Разрыв '+d.n+' п. п. · ':''}Вместе ${d.together} из 36</small></span><span class="duetRail" aria-hidden="true"><i style="left:${low}%;width:${high-low}%"></i>${d.pair.map((p,id)=>'<em class="player'+id+'" style="left:'+p+'%"></em>').join('')}</span>${more}`,'upNext compassRow','aria-label="Показать изменение позиций"')}
  <div class="people">${d.owners.map(a=>{
    const i=a.id,n=a.next,v=a.last.g-a.prev.g
    const days=Math.floor((a.last.ms+25200000)/86400000)-Math.floor((a.prev.ms+25200000)/86400000)
    return `<div class="stat player${i}">
    <svg class="silk" viewBox="0 0 200 140" aria-hidden="true"><path d="M-15 148C60 66 122 131 212 15"/><path d="M-12 157C68 69 118 140 212 23"/><path d="M-10 166C72 73 123 143 210 33"/></svg>
    ${btn(real?'track:'+i:'person:'+i,`<span class="line identity"><b class="row"><span>${a.name}</span>${more}</b><b class="color">${a.last.p}%</b></span>
    <span class="line reading"><span class="weight"><span class="num${fmt(a.last.g).length>5?' wideNum':''}">${fmt(a.last.g)}</span> <small>кг</small></span><span class="change"><b>${v===0?'—':(v<0?'−':'+')+fmt(Math.abs(v))}</b><small>${days===1?'за сутки':days>1?'за '+days+' дн.':a.prev===a.last?'старт':'за замер'}</small></span></span>`,'readingButton')}
    <span class="scale">${bar(a.last.p)}${n?'<i style="left:'+n.p+'%"></i>':''}</span>
    ${btn(n?'stamp:'+n.index:'pathbook',n?`<span>${n.name}</span><b>Ещё ${left(a.need(n.p))} ${icon('more',13)}</b>`:'<b class="good">Вершина взята</b>','nextWalk')}
    </div>`
  }).join('')}</div>
  </div></div>`
 }
 function explore(d){
   return `<div class="fieldMap"><div class="canvasTouch" aria-label="Двигай карту пальцем, масштаб меняется двумя пальцами"></div>
    <div class="line topline">${circle('back','left','Назад','glass')+btn('pathbook',icon('book',17,'gold')+'Альбом','glass pill')+btn('climate',weatherText(),'weather glass pill','id="weather"')}</div>
    <div class="lensTools">${circle('grow','zoom','Ближе','glass')+circle('shrink','minus','Дальше','glass')+circle('summit','flag','Вершина','glass')+circle('base','mount','Начало','glass')}</div>
    <div class="followChips">${d.owners.map(a=>btn('track:'+a.id,dot(a.id)+a.name+' '+a.last.p+'%','player'+a.id)).join('')}${btn('track:-1','Оба')}</div>
   </div>`
 }
 function gestures(){
   const target=$('.canvasTouch'),fingers=new Map()
   let last=null,tap=0,origin=null
   function measure(){
     const vals=[...fingers.values()],a=vals[0],b=vals[1]||a
     return a?{x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:null
   }
   function p(e){
    const r=target.getBoundingClientRect()
    return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
   }
   target.onpointerdown=e=>{
    target.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,p(e));last=measure()
    origin=fingers.size===1?p(e):null
   }
   target.onpointermove=e=>{
     if(!fingers.has(e.pointerId))return
     fingers.set(e.pointerId,p(e))
     const pos=measure()
     const pinch=()=>{const [a,b]=[...fingers.values()];return Math.max(.02,Math.hypot(a.x-b.x,(a.y-b.y)*target.offsetHeight/target.offsetWidth))}
     if(fingers.size===2)pos.gap=pinch()
     Mountain.pan(last.x,last.y,pos.x,pos.y,pos.gap&&last.gap?pos.gap/last.gap:1)
     last=pos
     if(origin&&Math.hypot(pos.x-origin.x,pos.y-origin.y)>.016)origin=null
   }
   target.onpointerup=target.onpointercancel=target.onlostpointercapture=e=>{
     if(!fingers.delete(e.pointerId))return
     if(e.type==='pointerup'&&origin&&!fingers.size){
       if(Date.now()-tap<330){Mountain.pan(origin.x,origin.y,.5,.5,1.7);tap=0}
       else tap=Date.now()
     }
     last=measure();origin=null
   }
   target.addEventListener('wheel',e=>{e.preventDefault();const {x,y}=p(e);Mountain.pan(x,y,x,y,Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.002))},{passive:false})
 }
 const glyph={pack:'grid',sign:'flag',time:'clock',cross:'trail',drink:'drop',view:'eye',map:'map',deer:'eye',photo:'zoom',cave:'moon',squirrel:'eye',rest:'sun',mark:'flag'}
 function mark(s){
   if(s.j>=0)return patch(s.j,43)
   return `<span class="seal tone${s.index%4}">${icon(paths[glyph[s.o.kind]]?glyph[s.o.kind]:'mount',20)}</span>`
 }
 function owner(s){return s.both?'Вместе':s.when?names[s.first[0]?0:1]:'Впереди'}
 function book(d,filter=0){
  const done=d.stops.filter(s=>s.when).sort((a,b)=>b.when-a.when||b.p-a.p)
  const items=filter===1?done.filter(s=>s.both):filter===2?d.stops.filter(s=>!s.both):[...done,...d.stops.filter(s=>!s.when)]
  return page(`${back('Альбом подъёма')}<div class="albumHeading"><div>${caps('Общий маршрут')}<h1>Вместе на горе</h1></div><b>${d.together}<small> / 36</small></b></div>
   ${seg(['Все','Вместе','Впереди'],filter,'booktab')}
   <div class="bookGrid">${items.map(s=>btn('stamp:'+s.index,
    `<span class="proof ${s.when?'':'unseen'}">${s.when?'<canvas width="504" height="375" data-photo="'+s.index+'"></canvas>':icon('lock',22)}<b>${s.p}%</b>${mark(s)}</span>
    <span class="proofName"><b>${s.name}</b><small>${s.when?owner(s)+' · '+date(s.when).replace(/\s\d{4}.*/,''):'Ещё не открыто'}</small></span>`,'proofCard')).join('')}</div>
   ${!items.length?'<p class="soft">'+(filter===2?'Все встречи в альбоме.':'Первый общий снимок появится, когда вы оба дойдёте до одной остановки.')+'</p>':''}
   <small>Даты взяты из замеров. На иллюстрациях показан выбранный сезон.</small>`)
 }

 function stamp(d,i,role=-1){
  const s=d.stops[i]
  if(!s)return book(d)
  if(role<0&&!s.both)role=s.first[0]?0:1
  const met=role<0?s.when:s.first[role]?.ms
  const note=(s.o&&Trail.situation(s.o,nowData().e))||['Огонь у лесной избы.','Слышен гул водопада.','Подвесной мост позади.','Тёплый чай в приюте.','Дальше тропа идёт по гребню.','Весь путь за спиной.'][s.j]
  return page(`${back('Точка '+(i+1)+' из 36')}
    <div class="frameView">${s.when?'<canvas width="840" height="814" data-photo="'+i+'" data-role="'+role+'"></canvas>':'<div class="unseen" style="background-position:center '+(Altai.spot(s.p).y/2172)*100+'%">'+icon('lock',32)+'</div>'}
    ${mark(s)}<div class="line"><b>${s.p}%</b><span>${s.when?(role<0?'Вместе':names[role])+' · '+date(met):'Впереди'}</span></div></div>
    <div class="line">${circle('older:-1','left','Ниже','glass')}<h2>${s.name}</h2>${circle('older:1','more','Выше','glass')}</div>
    <p class="soft">${note}</p>
    ${s.when?'<div class="seg">'+[0,1,-1].map(r=>btn('personShot:'+r,r<0?'Вместе':dot(r)+names[r],r===role?'on':'', (r<0?s.both:s.first[r])?'':'disabled')).join('')+'</div>':''}
    <div class="card rows">${d.owners.map(a=>{
      const e=s.first[a.id]
      return '<div class="row player'+a.id+'">'+dot(a.id)+'<div class="col grow"><b>'+a.name+'</b><small>'+(e?date(e.ms):'До этой точки')+'</small></div><b class="color">'+(e?fmt(e.g)+' кг':left(a.need(s.p)))+'</b></div>'
    }).join('')}</div>
    ${s.when?btn('reunion:'+i+':'+role,icon('play',17)+(role<0?'Вспомнить встречу':'Посмотреть привал'),'action primary'):''}
    ${btn('pathbook',icon('book',20)+'Все снимки','action')}`)
 }
 // Reattach the actual painted canvas before the browser can show a frame.
 // Retain at most 36 small pictures and three full-size portraits.
 const thumbs=new Map(),portraits=new Map()
 let observer,queue=[],task=0,edition
 function clear(){observer?.disconnect();queue=[];cancelAnimationFrame(task);task=0}
 function photos(d){
   clear()
   if(!Mountain.ready)return
   if(edition!==Mountain.albumKey){
     thumbs.clear();portraits.clear();edition=Mountain.albumKey
   }
   function paint({c,p,role,key,cache}){
     if(c.isConnected)Mountain.postcard(c,p,role,()=>{
       if(!c.isConnected||edition!==Mountain.albumKey)return
       if(cache===thumbs){
         // A solo stop can become shared when the second hiker arrives.
         for(const id of [-1,0,1])cache.delete(p+'/'+id)
       }else if(cache.size>=3)cache.delete(cache.keys().next().value)
       cache.set(key,c)
     })
   }
   function next(){
     task=0
     if(queue.length)paint(queue.shift())
     if(queue.length)task=requestAnimationFrame(next)
   }
   const needed=new Map()
   for(const c of $$('[data-photo]')){
     const s=d.stops[+c.dataset.photo],p=s.p
     const role=c.dataset.role==null?(s.both?-1:s.first[0]?0:1):+c.dataset.role
     const key=p+'/'+role,cache=c.dataset.role==null?thumbs:portraits
     const saved=cache.get(key)
     if(saved){
       if(c!==saved)c.replaceWith(saved)
       if(cache===portraits){cache.delete(key);cache.set(key,saved)}
     }else if(cache===portraits){
       // A single photo is already in view. Use its preview while the
       // large pose loads, and draw immediately if the pose is ready.
       const preview=thumbs.get(key)
       if(preview)c.getContext('2d').drawImage(preview,0,0,c.width,c.height)
       paint({c,p,role,key,cache})
     }else needed.set(c,{c,p,role,key,cache})
   }
   if(!needed.size)return
   function push(c){
     const job=needed.get(c)
     if(!job)return
     needed.delete(c);queue.push(job)
     if(!task)task=requestAnimationFrame(next)
   }
   if(!('IntersectionObserver' in window)){for(const c of needed.keys())push(c);return}
   const active=new IntersectionObserver(entries=>{
     if(observer!==active)return
     for(const e of entries)if(e.isIntersecting){
       active.unobserve(e.target);push(e.target)
     }
   },{root:main,rootMargin:'160px'})
   observer=active
   for(const c of needed.keys())observer.observe(c)
 }
 function replay(d,i,role,done){
   const s=d.stops[i]
   if(!s||!(role<0?s.both:s.first[role]))return
   const note=$('#arrivalNote')
   if(!note)return
   note.hidden=false
   note.innerHTML=btn('finishScene',mark(s)+'<span>'+(role<0?'Вместе':names[role])+' · '+s.name+'</span>'+icon('close',16),'glass pill')
   const finish=()=>{note.hidden=true;done?.()}
   if(s.j>=0)Mountain.celebrate({j:s.j,both:role<0,id:Math.max(role,0)},finish)
   else Mountain.sideTrip(s.o,Math.max(role,0),role<0,finish)
 }
 return {home,book,stamp,photos,clear,explore,gestures,replay,mark}
})()
