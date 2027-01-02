'use strict';
const Mountain=(()=>{
const A=Altai,sky=document.getElementById('sky'),cv=document.getElementById('peak'),ctx=cv.getContext('2d',{alpha:false})
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const load=src=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=rej;a.src=src+'.webp'+(src.startsWith('altai-map-')?'?v=7':src.includes('brothers-')?'?v=19':'')})
function cloudLayer(img){
 const tile=make(480,320),c=tile.getContext('2d')
 c.drawImage(img,0,0,tile.width,tile.height)
 c.globalCompositeOperation='destination-in'
 const g=c.createLinearGradient(0,0,480,0)
 for(const [x,a] of [[0,0],[.12,.25],[.29,1],[.71,1],[.88,.25],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,480,320)
 return tile
}

let lag=0
let controlsInset=.18,tracked=0,deadline=0,rate=0
let inflight='',fringe,art,raw,season,style='',nonce=0,mode='hidden',clock=0,ratio=1.25,raf=0,was=0,slow=0
let low=navigator.deviceMemory<=3||navigator.hardwareConcurrency<=4,env,theme,frame,lastPair=[53,63],moving=null,entered=0,paused=false
// Keep individual rows alive across seasons and album pages. A corrupt or
// unavailable strip can still be recovered from its original sheet.
const tiles=new Map(),loads=new Map()
const originals=['daypack','camp','trail','personal','path']
function asset(src){
 if(!loads.has(src))loads.set(src,load(src).catch(err=>{loads.delete(src);throw err}))
 return loads.get(src)
}
async function strip(key){
 if(tiles.has(key))return
 const [id,top]=key.split('-').map(Number)
 try{tiles.set(key,{img:await asset('poses/'+key),top})}
 catch{tiles.set(key,{img:await asset('brothers-'+originals[id]),top:0})}
}
function rowsFor(pair,stage){
 return [...new Set(A.actors(pair,stage).map(a=>Brothers.keys[a.name]))]
}
function ensure(pair,stage,extra=[]){
 const keys=[...rowsFor(pair,stage),...extra].filter(k=>!tiles.has(k))
 return keys.length?Promise.all(keys.map(strip)):null
}
let pending=null
function whenReady(pair,stage,run,done,extra){
 const wait=ensure(pair,stage,extra)
 if(!wait){run();return}
 const request=pending={done,pair,stage,extra}
 wait.then(()=>{
   if(pending!==request)return
   pending=null;run()
 },()=>{
   if(pending!==request)return
   pending=null;window.showNotice?.('Не удалось загрузить сцену');done?.()
 })
}
const saturate=x=>Math.min(1,Math.max(x,0)),ease=t=>t*t*(3-2*t)
const at=A.sites,stages=[0,...at]
const indexMap=[0,1,-1,2,-1,3]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function size(){
 if(sky.hidden||!sky.clientWidth||!sky.clientHeight)return
 const panel=document.querySelector('.testing .controls, .outdoors .controls')
 if(panel)openCenter=Math.max(.24,Math.min(.44,(panel.offsetTop+54)/(2*sky.clientHeight)))
 // Reserve the toolbar plus breathing room beneath the boots on short displays.
 controlsInset=Math.min(.31,88/sky.clientHeight)
 ratio=Math.min(2.84,Math.max(.63,sky.clientHeight/sky.clientWidth))
 // Adapt effects and cadence separately from sharpness. Never resize a
 // visible map as a result of a late frame.
 const cap=navigator.deviceMemory<=3?860:1152
 const w=Math.min(cap,Math.round(sky.clientWidth*Math.min(devicePixelRatio,3))),h=Math.round(w*ratio)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 A.resize(ratio)
 ctx.setTransform(w/A.W,0,0,w/A.W,0,0)
}
let lightChange=null
function priorLight(){
 if(!lightChange)return null
 const u=(performance.now()-lightChange.start)/2300
 if(u>=1||reduce.matches||mode==='hidden'){
   lightChange.map.width=1;lightChange=null;return null
 }
 return {map:lightChange.map,alpha:1-u*u*(3-2*u)}
}
async function set(s,e){
 const name=s+'-'+e.map(x=>Math.round(x*30)).join(':')
 if(name===style&&art){nonce++;inflight="";return}
 if(inflight===name)return
 inflight=name
 const id=++nonce
 try{
 const stage={env:e,season:s,mode,record:homeHigh||lastPair}
 const [img]=await Promise.all([season===s&&raw?raw:asset('altai-map-'+s),
   ensure(lastPair,stage)])
 if(pending)await ensure(pending.pair,{...pending.stage,...stage},pending.extra)
 if(moment)await ensure(moment.pair,{...stage,only:moment.both?null:moment.id,feature:moment.mini})
 if(motion)await Promise.all(motion.rows.map(strip))
 if(id!==nonce)return
 const bg=make(A.BW,A.BH),b=bg.getContext('2d',{willReadFrequently:true})
 b.drawImage(img,0,0)
 const pixels=b.getImageData(0,0,A.BW,A.BH)
 A.grade(pixels,s,e);b.putImageData(pixels,0,0)
 const masks=A.prepareStage(b,make,s)
 fringe=make(724,290)
 const fg=fringe.getContext('2d')
 fg.drawImage(bg,0,0,724,7,0,0,724,290)
 let fade=fg.createLinearGradient(0,0,0,290);fade.addColorStop(0,'#06162b');fade.addColorStop(.62,'#14283d92');fade.addColorStop(1,'#0a1e3000')
 fg.fillStyle=fade;fg.fillRect(0,0,724,290)
 const retired=theme,old=art
 art=bg;raw=img;env=e;season=s;style=name
 theme={season,env,people:Brothers.prepare(tiles,make,s,e),vapor:retired?.vapor,masks}
 document.documentElement.style.setProperty('--map','url(altai-map-'+s+'.webp?v=7)')
 document.documentElement.dataset.season=s
 if(lightChange){lightChange.map.width=1;lightChange=null}
 if(old){
   if(!reduce.matches&&retired?.season===s&&mode!=='hidden'&&!motion&&!moment&&!document.hidden)
     lightChange={map:old,start:performance.now()}
   else old.width=1
 }
 if(retired){
   retired.people.cache.clear()
   for(const mask of retired.masks)if(mask.tile)mask.tile.width=1
   for(const layer of Object.values(retired.masks.rails))layer.tile.width=1
   for(const crown of retired.masks.tops)crown.tile.width=1
 }
 size();paint();start()
 window.dispatchEvent(new Event('trailready'))
 if(Trail.daylight(e)&&!tiles.has('1-0'))strip('1-0').then(()=>{
   if(reduce.matches)paint()
 }).catch(()=>{})
 if(!theme.vapor)asset('altai-vapor').then(img=>{
   if(theme&&!theme.vapor){theme.vapor=cloudLayer(img);if(reduce.matches)paint()}
 }).catch(()=>{})
 }catch(err){if(id!==nonce)return;window.dispatchEvent(new Event('trailerror'));console.error('Не загрузилась панорама',err);window.showNotice?.('Не загрузилась гора. Обнови страницу.')}
 finally{if(id===nonce)inflight=""}
}
// The guide keeps the trail in view on the turns, with room for each arrival.
const frames=[
 [292,2020,515],[306,1754,605],[414,1195,620],[277,868,545],
 [427,522,559],[461,336,466],[519,115,409]
]
function viewAt(p){
 const j=at.findIndex(z=>z>=p),i=j<0?5:j
 const q=(p-stages[i])/(stages[i+1]-stages[i]),mix=ease(saturate(q))
 const [x,y,w]=frames[i].map((v,d)=>v+(frames[i+1][d]-v)*mix)
 // Smooth the lead along the center of the bends without tracking each turn.
 const wave=Math.sin(q*Math.PI)**2,point=A.spot(p)
 const width=Math.min(724,w+wave*([35,28,140,110,55,34][i]))
 const cx=x+.28*wave*(point.x-x),cy=y+.54*wave*(point.y-y)
 const targetX=Math.max(point.x-width*.428,Math.min(cx,point.x+width*.428))
 const cover=width*ratio
 return {x:Math.min(724-width/2,Math.max(width/2,targetX)),y:Math.max(cover/2-162,cy+cover*.085),w:width}
}
const easeCamera=(a,b,u)=>Object.fromEntries(['x','y','w'].map(k=>[k,a[k]*(1-u)+b[k]*u]))
let watched=-1,lensAt=0,lensFrom=0,lensGoal=0,scaled=0,normal=0,aimX=0,drift=0,grabbed=false
let high=[53,63],slideFrom=null,slideAt=0,latestCam,simTouch=-20,lastChanged=[-30,-30],simEvent=null
let anchors=[]
function lens(i){
 if(mode!=='still')return
 if(motion)finish()
 if(moment)finish()
 trackingAt=clock
 lensFrom=scaled;lensGoal=i<0?0:1;lensAt=clock
 if(i>=0)watched=i
 if(reduce.matches){scaled=lensGoal;paint()}
 start()
}
function adjust(dx,drag){
 if(mode!=='still')return
 aimX=drag?Math.min(1,Math.max(-1,dx)):0
 grabbed=drag
 start()
}
function projected(x,y,h,cam){
 return {x:(.5+(x-cam.x)/cam.w),y:(.5+(y-.49*h-cam.y)/(cam.w*ratio)),h:h/(cam.w*ratio)}
}
function hit(u,v){
 let selected=-1,score=2
 for(const a of anchors){
   const value=Math.hypot((u-a.x)*ratio**-1/Math.max(.049,a.h*.37),(v-a.y)/Math.max(.057,a.h*.58))
   if(value<1.17&&value<score){score=value;selected=a.id}
 }
 return selected
}
// A cutaway only changes what is rendered. The progress pair stays untouched,
// including when the leading hiker left the checkpoint days ago.
let moment=null,soloFocus=false,homeHigh=null

// Preview and short cutaways are independent of both stored progress values.
let preview=null,motion=null,trackingAt=0
const nightOffset=new Date().getUTCMinutes()*7%186
function inspect(feature,pair,id=null,zoom=false){
 if(mode!=='sim')return
 pick(pair,true,id??-1)
 preview={feature,id}
 closeUp=zoom
 if(zoom)slideFrom=null
 paint();start()
}
// Follow changed positions. Keep the two hikers in the same shot if they
// are close, or replay two distant moves in order. Never write to the diary.
function travel(change,done,show){
 if(!change||!art){done?.();return}
 const ids=[0,1].filter(i=>change.from[i]!==change.to[i])
 if(!ids.length){done?.();return}
 const rows=ids.map(i=>Brothers.keys['step'+i])
 if(change.overtake>=0)rows.push(...rowsFor(change.to,{...theme,record:homeHigh||change.to,meeting:true,motion:change}))
 // With Reduce Motion, hold a close-up of the destination and show the
 // full route. No automatic pan, walking or camera zoom.
 whenReady(change.to,{...theme,record:homeHigh||change.to},()=>{
   const seats=(pair,record=pair)=>A.cast(pair,{...theme,mode,record}).sort((a,b)=>a.id-b.id)
   const origin=seats(change.from),destination=seats(change.to,homeHigh||change.to)
   const far=([a,b])=>Math.abs(a.y-b.y)>Math.min(270,250*ratio)||Math.abs(a.x-b.x)>340
   const split=ids.length===2&&(far(origin)||far(destination)||sky.clientWidth<375)
   const shots=split?ids.map(i=>[i]):[ids]
   const paths=ids.map(i=>Math.abs(A.spot(change.to[i]).distance-A.spot(change.from[i]).distance))
   const travelTime=Math.max(2.05,Math.min(4.4,1.55+Math.max(...paths)/175))
   const span=reduce.matches?3.5:travelTime+(change.overtake>=0?3.62:2.35)
   motion={...change,origin,destination,rows,shots,show,at:clock,span,travelTime,
     length:span*shots.length,done,focus:-1,still:reduce.matches,walk:new Map()}
   trackingAt=clock
   paint();start()
 },done,reduce.matches?[]:rows)
}
function travelShot(base){
 const m=motion,age=clock-m.at
 const n=Math.min(m.shots.length-1,Math.floor(age/m.span))
 const ids=m.shots[n],t=age-n*m.span
 if(n!==m.focus){m.focus=n;m.show?.(ids)}
 const u=m.still?1:ease(saturate((t-.86)/m.travelTime))
 const enter=m.still?1:ease(saturate(t/.77))
 const exit=m.still?0:ease(saturate((t-m.span+.78)/.78))
 const focus=enter*(1-exit)
 const walkers=[]
 for(const id of ids){
   const start=m.origin[id],end=m.destination[id]
   const a=A.spot(m.from[id]),b=A.spot(m.to[id]),dist=b.distance-a.distance
   const pos=A.atDistance(a.distance+dist*u)
   const first=1-ease(saturate(u*5)),last=ease(saturate(5*u-4))
   const x=pos.x*(1-first-last)+start.x*first+end.x*last
   const y=pos.y*(1-first-last)+start.y*first+end.y*last
   const h=start.h+(end.h-start.h)*u
   const dx=A.atDistance(pos.distance+9).x-A.atDistance(pos.distance-9).x
   walkers.push({x,y,h,id,flip:dx*dist>0,start:a,point:pos,dist:Math.abs(dist)*u})
 }
 // Frame the active part of the trail, leaving room above the heads and
 // below the boots for the weather and comparison controls.
 const left=Math.min(...walkers.map(v=>v.x-.57*v.h)),right=Math.max(...walkers.map(v=>v.x+.57*v.h))
 const top=Math.min(...walkers.map(v=>v.y-1.18*v.h)),bottom=Math.max(...walkers.map(v=>v.y))
 const safe=Math.max(.43,1-2*controlsInset),biggest=Math.max(...walkers.map(v=>v.h))
 const w=Math.min(724,Math.max(214,biggest*2.7,(right-left)*1.25,(bottom-top)/(safe*ratio)))
 const target=clampView({x:(left+right)*.5,y:(top+bottom)*.5,w})
 const cam=easeCamera(base,target,focus)
 const walking=m.still?0:enter*(1-ease(saturate((t-.86-m.travelTime)/.14)))
 const meeting=!m.still&&m.overtake>=0&&n===m.shots.length-1&&u===1&&t<m.span-.87
 const visible=[1,1]
 for(const id of ids)visible[id]=1-walking
 return {cam,visible,walkers,walk:m.walk,walking,focus,meeting,meet:m.meet}
}
function sideTrip(o,id,both,done){
 if(!['sim','still'].includes(mode))return
 const pair=both?[o.p,o.p]:id?[0,o.p]:[o.p,0]
 whenReady(pair,{...theme,feature:o,only:both?null:id},()=>{
   moment={mini:o,id,both,pair,from:latestCam,at:clock,done}
   simEvent=null;slideFrom=null
   paint();start()
 },done)
}
function miniShot(base){
 const {at:start,pair,both,id,mini,from}=moment,age=clock-start,still=reduce.matches
 const only=both?null:id,stage={...theme,mode,only,feature:mini}
 const target=Trail.frame(A,pair,stage,ratio,mode==='sim'?openCenter:.46)
 const enter=still?1:ease(saturate(age/.73)),exit=still?0:ease(saturate((age-3.05)/.83))
 const cam=easeCamera(easeCamera(from||base,target,enter),base,exit)
 if(age>3.32)return {cam,pair:lastPair,visible:[exit,exit],only:null}
 const a=still?1:ease(saturate((age-.19)/.5))*(1-ease(saturate((age-3)/.32)))
 return {cam,pair,visible:pair.map((v,i)=>both||id===i?a:0),only,feature:mini}
}
function remember(records){homeHigh=records.slice()}
function celebrate(item,done){
 if(mode!=='sim'&&mode!=='still')return
 const {j,id,both}=item
 const p=at[j],pair=both?[p,p]:[id===0?p:0,id===1?p:0]
 whenReady(pair,{...theme,only:both?null:id},()=>{
   moment={j,id,both,pair,from:latestCam,at:clock,done}
   soloFocus=false;simEvent=null;slideFrom=null
   if(both&&lastPair[0]!==lastPair[1])closeUp=false
   paint();start()
 },done)
}
function finish(){
 if(pending){const cb=pending.done;pending=null;cb?.();return}
 if(motion){
   const f=motion.done;motion=null;paint();f?.();return
 }
 if(!moment)return
 const cb=moment.done
 moment=null;paint()
 cb?.()
}
// Include what the phone or binoculars are pointed at. Leave space ahead even in close-up.
function lookout(cam,j,y,center,close){
 if(j!==1&&j!==4)return cam
 if(close)return {...cam,x:Math.max(cam.w/2,cam.x-.105*cam.w)}
 const w=j===1?528:368,x=j===1?340:320,v=w*ratio
 return {x,w,y:Math.max(v*.5-198,y+v*(.5-center))}
}
function cutaway(base){
 const {j,id,both,pair,from,at:start}=moment
 const age=clock-start,still=reduce.matches
 const stop=A.gatherings[j],x=stop.x,h=stop.h,y=stop.y-h*.47
 const center=mode==='sim'?openCenter:.46
 const w=Math.min(724,Math.max(j===5?188:157,h*(closeUp?1.87:2.43),h*(mode==='sim'?3.26:2.1)/ratio))
 const view=w*ratio
 const shot={x:Math.min(724-w/2,Math.max(w/2,x)),y:Math.max(view*.5-198,y+view*(.5-center)-(j===5?10:0)),w}
 const target=lookout(shot,j,y,center,closeUp)
 const enter=still?1:ease(saturate(age/.76)),exit=still?0:ease(saturate((age-4.85)/.78))
 const cam=easeCamera(easeCamera(from||base,target,enter),base,exit)
 const stay=both?lastPair.every(p=>p===at[j]):lastPair[id]===at[j]&&lastPair[1-id]<at[j]&&
   (mode==='sim'?high:(homeHigh||lastPair))[1-id]<at[j]
 if(age>5.05){
   const fade=ease(saturate((age-5.05)/.49))
   return {cam,pair:lastPair,visible:lastPair.map((v,i)=>stay&&(both||i===id)?1:fade),event:null,only:null}
 }
 const opacity=still?1:ease(saturate((age-.23)/.44))*(stay?1:1-ease(saturate((age-4.75)/.3)))
 const visible=pair.map((_,i)=>both||i===id?opacity:0)
 const event={i:indexMap[j],id,both,time:age-.5,reduced:still}
 return {cam,pair,visible,event,only:both?null:id}
}
function pick(pair,instant=false,focus=-1,record=pair){
 if(mode!=='sim')return
 roam=null;move=null;moment=null;motion=null;preview=null;trackingAt=clock
 const prev=lastPair
 if(instant&&!reduce.matches){slideFrom=latestCam;slideAt=clock}
 else slideFrom=null
 pair.forEach((v,i)=>{if(v!==prev[i]){tracked=i;lastChanged[i]=clock}})
 high=record.map((p,i)=>Math.max(pair[i],p))
 lastPair=pair.slice()
 soloFocus=focus>=0
 if(soloFocus)tracked=focus
 const stage=at.indexOf(pair[0])
 simEvent=stage>=0&&pair[0]===pair[1]&&instant?
   {i:indexMap[stage],id:0,both:true,at:clock+(reduce.matches?0:.47)}:null
 simTouch=clock
 if(reduce.matches)paint()
 start()
}
function homeCamera(p){
 const q=A.cast(p,{...theme,t:clock,mode,record:homeHigh||p,still:reduce.matches}),tail=Math.max(...q.map(a=>a.y))
 const top=Math.min(...q.map(a=>a.y-a.h*1.14))
 const l=Math.min(...q.map(a=>a.x-a.h*.48)),r=Math.max(...q.map(a=>a.x+a.h*.48))
 const inset=Math.min(.26,controlsInset)
 const zoom=reduce.matches||mode==='roam'?1:ease(saturate((clock-entered)/.66))
 const fit=Math.min(724,Math.max(232,Math.max(...q.map(a=>a.h))*2.88,(r-l)*1.13,(tail-top)/(ratio*Math.max(.36,1-inset*2-.08))))
 const w=Math.min(724,fit*(1+.085*(1-zoom))),h=ratio*w
 const cx=(l+r)/2+drift*w*.08
 let cam=clampView({x:cx,y:(top+tail)*.5-h*.008,w})
 scaled=lensFrom+(lensGoal-lensFrom)*(reduce.matches?1:ease(saturate((clock-lensAt)/.78)))
 if(watched>=0&&scaled){
  const who=q.find(d=>d.id===watched),ww=288
  const to=clampView({x:who.x,y:who.y-.46*who.h,w:ww})
  cam=easeCamera(cam,to,scaled)
 }
 anchors=q.map(a=>({...projected(a.x,a.y,a.h*1.1,cam),id:a.id}))
 return cam
}
// The close-up is framed in the space above the controls, including on short phones.
let closeUp=false,openCenter=.35
function magnify(){
 if(mode!=='sim')return false
 slideFrom=reduce.matches?null:latestCam;slideAt=simTouch=clock
 closeUp=!closeUp
 paint();start()
 return closeUp
}
function simulatorCamera(p){
 const a=A.cast(p,{...theme,t:clock,mode,record:high,still:reduce.matches}),bottom=Math.max(...a.map(v=>v.y)),top=Math.min(...a.map(v=>v.y-v.h))
 const aim=a.find(v=>v.id===tracked)
 const near=Math.abs(p[0]-p[1])<2
 const stage=p[0]===p[1]?at.indexOf(p[0]):-1
 let c
 if(closeUp||soloFocus||stage!==-1){
  const together=stage!==-1||(!soloFocus&&near&&Math.abs(a[0].x-a[1].x)<220)
  const h=together?Math.max(...a.map(v=>v.h)):aim.h
  const dx=together?Math.abs(a[0].x-a[1].x):0
  const x=together?(a[0].x+a[1].x)/2:aim.x
  const y=together?(top+bottom)/2:aim.y-.5*h
  const w=closeUp||soloFocus?Math.min(724,Math.max(aim.site===5?172:155,dx+1.24*h,h*(closeUp?1.87:2.5),h*3.1/ratio)):[490,472,391,392,346,322][stage]
  const shift=closeUp||soloFocus?0:[42,-64,51,13,-9,-18][stage]
  const v=w*ratio
  c={x:Math.min(724-w/2,Math.max(w/2,x+shift)),w,y:Math.max(v*.5-208,y+v*(.5-openCenter)-(stage===5?10:0))}
  c=lookout(c,stage<0?aim.site:stage,y,openCenter,closeUp)
 }else if(near){
  c=viewAt((p[0]+p[1])*.5)
  c.y=Math.max(c.w*ratio*.5-170,c.y+c.w*ratio*.034)
 }else{
  const w=Math.min(724,Math.max(609,539+(bottom-top)*.34)),view=w*ratio
  const middle=(top+bottom)*.5+(.5-openCenter)*view
  const gap=ease(saturate(((bottom-top)/view-.4)/.2))
  const focus=aim.y-aim.h*.4+(.5-openCenter)*view
  const center=middle*(1-gap)+focus*gap
  c={x:Math.min(724-w/2,Math.max(w/2,(a[0].x+a[1].x)*.5)),w,y:Math.max(view*.5-173,center)}
 }
 if(preview)c=Trail.frame(A,p,{...theme,mode,only:preview.id,feature:preview.feature},ratio,openCenter,closeUp)
 const f=reduce.matches?1:ease(saturate((clock-slideAt)/.76))
 return slideFrom&&f<1?easeCamera(slideFrom,c,f):c
}
// Pinch, wheel and drag all act on the same point in world space.
let roam=null,move=null,lastInput=-100
function clampView({x,y,w}){
 w=Math.max(108,Math.min(724,w))
 const half=w*ratio/2
 return {x:Math.max(w/2,Math.min(724-w/2,x)),y:Math.max(half-95,Math.min(2172-half,y)),w}
}
function moveView(goal,instant=false){
 const to=clampView(goal)
 move=roam&&!instant&&!reduce.matches?{from:roam,to,at:clock}:null
 if(!move)roam=to
 lastInput=clock
 if(!raf)raf=requestAnimationFrame(tick)
}
function navigate(id){
 if(mode!=='roam')return
 if(id<0)return moveView(homeCamera(lastPair))
 const a=A.cast(lastPair,{...theme,record:homeHigh||lastPair,mode}).find(a=>a.id===id)
 moveView({x:a.x,y:a.y-.53*a.h,w:Math.max(a.h*2.32,156)})
}
function pan(u,v,x,y,factor){
 if(mode!=='roam'||!roam)return
 const w=Math.max(108,Math.min(724,roam.w/factor))
 moveView({x:roam.x+(u-.5)*roam.w-(x-.5)*w,y:roam.y+((v-.5)*roam.w-(y-.5)*w)*ratio,w},true)
}
function explore(pair){
 const previous=mode==='still'?latestCam:null
 switchTo('roam',pair)
 roam=clampView(previous||homeCamera(pair))
 move=null;lastInput=clock;paint()
}
// Render a genuine scene from the current season. No screenshots or diary
// values are persisted. Offscreen rendering must restore the live projection.
function postcard(canvas,p,id=-1,onPaint){
 if(!theme||!art)return false
 const w=canvas.width,h=canvas.height,g=canvas.getContext('2d')
 const pair=id<0?[p,p]:id?[0,p]:[p,0],only=id<0?null:id
 const feature=Trail.match(p)
 const base={...theme,only,feature,t:3.47,quality:.55,mode:'sim',visible:[1,1],record:pair,still:true}
 const wait=ensure(pair,base,Trail.daylight(env)&&[19,84].includes(p)?['1-0']:[])
 if(wait){
   wait.then(()=>{if(canvas.isConnected)postcard(canvas,p,id,onPaint)},()=>{
     if(canvas.isConnected)window.showNotice?.('Не удалось открыть снимок')
   })
   return false
 }
 const group=A.cast(pair,base).filter(a=>only==null||only===a.id)
 const stage=A.togetherAt(pair,base)||(id<0?A.gatherings[at.indexOf(p)]:null)
 let l=Math.min(...group.map(a=>a.x-a.h*.5)),r=Math.max(...group.map(a=>a.x+a.h*.5))
 let t=Math.min(...group.map(a=>a.y-a.h)),b=Math.max(...group.map(a=>a.y))
 if(stage){l=stage.x-stage.h*.73;r=stage.x+stage.h*.73;t=stage.y-stage.h;b=stage.y}
 // Frame the actual clothing, raised arms and equipment, not just
 // the nominal standing height. Leave space above hats for the album.
 for(const actor of A.actors(pair,base)){
   const {name,x,y,h,scale=1,flip=false}=actor
   const [,,,sw,sh,pivot]=Brothers.frames[name]
   const u=h*scale/sh,anchor=flip?sw-pivot:pivot
   l=Math.min(l,x-u*anchor);r=Math.max(r,x+u*(sw-anchor))
   t=Math.min(t,y-h*scale*Brothers.stance(name));b=Math.max(b,y)
 }
 if(p===56&&Trail.daylight(env)){l=151;r=275;t=690;b=775}
 if(p===100)t-=29
 let width=Math.min(724,Math.max((r-l)*1.18,(b-t)*1.33*w/h,109))
 const cam={x:Math.max(width/2,Math.min(724-width/2,(l+r)/2)),y:Math.max(width*h/w/2,(t+b)/2),w:width}
 g.save()
 try{
   A.resize(h/w);g.scale(w/A.W,w/A.W)
   A.draw(g,art,{pair,cam,end:Math.max(...pair),glow:0},base,Ridge.paint)
 }finally{A.resize(ratio);g.restore()}
 onPaint?.()
 return true
}
function paint(){
 if(!art||mode==='hidden'||sky.hidden)return
 let poses,p=lastPair,record=p,cam,end=Math.max(...p),glow=0,event=null
 const noMotion=reduce.matches
 if(mode==='show'){
  const st=frame,progress=st.p
  p=[progress,progress]
  cam=viewAt(progress)
  const elapsed=st.elapsed-(st.j-st.first)*span
  const partyAt=b=>[b,b]
  poses=[{pair:partyAt(stages[st.j]),opacity:1-ease(saturate(elapsed/.55))},{pair:partyAt(at[st.j]),opacity:ease(saturate((elapsed-flight+.66)/.72))}]
  glow=1-ease(saturate((elapsed-flight+.12)/.58))
  record=p;end=progress
  if(st.win>=0)event={i:indexMap[st.win],time:st.since,id:0,both:true,reduced:noMotion}
 }else if(mode==='sim'){
  cam=simulatorCamera(p);record=high
  if(simEvent)event={...simEvent,time:clock-simEvent.at,reduced:noMotion}
  glow=.82*(1-ease(saturate((clock-simTouch)/.62)))
 }else if(mode==='roam'){
   if(!roam)roam=homeCamera(p)
   if(move){
     const u=saturate((clock-move.at)/.68)
     roam=easeCamera(move.from,move.to,ease(u))
     if(u>=1)move=null
   }
   cam=roam=clampView(roam);record=homeHigh||p
 }else{
   cam=homeCamera(p)
   record=homeHigh||p
 }
 let sceneCut,flightShot
 if(motion){
   flightShot=travelShot(cam);cam=flightShot.cam
 }
 if(moment){
   sceneCut=moment.mini?miniShot(cam):cutaway(cam)
   p=sceneCut.pair;cam=sceneCut.cam;event=sceneCut.event;end=Math.max(...p)
   record=record.map((v,i)=>Math.max(v,p[i]))
 }
 latestCam=cam
 const scene={pair:p,cam,end,glow,wide:false,poses}
 const {z,oy,ox}=A.project(cam)
 if(oy>0){ctx.drawImage(fringe,ox,oy-290*z,724*z,290*z+1)}
 if(oy+2172*z<ratio*A.W){
  ctx.fillStyle='#0a1a29';ctx.fillRect(0,oy+2172*z-1,A.W,A.W*ratio)
  ctx.drawImage(art,0,2157,724,15,ox,oy+2172*z-1,z*724,ratio*A.W-oy-2172*z+2)
  const shade=ctx.createLinearGradient(0,oy+2130*z,0,oy+2270*z)
  shade.addColorStop(0,'#0a1a2900');shade.addColorStop(1,'#0a1a29')
  ctx.fillStyle=shade;ctx.fillRect(0,oy+2172*z-1,A.W,A.W*ratio)
 }
 const then=performance.now()
 const mix=mode==='sim'&&slideFrom?.x&&lastChanged.includes(slideAt)?ease(saturate((clock-slideAt-.43)/.33)):1
 const visible=sceneCut?.visible||flightShot?.visible||lastChanged.map(t=>mode!=='sim'||noMotion?1:mix*ease(saturate((clock-t-.04)/.21)))
 A.draw(ctx,art,scene,{...theme,mode,visible,drift,prior:priorLight(),feature:sceneCut?.feature||preview?.feature,trackAge:clock-trackingAt,nightOffset,motion:flightShot,meeting:flightShot?.meeting,only:sceneCut?sceneCut.only:(mode==='sim'&&soloFocus?tracked:null),watch:watched,attention:scaled,sceneTime:clock-lensAt,still:noMotion,t:clock,quality:low?.43:.69,record,event},Ridge.paint)
 const elapsed=performance.now()-then
 if(!low){
   slow=elapsed>21?slow+1:Math.max(0,slow-.25)
   // Only reduce particle count and refresh rate on slower devices.
   if(slow>=5)low=true
 }

}
function active(){return (mode==='roam'&&(move||clock-lastInput<.36))||!!motion||(moment&&!reduce.matches&&(clock-moment.at<1||clock-moment.at>(moment.mini?2.95:4.7)))||mode==='show'||(mode==='sim'&&clock-simTouch<1.65)||(mode==='still'&&(grabbed||Math.abs(drift-aimX)>.01||clock-lensAt<1||clock-entered<1.8))}

function tick(t){
 raf=0
 if(mode==='hidden'||document.hidden||!art)return
 if(!document.getElementById('veil').hidden){was=0;return}
 if(reduce.matches&&!moment&&!motion&&mode!=='show'){paint();return}
 if((paused&&mode==='show')||(reduce.matches&&mode!=='show'&&!moving&&!moment&&!motion))return
 if(!was)was=t
 // Cap the size of one camera step after a long decode or resize.
 // The overlay and visibility handlers reset 'was' while paused.
 const dt=Math.min(.075,Math.max(0,(t-was)/1000));was=t
 if(dt>.046&&dt<1&&!low){
   lag++
   if(lag>=6)low=true
 }else if(dt>0&&dt<.025)lag=Math.max(0,lag-.35)
 clock+=dt
 if(motion&&clock-motion.at>=motion.length)finish()
 if(moment&&clock-moment.at>=(moment.mini?3.9:reduce.matches?4.7:5.63))finish()
 drift=reduce.matches?0:drift+(aimX-drift)*(1-Math.exp(-dt*8))
 if(mode==='show')advance(dt)
 const busy=!!active()
 // 60/30 during gestures, 20/15 for the landscape. Keep the fractional
 // deadline rather than throwing away the remainder at each presentation.
 const hz=busy?(low?30:60):(low?15:20)
 if(hz!==rate){rate=hz;deadline=t}
 if(t+.65>=deadline){
   deadline+=1000/hz
   if(deadline<t)deadline=t+1000/hz
   paint()
 }
 start()
}
function start(){
 if(!raf&&mode!=='hidden'&&!document.hidden&&art&&!((mode==='show'&&paused)||(mode!=='show'&&reduce.matches&&!moving&&!moment&&!motion)))raf=requestAnimationFrame(tick)
}
function switchTo(next,pair,from){
 pending=null;moment=null;motion=null;preview=null;trackingAt=clock;closeUp=false;soloFocus=false
 if(next==='sim'){high=pair.slice();simEvent=null;slideFrom=null;lastChanged=[-30,-30];simTouch=-20}
 drift=0;aimX=0;grabbed=false;watched=-1;scaled=lensFrom=lensGoal=0
 rate=0;deadline=0
 mode=next;sky.hidden=next==='hidden';was=0;entered=clock;moving=null
 if(sky.hidden){cancelAnimationFrame(raf);raf=0;return}
 if(pair){
  if(pair[0]!==lastPair[0])tracked=0
  if(pair[1]!==lastPair[1])tracked=1
  lastPair=pair.slice()
 }
 if(from&&!reduce.matches) moving={from,t:clock}
 size();paint();start()
}
const flight=4.2,hold=3.65,span=flight+hold
function advance(dt){
 const f=frame
 if(!f)return
 f.elapsed=Math.min(f.elapsed+dt,f.length)
 const position=Math.min(f.n-1,Math.floor(f.elapsed/span))
 const j=f.first+position,u=f.elapsed-position*span
 const a=stages[j],b=at[j]
 const prev=f.win
 f.p=a+(b-a)*ease(saturate(u/flight));f.win=u>=flight?j:-1;f.since=Math.max(0,u-flight)
 const done=f.elapsed>=f.length
 if(f.win!==prev||f.j!==j||done||f.elapsed-f.sent>.09||dt===0){f.sent=f.elapsed;f.j=j;f.report(f.p,j,f.win,done)}
 if(done){paused=true;paint()}
}
function play(i,report){
 const n=i<0?6:1
 frame={n,report,first:Math.max(0,i),p:0,win:-1,since:0,j:-1,sent:-1,length:n*span,elapsed:0}
 paused=false;advance(0);switchTo('show')
}
function pause(){
 if(frame.elapsed>=frame.length){frame.elapsed=0;frame.j=-1;frame.win=-1;paused=false}else paused=!paused
 was=0;advance(0);start();return paused
}
function jump(t){
 frame.elapsed=Math.min(frame.length,Math.max(0,t*frame.length))
 advance(0);paint()
}
new MutationObserver(()=>{if(document.getElementById('veil').hidden){was=0;paint();start()}}).observe(document.getElementById('veil'),{attributes:true,attributeFilter:['hidden']})
new ResizeObserver(()=>{size();paint()}).observe(sky)
document.addEventListener('visibilitychange',()=>{was=rate=deadline=0;cancelAnimationFrame(raf);raf=0;if(!document.hidden){paint();start()}})
return {explore,navigate,reach(p){if(mode==='roam'){const q=A.spot(p);moveView({x:q.x,y:q.y-45,w:p===100?226:350})}},pan,postcard,get albumKey(){return style},get ready(){return !!art},set,switchTo,inspect,travel,sideTrip,celebrate,finish,remember,magnify,play,pause,jump,pick,hit,lens,adjust,get state(){return frame},get paused(){return paused}}
})()
