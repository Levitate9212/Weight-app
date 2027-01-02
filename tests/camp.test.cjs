const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('../camp/history.js');
const today = H.first('2026-12') + 29;
const days = (n,end=today) => Array.from({length:n},(_,i)=>({d:end+i-n+1}));
const entry = (d,weight=80) => ({timestamp:d*H.MS+3600000,weight});

test('the 04:00 Kemerovo boundary is independent of the device time zone', () => {
  const ms=Date.parse('2026-12-29T21:00:00Z');
  assert.equal(H.day(ms-1),today-1);
  assert.equal(H.day(ms),today);
});
test('last valid daily value wins even when imports arrive out of order', () => {
  const a=H.daily([entry(today,81.75),entry(today-2,'82,2'),null,entry(today+1),entry(today,-1),
    {timestamp:today*H.MS/1000,weight:81.8},entry(today,'')],today);
  assert.equal(a.length,2);
  assert.deepEqual([a[1].weight,a[1].delta,a[1].gap],[81.75,-.45,2]);
  assert.equal(a[0].delta,null);
  assert.equal(H.daily([],today).length,0);
});
test('joint streaks count consecutive shared days, with one day still open', () => {
  const a=days(40), b=days(15,today-1);
  const s=H.shared([a,b],today);
  assert.deepEqual([s.current,s.best,s.level,s.bothToday],[15,15,2,false]);
  assert.deepEqual(H.shared([b,a],today),s);
  const after=H.shared([a,b],today+1);
  assert.deepEqual([after.current,after.best,after.level],[0,15,2]);
  const resumed=H.shared([a,days(21,today-4).concat(days(2))],today);
  assert.deepEqual([resumed.current,resumed.best,resumed.level,resumed.bothToday],[2,21,3,true]);
});
test('every unlock boundary and missing partner', () => {
  for(const [n,level] of [[0,0],[6,0],[7,1],[13,1],[14,2],[20,2],[21,3],[29,3],[30,4],[59,4],[60,5],[99,5],[100,6],[365,6]]){
    const s=H.shared([days(365),days(n)],today);
    assert.deepEqual([s.current,s.level,s.next?.days],[n,level,[7,14,21,30,60,100][level]]);
  }
  assert.equal(H.shared([days(45)],today).level,0);
  assert.equal(H.shared([days(45)],today).pair,false);
});
test('integer grams and goals in both directions', () => {
  assert.deepEqual(H.progress(100,76,96.4),{pct:15,left:20.4,reached:false});
  assert.equal(H.progress(90,74,81.75).pct,51);
  assert.equal(H.progress(70,80,79.999).pct,99);
  assert.equal(H.progress(70,80,81).pct,100);
  assert.equal(H.progress(90,90,90).pct,100);
  assert.equal(H.progress(100,76,101).pct,0);
  assert.equal(H.progress(70,0,66),null);
});
test('dates, leap years, Monday first, months spanning six weeks', () => {
  assert.equal(H.shift('2027-01',-1),'2026-12');
  assert.equal(H.shift('2026-12',1),'2027-01');
  assert.equal(H.iso(H.weeks('2026-12')[0]),'2026-11-30');
  assert.equal(H.weeks('2026-11').length,42);
  assert.equal(H.weeks('2028-02').filter(d=>H.month(d)==='2028-02').length,29);
});
test('a range ends on the selected day, SMA uses earlier history, missing days stay empty', () => {
  const r=H.daily(days(32).map(({d},i)=>entry(d,i+50)),today);
  assert.equal(H.period(r,14).length,14);
  assert.equal(H.period(r,14,today-2).at(-1).d,today-2);
  assert.equal(H.period(r,7).at(-1).trend,78);
  assert.equal(H.period(r,0).length,32);
  assert.equal(H.period(r.slice(0,-2),7,today).length,5);
});
test('story weeks crossing a month are requested only after their Sunday',()=>{
  assert.deepEqual(H.workoutMonths('2026-12',today),['2026-12']);
  assert.deepEqual(H.workoutMonths('2026-12',H.first('2027-01')+3),['2026-12','2027-01']);
  const workouts=[{sport:'бег',min:40}];
  const reports=[null,{weeks:[{from:'2026-12-28',days:[null,null,{workouts}]}]}];
  assert.deepEqual(H.workouts(reports).get(today),workouts);
});
test('a calendar gap never contributes a synthetic observation to the mean',()=>{
  const points=[0,1,2,3,4,6,7,11,12].map((n,i)=>entry(today-12+n,70+i));
  const rows=H.daily(points,today);
  assert.deepEqual(H.coverage(rows),{gaps:[
    {from:today-7,to:today-7},{from:today-4,to:today-2}
  ],missing:4,average:74});
  assert.equal(rows.at(-1).trend,75);
  assert.deepEqual(rows.map(r=>r.gap),[0,1,1,1,1,2,1,4,1]);
  assert.equal(H.coverage(H.period(rows,7)).missing,3);
  assert.equal(H.coverage([{d:0,weight:74},{d:1,weight:74.01}]).average,74.01);
});
test('chart positions use elapsed days, and interaction selects only recorded dates',()=>{
  const rows=[{d:2},{d:3},{d:7},{d:8}];
  const {x,nearest}=H.timeScale(rows,10,310);
  assert.deepEqual(rows.map(x),[10,60,260,310]);
  assert.deepEqual([-20,10,156,160,161,311,750].map(nearest),[0,0,1,1,2,3,3]);
  const resized=H.timeScale(rows,10,250);
  assert.equal(resized.x(rows[2]),210);
  assert.equal(resized.nearest(209),2);
});
test('one observation is centered and no data is not a zero-weight sample',()=>{
  const row={d:today,weight:69.95};
  const {x,nearest}=H.timeScale([row],10,300);
  assert.equal(x(row),155);
  assert.equal(nearest(300),0);
  assert.deepEqual(H.coverage([row]),{missing:0,gaps:[],average:69.95});
  assert.deepEqual(H.coverage([]),{missing:0,gaps:[],average:null});
});
test('feed groups empty dates without inventing weigh-ins or losing other activity',()=>{
  const workouts=[{sport:'бег',min:36}];
  const events=H.activity([null,{weeks:[{from:'2026-12-21',days:[null,null,null,
    {workouts}, {sleepMin:425}, {sleepMin:null,workouts:[]}, {sleepMin:0}]}]}]);
  const rows=H.daily([entry(today-9,82),entry(today-4,81)],today);
  const items=H.journal(rows,events,today);
  assert.equal(items.length,4);
  assert.deepEqual(items[0],{empty:true,from:today-3,to:today});
  assert.equal(items[1].row.gap,5);
  assert.equal(items[1].row.delta,-1);
  assert.equal(items[2].sleep,425);
  assert.equal(items[2].row,undefined);
  assert.deepEqual(items[3].workouts,workouts);
  assert.equal(items[3].row,undefined);
  assert.deepEqual(H.journal([],new Map(),today),[{empty:true,from:today-6,to:today}]);
});
test('a report is available after its closing Sunday, even over New Year',()=>{
  const jan=H.first('2027-01');
  assert.deepEqual(H.reportMonths(jan-4,jan+2,jan+2),[]);
  assert.deepEqual(H.reportMonths(jan-4,jan+2,jan+3),['2027-01']);
  assert.deepEqual(H.reportMonths(jan-5,jan+1,jan+3),['2026-12','2027-01']);
  const activities=H.activity([{weeks:[{from:'2026-12-28',days:[{date:'2027-01-03',sleepMin:'414'}]}]}]);
  assert.equal(activities.get(jan+2).sleep,414);
});
test('today and last week stay separate and the latest actual measurement wins',()=>{
  const rows=H.daily([...days(14).map(({d})=>entry(d)),entry(today,82)],today);
  const now=H.journal(rows,new Map(),today), prev=H.journal(rows,new Map(),today-7);
  assert.equal(now.length,7);
  assert.equal(now[0].row.weight,82);
  assert.equal(now.at(-1).d,prev[0].d+1);
  assert.equal(prev.at(-1).d,today-13);
});
test('a completed camp does not imply a current joint streak',()=>{
  const past=days(35,today-5);
  const status=H.shared([past,days(41)],today);
  assert.deepEqual([status.level,status.best,status.current,status.bothToday],[4,35,0,false]);
});

