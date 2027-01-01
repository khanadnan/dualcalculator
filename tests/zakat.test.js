import test from 'node:test';
import assert from 'node:assert/strict';
import {currencies,formatZakatMoney,zakatEstimate} from '../v2/zakat.js';
test('Zakat currencies use the selected ISO code, not an exchange rate',()=>{
 for(const currency of Object.keys(currencies)){
  const result=zakatEstimate({cash:'10000',nisabInput:'500',currency});
  assert.equal(result.due,250,currency);
  assert.equal(result.currency,currency);
  assert.ok(formatZakatMoney(result.due,currency).includes(currency),currency);
 }
 assert.equal(Object.keys(currencies).length,156);
 assert.throws(()=>formatZakatMoney(250,'INVALID'));
 assert.equal(formatZakatMoney(0.1234,'KWD').split('.').at(-1),'123');
});
test('Zakat combines eligible assets, deducts debts and does not subtract nisab',()=>{
 const r=zakatEstimate({cash:5000,gold:2000,silver:500,investments:1000,business:2000,debts:500,nisabInput:1000});
 assert.deepEqual(r,{currency:'GBP',assets:10500,liabilities:500,net:10000,nisab:1000,due:250,eligible:true});
 assert.equal(zakatEstimate({cash:100,debts:500,nisabInput:50}).net,0);
 assert.equal(zakatEstimate({cash:499,nisabInput:500}).due,0);
 assert.equal(zakatEstimate({cash:500,nisabInput:500}).due,12.5);
 assert.equal(zakatEstimate({nisabInput:500}).due,0);
});
test('Nisab can be entered directly or estimated using local gold or silver price',()=>{
 const g=zakatEstimate({cash:20000,method:'gold',nisabInput:100});
 assert.equal(g.nisab,8748);
 assert.equal(g.due,500);
 const s=zakatEstimate({cash:1000,method:'silver',nisabInput:2});
 assert.equal(s.nisab,1224.72);
 assert.equal(s.due,0);
 for(const nisabInput of ['',0,-1,'x',Infinity])assert.throws(()=>zakatEstimate({cash:10000,nisabInput}));
 for(const cash of [-1,'x',Infinity])assert.throws(()=>zakatEstimate({cash,nisabInput:100}));
 assert.throws(()=>zakatEstimate({cash:100,nisabInput:5,currency:'XYZ'}));
 assert.throws(()=>zakatEstimate({cash:100,nisabInput:5,method:'invalid'}));
 assert.throws(()=>zakatEstimate({cash:1e308,gold:1e308,nisabInput:5}));
});
