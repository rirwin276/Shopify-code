(()=>{
  'use strict';
  const {owner,preview}=document.currentScript.dataset;
  const root=window.Shopify?.routes?.root||'/';
  const make=(tag,cls='',text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
  const all=(node,s)=>Array.from(node.querySelectorAll(s));
  // Keep Shopify's line numbers and component refs in their original order.
  function group(body){
    const rows=Array.from(body.children);
    if(!rows.length||rows.some(r=>r.dataset.parentKey||!r.matches('tr[data-key]')))return;
    const seen=new Set();
    for(const row of rows){
      const team=row.dataset.bagTeam||'';
      row.classList.toggle('ss-group-next',!!team&&seen.has(team));
      seen.add(team);row.style.order=String([...seen].indexOf(team));
    }
    body.classList.toggle('ss-grouped',seen.size>1);
  }
  function regroup(){
    document.querySelectorAll('.cart-items__table tbody').forEach(group);
  }
  regroup();
  new MutationObserver(records=>{
    if(records.some(r=>r.target.matches?.('.cart-items__table tbody')||Array.from(r.addedNodes).some(n=>n.matches?.('.cart-items__table,tbody')||n.querySelector?.('.cart-items__table,tbody'))))regroup();
  }).observe(document.body,{childList:true,subtree:true});
  const api=async(path,payload)=>{
    const r=await fetch(root+'cart'+path+'.js',{cache:'no-store',signal:AbortSignal.timeout(15000),
      ...payload&&{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)}});
    if(!r.ok)throw Error();
    return r.json();
  };
  const props=x=>Object.entries(x||{}).filter(([,v])=>v!=null&&v!=='').sort(([a],[b])=>a.localeCompare(b));
  const equal=(a,b)=>JSON.stringify(props(a))===JSON.stringify(props(b));
  const matching=(cart,id,p)=>cart.items.filter(x=>String(x.variant_id)===id&&equal(x.properties,p)&&!x.selling_plan_allocation);
  const quantity=items=>items.reduce((n,x)=>n+x.quantity,0);
  async function replace(line,id,p){
    const fresh=await api(''),old=fresh.items.find(x=>x.key===line.key);
    if(!old||old.quantity!==line.quantity||!equal(old.properties,line.properties))throw Error();
    if(String(old.variant_id)===id){
      if(equal(p,old.properties))return;
      const changed=await api('/change',{id:old.key,quantity:old.quantity,properties:p});
      if(quantity(matching(changed,id,p))!==old.quantity+quantity(matching(fresh,id,p)))throw Error();
      return;
    }
    // Variant changes require a new line. Verify the replacement before retiring the old one.
    const expected=quantity(matching(fresh,id,p))+old.quantity;
    await api('/add',{items:[{id,quantity:old.quantity,properties:p}]});
    const added=await api('');
    const original=added.items.find(x=>x.key===old.key);
    if(quantity(matching(added,id,p))!==expected||original?.quantity!==old.quantity||!equal(original.properties,old.properties))throw Error();
    const after=await api('/change',{id:old.key,quantity:0});
    if(after.items.some(x=>x.key===old.key)||quantity(matching(after,id,p))!==expected)throw Error();
  }
  function printWidget(source,line,color){
    const wrap=make('div','ss-bag-print');
    for(const a of source.attributes)if(a.name.startsWith('data-'))wrap.setAttribute(a.name,a.value);
    wrap.removeAttribute('data-ss-pers-ready');wrap.dataset.bagPreview='';wrap.dataset.initialColor=color;
    const canvas=make('canvas');canvas.width=canvas.height=640;canvas.dataset.ssPersCanvas='';
    canvas.setAttribute('aria-label','Personalized print preview');
    const caption=make('small','','Loading preview\u2026');
    wrap.append(canvas,caption);
    new MutationObserver(()=>{
      caption.textContent=wrap.dataset.photo==='ready'?'Print preview \u00b7 Check spelling and number':wrap.dataset.photo==='loading'?'Loading preview\u2026':'Lettering only \u00b7 Garment photo unavailable';
    }).observe(wrap,{attributes:true,attributeFilter:['data-photo']});
    for(const f of all(source,'input[name^="properties["]')){
      const key=f.name.slice(11,-1);
      if(!['Name','Name Line 2','Number'].includes(key))throw Error();
      const label=make('label','ss-control',key),input=make('input');
      for(const a of f.attributes)if(['maxlength','pattern','inputmode','required','name'].includes(a.name)||a.name.startsWith('data-ss-pers-'))input.setAttribute(a.name,a.value);
      input.autocomplete='off';input.value=line.properties?.[key]||'';
      if(key==='Name Line 2')label.dataset.ssPersLine2Wrap='';
      label.append(input);wrap.append(label);
    }
    if(!document.querySelector('script[src*="ss-tote-personalize.js"]')){
      const tag=make('script');tag.src=preview;document.head.append(tag);
    }
    return wrap;
  }
  async function edit(link){
    const row=link.closest('[data-key]'),url=new URL(link.href);
    const dialog=make('dialog','ss-fit'),top=make('header'),close=make('button','','\u00d7');
    dialog.setAttribute('aria-label','Review and edit bag item');close.type='button';close.setAttribute('aria-label','Close');
    top.append(make('h2','','Review item'),close);
    const content=make('div','ss-fit-body'),status=make('p','ss-status','Loading your selection\u2026'),fallback=make('a','','View product \u2192');
    fallback.href=url.href;status.setAttribute('role','status');
    dialog.append(top,content,status,fallback);document.body.append(dialog);
    close.onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();link.focus()};
    dialog.showModal();
    try{
      const [cart,r]=await Promise.all([api(''),fetch(url,{cache:'no-store',signal:AbortSignal.timeout(14000)})]);
      const line=cart.items.find(l=>l.key===row.dataset.key);
      if(!line||!r.ok||r.redirected||line.selling_plan_allocation||line.parent_relationship||line.item_components?.length)throw Error();
      const doc=new DOMParser().parseFromString(await r.text(),'text/html');
      const meta=doc.querySelector('#ss-gear-data');
      if(!dialog.open)return;
      if(meta?.dataset.owner!==owner||meta.dataset.team!==row.dataset.bagTeam||meta.dataset.id!==String(line.product_id))throw Error();
      const form=doc.querySelector('.ss-pdp product-form-component form[action$="/cart/add"]');
      if(!form||form.querySelector('[data-ss-area-pers],.ss-aop-buyer,ss-relax-review,ss-hoodie-spin,input[type=file],[name=selling_plan],[data-outreach-restricted]'))throw Error();
      if(form.querySelectorAll('[data-ss-pers]').length>1)throw Error();
      const source=form.querySelector('[data-ss-pers]'),fields=all(form,'[name^="properties["]');
      if(source&&!fields.length)throw Error();
      if(fields.some(f=>!source?.contains(f))||props(line.properties).some(([k])=>!fields.some(f=>f.name==='properties['+k+']')))throw Error();
      const variants=all(meta.content,'b').map(b=>({...b.dataset,values:JSON.parse(b.textContent)}));
      const start=variants.find(v=>v.id===String(line.variant_id));
      if(!start)throw Error();
      const names=all(meta.content,'i').map(i=>i.textContent);
      const photo=make('img'),summary=make('div','ss-fit-summary'),info=make('div'),price=make('small');
      photo.alt='';info.append(make('strong','',line.product_title),price);summary.append(photo,info);
      const options=make('div','ss-fit-options'),save=make('button','ss-update','Update bag');
      save.type='button';
      const controls=names.map((name,i)=>{
        const label=make('label','ss-control',name),s=make('select');
        for(const v of new Set(variants.map(x=>x.values[i])))s.add(new Option(v,v));
        s.value=start.values[i];s.onchange=update;label.append(s);if(s.value!=='Default Title')options.append(label);return s;
      });
      const print=source?printWidget(source,line,start.values[0]):null;
      content.append(summary,options);
      if(print)content.append(print);
      content.append(save);status.textContent='';
      let selected,busy=false;
      function update(){
        selected=variants.find(v=>controls.every((s,i)=>s.value===v.values[i]));
        save.disabled=!selected;price.textContent=selected?selected.price+' each \u00b7 Qty '+line.quantity:'Unavailable combination';
        if(selected){
          if(selected.img||line.image)photo.src=selected.img||line.image;
          print?.dispatchEvent(new CustomEvent('ss:color',{detail:selected.values[0]}));
        }
      }
      update();
      save.onclick=async()=>{
        if(busy||!selected)return;
        if(print&&!print.dataset.ssPersReady){status.textContent='Wait for the preview or open the product.';return}
        const p={};
        for(const f of all(content,'input')){
          if(!f.reportValidity())return;
          if(f.value.trim())p[f.name.slice(11,-1)]=f.value.trim();
        }
        if(print&&(!Object.keys(p).length||p['Name Line 2']&&!p.Name)){status.textContent='Check the first print line.';return}
        if(print&&all(print,'input').some(f=>/Name/.test(f.name)&&f.value.trim()&&!/[A-Za-z]/.test(f.value))){
          status.textContent='Names must include letters.';return;
        }
        busy=true;dialog.oncancel=e=>e.preventDefault();close.disabled=save.disabled=true;
        all(content,'select,input').forEach(x=>x.disabled=true);fallback.hidden=true;
        status.textContent='Updating your bag\u2026';
        try{await replace(line,selected.id,p);location.assign(root+'cart')}
        catch{
          status.textContent='Update unconfirmed. Check both items and quantities before checkout.';
          fallback.href=root+'cart';fallback.textContent='Review current bag \u2192';fallback.hidden=false;
          close.disabled=false;dialog.oncancel=null;dialog.onclose=()=>location.assign(root+'cart');
        }
      };
    }catch{
      content.replaceChildren();
      status.textContent='Open the product for a full review. If you add a replacement, remove the original from your bag before checkout.';
    }
  }
  document.addEventListener('click',e=>{
    const a=e.target.closest('.ss-bag-edit');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();edit(a);
  });
})();
