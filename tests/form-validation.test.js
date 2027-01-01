import test from 'node:test';
import assert from 'node:assert/strict';
import { fieldIssue,createFormValidation } from '../v2/form-validation.js';
import { tools } from '../v2/catalog.js';
import { fieldHelp,liabilities,nisab } from '../v2/field-help.js';

const input=overrides=>({type:'number',value:'',required:true,disabled:false,validity:{valid:true},...overrides});
test('field feedback is specific and never relies on browser validationMessage',()=>{
 assert.equal(fieldIssue(input({dataset:{requiredMessage:'Enter your current Nisab threshold.'}})),'Enter your current Nisab threshold.');
 assert.equal(fieldIssue(input({type:'date'})),'Choose a date.');
 assert.equal(fieldIssue(input({tagName:'SELECT'})),'Choose an option.');
 assert.equal(fieldIssue(input({validity:{badInput:true}})),'Enter a valid number, without currency symbols or commas.');
 assert.equal(fieldIssue(input({value:'-2',min:'0',validity:{rangeUnderflow:true}})),'Enter zero or a positive number.');
 assert.equal(fieldIssue(input({value:'0',min:'1e-9',validity:{rangeUnderflow:true}})),'Enter a number greater than zero.');
 assert.equal(fieldIssue(input({value:'101',max:'100',validity:{rangeOverflow:true}})),'Enter 100 or less.');
 assert.equal(fieldIssue(input({value:'1.5',step:'1',validity:{stepMismatch:true}})),'Enter a whole number.');
 assert.equal(fieldIssue(input({value:'0'})),'');
 assert.equal(fieldIssue(input({required:false})),'');
 assert.equal(fieldIssue(input({disabled:true,validity:{valueMissing:true}})),'');
 assert.equal(fieldIssue(input({closest:()=>({}),validity:{valueMissing:true}})),'');
});
function fakeControl(id,originalDescription='',overrides={}){
 const attrs=new Map(originalDescription?[['aria-describedby',originalDescription]]:[]);
 return input({id,attrs,hidden:false,closest(){return this.hidden?{}:null},
  getAttribute:k=>attrs.get(k)||null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),
  insertAdjacentElement(_,node){this.errorNode=node},focus(){this.focused=true},...overrides});
}
test('inline validation focuses first invalid field, preserves help, clears corrected/hidden/reset fields',()=>{
 const first=fakeControl('field-0','field-0-help'),second=fakeControl('field-1');
 const details={tagName:'DETAILS',open:false,parentElement:null};first.parentElement=details;
 const form={querySelectorAll:()=>[first,second],ownerDocument:{createElement:()=>({remove(){this.removed=true}})}};
 const validator=createFormValidation(form);
 assert.equal(validator.validate(),false);
 assert.equal(first.focused,true);assert.equal(details.open,true);
 assert.equal(second.focused,undefined);assert.equal(first.attrs.get('aria-invalid'),'true');
 assert.equal(first.attrs.get('aria-describedby'),'field-0-help field-0-error');
 assert.equal(first.errorNode.id,'field-0-error');
 first.value='500';validator.refresh(first);
 assert.equal(first.errorNode.removed,true);assert.equal(first.attrs.get('aria-describedby'),'field-0-help');
 assert.equal(first.attrs.has('aria-invalid'),false);
 second.hidden=true;validator.refresh(first);
 assert.equal(second.errorNode.removed,true);
 assert.equal(validator.validate(),true);
 second.hidden=false;second.value='12';validator.report(second,'A product-specific rule needs checking.');
 assert.equal(second.attrs.get('aria-invalid'),'true');validator.clear();assert.equal(second.attrs.has('aria-invalid'),false);
});
test('targeted guidance covers Islamic liabilities, Nisab, local payment rates and other ambiguous inputs',()=>{
 const lookup=s=>tools.find(t=>t.slug===s);
 for(const slug of ['zakat-on-savings-calculator','business-zakat-calculator']){
  const t=lookup(slug);
  assert.equal(fieldHelp(t,t.fields.find(f=>f.label==='Eligible liabilities')),liabilities);
  assert.equal(fieldHelp(t,t.fields.find(f=>f.label==='Applicable nisab')),nisab);
 }
 for(const slug of ['zakat-al-fitr-calculator','fidya-calculator','kaffarah-calculator']){
  const t=lookup(slug);assert.match(fieldHelp(t,t.fields[1]).url,/islamic-relief\.org\.uk/);
 }
 assert.equal(tools.filter(t=>t.fields.some(f=>fieldHelp(t,f))).length,56);
 for(const t of tools)for(const f of t.fields){const h=fieldHelp(t,f);if(h){assert.ok(h.text.length<260);if(h.url){assert.match(h.url,/^https:\/\//);assert.ok(h.label)}}}
});
