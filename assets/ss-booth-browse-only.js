/* Temporary event browse-only display.
   This is a UI-level guard, NOT server-side Shopify checkout validation.
   Activated only by explicit ?booth_view=1 on product or collection pages.
   It carries the flag across real collection and product links.
   VFW product purchase disabling is also rendered in buy-buttons.liquid. */
(function(){
'use strict';
var key='ss-vfw-booth-browse-2026',u=new URL(window.location.href);
if(window.__SS_VFW_BOOTH_EVENT_ENABLED__!==true){
  try{sessionStorage.removeItem(key);}catch(_){}
  return;
}
var isMarked=u.searchParams.get('booth_view')==='1' && /^\/(products|collections)\//.test(u.pathname);
try{if(isMarked)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key);}catch(_){}
if(!isMarked)return;
document.documentElement.classList.add('ss-booth-browse-only');
var style=document.createElement('style');
style.textContent='.ss-booth-browse-only quick-add-component,.ss-booth-browse-only .quick-add,.ss-booth-browse-only .shopify-payment-button,.ss-booth-browse-only [data-shopify="payment-button"]{display:none!important}'+
 '.ss-booth-browse-only product-form-component [type="submit"][name="add"]{pointer-events:none!important;opacity:.35!important;cursor:not-allowed!important}'+
 '.ss-booth-browse-only button[name="checkout"],.ss-booth-browse-only a[href*="/checkout"]{pointer-events:none!important;opacity:.3!important;cursor:not-allowed!important}'+
 '.ss-booth-browse-header{background:#142238;color:white;padding:9px 18px;text-align:center;font:750 12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}';
document.head.appendChild(style);
function isProductOrCollection(url){
  return url.origin===location.origin&&(/^\/products\/[^/]+\/?$/.test(url.pathname)||/^\/collections\/[^/]+\/?$/.test(url.pathname));
}
function keepBrowsing(root){
  var anchors=root&&root.querySelectorAll?root.querySelectorAll('a[href]'):[];
  for(var i=0;i<anchors.length;i++){
    var a=anchors[i];try{
      var next=new URL(a.href,location.origin);
      if(isProductOrCollection(next)&&next.searchParams.get('booth_view')!=='1'){
        next.searchParams.set('booth_view','1');a.href=next.href;
      }
    }catch(_){}
  }
}
function init(){
  keepBrowsing(document);
  if(/^\/(products|collections)\//.test(location.pathname)){
    var banner=document.createElement('div');
    banner.className='ss-booth-browse-header';
    banner.setAttribute('role','note');
    var back=document.createElement('a');back.href='/pages/request-storefront-form?view=booth&kiosk=1';
    back.textContent='← Booth dashboard';back.style.color='#fff';back.style.fontWeight='850';
    back.style.textDecoration='underline';back.style.marginRight='18px';
    banner.appendChild(back);
    banner.appendChild(document.createTextNode('EVENT DEMO · BROWSE ONLY · CHECKOUT PAUSED'));
    var target=document.querySelector('main')||document.body;
    target.insertBefore(banner,target.firstChild);
  }
  // A single delegated handler avoids walking Shopify's dynamic product gallery.
  // Preserve booth_view for links inserted later by variant/related-product UI.
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');
    if(!a)return;
    try{
      var url=new URL(a.href,location.origin);
      if(isProductOrCollection(url)&&url.searchParams.get('booth_view')!=='1'){
        url.searchParams.set('booth_view','1');a.href=url.href;
      }
    }catch(_){}
  },true);
}
document.addEventListener('submit',function(e){
  var f=e.target;
  if(f&&f.closest&&(f.closest('product-form-component')||f.querySelector('[name="checkout"]'))){
    e.preventDefault();e.stopImmediatePropagation();
  }
},true);
document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest&&e.target.closest('quick-add-component,.shopify-payment-button,product-form-component [type="submit"][name="add"],button[name="checkout"],a[href*="/checkout"]');
  if(el){e.preventDefault();e.stopImmediatePropagation();}
},true);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();