test('date-only imports keep their logical day and a second measurement replaces the first',()=>{
 const rows=H.daily([{timestamp:today*H.MS-7*3600e3,dayKey:H.iso(today),weight:90},entry(today,89)],today);
 assert.deepEqual(rows.map(a=>[a.d,a.weight]),[[today,89]]);
 assert.equal(H.daily([{timestamp:today*H.MS-7*3600e3,dayKey:H.iso(today),weight:90}],today)[0].d,today);
});
test('the last calendar days stay empty after a pause',()=>{
 const win=H.windowFor([{d:today-4,weight:77},{d:today-2,weight:79}],7,today);
 assert.equal(win.from,today-6);assert.equal(win.missing,5);assert.equal(win.gaps.length,3);
 assert.equal(win.average,78);
 const scale=H.timeScale(win.set,0,300,win.from,win.end);
 assert.equal(scale.x(win.set[1]),200);assert.equal(scale.nearest(300),1);
});
test('a calendar period with no measurements distinguishes a gap from a zero',()=>{
 const empty=H.windowFor([{d:today-30,weight:70}],14,today);
 assert.equal(empty.average,null);assert.equal(empty.missing,14);
 assert.deepEqual(empty.gaps,[{from:today-13,to:today}]);
});
test('goal overshoot never leaves a remainder in either direction',()=>{
 for(const [a,b,c] of [[100,85,84.7],[70,76,76.3]])assert.deepEqual(H.progress(a,b,c),{pct:100,reached:true,left:0});
 assert.equal(H.progress(100,81.2,97.1).pct,15);
});
test('current week includes December activities at the beginning of January',()=>{
 const map=H.dayMap({days:[{date:'2026-12-31',workouts:[{km:3},null],sleepMin:455},{date:'2027-01-02',sleepMin:0}]});
 const d=H.first('2027-01');
 assert.equal(H.monday(d+1),d-4);
 assert.equal(map.get(d-1).workouts.length,1);
 assert.equal(map.get(d-1).sleep,455);
 assert.equal(map.get(d+1).sleep,null);
});

