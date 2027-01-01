(()=>{
  'use strict';
  const sources=document.currentScript.dataset,{owner}=sources;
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
    watchPictures();
  }
  queueMicrotask(regroup);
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
  const keyOf=f=>f.name.slice(11,-1);
  const selector='input[name^="properties["]';
  const pending=new Map();
  async function product(link,id){
    const team=link.closest('[data-key]').dataset.bagTeam;
    if(!team||String(id)!==link.dataset.bagId)throw Error();
    const key=team+':'+id;
    if(pending.has(key))return pending.get(key);
    const promise=(async()=>{
      const url=new URL(link.href);
      if(url.origin!==location.origin)throw Error();
      const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(14000)});
      if(!r.ok||r.redirected)throw Error();
      // Parse in an inert template. Never run scripts from a fetched page.
      const tpl=make('template');tpl.innerHTML=await r.text();
      const doc=tpl.content,meta=doc.querySelector('#ss-gear-data');
      if(meta?.dataset.owner!==owner||meta.dataset.team!==team||meta.dataset.id!==String(id))throw Error();
      const form=doc.querySelector('.ss-pdp product-form-component form[action$="/cart/add"]');
      if(!form||form.querySelector('input[type=file],[name=selling_plan],[data-outreach-restricted]'))throw Error();
      const fields=all(form,'[name^="properties["]');
      if(fields.some(f=>!f.matches('input[type=text],input:not([type]),ss-flag-player select[data-stitch]')||!f.closest('[data-ss-pers],[data-ss-area-pers],.ss-aop-buyer,.relax-row,ss-flag-player'))||
        new Set(fields.map(keyOf)).size!==fields.length)throw Error();
      const variants=all(meta.content,'b').map(b=>({...b.dataset,values:JSON.parse(b.textContent)}));

      return {doc,form,fields,variants,names:all(meta.content,'i').map(i=>i.textContent)};
    })();
    pending.set(key,promise);
    try{
      const model=await promise;
      setTimeout(()=>{if(pending.get(key)===promise)pending.delete(key)},30000);
      return model;
    }catch(e){pending.delete(key);throw e}
  }
  // Isolate each proof from product-page listeners and from other cart lines.
  // Only copy the print widgets and load the theme's own known renderers.
  function copyWidget(doc,node){
    const tag=node.localName;
    if(tag==='script'&&node.type!=='application/json')return;
    if(!/^(?:div|span|label|details|summary|fieldset|legend|button|input|canvas|dialog|p|small|strong|header|script|ss-aop-preview|ss-hoodie-proof|ss-relax-review)$/.test(tag))return;
    const element=doc.createElement(tag);
    for(const a of node.attributes)if(/^(?:data-[\w-]+|class|name|type|width|height|required|role|hidden|pattern|maxlength)$/.test(a.name))element.setAttribute(a.name,a.value);
    if(tag==='script')element.textContent=node.textContent;
    else for(const child of node.children){
      const copy=copyWidget(doc,child);if(copy)element.append(copy);
    }
    return element;
  }
  async function draw(model,values,variant,current){
    const player=model.form.querySelector('ss-flag-player');
    if(player && window.ssJerseyProof){
      const picture=await window.ssJerseyProof(values['Football name']||values['Hockey name']||values['Batter name'],values['Football number']||values['Hockey number']||values['Batter number'],player.dataset.diamond,values.Lettering,player.dataset.camo);
      if(!current())throw Error();
      if(model.fields.length===player.querySelectorAll('[name]').length)return [picture];
      const form=model.form.cloneNode(true);
      form.querySelector('ss-flag-player').remove();
      const rest=await draw({...model,form,fields:all(form,selector)},values,variant,current);
      return [picture,...rest];
    }
    let timer;
    const deadline=new Promise((_,reject)=>{timer=setTimeout(reject,16000)});
    const frame=make('iframe');frame.hidden=true;frame.title='Print rendering';frame.setAttribute('aria-hidden','true');
    frame.style.display='none';document.body.append(frame);
    try{
      return await Promise.race([renderFrame(frame,model,values,variant,()=>frame.isConnected&&current()),deadline]);
    }finally{clearTimeout(timer);frame.remove()}
  }
  async function renderFrame(frame,model,values,variant,active){
    if(!active())throw Error();
    const d=frame.contentDocument;
    const section=d.createElement('div'),form=d.createElement('form');
    section.className='shopify-section';section.append(form);d.body.append(section);
    const choice=d.createElement('input');choice.name='id';choice.value=variant.id;form.append(choice);
    const color=variant.values[model.names.findIndex(n=>/colou?r/i.test(n))];
    const scripts=new Set();
    for(const [sel,kind] of [['[data-ss-pers]','preview'],['[data-ss-area-pers]','area'],['.ss-aop-buyer','panels'],['ss-relax-review','sleeves']]){
      for(const node of all(model.form,sel)){
        const widget=copyWidget(d,node);
        if(!widget)throw Error();
        if(color)widget.dataset.initialColor=color;
        form.append(widget);scripts.add(kind);
      }
    }
    if(scripts.has('panels')){
      const gallery=d.createElement('media-gallery');section.append(gallery);
      for(const source of all(model.doc,'media-gallery .product-media img[alt]')){
        const src=source.getAttribute('src');
        if(!src||!source.alt)continue;
        const url=new URL(src,location.href);
        if(url.protocol!=='https:'||![location.hostname,'cdn.shopify.com'].includes(url.hostname))continue;
        const wrap=d.createElement('div'),img=d.createElement('img');
        wrap.className='product-media';img.alt=source.alt;img.loading='lazy';img.src=url.href;
        wrap.append(img);gallery.append(wrap);
      }
    }
    const inputs=all(form,selector),value=f=>f?values[keyOf(f)]||'':'';
    if(inputs.length!==model.fields.length)throw Error();
    await Promise.all([...scripts].map(kind=>new Promise((resolve,reject)=>{
      const script=d.createElement('script');script.src=sources[kind];script.onload=resolve;script.onerror=reject;d.head.append(script);
    })));
    const panels=all(form,'ss-aop-preview,ss-hoodie-proof');
    const owners=new Set();
    for(const f of inputs.filter(f=>value(f))){
      const field=panels.find(p=>p.owns?.(f))||
        f.closest('[data-ss-pers]')?.querySelector('[data-ss-pers-name]')||
        f.closest('[data-ss-area-pers]')?.querySelector('[data-ss-area-name]')||f;
      owners.add(field);
    }
    if(!owners.size)throw Error();
    const output=[];
    for(const source of owners){
      let proof;
      for(let i=0;i<24&&!proof;i++){
        if(!active())throw Error();
        try{proof=await source.ssProof(value,color)}
        catch{await new Promise(r=>setTimeout(r,Math.min(400,100+i*50)))}
      }
      if(!proof||!active())throw Error();
      if(scripts.has('preview'))await d.fonts.ready;
      if(source.matches('[data-ss-pers-name]'))proof=await source.ssProof(value,color);
      const c=make('canvas'),scale=Math.min(1,560/Math.max(proof.width,proof.height));
      c.width=Math.round(proof.width*scale);c.height=Math.round(proof.height*scale);
      c.getContext('2d').drawImage(proof,0,0,c.width,c.height);
      const label=source.dataset.title||({left:'Left sleeve',right:'Right sleeve',front:'Front',back:'Back'})[source.dataset.panel]||
        (source.matches('[data-ss-pers-name]')?(source.closest('[data-ss-pers]')?.querySelector('[data-ss-pers-number]')?'Name & number':'Name'):source.name?keyOf(source).replace(/ (text|name)$/i,''):'Print');
      c.setAttribute('aria-label',label+' preview');c.setAttribute('role','img');output.push(c);
    }
    return output;
  }
  const waiting=new Set(),observed=new WeakMap();
  let drawing=false;
  async function next(){
    if(drawing)return;
    drawing=true;
    while(waiting.size){
      const link=waiting.values().next().value;waiting.delete(link);
      const row=link.closest('[data-key]'),ticket=observed.get(link);
      const current=()=>link.isConnected&&ticket===observed.get(link)&&ticket===row.dataset.key;
      try{
        if(!current())continue;
        const model=await product(link,link.dataset.bagId);
        const variant=model.variants.find(v=>v.id===new URL(link.href).searchParams.get('variant'));
        const raw=JSON.parse(link.dataset.printValues),values=Array.isArray(raw)?Object.fromEntries(raw):raw;
        if(!variant||!props(values).length||!current())continue;
        const pictures=await draw(model,values,variant,current);
        const media=row.querySelector('.cart-items__media-container');
        if(!media||!current())continue;
        const cover=make('span','ss-line-proof');cover.append(pictures[0]);
        if(pictures.length>1)cover.append(make('small','','+'+(pictures.length-1)));
        media.querySelector('.ss-line-proof')?.remove();media.append(cover);
      }catch{/* Keep the original Shopify image and written print details. */}
    }
    drawing=false;
  }
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting){observer.unobserve(target);waiting.add(target)}
    }
    next();
  },{rootMargin:'120px'});
  function watchPictures(){
    for(const link of all(document,'.ss-bag-edit[data-print-values]')){
      const row=link.closest('[data-key]');
      if(!row||observed.get(link)===row.dataset.key)continue;
      observed.set(link,row.dataset.key);observer.observe(link);
    }
  }
  async function edit(link){
    const row=link.closest('[data-key]'),url=new URL(link.href);
    const dialog=make('dialog','ss-fit'),top=make('header'),close=make('button','','\u00d7');
    dialog.setAttribute('aria-label','Review and edit bag item');close.type='button';close.setAttribute('aria-label','Close');
    top.append(make('h2','','Review item'),close);
    const content=make('div','ss-fit-body'),status=make('p','ss-status','Loading your selection\u2026'),fallback=make('a','','View product \u2192');
    fallback.href=url.href;status.setAttribute('role','status');
    dialog.append(top,content,status,fallback);document.body.append(dialog);
    close.onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();link.focus({preventScroll:true})};
    dialog.showModal();
    try{
      const id=link.dataset.bagId;
      if(!/^\d+$/.test(id))throw Error();
      const [cart,model]=await Promise.all([api(''),product(link,id)]);
      const line=cart.items.find(l=>l.key===row.dataset.key&&String(l.product_id)===id);
      if(!line||line.selling_plan_allocation||line.parent_relationship||line.item_components?.length)throw Error();
      if(!dialog.open)return;
      const {fields,variants,names}=model;
      if(props(line.properties).some(([k])=>!fields.some(f=>keyOf(f)===k)))throw Error();
      const start=variants.find(v=>v.id===String(line.variant_id));
      if(!start)throw Error();

      const photo=make('img'),summary=make('div','ss-fit-summary'),info=make('div'),price=make('small');
      photo.alt='';photo.hidden=!line.image&&!start.img;info.append(make('strong','',line.product_title),price);summary.append(photo,info);
      const options=make('div','ss-fit-options'),save=make('button','ss-update','Update bag');
      save.type='button';
      const controls=names.map((name,i)=>{
        const label=make('label','ss-control',name),s=make('select');
        for(const v of new Set(variants.map(x=>x.values[i])))s.add(new Option(v,v));
        s.value=start.values[i];s.onchange=update;label.append(s);if(s.value!=='Default Title')options.append(label);return s;
      });
      const print=make('div','ss-bag-print'),proofs=make('div','ss-bag-proofs');
      const inputs=fields.map(f=>{
        const label=make('label','ss-control',keyOf(f)+(f.required?' *':''));
        const input=make(f.matches('select[data-stitch]')?'select':'input');
        if(input.localName==='select')for(const opt of f.options)input.add(new Option(opt.text,opt.value));
        for(const attr of ['maxlength','minlength','pattern','inputmode','required','placeholder','title']){
          if(f.hasAttribute(attr))input.setAttribute(attr,f.getAttribute(attr));
        }
        input.autocomplete='off';input.value=line.properties?.[keyOf(f)]||'';
        if(f.matches('ss-flag-player[data-diamond=soft-mom-v1] input[data-ss-mom]')){input.value='MOM';input.type='hidden';label.style.display='none'}
        input.oninput=()=>{input.setCustomValidity('');schedule()};
        label.append(input);print.append(label);return input;
      });
      content.append(summary,options,proofs,print,save);status.textContent='';
      const values=()=>Object.fromEntries(fields.flatMap((f,i)=>inputs[i].value.trim()?[[keyOf(f),inputs[i].value.trim()]]:[]));
      let selected,busy=false,timer,revision=0;
      function schedule(){
        const ticket=++revision;
        clearTimeout(timer);
        const height=proofs.offsetHeight;
        proofs.style.minHeight=height&&fields.length&&selected&&Object.keys(values()).length?height+'px':'';
        if(!fields.length||!selected||!Object.keys(values()).length){
          proofs.removeAttribute('aria-busy');proofs.replaceChildren();return;
        }
        proofs.setAttribute('aria-busy','true');
        if(!proofs.querySelector('canvas'))proofs.textContent='Preparing preview…';
        timer=setTimeout(async()=>{
          try{
            const rendered=await draw(model,values(),selected,()=>dialog.open&&ticket===revision);
            if(ticket!==revision||!dialog.open)return;
            proofs.replaceChildren(...rendered.map(c=>{
              const figure=make('figure');
              figure.append(c);
              if(rendered.length>1)figure.append(make('figcaption','',c.getAttribute('aria-label')));
              return figure;
            }));
          }catch{
            if(ticket===revision)proofs.textContent='Preview unavailable. Check the print text below.';
          }
          finally{if(ticket===revision){proofs.style.minHeight='';proofs.removeAttribute('aria-busy')}}
        },200);
      }
      dialog.addEventListener('close',()=>{clearTimeout(timer);revision++});
      top.querySelector('h2').textContent='Edit bag item';
      function update(){
        selected=variants.find(v=>controls.every((s,i)=>s.value===v.values[i]));
        save.disabled=!selected;price.textContent=selected?selected.price+' each \u00b7 Qty '+line.quantity:'Unavailable combination';
        if(selected){
          if(selected.img||line.image)photo.src=selected.img||line.image;
        }
        schedule();
      }
      update();
      save.onclick=async()=>{
        if(busy||!selected)return;
        const p=values();
        for(const [i,input] of inputs.entries()){
          const f=fields[i],v=input.value.trim();
          input.value=v;input.setCustomValidity('');
          if(input.maxLength>0&&v.length>input.maxLength)input.setCustomValidity('Shorten to '+input.maxLength+' characters.');
          if(v&&/line 2$/i.test(keyOf(f))&&!inputs[i-1]?.value.trim())input.setCustomValidity('Fill in the first line above.');
          if(v&&f.matches('[data-ss-pers-name],[data-ss-pers-name2]')&&!/[a-z]/i.test(v))input.setCustomValidity('Enter a name with letters.');
          if(!input.reportValidity())return;
        }
        if(fields.length&&!Object.keys(p).length&&(props(line.properties).length||fields.some(f=>f.matches('[data-ss-pers-name]')))){
          status.textContent=fields.some(f=>f.matches('[data-ss-pers-name]'))&&!fields.some(f=>f.matches('[data-ss-pers-number]'))?'Enter a name for the back.':'Enter print details for this item.';return;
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
