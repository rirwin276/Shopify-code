// Device-only, signed-in profile preferences. Values only enter an order via
// the existing form after an explicit selection. No profile metadata is sent.
export function openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,seed}){
  const {body,dialog}=modal('Family profiles');
  const stored=get(familyKey,[]);
  let profiles=Array.isArray(stored)?stored.filter(p=>p&&typeof p.name==='string').map(p=>({
    label:String(p.label||p.name),name:p.name,number:String(p.number??'')
  })):[];
  if(profiles.length&&stored.some(p=>p&&('fit' in Object(p)||'shirt' in Object(p)||'hoodie' in Object(p))))put(familyKey,profiles);
  const note='Saved only in this browser for this account. Use a nickname if you prefer. Avoid saving on a shared device.';
  function save(next){if(put(familyKey,next)){profiles=next;
    try{sessionStorage.removeItem(familyKey.replace(/family$/,'shoppingFor'))}catch{}
    window.dispatchEvent(new Event('ss:profiles-updated'));return true}return false}
  function list(){
    body.replaceChildren(el('p','gear-copy',pdp?'Choose a profile to fill in your print details.':'Save a name and number for each player or team.'));
    for(const p of profiles){
      const row=el('div','gear-row'),item=el('div','gear-person');
      const title=[p.name,p.number&&'#'+p.number].filter(Boolean).join(' · ');
      item.append(el('strong','',p.label||title));
      if(p.label&&p.label!==title)item.append(el('small','',title));
      row.append(item,btn('Edit','gear-link',()=>edit(p)));
      if(pdp)row.append(btn('Use','gear-small',()=>review(p)));
      body.append(row);
    }
    body.append(btn('＋ Add a profile','gear-primary',()=>edit()),el('small','gear-note',note));
  }
  function edit(p){
    const form=el('form','gear-edit');form.autocomplete='off';
    function field(title,k,max){
      const label=el('label','gear-field',title),input=el('input','');
      input.autocomplete='off';input.maxLength=max;
      input.value=(p||seed)?.[k]||'';
      label.append(input);form.append(label);return input;
    }
    const label=field('Profile label (optional)','label',40);
    label.placeholder='Adilyn softball';
    label.after(el('small','gear-note','Only you see this label. It won’t be printed.'));
    const name=field('Print name','name',24);
    const number=field('Number','number',3);number.inputMode='numeric';
    number.pattern='[0-9]{1,3}|[0-9](?:/|-)[0-9]';
    const submit=el('button','gear-primary','Save profile');submit.type='submit';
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
      if(save(p?profiles.map(x=>x===p?next:x):[...profiles,next])){
        if(seed&&!p){dialog.close();toast('Saved to Family profiles')}else list();
      }
    };
    if(p)form.append(btn('Delete profile','gear-link gear-danger',()=>{
      body.replaceChildren(el('p','gear-copy','Delete '+p.label+' from this device?'),btn('Delete','gear-primary',()=>{if(save(profiles.filter(x=>x!==p)))list()}),btn('Keep profile','gear-link',list));
    }));
    body.replaceChildren(form,el('small','gear-note',note));label.focus();
  }
  const targets=()=>Array.from(pdp.querySelectorAll('input[name^="properties["]')).filter(f=>
    !f.disabled&&f.type!=='hidden'&&(f.getClientRects().length||f.matches('[data-ss-area-name]'))&&
    (f.matches('[data-ss-pers-name],[data-ss-area-name],[data-ss-pers-number]')||
      (f.closest('.ss-aop-buyer')&&/(name|number)\]$/i.test(f.name))));
  function review(p){
    body.replaceChildren(el('h3','',p.label));
    const choices=[];
    function choice(text,action,checked=true){
      const label=el('label','gear-check'),box=el('input','');box.type='checkbox';box.checked=checked;
      label.append(box,document.createTextNode(text));body.append(label);choices.push({box,action});
    }
    const fields=targets();
    const areas=new Set(fields.map(f=>f.name.replace(/(name|number)\]$/i,'').trim().toLowerCase()));
    for(const input of fields){
      const value=/number\]$/i.test(input.name)?p.number:p.name;
      if(!value)continue;
      const key=input.name.slice(11,-1);
      if(input.maxLength>0&&value.length>input.maxLength){body.append(el('p','gear-copy',key+' needs a shorter entry.'));continue}
      const replace=!!input.value&&input.value!==value;
      choice((replace?'Replace ':'')+key+' · '+value,()=>{
        const live=targets().find(x=>x.name===input.name);
        if(!live)return false;
        if(live.closest('.ss-name-detail'))live.closest('.ss-name-detail').open=true;
        const previous=live.value;
        const set=v=>{live.value=v;live.dispatchEvent(new Event('input',{bubbles:true}));live.dispatchEvent(new Event('change',{bubbles:true}))};
        set(value);
        if(live.value.toUpperCase()!==value.toUpperCase()||!live.validity.valid){set(previous);return false}
      },!replace&&!/sleeve/i.test(key)&&!input.closest('details:not([open])'));
    }
    const help=el('p','gear-copy',choices.length?'Check all selected details on the product before ordering.':'This item has no matching fields.');
    body.append(help);
    function apply(){
      const selected=choices.filter(c=>c.box.checked);
      if(!selected.length){help.textContent='Select at least one detail to apply.';return}
      const ok=selected.map(c=>c.action()).every(result=>result!==false);
      dialog.close();toast(ok?'Applied. Check the print preview.':'Some details need manual entry. Review your selections.');
    }
    if(areas.size===1&&choices.length&&choices.every(c=>c.box.checked)&&!body.querySelector('p:not(:last-child)')&&choices.length<=2){
      apply();return;
    }
    if(choices.length)body.append(btn('Apply to product','gear-primary',apply));
    body.append(btn('Back to profiles','gear-link',list));
  }
  if(seed)edit();else list();
}
