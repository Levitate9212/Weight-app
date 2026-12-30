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
  for(const [n,level] of [[0,0],[6,0],[7,1],[13,1],[14,2],[20,2],[21,3],[29,3],[30,4],[365,4]]){
    const s=H.shared([days(365),days(n)],today);
    assert.deepEqual([s.current,s.level,s.next?.days],[n,level,[7,14,21,30][level]]);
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
