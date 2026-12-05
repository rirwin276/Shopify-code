/* The same three-minute inactivity clock on real storefront/product/admin
   pages entered from the VFW booth. The real Pro Builder iframe is exempt while
   someone is actively designing so it cannot discard a work-in-progress. */
(function(){
'use strict';
if(window.__SS_VFW_BOOTH_EVENT_ENABLED__!==true)return;
var params=new URLSearchParams(location.search);
if(params.get('booth_view')!=='1'&&params.get('booth_admin')!=='1')return;
var HOME='/pages/request-storefront-form?view=booth&kiosk=1&reset=1';
var STARTED='ss-vfw-booth-demo-started-2026';
var ACTIVITY='ss-vfw-booth-activity-2026';
var GUIDED='ss-vfw-admin-guide-done-2026';
var IDLE_MS=180000;
var timer=null,last=Date.now(),resetting=false;
try{
  var stored=Number(sessionStorage.getItem(ACTIVITY)||0);
  if(stored>0)last=stored;
}catch(_){}
function editorActive(){
  var frame=document.activeElement;
  if(frame&&frame.tagName==='IFRAME')return true;
  var editor=document.querySelector('#apEditorOverlay');
  if(editor&&editor.getAttribute('aria-hidden')==='false')return true;
  return false;
}
function toCover(){
  if(resetting)return;
  resetting=true;clearTimeout(timer);
  try{
    sessionStorage.removeItem(STARTED);
    sessionStorage.removeItem(ACTIVITY);
    sessionStorage.removeItem(GUIDED);
  }catch(_){}
  location.assign(HOME);
}
function check(){
  clearTimeout(timer);
  var elapsed=Date.now()-last;
  if(elapsed>=IDLE_MS&&!editorActive()){toCover();return;}
  timer=setTimeout(check,editorActive()?12000:Math.max(1000,IDLE_MS-elapsed));
}
function touch(){
  last=Date.now();
  try{sessionStorage.setItem(ACTIVITY,String(last));}catch(_){}
  check();
}
function init(){
  var b=document.createElement('button');
  b.type='button';b.className='ss-vfw-back-to-cover';
  b.textContent='↩ Back to demo cover';
  b.setAttribute('aria-label','Return the booth to its Stella and Sage welcome screen');
  b.style.cssText='position:fixed;left:16px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:9000;min-height:44px;padding:10px 15px;border:1px solid #bda773;border-radius:12px;background:#142238;color:white;font:800 12px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;box-shadow:0 6px 22px #1117;cursor:pointer';
  b.addEventListener('click',toCover);document.body.appendChild(b);
  ['pointerdown','touchstart','keydown','wheel','scroll'].forEach(function(name){
    document.addEventListener(name,touch,{passive:true});
  });
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden)check();
  });
  window.addEventListener('pageshow',check);
  check();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
else init();
})();

/* Keep normal links on storefront / product / Admin Powers within the
   kiosk. No visitor should create or sign into a personal store on this iPad. */
(function(){
  'use strict';
  if(window.__SS_VFW_BOOTH_EVENT_ENABLED__!==true)return;
  var params=new URLSearchParams(location.search);
  if(params.get('booth_view')!=='1'&&params.get('booth_admin')!=='1')return;
  var dashboard='/pages/request-storefront-form?view=booth&kiosk=1';
  function init(){
    if(document.querySelector('.ss-vfw-dashboard-shortcut'))return;
    var button=document.createElement('a');
    button.className='ss-vfw-dashboard-shortcut';
    button.href=dashboard;
    button.textContent='← Demo dashboard';
    button.setAttribute('aria-label','Return to the booth demo dashboard');
    button.style.cssText='position:fixed;bottom:calc(14px + env(safe-area-inset-bottom));left:176px;z-index:9000;min-height:44px;padding:12px 14px;border:1px solid #bda773;border-radius:12px;background:#faf9f5;color:#142238;text-decoration:none;font:800 12px -apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;box-shadow:0 6px 22px #1113';
    document.body.appendChild(button);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');
    if(!a)return;
    var url;
    try{url=new URL(a.href,location.origin);}catch(_){return;}
    if(url.origin!==location.origin)return;
    var path=url.pathname;
    if(path==='/pages/request-storefront-form'&&url.searchParams.get('view')!=='booth'){
      e.preventDefault();e.stopImmediatePropagation();
      location.assign(dashboard+'&handoff=1');
      return;
    }
    if(path==='/pages/portal'||path==='/'||path==='/pages/private-storefronts'||path.indexOf('/customer_authentication/')===0){
      e.preventDefault();e.stopImmediatePropagation();
      location.assign(dashboard);
    }
  },true);
})();
