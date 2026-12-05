/* Unattended iPad showroom.
   The entry code is separate from the visitor experience; users tap Start Demo.
   Inactivity returns to the cover, never opens checkout/admin or signs anyone in. */
(function(){
'use strict';
var HOME='/pages/request-storefront-form?view=booth&kiosk=1';
var KEY='ss-vfw-booth-demo-started-2026';
var IDLE_MS=180000;
var start=document.querySelector('[data-sbr-start]');
var cover=document.getElementById('sbr-attract');
var next=document.querySelector('[data-sbr-tour-next]');
var skip=document.querySelector('[data-sbr-tour-skip]');
var dismiss=document.querySelector('[data-sbr-tour-close]');
var tour=document.getElementById('sbr-tour');
var tourText=document.querySelector('[data-sbr-tour-text]');
var tourCount=document.querySelector('[data-sbr-tour-count]');
var replay=document.querySelector('[data-sbr-tour-replay]');
var idleTimer=null,hiddenAt=0,step=0;
var steps=[
 {target:'.sbr-new-store',text:'Make a free team store in minutes: upload one logo, and Stella & Sage handles the setup. No inventory, no minimum order, no chasing people for sizes.'},
 {target:'.sbr-stores',text:'Tap Shop Store to explore actual shirts and hoodies. Each family picks their size, pays separately, and gets their order shipped to them.'},
 {target:'.sbr-vfw .sbr-admin',text:'Want more control? Try VFW Admin Powers to add products, edit your look, or personalize gear. Tap Skip tips to explore freely.'}
];
function isUnlocked(){return document.documentElement.classList.contains('sbr-unlocked');}
function hasStarted(){try{return sessionStorage.getItem(KEY)==='1';}catch(_){return false;}}
function storeStarted(on){
  try{
    if(on){
      sessionStorage.setItem(KEY,'1');
      sessionStorage.setItem('ss-vfw-booth-activity-2026',String(Date.now()));
    }else{
      sessionStorage.removeItem(KEY);
      sessionStorage.removeItem('ss-vfw-booth-activity-2026');
    }
  }catch(_){}
}
function clearHighlight(){document.querySelectorAll('.sbr-tour-highlight').forEach(function(el){el.classList.remove('sbr-tour-highlight');});}
function closeTour(){if(tour)tour.hidden=true;clearHighlight();}
function renderTour(){
  if(!tour||!tourText||!next||!isUnlocked())return;
  clearHighlight();
  if(step>=steps.length){closeTour();return;}
  var item=steps[step];
  tourText.textContent=item.text;
  if(tourCount)tourCount.textContent='TIP '+(step+1)+' OF '+steps.length;
  next.textContent=step===steps.length-1?'Start exploring':'Next tip →';
  tour.hidden=false;
  var target=document.querySelector(item.target);
  if(target)target.classList.add('sbr-tour-highlight');
}
function begin(){
  if(!isUnlocked())return;
  storeStarted(true);
  document.documentElement.classList.add('sbr-started');
  step=0;
  renderTour();
  setTimeout(function(){if(tour&&!tour.hidden)tour.focus();},0);
  resetIdle();
}
function showCover(){
  document.dispatchEvent(new Event("sbr:cover"));
  if(!isUnlocked())return;
  storeStarted(false);
  closeTour();
  document.documentElement.classList.remove('sbr-started');
  window.scrollTo({top:0,behavior:'auto'});
  if(start)start.focus();
  resetIdle();
}
function resetIdle(){
  clearTimeout(idleTimer);
  if(!isUnlocked()||!hasStarted())return;
  try{sessionStorage.setItem('ss-vfw-booth-activity-2026',String(Date.now()));}catch(_){}
  idleTimer=setTimeout(showCover,IDLE_MS);
}
function isInteraction(e){
  if(e.type==='scroll')return true;
  if(e.type==='keydown'&&['Shift','Control','Meta','Alt'].indexOf(e.key)>=0)return false;
  return true;
}
var params=new URLSearchParams(window.location.search);
if(params.get('reset')==='1'){
  storeStarted(false);
  document.documentElement.classList.remove('sbr-started');
  try{
    params.delete('reset');
    history.replaceState({},'',window.location.pathname+(params.toString()?'?'+params.toString():''));
  }catch(_){}
}
if(start)start.addEventListener('click',begin);
document.querySelectorAll('[data-sbr-cover]').forEach(function(btn){
  btn.addEventListener('click',function(e){e.preventDefault();showCover();});
});
if(next)next.addEventListener('click',function(){
  step++;
  renderTour();
});
if(skip)skip.addEventListener('click',closeTour);
if(dismiss)dismiss.addEventListener('click',closeTour);
if(replay)replay.addEventListener('click',function(){step=0;renderTour();resetIdle();});
['pointerdown','keydown','touchstart','scroll'].forEach(function(type){
  document.addEventListener(type,function(e){if(isInteraction(e))resetIdle();},{passive:true});
});
document.addEventListener('visibilitychange',function(){
  if(document.hidden){hiddenAt=Date.now();clearTimeout(idleTimer);}
  else if(hiddenAt&&hasStarted()&&Date.now()-hiddenAt>=IDLE_MS)showCover();
  else resetIdle();
});
window.addEventListener('pageshow',function(){
  if(isUnlocked()&&hasStarted())document.documentElement.classList.add('sbr-started');
  else document.documentElement.classList.remove('sbr-started');
  resetIdle();
});
document.addEventListener('sbr:unlocked',function(){
  if(!hasStarted())showCover();
  resetIdle();
});
if(isUnlocked()&&hasStarted())document.documentElement.classList.add('sbr-started');
if(cover)cover.hidden=false;
resetIdle();
})();


