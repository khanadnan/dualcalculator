import test from 'node:test';
import assert from 'node:assert/strict';
import {TROY_GRAMS,TOLA_GRAMS,weightToGrams,priceToGram,parseMetalQuote,parseFx,convertMetalPrice,metalValue,fetchMetalPrices} from '../v2/metal-prices.js';
import {zakatEstimate,calculateNisab} from '../v2/zakat.js';
const now=Date.parse('2026-12-27T12:00:00Z');
const quote=(symbol,price,at=now)=>({symbol,currency:'USD',price,updatedAt:new Date(at).toISOString()});
const fx={result:'success',base_code:'USD',time_last_update_unix:now/1000,rates:{GBP:.8,PKR:280,EUR:.9}};
test('per-troy-ounce quotes convert correctly to local pure-metal price per gram',()=>{
 const gold=parseMetalQuote(quote('XAU',TROY_GRAMS*100),'gold',now), rates=parseFx(fx,now);
 assert.equal(convertMetalPrice(gold,rates,'GBP',now).perGram,80);
 assert.equal(convertMetalPrice(gold,rates,'PKR',now).perGram,28000);
 assert.equal(convertMetalPrice(gold,null,'USD',now).perGram,100);
 assert.throws(()=>convertMetalPrice(gold,null,'GBP',now));
 assert.throws(()=>convertMetalPrice(gold,rates,'AED',now));
});
test('reject stale future and invalid provider prices; allow a dated weekend quote',()=>{
 assert.throws(()=>parseMetalQuote(quote('XAG',0),'silver',now));
 assert.throws(()=>parseMetalQuote(quote('XAU',5),'silver',now));
 assert.throws(()=>parseMetalQuote(quote('XAU',100,now-5*86400000),'gold',now));
 assert.throws(()=>parseMetalQuote(quote('XAU',100,now+86400000),'gold',now));
 assert.ok(parseMetalQuote(quote('XAU',100,now-2*86400000),'gold',now));
 assert.throws(()=>parseFx({...fx,time_last_update_unix:now/1000-3*86400},now));
});
test('weight and price calculate purity-adjusted values and Zakat without double counting',()=>{
 assert.equal(metalValue(100,75,80),6000);
 assert.equal(metalValue(1000,92.5,1),925);
 assert.ok(Math.abs(metalValue(120,22/24*100,100)-11000)<1e-8);
 const gold=metalValue(100,100,80),silver=metalValue(1000,92.5,1);
 const result=zakatEstimate({gold,silver,cash:1000,method:'silver',nisabInput:1});
 assert.equal(result.assets,9925);assert.equal(result.due,248.125);
 assert.equal(zakatEstimate({gold:8000,method:'gold-alt',nisabInput:90}).nisab,7650);
 for(const p of [0,-1,101,''])assert.throws(()=>metalValue(100,p,80));
});
test('Nisab preview uses the same threshold computation as final Zakat',()=>{
 for(const [method,weight] of [['gold',87.48],['silver',612.36],['gold-alt',85],['silver-alt',595]]){
  const threshold=calculateNisab(method,80);
  assert.equal(threshold,weight*80);
  assert.equal(zakatEstimate({cash:100000,method,nisabInput:80}).nisab,threshold);
 }
 assert.throws(()=>calculateNisab('invalid',5));
});
test('provider integration handles partial outage and does not request asset amounts',async()=>{
 const seen=[];
 const fetcher=async url=>{seen.push(url);return {ok:!url.endsWith('XAG'),json:async()=>url.endsWith('XAU')?quote('XAU',3100):fx}};
 const out=await fetchMetalPrices({fetcher,now});
 assert.ok(out.gold);assert.equal(out.silver,null);assert.equal(out.fx.rates.GBP,.8);
 assert.equal(seen.length,3);assert.ok(seen.every(u=>/^https:\/\/(api.gold-api.com|open.er-api.com)\//.test(u)));
});

test('grams and tola produce equivalent gold and silver valuations, purity and Zakat',()=>{
 assert.ok(Math.abs(TOLA_GRAMS-11.6638038)<1e-12);
 assert.equal(weightToGrams(10,'tola'),10*TOLA_GRAMS);
 assert.equal(weightToGrams(10,'grams'),10);
 assert.equal(priceToGram(TOLA_GRAMS*80,'tola'),80);
 for(const [purity,price] of [[22/24*100,80],[92.5,1]]){
  const grams=weightToGrams(10,'tola');
  const value=metalValue(grams,purity,price);
  assert.ok(Math.abs(metalValue(10,purity,price,'tola')-value)<1e-9);
  assert.ok(Math.abs(metalValue(10,purity,price*TOLA_GRAMS,'tola','tola')-value)<1e-9);
  assert.equal(zakatEstimate({gold:value,nisabInput:1}).due,value*.025);
 }
 assert.equal(calculateNisab('gold',priceToGram(80*TOLA_GRAMS,'tola')),calculateNisab('gold',80));
 assert.equal(calculateNisab('silver',priceToGram(TOLA_GRAMS,'tola')),calculateNisab('silver',1));
 for(const bad of [-1,'',Infinity,'bad'])assert.throws(()=>weightToGrams(bad,'tola'));
 assert.throws(()=>weightToGrams(1,'ounces'));
 assert.throws(()=>priceToGram(1,'ounces'));
});
test('specialist market fetch selects only its own metal',async()=>{
 for(const [metal,symbol] of [['gold','XAU'],['silver','XAG']]){
  const seen=[],later=now+7200000;
  const fetcher=async url=>{seen.push(url);return {ok:true,json:async()=>url.includes('gold-api')?quote(symbol,100,later):{...fx,time_last_update_unix:later/1000}}};
  const out=await fetchMetalPrices({fetcher,now:later,metals:[metal]});
  assert.ok(out[metal]);assert.equal(out[metal==='gold'?'silver':'gold'],null);
  assert.ok(seen.some(u=>u.endsWith(symbol)));
  assert.ok(!seen.some(u=>u.endsWith(symbol==='XAU'?'XAG':'XAU')));
 }
});
