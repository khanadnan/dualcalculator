// Tabular Islamic civil calendar (Friday epoch; Unicode CLDR type II).
// UTC day numbers avoid DST and timezone-dependent off-by-one errors.
export const HIJRI_MONTHS=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Sha’ban','Ramadan','Shawwal','Dhul Qa’dah','Dhul Hijjah'];
export const MIN_YEAR=1300,MAX_YEAR=1600;
const DAY=86400000, EPOCH=Date.UTC(622,6,19)/DAY;
const gregFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const shortFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
export const formatGregorian=day=>gregFmt.format(day*DAY);
export const localToday=(now=new Date())=>Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/DAY;
export const isLeap=year=>(11*year+14)%30<11;
export function monthLength(year,month){
 if(!Number.isInteger(year)||year<1||!Number.isInteger(month)||month<1||month>12)throw Error('Invalid Hijri month');
 return month===12?(isLeap(year)?30:29):month%2?30:29;
}
export function hijriToDay(year,month,day=1){
 if(!Number.isInteger(day)||day<1||day>monthLength(year,month))throw Error('Invalid Hijri day');
 return EPOCH+(year-1)*354+Math.floor((3+11*year)/30)+Math.ceil(29.5*(month-1))+day-1;
}
export function dayToHijri(day){
 if(!Number.isInteger(day)||day<EPOCH)throw Error('Invalid calendar date');
 let year=Math.floor((30*(day-EPOCH)+10646)/10631);
 while(hijriToDay(year+1,1)<=day)year++;
 while(hijriToDay(year,1)>day)year--;
 let month=1;
 while(month<12&&hijriToDay(year,month+1)<=day)month++;
 return {year,month,day:day-hijriToDay(year,month)+1};
}
export const hijriLabel=({year,month,day})=>day+' '+HIJRI_MONTHS[month-1]+' '+year+' AH';
export const EVENTS=[
 {month:1,day:1,name:'Islamic New Year'},
 {month:1,day:10,name:'Ashura'},
 {month:9,day:1,name:'Ramadan begins'},
 {month:9,day:21,name:'Last ten nights of Ramadan (begin the preceding evening)'},
 {month:10,day:1,name:'Eid al-Fitr'},
 {month:12,day:8,name:'Hajj begins'},
 {month:12,day:9,name:'Day of Arafah'},
 {month:12,day:10,name:'Eid al-Adha'}
];
export function monthModel(year,month){
 const first=hijriToDay(year,month),length=monthLength(year,month);
 const offset=(new Date(first*DAY).getUTCDay()+6)%7; // Monday first
 const cells=Array.from({length:Math.ceil((offset+length)/7)*7},(_,i)=>{
  const d=i-offset+1;
  return d<1||d>length?null:{hijri:d,absolute:first+d-1,event:EVENTS.find(e=>e.month===month&&e.day===d)?.name};
 });
 const weeks=Array.from({length:cells.length/7},(_,index)=>cells.slice(index*7,index*7+7));
 return {year,month,length,first,last:first+length-1,weeks,events:EVENTS.filter(e=>e.month===month)};
}
export function upcomingEvents(today,limit=5){
 const {year}=dayToHijri(today);
 return [year,year+1].flatMap(y=>EVENTS.map(e=>({...e,year:y,absolute:hijriToDay(y,e.month,e.day)})))
  .filter(e=>e.absolute>=today).sort((a,b)=>a.absolute-b.absolute).slice(0,limit).map(e=>({...e,remaining:e.absolute-today}));
}
export function shiftMonth(year,month,delta){
 const next=year*12+month-1+delta;
 const y=Math.floor(next/12),m=next-y*12+1;
 if(y<MIN_YEAR||y>MAX_YEAR)return {year,month};
 return {year:y,month:m};
}
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function calendarMarkup(year,month,today=null){
 const m=monthModel(year,month),label=HIJRI_MONTHS[month-1]+' '+year+' AH';
 return {label,range:formatGregorian(m.first)+' – '+formatGregorian(m.last),
  rows:m.weeks.map(week=>'<tr>'+week.map(c=>c?'<td'+(c.absolute===today?' aria-current="date"':'')+(c.event?' class="calendar-event"':'')+'><div class="calendar-day"><strong>'+c.hijri+'</strong><span>'+shortFmt.format(c.absolute*DAY)+'</span>'+(c.event?'<span class="event-dot" aria-hidden="true"></span><span class="sr-only">'+esc(c.event)+'</span>':'')+'</div></td>':'<td class="calendar-empty"></td>').join('')+'</tr>').join(''),
  monthEvents:m.events.length?'<ul class="calendar-month-events">'+m.events.map(e=>'<li><strong>'+e.day+' '+esc(HIJRI_MONTHS[month-1])+'</strong> · '+esc(e.name)+'</li>').join('')+'</ul>':'<p class="muted">No listed observances in this month.</p>'
 };
}
export function upcomingMarkup(today){
 return upcomingEvents(today).map(e=>'<li><div><strong>'+esc(e.name)+'</strong><span>'+esc(hijriLabel(e))+' · '+formatGregorian(e.absolute)+'</span></div><span class="event-count">'+(e.remaining===0?'Today':e.remaining+' days')+'</span></li>').join('');
}
