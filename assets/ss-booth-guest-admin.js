/* Authenticated-to-VFW-booth-only Admin Powers presentation.
   The real Pro Builder session is minted by the server, scoped to VFW/model.
   Never inject the store's global editor secret. */
(function(){
'use strict';
var cfg=window.SSAP||{};
if(!cfg.isBoothDemo||cfg.shopHandle!=='vfw-christmas-vendor-market-3978')return;
var sessionKey='ss-vfw-booth-pin-2026',pin='';
try{pin=sessionStorage.getItem(sessionKey)||'';}catch(_){}
if(!/^[0-9]{4}$/.test(pin)){
  window.location.replace('/pages/request-storefront-form?view=booth&kiosk=1');
  return;
}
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
  if(hint)hint.innerHTML='<strong>VFW Christmas Market · Booth Admin</strong> &nbsp;You can use the real Pro Builder and storefront appearance editor. Checkout, sleep, delete, member changes and fundraising are locked for this event.';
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
    message('VFW product studio ready. Choose a garment under Add Products.',false);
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
hideProtected();renderProducts();bootstrap();
// Keep the event session fresh if the booth display has been left open.
document.addEventListener('visibilitychange',function(){if(!document.hidden&&state.token)bootstrap();});
})();
