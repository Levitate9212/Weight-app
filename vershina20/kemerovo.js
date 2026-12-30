/* Weather and solar time for one shared location. All timestamps internal to the app are UTC milliseconds. */
(function(host){
'use strict'
const LAT=55.3542,LON=86.1044,ZONE='Asia/Novokuznetsk',OFFSET=7*3600000,MIN=60000,DAY=1440*MIN
const url='https://api.open-meteo.com/v1/forecast?latitude='+LAT+'&longitude='+LON+
 '&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,precipitation,snowfall,snow_depth'+
 '&daily=sunrise,sunset&timezone='+encodeURIComponent(ZONE)+'&forecast_days=2&wind_speed_unit=ms&timeformat=unixtime'
const nowFmt=new Intl.DateTimeFormat('ru-RU',{timeZone:ZONE,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
const clock=ms=>nowFmt.format(ms)
const timeOfDay=ms=>Math.floor((ms+OFFSET)/DAY)*DAY-OFFSET
const {PI,sin,cos,tan,acos,round,min,max}=Math
const rad=PI/180,clamp=x=>max(0,min(1,x))
function smooth(x){x=clamp(x);return x*x*(3-2*x)}
// Offline approximation from NOAA's General Solar Position Calculations.
// Recompute the equation of time at each event instead of using fixed seasonal hours.
function sunAt(ms){
 const midnight=timeOfDay(ms),utc=midnight+OFFSET,year=new Date(utc).getUTCFullYear()
 const jan=Date.UTC(year,0,1),days=(Date.UTC(year+1,0,1)-jan)/DAY
 function event(sign){
  let minutes=720-4*LON+OFFSET/MIN
  for(let n=0;n<3;n++){
   const a=2*PI*((utc-jan)/DAY+minutes/1440-.5)/days
   const eq=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a))
   const decl=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a)
   const ha=acos(cos(90.833*rad)/(cos(LAT*rad)*cos(decl))-tan(LAT*rad)*tan(decl))/rad
   minutes=720-4*(LON-sign*ha)-eq+OFFSET/MIN
  }
  return midnight+round(minutes)*MIN
 }
 return {rise:event(-1),set:event(1)}
}
const descriptions={0:'Ясно',1:'Малооблачно',2:'Облачно',3:'Пасмурно',45:'Туман',48:'Туман с инеем',51:'Слабая морось',53:'Морось',55:'Сильная морось',56:'Ледяная морось',57:'Ледяная морось',61:'Небольшой дождь',63:'Дождь',65:'Сильный дождь',66:'Ледяной дождь',67:'Ледяной дождь',71:'Небольшой снег',73:'Снег',75:'Сильный снег',77:'Снежная крупа',80:'Ливневый дождь',81:'Ливень',82:'Сильный ливень',85:'Снежный заряд',86:'Сильный снег',95:'Гроза',96:'Гроза с градом',97:'Сильная гроза',99:'Гроза с градом'}
const finite=(x,low,high)=>Number.isFinite(x)&&x>=low&&x<=high
function currentOK(c,ms){
 return !!c&&finite(c.time,ms/1000-60*60,ms/1000+5*60)&&Number.isInteger(c.weather_code)&&!!descriptions[c.weather_code]&&
  finite(c.temperature_2m,-100,70)&&finite(c.wind_speed_10m,0,150)&&finite(c.cloud_cover,0,100)
}
function decode(data,ms){
 const c=data?.current,d=data?.daily
 if(!currentOK(c,ms)||!finite(data.latitude,LAT-.6,LAT+.6)||!finite(data.longitude,LON-.6,LON+.6))throw Error('Missing or outdated weather report')
 const days=[]
 for(let i=0;i<2;i++){
  const rise=d?.sunrise?.[i]*1000,set=d?.sunset?.[i]*1000,mid=timeOfDay(ms)+DAY*i
  if(finite(rise,mid+2*3600000,mid+12*3600000)&&finite(set,mid+13*3600000,mid+23.95*3600000))days.push({rise,set})
 }
 return {received:ms,c,days}
}
function sunFor(ms,report){
 const d=report?.days?.find(d=>d&&Number.isFinite(d.rise)&&Number.isFinite(d.set)&&timeOfDay(d.rise)===timeOfDay(ms)&&d.rise<d.set)
 return d||sunAt(ms)
}
// The terrain is independent of precipitation. A snow shower is not a lasting snowpack.
function seasonAt(ms,current=null){
 const month=new Date(ms+OFFSET).getUTCMonth()+1
 const depth=finite(current?.snow_depth,0,20)?current.snow_depth:null
 if(month===12||month<=2)return 'winter'
 if(depth!==null&&depth>=.05)return 'winter'
 if(month===3||month===4||month===5){
  if(month===3&&depth===null&&new Date(ms+OFFSET).getUTCDate()<16)return 'winter'
  return 'spring'
 }
 if(month<=8)return 'summer'
 if(month===11&&depth===null&&new Date(ms+OFFSET).getUTCDate()>=16)return 'winter'
 return 'fall'
}
function conditions(ms,report){
 const {rise,set}=sunFor(ms,report),c=currentOK(report?.c,ms)?report.c:null
 const delta=min((ms-rise)/MIN,(set-ms)/MIN)
 const night=1-smooth((delta+48)/65)
 const dusk=smooth((delta+47)/44)*(1-smooth((delta+4)/66))
 const morning=ms<(rise+set)/2
 const stage=delta<=-44?'Ночь':delta<50?morning?'Рассвет':'Закат':'День'
 const next=ms<rise?'Восход в '+clock(rise):ms<set?'Закат в '+clock(set):'Восход в '+clock(sunFor(ms+DAY,report).rise)
 const code=c?.weather_code,cover=c?c.cloud_cover/100:0
 const storm=code>=95?1:0,fog=code===45||code===48?1:0
 let rain=0,snow=0
 if(c){
  if(code>=51&&code<=67||code>=80&&code<=82||storm)rain=({51:.2,53:.31,55:.49,56:.26,57:.43,61:.49,63:.72,65:1,66:.55,67:.85,80:.55,81:.84,82:1})[code]||.85
  if(code>=71&&code<=77||code===85||code===86)snow=({71:.49,73:.75,75:1,77:.41,85:.64,86:1})[code]||.65
  if(finite(c.snowfall,.001,100))snow=max(snow,min(1,.32+c.snowfall*2))
  if(finite(c.precipitation,.005,200)&&!snow&&code>3&&!fog)rain=max(rain,min(1,.24+c.precipitation*.7))
 }
 const clouds=max(.88*smooth((cover-.18)/.82),code===3?.76:0,storm,fog*.69,rain>0?.8+.2*rain:0,snow>0?.74+.26*snow:0)
 // The overcast plate is a daytime painting. Preserve night lighting even under snow and storms.
 const over=clouds*(1-night*.72)
 const moon=night*(1-over)
 const wind=c?min(2.18,.32+.21*c.wind_speed_10m):.8
 const side=finite(c?.wind_direction_10m,0,360)?-sin(c.wind_direction_10m*rad):1
 return {c,stage,next,season:seasonAt(ms,c),description:c?descriptions[code]:'',env:[moon,over,dusk*(1-.82*clouds),rain,storm,snow,wind,fog,night*clouds,morning?dusk:0,side]}
}
// Refresh in common 15-minute windows, so the two phones do not drift apart.
const windowAt=t=>Math.floor(t/(15*MIN))
const key='vershina.kemerovo.wx.3'
function watch(onChange,scope=host){
 const doc=scope.document
 let report=null,requestedAt=-Infinity,pending=false,failed=false,stopped=false,controller=null,timer
 try{
  const saved=JSON.parse(scope.localStorage.getItem(key))
  if(saved&&finite(saved.received,Date.now()-2*DAY,Date.now())&&Array.isArray(saved.days))report=saved
 }catch{}
 const update=()=>{
  const now=Date.now(),state=conditions(now,report)
  onChange({...state,now,pending,failed,received:report?.received||0})
 }
 async function refresh(force=false){
  if(doc.hidden||stopped)return
  const now=Date.now(),elapsed=now-requestedAt
  const fresh=report&&windowAt(now)===windowAt(report.received)&&now>=report.received&&currentOK(report.c,now)
  if(pending||(!force&&(fresh||failed&&elapsed>=0&&elapsed<5*MIN))||elapsed>=0&&elapsed<1500){update();return}
  requestedAt=now;pending=true;update()
  controller=new AbortController()
  const limit=setTimeout(()=>controller.abort(),9000)
  try{
   const res=await scope.fetch(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal})
   if(!res.ok)throw Error('No current weather')
   report=decode(await res.json(),Date.now())
   failed=false
   try{scope.localStorage.setItem(key,JSON.stringify(report))}catch{}
  }catch{failed=true}
  finally{clearTimeout(limit);pending=false;controller=null;if(!stopped&&!doc.hidden)update()}
 }
 function resume(){
  clearTimeout(timer)
  if(doc.hidden||stopped)return
  refresh()
  timer=setTimeout(resume,MIN-Date.now()%MIN+80)
 }
 const online=()=>refresh(true)
 doc.addEventListener('visibilitychange',resume)
 scope.addEventListener('online',online)
 scope.addEventListener('pageshow',resume)
 resume()
 return {refresh,stop(){
  stopped=true;clearTimeout(timer);controller?.abort()
  doc.removeEventListener('visibilitychange',resume)
  scope.removeEventListener('online',online)
  scope.removeEventListener('pageshow',resume)
 }}
}
host.Kemerovo={watch,clock,conditions,decode,sunAt,seasonAt,url}
})(typeof window==='undefined'?module.exports:window)
