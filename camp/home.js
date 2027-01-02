/* Dashboard UI. Reads the authenticated snapshot and the existing story cache.
   No personal data is saved by this module or sent to the weather service. */
const Camp = (() => {
  'use strict';
  const H = CampHistory;
  const symbols = {
    upRight:'M6 18 18 6M6 6h12v12', left:'M15 5l-7 7 7 7', more:'M9 5l7 7-7 7',
    lantern:'M8 5a4 4 0 0 1 8 0M6 8h12l-2-3H8ZM8 8l-1 10h10L16 8m-9 10-2 3h14l-2-3M12 12v3',
    bridge:'M2 20V6m20 14V6M2 10q10 6 20 0M2 7q10 6 20 0M8 12v5m8-5v5M1 20q11-5 22 0',
    house:'M3 10 12 3l9 7v11h-7v-8h-4v8H3ZM16 6V3h3v6',
    rain:'M6 15a5 5 0 1 1 2-10 7 7 0 0 1 12 5 3 3 0 0 1-1 5M9 15l-2 5m7-5-2 5m7-5-2 5',
    check:'M5 12l5 5L20 6',
    mount:'M2 20 9 5l5 10 3-5 5 10ZM6 12l3 2 2-3',
    stats:'M4 4V20H21M7 14L11 10L14 12L21 5',
    timer:'M12 5A8 8 0 1 0 12.01 5M10 2H14M12 5V2M18 7L20 5M12 13L16 10',
    trophy:'M6 3H18V9C18 17 6 17 6 9ZM6 5H2Q2 12 8 12M18 5H22Q22 12 16 12M12 15V20M7 21H17',
    flame:'M12 22C5 22 2 15 7 9Q7 12 10 12Q8 8 13 2Q14 7 18 10C23 17 17 22 12 22ZM11 21Q8 18 13 14Q16 18 13 21',
    bar:'M2 10V14M5 6V18M8 8V16M8 12H16M16 8V16M19 6V18M22 10V14',
    calendar:'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5M8 3V7M16 3V7M3 10H21M8 14H9M12 14H13M16 14H17M8 17H9M12 17H13',
    list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',
    moon:'M20 15.4A9 9 0 0 1 9 3A9.2 9.2 0 1 0 20 15.4ZM17 3V9M14 6H20',
    sun:'M12 7A5 5 0 1 0 12.01 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
    snow:'M12 2V22M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3'
  };
  const icon = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
  const periods = [[7,'7 дн'],[14,'14 дн'],[30,'30 дн'],[90,'90 дн'],[180,'180 дн'],[365,'365 дн'],[0,'Всё']];
  let pane = 'camp', backTo = 'camp', range = 14, today, uid, u, rows, series, goal, start;
  let month, selected, focused, request = 0, weather, watcher;
  let pointerX = null;
  let mode='feed', feedEnd=null, events=new Map();
  const text = (id, value) => { $(id).textContent = value; };
  const hide = (id, value) => $(id).classList.toggle('hidden', !!value);
  const kg = v => fmt(v) + ' кг';
  const days = n => n+' '+plural(n,'день','дня','дней');
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + kg(Math.abs(n));
  const when = (d, options={day:'numeric', month:'long'}) =>
    new Date(d * H.MS).toLocaleDateString('ru-RU',{timeZone:'UTC', ...options}).replace(/\.$/,'');
  const upper = s => s[0].toUpperCase()+s.slice(1);
  function largeWeight(id,n) {
    const el=$(id), unit=document.createElement('small');
    el.textContent=fmt(n)+' ';
    unit.textContent='кг';el.append(unit);
    el.classList.toggle('long',fmt(n).length>=6);
  }
  function delta(r) {
    if (r.delta === null) return 'Первый замер';
    return signed(r.delta) + (r.gap === 1 ? ' за сутки' : ' за '+days(r.gap));
  }
  function sheet(title, desc, info, note) {
    safeHaptic('light');
    text('sTitle',title); text('sDesc',desc); text('sNote',note);
    hide('sNote',!note); $('sLane').parentElement.classList.add('hidden');
    const list = $('sList');
    list.replaceChildren();
    list.scrollTop=0;
    for (const [label, value] of info) {
      const dt=document.createElement('dt'), dd=document.createElement('dd');
      dt.textContent=label; dd.textContent=value; list.append(dt,dd);
    }
    $('sheet').classList.add('open'); $('sheetBack').classList.add('open');
    navPush(closeMedalSheet);
  }
  // One month plus adjacent days covers a week over New Year. Keep private reviews
  // in memory and discard the cache whenever the dashboard snapshot is replaced.
  const activityCache=new WeakMap();
  function activityFor(profile,key) {
    if(!activityCache.has(profile))activityCache.set(profile,new Map());
    const cache=activityCache.get(profile),old=cache.get(key);
    if(old && Date.now()-old.time<150000 && old.day===today)return old.promise;
    const uid=String(profile.id??activeUserId);
    const task=fetch(dataUrl()+'&action=activity&uid='+encodeURIComponent(uid)+'&month='+key)
      .then(r=>r.json()).then(data=>{
        if(data.month!==key||!Array.isArray(data.days))throw Error('activity');
        const first=Date.parse(data.first+'T00:00:00Z')/H.MS;
        if(Number.isInteger(first))earliestActivity.set(profile,first);
        return {items:H.dayMap(data),first:data.first,asOf:data.asOf};
      }).catch(async()=>{
        cache.delete(key);
        const first=H.first(key),last=H.first(H.shift(key,1))-1;
        const keys=H.reportMonths(first-6,last+6,today);
        const reports=await Promise.all(keys.map(k=>{
          const report=stFetch(profile,k);
          return report.p.catch(()=>report.s);
        }));
        const items=H.activity(reports);
        for(const report of reports)for(const w of report?.weeks||[]){
          const detailed=new Map();
          for(const sport of w.list||[]){
            const d=H.day(Date.parse(sport.at));
            if(!detailed.has(d))detailed.set(d,[]);
            detailed.get(d).push(sport);
          }
          for(const [d,workouts] of detailed)if(items.has(d))items.get(d).workouts=workouts;
        }
        const status=reports.some(r=>!r)?'Часть данных недоступна':'Сон и тренировки по '+when(H.monday(today)-1);
        return {items,status};
      });
    cache.set(key,{time:Date.now(),day:today,promise:task});
    return task;
  }
  function el(tag,cl,label) {
    const node=document.createElement(tag);node.className=cl;
    if(label!=null)node.textContent=label;
    return node;
  }
  function action(label,fn,cl='option'){
    const b=el('button',cl,label);b.type='button';b.onclick=fn;return b;
  }
  function appendAction(title,fn){
    const b=action(title,()=>{closeMedalSheet();fn();});
    b.insertAdjacentHTML('beforeend',icon('more'));$('sheetExtras').append(b);
  }
  function medProgress(m){
    const d=m?.detail;
    if(d?.kind==='count'&&d.need>d.have){
      const n=H.round(d.need-d.have);
      return 'Ещё '+fmt(n)+(d.units?.length?' '+plural(n,...d.units):'');
    }
    if(d?.kind==='weight' && +d.current && +d.target)return 'До отметки '+kg(d.target);
    return m?.progressText||'';
  }
  function togetherMedals(){
    return H.teamBadges(Object.values(globalData).map(p=>H.daily(p?.entries,today)),today);
  }
  function earnedOn(d,team=togetherMedals()){
    return (u.medals?.catalog||[]).concat(team).filter(m=>m.status==='earned'&&m.date===H.iso(d));
  }
  function daySheet(d,e) {
    const row=rows.find(v=>v.d===d),details=[];
    if(row) {
      details.push(['Вес',kg(row.weight)]);
      if(row.delta!=null)details.push([row.gap===1?'За сутки':'За '+days(row.gap),signed(row.delta)]);
    }
    if(e?.sleep)details.push(['Сон',stMin(e.sleep)]);
    const medals=earnedOn(d);
    const comment=row?.gap>1?'Предыдущий замер — '+when(row.d-row.gap):'';
    sheet(upper(when(d,{weekday:'long',day:'numeric',month:'long'})),
      (u.name||'Участник')+(row?'':' · без замера'),details,comment);
    if(row)appendAction('Показать на графике',()=>{
      focused=d;plotEnd=d<today-(range||Infinity)+1?d:today;
      go('plot','diary');
    });
    for(const w of e?.workouts||[])appendAction([upper(w.sport||'Тренировка'),workoutInfo(w)].filter(Boolean).join(' · '),()=>workoutSheet(w,d,()=>daySheet(d,e)));
    for(const medal of medals)appendAction('Медаль · '+medal.title,()=>openCoin(medal));
  }
  function workoutSheet(w,d,fromDay){
    sheet('Тренировка',u.name+' · '+when(d),[],'');
    if(w.sport||w.km||w.min)$('sheetExtras').insertAdjacentHTML('beforeend',stWoCard(w));
    else $('sheetExtras').append(el('p','sync-note','Занятие учтено. Других данных о нём нет.'));
    if(fromDay)appendAction('Вернуться к записи дня',fromDay);
    else appendAction('Открыть в дневнике',()=>showDate(d));
  }
  function showDate(d){
    if(!$('reviewPane').hidden)closeReview();
    selected=d;month=H.month(d);feedEnd=d;mode='month';go('diary');
    requestAnimationFrame(()=>$('dateSummary').scrollIntoView({block:'nearest'}));
  }
  let sportTab='workouts',sportDay=null,recordSport='',plotEnd=null;
  let activeKind='',metric='pace';
  function sportStats(box,daysIn,data,ym){
    if(data.status)box.append(el('p','sync-note',data.status));
    const kinds=[...new Set(daysIn.map(x=>x.w.sport||'тренировка'))];
    if(!kinds.length){
      box.append(el('p','blank','За выбранный месяц нет доступных тренировок.'));return;
    }
    const kind=kinds.includes(activeKind)?activeKind:kinds[0];
    const stats=H.sportSummary(daysIn,kind),{points,km,minutes,pace,pulse}=stats;
    const selectors=el('div','filter-strip');
    for(const k of kinds){
      const b=action(upper(k),()=>{activeKind=k;metric='pace';paintSports()},'filter');
      b.setAttribute('aria-pressed',String(k===kind));selectors.append(b)
    }
    box.append(selectors);
    const picked=selectors.querySelector('[aria-pressed=true]');
    selectors.scrollLeft=Math.max(0,picked.offsetLeft-selectors.offsetLeft-30);
    const quick=el('section','sport-hero stats-hero'),meta=stSport(kind);
    quick.style.setProperty('--swatch',meta.c);
    quick.innerHTML=WC_SILK;
    const length=v=>stats.swim?Math.round(v*1000)+' м':fmt(+v.toFixed(2))+' км';
    function field(caption,value){
      const cell=el('div','');cell.append(el('span','',caption),el('b','',value));quick.append(cell)
    }
    field('Занятия',points.length);
    if(km)field('Дистанция',length(km));
    if(minutes)field('Время',Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')+' ч');
    box.append(quick);
    const rate=v=>stats.bike?fmt(+v.toFixed(1))+' км/ч':wcMmss(Math.round(v))+' '+stats.unit;
    const measures=[
      ['pace',stats.bike?'Скорость':'Темп',rate,pace,'Только занятия с дистанцией и временем. Среднее рассчитано по их суммарной дистанции и времени.'],
      ['pulse','Пульс',v=>Math.round(v)+' уд/мин',pulse,'Среднее по тренировкам с данными о пульсе. Каждая тренировка имеет одинаковый вес.'],
      ['distance','Дистанция',length,km,'Сумма дистанций за месяц.'],
      ['duration','Время',v=>stMin(Math.round(v)),minutes,'Сумма длительностей за месяц.']
    ].filter(x=>x[3]);
    if(measures.length){
      const [m,name,format,val,note]=measures.find(a=>a[0]===metric)||measures[0];
      const chart=el('section','activity-chart');
      const options=el('div','stat-switch');
      for(const [k,n] of measures){
        const b=action(n,()=>{metric=k;paintSports()},'');
        b.setAttribute('aria-pressed',String(k===m));options.append(b)
      }
      chart.append(options);
      const samples=points.filter(p=>p[m]!=null);
      const range=el('div','stat-head'),prefix=m==='pace'||m==='pulse'?'В среднем':'Всего';
      range.append(el('b','',format(val)),el('span','',prefix+' · '+samples.length+' из '+points.length));
      chart.append(range);
      const shown=samples.slice(-24),raw=shown.map(x=>x[m]),lo=Math.min(...raw),hi=Math.max(...raw);
      if(shown.length>=2){
        const W=330,Ht=113,delta=hi-lo;
        const x=i=>14+302*i/(raw.length-1),y=n=>delta?13+66*(hi-n)/delta:46;
        const path=raw.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ');
        const indexes=Array.from(new Set([0,Math.floor((raw.length-1)/2),raw.length-1]));
        const chartline=el('div','spark');
        chartline.innerHTML=`<svg viewBox="0 0 ${W} ${Ht}" aria-hidden="true">
        <path d="M14 13H316 M14 46H316 M14 79H316" stroke="var(--cp-rule)" stroke-dasharray="4 4"/>
        <path d="${path} L316 88 H14Z" fill="var(--cp-teal)" opacity=".08"/>
        <path d="${path}" fill="none" stroke="var(--cp-teal)" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
        ${raw.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="4" fill="var(--cp-teal)" stroke="var(--cp-panel)" stroke-width="1.5"/>').join('')}
        ${indexes.map((i,n)=>'<text x="'+(i===0?4:i===raw.length-1?326:x(i))+'" y="106" font-size="12" fill="var(--cp-soft)" text-anchor="'+(i===0?'start':i===raw.length-1?'end':'middle')+'">'+H.iso(shown[i].day).slice(5).split('-').reverse().join('.')+'</text>').join('')}</svg>`;
        const slider=el('input','');slider.type='range';slider.min=0;slider.max=raw.length-1;slider.value=raw.length-1;
        slider.setAttribute('aria-label','Выбор тренировки');
        chartline.append(slider);
        const point=action('',()=>{const p=shown[+slider.value];workoutSheet(p.w,p.day)},'stat-point');
        const pick=()=>{
          const i=+slider.value,p=shown[i];
          chartline.querySelectorAll('circle').forEach((c,j)=>c.setAttribute('r',j===i?6.8:4));
          const value=when(p.day,{day:'numeric',month:'short'})+' · '+format(p[m]);
          slider.setAttribute('aria-valuetext',value);
          point.textContent=value;point.insertAdjacentHTML('beforeend',icon('more'));
        };
        slider.oninput=pick;pick();chart.append(chartline,point);
      }else chart.append(el('p','sync-note','График появится со вторым значением.'));
      const info=el('details','mini-more');info.append(el('summary','','Как считается'),el('p','',note+' На графике точки идут по порядку тренировок, без пустых дней.'+(samples.length>24?' Показаны последние 24 значения.':'')+(m==='pace'&&!stats.bike?' Чем меньше время на дистанцию, тем быстрее темп.':'')));
      chart.append(info);box.append(chart);
      box.append(el('h3','week-tag','По тренировкам'));
      for(const p of points.slice().reverse()){
        const row=action('',()=>workoutSheet(p.w,p.day),'stats-item');
        row.append(el('span','',when(p.day,{weekday:'short',day:'numeric',month:'short'})),el('b','',p[m]?format(p[m]):'—'));
        row.insertAdjacentHTML('beforeend',icon('more'));box.append(row)
      }
    }else box.append(el('p','blank','Есть записи без числовых показателей. Подробности — во вкладке «Тренировки».'));
  }
  function compareWeeks(end){
    const {windows,delta}=H.weighWeeks(rows,end);
    const list=windows.map(v=>[journalRange(v.from,v.to),v.n?kg(+v.mean.toFixed(2))+' · '+v.n+' из 7':'Нет замеров']);
    sheet('Средний вес',delta==null?'Две недели':delta===0?'Среднее не изменилось':signed(delta)+' к предыдущим семи дням',list,
      'Сравниваем два отрезка по семь дней. На каждый день берём последний замер.'+(delta===null?' Для сравнения нужны хотя бы два дня с замерами в каждом отрезке.':' Пропуски не заполняем.'));
    appendAction('Все замеры и пропуски',showReadings);
  }


  function paintSports(){
    const id=++request,isRecord=sportTab==='records';
    $('sportList').setAttribute('aria-pressed',String(sportTab==='workouts'));
    $('sportStats').setAttribute('aria-pressed',String(sportTab==='stats'));
    $('sportRecords').setAttribute('aria-pressed',String(isRecord));
    $('recList').hidden=!isRecord;
    const box=$('sportBody');box.replaceChildren();
    if(isRecord)return records();
    const d=sportDay??today,ym=H.month(d);
    const title=upper(when(H.first(ym),{month:'long',year:'numeric'}).replace(/\s+г$/,''));
    const prevYM=H.shift(ym,-1), nextYM=H.shift(ym,1);
    const head=el('div','range-head');
    const change=k=>{sportDay=H.first(k);paintSports();};
    const prev=action('',()=>change(prevYM),'round-arrow'),next=action('',()=>change(nextYM),'round-arrow');
    prev.innerHTML=icon('left');next.innerHTML=icon('more');
    prev.setAttribute('aria-label','Предыдущий месяц');next.setAttribute('aria-label','Следующий месяц');
    next.disabled=ym>=H.month(today);
    head.append(el('h2','',title),prev,next);box.append(head);
    if(ym!==H.month(today))box.append(action(sportTab==='stats'?'К текущему месяцу':'К текущей неделе',()=>{sportDay=today;paintSports()},'this-week'));
    const content=el('div','sport-cards');
    content.append(el('div','blank','Загружаем тренировки…'));box.append(content);
    activityFor(u,ym).then(data=>{
      if(id!==request||pane!=='sport')return;
      content.replaceChildren();
      prev.disabled=ym<=(data.first?.slice(0,7)||'2020-01');
      const all=[...data.items].sort((a,b)=>b[0]-a[0]).flatMap(([day,v])=>v.workouts.slice().reverse().map(w=>({day,w})));
      const current=ym===H.month(today), daysIn=all.filter(a=>H.month(a.day)===ym);
      if(sportTab==='stats')return sportStats(content,daysIn,data,ym);
      const subset=current?all.filter(x=>x.day>=H.monday(today)&&x.day<=today):daysIn;
      const n=current&&data.status?u.medals?.stats?.workoutsWeek:subset.length;
      const mins=Math.round(subset.reduce((s,x)=>s+(+x.w.min||0),0)),km=subset.reduce((s,x)=>s+(+x.w.km||0),0);
      const hero=el('div','sport-hero');
      const sub=current?'Эта неделя':'За месяц';
      hero.innerHTML=WC_SILK+'<div><span>'+sub+'</span><b>'+(n??'—')+(current?' <small>из 3</small>':' <small>занятий</small>')+'</b></div>'+
        (km?'<div><span>Дистанция</span><b>'+fmt(+km.toFixed(2))+' <small>км</small></b></div>':'')+
        (mins?'<div><span>Время</span><b>'+Math.floor(mins/60)+':'+String(Math.round(mins%60)).padStart(2,'0')+' <small>ч</small></b></div>':'');
      content.append(hero);
      if(data.status)content.append(el('p','sync-note',data.status));
      const shown=current?all.filter(x=>x.day>=Math.min(H.monday(today),H.first(ym))):daysIn;
      let group='';
      for(const {day,w} of shown){
        const label=current&&day>=H.monday(today)?'Эта неделя':journalRange(H.monday(day),H.monday(day)+6);
        if(label!==group){group=label;content.append(el('h3','week-tag',label));}
        const b=action('',()=>workoutSheet(w,day),'sport-row');
        const meta=stSport(w.sport||'тренировка');
        b.style.setProperty('--swatch',meta.c);
        b.innerHTML='<i>'+stIcon(meta.ic)+'</i><span><b>'+esc(upper(w.sport||'Тренировка'))+'</b><small>'+when(day,{weekday:'short',day:'numeric',month:'short'})+(w.review?' · разбор тренера':'')+'</small></span><strong>'+esc(w.km?fmt(+w.km)+' км':w.min?stMin(+w.min):'')+'<small>'+(w.km&&w.min?stMin(w.min):'')+'</small></strong>'+icon('more');
        content.append(b);
      }
      if(!shown.length)content.append(el('p','blank',data.status?'За этот месяц пока нет загруженных занятий.':'Здесь появятся тренировки из Strava и сообщения, которые ты отправишь боту.'));
      const synced=data.asOf?new Date(data.asOf).toLocaleTimeString('ru-RU',{timeZone:'Asia/Novokuznetsk',hour:'2-digit',minute:'2-digit'}):'';
      if(synced)content.append(el('div','sync-note','Обновлено в '+synced+' · Кемерово'));
      const note=el('details','mini-more');note.append(el('summary','','Как считается неделя'),el('p','','С понедельника по воскресенье. Три тренировки дают «Активную неделю». Всего занятий · '+(u.medals?.stats?.workoutsTotal??'—')));content.append(note);
    });
  }
  function records(){
    const list=$('recList'), all=u.records||[];
    list.replaceChildren();list.onclick=null;
    if(!all.length){list.append(el('p','blank','Здесь появятся рекорды, когда у тренировки будут время и дистанция.'));return;}
    const fresh=r=>[...r.dist||[],r.longKm,r.longMin,r.pace,r.climb,r.elev].some(x=>x?.d&&recNew(x.d));
    const sorted=all.slice().sort((a,b)=>Number(fresh(b))-Number(fresh(a)));
    const sports=el('div','filter-strip');
    const active=all.some(r=>r.sport===recordSport)?recordSport:'';
    if(sorted.length>1){
      for(const k of ['',...sorted.map(r=>r.sport)]){
        const b=action(k?upper(k):'Все',()=>{recordSport=k;records()},'filter');
        b.setAttribute('aria-pressed',String(k===active));sports.append(b);
      }
      list.append(sports);
    }
    for(const r of sorted)if(!active||active===r.sport)list.insertAdjacentHTML('beforeend',recCard(r,all.indexOf(r)));
    list.append(el('div','sync-note','≈ по среднему темпу · нажми на время для подробностей'));
    list.onclick=async e=>{
      const c=e.target.closest('.rec-c[data-j]');if(!c)return;
      const card=c.closest('.rec-card'),dest=card.querySelector('.rec-src'),open=!c.classList.contains('on');
      card.querySelectorAll('.rec-c.on').forEach(b=>b.classList.remove('on'));
      dest.replaceChildren(); if(!open)return;
      c.classList.add('on');
      const r=all[+c.dataset.i],x=r.dist[+c.dataset.j],f=x.from;
      const desc=(x.split?'По отрезкам':f?.km>x.km+.005?'Оценка по среднему темпу':'По всей дистанции')+' · '+recDay(x.d)+(f?' · '+workoutInfo(f):'');
      dest.append(el('span','',desc));
      if(c.classList.contains('new'))openRecFlash(r,x,desc);
      const d=Date.parse(x.d+'T00:00:00Z')/H.MS;
      const result=await activityFor(u,H.month(d));
      if(!c.isConnected||!c.classList.contains('on'))return;
      const matches=(result.items.get(d)?.workouts||[]).filter(t=>t.sport===r.sport && (!f||Math.abs(t.km-f.km)<.055&&Math.abs(t.min-f.min)<1));
      const w=matches.length===1?matches[0]:null;
      dest.append(action(w?'Открыть тренировку →':'Открыть день →',()=>w?workoutSheet(w,d):showDate(d),'rec-open'));
      if(dest.getBoundingClientRect().bottom>$('cpNav').getBoundingClientRect().top)dest.scrollIntoView({block:'center'});
    };
  }
  let awardFilter='Все';
  function awardTools(profile){
    const box=$('awardTools'),catalog=profile.medals?.catalog||[];
    box.replaceChildren();
    const toggle=$('userTabs').cloneNode(true);toggle.id='awardUsers';toggle.setAttribute('aria-label','Чьи награды');
    [...toggle.children].forEach((b,i)=>b.onclick=()=>{
      const key=Object.keys(globalData)[i]; if(String(key)===activeUserId)return;
      closeAchScreen();selectUser(key);openAchScreen();
    });
    if(Object.keys(globalData).length>1)box.append(toggle);
    const team=togetherMedals();
    if(!team.length&&awardFilter==='Вдвоём')awardFilter='Все';
    $('achSections').hidden=false;
    if(!catalog.length&&!team.length){box.append(el('p','blank','Пока нет наград. Отправь первый замер боту, чтобы начать.'));return;}
    const next=catalog.filter(m=>m.status==='next'&&!m.hidden).sort((a,b)=>(b.progress||0)-(a.progress||0)).slice(0,2);
    const focus=el('div','medal-focus');
    for(const m of next){
      const b=action('',()=>openMedalSheet(m),'next-medal');
      b.innerHTML=WC_SILK+'<strong>'+esc(m.title)+'</strong><span>'+esc(medProgress(m)||'Условия получения')+'</span><i><em style="width:'+Math.min(100,Math.max(0,100*m.progress||0))+'%"></em></i>';
      focus.append(b);
    }
    if(next.length)box.append(focus);
    const filters=el('div','filter-strip');box.append(filters);
    const fresh=el('section','recent-shelf');
    const recent=catalog.filter(m=>m.date&&m.status==='earned').sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3);
    const teamBox=el('section','team-awards');
    function preview(m){
      const b=action('',()=>m.status==='earned'?openCoin(m):sheet(m.title,m.desc,[['Серия сейчас',days(m.current)],['Рекорд вдвоём',days(m.best)]],'Ещё '+days(m.n-m.current)+' подряд вдвоём.'),'award-small');
      const art=el('span','');art.innerHTML=medalPic(m);b.append(art,el('b','',m.title));
      b.append(el('small','',m.date?dayMonth(m.date):m.current+' из '+m.n+' дн.'));
      return b;
    }
    if(recent.length){
      fresh.append(el('h3','','Последние награды'));
      const grid=el('div','award-gallery');for(const m of recent)grid.append(preview(m));
      fresh.append(grid);box.append(fresh);
    }
    if(team.length){
      teamBox.append(el('h3','','Серия вдвоём'),el('p','','Дни, когда вы оба записали вес подряд. Открытые медали остаются после пропуска.'));
      const grid=el('div','award-gallery');
      for(const m of team)grid.append(preview(m));
      teamBox.append(grid);box.append(teamBox);
    }

    function apply(){
      for(const b of filters.children)b.setAttribute('aria-pressed',String(b.textContent===awardFilter));
      let n=0;
      for(const section of $('achSections').children){
        for(const b of section.querySelectorAll('.m-tile')){
          b.hidden=awardFilter!=='Все'&&b.$m?.status!==(awardFilter==='Получены'?'earned':'next');
          if(!b.hidden)n++;
        }
        section.hidden=!section.querySelector('.m-tile:not([hidden])');
      }
      focus.hidden=awardFilter!=='Все';
      fresh.hidden=awardFilter!=='Все';
      teamBox.hidden=awardFilter!=='Вдвоём';toggle.hidden=awardFilter==='Вдвоём';
      $('achSections').hidden=awardFilter==='Вдвоём';
      $('achScreenCount').textContent=awardFilter==='Вдвоём'?
       team.filter(m=>m.date).length+' из '+team.length:catalog.length?catalog.filter(m=>m.status==='earned').length+' из '+catalog.length:'';
      hide('medalEmpty',n>0||awardFilter==='Вдвоём');
    }
    const empty=el('p','blank','Здесь пока нет медалей.');empty.id='medalEmpty';box.append(empty);
    for(const k of ['Все','Получены','В процессе',...(team.length?['Вдвоём']:[])])filters.append(action(k,()=>{awardFilter=k;apply()},'filter'));
    apply();
  }
  let reviewAnchor=null, reviewMode='week', reviewToken=0;
  function closeReview(){
    ++reviewToken;$('reviewPane').hidden=true;$('reviewPane').replaceChildren();navForget(closeReview);
    document.body.classList.remove('review-open');
  }
  function review(){
    reviewAnchor=mode==='month'?selected:Math.min(feedEnd,H.monday(today)-1);
    reviewMode=mode==='month'?'month':'week';
    $('reviewPane').hidden=false;document.body.classList.add('review-open');
    navPush(closeReview);paintReview();
  }
  async function paintReview(){
    const id=++reviewToken, box=$('reviewPane'), week=reviewMode==='week',profile=u;
    const start=week?H.monday(reviewAnchor):H.first(H.month(reviewAnchor));
    const end=week?start+6:H.first(H.shift(H.month(start),1))-1;
    const ym=H.month(end), done=end<today;
    const name=week?journalRange(start,end):upper(when(start,{month:'long',year:'numeric'}).replace(/\s+г$/,''));
    const readings=rows.filter(r=>r.d>=start&&r.d<=end),previous=rows.filter(r=>r.d<start).at(-1)||readings[0];
    const change=readings.length?H.round(readings.at(-1).weight-previous.weight):null;
    box.innerHTML='<header><button class="round-arrow" aria-label="Назад">'+icon('left')+'</button><h2>Итоги</h2><span>'+esc(profile.name||'')+'</span></header>';
    box.querySelector('button').onclick=closeReview;
    box.scrollTop=0;
    const switcher=el('div','review-modes');
    for(const [k,n] of [['week','Неделя'],['month','Месяц']]){
      const b=action(n,()=>{if(k!==reviewMode){reviewMode=k;paintReview()}},'');
      b.setAttribute('aria-pressed',String(k===reviewMode));switcher.append(b);
    }
    const nav=el('div','range-head'), move=n=>{
      reviewAnchor=week?start+n*7:H.first(H.shift(ym,n));paintReview();
    };
    for(const n of [-1,1]){
      const b=action('',()=>move(n),'round-arrow');b.innerHTML=icon(n===-1?'left':'more');
      b.setAttribute('aria-label',n===-1?'Раньше':'Позже');
      b.disabled=n===1?end>=today:start<=firstActivity();
      nav.append(b);
    }
    nav.prepend(el('h3','',name));
    const hero=el('section','results-hero');
    hero.innerHTML=WC_SILK+'<div><span>Изменение веса</span><strong>'+(change===null?'Нет замеров':signed(change))+'</strong></div><div><span>Дней с замером</span><strong>'+readings.length+' <small>из '+(Math.min(today,end)-start+1)+'</small></strong></div>';
    const coach=el('section','coach-summary'),grid=el('div','review-stats'),other=el('div','review-other');
    coach.append(el('h3','','Вывод тренера'),el('p','',done?'Загружаем отчёт…':'Отчёт появится после завершения '+(week?'недели.':'месяца.')));
    box.append(switcher,nav,hero,coach,grid,other);
    const story=done?stFetch(profile,ym):null;
    const [report,data]=await Promise.all([story?.p.catch(()=>story.s),activityFor(profile,ym)]);
    if(id!==reviewToken||box.hidden||profile!==u)return;
    const w=report?.weeks?.find(x=>x.from===H.iso(start));
    const phrase=week?w?.phrases:report?.phrases;
    const verdict=week?phrase?.verdict:phrase?.final||phrase?.cover;
    if(done)coach.querySelector('p').textContent=verdict||'Разбор пока недоступен. Сводка по записям — ниже.';
    if(phrase?.plan?.length && Array.isArray(phrase.plan)){
      const plan=el('details','mini-more');plan.append(el('summary','','План на неделю'));
      const list=el('ol','');for(const item of phrase.plan)list.append(el('li','',item));plan.append(list);coach.append(plan);
    }
    const entries=[...data.items].filter(([d])=>d>=start&&d<=end&&d<=today);
    const sessions=entries.flatMap(([day,v])=>v.workouts.map(w=>({day,w})));
    const km=sessions.reduce((a,x)=>a+Number(x.w.km||0),0);
    const sleep=entries.map(e=>e[1].sleep).filter(n=>n>0);
    const meds=(profile.medals?.catalog||[]).filter(m=>m.status==='earned'&&m.date>=H.iso(start)&&m.date<=H.iso(end));
    for(const [label,value] of [['Тренировки',data.status&&(!done||!sessions.length)?'—':sessions.length],['Дистанция',km?fmt(+km.toFixed(2))+' км':'—'],['Сон в среднем',sleep.length?stMin(Math.round(sleep.reduce((a,b)=>a+b)/sleep.length)):'—'],['Награды',meds.length]]){
      const metric=el('div','');metric.append(el('span','',label),el('b','',value));grid.append(metric);
    }
    if(data.status)other.append(el('p','sync-note',data.status));
    if(done&&(week?w:report?.summary)){
      const b=action('Смотреть сторис',()=>openStory(ym,week?H.iso(start):'month'),'option play-summary');
      b.insertAdjacentHTML('beforeend',icon('more'));other.append(b);
    }
    if(!week&&readings.length&&goal){
      const last=H.progress(+profile.start||rows[0].weight,profile.target,readings.at(-1).weight);
      other.append(el('p','review-progress',(done?'К концу периода · ':'Сейчас · ')+last.pct+'% · '+(last.reached?'Цель достигнута':'Осталось '+kg(last.left))));
    }
    if(!week){
      const weeks=el('details','mini-more');weeks.append(el('summary','','Недели месяца'));
      for(let d=H.monday(start);d<=end&&d<=today;d+=7){
        weeks.append(action(journalRange(d,d+6),()=>{reviewMode='week';reviewAnchor=Math.max(start,d);paintReview()}));
      }
      other.append(weeks);
    }
    if(sessions.length){
      const act=el('details','mini-more');act.append(el('summary','','Занятия за период'));
      for(const {day,w} of sessions)act.append(action(when(day,{day:'numeric',month:'short'})+' · '+upper(w.sport||'Тренировка')+' · '+workoutInfo(w),()=>workoutSheet(w,day)));
      other.append(act);
    }
  }

  function showStreaks() {
    const {pair,current,best,next} = series;
    const info=[['Личная серия',days(+(u.medals?.stats?.streak ?? H.streak(rows,today).current))]];
    const cutoff='Новый день начинается в 04:00 по Кемерову.';
    if(!pair){
      sheet('Серия замеров',u.name || 'Дневник',info,cutoff+' Пропуск дня начинает серию заново.');
      return;
    }
    const status=series.bothToday ? 'Сегодня оба записали вес' :
      series.checked.length ? 'Вес за сегодня · только '+series.checked[0] : 'Сегодня ещё нет замеров';
    info.push(['Общая серия',days(current)],['Рекорд вдвоём',days(best)]);

    const reward=next ? 'Ещё '+days(next.days-current)+' подряд вдвоём до открытия «'+next.title+'».' : 'Все улучшения открыты.';
    sheet('Серии замеров',status,info,reward+' '+cutoff);
    const more=el('details','mini-more');more.append(el('summary','','Как растёт лагерь'));
    for(const l of H.levels)more.append(el('p','',(best>=l.days?'✓ ':'')+l.title+' · '+days(l.days)));
    more.append(el('p','','Открытые улучшения сохраняются после пропуска.'));$('sheetExtras').append(more);
  }
  function paintLevel() {
    if(window.CampScene&&series&&weather)CampScene.update(weather,series,Object.values(globalData),today);
  }
  function climate(w) {
    weather = w;paintLevel();
    const night = w.stage==='Ночь', snow = w.env[5]>0, rain=w.env[3]>0;
    const sky=$('campSky');
    sky.dataset.light=night?'night':w.stage==='День'?'day':'dusk';
    sky.dataset.fall=snow?'snow':rain?'rain':'';
    sky.style.setProperty('--brightness', (night ? .84 : 1)-w.env[1]*.12);
    $('campWeather').querySelector('i').innerHTML = icon(snow?'snow':rain?'rain':night?'moon':'sun');
    text('campTemp',w.c ? Math.round(w.c.temperature_2m)+'°' : Kemerovo.clock(w.now));
    $('campWeather').setAttribute('aria-label','Погода в Кемерове. '+$('campTemp').textContent);
    if (today != null && today !== H.day(w.now) && globalData[activeUserId]) {
      selected = null; month = null;
      renderDashboard();
    }
  }
  function showWeather() {
    const w=weather;
    if (!w) return toast('Погода пока недоступна');
    sheet('Кемерово · '+Kemerovo.clock(Date.now()), w.stage+' · '+w.next,
      w.c ? [[w.description,Math.round(w.c.temperature_2m)+' °C'],['Ветер',fmt(w.c.wind_speed_10m)+' м/с']] : [],
      w.c ? 'Open-Meteo · '+Kemerovo.clock(w.c.time*1000) : w.pending ? 'Загружаем погоду…' : 'Нет свежих данных. Освещение меняется по времени Кемерова.');
    if (w.failed) watcher?.refresh(true);
  }
  function watch() {
    if (!watcher && window.Kemerovo) watcher=Kemerovo.watch(climate);
  }
  function syncNav() {
    const active=$('achScreen').classList.contains('open')?'awards':
      pane;
    $('cpNav').querySelectorAll('[data-go]').forEach(b=>{
      if (b.dataset.go===active) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
  }
  function selectTab(to) {
    if ($('achScreen').classList.contains('open')) {
      if(to==='awards')return;
      closeAchScreen();
    }
    if(to==='sport'&&pane!=='sport')sportTab='workouts';
    if(to==='awards')return openAchScreen();
    if(to!==pane)go(to);
  }
  function back() { go(pane==='plot' ? backTo : 'camp'); }
  function go(to, from = 'camp') {
    safeHaptic('selection');
    if (pane==='camp' && to!=='camp') navPush(back);
    if (to==='camp') navForget(back);
    pane=to; backTo=from;
    if(pane==='plot' && from!=='diary'){focused=null;plotEnd=today;}
    $('dashboard').dataset.pane=pane;
    syncNav();
    text('cpTitle',pane==='plot'?'График веса':pane==='sport'?'Спорт':'Дневник');
    window.scrollTo(0,0);
    renderPane();
  }
  function renderPane() {
    if (pane==='sport')paintSports();
    else if (pane==='diary') calendar();
    else if (pane==='plot') drawPlot();
    else summary();
  }
  function summary() {
    const last=rows.at(-1);
    if(!last)return;
    text('currWeightLabel',last.d===today?'Вес сегодня':'Последний замер · '+when(last.d,{day:'numeric',month:'short'}));
    const weight=$('currWeight');
    if (weight.textContent!==fmt(last.weight)) {
      weight.textContent=fmt(last.weight);
      if(!calm())weight.animate?.([{opacity:.7,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
    }
    text('campDelta',last.delta===null?'Первый замер':signed(last.delta));
    text('campInterval',last.delta===null?'':last.gap===1?'за сутки':'за '+days(last.gap));
    $('campDelta').classList.toggle('plus',last.delta>0);
    text('laneGoal',goal ? (goal.reached?'Цель достигнута · ':'Цель ')+kg(u.target) : 'Задай цель в боте');
    text('progressText',goal ? goal.pct+'%' : '—');
    text('goalLeft',goal && !goal.reached ? 'Осталось '+kg(goal.left) : '');
    $('campGoal').disabled=!goal;
    hide('ticks',!goal);
    $('ticks').style.setProperty('--k',(goal?.pct||0)/100);
    $('ticks').classList.toggle('in',intro && !calm());
    if (goal?.reached) goalStrands(u.target,last.weight);
  }
  // A solid segment means consecutive calendar days. A dashed bridge is a guide only.
  function paths(set,x,y,bottom) {
    let line='', bridges='', fill='', start=x(set[0]);
    set.forEach((r,i)=>{
      const p=set[i-1], point=x(r)+','+y(r), gap=p && r.d>p.d+1;
      if(gap){
        bridges+='M'+x(p)+','+y(p)+'L'+point;
        fill+='V'+bottom+'H'+start+'Z';
        start=x(r);
      }
      const step=(!i||gap?'M':'L')+point;
      line+=step;fill+=step;
    });
    fill+='V'+bottom+'H'+start+'Z';
    return {line,bridges,fill};
  }
  let withTrend=false;
  function showReadings(){
    const {set,missing,gaps,average,from,end}=H.windowFor(rows,range,plotEnd??today);
    const dates=(from,to)=>{
      const year=d=>H.iso(d).slice(0,4);
      const full=d=>when(d,{day:'numeric',month:'long',year:year(d)===year(today)?undefined:'numeric'});
      if(from===to)return full(from);
      return H.month(from)===H.month(to) ? Number(H.iso(from).slice(-2))+'–'+full(to) : full(from)+' — '+full(to);
    };
    const period=dates(from,end);
    const info=[['Замеров',set.length],['Средний вес',set.length?kg(average):'—']];
    if(missing){
      info.push(['Дней без замеров',missing]);
      if(gaps.length<=3)for(const g of gaps)info.push(['Без замера',dates(g.from,g.to)]);
    }
    sheet('Замеры',period,info,(gaps.some(g=>g.from>from&&g.to<end)?'Пунктир соединяет замеры с пропусками. ':'')+
      'В среднее входит последний замер каждого дня. Для тренда берём до семи последних замеров.');
  }
  function showGoal(){
    if(!goal)return;
    const now=rows.at(-1).weight;
    const info=[['На старте',kg(start)],['Последний замер',kg(now)],['Цель',kg(u.target)]];
    if(!goal.reached)info.push(['Осталось',kg(goal.left)]);
    sheet('Путь к цели',goal.reached?'Цель достигнута':goal.pct+'% пути',info,
      goal.reached?'':'Примерный прогноз по истории замеров · '+calculateGoalETA(rows,u.target,now));
  }
  function drawPlot() {
    const graph=$('cpGraph'), W=graph.clientWidth, height=graph.clientHeight;
    if(!W || !height || !rows.length)return;
    const {set,from,end}=H.windowFor(rows,range,plotEnd??today),a=set[0],b=set.at(-1);
    $('plotRange').textContent=journalRange(from,end);
    $('cpPeriods').querySelectorAll('button').forEach(btn=>{
      const extra=btn.dataset.range==='more',custom=[90,180,365].includes(range);
      if(extra)btn.textContent=custom?periods.find(p=>p[0]===range)[1]+' ▾':'Ещё ▾';
      btn.setAttribute('aria-pressed',String(extra?custom:+btn.dataset.range===range));
    });
    text('cpCoverage',set.length+' из '+(end-from+1)+' дн.');
    $('cpCoverage').classList.toggle('gaps',set.length<end-from+1);
    graph.onpointerdown=graph.onpointermove=graph.onkeydown=null;
    $('cpTrend').disabled=set.length<2;
    $('cpTrend').setAttribute('aria-checked',String(withTrend&&set.length>1));
    if(!a){
      focused=null;
      graph.innerHTML='<div class="blank">В этом периоде нет замеров.</div>';
      graph.removeAttribute('aria-valuenow');graph.removeAttribute('aria-valuetext');
      graph.setAttribute('aria-disabled','true');
      text('plotValue','—');text('plotLabel','Последний замер · '+when(rows.at(-1).d));text('plotDiff','');text('plotSpan','');
      text('cpAverage','Среднее —');text('openPlotDay','К последнему замеру →');
      $('openPlotDay').onclick=()=>{plotEnd=rows.at(-1).d;focused=plotEnd;drawPlot()};
      return;
    }
    graph.removeAttribute('aria-disabled');
    $('openPlotDay').onclick=()=>showDate(focused);
    if(withTrend&&set.length>1)$('plotRange').textContent+=' · тренд до 7 замеров';
    const {average,missing}=H.coverage(set), trend=withTrend && set.length>1;
    const values=trend ? set.flatMap(r=>[r.weight,r.trend]) : set.map(r=>r.weight);
    let min=Math.min(...values), max=Math.max(...values);
    if (max-min<.4) { min-=.2; max+=.2; }
    const base=10 ** Math.floor(Math.log10((max-min)/4));
    const tick=[1,2,2.5,5,10].map(v=>v*base).find(n=>n*4>=max-min) || 10*base;
    const lo=Math.floor(min/tick)*tick, hi=Math.ceil(max/tick)*tick;
    const ticks=Math.round((hi-lo)/tick);
    const levels=Array.from({length:ticks+1},(_,i)=>+(lo+i*tick).toFixed(2));
    const right=W-Math.max(34,Math.max(...levels.map(v=>fmt(v).length))*7.5+13);
    const left=10, top=13, bottom=height-34;
    const {x,nearest}=H.timeScale(set,left,right,from,end);
    const y=v=>+(bottom-(bottom-top)*(v-lo)/(hi-lo)).toFixed(2);
    const Y=r=>y(r.weight), xy=r=>`cx="${x(r)}" cy="${Y(r)}"`;
    const dots=set.length<40 ? 3.9 : 1.8;
    let svg=`<svg aria-hidden="true" viewBox="0 0 ${W} ${height}">`;
    for(const v of levels){
      const h=y(v);
      svg+=`<path class="cp-grid" d="M${left} ${h}H${right+3}"/><text x="${W-2}" y="${h+4}" text-anchor="end">${fmt(v)}</text>`;
    }
    const labels=Math.min(W<345?4:5,end-from+1);
    for(let i=0;i<labels;i++) {
      const d=from+Math.round(i*(end-from)/Math.max(1,labels-1));
      const label=H.iso(d).split('-'), multi=end-from>365;
      const anchor=labels===1?'middle':i===0?'start':i===labels-1?'end':'middle';
      const tx=anchor==='start'?1:anchor==='end'?right+8:x({d});
      svg+=`<text x="${tx}" y="${height-7}" text-anchor="${anchor}">${multi ? label[1]+'.'+label[0].slice(2) : label[2]+'.'+label[1]}</text>`;
    }
    const {line,bridges,fill}=paths(set,x,Y,bottom);
    svg+=`<defs><linearGradient id="plotFill" x2="0" y2="100%"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/></linearGradient></defs>
      <path d="${fill}" fill="url(#plotFill)"/>
      <g stroke-linecap="round" stroke-linejoin="round" fill="none">`;
    if(trend)svg+=`<path class="cp-trend-line" d="${set.map((r,i)=>(i?'L':'M')+x(r)+','+y(r.trend)).join('')}" stroke="var(--cp-blue)" stroke-width="2.1"/>`;
    if(bridges)svg+=`<path class="cp-gaps" d="${bridges}" stroke="currentColor" stroke-width="2" opacity=".68" stroke-dasharray="4 6"/>`;
    svg+=`<path d="${line}" stroke="currentColor" stroke-width="2.8"/></g>
      ${set.map(r=>`<circle class="cp-reading" ${xy(r)} r="${dots}" fill="currentColor" stroke="var(--cp-bg)"/>`).join('')}
      <path id="cpCursor" d="M0 ${top}V${bottom}" stroke="currentColor" opacity=".32"/>
      <circle id="cpDot" r="6" fill="currentColor" stroke="var(--cp-bg)" stroke-width="2"/></svg>`;
    graph.innerHTML=svg;
    graph.setAttribute('aria-valuemax',set.length);
    const diff=H.weighWeeks(rows,end).delta;
    text('cpAverage',range===14?(diff==null?'Средние за недели':('Разница средних '+signed(diff)))+' ›':'Среднее '+kg(average));
    $('cpReadings').setAttribute('aria-label',range===14?'Сравнить средний вес за две недели':'Сведения о замерах');
    function updateJump(r){
      $('openPlotDay').innerHTML=icon('calendar')+'<span>Дневник · '+when(r.d)+'</span>'+icon('more');
    }
    function focus(i) {
      const r=set[i];
      focused=r.d;updateJump(r);
      graph.setAttribute('aria-valuenow',i+1);
      graph.setAttribute('aria-valuetext',when(r.d)+', '+kg(r.weight)+(trend?', тренд '+kg(r.trend):''));
      $('cpCursor').setAttribute('transform','translate('+x(r)+' 0)');
      $('cpDot').setAttribute('cx',x(r)); $('cpDot').setAttribute('cy',Y(r));
      text('plotLabel',r===b && r.d===today ? 'Вес сегодня' : when(r.d,{day:'numeric',month:'long',year:'numeric'}));
      largeWeight('plotValue',r.weight);
      text('plotDiff',delta(r)); $('plotDiff').classList.toggle('plus',r.delta>0);
      text('plotSpan',trend?'Тренд '+kg(r.trend):set.length>1?signed(H.round(b.weight-a.weight))+' за период':'');
    }
    const idx=set.findIndex(r=>r.d===focused);
    focus(idx<0 ? set.length-1 : idx);
    function pick(e) {
      const rect=graph.getBoundingClientRect();
      const i=nearest((e.clientX-rect.left)*W/rect.width);
      if (set[i].d!==focused) focus(i);
    }
    graph.onpointerdown=e=>{pointerX=e.pointerId;graph.setPointerCapture?.(pointerX);pick(e);};
    graph.onpointermove=e=>{if(pointerX===e.pointerId)pick(e);};
    graph.onpointerup=graph.onpointercancel=()=>{pointerX=null;};
    graph.onkeydown=e=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
      e.preventDefault();
      const i=set.findIndex(r=>r.d===focused);
      focus(e.key==='Home'?0:e.key==='End'?set.length-1:Math.max(0,Math.min(set.length-1,i+(e.key==='ArrowRight'?1:-1))));
    };
  }
  function journalRange(from,to) {
    const year=d=>H.iso(d).slice(0,4);
    const date=d=>when(d,{day:'numeric',month:'long',year:year(d)===year(today)?undefined:'numeric'});
    if(from===to)return date(to);
    if(H.month(from)===H.month(to))return +H.iso(from).slice(-2)+'–'+date(to);
    const short=d=>when(d,{day:'numeric',month:'short'});
    return short(from)+' — '+short(to)+(year(to)===year(today)?'':' '+year(to));
  }
  function switchView(to) {
    if(mode===to)return;
    mode=to;
    if(to==='month')month=H.month(selected);
    else if(selected>feedEnd||selected<feedEnd-6)feedEnd=selected;
    safeHaptic('selection');calendar();
  }
  const earliestActivity=new WeakMap();
  function firstActivity(){
    return Math.min(rows[0]?.d??today,earliestActivity.get(u)??today);
  }
  function changePage(n) {
    if(!n){
      selected=today;month=H.month(today);feedEnd=today;
    }else if(mode==='feed'){
      const to=Math.min(today,feedEnd+7*n);
      if(to<firstActivity()||to===feedEnd)return;
      feedEnd=to;selected=to;month=H.month(to);
    }else{
      const next=H.shift(month,n);
      if(next<H.month(firstActivity())||next>H.month(today))return;
      month=next;
      selected=rows.filter(r=>H.month(r.d)===month).at(-1)?.d ?? H.first(month);
    }
    safeHaptic('light');calendar();
  }
  function workoutInfo(w) {
    const distance=Number(w.km), minutes=Number(w.min);
    return [distance>0 ? fmt(+distance.toFixed(2))+' км' : '',minutes>0 ? stMin(Math.round(minutes)) : ''].filter(Boolean).join(' · ');
  }
  let feedFilter='all';
  function paintFeed(state){
    const list=$('feedRows'),team=togetherMedals();
    const eventsWithMedals=new Map(events);
    for(let d=feedEnd-6;d<=feedEnd;d++){
      if(earnedOn(d,team).length&&!eventsWithMedals.has(d))eventsWithMedals.set(d,{sleep:null,workouts:[],award:true});
    }
    const entries=H.journal(rows,eventsWithMedals,feedEnd).filter(day=>
      feedFilter==='mass'?day.row:feedFilter==='training'?day.workouts?.length:
      feedFilter==='medal'?!day.empty&&earnedOn(day.d,team).length:true);
    list.replaceChildren();
    if(!entries.length)list.append(el('p','blank',state||'За эти дни нет подходящих записей.'));
    const latest=feedFilter==='all'?entries.find(item=>item.row):entries[0];
    for(const day of entries){
      const button=document.createElement('button');
      button.type='button';
      if(day.empty){
        button.className='feed-empty';
        button.innerHTML='<b></b><small></small>'+icon('more');
        button.querySelector('b').textContent=day.from===day.to && day.to===today ? 'Сегодня' : journalRange(day.from,day.to);
        button.querySelector('small').textContent=day.from===day.to?'Без замера':'Без замеров';
        button.onclick=()=>{
          if(day.from===day.to){selected=day.to;daySheet(day.to);return}
          const group=el('div','empty-days');
          for(let d=day.to;d>=day.from;d--)group.append(action(upper(when(d,{weekday:'short',day:'numeric',month:'long'}))+' · без замера',()=>{selected=d;daySheet(d)}));
          button.replaceWith(group);
        };
        list.append(button);continue;
      }
      const {d,row,sleep,workouts}=day;
      button.dataset.day=d;
      button.className='feed-entry'+(day===latest?' recent':'');
      button.setAttribute('aria-controls','sheet');
      button.innerHTML='<span class="feed-date"><b></b><small></small></span>'+
        '<span class="feed-name"><b></b><small></small></span>'+
        '<span class="feed-mass"><b></b><small></small></span>'+icon('more');
      button.querySelector('.feed-date b').textContent=Number(H.iso(d).slice(-2));
      button.querySelector('.feed-date small').textContent=when(d,{month:'short'});
      button.querySelector('.feed-name b').textContent=d===today?'Сегодня':d===today-1?'Вчера':upper(when(d,{weekday:'long'}));
      const extra=button.querySelector('.feed-name small');
      function detail(type,caption) {
        const part=document.createElement('span');
        if(type==='moon')part.className='sleep';
        part.innerHTML=icon(type);part.append(caption);extra.append(part);
      }
      if(workouts.length)detail('bar',workouts.length===1 ? upper(workouts[0].sport||'Тренировка') :
        workouts.length+' '+plural(workouts.length,'тренировка','тренировки','тренировок'));
      if(sleep)detail('moon',stMin(sleep));
      const value=button.querySelector('.feed-mass b');
      if(row){
        largeFeedWeight(value,row.weight);
        const change=button.querySelector('.feed-mass small');
        change.textContent=row.delta===null?'Первый замер':signed(row.delta)+(row.gap>1?' за '+days(row.gap):'');
        change.classList.toggle('up',row.delta>0);
      }else{
        value.textContent='Без замера';value.className='feed-none';
      }
      const awards=earnedOn(d,team);
      if(feedFilter==='mass')extra.replaceChildren();
      else if(feedFilter==='training'||feedFilter==='medal'){
        const medal=feedFilter==='medal';
        button.querySelector('.feed-name b').textContent=medal?awards[0].title:upper(workouts[0].sport||'Тренировка');
        const items=medal?awards:workouts;
        extra.textContent=items.length>1?'Ещё '+(items.length-1):medal?(awards[0].key.startsWith('together_')?'Вдвоём':'Личная награда'):workoutInfo(workouts[0]);
        const end=button.querySelector('.feed-mass');
        end.innerHTML=icon(medal?'trophy':'bar');end.classList.add('kind-only');
      }else if(awards.length)detail('trophy',awards.length===1?'Медаль':String(awards.length));
      if(day===latest)button.insertAdjacentHTML('beforeend',WC_SILK);
      if(feedFilter==='medal'&&awards.length===1)button.setAttribute('aria-controls','coinView');
      button.onclick=()=>{
        selected=d;month=H.month(d);
        if(feedFilter==='medal'&&awards.length===1)return openCoin(awards[0]);
        if(feedFilter==='training'&&workouts.length===1)return workoutSheet(workouts[0],d,()=>daySheet(d,day));
        daySheet(d,day);
      };
      list.append(button);
    }
    const last=rows.at(-1);
    if(feedFilter==='all'&&!latest && last && last.d<feedEnd-6){
      const jump=document.createElement('button');
      jump.type='button';jump.id='lastWeekReading';
      jump.textContent='К последнему замеру · '+journalRange(last.d,last.d);
      jump.insertAdjacentHTML('beforeend',icon('more'));
      jump.onclick=()=>{
        selected=feedEnd=last.d;month=H.month(feedEnd);calendar();window.scrollTo(0,0);
      };
      list.append(jump);
    }
    text('feedNote',state);
  }
  function largeFeedWeight(el,value){
    const unit=document.createElement('em');
    unit.textContent=' кг';
    el.textContent=fmt(value);
    el.append(unit);
  }
  function pickDay(d) {
    selected=d;
    const row=rows.find(r=>r.d===d), activity=events.get(d);
    for(const b of $('monthGrid').querySelectorAll('button')) b.setAttribute('aria-pressed',String(+b.dataset.day===d));
    hide('monthNow',selected===today);
    text('forDay',upper(when(d,{weekday:'short',day:'numeric',month:'long'})));
    if(row)largeWeight('dayValue',row.weight);else text('dayValue','Нет замера');
    text('dayChange',row ? delta(row) : '');
    $('dateSummary').disabled=false;
    const list=$('dayWorkouts');list.replaceChildren();
    function add(type,label,value){
      const item=document.createElement('div');
      item.innerHTML=icon(type)+'<b></b><small></small>';
      item.querySelector('b').textContent=label;
      item.querySelector('small').textContent=value;
      list.append(item);
    }
    if(activity?.sleep)add('moon','Сон',stMin(activity.sleep));
    for(const w of activity?.workouts||[])add('bar',upper(w.sport||'Тренировка'),workoutInfo(w));
  }
  function paintMonth(state) {
    const cells=H.weeks(month), index=new Map(rows.map(r=>[r.d,r]));
    const grid=$('monthGrid'); grid.replaceChildren();
    grid.style.setProperty('--weeks',cells.length/7);
    let count=0, workouts=false;
    for(const d of cells){
      const inMonth=H.month(d)===month, row=inMonth && index.get(d);
      const n=+H.iso(d).slice(-2), active=inMonth && d<=today;
      const b=document.createElement('button');
      b.dataset.day=d; b.disabled=!active;
      const w=active && !!events.get(d)?.workouts.length;
      if(w)workouts=true;
      b.classList.toggle('cp-trained',w);
      b.classList.toggle('cp-today',d===today);
      b.innerHTML='<b>'+n+'</b><small>'+(row ? fmt(row.weight) : active?'—':'')+'</small>';
      b.setAttribute('aria-label',when(d)+', '+(row ? kg(row.weight) : 'без замера')+(w ? ', тренировка' : ''));
      if(row)count++;
      if(active)b.onclick=()=>{safeHaptic('selection');pickDay(d);daySheet(d,events.get(d));};
      grid.append(b);
    }
    text('monthCount',days(count)+' с замерами');
    text('workoutKey',state||(workouts?'Тренировки':''));
    $('workoutKey').classList.toggle('mark',workouts);
    pickDay(selected);
  }
  function calendar() {
    const id=++request, feed=mode==='feed';
    const start=feed?feedEnd-6:H.first(month), end=feed?feedEnd:H.first(H.shift(month,1))-1;
    $('cpMonth').dataset.mode=mode;
    const filter=$('feedFilter');
    filter.hidden=!feed;
    filter.querySelector('span').textContent=({all:'',mass:'Вес',training:'Спорт',medal:'Награды'})[feedFilter];
    filter.classList.toggle('selected',feedFilter!=='all');
    $('showMonth').setAttribute('aria-pressed',String(!feed));
    $('showFeed').setAttribute('aria-pressed',String(feed));
    hide('weekFeed',!feed);hide('calendarPane',feed);
    hide('monthNow',feed?feedEnd===today:selected===today);
    if(feed)text('monthName',journalRange(start,end));
    else $('monthName').innerHTML=upper(when(start,{month:'long'}))+' <span>'+month.slice(0,4)+'</span>';
    $('monthPrev').disabled=start<=firstActivity();
    $('monthNext').disabled=end>=today;
    $('monthPrev').setAttribute('aria-label',feed?'Предыдущая неделя':'Предыдущий месяц');
    $('monthNext').setAttribute('aria-label',feed?'Следующая неделя':'Следующий месяц');
    const show=(items,note)=>{
      if(id!==request||pane!=='diary')return;
      events=items;$('monthPrev').disabled=start<=firstActivity();
      if(feed)paintFeed(note);else paintMonth(note);
    };
    show(new Map(),'Загружаем данные…');
    const key=feed?H.month(feedEnd):month;
    activityFor(u,key).then(data=>show(data.items,data.status||''));
  }
  function chooseSpan(n){
    range=n;focused=null;plotEnd=today;safeHaptic('selection');drawPlot();
  }
  function bind() {
    // Match the existing diary and story cards, including older WebViews without color-mix.
    $('dashboard').querySelectorAll('[data-tile]').forEach(tile=>{
      const c=tile.dataset.tile;
      tile.style.setProperty('--c',c);
      tile.style.setProperty('--c1',wcMix(c,'w',.32));
      tile.style.setProperty('--c2',wcMix(c,'b',.08));
      tile.insertAdjacentHTML('beforeend',WC_SILK);
    });
    $('campAwards').onclick=()=>{
      if(sheetMedal?.title && sheetMedal?.desc)openMedalSheet(sheetMedal);
      else openAchScreen();
    };
    $('dashboard').querySelectorAll('[data-ci]').forEach(i=>i.innerHTML=icon(i.dataset.ci));
    $('cpNav').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>selectTab(b.dataset.go));
    syncNav();
    $('cpReadings').onclick=()=>{if(range===14)compareWeeks(plotEnd??today);else showReadings()};
    $('cpStory').onclick=review;
    $('toSport').onclick=()=>{sportDay=today;sportTab='workouts';go('sport')};
    $('sportStats').onclick=()=>{sportTab='stats';paintSports()};
    $('sportList').onclick=()=>{sportTab='workouts';paintSports()};
    $('sportRecords').onclick=()=>{sportTab='records';paintSports()};
    $('cpTrend').onclick=()=>{withTrend=!withTrend;safeHaptic('selection');drawPlot();};
    const resizePlot=()=>{if(pane==='plot' && rows?.length)drawPlot();};
    if(window.ResizeObserver)new ResizeObserver(resizePlot).observe($('cpGraph'));
    else window.addEventListener('resize',resizePlot);
    $('homeBack').onclick=back;
    $('campWeather').onclick=showWeather;
    $('campStreak').onclick=showStreaks;
    $('campGoal').onclick=showGoal;
    $('openPlot').onclick=()=>{focused=null;go('plot');};
    $('feedFilter').onclick=()=>{
      sheet('Что показать в ленте','За выбранные семь дней',[],'');
      for(const [key,label] of [['all','Все записи'],['mass','Замеры веса'],['training','Тренировки'],['medal','Награды']])
        appendAction(label+(feedFilter===key?' ✓':''),()=>{feedFilter=key;calendar()});
    };
    $('showMonth').onclick=()=>switchView('month');
    $('showFeed').onclick=()=>switchView('feed');
    $('monthPrev').onclick=()=>changePage(-1);
    $('monthNext').onclick=()=>changePage(1);
    $('monthNow').onclick=()=>changePage(0);
    $('dateSummary').onclick=()=>daySheet(selected,events.get(selected));
    for (const [n,label] of [[7,'7 дн'],[14,'14 дн'],[30,'30 дн'],[0,'Всё'],['more','Ещё ▾']]) {
      const b=action(label,()=>{
        if(n!=='more')return chooseSpan(n);
        sheet('Период','Количество календарных дней до сегодня',[],'');
        for(const v of [90,180,365])appendAction(v+' дней',()=>chooseSpan(v));
      },'');
      b.dataset.range=n;$('cpPeriods').append(b);
    }
    const grid=$('cpMonth');
    let swipe;
    grid.addEventListener('touchstart',e=>{swipe=e.touches[0];},{passive:true});
    grid.addEventListener('touchend',e=>{
      if (!swipe)return;
      const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY;
      swipe=null;
      if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))changePage(dx>0?-1:1);
    },{passive:true});
    window.addEventListener('pagehide',()=>{watcher?.stop();watcher=null;});
    window.addEventListener('pageshow',()=>{if(uid!=null)watch();});
    for(let i=0;i<34;i++){
      const flake=document.createElement('i');
      flake.style.cssText='left:'+((i*37)%101)+'%;animation-delay:-'+(i*.83)+'s;--speed:'+(4+i%5)+'s';
      $('cpPrecip').append(flake);
    }
  }
  function render() {
    ++request;
    today=H.day(Date.now());
    u=globalData[activeUserId];
    text('mtBtnLabel',Object.keys(globalData).length===1?'Личный маршрут':'На гору');
    const byId=new Map(Object.entries(globalData).map(([k,v])=>[k,H.daily(v?.entries,today)]));
    rows=byId.get(activeUserId)||[];
    hide('campEmpty',!!rows.length);
    text('campEmpty','Отправь вес боту в Telegram. Здесь появятся первый замер и прогресс.');
    if(!rows.length){
      hide('cpStats',true);hide('campAwards',true);
      sheetMedal=null;
      hide('campCard',true);hide('cpMonth',false);hide('cpPlot',true);
      $('cpNav').querySelector('[data-go=plot]').disabled=true;
      hide('storyRing',true); hide('cpStory',true);
      if(pane==='plot'){pane='camp';$('dashboard').dataset.pane=pane;navForget(back);syncNav();}
      uid=activeUserId;month=month||H.month(today); selected=selected??today;feedEnd=feedEnd??today;
      focused=null;goal=null;renderPane();
      renderMountain(u,0,null,null);

    } else {
      hide('cpStats',false);
      hide('campCard',false);hide('cpMonth',false);hide('cpPlot',false);
      $('cpNav').querySelectorAll('button').forEach(b=>b.disabled=false);
      if(!month || month>H.month(today) || selected==null) {
        uid=activeUserId; feedEnd=today; selected=today; month=H.month(selected); focused=null;
      }
      uid=activeUserId;
      start=+u.start || rows[0].weight;
      const current=rows.at(-1).weight;
      goal=H.progress(start,u.target,current);
      renderMountain(u,start,u.target||null,current);
      renderStats(u, H.streak(rows,today).current); renderStoryRing(u);
      hide('cpStory',false);
      const catalog=u.medals?.catalog || [];
      hide('campAwards',!catalog.length);
      const earned=u.medals?.earned?.length ?? catalog.filter(m=>m.status==='earned').length;
      sheetMedal=catalog.filter(m=>m.status==='next'&&!m.hidden).sort((a,b)=>(b.progress||0)-(a.progress||0))[0] || u.medals?.next?.find(m=>!m.hidden) || null;
      const next=sheetMedal?.title;
      text('nextTitle',next?'Ближайшая награда':'Награды');
      text('achCount',next?'':earned+'/'+catalog.length);
      text('achNextLine',next ? [next,medProgress(sheetMedal)].filter(Boolean).join(' · ') : earned===catalog.length ? 'Все медали получены' : 'Коллекция медалей');
      $('campAwards').setAttribute('aria-controls',next && sheetMedal.desc ? 'sheet' : 'achScreen');
      renderPane();
    }
    series=H.shared([...byId.values()],today);
    series.checked=[...byId].filter(([,entries])=>entries.at(-1)?.d===today)
      .map(([id])=>globalData[id].name||'один участник');
    paintLevel();
    text('campDate',when(today));
    watch();
  }
  return {bind, render, syncNav,awardTools};
})();
