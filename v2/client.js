const $=s=>document.querySelector(s);
const theme=$('#theme');
function updateTheme(){theme.setAttribute('aria-label',document.documentElement.dataset.theme==='dark'?'Switch to light theme':'Switch to dark theme');theme.textContent=document.documentElement.dataset.theme==='dark'?'☀':'◐'}
updateTheme();theme.addEventListener('click',()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('dualcalc-theme',t)}catch{}updateTheme()});
const filter=$('#filter');
if(filter){filter.value=new URLSearchParams(location.search).get('q')||'';const apply=()=>{let count=0;const q=filter.value.trim().toLowerCase().split(/\s+/);document.querySelectorAll('[data-tool]').forEach(e=>{const show=q.every(w=>e.dataset.search.toLowerCase().includes(w));e.hidden=!show;if(show)count++});document.querySelectorAll('.directory-group').forEach(e=>e.hidden=!e.querySelector('[data-tool]:not([hidden])'));$('#filter-status').textContent=count+' calculators found'};filter.addEventListener('input',apply);apply()}
const islamicCalendar=$('#islamic-calendar');
if(islamicCalendar){const {initIslamicCalendar}=await import('./islamic-calendar-ui.js');initIslamicCalendar(islamicCalendar)}
const zakatForm=$('#zakat-form');
if(zakatForm){const {initZakat}=await import('./zakat-ui.js');initZakat(zakatForm)}
const form=$('#tool-form');
if(form){
 const {tools,calculate,resultText}=await import('./catalog.js');
 const {createFormValidation}=await import('./form-validation.js');
 const validator=createFormValidation(form);
 const tool=tools.find(t=>t.slug===form.dataset.slug),output=$('#results'),error=$('#error'),copy=$('#copy-result'),status=$('#copy-status');
 const invalidate=(message='Select Calculate to update the result.')=>{output.textContent=message;error.textContent='';status.textContent='';copy.disabled=true};
 const syncShape=()=>{
   if(!['area-calculator','volume-calculator'].includes(tool.slug))return;
   const irrelevant=['circle','cylinder'].includes(form.elements.f0.value);
   const width=form.elements.f2; width.disabled=irrelevant;width.closest('.calc-field').hidden=irrelevant;
   form.querySelector('label[for="field-1"]').textContent=irrelevant?'Radius':form.elements.f0.value==='triangle'?'Base':'Length';
   form.querySelector('label[for="field-2"]').textContent=form.elements.f0.value==='triangle'?'Perpendicular height':'Width';
 };
 const currencyIndex=tool.fields.findIndex(f=>f.label==='Choose your currency');
 const isImport=tool.slug==='import-duty-calculator';
 const destinations=isImport?(await import('./import-duty.js')).importDestinations:null;
 const syncCurrency=(changed=false)=>{
   if(currencyIndex>=0){$('#input-currency').textContent=form.elements['f'+currencyIndex].value;return}
   if(!isImport)return;
   const d=destinations[form.elements.f4.value];
   $('#input-currency').textContent=d.currency;
   $('#import-country-note').textContent=d.note;
   $('#import-standard-rate').textContent=d.rate+'%';
   $('#import-rate-source').href=d.rateSource;
   $('#import-base-source').href=d.baseSource;
   $('#import-tariff').href=d.tariff;
   form.querySelector('label[for="field-2"]').textContent=d.tax+' rate (%)';
   if(changed){form.elements.f0.value='';form.elements.f1.value='';form.elements.f2.value=d.rate;form.elements.f3.value=0}
 };
 const show=()=>{
   invalidate();
   if(!validator.validate()){output.textContent='Check the highlighted fields to continue.';error.textContent='Check the highlighted fields.';return}
   try{
     const rows=calculate(tool,tool.fields.map((_,j)=>form.elements['f'+j].value));
     output.replaceChildren();
     rows.forEach((r,j)=>{const line=document.createElement('div');line.className='result-row'+(j===0?' main-result':'');const label=document.createElement('span'),value=document.createElement('strong');label.textContent=r.label;value.textContent=resultText(r);line.append(label,value);output.append(line)});
     error.textContent='';status.textContent='';copy.disabled=false;
     if(matchMedia('(max-width:900px)').matches)$('#result-title').focus();
   }catch(e){invalidate('Check your inputs.');error.textContent=e.message}
 };
 form.addEventListener('submit',e=>{e.preventDefault();show()});
 form.addEventListener('input',e=>{syncShape();validator.refresh(e.target);invalidate()});
 form.addEventListener('change',e=>{syncShape();syncCurrency(isImport&&e.target===form.elements.f4);if(isImport&&e.target===form.elements.f4)validator.clear();else validator.refresh(e.target);invalidate()});
 form.addEventListener('reset',()=>setTimeout(()=>{syncShape();syncCurrency();validator.clear();invalidate('Enter values and select Calculate.')},0));
 copy.disabled=!output.querySelector('.result-row');
 copy.onclick=async()=>{if(copy.disabled)return;try{await navigator.clipboard.writeText(output.innerText);status.textContent='Copied.'}catch{status.textContent='Copy unavailable; select and copy the result manually.'}};
 syncShape();syncCurrency();
}
const calc=$('#scientific');
if(calc){const {evaluateExpression,formatNumber}=await import('./engine.js');const {normalizeMathText}=await import('./safepaste.js');const input=$('#expression'),result=$('#math-result'),angle=$('#angle'),status=$('#math-status'),fieldError=$('#math-error'),history=$('#history');let ans=null,memory=null,lastResult=null;
 const clearMathError=()=>{fieldError.textContent='';input.removeAttribute('aria-invalid')};
 const evaluate=()=>evaluateExpression(normalizeMathText(input.value),{angleMode:angle.value,ansValue:ans});
 const setMode=m=>{calc.dataset.mode=m;$('#science-keys').hidden=m!=='scientific';calc.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)))};
 setMode(calc.dataset.mode);calc.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
 const append=t=>{const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;input.value=input.value.slice(0,start)+t+input.value.slice(end);input.focus();clearMathError();input.setSelectionRange(start+t.length,start+t.length);lastResult=null;result.textContent='';status.textContent=''};
 function reset(){input.value='';result.textContent='0';lastResult=null;status.textContent='';clearMathError();input.focus()}
 function equals(){clearMathError();try{if(!input.value.trim())throw Error('Enter an expression.');const original=input.value,v=evaluate(),f=formatNumber(v);if(f==='Error')throw Error('Math error.');result.textContent=f;input.value=f;ans=v;lastResult=v;const item=document.createElement('li'),btn=document.createElement('button');btn.type='button';btn.textContent=original+' = '+f;btn.onclick=()=>{input.value=f;result.textContent=f;lastResult=v;clearMathError();input.focus()};item.append(btn);history.prepend(item);if(history.children.length>100)history.lastChild.remove();status.textContent=''}catch(e){result.textContent='Error';lastResult=null;status.textContent='';fieldError.textContent=e.message;input.setAttribute('aria-invalid','true');input.focus()}}
 function mem(k){try{if(k==='MC')memory=null;else if(k==='MR'){if(memory!==null)append(formatNumber(memory))}else{const v=lastResult??(input.value?evaluate():ans??0);memory=(memory??0)+(k==='M+'?v:-v);if(!Number.isFinite(memory)){memory=null;throw Error('Memory overflow.')}}$('#memory').textContent=memory===null?'No memory stored':'Memory: '+formatNumber(memory)}catch(e){status.textContent=e.message}}
 const map={'÷':'/','×':'*','−':'-','π':'pi','ANS':'ans','√':'sqrt(','∛':'cbrt(','x²':'^2','xʸ':'^','10ˣ':'pow10(','eˣ':'exp(','n!':'!','1/x':'inv('};
 calc.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{const k=b.dataset.key;if(k==='=')equals();else if(['C','CE'].includes(k))reset();else if(['MC','MR','M+','M−'].includes(k))mem(k);else if(k==='⌫'){const start=input.selectionStart??input.value.length,end=input.selectionEnd??start;input.value=input.value.slice(0,start===end?Math.max(0,start-1):start)+input.value.slice(end);input.focus();input.setSelectionRange(Math.max(0,start-(start===end?1:0)),Math.max(0,start-(start===end?1:0)));result.textContent='';lastResult=null;clearMathError()}else if(k==='±'){input.value=input.value?'neg('+input.value+')':'-';input.focus();lastResult=null;result.textContent='';clearMathError()}else if(['sin','cos','tan','asin','acos','atan','ln','log','abs'].includes(k))append(k+'(');else append(map[k]??k)});
 input.addEventListener('input',()=>{lastResult=null;result.textContent='';status.textContent='';clearMathError()});input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key==='='){e.preventDefault();equals()}else if(e.key==='Escape')reset()});
 $('#clear-history').onclick=()=>history.replaceChildren();$('#copy-math').onclick=async()=>{try{await navigator.clipboard.writeText(result.textContent||input.value);status.textContent='Copied.'}catch{status.textContent='Copy unavailable.'}};
}


const flagSelects=document.querySelectorAll("select[data-flag-picker]");
if(flagSelects.length){const {enhanceFlagPicker}=await import("./flag-picker.js");flagSelects.forEach(enhanceFlagPicker)}
