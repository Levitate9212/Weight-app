// One calendar day in the diary begins at 04:00 in Kemerovo (UTC+7).
// Use integer day numbers for calendar arithmetic even when a phone travels.
const CampHistory = (() => {
  const MS = 86400000;
  const day = ms => Math.floor((ms + 3 * 3600000) / MS);
  const iso = d => new Date(d * MS).toISOString().slice(0, 10);
  const month = d => iso(d).slice(0, 7);
  const first = ym => Date.parse(ym + '-01T00:00:00Z') / MS;
  function shift(ym, n) {
    const [y, m] = ym.split('-').map(Number);
    return month(Date.UTC(y, m - 1 + n, 1) / MS);
  }
  function weeks(ym) {
    const a = first(ym), b = first(shift(ym, 1));
    const start = a - (new Date(a * MS).getUTCDay() + 6) % 7;
    return Array.from({ length: Math.ceil((b - start) / 7) * 7 }, (_, i) => start + i);
  }
  const time = ts => {
    const n = Number(ts);
    return !n ? Date.parse(ts) : n < 1e11 ? n * 1000 : n;
  };
  const kg = v => Number(String(v).replace(',', '.'));
  const round = x => Math.round(x * 1000) / 1000;
  function daily(entries, today) {
    const byDay = new Map();
    for (const e of entries || []) {
      if (!e) continue;
      const timestamp = time(e.timestamp), weight = kg(e.weight), d = day(timestamp);
      if (!(timestamp > 0 && d <= today && weight > 0 && Number.isFinite(weight))) continue;
      if (!byDay.has(d) || byDay.get(d).timestamp <= timestamp) byDay.set(d, { d, timestamp, weight });
    }
    const rows = [...byDay.values()].sort((a, b) => a.d - b.d);
    let sum = 0;
    rows.forEach((r, i) => {
      sum += r.weight - (rows[i - 7]?.weight || 0);
      r.trend = +(sum / Math.min(i + 1, 7)).toFixed(1);
      r.delta = i ? round(r.weight - rows[i - 1].weight) : null;
      r.gap = i ? r.d - rows[i - 1].d : 0;
    });
    return rows;
  }
  // An incomplete day is not a missed day until the following morning.
  function streak(rows, today, partner = null) {
    const other = partner && new Set(partner.map(row => row.d));
    let last = -Infinity, run = 0, best = 0;
    for (const {d} of rows) {
      if (other && !other.has(d)) continue;
      run = d === last + 1 ? run + 1 : 1;
      best = Math.max(best, run);
      last = d;
    }
    return { best, current: last >= today - 1 ? run : 0, bothToday: last === today };
  }
  const levels = [
    {days:7, title:'Костёр у тропы', icon:'flame'},
    {days:14, title:'Мост через ручей', icon:'bridge'},
    {days:21, title:'Фонари у моста', icon:'lantern'},
    {days:30, title:'Второй домик', icon:'house'}
  ];
  function shared(users, today) {
    const pair = users.length === 2;
    const s = pair ? streak(users[0], today, users[1]) : {best:0,current:0,bothToday:false};
    const level = levels.filter(l => l.days <= s.best).length;
    return {...s, pair, level, next: levels[level] || null};
  }
  function progress(start, goal, weight) {
    const grams = v => Math.round(kg(v) * 1000);
    const a = grams(start), b = grams(goal), c = grams(weight);
    if (!(b > 0) || ![a,b,c].every(Number.isFinite)) return null;
    const span = Math.abs(b-a), done = a >= b ? a-c : c-a;
    return { pct: span ? Math.max(0, Math.min(100, Math.floor(done * 100 / span))) : done >= 0 ? 100 : 0,
      reached: done >= span, left: Math.abs(c-b) / 1000 };
  }
  function period(rows, n, end = rows.at(-1)?.d) {
    return rows.filter(r => r.d <= end && (!n || r.d > end - n));
  }
  // Only measure holes between observations. Never insert rows for those days.
  function coverage(set) {
    const gaps=[];
    let missing=0, grams=0;
    set.forEach((r,i)=>{
      grams+=Math.round(r.weight*1000);
      if(i && r.d-set[i-1].d>1){
        gaps.push({from:set[i-1].d+1,to:r.d-1});
        missing+=r.d-set[i-1].d-1;
      }
    });
    return {gaps,missing,average:set.length ? Math.round(grams/(10*set.length))/100 : null};
  }
  function timeScale(set,left,right) {
    const start=set[0].d, span=set.at(-1).d-start;
    const x=r=>span ? +(left+(r.d-start)*(right-left)/span).toFixed(2) : (left+right)/2;
    const nearest=pos=>{
      let lo=0,hi=set.length-1;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(x(set[mid])<pos) lo=mid+1; else hi=mid;
      }
      return lo && pos-x(set[lo-1])<=x(set[lo])-pos ? lo-1 : lo;
    };
    return {x,nearest};
  }
  // Weekly activity reports are keyed by the month of the closing Sunday.
  function reportMonths(start,end,today) {
    const sunday=start+(7-new Date(start*MS).getUTCDay())%7;
    const keys=new Set();
    for(let d=sunday;d<today && d-6<=end;d+=7)keys.add(month(d));
    return [...keys];
  }
  function activity(reports) {
    const map=new Map();
    for(const report of reports)for(const w of report?.weeks||[]){
      const start=Date.parse(w.from+'T00:00:00Z')/MS;
      if(!Number.isInteger(start)||!Array.isArray(w.days))continue;
      w.days.slice(0,7).forEach((item,i)=>{
        if(!item)return;
        const d=item.date ? Date.parse(item.date+'T00:00:00Z')/MS : start+i;
        const date=Number.isInteger(d)&&d>=start&&d<=start+6 ? d : start+i;
        const sleep=Number(item.sleepMin);
        map.set(date,{sleep:Number.isFinite(sleep)&&sleep>0?Math.round(sleep):null,
          workouts:Array.isArray(item.workouts)?item.workouts.filter(Boolean):[]});
      });
    }
    return map;
  }
  function journal(rows,events,end) {
    const byDay=new Map(period(rows,7,end).map(r=>[r.d,r])), list=[];
    for(let d=end;d>end-7;--d) {
      const row=byDay.get(d), info=events.get(d);
      if(!row&&!info?.sleep&&!info?.workouts.length){
        const prev=list.at(-1);
        if(prev?.empty)prev.from=d;
        else list.push({empty:true,from:d,to:d});
      }else list.push({d,row,sleep:info?.sleep,workouts:info?.workouts||[]});
    }
    return list;
  }
  function workoutMonths(ym,today) {
    return reportMonths(first(ym),first(shift(ym,1))-1,today);
  }
  function workouts(reports) {
    return new Map([...activity(reports)].filter(([,v])=>v.workouts.length).map(([d,v])=>[d,v.workouts]));
  }
  return {MS, day, iso, month, first, shift, weeks, daily, streak, levels, shared, progress, period, coverage, timeScale, workoutMonths, workouts, reportMonths, activity, journal, round};
})();
if (typeof module !== 'undefined') module.exports = CampHistory;
