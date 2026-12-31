(function(){
'use strict';
const day=86400000, start=Date.parse('2026-12-31T14:48:00Z');
const scope=document.querySelector('[data-build-scope]')?.dataset.buildScope;
const key='ss-reviewed-builds-v3-'+scope;
const words={prospect_store_opened:'Viewed store',admin_demo_opened:'Opened Admin',store_customizer_opened:'Opened appearance',store_appearance_changed:'Changed appearance',add_product_opened:'Opened Add Products',product_selected:'Selected product',artwork_step_reached:'Reached artwork',product_preview_completed:'Previewed product',demo_product_publish_clicked:'Requested build',authentication_started:'Started sign-in',store_successfully_claimed:'Claimed store',demo_product_successfully_created:'Created product',demo_product_build_failed:'Product build failed'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clock=t=>new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const stamp=s=>s.handle+'@'+s.created_at;
let reviewed=new Set();
function read(){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]'); if(Array.isArray(data)) reviewed=new Set(data)}catch(_){}
}
read();
function mark(rows){
 if(!scope)return;
 read();rows.forEach(s=>reviewed.add(stamp(s)));
 try{localStorage.setItem(key,JSON.stringify([...reviewed].slice(-400)))}catch(_){}
}
function recent(data,days=1){
 const now=Date.parse(data.server_time);
 return (data.stores||[]).filter(s=>{
  const t=Date.parse(s.build_at),c=Date.parse(s.created_at);
  return s.is_ready===true && s.status==='active' && s.handle && c<=t && c>now-days*day && t<=now &&
    (!s.expires_at||Date.parse(s.expires_at)>now);
 }).sort((a,b)=>Date.parse(b.build_at)-Date.parse(a.build_at));
}
function unread(data){
 return recent(data).filter(s=>Date.parse(s.created_at)>=start && !reviewed.has(stamp(s)));
}
function logo(s){
 const url=String(s.logo||'');
 return '<span class="sf-mark"><span>'+esc((s.name||s.handle||'?').slice(0,1).toUpperCase())+'</span>'+
 (url.startsWith('https://cdn.shopify.com/')?'<img style="opacity:0" loading="lazy" width="48" height="48" alt="" src="'+esc(url)+'">':'')+'</span>';
}
document.addEventListener('load',e=>{
 const im=e.target;
 if(im.matches?.('.sf-mark img')){ im.style.opacity='1';im.previousElementSibling.hidden=true }
},true);
function activity(s){
 const events=(s.actions||[]).filter(e=>words[e.event]);
 let line=events.slice(0,3).reverse().map(e=>words[e.event]).join(' → ');
 if(s.demo_products)line=(s.demo_products===1?'1 product created':s.demo_products+' products created')+(line?' · '+line:'');
 const visit=s.visit_at||s.activity?.last_non_super_admin_session?.at;
 if(!line&&visit)line='Store visited '+clock(visit);
 if(s.order_count>0)line+=(line?' · ':'')+s.order_count+' paid '+(s.order_count===1?'order':'orders');
 return line||(s.events_available?'No follow-up recorded':'Activity unavailable');
}
function row(s,inside=false){
 const label=s.ownership||'Unknown', h=encodeURIComponent(s.handle);
 const tag='<span class="sf-kind'+(label.startsWith('Claimed')?' sf-owned':'')+'">'+esc(label)+'</span>';
 const body=logo(s)+'<span class="sf-copy"><span class="sf-top"><strong>'+esc(s.name||s.handle)+'</strong>'+tag+'</span><span class="sf-meta">'+esc(s.ready_time?'Ready ':'Created ')+esc(clock(s.build_at))+'</span><span class="sf-action">'+esc(activity(s))+'</span></span><span aria-hidden="true" class="sf-chevron">›</span>';
 return inside?'<button class="sf-store" type="button" data-cc-store="'+esc(s.handle)+'">'+body+'</button>':'<a class="sf-store" href="/pages/super-admin?store='+h+'">'+body+'</a>';
}
window.SSBuildFeed={row,logo,activity,clock,recent,unread,mark,words};
const box=document.getElementById('ssBuildFeed');
if(!box||!scope)return;
let current,expanded=false,busy=false,last=0;
function render(){
 if(!current)return;
 const fresh=unread(current),all=recent(current);
 const visible=expanded?all:fresh.slice(0,3);
 box.innerHTML='<div class="sf-heading"><strong>'+(fresh.length?fresh.length+' new '+(fresh.length===1?'store':'stores'):'Store builds')+'</strong><button type="button" data-sf="toggle" aria-expanded="'+expanded+'">'+(expanded?'Collapse':'Last 24h · '+all.length)+'</button></div>'+
 visible.map(s=>row(s)).join('')+
 (!visible.length&&expanded?'<p>No completed builds in the last 24 hours.</p>':'')+
 (current.partial?'<p>Some demo activity is unavailable.</p>':'')+
 (fresh.length||expanded?'<div class="sf-bottom">'+(fresh.length?'<button type="button" data-sf="read">Mark '+(fresh.length>visible.length?'shown':'all')+' reviewed</button>':'')+'<a href="/pages/super-admin">Activity overview →</a></div>':'');
}
async function refresh(force=false){
 if(busy||document.hidden||(!force&&Date.now()-last<45000))return;
 busy=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const res=await fetch('/apps/ss/relay/admin/command-center/index?brief=1'+(force?'&refresh=1':''),{credentials:'same-origin',cache:'no-store',signal:controller.signal});
  const data=await res.json();
  if(!res.ok||!data.ok||!data.server_time||!Array.isArray(data.stores))throw Error();
  current=data;last=Date.now();read();render();
 }catch(_){current=null;box.innerHTML='<div class="sf-heading">Build activity unavailable <button data-sf="retry" type="button">Retry</button></div>'}
 finally{busy=false;clearTimeout(timer)}
}
box.addEventListener('click',e=>{
 const action=e.target.closest('[data-sf]')?.dataset.sf;
 if(action==='retry')return refresh(true);
 if(action==='toggle')expanded=!expanded;
 if(action==='read'){mark(expanded?unread(current):unread(current).slice(0,3));expanded=false}
 if(action)render();
});
window.addEventListener('storage',()=>{read();render()});
window.addEventListener('pageshow',()=>{read();render();refresh()});
document.addEventListener('visibilitychange',()=>refresh());
setInterval(()=>{if(box.isConnected)refresh()},90000);
refresh();
})();
