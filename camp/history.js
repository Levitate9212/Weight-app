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
  // Story weeks belong to the month that contains their Sunday.
  function workoutMonths(ym, today) {
    const days = weeks(ym);
    const sundays = days.filter((d,i) => i % 7 === 6 && d < today);
    return [...new Set(sundays.map(month))];
  }
  function workouts(reports) {
    const map = new Map();
    for (const report of reports) for (const w of report?.weeks || []) {
      const start = Date.parse(w.from + 'T00:00:00Z') / MS;
      if (!Number.isInteger(start)) continue;
      (w.days || []).forEach((item, i) => {
        if (item?.workouts?.length) map.set(start+i, item.workouts);
      });
    }
    return map;
  }
  return {MS, day, iso, month, first, shift, weeks, daily, streak, levels, shared, progress, period, workoutMonths, workouts, round};
})();
if (typeof module !== 'undefined') module.exports = CampHistory;
