// Custom entrance for the Stella & Sage trident. Runs in the storefront and its admin preview.
(() => {
 'use strict';
 const durationMs=4000;
 const matches = src => {
  try { const u = new URL(src,location.href);
    return u.pathname.endsWith('/stella-sage-3978_logo_5f2c2b4f-a877-44c1-919a-dd76e7497819.png') && u.searchParams.get('v')==='1782973502';
  } catch {return false}
 };
 function attach(doc) {
  const hero=doc.querySelector('.ps-v3.ps-v3-has-logo'),state=doc.getElementById('ss-private-store-state');
  const img=hero?.querySelector('.ps-logo-img'),stage=hero?.querySelector('.ps-logo');
  if(!state||!img||!stage||stage.querySelector('.ss-trident'))return;
  const button=doc.createElement('button'),canvas=doc.createElement('canvas');
  button.type='button';button.className='ss-trident';button.setAttribute('aria-label','Replay Stella & Sage logo animation');
  canvas.width=630;canvas.height=490;button.append(canvas);const g=canvas.getContext('2d');if(!g)return;
  const waves=doc.createElementNS('http://www.w3.org/2000/svg','svg');
  waves.setAttribute('viewBox','0 0 390 200');waves.setAttribute('preserveAspectRatio','none');waves.setAttribute('aria-hidden','true');waves.setAttribute('class','ss-tide');
  for(let i=0;i<15;i++){const p=doc.createElementNS(waves.namespaceURI,'path');
   p.setAttribute('d','M-10 '+(79+i*5)+' C90 '+(8+i*10)+' 205 '+(210-i*8)+' 410 '+(65+i*5));
   p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width',i===2?'1.1':'.55');p.setAttribute('opacity',i===2?'.55':'.24');waves.append(p)}
  stage.append(button);hero.querySelector('.ps-hero-card').prepend(waves);
  let frame,enabled=false;
  function draw(t){
   const sat=x=>Math.min(1,Math.max(x,0)),ease=x=>sat(x)**2*(3-2*sat(x));
   const pulse=(a,b,d)=>ease((t-a)/(b-a))*(1-ease((t-b)/(d-b)));
   const z=1+.048*pulse(0,.62,1.55);
   g.setTransform(.7,0,0,.7,0,0);g.clearRect(0,0,900,700);g.save();
   g.translate(447,680);g.scale(z,z);g.translate(-447,-680);g.drawImage(img,0,0,900,900);
   if(t>0&&t<2){
    g.globalCompositeOperation='source-atop';
    const y=865-1080*ease((t-.04)/1.6),shine=g.createLinearGradient(410,y-120,490,y+120);
    for(const [p,a] of [[0,0],[.2,.17],[.48,1],[.53,1],[.69,.53],[1,0]])shine.addColorStop(p,'rgba(255,249,208,'+a+')');
    g.fillStyle=shine;g.fillRect(0,0,900,700);g.globalCompositeOperation='source-over';
    for(const [x,h,r] of [[636,160,88*pulse(.8,1.03,1.4)],[256,160,90*pulse(.95,1.19,1.6)],[447,60,72*pulse(1.18,1.46,2)]]){
      if(r<.1)continue;
      g.save();g.translate(x,h);const gr=g.createRadialGradient(0,0,0,0,0,r);
      gr.addColorStop(0,'white');gr.addColorStop(.2,'#ffce64cc');gr.addColorStop(1,'#ffbd3100');
      g.fillStyle=gr;g.fillRect(-r,-r,2*r,2*r);g.fillStyle='white';
      for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,-r*.085);g.lineTo(r,0);g.lineTo(0,r*.085);g.fill();g.rotate(Math.PI/2)}
      g.restore();
    }
   }
   g.restore();
  }
  function reveal(){if(hero.dataset.ssIntro==='pending')delete hero.dataset.ssIntro}
  function stop(){cancelAnimationFrame(frame);if(enabled)draw(2)}
  function play(manual){
   if(!enabled||(!manual&&hero.dataset.ssIntro==='static'))return;
   if(!manual&&matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return}
   stop();let start;
   function tick(now){
    if(!enabled||!stage.isConnected||(!manual&&hero.dataset.ssIntro==='static'))return;
    start??=now;const progress=(now-start)/durationMs;
    draw(2*progress);reveal();
    if(progress<1)frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
  }
  function sync(){
   const active=state.dataset.logoAnimation==='velocity'&&matches(img.src)&&img.naturalWidth>0&&hero.dataset.ssIntro!=='static';
   if(active===enabled)return;
   enabled=active;cancelAnimationFrame(frame);
   if(active)draw(2);hero.toggleAttribute('data-ss-gold',enabled);
   if(doc!==document&&enabled&&matchMedia('(prefers-reduced-motion: reduce)').matches)reveal();
   if(doc!==document&&enabled&&hero.classList.contains('ss-v3-playing'))play(false);
  }
  button.addEventListener('click',()=>play(true));
  new MutationObserver(sync).observe(state,{attributes:true,attributeFilter:['data-logo-animation']});
  let playing=false;
  new MutationObserver(()=>{const on=hero.classList.contains('ss-v3-playing');if(doc!==document&&on&&!playing)play(hero.classList.contains('ss-v3-manual-motion'));playing=on}).observe(hero,{attributes:true,attributeFilter:['class']});
  img.addEventListener('load',sync);sync();
  if(doc===document){
   let visit=0;
   window.addEventListener('pagehide',()=>{visit++;stop();if(enabled)reveal()});
   let product=false;
   const route=url=>{try{return new URL(url,location.href).pathname}catch{return ''}};
   const isProduct=url=>/(?:^|\/)products\//.test(route(url));
   const key='ss-return:'+location.pathname;
   document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]')||e.target.closest('.ss-card-image-hit')?.closest('.ss-card-shell')?.querySelector('a.ss-link-wrapper');if(!link||link.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey)return;
    product=isProduct(link.href);
    try{if(product)sessionStorage.setItem(key,route(link.href));else sessionStorage.removeItem(key)}catch{}
   },true);
   let fromProduct=isProduct(document.referrer);
   const nav=performance.getEntriesByType('navigation')[0]?.type;
   try{
    const prior=sessionStorage.getItem(key);
    if(prior&&nav==='back_forward')fromProduct=true;
    sessionStorage.removeItem(key);
   }catch{}
   const enter=async()=>{
     sync();if(!enabled)return;
     const ticket=++visit;
     await window.SSStorefrontV3?.logoContrast(doc);
     if(ticket!==visit||!enabled)return;
     if(nav==='reload'||!fromProduct)play(false);else reveal();
   };
   if(img.complete)enter();else img.addEventListener('load',enter,{once:true});
   window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    try{sessionStorage.removeItem(key)}catch{}
    if(!product)play(false);
    product=false;
   });
  }
 }
 window.SSTrident={attach,matches};attach(document);
})();
