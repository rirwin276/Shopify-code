// Device-only, signed-in profile preferences. Values only enter an order via
// the existing form after an explicit selection. No profile metadata is sent.
export function openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,seed,choose,selected}){
  const {body,dialog}=modal('Personalization');
  const stored=get(familyKey,[]);
  let profiles=Array.isArray(stored)?stored.filter(p=>p&&typeof p.name==='string').map(p=>({
    label:String(p.label||p.name),name:p.name,number:String(p.number??'')
  })):[];
  if(profiles.length&&stored.some(p=>p&&('fit' in Object(p)||'shirt' in Object(p)||'hoodie' in Object(p))))put(familyKey,profiles);
  const note='Saved only in this browser for this account. Use a nickname if you prefer. Avoid saving on a shared device.';
  function save(next,index){
    if(!put(familyKey,next))return false;
    profiles=next;return choose(index);
  }
  function list(){
    body.replaceChildren(el('p','gear-copy','Select a saved name and number to fill matching products in this tab. Check each print area before ordering.'));
    for(const p of profiles){
      const row=el('div','gear-row'),item=el('div','gear-person');
      const title=[p.name,p.number&&'#'+p.number].filter(Boolean).join(' · ');
      item.append(el('strong','',p.label||title));
      if(p.label&&p.label!==title)item.append(el('small','',title));
      row.append(item,btn('Edit','gear-link',()=>edit(p)));
      const index=profiles.indexOf(p);
      row.append(btn(selected()===String(index)?'Apply again':'Use','gear-small',()=>{if(choose(index))dialog.close()}));
      body.append(row);
    }
    if(selected()!==null)body.append(btn('Turn off personalization','gear-link',()=>{if(choose(-1))dialog.close()}));
    body.append(btn('＋ Add personalization','gear-primary',()=>edit()),el('small','gear-note',note));
  }
  function edit(p){
    const form=el('form','gear-edit');form.autocomplete='off';
    function field(title,k,max){
      const label=el('label','gear-field',title),input=el('input','');
      input.autocomplete='off';input.maxLength=max;
      input.value=(p||seed)?.[k]||'';
      label.append(input);form.append(label);return input;
    }
    const label=field('Title (optional)','label',40);
    label.placeholder='Adilyn softball';
    label.after(el('small','gear-note','Only you see this label. It won’t be printed.'));
    const name=field('Print name','name',24);
    const number=field('Number','number',3);number.inputMode='numeric';
    number.pattern='[0-9]{1,3}|[0-9](?:/|-)[0-9]';
    const submit=el('button','gear-primary','Save personalization');submit.type='submit';
    form.append(submit,btn('Cancel','gear-link',list));
    number.oninput=name.oninput=()=>name.setCustomValidity('');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!name.value.trim()&&!number.value){
        name.setCustomValidity('Enter a print name or number.');name.reportValidity();return;
      }
      if(name.value.trim()&&!/^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(name.value.trim())){
        name.setCustomValidity('Enter a name using letters, spaces, periods, hyphens or apostrophes.');name.reportValidity();return;
      }
      const next={label:label.value.trim()||name.value.trim()||'#'+number.value,name:name.value.trim(),number:number.value};
      if(save(p?profiles.map(x=>x===p?next:x):[...profiles,next],p?profiles.indexOf(p):profiles.length)){
        dialog.close();toast('Personalization saved');
      }
    };
    if(p)form.append(btn('Delete personalization','gear-link gear-danger',()=>{
      body.replaceChildren(el('p','gear-copy','Delete '+p.label+' from this device?'),btn('Delete','gear-primary',()=>{const current=profiles[Number(selected()??-1)],remaining=profiles.filter(x=>x!==p);if(save(remaining,remaining.indexOf(current)))list()}),btn('Cancel','gear-link',list));
    }));
    body.replaceChildren(form,el('small','gear-note',note));label.focus();
  }
  if(seed)edit();else list();
}
