'use strict';
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const app=$('#app'),main=$('#view'),veil=$('#veil'),sheet=$('#sheet')
Object.assign(paths,{zoom:'M17 17L22 22M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11M7 11H15M11 7V15',minus:'M17 17L22 22M19 11A8 8 0 1 1 3 11A8 8 0 1 1 19 11M7 11H15',play:'M6 4L20 12L6 20Z',pause:'M8 5V19M16 5V19',repeat:'M3 11A9 9 0 1 1 5 18M3 4V11H10',rain:'M5 15A4 4 0 0 1 5 7A7 7 0 0 1 18 8A4 4 0 0 1 19 15M9 14L7 19M13 16L11 21M17 14L15 19',cloud:'M6 18A5 5 0 0 1 5 8A7 7 0 0 1 18 9A4.5 4.5 0 0 1 18 18Z',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM12 8.5A3.5 3.5 0 1 0 12.01 8.5',sunset:'M2 17H22M6 21H18M6 17A6 6 0 0 1 18 17M12 3V7M3 7L6 10M21 7L18 10',grid:'M4 4H10V10H4ZM14 4H20V10H14ZM4 14H10V20H4ZM14 14H20V20H14Z'})
const icon=(k,s=21,cl='')=>`<svg class="${cl}" aria-hidden="true" height="${s}" width="${s}" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const circle=(a,i,label,cl='')=>btn(a,icon(i),'round '+cl,'aria-label="'+label+'"')
const more=icon('more',15,'lens')
const bar=p=>`<span class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></span>`
const caps=s=>`<div class="eyebrow gold">${s}</div>`
const seg=(ops,on,a,css='')=>`<div class="seg ${css}">${ops.map((n,i)=>btn(a+':'+i,n,i===on?'on':'','aria-pressed="'+(i===on)+'"')).join('')}</div>`
const chips=(ops,on,a)=>`<div class="chips">${ops.map((n,i)=>btn(a+':'+i,n,i===on?'on':'','aria-pressed="'+(i===on)+'"')).join('')}</div>`
const dot=i=>`<span class="dot player${i}"></span>`
const num=n=>(+n).toFixed(1).replace('.',','),signed=n=>(n<-.001?'−':n>.001?'+':'')+num(Math.abs(n)),kg=n=>num(n)+' кг'
const boxes=[[31,31,450,452],[527,30,459,456],[29,514,454,453],[521,513,462,455],[28,999,453,459],[520,998,465,462]]
function patch(j,sz=54){const [x,y,w,h]=boxes[j];return `<span class="badge" style="--sz:${sz}px;--bg:${102400/w}% ${153600/h}%;--pos:${x*100/(1024-w)}% ${y*100/(1536-h)}%"></span>`}
const seasons=['winter','spring','summer','fall']
const back=t=>`<div class="phead">${btn('back',icon('left',19)+'Назад','back')}<h2>${t}</h2><i></i></div>`
const page=t=>`<div class="page stack">${t}</div>`
const empty=t=>`<div class="card soft">${t}</div>`
const nowData=()=>{let s=seasonMode?seasons[seasonMode-1]:live.season,e=weatherMode?[[0,0,0,0,0,0],[.09,0,1,0,0,0],[1,0,0,0,0,0],[0,.85,0,0,0,.79],[0,.83,0,.8,0,0],[.08,.94,0,.92,1,0,1.9],[.16,.06,.86,0,0,0,.49,.16,0,1],[.08,.68,0,0,0,0,.24,.98],[0,.12,.08,0,0,0,2.1]][weatherMode-1]:live.env;return{s,e}}
function refreshSky(){
 const {s,e}=nowData()
 symbol=e[5]?'snow':e[3]?'rain':e[1]>.58?'cloud':e[0]>.5?'moon':e[2]>.5?'sunset':'sun'
 skyline=weatherMode||seasonMode?'· Демо':live.c?Math.round(live.c.temperature_2m)+'°':Kemerovo.clock(Date.now())
 // A minute tick or a weather reply should not recolour an open album.
 if(Mountain.ready&&(scene==='book'||scene==='stamp'))deferredSky=true
 else{deferredSky=false;Mountain.set(s,e)}
 if($('#weather'))$('#weather').innerHTML=weatherText()
 if($('#meteo'))$('#meteo').innerHTML=weatherInfo()
}
const weatherText=()=>icon(symbol,17)+'Кемерово <span>'+skyline+'</span>'
function weatherInfo(){
 let message=live.c?live.description+' · '+Math.round(live.c.temperature_2m)+'° · '+num(live.c.wind_speed_10m)+' м/с · '+Kemerovo.clock(live.c.time*1000)+(live.failed?' (из кэша)':''):live.pending?'Получаю погоду…':'Нет свежих данных. Свет и сезон по времени Кемерова.'
 return `<h2>Кемерово · ${Kemerovo.clock(Date.now())}</h2><p class="soft">${message}</p><small>${live.stage} · ${live.next} · <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a></small>`
}
function weatherSheet(expanded=false){
 openSheet(`<div class="stack"><div id="meteo" class="col">${weatherInfo()}</div>
 <details class="decor" ${expanded||seasonMode||weatherMode?'open':''}><summary>Вид горы</summary><div class="stack"><h3>Время года</h3>${chips(['Авто','Зима','Весна','Лето','Осень'],seasonMode,'season')}
 <h3>Свет и погода</h3>${chips(['Авто','День','Закат','Ночь','Снег','Дождь','Гроза','Рассвет','Туман','Ветер'],weatherMode,'weather')}
 <p class="small">Ручной выбор действует только для просмотра горы. В режиме «Авто» у обоих одно время и погода Кемерова.</p>
 <div class="two">${btn('auto','Всё на авто','action')+btn('close','Готово','action primary')}</div></div></details></div>`,'Погода')
}
function showNotice(text){let n=$('#notice');n.textContent=text;n.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.classList.remove('visible'),2550)}
let oldFocus
function openSheet(html,name){
 if(veil.hidden){oldFocus=document.activeElement;veil.hidden=false;main.inert=true}
 sheet.setAttribute('aria-label',name)
 sheet.innerHTML=`<div class="sheetclose">${circle('close','close','Закрыть','mini')}</div>`+html
 sheet.scrollTop=0;sheet.querySelector('button').focus({preventScroll:true})
}
function closeSheet(){
 disposeCard()
 if(!veil.hidden){main.inert=false;veil.hidden=true;oldFocus?.focus?.({preventScroll:true})}
}

let wanted=-1, replayState=null, hinted=false
let scene='home',arg=0,stack=[],data,bookFilter=0,role=-1,noticeTimer,journeyQueue,selected=-1
let deferredSky=false,weatherMode=0,seasonMode=0,live=Kemerovo.conditions(Date.now()),symbol='snow',skyline=''
let leave,onLegacy,watcher,initialised=false,loadTimer,themeWatcher
if(parent===window)$('#intro').textContent='Открой гору из приложения в Telegram.'
function syncDiary(){
 const root=parent.document.documentElement
 const sync=()=>{
   const light=root.classList.contains('light')
   document.documentElement.classList.toggle('light',light)
   $('meta[name="theme-color"]').content=light?'#F4F1EA':'#17212B'
 }
 sync()
 themeWatcher=new MutationObserver(sync)
 themeWatcher.observe(root,{attributes:true,attributeFilter:['class']})
 // The diary has already requested this stylesheet. Reuse its cache and
 // let the map open even if the web fonts are unavailable.
 const fonts=parent.document.querySelector('link[rel="stylesheet"][href^="https://fonts.googleapis.com/"]')
 if(fonts?.sheet){
   const link=document.createElement('link')
   link.rel='stylesheet';link.href=fonts.href;link.referrerPolicy='no-referrer'
   document.head.appendChild(link)
 }
}
window.addEventListener('pagehide',()=>{themeWatcher?.disconnect();watcher?.stop()},{once:true})
function render(){
 closeSheet();Field.clear();clearTimeout(noticeTimer);$('#notice').classList.remove('visible')
 app.classList.toggle('full',scene==='roam'||!!replayState)
 main.innerHTML=scene==='home'?Field.home(data,true):scene==='roam'?Field.explore(data):scene==='book'?Field.book(data,bookFilter):Field.stamp(data,arg,role,wanted,stack.at(-1)?.[0]==='book')
 main.scrollTop=0
 if(scene==='roam'){Mountain.explore(data.pair);Field.gestures()
   if(!hinted){
     try{hinted=localStorage.getItem('altai.tour.1')==='1';localStorage.setItem('altai.tour.1','1')}catch{}
     if(!hinted)showNotice('Двигай карту пальцем, масштаб — двумя. Флаг покажет вершину.')
     hinted=true
   }
 }
 else Mountain.switchTo(scene==='home'?'still':'hidden',data.pair)
 if(scene==='book'||scene==='stamp')Field.photos(data)
 if(deferredSky&&(scene==='home'||scene==='roam'))refreshSky()
 if(scene==='home')resume()
}
function go(name,index=0,who=-1){
 if(scene!==name)stack.push([scene,arg,main.scrollTop,role,bookFilter,wanted])
 scene=name;arg=index;role=-1;wanted=who;render()
}
function backScreen(){
 if(!veil.hidden)return closeSheet()
 if(replayState)return Mountain.finish()
 if(scene==='home')return exitTrail()
 if(!stack.length){scene='home';return render()}
 const [name,index,y,r,f,w]=stack.pop();wanted=w
 scene=name;arg=index;role=r;bookFilter=f;render();main.scrollTop=y
}
function exitTrail(legacy=false){
 clearTimeout(loadTimer);themeWatcher?.disconnect();watcher?.stop();Field.clear();Mountain.switchTo('hidden')
 if(legacy)onLegacy();else leave()
}
function resume(){
 if(replayState||!Mountain.ready||scene!=='home'||!journeyQueue?.events.length||!$('#arrivalNote')?.hidden)return
 const e=journeyQueue.events[0]
 Field.replay(data,e.s.index,e.s.both?-1:e.who,()=>{
   journeyQueue.consume(e);journeyQueue.events.shift();resume()
 })
}
function comparison(){
 if(!Mountain.ready)return showNotice('Карта загружается…')
 const from=data.before,to=data.pair
 if(from.every((v,i)=>v===to[i]))return showNotice('Позиции с прошлого замера не изменились')
 const note=$('#arrivalNote')
 if(!note.hidden)return Mountain.finish()
 const change=Trail.change(from,to)
 const moved=[0,1].filter(id=>from[id]!==to[id])
 const label=ids=>ids.map(i=>'<span class="delta player'+i+'"><b>'+Expedition.names[i]+'</b>'+from[i]+'% → '+to[i]+'%</span>').join('')
 note.hidden=false;note.classList.add('comparisonNote')
 const show=ids=>{
   note.innerHTML=btn('finishScene',label(ids)+icon('close',16),'pill glass','aria-label="Закрыть сравнение"')
 }
 show(moved)
 Mountain.travel(change,()=>{
   note.hidden=true;note.classList.remove('comparisonNote');resume()
 },show)
}
paths.photo='M3 4H21V20H3ZM3 17L9 11L13 15L16 12L21 17M16 8A1 1 0 1 1 14 8A1 1 0 1 1 16 8'
let shareURL=''
function disposeCard(){
 if(!shareURL)return
 const url=shareURL;shareURL=''
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function makeCard(index,person){
 const src=$('.frameView canvas'),stop=data.stops[index]
 if(!src||!stop?.when||+src.dataset.role!==person||+src.dataset.photo!==index)return
 if(!src.dataset.ready)return showNotice('Снимок ещё загружается…')
 const date=person<0?stop.when:stop.first[person]?.ms
 if(!date)return
 const names=person<0?Expedition.names.join(' и '):Expedition.names[person]
 const card=document.createElement('canvas'),g=card.getContext('2d')
 card.width=840;card.height=1050
 g.fillStyle='#0b1c2c';g.fillRect(0,0,840,1050)
 g.drawImage(src,0,0,840,814)
 const tint=g.createLinearGradient(0,635,0,814)
 tint.addColorStop(0,'rgba(11,28,44,0)');tint.addColorStop(1,'#0b1c2c')
 g.fillStyle=tint;g.fillRect(0,635,840,179)
 const ink=(str,y,size,color)=>{
   g.fillStyle=color
   do{g.font='700 '+size--+'px Manrope, Inter, sans-serif'}while(g.measureText(str).width>748&&size>24)
   g.fillText(str,46,y,748)
 }
 ink('К ВЕРШИНЕ    /    ТОЧКА '+String(index+1).padStart(2,'0')+' ИЗ '+data.stops.length,813,24,'#c8fa71')
 ink(stop.name,898,61,'#fff')
 ink(names+'   ·   '+Expedition.date(date),976,34,'#c0d5e7')
 // Use the actual album portrait, never the surrounding page with personal measurements.
 card.toBlob(blob=>{
   if(!src.isConnected||!veil.hidden)return
   if(!blob)return showNotice('Не удалось создать открытку')
   const file=new File([blob],'vershina-'+(index+1)+'.png',{type:'image/png'})
   const share={files:[file]}
   let canShare=false
   try{canShare=Boolean(navigator.share&&navigator.canShare?.(share))}catch{}
   disposeCard()
   shareURL=URL.createObjectURL(blob)
   openSheet(`<div class="stack exportCard"><h2>Открытка</h2>
   <img alt="Открытка с горного маршрута" src="${shareURL}">
   <small>На телефоне можно зажать картинку и сохранить её.</small>
   <div class="exportButtons"><a class="action primary" href="${shareURL}" download="${file.name}">Сохранить PNG</a>
   ${canShare?'<button type="button" class="action" id="sharePicture">Поделиться</button>':''}</div></div>`,'Открытка')
   if(canShare)$('#sharePicture').onclick=async()=>{
     try{await navigator.share(share)}
     catch(e){if(e.name!=='AbortError')showNotice('Сохрани открытку и отправь её из галереи')}
   }
 },'image/png')
}

function act(cmd,e){
 const [a,v,z]=cmd.split(':'),j=+v||0
 if(a==='back')backScreen()
 if(a==='exit')return replayState?Mountain.finish():exitTrail()
 if(a==='compare')comparison()
 if(a==='finishScene')Mountain.finish()
 if(a==='climate')weatherSheet()
 if(a==='close')closeSheet()
 if(['weather','season','auto'].includes(a)){
   if(a==='weather')weatherMode=j
   if(a==='season')seasonMode=j
   if(a==='auto')weatherMode=seasonMode=0
   refreshSky();weatherSheet(true)
 }
 if(a==='card')return makeCard(j,+z)
 if(a==='stamp')go('stamp',j,z===undefined?-1:Number(z))
 if(a==='booktab'&&bookFilter!==j){bookFilter=j;render()}
 if(a==='pathbook'){
   bookFilter=0
   go('book')
   const item=main.querySelector('[data-act="stamp:'+data.next?.index+'"]')
   if(item&&item.getBoundingClientRect().bottom>main.clientHeight)main.scrollTop+=item.getBoundingClientRect().top-$('.bookHeader').getBoundingClientRect().bottom-14
 }
 if(a==='older'&&data.stops[arg+j]){arg+=j;role=-1;wanted=-1;render()}
 if(a==='personShot'&&role!==j){role=j;const y=main.scrollTop;render();main.scrollTop=y}
 if(a==='reunion'){
   if(!Mountain.ready)return showNotice('Карта загружается…')
   replayState={y:main.scrollTop};scene='home';main.classList.add('replaying');render()
   Field.replay(data,j,+z,()=>{
     const y=replayState.y
     replayState=null;main.classList.remove('replaying')
     scene='stamp';render();main.scrollTop=y
   })
 }
 if(a==='atlas'||a==='free'){
   if(!Mountain.ready)return showNotice('Карта загружается…')
   const rect=$('.hill').getBoundingClientRect()
   const who=a==='atlas'?Mountain.hit((e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height):-1
   go('roam');if(who>=0)Mountain.navigate(who)
 }
 if(a==='track'){
   if(!Mountain.ready)return showNotice('Карта загружается…')
   if(scene!=='roam')go('roam')
   Mountain.navigate(j)
   $$('.followChips button').forEach(b=>b.classList.toggle('selected',b.dataset.act===cmd))
 }
 if(a==='grow'||a==='shrink')Mountain.pan(.5,.5,.5,.5,a==='grow'?1.5:1/1.5)
 if(a==='summit'||a==='base')Mountain.reach(a==='summit'?100:0)
}
app.addEventListener('click',e=>{
 if(e.target===veil)return closeSheet()
 const b=e.target.closest('[data-act]');if(b)act(b.dataset.act,e)
})
window.addEventListener('trailready',()=>{performance.mark?.('trail-first-frame');clearTimeout(loadTimer);app.classList.remove('waiting');if(scene==='book'||scene==='stamp')Field.photos(data);resume()})
window.addEventListener('trailerror',()=>{if(!Mountain.ready&&data)exitTrail(true)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')backScreen()})
// The parent invokes this in the same origin. No Telegram token or fetching of weight history here.
window.initExpedition=(source,close,classic)=>{
 if(window.parent===window||initialised||typeof close!=='function'||typeof classic!=='function')return false
 data=Expedition.read(Expedition.extract(source))
 if(!data)return false
 initialised=true;leave=close;onLegacy=classic
 syncDiary()
 let store
 try{store=localStorage}catch{}
 journeyQueue=Expedition.journal(data,store)
 Mountain.remember(data.high)
 render()
 app.classList.add('waiting')
 loadTimer=setTimeout(()=>{if(!Mountain.ready)exitTrail(true)},20000)
 watcher=Kemerovo.watch(value=>{live=value;refreshSky()})
 window.backFromTrail=backScreen
 return true
}
