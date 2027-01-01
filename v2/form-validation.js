// Consistent, accessible field-level feedback instead of browser popup messages.
export function fieldIssue(control){
  if(control.disabled||control.closest?.('[hidden]'))return '';
  const state=control.validity||{};
  const value=String(control.value??'').trim();
  if(state.badInput)return 'Enter a valid number, without currency symbols or commas.';
  if(state.valueMissing||(control.required&&!value)){
    return control.dataset?.requiredMessage|| (control.type==='date'?'Choose a date.':control.tagName==='SELECT'?'Choose an option.':control.type==='number'?'Enter an amount or number.':'Enter a value.');
  }
  if(!value)return '';
  if(state.rangeUnderflow){
    const min=Number(control.min);
    return min===0?'Enter zero or a positive number.':min===0.000000001?'Enter a number greater than zero.':'Enter '+control.min+' or more.';
  }
  if(state.rangeOverflow)return 'Enter '+control.max+' or less.';
  if(state.stepMismatch)return control.step==='1'?'Enter a whole number.':'Enter a number using the allowed decimal precision.';
  if(state.typeMismatch||state.patternMismatch||state.tooLong||state.tooShort||state.valid===false)return 'Enter a valid value for this field.';
  return '';
}
export function createFormValidation(form){
  const controls=()=>[...form.querySelectorAll('input,select,textarea')].filter(c=>c.id);
  const messages=new Map();
  function clearField(control){
    const entry=messages.get(control);
    if(!entry)return;
    control.removeAttribute('aria-invalid');
    if(entry.description)control.setAttribute('aria-describedby',entry.description);
    else control.removeAttribute('aria-describedby');
    entry.node.remove();
    messages.delete(control);
  }
  function showField(control,message){
    if(!message){clearField(control);return;}
    let entry=messages.get(control);
    if(!entry){
      const node=form.ownerDocument.createElement('p');
      node.className='field-error';
      node.id=control.id+'-error';
      const description=control.getAttribute('aria-describedby')||'';
      control.insertAdjacentElement('afterend',node);
      control.setAttribute('aria-describedby',[description,node.id].filter(Boolean).join(' '));
      entry={node,description};messages.set(control,entry);
    }
    entry.node.textContent=message;
    control.setAttribute('aria-invalid','true');
  }
  function focus(control){
    // Optional assets may be in a collapsed details section.
    for(let el=control.parentElement;el&&el!==form;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;
    control.focus();
  }
  function validate(){
    let first=null;
    for(const control of controls()){
      const issue=fieldIssue(control);
      showField(control,issue);
      if(issue&&!first)first=control;
    }
    if(first)focus(first);
    return !first;
  }
  function refresh(changed){
    for(const control of [...messages.keys()]){
      if(control.disabled||control.closest('[hidden]'))clearField(control);
      else if(control===changed)showField(control,fieldIssue(control));
    }
  }
  return {validate,refresh,clear:()=>{for(const control of [...messages.keys()])clearField(control)},report:(control,message)=>{if(control&&!control.disabled&&!control.closest('[hidden]')){showField(control,message);focus(control)}},};
}
