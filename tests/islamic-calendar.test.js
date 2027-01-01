import test from 'node:test';
import assert from 'node:assert/strict';
import {MIN_YEAR,MAX_YEAR,HIJRI_MONTHS,hijriToDay,dayToHijri,monthLength,monthModel,upcomingEvents,shiftMonth,formatGregorian,localToday,calendarMarkup,EVENTS} from '../v2/islamic-calendar.js';
const utc=(y,m,d)=>Date.UTC(y,m-1,d)/86400000;
test('Islamic calendar matches established civil date examples and converter',()=>{
 assert.deepEqual(dayToHijri(utc(2026,1,1)),{year:1447,month:7,day:12});
 assert.equal(hijriToDay(1448,9,1),utc(2027,2,8));
 assert.equal(hijriToDay(1448,10,1),utc(2027,3,10));
 assert.equal(hijriToDay(1448,12,10),utc(2027,5,17));
 assert.equal(formatGregorian(hijriToDay(1448,9,1)),'8 Feb 2027');
});
test('all 3,612 supported Hijri months match the independent Intl civil calendar',()=>{
 const intl=new Intl.DateTimeFormat('en-GB-u-ca-islamic-civil',{year:'numeric',month:'numeric',day:'numeric',timeZone:'UTC'});
 for(let y=MIN_YEAR;y<=MAX_YEAR;y++)for(let m=1;m<=12;m++){
  const length=monthLength(y,m),model=monthModel(y,m);
  assert.ok(length===29||length===30);
  assert.equal(model.weeks.flat().filter(Boolean).length,length);
  for(const d of [1,length]){
   const absolute=hijriToDay(y,m,d),p=Object.fromEntries(intl.formatToParts(absolute*86400000).map(x=>[x.type,x.value]));
   assert.deepEqual({year:+p.year,month:+p.month,day:+p.day},{year:y,month:m,day:d});
   assert.deepEqual(dayToHijri(absolute),{year:y,month:m,day:d});
  }
  assert.equal(model.last,model.first+length-1);
  assert.equal(hijriToDay(m===12?y+1:y,m===12?1:m+1),model.last+1);
 }
});
test('calendar navigation, local date and invalid date guards',()=>{
 assert.deepEqual(shiftMonth(1448,12,1),{year:1449,month:1});
 assert.deepEqual(shiftMonth(1448,1,-1),{year:1447,month:12});
 assert.deepEqual(shiftMonth(MIN_YEAR,1,-1),{year:MIN_YEAR,month:1});
 assert.deepEqual(shiftMonth(MAX_YEAR,12,1),{year:MAX_YEAR,month:12});
 assert.equal(localToday(new Date(2027,0,1,23,59)),utc(2027,1,1));
 assert.throws(()=>hijriToDay(1448,13,1));assert.throws(()=>hijriToDay(1448,2,30));
});
test('upcoming dates and event marks are correct and roll over Islamic years',()=>{
 const start=hijriToDay(1448,9,1);
 const events=upcomingEvents(start);
 assert.equal(events[0].name,'Ramadan begins');assert.equal(events[0].remaining,0);
 assert.ok(events.some(e=>e.name==='Eid al-Fitr'));
 assert.equal(upcomingEvents(hijriToDay(1448,12,11),1)[0].year,1449);
 assert.ok(EVENTS.every(e=>e.day<=monthLength(1448,e.month)));
 const view=calendarMarkup(1448,9,start);
 assert.equal(view.label,'Ramadan 1448 AH');
 assert.match(view.rows,/aria-current="date"/);
 assert.match(view.rows,/Ramadan begins/);
 assert.match(view.monthEvents,/Last ten nights/);
 assert.equal(HIJRI_MONTHS.length,12);
});
