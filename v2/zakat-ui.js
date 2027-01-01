import {formatZakatMoney,zakatEstimate,nisabWeights,calculateNisab} from './zakat.js';
import {createFormValidation} from './form-validation.js';
import {fetchMetalPrices,convertMetalPrice,metalValue,TOLA_GRAMS,weightToGrams,priceToGram} from './metal-prices.js';
export function initZakat(form){
  const $=id=>document.getElementById(id), result=$('zakat-results'), error=$('zakat-error'),
    status=$('zakat-copy-status'), copy=$('zakat-copy'), currency=form.elements.currency,
    method=form.elements.method, threshold=form.elements.nisabInput, nisabSource=form.elements.nisabSource,
    refresh=$('metal-refresh'), holdings=[...form.querySelectorAll('[data-metal]')];
  const validator=createFormValidation(form);
  const metals=holdings.map(block=>block.dataset.metal), nisabUnit=form.elements.nisabUnit;
  const weightText=n=>n.toLocaleString('en-GB',{maximumFractionDigits:4});
  let last=null, market=null, fetching=false;
  const money=n=>formatZakatMoney(n,currency.value);
  const rateMoney=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:currency.value,currencyDisplay:'code',minimumFractionDigits:2,maximumFractionDigits:5}).format(n);
  const stamp=t=>new Date(t).toLocaleString('en-GB',{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'})+' UTC';
  const quote=metal=>{try{return convertMetalPrice(market?.[metal],market?.fx,currency.value)}catch{return null}};
  const quoteText=q=>q?'Market quote '+stamp(q.updatedAt)+(q.fxUpdatedAt?' · FX '+stamp(q.fxUpdatedAt):''):'Latest market quote unavailable';
  const invalidate=()=>{last=null;copy.disabled=true;status.textContent='';error.textContent='';result.textContent='Enter your amounts and select Calculate Zakat.'};
  const setVisible=(el,visible)=>{el.hidden=!visible;el.querySelectorAll('input,select').forEach(x=>x.disabled=!visible)};
  function holdingInput(block,strict=false){
    const m=block.dataset.metal,e=form.elements;
    if(e[m+'Entry'].value==='value'){
      const v=e[m].value===''?0:Number(e[m].value);
      if(!Number.isFinite(v)||v<0)throw Error('Enter a valid '+m+' value.');
      return {value:v,source:'Entered total value'};
    }
    const weight=e[m+'Grams'].value;
    if(weight===''||Number(weight)===0)return {value:0,source:'No weight entered'};
    const purity=e[m+'Purity'].value==='custom'?e[m+'CustomPurity'].value:e[m+'Purity'].value;
    const marketMode=e[m+'PriceSource'].value==='market';
    const q=marketMode?quote(m):null;
    if(marketMode&&!q)throw Error('Latest '+m+' price unavailable. Select your own price or enter a total value.');
    const weightUnit=e[m+'WeightUnit'].value,priceUnit=marketMode?'grams':e[m+'PriceUnit'].value;
    const price=marketMode?q.perGram:e[m+'Price'].value;
    const grams=weightToGrams(weight,weightUnit);
    return {value:metalValue(weight,purity,price,weightUnit,priceUnit),usesMarket:marketMode,source:weightText(Number(weight))+(weightUnit==='tola'?' tola = '+weightText(grams)+' g':' g')+' · '+(marketMode?quoteText(q):'Your entered price')+' · '+rateMoney(Number(price))+(priceUnit==='tola'?'/tola':'/g')};
  }
  function syncHoldings(){
    for(const block of holdings){
      const m=block.dataset.metal,e=form.elements,w=e[m+'Entry'].value==='weight';
      setVisible(block.querySelector('[data-mode="value"]'),!w);
      setVisible(block.querySelector('[data-mode="weight"]'),w);
      setVisible(block.querySelector('[data-custom-purity]'),w&&e[m+'Purity'].value==='custom');
      setVisible(block.querySelector('[data-manual-price]'),w&&e[m+'PriceSource'].value==='manual');
      const hasWeight=w&&Number(e[m+'Grams'].value)>0;
      e[m+'CustomPurity'].required=hasWeight&&e[m+'Purity'].value==='custom';
      e[m+'Price'].required=hasWeight&&e[m+'PriceSource'].value==='manual';
      if(w){const out=$(m+'-holding-value'),equivalent=$(m+'-weight-equivalent');
        const weight=e[m+'Grams'].value,unit=e[m+'WeightUnit'].value;
        equivalent.textContent='1 tola = 11.6638 grams. Choose the unit of your weight.';
        if(weight!==''){try{const grams=weightToGrams(weight,unit);equivalent.textContent=weightText(Number(weight))+(unit==='tola'?' tola ≈ '+weightText(grams)+' grams':' grams ≈ '+weightText(grams/TOLA_GRAMS)+' tola')+' · 1 tola = 11.6638 g.'}catch{}}
        try{
        if(!e[m+'Grams'].value){out.textContent='Enter weight to estimate value.';continue}
        const h=holdingInput(block);out.textContent='Estimated value: '+money(h.value)+' · '+h.source;
      }catch(ex){out.textContent=ex.message}}
    }
  }
  function syncNisab(){
    const custom=method.value==='custom',manual=custom||nisabSource.value==='manual',m=method.value.split('-')[0];
    setVisible($('nisab-source-field'),!custom);setVisible($('nisab-input-field'),manual);setVisible($('nisab-unit-field'),!custom&&manual);
    $('nisab-label').textContent=custom?'Current Nisab amount':'Current pure '+m+' price';
    $('nisab-help').textContent=custom?'Enter a confirmed threshold in your currency.':'We convert your price to a per-gram rate, then multiply by '+nisabWeights[method.value]+' g.';
    if(custom){$('nisab-preview').textContent='';return;}
    const q=manual?null:quote(m);
    try{
      const price=manual?(threshold.value?priceToGram(threshold.value,nisabUnit.value):null):q?.perGram;
      $('nisab-preview').textContent=price>0?'Estimated Nisab: '+money(calculateNisab(method.value,price))+(q?' · '+quoteText(q):' · Your entered price'):manual?'Enter the current local price per gram or tola.':'Latest '+m+' price unavailable. Choose your own price or enter a confirmed Nisab.';
    }catch{$('nisab-preview').textContent='Enter a valid price.'}
  }
  function labels(){
    form.querySelectorAll('[data-currency]').forEach(span=>span.textContent=currency.value);
    syncHoldings();syncNisab();
  }
  function renderBoard(){
    let count=0;
    for(const m of metals){
      const q=quote(m);
      $(m+'-quote').textContent=q?rateMoney(q.perGram)+'/g':fetching?'Loading…':'Unavailable';
      $(m+'-quote-tola').textContent=q?rateMoney(q.perGram*TOLA_GRAMS)+'/tola':'';
      $(m+'-time').textContent=q?('Quote: '+stamp(q.updatedAt)+(Date.now()-q.updatedAt>24*60*60*1000?' · last market quote':'')):'Enter a local price manually';
      if(q)count++;
    }
    $('metal-fx-time').textContent=currency.value==='USD'?'(No currency conversion)':market?.fx?.updatedAt?'(FX: '+stamp(market.fx.updatedAt)+')':'(FX unavailable)';
    $('metal-price-status').textContent=fetching?'Checking market sources…':count===metals.length?'Latest available spot quotes. Markets may be closed on weekends and holidays.':count?'One quote is unavailable; use a manual price where needed.':'Market prices could not be loaded. Manual price and total-value entry are available.';
    refresh.disabled=fetching;
    labels();
  }
  async function load(){
    if(fetching)return;
    fetching=true;renderBoard();
    try{let storage;try{storage=localStorage}catch{}market=await fetchMetalPrices({storage,metals})}catch{market=null}
    finally{fetching=false;renderBoard();if(last&&(Object.values(last.metals).some(h=>h.usesMarket)||last.nisabSource.startsWith('Market quote')))invalidate()}
  }
  function row(label,value,main=false){
    const line=document.createElement('div');line.className='result-row'+(main?' main-result':'');
    const l=document.createElement('span'),v=document.createElement('strong');l.textContent=label;v.textContent=money(value);line.append(l,v);return line;
  }
  function render(){
    result.replaceChildren(row('Estimated Zakat at 2.5%',last.due,true),row('Total assets',last.assets));
    for(const [m,h] of Object.entries(last.metals))if(h.value>0){result.append(row(m==='gold'?'Gold value':'Silver value',h.value));const note=document.createElement('p');note.className='metal-result-source';note.textContent=h.source;result.append(note)}
    if(!form.dataset.specialist)result.append(row('Eligible debts deducted',last.liabilities));
    result.append(row('Net zakatable wealth',last.net),row('Nisab threshold',last.nisab));
    const meta=document.createElement('p');meta.className='metal-result-source';meta.textContent='Nisab: '+last.nisabSource;result.append(meta);
    const message=document.createElement('p');message.className='zakat-result-note';message.textContent=last.eligible?'Your net wealth meets the Nisab. Estimate assumes the relevant lunar-year and eligibility conditions are met.':'Your net wealth is below your selected Nisab. No Zakat is estimated on these amounts.';result.append(message);
    copy.disabled=false;
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();invalidate();
    labels();
    if(!validator.validate()){error.textContent='Check the highlighted fields.';return}
    try{
      const values=Object.fromEntries(new FormData(form)),metals={};
      for(const block of holdings){const m=block.dataset.metal;try{metals[m]=holdingInput(block,true);values[m]=metals[m].value}catch(ex){validator.report(form.elements[m+'PriceSource'],ex.message);throw ex}}
      let origin=method.value==='custom'?'Your confirmed threshold':'Your entered price';
      if(method.value!=='custom'&&nisabSource.value==='market'){
        const q=quote(method.value.split('-')[0]);
        if(!q){const message='Latest Nisab price unavailable. Choose your own price or enter a confirmed Nisab amount.';validator.report(nisabSource,message);throw Error(message)}
        values.nisabInput=q.perGram;origin=quoteText(q)+' · '+rateMoney(q.perGram)+'/g';
      }
      if(method.value!=='custom'&&nisabSource.value==='manual'){values.nisabInput=priceToGram(threshold.value,nisabUnit.value);origin+=' · '+rateMoney(Number(threshold.value))+(nisabUnit.value==='tola'?'/tola':'/g');}
      last={...zakatEstimate(values),metals,nisabSource:origin};render();if(matchMedia('(max-width:900px)').matches)$('zakat-result-title').focus()
    }catch(ex){error.textContent=ex.message;}
  });
  form.addEventListener('input',e=>{invalidate();labels();validator.refresh(e.target)});
  form.addEventListener('change',e=>{validator.refresh(e.target)});
  method.addEventListener('change',()=>{threshold.value='';labels();validator.clear();invalidate()});
  nisabSource.addEventListener('change',()=>{threshold.value='';labels();validator.clear();invalidate()});
  currency.addEventListener('change',()=>{
    threshold.value='';for(const block of holdings){const field=form.elements[block.dataset.metal+'Price'];field.value=''}
    renderBoard();validator.clear();invalidate();$('currency-help').textContent='Currency changed to '+currency.value+'. Market prices convert automatically; check your entered asset values and re-enter manual prices and Nisab.'
  });
  form.addEventListener('reset',()=>setTimeout(()=>{form.querySelectorAll('details').forEach(d=>d.open=false);$('currency-help').textContent='All amounts must use your chosen currency. Market prices convert automatically; your entered amounts do not.';renderBoard();validator.clear();invalidate()},0));
  refresh.addEventListener('click',load);
  copy.addEventListener('click',async()=>{if(!last)return;try{await navigator.clipboard.writeText(result.innerText);status.textContent='Copied.'}catch{status.textContent='Copy unavailable; select and copy the result manually.'}});
  labels();invalidate();load();
}
