/* Standalone public booth experience. No visitor persistence or commerce writes. */
(function(){
'use strict';
const root=document.querySelector('[data-booth]');if(!root)return;
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const copy=JSON.parse($('[data-booth-copy]').textContent);
const kiosk=new URLSearchParams(location.search).get('kiosk')==='1';
const phoneLink=$('[data-booth-phone-link]');if(kiosk&&phoneLink){phoneLink.hidden=true;phoneLink.removeAttribute('href');}
if(kiosk)root.addEventListener('click',event=>{if(event.target.closest('a'))event.preventDefault();});
let step=0,products=[],loadController=null,loadGeneration=0,loaded=false,idleTimer,resetTimer,dialogTrigger=null,announceFrame=null;
const dialog=$('[data-booth-product]'),idle=$('[data-booth-idle]'),grid=$('[data-booth-grid]'),live=$('.booth-live');
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function announce(s){cancelAnimationFrame(announceFrame);live.textContent='';announceFrame=requestAnimationFrame(()=>{live.textContent=s;});}
function safeImage(value){try{const u=new URL(value,location.href);return u.protocol==='https:'&&(u.hostname==='cdn.shopify.com'||u.origin===location.origin)?u.href:'';}catch(_){return '';}}
function armIdle(){clearTimeout(idleTimer);if(idle.open)return;idleTimer=setTimeout(()=>{if(dialog.open)dialog.close();idle.showModal();clearTimeout(resetTimer);resetTimer=setTimeout(reset,30000);},120000);}
function keep(){clearTimeout(resetTimer);idle.close();armIdle();}
function show(n,focus=true){step=Math.max(0,Math.min(2,Number(n)));$$('[data-booth-screen]').forEach(p=>{p.hidden=Number(p.dataset.boothScreen)!==step;});$$('.booth-steps [data-booth-go]').forEach(b=>{if(Number(b.dataset.boothGo)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});if(step===1&&!loaded)loadCatalog();if(focus){const h=$('[data-booth-screen="'+step+'"] h1');h.focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'});}armIdle();}
function reset(){clearTimeout(idleTimer);clearTimeout(resetTimer);if(dialog.open)dialog.close();if(idle.open)idle.close();$('[data-booth-detail]').replaceChildren();dialogTrigger=null;loadGeneration++;if(loadController)loadController.abort();loadController=null;if(!loaded)grid.replaceChildren();const name=$('[data-ss-pers-name]'),number=$('[data-ss-pers-number]');name.value='YOUR NAME';number.value='7';$$('[data-ss-pers-name2]').forEach(n=>{n.value='';n.dispatchEvent(new Event('input',{bubbles:true}));});name.dispatchEvent(new Event('input',{bubbles:true}));number.dispatchEvent(new Event('input',{bubbles:true}));['[data-ss-pers-demo-font="varsity_prime"]','[data-ss-pers-demo-fill][data-hex="#ffffff"]','[data-ss-pers-demo-outline][data-hex="#0d9488"]'].forEach(s=>$(s).click());show(0);announce(copy.reset);}
function closeProduct(){if(dialog.open)dialog.close();}
function openProduct(index,trigger){const p=products[index];if(!p||!Array.isArray(p.colors)||!p.colors.length)return;dialogTrigger=trigger;let selected=0;
const price=p.priceBack?esc(p.price)+' front · '+esc(p.priceBack)+' front + back':esc(p.price);
$('[data-booth-detail]').innerHTML='<div class="booth-detail"><img data-booth-product-image src="'+esc(safeImage(p.colors[0].front))+'" alt="'+esc(p.title)+'"><div><p>'+esc(copy.demo)+'</p><h2>'+esc(p.title)+'</h2><p>'+esc(p.brandTitle||'')+'</p><p class="booth-detail-price">'+price+'</p><fieldset><legend>'+esc(copy.colors)+'</legend><div class="booth-options">'+p.colors.map((c,i)=>'<button type="button" data-booth-color="'+i+'" aria-pressed="'+(i===0)+'">'+esc(c.name)+'</button>').join('')+'</div></fieldset><fieldset><legend>'+esc(copy.sizes)+'</legend><div class="booth-options">'+(p.sizes||[]).map(s=>'<button type="button" data-booth-size aria-pressed="false">'+esc(s)+'</button>').join('')+'</div></fieldset><p>'+esc(copy.product_note)+'</p></div></div>';
$$('[data-booth-color]').forEach(b=>b.addEventListener('click',()=>{selected=Number(b.dataset.boothColor);const c=p.colors[selected];$('[data-booth-product-image]').src=safeImage(c.front);$('[data-booth-product-image]').alt=p.title+' · '+c.name;$$('[data-booth-color]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));announce(c.name);}));
$$('[data-booth-size]').forEach(b=>b.addEventListener('click',()=>{$$('[data-booth-size]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));announce(b.textContent);}));dialog.showModal();}
async function loadCatalog(){const generation=++loadGeneration;if(loadController)loadController.abort();loadController=new AbortController();grid.setAttribute('aria-busy','true');grid.textContent=copy.loading;
try{const response=await fetch(root.dataset.catalogUrl,{signal:loadController.signal});if(!response.ok)throw new Error('catalog');const data=await response.json();if(generation!==loadGeneration)return;if(!Array.isArray(data))throw new Error('catalog');products=data.filter(p=>p&&p.title&&p.colors&&p.colors[0]&&safeImage(p.colors[0].front)).slice(0,6);if(!products.length)throw new Error('catalog');grid.innerHTML=products.map((p,i)=>'<button type="button" class="booth-card" data-booth-product-index="'+i+'"><img src="'+esc(safeImage(p.colors[0].front))+'" alt="'+esc('Raptors '+p.title)+'" width="600" height="540" loading="lazy"><strong>'+esc(p.title)+'</strong><small>'+esc(p.price)+'</small></button>').join('');$$('[data-booth-product-index]').forEach(b=>b.addEventListener('click',()=>openProduct(Number(b.dataset.boothProductIndex),b)));loaded=true;}
catch(e){if(generation!==loadGeneration||e.name==='AbortError')return;grid.innerHTML='<div><p>'+esc(copy.load_error)+'</p><button type="button" class="booth-quiet" data-booth-retry>'+esc(copy.retry)+'</button></div>';const retry=$('[data-booth-retry]');if(retry)retry.addEventListener('click',loadCatalog);}
finally{if(generation===loadGeneration){grid.setAttribute('aria-busy','false');loadController=null;}}}
$$('[data-booth-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.boothGo)));$$('[data-booth-reset]').forEach(b=>b.addEventListener('click',reset));$('[data-booth-close]').addEventListener('click',closeProduct);dialog.addEventListener('close',()=>{if(dialogTrigger&&dialogTrigger.isConnected&&!dialogTrigger.closest('[hidden]'))dialogTrigger.focus();});$('[data-booth-keep]').addEventListener('click',keep);idle.addEventListener('cancel',e=>{e.preventDefault();keep();});['pointerdown','keydown','input','scroll'].forEach(event=>document.addEventListener(event,armIdle,{passive:true}));document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(idleTimer);clearTimeout(resetTimer);}else reset();});window.addEventListener('pageshow',e=>{if(e.persisted)reset();});
const qr=$('[data-booth-qr]');import(root.dataset.qrModule).then(({QRCode})=>{const target=new URL(root.dataset.startUrl,location.href);if(target.origin!==location.origin&&target.hostname!=='stellasageco.com')throw new Error('destination');new QRCode(qr,{text:target.href,width:224,height:224,useSVG:true,colorDark:'#142238',colorLight:'#ffffff'});}).catch(()=>{qr.textContent=copy.qr_error;});
// The shared renderer owns its font/image loading. If it never paints, keep a truthful static fallback.
const canvas=$('[data-ss-pers-canvas]'),fallbackImage=$('[data-booth-image-fallback]');let previewCheck=0;
function showPreviewError(){
  if(canvas)canvas.hidden=true;
  fallbackImage.hidden=!(fallbackImage.complete&&fallbackImage.naturalWidth>0);
  $('[data-booth-renderer-error]').hidden=false;
  $$('.booth-controls input,.booth-controls fieldset button').forEach(node=>node.disabled=true);
}
fallbackImage.addEventListener('error',showPreviewError);
function verifyPreview(){
  if(!canvas)return;
  let painted=false;
  try{const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;for(let i=3;i<pixels.length;i+=256){if(pixels[i]>0){painted=true;break;}}}catch(_){painted=!!$('[data-ss-pers-ready]');}
  if(painted&&fallbackImage.complete&&fallbackImage.naturalWidth>0)return;
  previewCheck++;
  if(previewCheck<8){setTimeout(verifyPreview,1000);return;}
  showPreviewError();
}
setTimeout(verifyPreview,1000);
show(0,false);
})();
