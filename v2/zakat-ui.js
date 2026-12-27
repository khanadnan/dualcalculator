import {formatZakatMoney,zakatEstimate} from './zakat.js';
export function initZakat(form){
  const $=id=>document.getElementById(id), result=$('zakat-results'), error=$('zakat-error'),
    status=$('zakat-copy-status'), copy=$('zakat-copy'), currency=form.elements.currency,
    method=form.elements.method, threshold=form.elements.nisabInput;
  let last=null;
  const money=n=>formatZakatMoney(n,currency.value);
  const invalidate=()=>{last=null;copy.disabled=true;status.textContent='';error.textContent='';result.textContent='Enter your amounts and select Calculate Zakat.'};
  function labels(){
    form.querySelectorAll('[data-currency]').forEach(span=>span.textContent=currency.value);
    const isCustom=method.value==='custom';
    $('nisab-label').textContent=isCustom?'Current Nisab amount':'Current pure '+method.value+' price per gram';
    $('nisab-help').textContent=isCustom?'Enter the confirmed threshold in your chosen currency.': 'We multiply your price by '+(method.value==='gold'?'87.48 g of gold.':'612.36 g of silver.')+' Other scholarly weight standards can be entered as a custom Nisab.';
  }
  function row(label,value,main=false){
    const line=document.createElement('div');line.className='result-row'+(main?' main-result':'');
    const l=document.createElement('span'),v=document.createElement('strong');l.textContent=label;v.textContent=money(value);line.append(l,v);return line;
  }
  function render(){
    result.replaceChildren(row('Estimated Zakat at 2.5%',last.due,true),row('Total assets',last.assets),row('Eligible debts deducted',last.liabilities),row('Net zakatable wealth',last.net),row('Nisab threshold',last.nisab));
    const message=document.createElement('p');message.className='zakat-result-note';message.textContent=last.eligible?'Your net wealth meets the Nisab. Estimate assumes the relevant lunar-year and eligibility conditions are met.':'Your net wealth is below the Nisab you entered. No Zakat is estimated on these amounts.';result.append(message);
    copy.disabled=false;
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();invalidate();
    const invalid=[...form.querySelectorAll('input')].find(input=>!input.validity.valid);
    if(invalid){const section=invalid.closest('details');if(section)section.open=true;error.textContent=invalid.validationMessage;invalid.focus();return}
    try{last=zakatEstimate(Object.fromEntries(new FormData(form)));render();if(matchMedia('(max-width:900px)').matches)$('zakat-result-title').focus()}catch(e){error.textContent=e.message;}
  });
  form.addEventListener('input',invalidate);
  method.addEventListener('change',()=>{threshold.value='';labels();invalidate()});
  currency.addEventListener('change',()=>{threshold.value='';labels();invalidate();$('currency-help').textContent='Currency changed to '+currency.value+'. Existing asset amounts have not been converted. Check them and enter a new Nisab in '+currency.value+'.'});
  form.addEventListener('reset',()=>setTimeout(()=>{form.querySelector('details').open=false;$('currency-help').textContent='Enter every amount in the same currency. No exchange-rate conversion is performed.';labels();invalidate()},0));
  copy.addEventListener('click',async()=>{if(!last)return;try{await navigator.clipboard.writeText(result.innerText);status.textContent='Copied.'}catch{status.textContent='Copy unavailable; select and copy the result manually.'}});
  labels();invalidate();
}
