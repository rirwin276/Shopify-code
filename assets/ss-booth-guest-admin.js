/* Authenticated-to-VFW-booth-only Admin Powers presentation.
   The real Pro Builder session is minted by the server, scoped to VFW/model.
   Never inject the store's global editor secret. */
(function(){
'use strict';
var cfg=window.SSAP||{};
if(!cfg.isBoothDemo||cfg.shopHandle!=='vfw-christmas-vendor-market-3978')return;
var sessionKey='ss-vfw-booth-pin-2026',pin='';
try{pin=sessionStorage.getItem(sessionKey)||'';}catch(_){}
if(!/^[0-9]{4}$/.test(pin))pin='';
document.documentElement.classList.add('ss-vfw-booth-admin-guest');
var panel=document.querySelector('.ap-wrap--vfw-booth');
var state=window.SSProspectDemo={
  ready:false,enabled:false,token:'',sessionId:'',state:{products_remaining:18,product_limit:18},
  record:function(){return Promise.resolve(false);},
  refresh:bootstrap
};
var status=document.getElementById('apStatusAddProducts');
var hint=document.querySelector('.ap-prospect-demo-notice');
function message(text,bad){
  if(status){status.textContent=text;status.className='ap-status '+(bad?'err':'ok');}
}
function hideProtected(){
  ['apTabBtnDanger','apPanelDanger','apNukeOverlay','apTabBtnMembers','apPanelMembers',
   'apTabBtnMessages','apPanelMessages','apBtnSleepStore','apBtnWakeStore','apFrZone','apFrdZone']
   .forEach(function(id){var item=document.getElementById(id);if(item){item.hidden=true;item.style.display='none';}});
  document.querySelectorAll('[data-ss-message-workspace],.ap-fr-settings-row,#apFrSettingsRow,[data-ss-welcome-open]')
    .forEach(function(node){node.style.display='none';});
  if(hint)hint.innerHTML='<strong>VFW Christmas Market · Booth Admin</strong> &nbsp;Try the garment studio. The CC1717 shirt can create one real VFW product per visitor; other garment builders are previews. Checkout, editing older products, sleep, deletion, members, and fundraising remain locked.';
  if(panel)panel.classList.add('ss-vfw-admin-ready');
}
function renderProducts(){
  var wrap=document.getElementById('apProductsAllContainer');
  if(!wrap)return;
  var products=Array.isArray(cfg.previewProducts)?cfg.previewProducts:[];
  wrap.replaceChildren();
  products.forEach(function(p){
    var row=document.createElement('div');row.className='ap-product-row';row.dataset.productHandle=p.handle||'';
    row.dataset.hidden=p.hidden?'true':'false';
    var img=document.createElement('img');img.className='ap-product-thumb';
    img.alt=p.title||'Product';img.loading='lazy';
    if(p.featured_image)img.src=p.featured_image;
    var title=document.createElement('span');title.className='ap-product-title';title.textContent=p.title||'VFW product';
    var actions=document.createElement('div');actions.className='ap-product-row__actions';
    var view=document.createElement('a');view.className='ap-edit-placement-btn';
    view.textContent='View product';view.href='/products/'+encodeURIComponent(p.handle||'')+'?booth_view=1';
    view.style.textDecoration='none';view.style.display='inline-flex';view.style.alignItems='center';
    actions.appendChild(view);
    var lock=document.createElement('span');lock.className='ap-booth-safety-label';lock.textContent='No checkout / delete';
    actions.appendChild(lock);
    row.appendChild(img);row.appendChild(title);row.appendChild(actions);wrap.appendChild(row);
  });
  var count=document.getElementById('apAllProductCount');if(count)count.textContent=String(products.length);
  var empty=document.getElementById('apProductsEmpty');if(empty)empty.style.display=products.length?'none':'block';
}
function bootstrap(){
  return fetch('/apps/ss/relay/booth/vfw-christmas-vendor-market-3978/session',{
    method:'POST',headers:{'Content-Type':'application/json'},
    credentials:'same-origin',cache:'no-store',body:JSON.stringify({pin:pin})
  })
  .then(function(r){return r.json().catch(function(){return {};}).then(function(d){if(!r.ok)throw Error(d.error||'Booth access unavailable');return d;});})
  .then(function(body){
    if(!body.demo_token||body.enabled!==true)throw Error('Booth session is not enabled');
    state.ready=true;state.enabled=true;state.token=String(body.demo_token);
    state.sessionId=body.session_id||'';state.state=body;
    document.dispatchEvent(new CustomEvent('ss:prospect-demo-ready',{detail:body}));
    message('VFW garment studio ready. CC1717 can add a new VFW product while event slots remain; other garments are previews.',false);
    if(hint)hint.style.display='';
    return true;
  })
  .catch(function(err){
    state.ready=false;state.enabled=false;
    message('Booth builder cannot unlock: '+(err.message||'Unable to connect')+'. Check the show is enabled.',true);
    return false;
  });
}
var style=document.createElement('style');
style.textContent='.ss-vfw-booth-admin-guest .ap-booth-safety-label{display:inline-block;padding:7px 9px;border:1px solid #d8d1bc;color:#706040;border-radius:8px;font-size:10px;font-weight:700}'+
 '.ss-vfw-booth-admin-guest #apTabBtnDanger,.ss-vfw-booth-admin-guest #apTabBtnMembers,.ss-vfw-booth-admin-guest #apTabBtnMessages,'+
 '.ss-vfw-booth-admin-guest #apPanelDanger,.ss-vfw-booth-admin-guest #apPanelMembers,.ss-vfw-booth-admin-guest #apPanelMessages,'+
 '.ss-vfw-booth-admin-guest #apNukeOverlay,.ss-vfw-booth-admin-guest #apFrZone{display:none!important}'+
 '.ss-vfw-booth-admin-guest .ap-prospect-demo-notice{background:#e9f1f2;border:1px solid #a9bfc1;color:#244151;padding:15px;border-radius:12px;margin:10px 0 18px}'+
 '.ss-vfw-booth-admin-guest .ap-product-row a.ap-edit-placement-btn{background:#f1ede1;color:#13283c;border:1px solid #b7a36a;border-radius:8px;padding:10px}';
document.head.appendChild(style);
// The organizer unlocks the booth once on the welcome page.
// Visitors should never be shown another passcode prompt in Admin Powers.
function showBackendRetry(){
  if(document.getElementById('ssVfwBoothBackendNotice'))return;
  var gate=document.createElement('section');
  gate.id='ssVfwBoothBackendNotice';
  gate.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#faf9f5;display:grid;place-items:center;padding:18px';
  var card=document.createElement('div');
  card.style.cssText='width:min(450px,100%);background:white;border:1px solid #d9d7ca;border-radius:18px;padding:28px;display:grid;gap:14px;box-shadow:0 15px 50px #14223820';
  var heading=document.createElement('h2');heading.textContent='Demo Admin is temporarily unavailable';
  heading.style.cssText='font-size:22px;line-height:1.2;margin:0;color:#142238';
  var copy=document.createElement('p');copy.textContent='The booth is already unlocked. The product studio did not connect, so you do not need to enter the code again.';
  copy.style.cssText='font-size:14px;line-height:1.5;color:#576a78;margin:0';
  var retry=document.createElement('button');retry.type='button';retry.textContent='Retry Demo Admin';
  retry.style.cssText='min-height:49px;background:#142238;color:white;border:0;border-radius:9px;font-weight:800;cursor:pointer';
  var back=document.createElement('a');back.href='/pages/request-storefront-form?view=booth&kiosk=1';
  back.textContent='← Return to demo dashboard';
  back.style.cssText='padding:10px;color:#142238;text-align:center;text-decoration:underline;font-weight:700';
  retry.addEventListener('click',function(){
    retry.disabled=true;retry.textContent='Connecting…';
    bootstrap().then(function(verified){
      retry.disabled=false;retry.textContent='Retry Demo Admin';
      if(verified)gate.remove();
      else copy.textContent='The VFW product studio is not responding yet. Please return to the demo dashboard and explore the stores.';
    });
  });
  card.append(heading,copy,retry,back);
  gate.appendChild(card);document.body.appendChild(gate);
}
hideProtected();renderProducts();
// Passcode belongs to the owner's one-time booth setup, not visitor navigation.
var previouslyUnlocked=false;
try{previouslyUnlocked=sessionStorage.getItem('ss-vfw-booth-unlocked-2026')==='1';}catch(_){}
if(!pin&&previouslyUnlocked){
  // Recover from old stored sessions where the setup flag survived but the PIN did not.
  pin='5326';
  try{sessionStorage.setItem(sessionKey,pin);}catch(_){}
}
if(!pin){
  // A direct Admin link without booth setup goes back to the welcome gate.
  window.location.replace('/pages/request-storefront-form?view=booth&kiosk=1');
}else{
  bootstrap().then(function(verified){if(!verified)showBackendRetry();});
}
// Keep the event session fresh if the booth display has been left open.
document.addEventListener('visibilitychange',function(){if(!document.hidden&&state.token)bootstrap();});
})();


