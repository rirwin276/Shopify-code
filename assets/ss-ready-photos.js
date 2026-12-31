// Keep a product out of layout until its actual card views are decoded.
(()=>{
  const grid=document.querySelector('[data-ss-private-catalog]');
  if(!grid||grid.hasAttribute('data-check-photos'))return;
  grid.setAttribute('data-check-photos','');
  const selector='li[data-product-id]', jobs=new WeakSet();
  function check(card,attempt=0){
    if(!grid.contains(card)||jobs.has(card)||card.hasAttribute('data-photos-ready'))return;
    const images=[...card.querySelectorAll('img.ss-img-primary,img.ss-img-secondary')];
    if(!images.length||!images.some(img=>img.matches('.ss-img-primary')))return;
    if(card.hasAttribute('data-pair-required')&&!images.some(img=>img.matches('.ss-img-secondary')))return;
    jobs.add(card);
    Promise.all(images.map(async img=>{
      img.loading='eager';
      if(attempt && img.complete && !img.naturalWidth)img.src=img.src;
      await img.decode();
      if(!img.naturalWidth||!img.naturalHeight)throw Error();
    })).then(()=>{
      card.setAttribute('data-photos-ready','');
      const status=document.querySelector('[data-ss-progress] p');
      if(status){
        const count=grid.querySelectorAll('li[data-photos-ready]').length;
        status.textContent=count+(count===1?' product ready.':' products ready.')+' Try personalization now. More gear appears automatically.';
      }
    }).catch(()=>{
      jobs.delete(card);
      if(attempt<5)setTimeout(()=>check(card,attempt+1),Math.min(20000,1500*2**attempt));
    });
  }
  new MutationObserver(records=>{
    for(const r of records)for(const n of r.addedNodes){
      if(n.nodeType!==1)continue;
      if(n.matches(selector))check(n);
      else n.querySelectorAll(selector).forEach(card=>check(card));
    }
  }).observe(grid,{childList:true,subtree:true});
  grid.querySelectorAll(selector).forEach(card=>check(card));
})();
