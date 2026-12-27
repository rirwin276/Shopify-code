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
   !location.hash&&admin.classList.contains('active'))show();
 }catch{}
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
