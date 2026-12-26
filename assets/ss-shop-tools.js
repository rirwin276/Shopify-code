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
  function familyButton(fields){
    return btn(fields?'Save to Family profiles':'Family profiles',fields?'gear-last':'gear-family',async e=>{
      const b=e.currentTarget;b.disabled=true;
      try{
        const {openProfiles}=await import(cfg.familySrc);
        const seed=fields?{name:fields.name?.value.trim()||'',number:fields.number?.value.trim()||''}:null;
        openProfiles({el,btn,modal,toast,get,put,familyKey,pdp,seed});
      }catch{toast('Profiles could not load. Please try again.')}
      finally{b.disabled=false}
    });
  }
  const remember=(title,value)=>{
    const group=sizeGroup(title);
    if(group&&profileAllowed&&value)put(sizeKey(group),value);
  };
  // The tab stores a pointer to an existing profile, never a duplicate.
  const activeKey=key+'shoppingFor';
  function active(){
    try{
      const token=sessionStorage.getItem(activeKey);
      if(token===null)return null;
      const p=get(familyKey,[])[Number(token)];
      return p&&typeof p.name==='string'?p:null;
    }catch{return null}
  }
  function shoppingFor(bar){
    if(!profileAllowed||!bar)return;
    const badge=btn('','gear-family',()=>{
      const {dialog,body}=modal('Shop for');
      body.append(el('p','gear-copy','Fill empty name and number fields in this tab. Review the print before adding each item.'));
      function choose(i){
        try{
          if(i<0)sessionStorage.removeItem(activeKey);
          else sessionStorage.setItem(activeKey,String(i));
        }catch{return toast('This browser cannot remember a selection.')}
        dialog.close();refresh();
      }
      const entries=get(familyKey,[]);
      if(Array.isArray(entries))entries.forEach((p,i)=>{
        if(!p?.name&&!p?.number)return;
        const row=el('div','gear-row'),person=el('span','gear-person');
        person.append(el('strong','',p.label||p.name),el('small','',[p.name,p.number&&'#'+p.number].filter(Boolean).join(' · ')));
        row.append(person,btn('Select','gear-small',()=>choose(i)));body.append(row);
      });
      if(active())body.append(btn('Stop autofill','gear-link',()=>choose(-1)));
      const manage=familyButton();manage.addEventListener('click',()=>dialog.close(),{capture:true});
      body.append(manage);
    });
    let filled=[];
    function refresh(){
      const p=active();
      badge.textContent=p?'Shopping for '+(p.label||p.name||'#'+p.number)+' · Change':'Shop for…';
      badge.classList.toggle('gear-active',!!p);
      for(const [f,value] of filled)if(f.isConnected&&f.value===value&&!f.dataset.userEdited){
        f.value='';f.dispatchEvent(new Event('input',{bubbles:true}));
      }
      filled=[];
      if(!p||!pdp)return;
      const fields=all('input[name^="properties["]',pdp).filter(f=>!f.disabled&&f.type!=='hidden'&&
        !f.closest('details:not([open])')&&!/sleeve/i.test(f.name)&&
        (f.matches('[data-ss-pers-name],[data-ss-pers-number],[data-ss-area-name]')||f.closest('.ss-aop-buyer'))&&
        /(name|number)\]$/i.test(f.name));
      // Multiple print areas need an explicit choice in Family profiles.
      if(!fields.length||fields.some(f=>f.value||f.dataset.userEdited)||new Set(fields.map(f=>f.name.replace(/(name|number)\]$/i,'').trim())).size>1)return;
      for(const f of fields){
        const v=String((/number\]$/i.test(f.name)?p.number:p.name)||'');
        if(!v||f.maxLength>0&&v.length>f.maxLength)continue;
        f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));
        if(f.value.toUpperCase()!==v.toUpperCase()||!f.validity.valid){
          f.value='';f.dispatchEvent(new Event('input',{bubbles:true}));continue;
        }
        f.dispatchEvent(new Event('change',{bubbles:true}));filled.push([f,f.value]);
        f.addEventListener('input',e=>{if(e.isTrusted)f.dataset.userEdited='1'});
      }
      if(filled.length)toast('Print details filled in. Check the preview.');
    }
    bar.append(badge);refresh();
    addEventListener('ss:profiles-updated',()=>{filled=[];refresh()});
    addEventListener('storage',e=>{if(e.key===familyKey){sessionStorage.removeItem(activeKey);refresh()}});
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
    const bar=el('div','gear-tools gear-dashboard');bar.append(familyButton());shoppingFor(bar);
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
      const inputs=all('input[name^="properties["]',pdp).filter(f=>f.type!=='hidden'&&(
        f.matches('[data-ss-pers-name],[data-ss-pers-number],[data-ss-area-name]')||
        (f.closest('.ss-aop-buyer')&&/(name|number)\]$/i.test(f.name))));
      if(inputs.length){line.append(familyButton());shoppingFor(line)}
      const groups=new Map();
      for(const input of inputs){
        const slot=input.name.replace(/(name|number)\]$/i,'').trim().toLowerCase();
        const box=input.closest('.ss-pers-fields,.ss-name-detail')||slot;
        if(!groups.has(box))groups.set(box,{});
        groups.get(box)[/number\]$/i.test(input.name)?'number':'name']=input;
      }
      for(const fields of groups.values()){
        const wrap=el('div','gear-tools'),save=familyButton(fields);
        function syncSave(){wrap.style.display=Object.values(fields).some(f=>!f.disabled&&f.value.trim())?'flex':'none'}
        wrap.append(save);
        const last=Object.values(fields).at(-1);
        (last.closest('label')||last).after(wrap);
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
    if(profileAllowed){bar.append(familyButton());shoppingFor(bar)}
    if(heading)heading.after(bar);else grid.before(bar);
    function decorate(c){
      const id=cardId(c);
      if(!id||!cardLink(c)||c.dataset.gearReady||!productURL(c))return;
      c.dataset.gearReady='1';
      const strip=el('div','gear-actions');
      const custom=c.closest('[data-ss-categories]')?.dataset.ssCategories.split(' ').includes('personalized');
      if(has('quick')&&!demo){
        strip.append(btn(custom?'Personalize':'Quick add','gear-add',()=>custom?location.assign(productURL(c)):quick(c)));
      }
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
        if(!card||!e.target.closest('.ss-link-wrapper,.ss-card-image-hit,.gear-add'))return;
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

  // Recheck membership and product availability on each opening. A custom
  // form, plan or unsupported quantity rule always uses the full page.
  async function quick(c){
    const url=productURL(c);if(!url)return;
    const {dialog,body}=modal('Quick add');
    const controller=new AbortController();
    dialog.addEventListener('close',()=>controller.abort(),{once:true});
    const page=el('a','gear-more','View full product →');page.href=url.href;
    const image=el('img','gear-preview');image.src=cardImage(c);image.alt='';
    const status=el('p','gear-copy','Checking options…');status.setAttribute('role','status');
    const details=el('div','gear-summary'),info=el('div','');
    info.append(el('h3','',cardTitle(c)),status);details.append(image,info);
    body.append(details,page);
    body.classList.add('gear-pending-options');
    const timeout=setTimeout(()=>controller.abort(),11000);
    let sending=false;
    try{
      const [res,events]=await Promise.all([
        fetch(url,{signal:controller.signal,credentials:'same-origin',cache:'no-store'}),
        import('@theme/events')
      ]);
      if(!res.ok||new URL(res.url).origin!==location.origin)throw Error();
      const doc=new DOMParser().parseFromString(await res.text(),'text/html');
      if(!dialog.open)return;
      const meta=$('template#ss-gear-data',doc), form=$('.ss-pdp product-form-component form[action$="/cart/add"]',doc);
      const m=meta?.dataset;
      if(!m||m.owner!==cfg.owner||m.team!==team||m.id!==cardId(c)||!form)throw Error();
      const native=$('.add-to-cart-button',form);
      if(form.closest('product-form-component')?.getAttribute('on:submit')!=='/handleSubmit'||!native||native.disabled||native.getAttribute('aria-disabled')==='true'||native.type!=='submit'||native.hasAttribute('data-outreach-restricted')||form.querySelector('[name^="properties["], [name=selling_plan],input[type=file],.ss-pers,.ss-aop-buyer,[data-ss-area-pers],ss-hoodie-spin')){
        status.textContent='Review this item on its product page.';
        page.className='gear-primary';page.textContent='Choose options →';return;
      }
      const names=all('i',meta.content).map(i=>i.textContent);
      const rows=all('b',meta.content).map(x=>({...x.dataset,options:JSON.parse(x.textContent)}));
      if(!rows.length||!names.length||names.length>3)throw Error();
      const picker=el('div','gear-pick'),add=btn('Add to bag','gear-primary',submit);
      const choices=[];
      const initially=rows.find(r=>r.id===url.searchParams.get('variant'))||rows.find(r=>r.id===$('[name=id]',form)?.value)||rows[0];
      const group=sizeGroup(m.title),preferred=group&&profileAllowed?get(sizeKey(group),''):'';
      const sizeIndex=names.findIndex(n=>/^size$/i.test(n));
      let selected;
      names.forEach((name,i)=>{
        const label=el('label','gear-field',name),select=el('select','');
        const values=[...new Set(rows.map(r=>r.options[i]))];
        if(values.length>1)select.add(new Option('Choose '+name.toLowerCase(),''));
        for(const value of values)select.add(new Option(value,value));
        select.value=i===sizeIndex&&values.length>1?'':initially.options[i];
        if(i===sizeIndex&&values.includes(preferred)){
          label.append(btn('Use last size · '+preferred,'gear-link',()=>{select.value=preferred;update()}));
        }
        choices.push(select);label.append(select);picker.append(label);
        if(values.length===1&&values[0]==='Default Title')label.hidden=true;
        select.onchange=update;
      });
      const result=el('p','gear-result');result.setAttribute('role','status');
      picker.append(add,result);page.before(picker);
      function update(){
        if(sending)return;
        selected=rows.find(r=>choices.every((s,i)=>s.value===r.options[i]));
        const match=selected||rows.find(r=>choices.every((s,i)=>!s.value||s.value===r.options[i]));
        if(match?.img)image.src=match.img;
        add.disabled=!selected;
        status.textContent=selected?selected.price:match?'Choose your options':'Unavailable combination';
        result.textContent=match?'':'Try a different color or size.';
      }
      update();
      async function submit(){
        if(!selected||sending||!dialog.open)return;
        const row=selected;
        sending=true;add.disabled=true;add.textContent='Adding…';choices.forEach(s=>s.disabled=true);
        const payload=new FormData();
        for(const field of all('input[type=hidden][name]',form)){
          if(['form_type','utf8','product-id','section-id'].includes(field.name))payload.set(field.name,field.value);
        }
        payload.set('id',row.id);payload.set('quantity','1');
        const sections=all('cart-items-component[data-section-id]').map(x=>x.dataset.sectionId);
        if(sections.length)payload.set('sections',[...new Set(sections)].slice(0,5).join(','));
        try{
          const r=await fetch(window.Theme?.routes?.cart_add_url||'/cart/add.js',{method:'POST',body:payload,headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest'}});
          const added=await r.json();
          if(!dialog.open&&!r.ok)toast('Could not add this item. Check your bag.');
          if(!r.ok||added.status){
            result.textContent=added.description||'This option is unavailable. Check the product page.';
            add.textContent='Unavailable';return;
          }
          if(String(added.variant_id||added.id)!==row.id)throw Error();
          if(sizeIndex>=0)remember(m.title,row.options[sizeIndex]);
          dialog.close();
          document.dispatchEvent(new events.CartAddEvent({},row.id,{source:'product-form-component',itemCount:1,productId:m.id,sections:added.sections}));
          if(!has('motion'))toast('Added to your bag');
        }catch{
          add.textContent='Check your bag';result.textContent='We could not confirm the addition. Check your bag before trying again.';
          page.href='/cart';page.textContent='View bag →';toast('Check your bag before trying again.');
        }
      }
    }catch{
      if(dialog.open)status.textContent='Open the product to check options and availability.';
    }finally{clearTimeout(timeout);body.classList.remove('gear-pending-options')}
  }
})();
