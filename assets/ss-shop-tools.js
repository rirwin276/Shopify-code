(() => {
  'use strict';
  // Cached HTML can outlive an asset deploy. Request the sibling CSS if
  // the theme emitted neither a stylesheet link nor the inline rules.
  const script=document.currentScript;
  if(!document.querySelector('link[rel="stylesheet"][href*="ss-shop-tools.css"]')&&
     !script.previousElementSibling?.textContent.includes('.gear-tools')&&script.src){
    const css=document.createElement('link');
    css.rel='stylesheet';css.href=script.dataset.css||script.src.replace(/ss-shop-tools\.js(?=\?|$)/,'ss-shop-tools.css');
    document.head.append(css);
  }
  const cfg=document.currentScript.dataset, features=new Set(cfg.features.split(' '));
  const has=k=>features.has(k), demo=cfg.owner==='demo';
  const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>Array.from(p.querySelectorAll(s));
  const grid=$('.ss-private-catalog .product-grid'), pdp=$('.ss-pdp'), data=$('#ss-gear-data')?.dataset;
  const team=data?.team||cfg.team, portal=$('[data-ss-portal]');
  if(!cfg.owner||(!grid&&!portal&&(!pdp||!data||data.owner!==cfg.owner)))return;
  const key='ss-shop:1:'+cfg.owner+':', scope=key+team+':';
  const store=()=>demo?sessionStorage:localStorage;
  function get(k,def){try{return JSON.parse(store().getItem(k))??def}catch{return def}}
  function put(k,value){
    try{store().setItem(k,JSON.stringify(value));return true}
    catch{toast('Storage unavailable. Changes were not saved.');return false}
  }
  function el(tag,cls,text){
    const e=document.createElement(tag);e.className=cls;
    if(text!=null)e.textContent=text;
    return e;
  }
  function btn(label,cls,fn){
    const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;
  }
  let timer,notice;
  function toast(message){
    if(!notice){notice=el('div','gear-toast');notice.setAttribute('role','status');document.body.append(notice)}
    clearTimeout(timer);notice.hidden=false;notice.textContent=message;
    timer=setTimeout(()=>notice.hidden=true,3100);
  }
  function modal(title){
    const dialog=el('dialog','gear-panel'), head=el('header','gear-top');
    dialog.setAttribute('aria-label',title);
    const close=btn('×','gear-close',()=>dialog.close());
    close.setAttribute('aria-label','Close');
    head.append(el('h2','',title),close);
    const body=el('div','gear-body');dialog.append(head,body);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    document.body.append(dialog);dialog.showModal();
    return {dialog,body};
  }
  const ids=k=>{const a=get(scope+k,[]);return Array.isArray(a)?a.filter(x=>typeof x==='string'):[]};
  const heartArt='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" aria-hidden="true"><path d="M12 21 3 12C-3 5 6 -1 12 6 18 -1 27 5 21 12Z"/></svg>';
  function sync(){
    const list=ids('saved');
    all('.gear-heart').forEach(b=>{
      const saved=list.includes(b.dataset.gearId);
      b.setAttribute('aria-pressed',String(saved));
      b.setAttribute('aria-label',(saved?'Unfavorite ':'Favorite ')+b.dataset.title);
    });
  }
  function heart(id,title){
    const b=btn('','gear-heart',()=>{
      const a=ids('saved'),exists=a.includes(id);
      if(put(scope+'saved',exists?a.filter(x=>x!==id):[id,...a])){
        sync();toast(exists?'Removed from favorites':'Saved to favorites');
      }
    });
    b.innerHTML=heartArt;b.dataset.gearId=id;b.dataset.title=title;return b;
  }
  const cardId=c=>c.dataset.productId||c.closest('[data-product-id]')?.dataset.productId;
  const cardLink=c=>$('.ss-link-wrapper',c);
  const cardTitle=c=>$('.ss-title',c)?.textContent.trim()||'Team gear';
  const cardImage=c=>$('.ss-img-primary',c)?.currentSrc||$('.ss-img-primary',c)?.src;
  function productURL(c){
    const a=cardLink(c);if(!a)return;
    const u=new URL(a.dataset.a3Href||a.href,location.href);
    if(u.origin!==location.origin||!u.pathname.includes('/products/'))return;
    if(!demo&&team)u.searchParams.set('sh',team);
    return u;
  }
  function list(kind){
    const saved=kind==='saved';
    const {body}=modal(saved?'Favorites':'Recently viewed');
    const cards=new Map(all('.ss-card-shell',grid).map(c=>[cardId(c),c]));
    const found=ids(kind).map(id=>cards.get(id)).filter(Boolean);
    if(!found.length)body.append(el('p','gear-copy',saved?'Tap a heart on any item to save it here.':'Open a product in this store to see it here.'));
    for(const c of found){
      const url=productURL(c);if(!url)continue;
      const row=el('div','gear-row'),a=el('a','gear-item'),img=el('img','');
      img.src=cardImage(c);img.alt='';a.href=url.href;
      a.append(img,el('strong','',cardTitle(c)),el('span','',$('.ss-price',c)?.textContent));
      row.append(a);if(has('favorites'))row.append(heart(cardId(c),cardTitle(c)));
      body.append(row);
    }
    if(found.length&&!saved)body.append(btn('Clear history','gear-link',()=>{if(put(scope+kind,[]))body.replaceChildren(el('p','gear-copy','Recently viewed cleared.'))}));
    body.append(el('small','gear-note',demo?'Sample store · This tab only':'Available items from this store on this device.'));
    sync();
  }
  function sizeGroup(title){
    const kind=/hoodie|hooded|sweatshirt|crewneck|pullover/i.test(title)?'hoodie':/shirt|tee\b|tank|polo/i.test(title)?'shirt':'';
    if(!kind||/toddler|infant|baby/i.test(title))return '';
    return (/youth|kids?|children|junior/i.test(title)?'youth':'adult')+'-'+kind;
  }
  const familyKey=key+'family';
  const sizeKey=group=>key+'size:'+group;
  const profileAllowed=has('family')&&!demo;
  function familyButton(fields,target){
    return btn(fields?'Save personalization':target?'Saved names':'Personalization',fields?'gear-last':target?'gear-inline':'gear-family',async e=>{
      const b=e.currentTarget;b.disabled=true;
      try{
        const {openProfiles}=await import(cfg.familySrc);
        const seed=fields?{name:fields.name?.value.trim()||'',number:fields.number?.value.trim()||''}:null;
        openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,seed,choose:i=>choose(i,target),selected});
      }catch{toast('Profiles could not load. Please try again.')}
      finally{b.disabled=false}
    });
  }
  const remember=(title,value)=>{
    const group=sizeGroup(title);
    if(group&&profileAllowed&&value)put(sizeKey(group),value);
  };
  const activeKey=key+'shoppingFor';
  const selected=()=>{try{return sessionStorage.getItem(activeKey)}catch{return null}};
  function active(){
    const token=selected();
    const p=token==null?null:get(familyKey,[])?.[Number(token)];
    return p&&typeof p.name==='string'?p:null;
  }
  function choose(index,target){
    try{
      if(index<0)sessionStorage.removeItem(activeKey);
      else sessionStorage.setItem(activeKey,String(index));
    }catch{toast('Could not remember your selection.');return false}
    window.dispatchEvent(new CustomEvent('ss:profiles-updated',{detail:index>=0?target:null}));
    return true;
  }
  const printable=f=>f.type!=='hidden'&&(
    f.matches('[data-ss-pers-name],[data-ss-pers-number],[data-ss-area-name]')||
    (f.closest('ss-relax-review .relax-row')&&/sleeve text\]$/i.test(f.name))||
    (f.closest('.ss-aop-buyer')&&/(name|number)\]$/i.test(f.name)));
  function pairedSleeves(fields){
    const custom=fields.filter(f=>f.closest('ss-relax-review'));
    const pair=['Left','Right'].map(side=>custom.find(f=>f.name==='properties['+side+' sleeve text]'));
    if(pair.every(Boolean))return pair;
    const left=fields.find(f=>f.name==='properties[Left sleeve name]');
    const right=fields.find(f=>f.name==='properties[Right sleeve name]');
    if(left&&right&&left.closest('[data-ss-hoodie]')&&left.closest('fieldset')===right.closest('fieldset')&&
      !fields.some(f=>/sleeve number\]$/i.test(f.name)))return [left,right];
    return [];
  }
  function personalization(bar){
    if(!profileAllowed)return;
    const badge=familyButton();
    bar.append(badge);
    const tracked=new Map(),manual=new Set();
    let busy=false;
    const fields=()=>pdp?all('input[name^="properties["]',pdp).filter(printable):[];
    function update(f,v){
      f.value=v;
      f.dispatchEvent(new Event('input',{bubbles:true}));
      f.dispatchEvent(new Event('change',{bubbles:true}));
    }
    function fill(){
      if(!pdp||busy)return;
      busy=true;
      try{
        const p=active(),inputs=fields(),[left,right]=pairedSleeves(inputs);
        const applied=[];let incompatible=false;
        for(const f of inputs){
          if(f.disabled||manual.has(f.name))continue;
          const prior=tracked.get(f.name);
          if(f.value&&f.value!==prior)continue;
          let v='';
          if(p){
            if(f===left||f===right)v=f===left?p.name:p.number;
            else if(/number\]$/i.test(f.name)||f.matches('[data-ss-pers-number]'))v=p.number;
            else v=p.name||(/sleeve (name|text)\]$/i.test(f.name)&&f.closest('[data-ss-hoodie],ss-relax-review')?p.number:'');
          }
          v=String(v||'').trim();
          if(f.maxLength>0&&v.length>f.maxLength){incompatible=true;v=''}
          if(v===f.value)continue;
          if(v&&f.closest('.ss-name-detail'))f.closest('.ss-name-detail').open=true;
          update(f,v);
          if(v&&(f.value.toUpperCase()!==v.toUpperCase()||f.validity.patternMismatch||f.validity.badInput)){incompatible=true;update(f,'')}
          if(f.value){tracked.set(f.name,f.value);applied.push(f)}
          else tracked.delete(f.name);
        }
        if(incompatible)toast('Some details don’t fit this product. Check the print fields.');
        else if(applied.length)toast('Personalization applied. Review the preview.');
      }finally{busy=false}
    }
    function refresh(event){
      // Only an explicit choice beside a print area can replace its manual edits.
      if(event?.type==='ss:profiles-updated'&&Array.isArray(event.detail)){
        for(const f of event.detail){
          manual.delete(f.name);tracked.set(f.name,f.value);
        }
      }
      const p=active();
      badge.textContent=p?'Personalization · '+(p.label||p.name||'#'+p.number):'Personalization';
      badge.classList.toggle('gear-active',!!p);
      badge.setAttribute('aria-haspopup','dialog');
      fill();
    }
    if(pdp){
      pdp.addEventListener('input',e=>{
        if(!busy&&e.isTrusted&&e.target.matches('input[name^="properties["]')&&printable(e.target)){
          manual.add(e.target.name);tracked.delete(e.target.name);
        }
      },true);
      const selector='input[name^="properties["]';
      new MutationObserver(records=>{
        if(records.some(r=>r.type==='attributes'?r.target.matches(selector):
          Array.from(r.addedNodes).some(n=>n.matches?.(selector)||n.querySelector?.(selector))))fill();
      }).observe(pdp,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
    }
    refresh();
    addEventListener('pageshow',refresh);
    addEventListener('ss:profiles-updated',refresh);
    addEventListener('storage',e=>{if(e.key===familyKey)choose(-1)});
  }
  // Family ordering keeps the normal product form, variant selection and
  // personalization review in charge. It never sends a cart request itself.
  // The shopper can add different recipients/sizes without leaving this page.
  function familyOrder(bar) {
    if (!has('family-order') || !profileAllowed || !pdp || !data) return;
    const currentFields=()=>all('input[name^="properties["]',pdp).filter(printable).filter(f=>!f.disabled);
    if (!currentFields().length) return;
    const completed=new Map();
    let person=null, pending=null, dialogState=null;
    const label=p=>p.label||p.name||'#'+p.number;
    const identity=(p,i)=>JSON.stringify([i,p.label||'',p.name||'',p.number||'']);
    const control=btn('Family order','gear-family',()=>show());
    control.setAttribute('aria-haspopup','dialog');
    bar.append(control);
    function refresh(){
      const count=[...completed.values()].reduce((total,entry)=>total+entry.quantity,0);
      control.textContent=person?'Family order · '+person.label:count?'Family order · '+count+' added':'Family order';
    }
    function show(){
      if(dialogState?.dialog.open)return;
      const {body,dialog}=modal('Family order');dialogState={body,dialog};
      dialog.addEventListener('close',()=>{dialogState=null},{once:true});
      body.append(el('p','gear-copy','Choose a family member, select their size and color, then review and add the item using the regular Add to cart button. Repeat for each person. All items go into the same bag.'));
      const profiles=get(familyKey,[]);
      const list=Array.isArray(profiles)?profiles:[];
      list.forEach((p,i)=>{
        if(!p||typeof p.name!=='string')return;
        const row=el('div','gear-row'), info=el('div','gear-person');
        const saved=completed.get(identity(p,i));
        info.append(el('strong','',label(p)),el('small','',[p.name,p.number&&'#'+p.number].filter(Boolean).join(' · ')));
        if(saved)info.append(el('small','',saved.quantity+' added · '+saved.size));
        const pick=btn(saved?'Add another':'Choose','gear-small',()=>{
          const fields=currentFields();
          if(!fields.length){toast('Personalization is unavailable. Reload the product and try again.');return;}
          person={index:i,key:identity(p,i),label:label(p)};
          if(!choose(i,fields)){person=null;return;}
          pending=null;dialog.close();refresh();
          toast('Choose a size and check the print for '+person.label+'.');
        });
        row.append(info,pick);body.append(row);
      });
      if(!list.some(p=>p&&typeof p.name==='string')){
        body.append(el('p','gear-copy','Save a name and number first, then return here.'));
        const add=familyButton();add.textContent='Save personalization';add.addEventListener('click',()=>dialog.close(),{capture:true,once:true});body.append(add);
      }
      body.append(btn('Done','gear-primary',()=>{person=null;pending=null;dialog.close();refresh();}),el('small','gear-note','This progress list is only for your current visit. The bag remains the source of truth.'));
    }
    // Record the normal form's chosen variant only after the native review
    // allows a real submit event. Do not mark anything until cart reports success.
    pdp.addEventListener('submit',e=>{
      const form=e.target;
      if(!person||selected()!==String(person.index)||!form.closest('product-form-component'))return;
      const fd=new FormData(form),id=String(fd.get('id')||'');
      if(!id)return;
      const size=all('fieldset[data-option-id$="-size" i] input[type=radio],input[type=radio][name^="Size-" i]',pdp).find(r=>r.checked)?.value||'Selected size';
      pending={person:{...person},id,size,component:form.closest('product-form-component')};
    },true);
    document.addEventListener('cart:update',e=>{
      if(!pending)return;
      const detail=e.detail?.data;
      if(detail?.source!=='product-form-component'||String(detail.productId)!==String(data.id)||e.target!==pending.component)return;
      if(detail.didError){pending=null;toast('Check the bag before trying again. The item was not confirmed.');return;}
      if(String(e.detail.sourceId)!==pending.id)return;
      const added=pending, old=completed.get(added.person.key);
      const quantity=Math.max(1,Number(detail.itemCount)||1);
      completed.set(added.person.key,{quantity:(old?.quantity||0)+quantity,size:added.size});
      pending=null;person=null;refresh();
      toast('Added to bag. Open Family order to choose the next person.');
    });
    addEventListener('ss:profiles-updated',()=>{
      if(person&&selected()!==String(person.index)){person=null;pending=null;refresh();}
    });
  }
  async function across(kind){
    const {body,dialog}=modal(kind==='saved'?'All favorites':'Recently viewed');
    const status=el('p','gear-copy','Checking your stores…');body.append(status);
    const teams=new Map();
    for(const a of all('a[href*="/collections/"]',portal)){
      const url=new URL(a.href,location.href),handle=url.pathname.split('/collections/')[1]?.split('/')[0];
      if(url.origin!==location.origin||!handle||teams.has(handle)||url.searchParams.has('view'))continue;
      const k=key+handle+':'+kind,ids=get(k,[]);
      if(Array.isArray(ids)&&ids.length)teams.set(handle,{url,ids,k});
    }
    let found=0,errors=0;
    const jobs=[...teams];
    async function worker(){
      while(jobs.length&&dialog.open){
        const [handle,{url,ids,k}]=jobs.shift();
        try{
          const r=await fetch(url,{signal:AbortSignal.timeout(10000)});
          if(!r.ok||r.redirected)throw Error();
          const doc=new DOMParser().parseFromString(await r.text(),'text/html');
          const meta=$('#ss-shopping',doc)?.dataset;
          if(meta?.owner!==cfg.owner||meta.team!==handle)throw Error();
          const cards=new Map(all('.ss-private-catalog .ss-card-shell',doc).map(c=>[cardId(c),c]));
          let head;
          for(const id of ids){
            const c=cards.get(id);if(!c)continue;
            const u=productURL(c);if(!u)continue;u.searchParams.set('sh',handle);
            if(!head){head=el('h3','ss-hub-title',$('h1',doc)?.textContent.trim()||handle.replaceAll('-',' '));body.append(head)}
            const row=el('div','gear-row'),a=el('a','gear-item'),img=el('img','');
            img.alt='';img.loading='lazy';if(cardImage(c))img.src=cardImage(c);a.href=u.href;
            a.append(img,el('strong','',cardTitle(c)),el('span','',$('.ss-price',c)?.textContent));row.append(a);
            if(kind==='saved')row.append(btn('Remove','gear-link',()=>{if(put(k,get(k,[]).filter(n=>n!==id)))row.remove()}));
            body.append(row);found++;
          }
        }catch{errors++}
      }
    }
    await Promise.all([worker(),worker()]);
    status.textContent=errors?'Some stores could not be checked. Try again later.':found?'Available in your stores on this device.':kind==='saved'?'Tap a heart in any store to save an item.':'Open a product to see it here.';
    if(kind==='recent'&&teams.size)body.append(btn('Clear history','gear-link',()=>{for(const {k} of teams.values())put(k,[]);dialog.close()}));
  }

  if(portal&&profileAllowed){
    const where=$('.ss-club,.ss-header',portal);
    const bar=el('div','gear-tools gear-dashboard');personalization(bar);
    bar.append(btn('Favorites','',()=>across('saved')),btn('Recently viewed','',()=>across('recent')));
    const orders=$('#ss-returning')?.content;
    if(orders?.querySelector('a'))bar.append(btn('Buy again','',()=>{
      const {body}=modal('Buy again');
      body.append(el('p','gear-copy','Choose an item to check the current design, size and print details.'),orders.cloneNode(true));
    }));
    where?where.after(bar):portal.prepend(bar);
  }
  if(!team)return;
  const photo=(img)=>{
    if(!img||img.complete)return;
    const wrap=img.closest('.ss-image-stage,.product-media');
    if(!wrap)return;
    wrap.classList.add('gear-pending');
    function done(){wrap.classList.remove('gear-pending')}
    img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});
  };
  if(has('speed'))all('.ss-pdp .product-media__image,.ss-card-shell .ss-img-primary').forEach(photo);
  if(pdp&&data){
    if(has('recent'))put(scope+'recent',[data.id,...ids('recent').filter(x=>x!==data.id)].slice(0,12));
    const heading=$('.ss-gear-heading',pdp);
    if(heading&&has('favorites'))heading.append(heart(data.id,heading.innerText));
    const group=sizeGroup(data.title||'');
    const sizeRadio='fieldset[data-option-id$="-size" i] input[type=radio],input[type=radio][name^="Size-" i]';
    if(heading&&profileAllowed){
      const line=el('div','gear-tools gear-profile-line');
      const inputs=all('input[name^="properties["]',pdp).filter(printable);
      const pair=pairedSleeves(inputs);
      if(inputs.length){personalization(line);familyOrder(line)}
      const groups=new Map();
      for(const input of inputs){
        const slot=input.name.replace(/(name|number)\]$/i,'').trim().toLowerCase();
        if(pair.includes(input)){groups.set('hoodie-pair',{name:pair[0],number:pair[1]});continue}
        const box=input.closest('.ss-pers-fields,.ss-name-detail')||slot;
        if(!groups.has(box))groups.set(box,{});
        groups.get(box)[/number\]$/i.test(input.name)?'number':'name']=input;
      }
      for(const fields of groups.values()){
        const wrap=el('div','gear-tools'),save=familyButton(fields);
        function syncSave(){
          const p=active();
          const a=fields.name?.value.trim(),b=fields.number?.value.trim();
          const same=p&&(!a||a===p.name)&&(!b||b===p.number);
          wrap.style.display=!same&&(a||b)&&(!b||/^(?:[0-9]{1,3}|[0-9][/-][0-9])$/.test(b))?'flex':'none';
        }
        addEventListener('ss:profiles-updated',syncSave);
        wrap.append(save);
        const group=Object.values(fields);
        const last=group.at(-1);
        const anchor=f=>f.closest('.ss-panel-fields,.relax-row')||f.closest('label')||f;
        anchor(last).after(wrap);
        // Some older hoodies have no artwork renderer. Show the submitted text.
        if(last.closest('[data-ss-hoodie]:not([data-preview-base])')){
          const proof=el('p','gear-print-proof');
          proof.setAttribute('aria-live','polite');
          function review(){
            proof.textContent=group.filter(f=>!f.disabled&&f.value.trim())
              .map(f=>f.name.slice(11,-1)+' · '+f.value.trim()).join('   /   ');
            proof.hidden=!proof.textContent;
          }
          wrap.after(proof);
          group.forEach(f=>f.addEventListener('input',review));review();
        }
        for(const f of pair.includes(last)?group:[group[0]]){
          const row=el('div','gear-tools gear-field-actions'),pick=familyButton(null,group);
          pick.setAttribute('aria-haspopup','dialog');
          pick.setAttribute('aria-label','Saved names for '+f.name.slice(11,-1));
          const label=f.labels?.[0];
          if(label&&!label.contains(f)&&!label.closest('.relax-row')){
            label.before(row);row.append(label);
          }else anchor(f).after(row);
          row.append(pick);
        }
        Object.values(fields).forEach(f=>f.addEventListener('input',syncSave));syncSave();
      }
      const variants=$('variant-picker',pdp);
      if(variants)variants.before(line);else heading.after(line);
      const size=get(sizeKey(group),'');
      if(group&&size&&all(sizeRadio,pdp).some(r=>r.value===size)){
        const pick=btn('Last size · '+size,'gear-last',()=>{
          const r=all(sizeRadio,pdp).find(input=>input.value===size);
          if(!r||r.disabled||r.dataset.optionAvailable==='false')return toast('Choose another size for this color.');
          r.click();toast('Size '+size+' selected');
        });line.append(pick);
      }
      if(!line.childElementCount)line.remove();
      pdp.addEventListener('change',e=>{if(e.target.matches(sizeRadio)&&e.target.checked)remember(data.title,e.target.value)});
    }
    // Shopify handles touch scrolling. Warm the next photo on the first swipe.
    const gallery=$('media-gallery',pdp);
    if(gallery&&has('speed'))gallery.addEventListener('touchstart',()=>{
      const next=all('slideshow-slide .product-media__image',gallery).slice(1,3);
      for(const img of next)img.loading='eager';
    },{once:true,passive:true});
  }
  if(has('motion')){
    document.addEventListener('cart:update',e=>{
      const d=e.detail?.data;
      if(d?.source==='product-form-component'&&!d.didError){
        toast('Added to your bag');
        const tick=el('span','gear-tick','✓');tick.setAttribute('aria-hidden','true');notice.prepend(tick);
      }
    });
    document.documentElement.classList.add('gear-motion');
  }
  if(grid){
    const heading=$('.ss-private-catalog .ss-v3-catalog-heading');
    const bar=el('div','gear-tools gear-store');
    if(has('favorites'))bar.append(btn('Favorites','',()=>list('saved')));
    if(has('recent'))bar.append(btn('Recently viewed','',()=>list('recent')));
    if(profileAllowed){personalization(bar)}
    if(heading)heading.after(bar);else grid.before(bar);
    function decorate(c){
      const id=cardId(c);
      if(!id||!cardLink(c)||c.dataset.gearReady||!productURL(c))return;
      c.dataset.gearReady='1';
      const strip=el('div','gear-actions');
      if(has('favorites'))strip.append(heart(id,cardTitle(c)));
      if(strip.childElementCount)c.append(strip);
    }
    const refresh=()=>{all('.ss-card-shell',grid).forEach(decorate);sync()};
    refresh();
    new MutationObserver(records=>{
      if(records.some(r=>Array.from(r.addedNodes).some(n=>n.matches?.('.ss-card-shell,.product-grid__item')||n.querySelector?.('.ss-card-shell'))))refresh();
    }).observe(grid,{childList:true,subtree:true});
    if(has('speed')){
      // Only warm a small number of deliberate destinations. Never preload the entire grid.
      const seen=new Set();let intent;
      function warm(c){
        if(!c||demo||document.hidden||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
        const u=new URL(cardLink(c)?.href||location.href);
        if(u.origin!==location.origin||!u.pathname.includes('/products/')||seen.has(u.href)||seen.size>=3)return;
        const link=el('link','');link.rel='prefetch';link.as='document';link.href=u.href;
        link.fetchPriority='low';document.head.append(link);seen.add(u.href);
      }
      grid.addEventListener('pointerover',e=>{
        if(e.pointerType!=='mouse')return;
        const c=e.target.closest('.ss-card-shell');
        if(!c||c.contains(e.relatedTarget))return;
        clearTimeout(intent);intent=setTimeout(()=>{if(c.matches(':hover'))warm(c)},240);
      });
      grid.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))warm(e.target.closest('.ss-card-shell'))});
      grid.addEventListener('pointerdown',e=>{if(e.target.closest('.ss-link-wrapper,.ss-card-image-hit'))warm(e.target.closest('.ss-card-shell'))},{passive:true});
      const position=scope+'return';
      grid.addEventListener('click',e=>{
        const card=e.target.closest('.ss-card-shell');
        if(!card||!e.target.closest('.ss-link-wrapper,.ss-card-image-hit'))return;
        try{sessionStorage.setItem(position,JSON.stringify({id:cardId(card),top:card.getBoundingClientRect().top,
          cat:$('[data-ss-category][aria-pressed=true]')?.dataset.ssCategory,sort:$('[data-ss-sort]')?.value,time:Date.now()}))}catch{}
      },true);
      addEventListener('pageshow',e=>{
        let last;try{last=JSON.parse(sessionStorage.getItem(position));sessionStorage.removeItem(position)}catch{}
        if(e.persisted||!last||Date.now()-last.time>1800000||location.hash)return;
        if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward'&&!document.referrer.includes('/products/'))return;
        const sort=$('[data-ss-sort]');
        if(sort&&last.sort&&sort.value!==last.sort){sort.value=last.sort;sort.dispatchEvent(new Event('change',{bubbles:true}))}
        const cat=all('[data-ss-category]').find(b=>!b.hidden&&b.dataset.ssCategory===last.cat);
        if(cat&&cat.getAttribute('aria-pressed')!=='true')cat.click();
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          const c=all('.ss-card-shell',grid).find(c=>cardId(c)===last.id);
          if(c?.offsetWidth)window.scrollBy({top:c.getBoundingClientRect().top-last.top,behavior:'instant'});
        }));
      });
    }
  }
  addEventListener('pageshow',sync);addEventListener('storage',sync);sync();

})();
