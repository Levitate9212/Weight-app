/* Dashboard UI. Reads the authenticated snapshot and the existing story cache.
   No personal data is saved by this module or sent to the weather service. */
const Camp = (() => {
  'use strict';
  const H = CampHistory;
  const symbols = {
    upRight:'M6 18 18 6M6 6h12v12', left:'M15 5l-7 7 7 7', more:'M9 5l7 7-7 7',
    pair:'M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M9 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 3.5a3.5 3.5 0 0 1 0 6.5M18 14a5 5 0 0 1 4 5v1',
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
  const periods = [[7,'7 дн'],[14,'14 дн'],[30,'Месяц'],[90,'3 мес'],[180,'6 мес'],[365,'Год'],[0,'Всё']];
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
    for (const [label, value] of info) {
      const dt=document.createElement('dt'), dd=document.createElement('dd');
      dt.textContent=label; dd.textContent=value; list.append(dt,dd);
    }
    $('sheet').classList.add('open'); $('sheetBack').classList.add('open');
    navPush(closeMedalSheet);
  }
  function showLevels() {
    const {pair,current,best,next} = series;
    const info=pair ? [['Сейчас',days(current)],['Рекорд',days(best)]] : [];
    for(const l of H.levels)info.push([l.title,(best>=l.days?'✓ ':'')+days(l.days)]);
    const reward=pair && next ? 'Ещё '+days(next.days-current)+' подряд до следующей постройки. ' : '';
    sheet('Общая серия',pair ? 'Считаем дни подряд, когда вы оба записывали вес. Новый день начинается в 04:00 по Кемерову.' :
      'Чтобы начать серию, нужны два участника.',info,
      reward+(next ? 'Открытые постройки остаются даже после пропуска.' :
        'Все постройки открыты. После пропуска они сохраняются, а общая серия начинается заново.'));
  }
  function paintLevel(checked) {
    const {level,current,pair} = series;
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
    text('campTotal',pair ? days(current) : '');
    text('campHint',!pair ? 'Ждём второго участника' : series.bothToday ? 'Сегодня оба записали вес' :
      checked.length ? 'Вес за сегодня · только '+checked[0] : 'Сегодня ещё нет замеров');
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
  function syncNav() {
    const active=$('achScreen').classList.contains('open')?'awards':
      $('recScreen').classList.contains('open')?'records':pane;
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
    if ($('recScreen').classList.contains('open')) {
      if(to==='records')return;
      closeRecords();
    }
    if(to==='records')return u.records?.length ? openRecords() : toast('У этого участника пока нет рекордов');
    if(to==='awards')return u.medals?.catalog?.length ? openAchScreen() : toast('У этого участника пока нет наград');
    if(to!==pane)go(to);
  }
  function back() { go(pane==='plot' ? backTo : 'camp'); }
  function go(to, from = 'camp') {
    safeHaptic('selection');
    if (pane==='camp' && to!=='camp') navPush(back);
    if (to==='camp') navForget(back);
    pane=to; backTo=from;
    if(pane==='plot' && from!=='diary')focused=null;
    $('dashboard').dataset.pane=pane;
    syncNav();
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
    const last=rows.at(-1);
    text('currWeightLabel',last.d===today?'Вес сегодня':'Вес · '+when(last.d,{day:'numeric',month:'short'}));
    $('currWeight').classList.toggle('long', fmt(last.weight).length>=6);
    const weight=$('currWeight');
    if (weight.textContent!==fmt(last.weight)) {
      weight.textContent=fmt(last.weight);
      if(!calm())weight.animate?.([{opacity:.7,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
    }
    text('campDelta',delta(last));
    $('campDelta').classList.toggle('plus',last.delta>0);
    text('laneGoal',goal ? (goal.reached?'Цель взята · ':'Цель ')+kg(u.target) : 'Задай цель в боте');
    text('progressText',goal ? goal.pct+'%' : '—');
    text('goalLeft',goal && !goal.reached ? 'Осталось '+kg(goal.left) : '');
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
    const set=H.period(rows,range), {missing,gaps,average}=H.coverage(set);
    const dates=(from,to)=>{
      const year=d=>H.iso(d).slice(0,4);
      const full=d=>when(d,{day:'numeric',month:'long',year:year(d)===year(today)?undefined:'numeric'});
      if(from===to)return full(from);
      return H.month(from)===H.month(to) ? Number(H.iso(from).slice(-2))+'–'+full(to) : full(from)+' — '+full(to);
    };
    const period=dates(set[0].d,set.at(-1).d);
    const info=[['Замеров',set.length],['Средний вес',kg(average)]];
    if(missing){
      info.push(['Дней без замеров',missing]);
      if(gaps.length<=3)for(const g of gaps)info.push(['Без замера',dates(g.from,g.to)]);
    }
    sheet('Замеры',period,info,(missing?'Пунктир отмечает дни без замеров. ':'')+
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
    const set=H.period(rows,range), a=set[0], b=set.at(-1);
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
    const {x,nearest}=H.timeScale(set,left,right);
    const y=v=>+(bottom-(bottom-top)*(v-lo)/(hi-lo)).toFixed(2);
    const Y=r=>y(r.weight), xy=r=>`cx="${x(r)}" cy="${Y(r)}"`;
    const dots=set.length<40 ? 3.9 : 1.8;
    let svg=`<svg aria-hidden="true" viewBox="0 0 ${W} ${height}">`;
    for(const v of levels){
      const h=y(v);
      svg+=`<path class="cp-grid" d="M${left} ${h}H${right+3}"/><text x="${W-2}" y="${h+4}" text-anchor="end">${fmt(v)}</text>`;
    }
    const labels=Math.min(W<345?4:5,b.d-a.d+1);
    for(let i=0;i<labels;i++) {
      const d=a.d+Math.round(i*(b.d-a.d)/Math.max(1,labels-1));
      const label=H.iso(d).split('-'), multi=b.d-a.d>365;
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
    $('cpTrend').disabled=set.length<2;
    $('cpTrend').setAttribute('aria-checked',String(trend));
    $('cpPeriods').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.range===range)));
    text('cpAverage','Среднее '+kg(average));
    text('cpCoverage', missing ? days(missing)+' без замеров' : set.length+' '+plural(set.length,'замер','замера','замеров'));
    $('cpCoverage').classList.toggle('gaps',!!missing);
    text('remaining', !goal ? 'Задай цель в боте' : goal.reached ? 'Цель взята' : 'До цели '+kg(goal.left));
    text('plotPercent',goal ? goal.pct+'%' : '');
    $('cpRuler').disabled=!goal;
    $('cpRuler').style.setProperty('--pct',(goal?.pct||0)+'%');
    function focus(i) {
      const r=set[i];
      focused=r.d;
      graph.setAttribute('aria-valuenow',i+1);
      graph.setAttribute('aria-valuetext',when(r.d)+', '+kg(r.weight)+(trend?', тренд '+kg(r.trend):''));
      $('cpCursor').setAttribute('transform','translate('+x(r)+' 0)');
      $('cpDot').setAttribute('cx',x(r)); $('cpDot').setAttribute('cy',Y(r));
      text('plotLabel',r===b && r.d===today ? 'Вес сегодня' : when(r.d,{day:'numeric',month:'long',year:'numeric'}));
      largeWeight('plotValue',r.weight);
      text('plotDiff',delta(r)); $('plotDiff').classList.toggle('plus',r.delta>0);
      text('plotSpan',trend?'Тренд '+kg(r.trend):r===b && i ? signed(H.round(r.weight-a.weight))+' за период' : '');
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
  function changePage(n) {
    if(!n){
      selected=today;month=H.month(today);feedEnd=today;
    }else if(mode==='feed'){
      const to=Math.min(today,feedEnd+7*n);
      if(to<rows[0].d||to===feedEnd)return;
      feedEnd=to;selected=to;month=H.month(to);
    }else{
      const next=H.shift(month,n);
      if(next<H.month(rows[0].d)||next>H.month(today))return;
      month=next;
      selected=rows.filter(r=>H.month(r.d)===month).at(-1)?.d ?? H.first(month);
    }
    safeHaptic('light');calendar();
  }
  function workoutInfo(w) {
    const distance=Number(w.km), minutes=Number(w.min);
    return [distance>0 ? fmt(+distance.toFixed(2))+' км' : '',minutes>0 ? stMin(Math.round(minutes)) : ''].filter(Boolean).join(' · ');
  }
  function openDay(day){
    const info=[];
    if(day.row) {
      info.push(['Вес',kg(day.row.weight)]);
      if(day.row.delta!==null)info.push([day.row.gap===1?'За сутки':'За '+days(day.row.gap),signed(day.row.delta)]);
    }
    if(day.sleep)info.push(['Сон',stMin(day.sleep)]);
    for(const w of day.workouts)info.push([upper(w.sport||'Тренировка'),workoutInfo(w)||'Записана']);
    const medals=(u.medals?.catalog||[]).filter(m=>m.status==='earned'&&m.date===H.iso(day.d));
    for(const m of medals)info.push(['Награда',m.title]);
    const note=day.row?.gap>1 ? 'Предыдущий замер — '+journalRange(day.d-day.row.gap,day.d-day.row.gap)+'.' : '';
    sheet(upper(when(day.d,{weekday:'long',day:'numeric',month:'long'})),
      day.row ? u.name||'Дневник' : 'Вес в этот день не записан',info,note);
  }
  function paintFeed(state){
    const list=$('feedRows'), entries=H.journal(rows,events,feedEnd);
    list.replaceChildren();
    const latest=entries.find(item=>item.row);
    for(const day of entries){
      const button=document.createElement('button');
      button.type='button';
      if(day.empty){
        button.className='feed-empty';
        button.innerHTML='<b></b><small></small>'+icon('more');
        button.querySelector('b').textContent=day.from===day.to && day.to===today ? 'Сегодня' : journalRange(day.from,day.to);
        button.querySelector('small').textContent=day.from===day.to?'Без замера':'Без замеров';
        button.onclick=()=>{selected=day.to;switchView('month');};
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
      if(sleep)detail('moon',Math.floor(sleep/60)+':'+String(sleep%60).padStart(2,'0'));
      const value=button.querySelector('.feed-mass b');
      if(row){
        largeFeedWeight(value,row.weight);
        const change=button.querySelector('.feed-mass small');
        change.textContent=row.delta===null?'Первый замер':signed(row.delta)+(row.gap>1?' за '+days(row.gap):'');
        change.classList.toggle('up',row.delta>0);
      }else{
        value.textContent='Без замера';value.className='feed-none';
      }
      if(day===latest)button.insertAdjacentHTML('beforeend',WC_SILK);
      button.onclick=()=>{selected=d;month=H.month(d);openDay(day);};
      list.append(button);
    }
    const last=rows.at(-1);
    if(!latest && last.d<feedEnd-6){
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
    $('dateSummary').disabled=!row;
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
      if(active)b.onclick=()=>{safeHaptic('selection');pickDay(d);};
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
    $('showMonth').setAttribute('aria-pressed',String(!feed));
    $('showFeed').setAttribute('aria-pressed',String(feed));
    hide('weekFeed',!feed);hide('calendarPane',feed);
    hide('monthNow',feed?feedEnd===today:selected===today);
    if(feed)text('monthName',journalRange(start,end));
    else $('monthName').innerHTML=upper(when(start,{month:'long'}))+' <span>'+month.slice(0,4)+'</span>';
    $('monthPrev').disabled=start<=rows[0].d;
    $('monthNext').disabled=end>=today;
    $('monthPrev').setAttribute('aria-label',feed?'Предыдущая неделя':'Предыдущий месяц');
    $('monthNext').setAttribute('aria-label',feed?'Следующая неделя':'Следующий месяц');
    const closed=today-1-new Date((today-1)*H.MS).getUTCDay();
    const keys=H.reportMonths(start,end,today);
    const requests=keys.map(key=>{try{return stFetch(u,key);}catch{return null;}});
    function paint(reports,waiting) {
      if(id!==request||pane!=='diary')return;
      events=H.activity(reports);
      const label=feed?'Сон и тренировки':'Тренировки';
      const state=waiting?'Загружаем данные…':reports.some(r=>!r)?'Часть данных недоступна':
        end>closed?label+' по '+when(closed,{day:'numeric',month:'numeric'}):'';
      if(feed)paintFeed(state);else paintMonth(state);
    }
    paint(requests.map(r=>r?.j||r?.s),requests.some(r=>r&&!r.j&&!r.s));
    if(requests.every(r=>r?.j))return;
    Promise.all(requests.map(r=>r && r.p.catch(()=>r.s))).then(reports=>paint(reports,false));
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
    $('cpReadings').onclick=showReadings;
    $('cpRuler').onclick=showGoal;
    $('cpTrend').onclick=()=>{withTrend=!withTrend;safeHaptic('selection');drawPlot();};
    const resizePlot=()=>{if(pane==='plot' && rows?.length)drawPlot();};
    if(window.ResizeObserver)new ResizeObserver(resizePlot).observe($('cpGraph'));
    else window.addEventListener('resize',resizePlot);
    $('homeBack').onclick=back;
    $('campWeather').onclick=showWeather;
    $('campStatus').onclick=showLevels;
    $('openPlot').onclick=()=>{focused=null;go('plot');};
    $('showMonth').onclick=()=>switchView('month');
    $('showFeed').onclick=()=>switchView('feed');
    $('monthPrev').onclick=()=>changePage(-1);
    $('monthNext').onclick=()=>changePage(1);
    $('monthNow').onclick=()=>changePage(0);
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
    const byId=new Map(Object.entries(globalData).map(([k,v])=>[k,H.daily(v?.entries,today)]));
    rows=byId.get(activeUserId)||[];
    if(!rows.length){
      hide('cpStats',true);hide('campAwards',true);
      sheetMedal=null;
      hide('campCard',true);hide('cpMonth',true);hide('cpPlot',true);
      $('cpNav').querySelectorAll('button:not([data-go="camp"])').forEach(b=>b.disabled=true);
      hide('storyRing',true); hide('cpStory',true);
      if(pane!=='camp'){pane='camp';$('dashboard').dataset.pane=pane;navForget(back);syncNav();}
      uid=null; month=null; selected=null; focused=null;
      renderMountain(u,0,null,null);
      toast('Пока нет замеров. Отправьте вес боту.');
    } else {
      hide('cpStats',false);
      hide('campCard',false);hide('cpMonth',false);hide('cpPlot',false);
      $('cpNav').querySelectorAll('button').forEach(b=>b.disabled=false);
      if(uid!==activeUserId || !month || month<H.month(rows[0].d) || month>H.month(today)) {
        uid=activeUserId; feedEnd=today; selected=today; month=H.month(selected); focused=null;
      }
      start=+u.start || rows[0].weight;
      const current=rows.at(-1).weight;
      goal=H.progress(start,u.target,current);
      renderMountain(u,start,u.target||null,current);
      renderStats(u, H.streak(rows,today).current); renderStoryRing(u);
      hide('cpStory',$('storyRing').classList.contains('hidden'));
      const catalog=u.medals?.catalog || [];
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
    const checked=[...byId].filter(([,entries])=>entries.at(-1)?.d===today)
      .map(([id])=>globalData[id].name||'один участник');
    paintLevel(checked);
    text('campDate',when(today));
    watch();
  }
  return {bind, render, syncNav};
})();
