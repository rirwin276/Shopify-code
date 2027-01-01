/* Preview only. Never turn a draft into a cart item or accept an edit here. */
(() => {
  const grid=document.querySelector('[data-demo-first-gear]');
  if(!grid || grid.dataset.started)return;
  grid.dataset.started='1';
  const handle=grid.dataset.demoFirstGear, admin=grid.hasAttribute('data-early-admin');
  const message=grid.querySelector('[role=status]'),link=grid.querySelector('[data-room]'),cards=grid.querySelector('.ss-first-cards');
  const key='ss_anonymous_demo_v1', endpoints=['https://studio-uploader-production.up.railway.app','https://anonymous-demo-preview-production.up.railway.app'];
  function session(){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(saved?.handle===handle && saved.token && !saved.claimedAt && endpoints.includes(saved.apiBase))return saved;
    }catch{}
  }
  const original=session();
  let timer,controller,done=false,rev=0,focus,latest=[],ready=false;
  const modal=grid.querySelector('dialog'), photo=modal.querySelector('img'), fields=modal.querySelector('form');
  const proof=modal.querySelector('output'), name=fields.elements.player, number=fields.elements.digits;
  let current,draft={},debounce;
  const storage='ss:first-try:'+handle;
  try{draft=JSON.parse(sessionStorage.getItem(storage))||{}}catch{}
  function label(item){
    if(item.design==='soft-dad-v1')return 'Softball Dad · Adult Comfort Colors Tee';
    const value=item.title.replace(/Bella\+Canvas Unisex /,'').replace('Bella Canvas Staple T-Shirt','Team Tee');
    return !item.age || /\b(adult|youth|kids?|toddler)\b/i.test(value)?value:item.age+' · '+value;
  }
  const decoded=new Map(), loading=new Set();
  function urlFor(url){return url+(url.includes('?')?'&':'?')+'width=600'}
  function preload(url){
    if(decoded.has(url)||loading.has(url)||!url.startsWith('https://cdn.shopify.com/'))return;
    const image=new Image();
    loading.add(url);
    image.src=urlFor(url);
    let timeout;
    Promise.race([image.decode(),new Promise((_,reject)=>timeout=setTimeout(reject,20000))])
      .then(()=>{
        if(done||!image.naturalWidth||!image.naturalHeight)return;
        decoded.set(url,image);
        display();
      }).catch(()=>{}).finally(()=>{clearTimeout(timeout);loading.delete(url)});
  }
  function showPhoto(back){
    photo.src=urlFor(back?current.back:current.front);
    photo.alt=label(current)+(back?' back':' front');
    modal.querySelector('[data-turn]').textContent=back?'View front ↻':'View back ↻';
  }
  async function update(){
    const generation=++rev, item=current;
    if(!item?.design)return;
    const n=item.design==='soft-mom-v1'?'MOM':name.value.trim().toUpperCase(),num=number.value;
    if((item.design!=='name'&&!/^\d{1,3}$/.test(num)) || !/^(?=.*[A-ZÀ-ÖØ-Þ])[A-ZÀ-ÖØ-Þ '.’-]{1,12}$/.test(n)){
      proof.textContent='Enter a player name and the required digits to preview.';return;
    }
    try{
      const plain=['name','number'].includes(item.design);
      let canvas;
      if(plain){
        canvas=document.createElement('canvas');canvas.width=740;canvas.height=item.design==='name'?180:620;
        const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,740,canvas.height);
        ctx.textAlign='center';ctx.fillStyle=item.color_hex||'#142648';ctx.strokeStyle=item.outline_color_hex||'#263444';
        function draw(t,size,y){ctx.font='900 '+size+'px sans-serif';ctx.lineWidth=size*.045;ctx.strokeText(t,370,y,680);ctx.fillText(t,370,y,680)}
        draw(n,118,134);if(item.design==='number')draw(num,520,562);
      }else canvas=await window.ssJerseyProof(n,num,item.design,item.ink,item.camo || undefined);
      if(generation===rev && modal.open)proof.replaceChildren(canvas);
    }catch{if(generation===rev)proof.textContent='Preview unavailable. Check your spelling or try again.'}
  }
  fields.onsubmit=e=>e.preventDefault();
  fields.oninput=()=>{
    if(!name.parentElement.hidden)draft.name=name.value;
    if(!number.parentElement.hidden)draft.digits=number.value;
    try{sessionStorage.setItem(storage,JSON.stringify(draft))}catch{}
    clearTimeout(debounce);++rev;debounce=setTimeout(update,180);
  };
  function open(item,button,back){
    current=item;focus=button;
    modal.querySelector('h2').textContent=label(item);
    showPhoto(back);modal.querySelector('[data-turn]').hidden=!item.back;
    fields.hidden=!item.design;proof.replaceChildren();
    name.parentElement.hidden=item.design==='soft-mom-v1';
    number.parentElement.hidden=item.design==='name';
    name.value=draft.name??'RIVERA';number.value=draft.digits??'07';
    modal.querySelector('small').textContent=['number','name'].includes(item.design)?'Lettering sample · Check final font and placement in the finished store.':'Personalized print preview';
    modal.showModal();modal.scrollTop=0;update();
  }
  modal.querySelector('[data-turn]').onclick=()=>showPhoto(photo.src!==urlFor(current.back));
  modal.querySelector('[data-close]').onclick=()=>modal.close();
  modal.onclose=()=>{++rev;clearTimeout(debounce);focus?.focus({preventScroll:true});if(ready)finish()};
  function render(items){
    const prev=new Map(Array.from(cards.children,c=>[c.dataset.front,c]));
    for(const item of items){
      if(!item.front?.startsWith('https://cdn.shopify.com/'))continue;
      const old=prev.get(item.front);prev.delete(item.front);
      if(old?.dataset.view===JSON.stringify(item))continue;
      const card=document.createElement('article');
      card.dataset.front=item.front;card.dataset.view=JSON.stringify(item);
      const pick=document.createElement('button'), image=new Image(),title=document.createElement('strong');
      pick.type='button';pick.className='ss-gear-open';
      image.src=urlFor(item.front);image.alt='';title.textContent=label(item);
      pick.append(image,title);
      const actions=document.createElement('div');
      let back=false;
      pick.onclick=()=>open(item,pick,back);
      card.append(pick,actions);
      if(item.back){
        const flip=document.createElement('button');flip.type='button';flip.textContent='Back ↻';
        flip.onclick=()=>{back=!back;image.src=urlFor(back?item.back:item.front);flip.textContent=back?'Front ↻':'Back ↻'};
        actions.append(flip);
      }
      const view=document.createElement('button');view.type='button';view.textContent=item.design?'Personalize':'View';
      view.onclick=()=>{open(item,view,back);if(item.design)fields.scrollIntoView({block:'nearest'})};
      actions.append(view);
      if(old)old.replaceWith(card);else cards.append(card);
    }
    prev.forEach(el=>el.remove());
    // Restore the featured order even when a later mockup finishes first.
    let index=0;
    for(const item of items){
      const node=Array.from(cards.children).find(c=>c.dataset.front===item.front);
      if(!node)continue;
      if(cards.children[index]!==node)cards.insertBefore(node,cards.children[index]||null);
      index++;
    }
    const note=cards.childElementCount+' products ready · More appear here automatically.';
    if(message.textContent!==note)message.textContent=note;
  }
  let plan='';
  if(admin)document.querySelectorAll('[data-plan-gear]').forEach(b=>{
    b.onclick=()=>{
      plan=b.dataset.planGear;
      b.parentElement.querySelector('[role=status]').textContent=plan+' selected. This tab will show matching products when the build finishes.';
    };
  });
  const quick=grid.querySelector('[data-quick]');
  function display(){
    const items=quick?.getAttribute('aria-pressed')==='true'?latest.filter(i=>i.design):latest;
    const loaded=items.filter(i=>decoded.has(i.front)&&(!i.back||decoded.has(i.back)));
    render(loaded);
    if(items.length&&!loaded.length)message.textContent='Checking your product photos…';
    if(!items.length)message.textContent='Personalized designs are still being added.';
  }
  if(quick)quick.onclick=()=>{quick.setAttribute('aria-pressed',String(quick.getAttribute('aria-pressed')!=='true'));display()};
  function stop(){clearTimeout(timer);controller?.abort();controller=null}
  function end(note){
    ready=false;done=true;stop();if(modal.open)modal.close();
    cards.replaceChildren();decoded.clear();latest=[];message.textContent=note;link.hidden=false;
  }
  function finish(){
    done=true;ready=true;
    message.textContent='All gear is ready. Opening your finished store…';
    if(modal.open){modal.querySelector('[data-close]').textContent='Full store →';return}
    if(document.hidden)return;
    const url=new URL(location.href);
    if(admin){
      const tab=document.querySelector('.ap-main-tab-btn.active')?.id;
      if(plan)url.searchParams.set('gear_filter',plan);
      url.searchParams.set('tab',tab==='apTabBtnAddProducts'?'add-products':quick?.getAttribute('aria-pressed')==='true'?'quick-build':'products');
    }
    if(url.searchParams.has('gear_ready') && Date.now()-Number(url.searchParams.get('gear_ready'))<60000){
      message.textContent='Your products are ready. Shopify is updating the catalog.';
      link.hidden=false;link.href=url.href;link.textContent='View full store';return;
    }
    url.searchParams.set('gear_ready',Date.now());
    location.replace(url.href);
  }
  async function poll(){
    if(ready)return finish();
    if(done||controller||document.hidden)return;
    const saved=session(), note='Open the waiting room in the browser you used to start this demo.';
    if(!saved || saved.token!==original?.token)return end(note);
    const request=controller=new AbortController();
    const timeout=setTimeout(()=>request.abort(),55000);
    try{
      const r=await fetch(saved.apiBase+'/api/demo/status?gear=1',{cache:'no-store',redirect:'error',signal:request.signal,headers:{Authorization:'Bearer '+saved.token,Accept:'application/json'}});
      if(controller!==request)return;
      if([401,403,404,410].includes(r.status))return end(note);
      if(!r.ok)throw Error();
      const state=await r.json();
      if(controller!==request)return;
      if(session()?.token!==saved.token||state.storefront_handle!==handle)return end(note);
      if(state.phase==='ready')return finish();
      if(state.phase!=='building')return end('Check your latest demo status in the waiting room.');
      if(state.first_gear?.length>=2){
        latest=state.first_gear;
        for(const item of latest){preload(item.front);if(item.back)preload(item.back)}
        display();
        if(!grid.dataset.initial){
          grid.dataset.initial='1';
          if(quick && new URLSearchParams(location.search).get('tab')==='quick-build')quick.click();
        }
      }else message.textContent='Checking your gear. New products will appear here.';
    }catch{if(controller===request)message.textContent='Reconnecting to your store…'}
    finally{
      clearTimeout(timeout);
      if(controller===request){controller=null;if(!done)timer=setTimeout(poll,7000)}
    }
  }
  window.addEventListener('storage',e=>{if((!e.key||e.key===key)&&session()?.token!==original?.token)end('Reopen your demo in the waiting room.')});
  document.addEventListener('visibilitychange',()=>{stop();if(!document.hidden)poll()});
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow',e=>{if(e.persisted)poll()});
  poll();
})();
