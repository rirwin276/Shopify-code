/* Mobile keyboard companion for the real personalization canvas.
 * Presentation only: no form fields, font calculations, order writes or
 * additional image requests. Never scroll the page on a keystroke.
 */
(function(){
 'use strict';
 if(window.SSMobilePersonalizationPreview)return;
 var fields='[data-ss-pers-name],[data-ss-pers-name2],[data-ss-pers-number],[data-ss-area-name],[data-ss-area-name2]';
 var viewport=window.visualViewport, small=window.matchMedia('(max-width:749px)');
 var baseline={width:0,height:0},panel,mirror,source=null,queued=0;
 function viewportBox(){
  var v=window.visualViewport;
  return {left:v?v.offsetLeft:0,top:v?v.offsetTop:0,width:v?v.width:window.innerWidth,height:v?v.height:window.innerHeight,scale:v?v.scale:1};
 }
 function keyboardOpen(v,base,layoutHeight){
  if(v.scale>1.08)return false;
  var comparable=Math.abs(base.width-v.width)<45?base.height:0;
  return Math.max(comparable,layoutHeight)-v.height>=100;
 }
 function visibleHeight(rect,v){return Math.max(0,Math.min(rect.bottom,v.top+v.height)-Math.max(rect.top,v.top))}
 function placement(v,field,original){
  if(!v||v.width<250||v.height<170||field.bottom<=v.top||field.top>=v.top+v.height)return null;
  // Do not duplicate the full preview when it is already readable.
  if(original.width>=105&&original.height>0&&visibleHeight(original,v)>=original.height*.72)return null;
  var margin=8,label=30;
  var above=field.top-v.top-margin*2,below=v.top+v.height-field.bottom-margin*2;
  var useAbove=above>=below,room=Math.max(above,below);
  var side=Math.floor(Math.min(150,v.width*.39,v.height*.46,room-label));
  // Extremely short landscape viewports may have no safe place. Never
  // obscure the active input just to show a tiny, unreadable duplicate.
  if(side<76)return null;
  var height=side+label,width=side+12;
  return {side:side,left:v.left+v.width-width-margin,top:useAbove?v.top+margin:v.top+v.height-height-margin};
 }
 function focusedCanvas(){
  var el=document.activeElement;
  if(!small.matches||!el||!el.matches||!el.matches(fields)||el.disabled||el.readOnly)return null;
  var root=el.closest('[data-ss-pers],[data-ss-area-pers]');
  if(!root||root.getAttribute('data-ss-pers-demo')==='true'||el.closest('dialog'))return null;
  var canvas=root.querySelector('[data-ss-pers-canvas],canvas');
  if(!canvas||!canvas.width||!canvas.height||!canvas.getClientRects().length)return null;
  return {field:el,canvas:canvas};
 }
 function ensurePanel(){
  if(panel)return;
  panel=document.createElement('div');
  panel.className='ss-mobile-pers-mini';panel.hidden=true;panel.setAttribute('aria-hidden','true');
  var label=document.createElement('span');label.textContent='Live preview';
  mirror=document.createElement('canvas');mirror.setAttribute('aria-hidden','true');
  panel.appendChild(label);panel.appendChild(mirror);document.body.appendChild(panel);
 }
 function hide(){source=null;if(panel)panel.hidden=true}
 function refresh(canvas){
  if(!source||source!==canvas||!panel||panel.hidden||!mirror)return;
  try{
   var ctx=mirror.getContext('2d');if(!ctx)return;
   ctx.clearRect(0,0,mirror.width,mirror.height);
   var scale=Math.min(mirror.width/canvas.width,mirror.height/canvas.height);
   var w=canvas.width*scale,h=canvas.height*scale;
   // Copy the rendered pixels; even a cross-origin mockup may be drawn
   // without ever reading, exporting or serializing its pixel data.
   ctx.drawImage(canvas,(mirror.width-w)/2,(mirror.height-h)/2,w,h);
  }catch(e){hide()}
 }
 function update(){
  queued=0;
  var v=viewportBox(),target=focusedCanvas();
  if(!target){
   if(v.scale<=1.08){if(Math.abs(baseline.width-v.width)>=45)baseline.height=0;baseline.width=v.width;baseline.height=Math.max(baseline.height,v.height)}
   hide();return;
  }
  var layoutHeight=Math.max(window.innerHeight,document.documentElement.clientHeight||0);
  if(!viewport||document.hidden||!keyboardOpen(v,baseline,layoutHeight)){hide();return}
  var p=placement(v,target.field.getBoundingClientRect(),target.canvas.getBoundingClientRect());
  if(!p){hide();return}
  ensurePanel();
  panel.style.left=p.left+'px';panel.style.top=p.top+'px';panel.style.width=(p.side+12)+'px';
  mirror.style.width=p.side+'px';mirror.style.height=p.side+'px';
  var pixels=Math.round(p.side*Math.min(2,window.devicePixelRatio||1));
  if(mirror.width!==pixels||mirror.height!==pixels){mirror.width=pixels;mirror.height=pixels}
  source=target.canvas;panel.hidden=false;refresh(source);
 }
 function schedule(){if(!queued)queued=window.requestAnimationFrame(update)}
 function reset(){baseline={width:0,height:0};hide();schedule()}
 window.SSMobilePersonalizationPreview={refresh:refresh};
 document.addEventListener('focusin',schedule);
 document.addEventListener('focusout',schedule);
 document.addEventListener('visibilitychange',schedule);
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('orientationchange',reset);
 window.addEventListener('pageshow',schedule);
 window.addEventListener('pagehide',function(){if(queued)window.cancelAnimationFrame(queued);queued=0;hide()});
 if(viewport){viewport.addEventListener('resize',schedule,{passive:true});viewport.addEventListener('scroll',schedule,{passive:true})}
 schedule();
})();