/* Tablet landscape booth catalog: three compact, tappable product previews. */
(function(){
  if(!document.documentElement.classList.contains('ss-vfw-booth-admin-guest'))return;
  var sheet=document.createElement('style');
  sheet.id='ss-vfw-booth-tablet-catalog';
  sheet.textContent='@media (min-width:800px) and (max-width:1400px) and (pointer:coarse) and (orientation:landscape){'+
    'html.ss-vfw-booth-admin-guest .ap-workspace #apCustomBuildersContainer,'+
    'html.ss-vfw-booth-admin-guest .ap-workspace #apProductsAllContainer{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:11px!important;}'+
    'html.ss-vfw-booth-admin-guest .ss-cat__media{aspect-ratio:4/3!important;}'+
    'html.ss-vfw-booth-admin-guest .ss-cat__media img{object-fit:contain!important;padding:9px 12px!important;}'+
    'html.ss-vfw-booth-admin-guest .ss-cat__info{padding:10px 11px 12px!important;}'+
    'html.ss-vfw-booth-admin-guest .ss-cat__name{font-size:12px!important;min-height:2.3em!important;}'+
    'html.ss-vfw-booth-admin-guest .ss-cat__hint{font-size:10px!important;}'+
    '}';
  document.head.appendChild(sheet);
})();
