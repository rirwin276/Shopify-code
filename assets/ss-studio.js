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
  const fields=()=>Array.from(root.querySelectorAll('.ss-pers-fields input,.ss-area-mobile-fields input,fieldset')).filter(el=>el.offsetWidth && !el.disabled);
  function sync(){
    const b=native();
    const box=b?.getBoundingClientRect();
    const visible=box && box.top < innerHeight && box.bottom > 0;
    bar.hidden=!box?.width || visible || innerWidth>760 || document.activeElement?.matches('input,textarea,select,[contenteditable=true]') || !!b.closest('[hidden],[inert]') || getComputedStyle(b).visibility==='hidden';
    if(bar.hidden)return;
    const buy=canBuy(b) && box.bottom<=0;
    action.dataset.buy=buy?'yes':'no';
    action.textContent=buy?'Add to cart':'Review options';
    bar.querySelector('span').textContent=root.querySelector('product-price .price')?.innerText.trim() || 'Free U.S. shipping';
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
      const target=fields()[0] || b;
      target.scrollIntoView({block:'center',behavior:'instant'});
      if(target===b)b.focus({preventScroll:true});
    }
  });
  document.body.append(bar);
  let frame;
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync()})}
  new MutationObserver(schedule).observe(root,{subtree:true,childList:true,attributes:true,characterData:true});
  ['scroll','resize','focusin','focusout','load'].forEach(event=>window.addEventListener(event,schedule,{passive:true}));
  sync();
})();
