(() => {
  const headline = document.querySelector('#ss-guest-home #showcase .hero h1');
  if (headline) {
    const fit = () => {
      headline.classList.remove('studio-fit');
      if (headline.scrollWidth > headline.clientWidth + 1 || headline.offsetHeight > 2.3 * parseFloat(getComputedStyle(headline).lineHeight)) headline.classList.add('studio-fit');
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize',fit);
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
    const b=native();
    const box=b?.getBoundingClientRect();
    const visible=box && box.top < innerHeight && box.bottom > 0;
    bar.hidden=!box?.width || visible || innerWidth>760 || document.activeElement?.matches('input,textarea,select,[contenteditable=true]') || !!b.closest('[hidden],[inert]') || getComputedStyle(b).visibility==='hidden';
    if(bar.hidden)return;
    const field=missing();
    const buy=!field && box.bottom<=0 && canBuy(b);
    const label=field?.matches('input')?'Personalize':field?'Choose options':buy?'Add to cart':canBuy(b)?'Review selection':'Review options';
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
    if(buy && action.dataset.buy==='yes' && canBuy(b)){
      b.scrollIntoView({block:'center',behavior:'instant'});
      b.click();
    }else{
      const target=missing() || (canBuy(b)?b:root.querySelector('fieldset:not([hidden])')||b);
      target.scrollIntoView({block:'center',behavior:'instant'});
      if(target===b || target.matches('input'))target.focus({preventScroll:true});
    }
  });
  document.body.append(bar);
  let frame;
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
  new MutationObserver(schedule).observe(root,{subtree:true,childList:true,attributes:true,characterData:true});
  ['input','change','scroll','resize','focusin','focusout','load'].forEach(event=>window.addEventListener(event,schedule,{passive:true}));
  sync();
})();

// Small, optional screen guides. Never move focus on arrival or block the task.
(()=>{
 if(window.top!==window || window.Shopify?.designMode)return;
 const one=s=>document.querySelector(s);
 function start(){
  if(one('.ap-wrap--prospect-demo,.ss-tour-active,.ss-tour-panel,[data-outreach-restricted]'))return;
  function guide(anchor,id,title,tips){
   if(!anchor||anchor.dataset.ssTip)return;
   anchor.dataset.ssTip='1';
   const key='ss.tips.1.'+id;
   const box=document.createElement('aside');
   box.className='ss-tip';
   box.setAttribute('aria-label',title);
   box.innerHTML='<button type="button" class="ss-tip-open"></button><div class="ss-tip-body" hidden><div aria-live="polite" aria-atomic="true"><strong></strong><span></span></div><div class="ss-tip-actions"><button type="button">Skip</button><button type="button">Next</button></div></div>';
   const [open,skip,next]=box.querySelectorAll('button'),body=box.querySelector('.ss-tip-body');
   open.textContent=title+' · Quick tour';
   let page=0;
   function show(focus){
    open.hidden=true;body.hidden=false;
    box.querySelector('strong').textContent=title+'  ·  '+(page+1)+' of '+tips.length;
    box.querySelector('span').textContent=tips[page];
    next.textContent=page===tips.length-1?'Done':'Next';
    if(focus)next.focus({preventScroll:true});
   }
   function close(){
    body.hidden=true;open.hidden=false;page=0;
    open.focus({preventScroll:true});
   }
   skip.onclick=close;next.onclick=()=>++page<tips.length?show(false):close();
   open.onclick=()=>show(true);
   box.addEventListener('keydown',e=>{if(e.key==='Escape'&&!body.hidden){e.stopPropagation();close()}});
   anchor.after(box);
   function first(){
    if(!box.getClientRects().length)return false;
    try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');show(false)}}catch{}
    return true;
   }
   if(!first() && window.ResizeObserver){
    const o=new ResizeObserver(()=>{if(first())o.disconnect()});o.observe(box);
   }
  }
  const qs=new URLSearchParams(location.search);
  if(!qs.has('new_store')&&!qs.has('store_handle')){
   guide(one('#club-stores'),'stores','My stores',['Choose Shop Store to see the gear in a store you’ve joined.',one('.ss-admin-btn')?'Use Admin on a store you manage to add products or share the store.':'Join another store through its invitation link. It will appear here.']);
  }
  const admin=one('.ap-workspace-v3 #apPanelProducts .ap-panel-head');
  if(admin){
   guide(admin,'admin','Products',['Hide an item to take it off the storefront without deleting it.',one('#apTabQuick')?'Try Quick Build for a template or Add products for more control.':'Open Add products to pick another style and design it.','Use Share to invite members by link or QR code.']);
   guide(one('#apPanelAddProducts > h2'),'add','Add products',['Search for a style or filter the catalog. Open a product to customize it.','Check your artwork on each color and printed side before you build.']);
   guide(one('#apQuick .qbtop'),'quick','Quick Build',['Use the Name & number filter to find a Player tee. The example text is for preview only.','Compare up to three colors. If the lettering blends in, change the ink or shirt color.','Check both sides before you build. Buyers enter their own details when ordering.']);
   guide(one('#apPanelAppearance > h2'),'design','Store design',['Choose a theme and adjust the colors. Use Preview entrance when available to check the opening.','Compare Mobile and Desktop, then choose Save appearance.']);
  }
  const shop=one('.gear-tools.gear-store');
  if(shop?.querySelector('button'))guide(shop,'browse','Shopping',['Open an item to check colors, sizes and personalization options.',shop.querySelector('.gear-store-favorite')?'Tap the heart to save a favorite. Find it here under Favorites.':'Check the name and size for each person before adding an item to your bag.']);
  const fields=one('.ss-pdp .gear-profile-line');
  if(fields&&one('.ss-pdp .gear-inline'))guide(fields,'personal','Personalization',['Check any details filled in for you. Choose Saved names beside a field to switch people.','Check spelling and size before adding to your bag. For another person, add a separate item.']);
 }
 if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',start,{once:true});
 if(document.readyState!=='loading')start();
})();

document.addEventListener('toggle',e=>{
 const lesson=e.target;
 if(!lesson.matches?.('details.ss-lesson'))return;
 const film=lesson.querySelector('video');
 if(!lesson.open){film.pause();return}
 lesson.parentNode.querySelectorAll('.ss-lesson[open]').forEach(other=>{if(other!==lesson)other.open=false});
 if(film.dataset.poster&&!film.poster)film.poster=film.dataset.poster;
 if(film.dataset.filmScript&&!film.src&&!lesson.querySelector('script')){
  const media=document.createElement('script');
  const src=new URL(film.dataset.filmScript,location.href);
  if(src.protocol!=='https:'||![location.hostname,'cdn.shopify.com'].includes(src.hostname)||!/^\/.*\/assets\/ss-guide-(welcome|quick|admin)\.js$/.test(src.pathname))return;
  media.src=src.href;
  media.onerror=()=>{media.remove();film.hidden=true};
  film.hidden=false;film.parentNode.append(media);
 }
},true);
