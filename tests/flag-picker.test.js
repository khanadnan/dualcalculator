import test from 'node:test';
import assert from 'node:assert/strict';
import {flagAtlas,flagPositions,flagAtlasSize,flagSize} from '../v2/flag-art.js';
import {plainLabel,optionDetails,searchOptions,enhanceFlagPicker} from '../v2/flag-picker.js';
import {currencyOptions,currencyRegions} from '../v2/zakat.js';
import {importDestinations} from '../v2/import-duty.js';

test('self-hosted graphical atlas covers every currency region and every import country',()=>{
 const data=Buffer.from(flagAtlas.split(',')[1],'base64');
 assert.equal(data.toString('ascii',0,4),'RIFF');
 assert.equal(data.toString('ascii',8,12),'WEBP');
 assert.ok(data.length<100000);
 const expected=new Set([...Object.values(currencyRegions).map(r=>r||'WORLD'),...Object.keys(importDestinations)]);
 assert.equal(expected.size,158);assert.equal(Object.keys(flagPositions).length,expected.size);
 const coordinates=new Set();
 for(const region of expected){
  const [x,y]=flagPositions[region];assert.ok(x>=0&&y>=0&&x+flagSize[0]<=flagAtlasSize[0]&&y+flagSize[1]<=flagAtlasSize[1]);
  assert.ok(!coordinates.has(x+','+y));coordinates.add(x+','+y);
 }
});
test('search supports currency name, currency code, country and shared-currency labels',()=>{
 const opts=Object.entries(currencyOptions).map(([value,textContent])=>optionDetails({value,textContent,dataset:{flagRegion:currencyRegions[value]||'WORLD'}}));
 assert.equal(opts.length,156);
 assert.equal(plainLabel('🇵🇰 PKR — Pakistani rupee'),'PKR — Pakistani rupee');
 assert.equal(plainLabel('🌐 XOF — West African CFA franc'),'XOF — West African CFA franc');
 assert.equal(searchOptions(opts,'Pakistan')[0].value,'PKR');
 assert.equal(searchOptions(opts,'united kingdom')[0].value,'GBP');
 assert.equal(searchOptions(opts,'AED')[0].value,'AED');
 assert.equal(searchOptions(opts,'zzzzzz').length,0);
 assert.ok(searchOptions(opts,'shared currency').some(o=>o.value==='XOF'));
});

// A small DOM stand-in exercises real picker wiring, with native select as the
// source of truth, without requiring the unavailable Chromium runtime.
class El{
 constructor(tag='div',doc){this.tagName=tag.toUpperCase();this.ownerDocument=doc;this.children=[];this.dataset={};this.attrs={};this.events={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.hidden=false;this.value='';}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]??null}
 append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this}}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){(this.events[name]??=[]).push(fn)}
 dispatchEvent(e){for(const fn of this.events[e.type]||[])fn(e);return true}
 click(){this.dispatchEvent(new Event('click'))}
 focus(){this.ownerDocument.activeElement=this}
 contains(el){return el===this||this.children.some(c=>c.contains(el))}
 insertAdjacentElement(_,node){this.after=node}
}
test('enhanced picker renders images, selects with keyboard/search, dispatches changes and resets',async()=>{
 const doc={createElement:tag=>new El(tag,doc),addEventListener(){},activeElement:null};
 const select=new El('select',doc);const label=new El('label',doc);label.textContent='Choose currency';
 select.id='currency';select.labels=[label];select.form=new El('form',doc);select.value='GBP';select.options=[{value:'GBP',textContent:'🇬🇧 GBP — British pound',dataset:{flagRegion:'GB'}},{value:'PKR',textContent:'🇵🇰 PKR — Pakistani rupee',dataset:{flagRegion:'PK'}}];
 let changes=0,inputs=0;select.addEventListener('change',()=>changes++);select.addEventListener('input',()=>inputs++);
 enhanceFlagPicker(select);assert.equal(select.hidden,true);assert.equal(label.htmlFor,'currency-picker');
 const root=select.after,[trigger,panel]=root.children,[search,list,empty]=panel.children;
 assert.equal(trigger.children[0].className,'country-flag');assert.match(root.style['--flag-atlas'],/^url\("data:image\/webp;base64,/);
 assert.equal(trigger.children[1].textContent,'GBP — British pound');
 trigger.click();assert.equal(panel.hidden,false);assert.equal(list.children.length,2);
 search.value='pakistan';search.dispatchEvent(new Event('input'));assert.equal(list.children.length,1);
 assert.equal(list.children[0].children[0].className,'country-flag');
 search.dispatchEvent({type:'keydown',key:'Enter',preventDefault(){}});
 assert.equal(select.value,'PKR');assert.equal(trigger.children[1].textContent,'PKR — Pakistani rupee');assert.equal(panel.hidden,true);assert.equal(changes,1);assert.equal(inputs,1);
 trigger.click();search.value='zzzz';search.dispatchEvent(new Event('input'));assert.equal(empty.hidden,false);
 select.value='GBP';select.form.dispatchEvent(new Event('reset'));await new Promise(r=>setTimeout(r,5));
 assert.equal(trigger.children[1].textContent,'GBP — British pound');assert.equal(panel.hidden,true);
});
