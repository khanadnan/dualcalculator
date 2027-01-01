import test from 'node:test';
import assert from 'node:assert/strict';
import { tools,calculate,resultText } from '../v2/catalog.js';
import { currencies,currencyOptions,regionFlag,zakatEstimate,formatZakatMoney } from '../v2/zakat.js';
import { importDestinations,estimateImport } from '../v2/import-duty.js';
import { convertMetalPrice,TROY_GRAMS } from '../v2/metal-prices.js';
const fixtures=[
 ['zakat-on-savings-calculator',[5000,1000,500],100],
 ['business-zakat-calculator',[10000,5000,2000,3000,500],350],
 ['zakat-al-fitr-calculator',[4,5],20],
 ['fidya-calculator',[4,5],20],
 ['kaffarah-calculator',[4,5],20]
];
test('all Islamic payment tools support every currency with unchanged amounts, flags and ISO-formatted results',()=>{
 assert.equal(Object.keys(currencies).length,156);
 for(const [code,name] of Object.entries(currencies)){
  assert.ok(name&&name!==code);
  assert.ok(currencyOptions[code].includes(code+' — '+name));
  assert.ok(/^(?:[\u{1F1E6}-\u{1F1FF}]{2}|🌐) /u.test(currencyOptions[code]));
  for(const [slug,inputs,expected] of fixtures){
   const tool=tools.find(t=>t.slug===slug);
   assert.equal(tool.fields.at(-1).options[code],currencyOptions[code]);
   const [row]=calculate(tool,[...inputs,code]);
   assert.equal(row.value,expected);
   assert.equal(row.unit,code);
   assert.ok(resultText(row).includes(code==='GBP'?'£':code));
  }
  const result=zakatEstimate({cash:5000,debts:1000,nisabInput:500,currency:code});
  assert.equal(result.due,100);
  assert.ok(formatZakatMoney(result.due,code).includes(code));
  const now=Date.now();
  const quote=convertMetalPrice({usdPerOunce:TROY_GRAMS,updatedAt:now},{rates:{[code]:2},updatedAt:now},code,now);
  assert.equal(quote.perGram,code==='USD'?1:2);
 }
 assert.equal(currencyOptions.PKR.startsWith('🇵🇰'),true);
 assert.equal(currencyOptions.EUR.startsWith('🇪🇺'),true);
 for(const [slug,inputs] of fixtures)assert.throws(()=>calculate(tools.find(t=>t.slug===slug),[...inputs,'INVALID']));
 assert.equal(calculate(tools.find(t=>t.slug===fixtures[0][0]),[499,0,500,'PKR'])[0].value,0);
});
test('import destinations use verified standard tax presets and local currency, permit overrides, and reject invalid inputs',()=>{
 const expected={GB:[20,'GBP',26],DE:[19,'EUR',24.95],FR:[20,'EUR',26],IE:[23,'EUR',29.15],ES:[21,'EUR',27.05],NL:[21,'EUR',27.05],IT:[22,'EUR',28.1],AU:[10,'AUD',15.5],NZ:[15,'NZD',20.75],AE:[5,'AED',10.25],SA:[15,'SAR',20.75],SG:[9,'SGD',14.45]};
 const tool=tools.find(t=>t.slug==='import-duty-calculator');
 assert.deepEqual(Object.keys(importDestinations),Object.keys(expected));
 for(const [country,[rate,currency,total]] of Object.entries(expected)){
  const d=importDestinations[country];
  assert.equal(d.rate,rate);assert.equal(d.currency,currency);
  assert.ok(tool.fields.at(-1).options[country].startsWith(regionFlag(country)));
  for(const url of [d.rateSource,d.baseSource,d.tariff])assert.match(url,/^https:\/\//);
  const rows=calculate(tool,[100,5,rate,0,country]);
  assert.ok(Math.abs(rows[0].value-total)<1e-10);
  assert.ok(rows.every(r=>r.unit===currency));
  assert.equal(rows[1].value,5);
  assert.equal(calculate(tool,[2000,0,0,100,country])[0].value,0);
  assert.equal(calculate(tool,[2000,10,5,100,country])[0].value,315);
 }
 assert.throws(()=>calculate(tool,[100,-1,20,0,'GB']));
 assert.throws(()=>calculate(tool,[100,'',20,0,'GB']));
 assert.throws(()=>calculate(tool,[100,5,20,0,'ZZ']));
 assert.throws(()=>estimateImport(100,-1,20,0,'GB'));
});
