import {MIN_YEAR,MAX_YEAR,localToday,dayToHijri,hijriLabel,formatGregorian,shiftMonth,calendarMarkup,upcomingMarkup} from './islamic-calendar.js';

export function initIslamicCalendar(root){
 const $=id=>root.querySelector('#'+id);
 const today=localToday(),initial=dayToHijri(today);
 let state={year:Math.max(MIN_YEAR,Math.min(MAX_YEAR,initial.year)),month:initial.month};
 const year=$('calendar-year'),month=$('calendar-month'),prev=$('calendar-prev'),next=$('calendar-next');
 const goToday=$('calendar-today');
 $('calendar-today-label').textContent=hijriLabel(initial)+' · '+formatGregorian(today);
 $('calendar-upcoming').innerHTML=upcomingMarkup(today);
 const render=()=>{
  const view=calendarMarkup(state.year,state.month,today);
  year.value=String(state.year);month.value=String(state.month);
  $('calendar-title').textContent=view.label;
  $('calendar-range').textContent=view.range;
  $('calendar-body').innerHTML=view.rows;
  $('calendar-month-events').innerHTML=view.monthEvents;
  prev.disabled=state.year===MIN_YEAR&&state.month===1;
  next.disabled=state.year===MAX_YEAR&&state.month===12;
 };
 function change(delta){state=shiftMonth(state.year,state.month,delta);render()}
 prev.addEventListener('click',()=>change(-1));next.addEventListener('click',()=>change(1));
 goToday.addEventListener('click',()=>{state={year:Math.max(MIN_YEAR,Math.min(MAX_YEAR,initial.year)),month:initial.month};render()});
 function select(){const y=Number(year.value),m=Number(month.value);if(Number.isInteger(y)&&y>=MIN_YEAR&&y<=MAX_YEAR&&Number.isInteger(m)&&m>=1&&m<=12){state={year:y,month:m};render()}}
 year.addEventListener('change',select);month.addEventListener('change',select);render();
}
