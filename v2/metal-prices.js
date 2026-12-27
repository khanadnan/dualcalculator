import {currencies} from './zakat.js';
export const TROY_GRAMS=31.1034768;
export const TOLA_GRAMS=TROY_GRAMS*3/8;
export const symbols={gold:'XAU',silver:'XAG'};
export const MAX_QUOTE_AGE=96*60*60*1000; // allow a dated last market quote across weekends
const FX_MAX_AGE=48*60*60*1000;
const finitePositive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
function checkedDate(value,now,age){
  const d=typeof value==='number'?value:Date.parse(value);
  if(!Number.isFinite(d)||d>now+5*60*1000||now-d>age)throw Error('Quote is missing a valid recent timestamp.');
  return d;
}
export function parseMetalQuote(raw,metal,now=Date.now()){
  if(!Object.hasOwn(symbols,metal)||raw?.symbol!==symbols[metal]||raw.currency&&raw.currency!=='USD'||!finitePositive(raw.price))throw Error('Invalid metal quote.');
  return {usdPerOunce:raw.price,updatedAt:checkedDate(raw.updatedAt,now,MAX_QUOTE_AGE)};
}
export function parseFx(raw,now=Date.now()){
  if(raw?.result!=='success'||raw.base_code!=='USD'||!raw.rates||typeof raw.rates!=='object')throw Error('Invalid currency rates.');
  const updatedAt=checkedDate(Number(raw.time_last_update_unix)*1000,now,FX_MAX_AGE);
  const rates={USD:1};
  for(const code of Object.keys(currencies))if(code!=='USD'&&finitePositive(raw.rates[code]))rates[code]=raw.rates[code];
  return {rates,updatedAt};
}
export function convertMetalPrice(quote,fx,currency,now=Date.now()){
  if(!quote||!Object.hasOwn(currencies,currency)||!finitePositive(quote.usdPerOunce))throw Error('Metal price unavailable.');
  checkedDate(quote.updatedAt,now,MAX_QUOTE_AGE);
  const rate=currency==='USD'?1:fx?.rates?.[currency];
  if(!finitePositive(rate))throw Error('Currency conversion unavailable.');
  if(currency!=='USD')checkedDate(fx.updatedAt,now,FX_MAX_AGE);
  const perGram=quote.usdPerOunce*rate/TROY_GRAMS;
  if(!finitePositive(perGram))throw Error('Metal price unavailable.');
  return {perGram,updatedAt:quote.updatedAt,fxUpdatedAt:currency==='USD'?null:fx.updatedAt};
}
export function weightToGrams(weight,unit='grams'){
  const n=Number(weight);
  if(String(weight??'').trim()===''||!Number.isFinite(n)||n<0||!['grams','tola'].includes(unit))throw Error('Enter a valid weight and unit.');
  const grams=n*(unit==='tola'?TOLA_GRAMS:1);
  if(!Number.isFinite(grams))throw Error('Weight exceeds the supported range.');
  return grams;
}
export function priceToGram(price,unit='grams'){
  const n=Number(price);
  if(!finitePositive(n)||!['grams','tola'].includes(unit))throw Error('Enter a valid pure metal price and unit.');
  return n/(unit==='tola'?TOLA_GRAMS:1);
}
export function metalValue(weight,purity,price,weightUnit='grams',priceUnit='grams'){
  const w=weightToGrams(weight,weightUnit),p=Number(purity),r=priceToGram(price,priceUnit);
  if(String(weight??'').trim()===''||String(purity??'').trim()===''||String(price??'').trim()===''||!Number.isFinite(w)||w<0||!Number.isFinite(p)||p<=0||p>100||!finitePositive(r))throw Error('Enter valid weight, purity and price per gram.');
  const value=w*(p/100)*r;
  if(!Number.isFinite(value))throw Error('Metal value exceeds the supported range.');
  return value;
}
const memory=new Map(),inflight=new Map();
async function cachedJson(key,url,ttl,validate,{fetcher=fetch,storage,now=Date.now()}={}){
  let cached=memory.get(key);
  if(!cached&&storage){try{cached=JSON.parse(storage.getItem('duocalc-prices-v1-'+key))}catch{}}
  if(cached&&Number.isFinite(cached.fetched)&&now-cached.fetched>=0&&now-cached.fetched<ttl){
    try{return validate(cached.raw,now)}catch{}
  }
  if(inflight.has(key))return inflight.get(key);
  const promise=(async()=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
    try{
      const response=await fetcher(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('Price provider unavailable.');
      const raw=await response.json(),value=validate(raw,now);
      const item={raw,fetched:now};memory.set(key,item);
      if(storage){try{storage.setItem('duocalc-prices-v1-'+key,JSON.stringify(item))}catch{}}
      return value;
    }finally{clearTimeout(timer)}
  })();
  inflight.set(key,promise);
  try{return await promise}finally{inflight.delete(key)}
}
export async function fetchMetalPrices(options={}){
  const metals=options.metals??['gold','silver'];
  const [gold,silver,fx]=await Promise.allSettled([
    metals.includes('gold')?cachedJson('gold','https://api.gold-api.com/price/XAU',5*60*1000,(x,now)=>parseMetalQuote(x,'gold',now),options):null,
    metals.includes('silver')?cachedJson('silver','https://api.gold-api.com/price/XAG',5*60*1000,(x,now)=>parseMetalQuote(x,'silver',now),options):null,
    cachedJson('fx','https://open.er-api.com/v6/latest/USD',60*60*1000,parseFx,options)
  ]);
  return {gold:gold.status==='fulfilled'?gold.value:null,silver:silver.status==='fulfilled'?silver.value:null,fx:fx.status==='fulfilled'?fx.value:null};
}
