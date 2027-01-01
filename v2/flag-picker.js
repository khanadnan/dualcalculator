import {flagAtlas,flagSize,flagAtlasSize,flagPositions} from './flag-art.js';

const regionalIndicators=/^(?:[\u{1F1E6}-\u{1F1FF}]{2}|🌐)\s*/u;
export const plainLabel=text=>text.replace(regionalIndicators,'').trim();
const regions=new Intl.DisplayNames('en',{type:'region'});
export function optionDetails(option){
 const region=option.dataset.flagRegion||'WORLD';
 return {value:option.value,label:plainLabel(option.textContent),region,country:region==='WORLD'?'Shared currency':regions.of(region)};
}
export function searchOptions(options,query){
 const words=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return options.filter(o=>words.every(word=>(o.label+' '+o.value+' '+o.country).toLowerCase().includes(word)));
}
function flag(doc,region){
 const node=doc.createElement('span');
 node.className='country-flag';
 node.setAttribute('aria-hidden','true');
 const [x,y]=flagPositions[region]||flagPositions.WORLD;
 node.style.backgroundPosition=(-x)+'px '+(-y)+'px';
 node.style.width=flagSize[0]+'px';node.style.height=flagSize[1]+'px';
 return node;
}
export function enhanceFlagPicker(select){
 if(select.dataset.flagEnhanced)return;
 const doc=select.ownerDocument,form=select.form,id=select.id;
 const options=[...select.options].map(optionDetails);
 if(!id||!options.length)return;
 const label=select.labels?.[0];
 if(!label)return;
 const root=doc.createElement('div');root.className='flag-picker';
 root.style.setProperty('--flag-atlas','url("'+flagAtlas+'")');root.style.setProperty('--flag-atlas-size',flagAtlasSize.join('px ')+'px');
 const trigger=doc.createElement('button');trigger.type='button';trigger.className='flag-trigger';trigger.id=id+'-picker';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',id+'-menu');
 if(!label.id)label.id=id+'-label';
 trigger.setAttribute('aria-labelledby',label.id+' '+id+'-selected');
 if(select.getAttribute('aria-describedby'))trigger.setAttribute('aria-describedby',select.getAttribute('aria-describedby'));
 const panel=doc.createElement('div');panel.className='flag-menu';panel.id=id+'-menu';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label',label.textContent.trim());
 const search=doc.createElement('input');search.type='search';search.className='flag-search';search.placeholder='Search by country or currency';search.setAttribute('aria-label','Search options');search.autocomplete='off';
 const list=doc.createElement('div');list.className='flag-options';
 const empty=doc.createElement('p');empty.className='flag-empty';empty.setAttribute('role','status');empty.hidden=true;empty.textContent='No matching countries or currencies.';
 panel.append(search,list,empty);root.append(trigger,panel);
 let buttons=[];
 function sync(){
  const item=options.find(o=>o.value===select.value)||options[0];
  const value=doc.createElement('span');value.id=id+'-selected';value.className='flag-picker-label';value.textContent=item.label;
  const arrow=doc.createElement('span');arrow.className='flag-chevron';arrow.setAttribute('aria-hidden','true');
  trigger.replaceChildren(flag(doc,item.region),value,arrow);
  trigger.disabled=select.disabled;
 }
 function close(returnFocus=false){
  panel.hidden=true;trigger.setAttribute('aria-expanded','false');
  if(returnFocus)trigger.focus();
 }
 function choose(item){
  const changed=select.value!==item.value;
  select.value=item.value;
  sync();close(true);
  if(changed){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}
 }
 function render(){
  list.replaceChildren();buttons=[];
  for(const item of searchOptions(options,search.value)){
   const button=doc.createElement('button');button.type='button';button.className='flag-option';button.tabIndex=-1;
   const current=item.value===select.value;button.setAttribute('aria-pressed',String(current));
   const text=doc.createElement('span');text.className='flag-picker-label';text.textContent=item.label;
   const mark=doc.createElement('span');mark.className='flag-option-check';mark.setAttribute('aria-hidden','true');mark.textContent=current?'✓':'';
   button.append(flag(doc,item.region),text,mark);
   button.addEventListener('click',()=>choose(item));buttons.push(button);list.append(button);
  }
  empty.hidden=buttons.length>0;
  if(buttons.length)buttons[0].tabIndex=0;
 }
 function focusOption(index){
  if(!buttons.length)return;
  const n=Math.max(0,Math.min(buttons.length-1,index));
  buttons.forEach((button,i)=>button.tabIndex=i===n?0:-1);
  buttons[n].focus();
 }
 function open(){
  search.value='';render();panel.hidden=false;trigger.setAttribute('aria-expanded','true');search.focus();
 }
 trigger.addEventListener('click',()=>panel.hidden?open():close());
 trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(panel.hidden)open();focusOption(e.key==='ArrowDown'?0:buttons.length-1)}});
 // Search must not invalidate a previously calculated result or submit the form.
 search.addEventListener('input',e=>{e.stopPropagation();render()});search.addEventListener('change',e=>e.stopPropagation());
 search.addEventListener('keydown',e=>{
  if(e.key==='Enter'){e.preventDefault();if(buttons[0])buttons[0].click()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();focusOption(e.key==='ArrowDown'?0:buttons.length-1)}
 });
 list.addEventListener('keydown',e=>{
  const i=buttons.indexOf(e.target);
  if(i<0)return;
  if(e.key==='ArrowDown'){e.preventDefault();focusOption(i+1)}
  else if(e.key==='ArrowUp'){e.preventDefault();if(i===0)search.focus();else focusOption(i-1)}
  else if(e.key==='Home'){e.preventDefault();focusOption(0)}
  else if(e.key==='End'){e.preventDefault();focusOption(buttons.length-1)}
 });
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();e.preventDefault();close(true)}});
 root.addEventListener('focusout',()=>setTimeout(()=>{if(!root.contains(doc.activeElement))close()},0));
 doc.addEventListener('pointerdown',e=>{if(!root.contains(e.target))close()});
 select.addEventListener('change',sync);
 form?.addEventListener('reset',()=>setTimeout(()=>{sync();close()},0));
 // Keep the native select as the single source of truth and no-JS fallback.
 // Only hide it after the enhanced control is fully initialized.
 sync();select.insertAdjacentElement('afterend',root);label.htmlFor=trigger.id;select.hidden=true;select.dataset.flagEnhanced='true';
}
