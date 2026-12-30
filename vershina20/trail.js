// Landscape landmarks are painted into the four seasonal maps. These bounds guide gaze and framing only.
// The two spans already exist in the landscape. Never place another deck, a seat or a cairn on them.
const Trail=(()=>{
 const stops=[
  [2,'У опушки','pack','Перед подъёмом проверяем экипировку.'],
  [5,'Лесной родник','drink','Здесь можно пополнить запас воды.',[0,96,1870,85]],
  [8,'Над ручьём','cross','Под настилом шумит ручей.'],
  [13,'Первая засечка','time','Запоминаем время первого подъёма.'],
  [16,'Лесная развилка','sign','Отсюда держим курс на водопад.',[1,662,1505,50]],
  [19,'Оленья тропа','deer','Тише, на повороте показалась косуля.',[6,448,1358,60]],
  [22,'Короткая передышка','drink','Короткий привал у реки.'],
  [27,'Под елями','pack','Поправляем снаряжение у беседки.'],
  [30,'Балкон над рекой','photo','Отсюда видны брызги водопада.'],
  [33,'Перед переправой','time','Минутная пауза перед выходом на мост.'],
  [36,'Вход на мост','cross','Перед нами самый длинный пролёт.'],
  [39,'Первый пролёт','cross','С моста видно и слышно реку внизу.'],
  [42,'Над ущельем','cross','В ущелье далеко разносится эхо.'],
  [45,'Тросы над водой','cross','За тросами виден верхний каскад.'],
  [48,'Дальний берег','cross','До берега осталось несколько шагов.'],
  [53,'После переправы','pack','За мостом есть место для передышки.'],
  [56,'Кедровая роща','squirrel','Здесь белки разбирают шишки.',[7,245,752,21]],
  [59,'Поворот к скалам','map','Сверяем маршрут перед серпантином.'],
  [61,'Каменный тур','mark','Первая каменная метка на пути к гроту.',[5,390,661,40]],
  [63,'Тихий склон','drink','Время горячего чая.'],
  [66,'Скальный грот','cave','В глубине грота даже днём темно.',[2,516,610,75]],
  [69,'Открытый склон','time','Короткая передышка на крутом подъёме.'],
  [72,'Стрелка к приюту','sign','За поворотом уже видна крыша приюта.',[1,438,563,38]],
  [78,'Привал над озером','rest','Сверху хорошо видно всё озеро.',[4,389,473,46]],
  [81,'Зеркало озера','photo','На другом берегу видна тропа к перевалу.'],
  [84,'Орлиный склон','view','Над долиной можно заметить орла.'],
  [87,'Высокая седловина','map','На седловине уже чувствуется ветер.'],
  [93,'Дальние хребты','view','Отсюда видны дальние хребты.'],
  [95,'Последний тур','mark','За каменным туром начинается последний подъём.',[5,627,224,31]],
  [98,'Под флагом','pack','Флаг уже виден над тропой.']
 ].map(([p,title,kind,note,prop],i)=>({p,title,kind,note,prop,i}))
 // Each landmark owns a pair of fixed actions. Solo and joint views use
 // the same story. A separate set keeps storm scenes distinct as well.
 const major={10:['fire','kettle'],25:['mist','lens'],50:['relax','arm'],75:['jacket','marmot'],90:['pockets','meter'],100:['flag','top']}
 const night={19:['collar','hush'],56:['tree','cone'],84:['sky','goggles'],93:['warm','neck']}
 const actions={
  2:[['pack','stretch'],['cover','zip'],'У кромки леса поднимается ветер.'],
  5:[['drink','sipSpring'],['drybag','flask'],'За деревьями слышно, как бежит родник.'],
  8:[['down','idle'],['brace','clean'],'Мостик над ручьём открыт всем ветрам.'],
  13:[['time','journal'],['time','journal'],'Отмечаем время подъёма.'],
  16:[['compass','indicate'],['compass','indicate'],'Ищем поворот к водопаду.'],
  19:[['lowcam','hush'],['collar','hush'],'В непогоду косуля прячется в чаще.'],
  22:[['biscuit','chocolate'],['biscuit','chocolate'],'Ненадолго укроемся у реки.'],
  27:[['wood','laces'],['wood','laces'],'Под елями ветер тише.'],
  30:[['towel','palm'],['dust','roof'],'Водопад едва виден сквозь пелену.'],
  33:[['gaiter','knot'],['gaiter','knot'],'Перед мостом становится прохладнее.'],
  36:[['clip','whistle'],['clip','whistle'],'Перед мостом проверяем снаряжение.'],
  39:[['view','listen'],['tripod','listen'],'Смотрим, виден ли дальний берег.'],
  42:[['echo','lean'],['echo','lean'],'Над ущельем гуляет ветер.'],
  45:[['rope','visor'],['rope','visor'],'Внизу слышен шум каскада.'],
  48:[['thumb','staff'],['thumb','staff'],'Дальний берег уже близко.'],
  53:[['bend','glove'],['bend','glove'],'В лесу за мостом можно передохнуть.'],
  56:[['animal','feed'],['tree','cone'],'В непогоду белки прячутся в кронах.'],
  59:[['map','radio'],['map','radio'],'Сверяем направление у поворота.'],
  61:[['pebble','inspect'],['pebble','inspect'],'У каменной метки сильный ветер.'],
  63:[['pour','mug'],['pour','mug'],'У скал есть место для чаепития.'],
  66:[['lamp','headlamp'],['lamp','headlamp'],'Вход в грот едва различим.'],
  69:[['breath','temple'],['drawstring','cough'],'На открытом склоне ветер усиливается.'],
  72:[['gps','lock'],['gps','lock'],'Проверяем, далеко ли до приюта.'],
  78:[['lunch','knees'],['foam','fold'],'Отдыхаем у озера под шум ветра.'],
  81:[['selfie','glasses'],['teeth','brush'],'Дальний берег скрывается в дымке.'],
  84:[['sky','shade'],['wind','goggles'],'Сквозь облака трудно разглядеть орла.'],
  87:[['beanie','poles'],['beanie','poles'],'На перевале заметно холоднее.'],
  93:[['artist','neck'],['warm','wrap'],'Дальние хребты скрыты за облаками.'],
  95:[['trailmark','pennant'],['axe','ribbon'],'Проверяем путь у последней метки.'],
  98:[['hips','win'],['hips','signal'],'До вершины рукой подать.']
 }
 for(const stop of stops){
   const [clear,wet,forecast]=actions[stop.p]
   Object.assign(stop,{clear,wet,forecast})
 }
 const special=[
  [56,'Смена лидера','pass','Смена лидера. Братья приветствуют друг друга ударом кулак в кулак.'],
  [64,'Встретились на тропе','hello','Приветствие на открытом участке, когда оба в поле зрения.'],
  [63,'Снегопад','snow','На склоне заметает следы. Держимся ближе друг к другу.'],
  [93,'Северное сияние','aurora','Вид с хребта в ясную зимнюю ночь.'],
  [93,'Звездопад','meteor','Над перевалом видны падающие звёзды.'],
  [10,'Тёплые окна','cabin','Вечер у избы. Над трубой тянется дым.'],
  [84,'На смотровой','lookout','Со смотровой видна вся долина.']
 ].map(([p,title,kind,note],i)=>({p,title,kind,note,i:i+stops.length,special:true}))
 const all=[...stops,...special]
 const match=p=>stops.find(o=>Math.abs(p-o.p)<.08)
 const onBridge=p=>(p>=6&&p<10)||(p>=35.8&&p<50)
 const exposed=e=>e[3]>.28||e[5]>.28||e[4]>.3
 const daylight=e=>!exposed(e)&&e[0]<.45
 const percent=(mass,start,goal)=>Math.max(0,Math.min(100,Math.round((start-mass)*100/(start-goal))))
 function change(from,to){
   const old=from[0]-from[1],now=to[0]-to[1],id=now>0?0:1
   const overtake=old*now<0&&to[id]>from[id]?id:-1
   const u=overtake<0?0:old/(old-now)
   const meet=from[0]+u*(to[0]-from[0])
   return {from:from.slice(),to:to.slice(),overtake,meet}
 }
 function history(weights,start,goal,main){
    const paths=weights.map((w,i)=>w.map(x=>percent(x,start[i],goal[i])))
    const pair=paths.map(a=>a.at(-1)),before=paths.map(a=>a.at(-2)??a.at(-1))
    const marks=[...main,...stops.map(o=>o.p)].sort((a,b)=>a-b)
    const journal=marks.map(p=>{
      const dates=paths.map(path=>path.findIndex(v=>v>=p))
      const results=dates.map((d,i)=>d<0?null:weights[i][d])
      const together=dates.includes(-1)?-1:Math.max(...dates)
      return {p,dates,results,together,j:main.indexOf(p),stop:match(p)}
    })
    return {pair,before,paths,journal,photos:journal.filter(m=>m.j>=0&&m.together>=0),motion:change(before,pair)}
 }
 // A separate high-water mark prevents slider previews and repeat weigh-ins from earning anything.
 function arrivals(before,after){
   return stops.flatMap(o=>{
     const id=after.findIndex((v,i)=>before[i]<o.p&&v>=o.p)
     return id<0?[]:[{o,id,both:after.every(v=>v>=o.p)}]
   })
 }
 function situation(o,e){
  if(o.special)return o.note
  if(exposed(e))return o.forecast
  if(e[0]>=.45){
    return ({
      19:'В темноте прислушиваемся к лесу.',
      30:'Внизу в темноте шумит водопад.',
      56:'Белки спят в кронах кедров.',
      81:'На озере мерцают огни приюта.',
      84:'С открытого склона хорошо видно небо.',
      93:'Внизу зажигаются огни.'
    })[o.p]||o.note
  }
  return o.note
 }
 function frame(A,pair,theme,ratio,center,close=false){
    const members=A.cast(pair,theme).filter(a=>theme.only==null||theme.only===a.id)
    const feature=theme.feature,o=feature||match(pair[theme.only??0])
    const sky=o?.kind==='aurora'||o?.kind==='meteor'
    const left=Math.min(...members.map(a=>a.x-a.h*.25)),right=Math.max(...members.map(a=>a.x+a.h*.25))
    const y0=Math.min(...members.map(a=>a.y-a.h)),y1=Math.max(...members.map(a=>a.y))
    const h=y1-y0,height=Math.max(...members.map(a=>a.h))
    let x=(left+right)/2,y=(y0+y1)/2
    let w=Math.max(close?173:215,height*(close?2.06:2.75),h*(center<.34?3.13:2.34)/ratio,(right-left)*1.32)
    if(o?.prop){
      const [,px,,pw]=o.prop
      const l=Math.min(left,px-pw/2),r=Math.max(right,px+pw/2)
      x=(l+r)/2;w=Math.max(w,(r-l)*(close?1.13:1.42))
    }else if(o?.kind==='view'||o?.kind==='photo'||o?.kind==='lookout'){
      if(!close){
        const edge=o.p===30?10:o.p>90?125:80
        w=Math.min(724,Math.max(w,right-edge+103))
        x=right+62-w*.5
      }else x-=w*.085
    }
    if(o?.kind==='cross'&&!close){
      const angle={8:[395,495],36:[448,468],39:[433,325],42:[354,503],45:[238,426],48:[215,263]}[o.p]
      if(angle){x=angle[0];w=Math.max(w,angle[1])}
    }
    if(o?.kind==='squirrel'&&daylight(theme.env)){x=220;y=730;w=close?165:235}
    if(o?.kind==='pass'){x=228;y=718;w=close?Math.max(148,205/ratio):266}
    if(o?.kind==='cabin'){
       x=close?175:190;y=theme.only==null?1723:1738
       w=close?Math.max(theme.only==null?220:190,290/ratio):431
    }
    if(close&&A.togetherAt(pair,theme)){
      w=Math.max(138,height*1.68,h*2.35/ratio)
      x=(left+right)*.5
    }
    if(o?.p===16&&close){
       if(theme.only!=null){w=Math.max(210,h*2.88/ratio);x=583;y=1507}
       else {x=567;y=1530;w=Math.max(251,h*2.27/ratio)}
    }
    if(o?.p===39&&close){
       x=(left+right)/2-7
       w=Math.max(theme.only==null?169:145,h*2.5/ratio)
    }
    if(sky){x=328;y=151;w=650}
    w=Math.min(724,w)
    const v=w*ratio
    return {x:Math.min(724-w/2,Math.max(w/2,x)),w,y:Math.max(v*.5-184,y+v*(.5-center))}
 }
 return {frame,stops,all,major,night,match,onBridge,exposed,daylight,change,history,arrivals,situation}
})()
if(typeof module!=='undefined')module.exports=Trail