test('two weeks compare only the days measured and respect the selected end date',()=>{
  const rows=H.daily([entry(today-14,55),entry(today-13,81),entry(today-7,83),
    entry(today-6,80),entry(today-4,83),entry(today,80),entry(today+1,60)],today+1);
  const a=H.weighWeeks(rows,today);
  assert.deepEqual(a.windows.map(w=>[w.from,w.to,w.mean,w.n]),
    [[today-13,today-7,82,2],[today-6,today,81,3]]);
  assert.equal(a.delta,-1);
  assert.equal(H.weighWeeks(rows,today-4).delta,14);
  assert.equal(H.weighWeeks(rows,today-8).delta,null);
  assert.equal(H.weighWeeks([],today).delta,null);
  assert.equal(H.weighWeeks(rows.slice(2),today).delta,null);
});
test('shared achievements keep their original date after a break and ignore future entries',()=>{
  const user=days(116,today+3),partner=days(100,today-13).concat(days(8,today+3));
  const badges=H.teamBadges([user,partner],today);
  assert.deepEqual(badges.map(m=>m.date),[7,30,60,100].map(n=>H.iso(today-113+n)));
  assert.equal(badges[0].current,5);
  assert.equal(badges[0].best,100);
  assert.equal(H.teamBadges([user],today).length,0);
  assert.equal(H.teamBadges([days(90),days(59)],today)[2].status,'locked');
});
test('activity summary uses total matched time and distance and skips missing heart rates',()=>{
  const a=H.sportSummary([{day:3,w:{sport:'бег',km:10,min:50,hr:152}},
    {day:1,w:{sport:'бег',km:2,min:16,hr:138}},{day:2,w:{sport:'бег',min:40}},
    {day:2,w:{sport:'вело',km:80,min:180,hr:192}}],'бег');
  assert.deepEqual([a.km,a.minutes,a.pace,a.pulse,a.pulseN],[12,106,330,145,2]);
  assert.deepEqual(a.points.map(x=>x.pace),[480,null,300]);
});
test('swim pace is seconds per 100m, bike speed km per hour, unknown values stay absent',()=>{
  const sample=(sport,km,min)=>H.sportSummary([{day:1,w:{sport,km,min}}],sport);
  assert.equal(sample('плавание',1.5,30).pace,120);
  assert.equal(sample('велосипед',20,48).pace,25);
  assert.equal(sample('бег',0,29).pace,null);
  assert.equal(sample('бег',-2,0).pulse,null);
  assert.equal(sample('силовая тренировка',null,30).minutes,30);
});
test('an award alone keeps its day in the diary even when there is no measurement',()=>{
  const list=H.journal([],new Map([[today-2,{award:true}]]),today);
  assert.deepEqual(list.map(a=>a.empty?[a.from,a.to]:a.d),[[today-1,today],today-2,[today-6,today-3]]);
});
