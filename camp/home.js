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
    expand:'M9 4H4V9M15 4H20V9M4 15V20H9M15 20H20V15',
    moon:'M20 15.4A9 9 0 0 1 9 3A9.2 9.2 0 1 0 20 15.4ZM17 3V9M14 6H20',
    sun:'M12 7A5 5 0 1 0 12.01 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5',
    snow:'M12 2V22M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3'
  };
  const icon = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbols[k]+'"/></svg>';
  const periods = [[7,'7 дн'],[14,'14 дн'],[30,'Месяц'],[90,'3 мес'],[180,'6 мес'],[365,'Год'],[0,'Всё']];
  let pane = 'camp', backTo = 'camp', range = 14, today, uid, u, rows, series, goal, start;
  let month, selected, focused, exercise = new Map(), request = 0, weather, watcher;
  let pointerX = null;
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
    for (const [label, value] of info) {
      const dt=document.createElement('dt'), dd=document.createElement('dd');
      dt.textContent=label; dd.textContent=value; list.append(dt,dd);
    }
    $('sheet').classList.add('open'); $('sheetBack').classList.add('open');
    navPush(closeMedalSheet);
  }
  function showLevels() {
    const status = series.bothToday ? 'Оба отметились сегодня.' : 'Сегодня серия ещё не продлена.';
    sheet('Наш лагерь',series.pair ? 'Текущая серия — '+days(series.current)+'. Лучшая — '+days(series.best)+'. '+status :
      'Совместная серия начнётся, когда в дневнике будут два участника.',
      H.levels.map(l=>[l.title, (series.best >= l.days ? '✓ ' : '') + days(l.days)]),
      'День засчитывается, когда оба записали вес. Новый день начинается в 04:00 по Кемерову. Постройки за лучшую серию сохраняются после пропуска.');
  }
  function paintLevel() {
    const {level,next,current,pair} = series, limit = next?.days || 30;
    const asset = level < 2 ? 'brook' : level < 4 ? 'bridge' : 'chalet';
    const island = $('island'), art = $('islandArt');
    island.dataset.level = level;
    if (art.dataset.asset !== asset) {
      art.dataset.asset = asset;
      art.onerror = () => {
        island.classList.add('cp-missing');
        art.onerror = null;
        art.src = './vershina20/altai-map-winter.webp?v=7';
      };
      island.classList.remove('cp-missing');
      art.src = './camp/'+asset+'.webp?v=1';
    }
    $('campIcon').innerHTML = icon(next?.icon || 'check');
    text('campNext',pair ? next?.title || 'Лагерь достроен' : 'Вместе на горе');
    text('campTotal',!pair ? '' : next ? current+' / '+limit : '4 / 4');
    const left = limit-current;
    text('campHint',!pair ? 'Ждём второго участника' : !next ? 'Серия вдвоём — '+days(current) :
      'Ещё '+days(left)+' вдвоём без пропусков');
    $('campTicks').innerHTML = Array.from({length:limit},(_,i)=>'<i'+(!next || i<current ? ' class="lit"' : '')+'></i>').join('');
    $('campStatus').setAttribute('aria-label',[$('campNext').textContent,$('campHint').textContent,'Показать постройки'].join('. '));
  }
  function climate(w) {
    weather = w;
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
  function back() { go(pane==='plot' ? backTo : 'camp'); }
  function go(to, from = 'camp') {
    safeHaptic('selection');
    if (pane==='camp' && to!=='camp') navPush(back);
    if (to==='camp') navForget(back);
    pane=to; backTo=from;
    if(pane==='plot' && from!=='diary')focused=null;
    $('dashboard').dataset.pane=pane;
    $('cpNav').querySelectorAll('[data-go]').forEach(b=>{
      if (b.dataset.go===pane) b.setAttribute('aria-current','page');
      else b.removeAttribute('aria-current');
    });
    text('cpTitle',pane==='plot'?'Динамика':'Дневник');
    window.scrollTo(0,0);
    renderPane();
  }
  function renderPane() {
    if (pane==='diary') calendar();
    else if (pane==='plot') drawPlot();
    else summary();
  }
  function summary() {
    const last=rows.at(-1), set=H.period(rows, range);
    text('currWeightLabel',last.d===today?'Вес сегодня':'Вес · '+when(last.d,{day:'numeric',month:'short'}));
    $('currWeight').classList.toggle('long', fmt(last.weight).length>=6);
    const weight=$('currWeight');
    if (weight.textContent!==fmt(last.weight)) {
      weight.textContent=fmt(last.weight);
      if(!calm())weight.animate?.([{opacity:.7,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
    }
    text('campDelta',delta(last));
    $('campDelta').classList.toggle('plus',last.delta>0);
    text('sparkRange',range ? days(range) : 'Всё время');
    spark('campSpark',set);
    text('laneGoal',goal ? (goal.reached?'Цель взята · ':'Цель ')+kg(u.target) : 'Задай цель в боте');
    text('progressText',goal ? goal.pct+'%' : '—');
    text('goalLeft',goal && !goal.reached ? 'Осталось '+kg(goal.left) : '');
    hide('ticks',!goal);
    $('ticks').style.setProperty('--k',(goal?.pct||0)/100);
    $('ticks').classList.toggle('in',intro && !calm());
    if (goal?.reached) goalStrands(u.target,last.weight);
  }
  // Day numbers preserve gaps. Use separate paths across skipped days.
  function path(points, x, y) {
    return points.map((p,i) => (i && p.d===points[i-1].d+1 ? 'L' : 'M') + x(p)+','+y(p)).join(' ');
  }
  function spark(id,set) {
    const el=$(id);
    if (!set.length) { el.replaceChildren(); return; }
    const a=set[0], b=set.at(-1), values=set.map(r=>r.weight);
    const lo=Math.min(...values), span=Math.max(...values)-lo;
    const x=r=>set.length===1 ? 80 : +(5+150*(r.d-a.d)/(b.d-a.d)).toFixed(2);
    const y=r=>!span ? 30 : +(52-44*(r.weight-lo)/span).toFixed(2);
    const full=set.length===b.d-a.d+1, line=path(set,x,y);
    el.innerHTML=`<svg aria-hidden="true" viewBox="0 0 160 60">
      <defs><linearGradient id="${id}Fill" x2="0" y2="100%"><stop stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      ${full ? '<path d="'+line+'V60H5Z" fill="url(#'+id+'Fill)"/>' : set.map(r=>'<circle cx="'+x(r)+'" cy="'+y(r)+'" r="1.5" fill="currentColor"/>').join('')}
      <path d="${line}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="${x(b)}" cy="${y(b)}" r="4" fill="currentColor" stroke="#1b3641" stroke-width="2"/></svg>`;
  }
  function drawPlot() {
    const set=H.period(rows,range), a=set[0], b=set.at(-1);
    const avg=set.reduce((n,r)=>n+r.weight,0)/set.length;
    const values=set.flatMap(r=>[r.weight,r.trend]);
    let min=Math.min(...values), max=Math.max(...values);
    if (max-min<.4) { min-=.2; max+=.2; }
    const base=10 ** Math.floor(Math.log10((max-min)/4));
    const tick=[1,2,2.5,5,10].map(v=>v*base).find(n=>n*4>=max-min) || 10*base;
    const lo=Math.floor(min/tick)*tick, hi=Math.ceil(max/tick)*tick;
    const ticks=Math.round((hi-lo)/tick);
    const x=r=>set.length===1 ? 170 : +(12+316*(r.d-a.d)/(b.d-a.d)).toFixed(2);
    const y=v=>+(176-160*(v-lo)/(hi-lo)).toFixed(2);
    const Y=r=>y(r.weight), xy=r=>`cx="${x(r)}" cy="${Y(r)}"`;
    const dots=set.length<64 ? 3.4 : 1.65;
    let svg='<svg aria-hidden="true" viewBox="0 0 390 216">';
    for(let i=0;i<=ticks;i++){
      const v=lo+i*tick, h=y(v);
      svg+=`<path class="cp-grid" d="M12 ${h}H338"/><text x="387" y="${h+4}" text-anchor="end">${fmt(+v.toFixed(2))}</text>`;
    }
    const labels=Math.min(5,b.d-a.d+1);
    for(let i=0;i<labels;i++) {
      const d=a.d+Math.round(i*(b.d-a.d)/Math.max(1,labels-1));
      const label=H.iso(d).split('-'), multi=b.d-a.d>365;
      svg+=`<text x="${Math.max(19,x({d}))}" y="202" text-anchor="middle">${multi ? label[1]+'.'+label[0].slice(2) : label[2]+'.'+label[1]}</text>`;
    }
    if (goal && u.target>=lo && u.target<=hi) svg+=`<path d="M12 ${y(u.target)}H333" stroke="var(--cp-gold)" stroke-dasharray="3 5"/>`;
    if (set.length===b.d-a.d+1) svg+=`<defs><linearGradient id="plotFill" x2="0" y2="100%"><stop stop-color="currentColor" stop-opacity=".27"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${path(set,x,Y)}V176H12Z" fill="url(#plotFill)"/>`;
    svg+=`<g stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="${path(set,x,r=>y(r.trend))}" stroke="var(--cp-blue)" stroke-width="2.3" stroke-dasharray="4 5"/>
      <path d="${path(set,x,Y)}" stroke="currentColor" stroke-width="3"/></g>
      ${set.map(r=>`<circle ${xy(r)} r="${dots}" fill="currentColor" stroke="var(--cp-bg)"/>`).join('')}
      <path id="cpCursor" d="M0 13V176" stroke="currentColor" opacity=".48"/>
      <circle id="cpDot" r="5.5" fill="currentColor" stroke="var(--cp-bg)" stroke-width="2"/></svg>`;
    const graph=$('cpGraph');
    graph.innerHTML=svg;
    graph.setAttribute('aria-valuemax',set.length);
    $('cpPeriods').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.range===range)));
    text('cpAverage','Среднее '+kg(+avg.toFixed(2)));
    text('remaining', !goal ? 'Задай цель в боте' : goal.reached ? 'Цель взята' : 'До цели '+kg(goal.left));
    text('plotPercent',goal ? goal.pct+'%' : '');
    text('plotStart',kg(start)); text('plotGoal',goal ? kg(u.target) : '—');
    $('cpRuler').style.setProperty('--pct',(goal?.pct||0)+'%');
    text('plotEta',goal && !goal.reached ? 'Прогноз · '+calculateGoalETA(rows,u.target,b.weight) : '');
    function focus(i) {
      const r=set[i];
      focused=r.d;
      graph.setAttribute('aria-valuenow',i+1);
      graph.setAttribute('aria-valuetext',when(r.d)+', '+kg(r.weight)+', тренд '+kg(r.trend));
      $('cpCursor').setAttribute('transform','translate('+x(r)+' 0)');
      $('cpDot').setAttribute('cx',x(r)); $('cpDot').setAttribute('cy',Y(r));
      text('plotLabel',r===b && r.d===today ? 'Вес сегодня' : when(r.d,{day:'numeric',month:'short',year:'numeric'}));
      largeWeight('plotValue',r.weight);
      text('plotDiff',delta(r)); $('plotDiff').classList.toggle('plus',r.delta>0);
      text('plotSpan',r===b && i ? signed(H.round(r.weight-a.weight))+' за '+days(r.d-a.d+1) : 'Тренд '+kg(r.trend));
    }
    const idx=set.findIndex(r=>r.d===focused);
    focus(idx<0 ? set.length-1 : idx);
    function pick(e) {
      const rect=graph.querySelector('svg').getBoundingClientRect();
      const width=Math.min(rect.width,rect.height*390/216);
      const pos=(e.clientX-rect.left-(rect.width-width)/2)*390/width;
      const i=set.reduce((best,r,k)=>Math.abs(x(r)-pos)<Math.abs(x(set[best])-pos) ? k : best,0);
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
  function changeMonth(n) {
    const next = n ? H.shift(month,n) : H.month(today);
    if(next < H.month(rows[0].d) || next > H.month(today)) return;
    month=next;
    selected=n ? rows.filter(r=>H.month(r.d)===month).at(-1)?.d ?? H.first(month) : today;
    safeHaptic('light');calendar();
  }
  function pickDay(d) {
    selected=d;
    const row=rows.find(r=>r.d===d), set=H.period(rows,14,d);
    for(const b of $('monthGrid').querySelectorAll('button')) b.setAttribute('aria-pressed',String(+b.dataset.day===d));
    hide('monthNow',month===H.month(today) && selected===today);
    text('forDay',upper(when(d,{weekday:'short',day:'numeric',month:'long'})));
    if(row)largeWeight('dayValue',row.weight);else text('dayValue','Нет замера');
    text('dayChange',row ? delta(row) : 'Вес за день не записан');
    text('dayPeriod',row && set.length>1 ? 'За 14 дней' : '');
    text('dayTotal',row && set.length>1 ? signed(H.round(row.weight-set[0].weight)) : '');
    $('dateSummary').disabled=!row;
    spark('daySpark',row && set.length>1 ? set : []);
    const list=$('dayWorkouts');
    list.replaceChildren();
    for(const w of exercise.get(d)||[]) {
      const item=document.createElement('div');
      item.innerHTML=icon('bar')+'<b></b><small></small>';
      item.querySelector('b').textContent=upper(w.sport||'Тренировка');
      item.querySelector('small').textContent=[w.min ? w.min+' мин' : '',w.km ? fmt(w.km)+' км' : ''].filter(Boolean).join(' · ');
      list.append(item);
    }
  }
  function paintMonth(data, state) {
    exercise=H.workouts(data);
    const start=H.first(month), end=H.first(H.shift(month,1));
    const cells=H.weeks(month), index=new Map(rows.map(r=>[r.d,r]));
    const grid=$('monthGrid'); grid.replaceChildren();
    grid.style.setProperty('--weeks',cells.length/7);
    let count=0;
    for(const d of cells){
      const inMonth=d>=start && d<end, row=inMonth && index.get(d);
      const n=+H.iso(d).slice(-2), active=inMonth && d<=today;
      const b=document.createElement('button');
      b.dataset.day=d; b.disabled=!active;
      const w=active && exercise.has(d);
      b.classList.toggle('cp-trained',w);
      b.classList.toggle('cp-today',d===today);
      b.innerHTML='<b>'+n+'</b><small>'+(row ? fmt(row.weight) : active?'—':'')+'</small>';
      b.setAttribute('aria-label',when(d)+', '+(row ? kg(row.weight) : 'без замера')+(w ? ', тренировка' : ''));
      if(row)count++;
      if(active)b.onclick=()=>{safeHaptic('selection'); pickDay(d);};
      grid.append(b);
    }
    text('monthCount',days(count)+' с замерами');
    text('workoutKey',state);
    $('workoutKey').classList.toggle('mark',exercise.size>0);
    pickDay(selected);
  }
  function calendar() {
    const id=++request;
    const title=upper(when(H.first(month),{month:'long'}));
    $('monthName').innerHTML=title+' <span>'+month.slice(0,4)+'</span>';
    $('monthPrev').disabled=month<=H.month(rows[0].d);
    $('monthNext').disabled=month>=H.month(today);
    const keys=H.workoutMonths(month,today);
    const report=key=>{try{return stFetch(u,key);}catch{return null;}};
    const requests=keys.map(report);
    const snapshot=requests.map(r=>r?.j || r?.s);
    const end=H.first(H.shift(month,1))-1;
    const closed=today-1-(new Date((today-1)*H.MS).getUTCDay());
    const legend = end>closed ? 'Тренировки по '+when(closed,{day:'numeric',month:'numeric'}) : 'Тренировки';
    paintMonth(snapshot,!keys.length ? 'Неделя идёт' : snapshot.every(Boolean) ? legend : 'Загружаем…');
    if(!keys.length || requests.every(r=>r?.j))return;
    Promise.all(requests.map(async x=>x && (await x.p.catch(()=>x.s)))).then(reports=>{
      if(id!==request || pane!=='diary')return;
      paintMonth(reports,reports.every(Boolean) ? legend : 'Неполные данные');
    });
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
    $('cpNav').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
    $('cpNav').querySelector('[data-go="camp"]').setAttribute('aria-current','page');
    $('homeBack').onclick=back;
    $('campWeather').onclick=showWeather;
    $('campStatus').onclick=showLevels;
    $('openPlot').onclick=()=>{focused=null;go('plot');};
    $('monthPrev').onclick=()=>changeMonth(-1);
    $('monthNext').onclick=()=>changeMonth(1);
    $('monthNow').onclick=()=>changeMonth(0);
    $('dateSummary').onclick=()=>{
      focused=selected;
      if (!H.period(rows,range).some(r=>r.d===focused)) range=0;
      go('plot','diary');
    };
    for (const [n,label] of periods) {
      const b=document.createElement('button');
      b.dataset.range=n; b.textContent=label;
      b.onclick=()=>{range=n;focused=null;safeHaptic('selection');drawPlot();};
      $('cpPeriods').append(b);
    }
    const grid=$('monthGrid');
    let swipe;
    grid.addEventListener('touchstart',e=>{swipe=e.touches[0];},{passive:true});
    grid.addEventListener('touchend',e=>{
      if (!swipe)return;
      const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY;
      swipe=null;
      if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))changeMonth(dx>0?-1:1);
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
    const byId=new Map(Object.entries(globalData).map(([k,v])=>[k,H.daily(v?.entries,today)]));
    rows=byId.get(activeUserId)||[];
    if(!rows.length){
      hide('cpStats',true);hide('campAwards',true);hide('achRow',true);
      sheetMedal=null;
      hide('campCard',true);hide('cpMonth',true);hide('cpPlot',true);
      $('cpNav').querySelectorAll('button:not([data-go="camp"])').forEach(b=>b.disabled=true);
      hide('storyRing',true); hide('cpStory',true);
      if(pane!=='camp'){pane='camp';$('dashboard').dataset.pane=pane;navForget(back);}
      uid=null; month=null; selected=null; focused=null;
      renderMountain(u,0,null,null);
      toast('Пока нет замеров. Отправьте вес боту.');
    } else {
      hide('cpStats',false);
      hide('campCard',false);hide('cpMonth',false);hide('cpPlot',false);
      $('cpNav').querySelectorAll('button').forEach(b=>b.disabled=false);
      if(uid!==activeUserId || !month || month<H.month(rows[0].d) || month>H.month(today)) {
        uid=activeUserId; selected=rows.at(-1).d; month=H.month(selected); focused=null;
      }
      start=+u.start || rows[0].weight;
      const current=rows.at(-1).weight;
      goal=H.progress(start,u.target,current);
      renderMountain(u,start,u.target||null,current);
      renderStats(u, H.streak(rows,today).current); renderRecBtn(u); renderStoryRing(u);
      hide('cpStory',$('storyRing').classList.contains('hidden'));
      const catalog=u.medals?.catalog || [];
      hide('achRow',!catalog.length);
      hide('campAwards',!catalog.length);
      const earned=u.medals?.earned?.length ?? catalog.filter(m=>m.status==='earned').length;
      sheetMedal=u.medals?.next?.[0] || catalog.find(m=>m.status==='next') || null;
      const next=sheetMedal?.title;
      text('achCount',earned+'/'+catalog.length);
      text('achNextLine',next ? 'Дальше · '+next : earned===catalog.length ? 'Все медали получены' : 'Коллекция медалей');
      $('campAwards').setAttribute('aria-controls',next && sheetMedal.desc ? 'sheet' : 'achScreen');
      renderPane();
    }
    series=H.shared([...byId.values()],today);
    paintLevel();
    text('campDate',when(today));
    watch();
  }
  return {bind, render};
})();
