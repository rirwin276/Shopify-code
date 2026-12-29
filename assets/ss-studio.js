(() => {
  const headline = document.querySelector('#ss-guest-home #showcase .hero h1');
  if (headline) {
    const fit = () => {
      headline.classList.remove('studio-fit');
      if (headline.scrollWidth > headline.clientWidth + 1 || headline.offsetHeight > 2.3 * parseFloat(getComputedStyle(headline).lineHeight)) headline.classList.add('studio-fit');
    };
    fit();
    document.fonts?.ready.then(fit);
    let scheduled=false;
    const resize=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;fit()})};
    window.addEventListener('resize',resize,{passive:true});
  }
  if (location.pathname.endsWith('/policies/refund-policy')) {
    const titles = ['No Returns or Exchanges','Manufacturing Defects & Fulfillment Errors','Chargebacks & Fraud Protection','Agreement to Terms'];
    document.querySelectorAll('.shopify-policy__body p').forEach(p => {
      const text = p.textContent.trim();
      if ((!text && !p.querySelector('img,a,video')) || text === 'Return & Refund Policy') p.remove();
      else if (titles.includes(text)) {
        const title = document.createElement('h2');
        title.textContent = text;
        p.replaceWith(title);
      }
    });
  }
  const area=document.querySelector('.smh,.ap-workspace,#admin-powers');
  if (area) {
    const mark = img => {
      if(img.complete || img.classList.contains('studio-loading')) return;
      img.classList.add('studio-loading');
      const done=()=>img.classList.remove('studio-loading');
      img.addEventListener('load',done,{once:true});
      img.addEventListener('error',done,{once:true});
    };
    area.querySelectorAll('img').forEach(mark);
    new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{
      if(n.nodeName==='IMG')mark(n);
      else n.querySelectorAll?.('img').forEach(mark);
    }))).observe(area,{childList:true,subtree:true});
  }
  const root=document.querySelector('.ss-pdp');
  if(!root || document.querySelector('.studio-buy')) return;
  const mobile=matchMedia('(max-width:749px)');
  const bar=document.createElement('div');
  bar.hidden=true;
  bar.className='studio-buy';
  bar.innerHTML='<span></span><button type="button"></button>';
  const action=bar.querySelector('button');
  const native=()=>root.querySelector('.product-form-buttons .add-to-cart-button');
  const canBuy=b=>b && !b.disabled && !b.matches('[aria-disabled=true],[aria-busy=true],[data-outreach-restricted]') && /add to (cart|bag)/i.test(b.innerText);
  function missing(){
    return Array.from(root.querySelectorAll('.ss-pers-fields input,.ss-area-mobile-fields input,fieldset')).find(el=>
      el.offsetWidth && !el.disabled && (el.matches('input:invalid') ||
      (el.matches('fieldset') && el.querySelector('input[type=radio]:enabled') && !el.querySelector('input:checked'))));
  }
  function sync(){
    if(!mobile.matches){bar.hidden=true;return}
    const b=native();
    const box=b?.getBoundingClientRect();
    const visible=box && box.top < innerHeight && box.bottom > 0;
    bar.hidden=!box?.width || visible || document.activeElement?.matches('input,textarea,select,[contenteditable=true]') || !!b.closest('[hidden],[inert]') || getComputedStyle(b).visibility==='hidden';
    if(bar.hidden)return;
    // Keep color and size in view before jumping to a print field or the bag.
    const picker=root.querySelector('variant-picker');
    const rect=picker?.getBoundingClientRect();
    const choices=rect?.height && rect.top>innerHeight*.45 && rect.bottom>innerHeight-100;
    action.dataset.options=choices?'yes':'no';
    const field=missing();
    const buy=!field && box.bottom<=0 && canBuy(b);
    const option=field?.querySelector('legend')?.textContent.trim()||'';
    const label=choices?'Choose options':field?.matches('input')?'Personalize':field?(/^size/i.test(option)?'Choose size':/^colou?r/i.test(option)?'Choose color':'Choose options'):buy?'Add to cart':canBuy(b)?'Review selection':'Check options';
    if(action.textContent!==label)action.textContent=label;
    action.dataset.buy=buy?'yes':'no';
    const price=bar.querySelector('span');
    const summary=root.querySelector('product-price .price')?.innerText.trim() || 'Free U.S. shipping';
    if(price.textContent!==summary)price.textContent=summary;
  }
  action.addEventListener('click',()=>{
    const buy=action.dataset.buy==='yes';
    sync();
    if(bar.hidden)return;
    const b=native();
    const picker=root.querySelector('variant-picker');
    if(picker&&action.dataset.options==='yes'){
      picker.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if(buy && action.dataset.buy==='yes' && canBuy(b)){
      b.scrollIntoView({block:'center',behavior:'instant'});
      b.click();
    }else{
      const field=missing();
      if(!field&&picker&&picker.offsetHeight&&canBuy(b)&&b.getBoundingClientRect().bottom-picker.getBoundingClientRect().top<innerHeight-110){
        picker.scrollIntoView({block:'start',behavior:'instant'});
        b.focus({preventScroll:true});
        return;
      }
      const target=field || (canBuy(b)?b:root.querySelector('fieldset:not([hidden])')||b);
      target.scrollIntoView({block:'center',behavior:'instant'});
      if(target===b || target.matches('input'))target.focus({preventScroll:true});
    }
  });
  document.body.append(bar);
  let frame;
  function schedule(){if(mobile.matches&&!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
  const watch=new MutationObserver(schedule);
  function breakpoint(){
    watch.disconnect();
    if(mobile.matches)watch.observe(root,{subtree:true,childList:true,attributes:true,characterData:true,
      attributeFilter:['disabled','aria-disabled','aria-busy','data-outreach-restricted','class','style','hidden','inert','required','checked','aria-hidden']});
    sync()
  }
  mobile.addEventListener('change',breakpoint);
  ['input','change','scroll','resize','focusin','focusout','load'].forEach(event=>window.addEventListener(event,schedule,{passive:true}));
  breakpoint();
})();

// One optional introduction for the entire admin workspace.
(()=>{
 if(window.top!==window || window.Shopify?.designMode || window.SSOutreach)return;
 const main=document.getElementById('MainContent');
 if(!main || window.SSAP?.isProspectDemo || main.querySelector('.ap-wrap--prospect-demo,[data-outreach-restricted]') || document.querySelector('#ss-page-help'))return;
 const admin=main.querySelector('.ap-workspace-v3 #apPanelProducts');
 if(!admin&&!main.querySelector('.ss-pdp,.ss-private-catalog,#club-stores'))return;
 const foot=document.createElement('div'),help=document.createElement('a');
 foot.id='ss-page-help';
 help.href='/pages/support';
 help.textContent='Help';
 foot.append(help);
 main.after(foot);
 if(!admin||!window.HTMLDialogElement?.prototype.showModal)return;
 const dialog=document.createElement('dialog');
 dialog.id='ss-admin-intro';
 dialog.setAttribute('aria-labelledby','ss-admin-intro-title');
 dialog.innerHTML='<div><h2 id="ss-admin-intro-title">Admin Powers</h2><p>Use <b>Products</b> to edit or hide gear.'+
 (main.querySelector('#apTabQuick')?' Try <b>Quick Build</b> for a ready-made design.':' Open <b>Add products</b> to create something new.')+
 '</p><p>Change the look in <b>Store design</b>. When you’re ready, use <b>Share</b> to invite your group.</p><button type="button" autofocus>Got it</button></div>';
 document.body.append(dialog);
 const key='ss.tips.1.admin';
 const show=()=>{
  if(dialog.open)return;
  dialog.showModal();
  try{localStorage.setItem(key,'1')}catch{}
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 const replay=document.createElement('button');
 replay.type='button';replay.textContent='Help';replay.setAttribute('aria-haspopup','dialog');
 replay.onclick=show;help.replaceWith(replay);
 try{
  if(!localStorage.getItem(key)&&!['quick','design','add'].some(k=>localStorage.getItem('ss.tips.1.'+k))&&
   !Array.from(document.querySelectorAll('dialog[open],[role="dialog"]')).some(el=>el.offsetWidth&&el.getAttribute('aria-hidden')!=='true'&&getComputedStyle(el).visibility==='visible')&&
   !location.hash&&!document.querySelector('#apShareOverlay.open')&&admin.classList.contains('active'))show();
 }catch{}
})();
document.addEventListener('toggle',e=>{
 const lesson=e.target;
 if(!lesson.matches?.('details.ss-lesson'))return;
 const film=lesson.querySelector('video');
 if(!film)return;
 if(!lesson.open){film.pause();return}
 lesson.parentNode.querySelectorAll('.ss-lesson[open]').forEach(other=>{if(other!==lesson)other.open=false});
 if(film.dataset.poster&&!film.poster)film.poster=film.dataset.poster;
 if(film.dataset.filmScript&&!film.src&&!lesson.querySelector('script')){
  const media=document.createElement('script');
  const src=new URL(film.dataset.filmScript,location.href);
  if(src.protocol!=='https:'||![location.hostname,'cdn.shopify.com'].includes(src.hostname)||!/^\/.*\/assets\/ss-(?:guide-(?:welcome|quick|admin)|guest-(?:first|admin|player))\.js$/.test(src.pathname))return;
  media.src=src.href;
  media.onerror=()=>{media.remove();film.hidden=true};
  film.hidden=false;film.parentNode.append(media);
 }
},true);

// Decorative previews are fetched only after the builder has confirmed readiness.
window.ssReadyGear=async (room,handle,href,signed)=>{
 const row=room.querySelector('[data-final-gear]');
 if(!row||!handle||row.dataset.store===handle||!/^[a-z0-9][a-z0-9-]{0,254}$/.test(handle))return;
 const url=new URL(href,location.origin);
 if(url.origin!==location.origin||url.pathname!=='/collections/'+handle)return;
 row.dataset.store=handle;
 url.searchParams.set('view','ss-ready');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
 try{
  const response=await fetch(url,{cache:'no-store',redirect:'error',credentials:'same-origin',signal:controller.signal});
  if(!response.ok)return;
  const data=await response.json();
  if(!row.isConnected||row.dataset.store!==handle||data.handle!==handle||!Array.isArray(data.images))return;
  if(signed&&data.admin===true){
    const share=room.querySelector('[data-ss-share-ready]');
    if(share){
     share.href='/pages/admin-powers?shop='+handle+'#share';
     share.hidden=false;
    }
  }
  for(const src of data.images.slice(0,3)){
   const image=new URL(src,location.origin);
   if(image.protocol!=='https:'||!(image.origin===location.origin&&image.pathname.startsWith('/cdn/shop/')||image.hostname==='cdn.shopify.com'))continue;
   const img=new Image();img.alt='';img.decoding='async';img.hidden=true;
   img.onload=()=>{if(img.parentNode===row&&row.dataset.store===handle){img.hidden=false;row.hidden=false}};
   img.onerror=()=>img.remove();
   row.append(img);img.src=image.href;
  }
 }catch{}finally{clearTimeout(timeout)}
};

// Store planning estimate, never a guaranteed carrier date. Leave embroidery on its separate timeline.
(()=>{
 const target='[data-ss-arrival]';
 if(!document.querySelector(target))return;
 function delivery(today){
  const d=new Date(today.getFullYear(),today.getMonth(),today.getDate(),12);
  const closed=()=>{
   const m=d.getMonth()+1,n=d.getDate(),w=d.getDay();
   if(w===0||w===6)return true;
   // Observed fixed holidays, including New Year across the calendar boundary.
   for(const [mm,dd] of [[1,1],[6,19],[7,4],[11,11],[12,25],[13,1]]){
    const f=new Date(d.getFullYear(),mm-1,dd,12);
    if(f.getDay()===6)f.setDate(f.getDate()-1);
    else if(f.getDay()===0)f.setDate(f.getDate()+1);
    if(+f===+d)return true;
   }
   return (w===1&&(((m===1||m===2)&&n>=15&&n<=21)||(m===5&&n>=25)||(m===9&&n<=7)||(m===10&&n>=8&&n<=14)))||(m===11&&w===4&&n>=22&&n<=28);
  };
  const advance=()=>{do{d.setDate(d.getDate()+1)}while(closed())};
  // Five production weekdays and up to a week in transit.
  for(let i=0;i<5;i++)advance();
  d.setDate(d.getDate()+7);
  if(closed())advance();
  return d;
 }
 function update(){
  const estimate=delivery(new Date());
  const text='Estimated delivery by '+estimate.toLocaleDateString('en-US',{month:'short',day:'numeric'})+'.';
  document.querySelectorAll(target).forEach(el=>{if(el.textContent!==text)el.textContent=text});
 }
 update();
 window.addEventListener('pageshow',update);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()});
 const root=document.querySelector('.ss-pdp');
 if(root)new MutationObserver(records=>{
  if(records.some(r=>Array.from(r.addedNodes).some(n=>n.matches?.(target)||n.querySelector?.(target))))update();
 }).observe(root,{childList:true,subtree:true});
})();
