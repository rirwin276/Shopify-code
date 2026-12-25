// Device-only, signed-in profile preferences. Values only enter an order via
// the existing form after an explicit selection. No profile metadata is sent.
export function openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,group,sizeKey}){
  const {body,dialog}=modal('Family profiles');
  const stored=get(familyKey,[]);
  let profiles=Array.isArray(stored)?stored.filter(p=>p&&typeof p.name==='string'):[];
  const note='Saved only in this browser for this account. Use a nickname if you prefer. Avoid saving on a shared device.';
  function save(next){if(put(familyKey,next)){profiles=next;return true}return false}
  function list(){
    body.replaceChildren(el('p','gear-copy',pdp?'Choose a profile, then review the size and print details.':'Keep shirt and hoodie sizes handy for your next order.'));
    for(const p of profiles){
      const row=el('div','gear-row'),item=el('div','gear-person');
      const title=p.name+(p.number?' · #'+p.number:'');
      item.append(el('strong','',title),el('small','',[p.fit==='youth'?'Youth':'Adult',p.shirt&&'Shirt '+p.shirt,p.hoodie&&'Hoodie '+p.hoodie].filter(Boolean).join(' · ')));
      row.append(item,btn('Edit','gear-link',()=>edit(p)));
      if(pdp)row.append(btn('Use','gear-small',()=>review(p)));
      body.append(row);
    }
    body.append(btn('＋ Add a profile','gear-primary',()=>edit()),el('small','gear-note',note));
    if(['adult-shirt','adult-hoodie','youth-shirt','youth-hoodie'].some(g=>get(sizeKey(g),''))){
      body.append(btn('Forget last sizes','gear-link',()=>{
        for(const g of ['adult-shirt','adult-hoodie','youth-shirt','youth-hoodie'])put(sizeKey(g),'');
        document.querySelector('.gear-last')?.remove();list();
      }));
    }
  }
  function edit(p){
    const form=el('form','gear-edit');form.autocomplete='off';
    function field(name,k,options){
      const label=el('label','gear-field',name),input=el(options?'select':'input','');
      input.autocomplete='off';
      if(options)for(const [v,title] of options)input.add(new Option(title,v));
      input.value=p?.[k]||options?.[0][0]||'';
      label.append(input);form.append(label);return input;
    }
    const name=field('Print name','name');name.required=true;name.maxLength=24;
    const number=field('Number (optional)','number');number.maxLength=3;number.inputMode='numeric';number.pattern='[0-9]{1,3}';
    const fit=field('Sizing','fit',[['youth','Youth'],['adult','Adult']]);
    const sizes=['','XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL','6XL'].map(v=>[v,v||'Choose later']);
    const shirt=field('Shirt','shirt',sizes),hoodie=field('Hoodie','hoodie',sizes);
    fit.onchange=()=>{shirt.value='';hoodie.value=''};
    const submit=el('button','gear-primary','Save profile');submit.type='submit';
    form.append(submit,btn('Cancel','gear-link',list));
    name.oninput=()=>name.setCustomValidity('');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!/^[\p{L}][\p{L}\p{M} .’'-]*$/u.test(name.value.trim())){
        name.setCustomValidity('Enter a name using letters, spaces, periods, hyphens or apostrophes.');name.reportValidity();return;
      }
      const next={name:name.value.trim(),number:number.value,fit:fit.value,shirt:shirt.value,hoodie:hoodie.value};
      if(save(p?profiles.map(x=>x===p?next:x):[...profiles,next]))list();
    };
    if(p)form.append(btn('Delete profile','gear-link gear-danger',()=>{
      body.replaceChildren(el('p','gear-copy','Delete '+p.name+' from this device?'),btn('Delete','gear-primary',()=>{if(save(profiles.filter(x=>x!==p)))list()}),btn('Keep profile','gear-link',list));
    }));
    body.replaceChildren(form,el('small','gear-note',note));name.focus();
  }
  const targets=()=>Array.from(pdp.querySelectorAll('input[name^="properties["]')).filter(f=>
    !f.disabled&&f.type!=='hidden'&&(f.getClientRects().length||f.matches('[data-ss-area-name]'))&&
    (f.matches('[data-ss-pers-name],[data-ss-area-name],[data-ss-pers-number]')||
      (f.closest('.ss-aop-buyer')&&/(name|number)\]$/i.test(f.name))));
  function review(p){
    const [age,kind]=group.split('-');
    const size=age===p.fit?p[kind]:'';
    const radio=size&&Array.from(pdp.querySelectorAll('input[type=radio][name^="Size-" i],fieldset[data-option-id$="-size" i] input[type=radio]'))
      .find(r=>r.value.toUpperCase()===size&&!r.disabled&&r.dataset.optionAvailable!=='false');
    body.replaceChildren(el('h3','',p.name));
    const choices=[];
    function choice(text,action,checked=true){
      const label=el('label','gear-check'),box=el('input','');box.type='checkbox';box.checked=checked;
      label.append(box,document.createTextNode(text));body.append(label);choices.push({box,action});
    }
    if(radio)choice((age==='youth'?'Youth ':'Adult ')+kind+' · '+size,()=>radio.click());
    else body.append(el('p','gear-copy','Choose the size on the product page. No matching size was found.'));
    for(const input of targets()){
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
    if(choices.length)body.append(btn('Apply to product','gear-primary',()=>{
      const selected=choices.filter(c=>c.box.checked);
      if(!selected.length){help.textContent='Select at least one detail to apply.';return}
      const ok=selected.map(c=>c.action()).every(result=>result!==false);
      dialog.close();toast(ok?'Applied. Review size and spelling.':'Some details need manual entry. Review your selections.');
    }));
    body.append(btn('Back to profiles','gear-link',list));
  }
  list();
}
