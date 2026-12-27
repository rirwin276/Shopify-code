/* Mobile personalization: one real canvas, a dedicated inline preview
 * column, and a full-size view on demand. No floating copies or heuristics
 * that hide the preview when Safari moves its visual viewport.
 */
(function(){
 'use strict';
 if(window.SSMobilePersonalizationPreview)return;
 var ROOT='[data-ss-pers],[data-ss-area-pers]';
 var FIELDS='[data-ss-pers-name],[data-ss-pers-name2],[data-ss-pers-number],[data-ss-area-name],[data-ss-area-name2]';
 var small=window.matchMedia('(max-width:749px)'),queued=0;
 var activeRoot=null;
 function rootOf(el){return el&&el.closest?el.closest(ROOT):null}
 function setExpanded(root,expanded){
  var button=root.querySelector('[data-ss-pers-preview-size]');
  if(!button)return;
  root.toggleAttribute('data-ss-preview-expanded',!!expanded);
  button.setAttribute('aria-expanded',String(!!expanded));
  button.textContent=expanded?'Smaller preview':'View larger';
 }
 function init(root){
  if(root.hasAttribute('data-ss-preview-inline')||root.getAttribute('data-ss-pers-demo')==='true'||!root.closest('form'))return;
  if(!root.querySelector('[data-ss-pers-preview-dock]')||!root.querySelector('[data-ss-pers-preview-size]'))return;
  root.setAttribute('data-ss-preview-inline','true');
  root.querySelector('[data-ss-pers-preview-size]').hidden=false;
  var caption=root.querySelector('.ss-pers-preview-caption');if(caption)caption.hidden=false;
  setExpanded(root,false);
 }
 function scan(node){
  if(node.nodeType!==1)return;
  if(node.matches(ROOT))init(node);
  node.querySelectorAll(ROOT).forEach(init);
 }
 function stickyTop(vTop,vHeight,dockHeight,header){
  var start=vTop+8;
  // A visible sticky header may cover the top of the layout viewport.
  if(header&&header.top<=start&&header.bottom>vTop&&header.bottom<vTop+vHeight*.45)start=Math.max(start,header.bottom+8);
  return Math.max(8,Math.min(start,vTop+Math.max(8,vHeight-dockHeight-8)));
 }
 function update(){
  queued=0;
  var field=document.activeElement;
  var root=small.matches&&!document.hidden&&field?.matches?.(FIELDS)?rootOf(field):null;
  if(activeRoot&&activeRoot!==root){activeRoot.style.removeProperty('--ss-pers-visible-top');activeRoot=null}
  if(!root||!root.hasAttribute('data-ss-preview-inline'))return;
  var dock=root.querySelector('[data-ss-pers-preview-dock]');
  if(!dock)return;
  var v=window.visualViewport,top=v?v.offsetTop:0,height=v?v.height:window.innerHeight;
  var header=document.getElementById('header-component'),rect=header&&header.getBoundingClientRect();
  // Only the sticky offset changes; the preview stays in its own column and
  // is NEVER hidden due to viewport/keyboard measurement.
  var y=stickyTop(top,height,dock.getBoundingClientRect().height,rect);
  var offset=Math.round(y)+'px';
  if(root.style.getPropertyValue('--ss-pers-visible-top')!==offset)root.style.setProperty('--ss-pers-visible-top',offset);
  activeRoot=root;
 }
 function schedule(){if(!queued)queued=window.requestAnimationFrame(update)}
 function focusIn(e){
  if(!small.matches||!e.target.matches||!e.target.matches(FIELDS))return;
  var root=rootOf(e.target);if(!root||!root.hasAttribute('data-ss-preview-inline'))return;
  // An enlarged preview returns to the compact view when editing resumes.
  // The actual input stays in the same form and retains its value/focus.
  setExpanded(root,false);
  schedule();
 }
 function click(e){
  var button=e.target.closest&&e.target.closest('[data-ss-pers-preview-size]');
  if(!button||!small.matches)return;
  var root=rootOf(button);if(!root||!root.hasAttribute('data-ss-preview-inline'))return;
  e.preventDefault();
  var expand=!root.hasAttribute('data-ss-preview-expanded');
  if(expand&&document.activeElement&&document.activeElement.matches&&document.activeElement.matches(FIELDS))document.activeElement.blur();
  setExpanded(root,expand);schedule();
 }
 function boot(){
  document.querySelectorAll(ROOT).forEach(init);
  document.addEventListener('focusin',focusIn);
  document.addEventListener('focusout',schedule);
  document.addEventListener('click',click);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('resize',schedule,{passive:true});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('pageshow',schedule);
  if(window.visualViewport){
   window.visualViewport.addEventListener('resize',schedule,{passive:true});
   window.visualViewport.addEventListener('scroll',schedule,{passive:true});
  }
  if(typeof MutationObserver==='function')new MutationObserver(function(records){
   records.forEach(function(r){r.addedNodes.forEach(scan)});
  }).observe(document.documentElement,{childList:true,subtree:true});
  schedule();
 }
 // Compatibility with a briefly cached previous renderer. There is no
 // second canvas to refresh; the existing renderer draws the actual view.
 window.SSMobilePersonalizationPreview={refresh:function(){}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
