// Four-second, artwork-specific entrances. Only draw over the current header image.
(() => {
'use strict';
// Keep the original keyframe coordinates and scale the full sequence, including replay.
const durationMs=4000;
const teams = {
  'clearwater-sharks-3978': ['clearwater-sharks-3978_logo.png','1796686495','Shark splash',shark],
  'cashmere-dawgs-1722': ['cashmere-dawgs-1722_logo.png','1795633510','Basketball bounce',basketball],
  'cashmere-youth-football-1722': ['cashmere-youth-football-1722_logo_7114334c-6b7f-433e-86b0-4800359460bc.png','1788502693','Bulldog bark',bulldog]
};
function match(team,src){
  if(!team||!src)return false;
  try{const u=new URL(src,location.href);return u.pathname.endsWith('/'+team[0])&&u.searchParams.get('v')===team[1]}catch{return false}
}
const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>sat(x)**2*(3-2*sat(x));
function paint(c,img,render,t){
 const g=c.getContext('2d'),pi=Math.PI;
 const pulse=(a,b,d)=>ease((t-a)/(b-a))*(1-ease((t-b)/(d-b)));
 g.setTransform(c.width/900,0,0,c.height/900,0,0);g.clearRect(0,0,900,900);
 const raw=()=>g.drawImage(img,0,0,900,900);
 function flare(x,y,r,tint){
  if(r<.1)return;
  g.save();g.translate(x,y);
  const gr=g.createRadialGradient(0,0,0,0,0,r);
  gr.addColorStop(0,'white');gr.addColorStop(.2,tint+'bb');gr.addColorStop(1,tint+'00');
  g.fillStyle=gr;g.fillRect(-r,-r,2*r,2*r);g.fillStyle='white';
  for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,-r*.085);g.lineTo(r,0);g.lineTo(0,r*.085);g.fill();g.rotate(pi/2)}
  g.restore()
 }

 function shine(start,end,color,strength){
  const u=sat((t-start)/(end-start));if(!u||u===1)return;
  g.save();g.globalCompositeOperation='source-atop';g.globalAlpha=strength;
  const x=-340+u*1360,gr=g.createLinearGradient(x,375,x+185,425);
  gr.addColorStop(0,color+'00');gr.addColorStop(.48,color);gr.addColorStop(1,color+'00');
  g.fillStyle=gr;g.fillRect(0,0,900,900);g.restore();
 }
 g.save();render({g,t,raw,pulse,flare,shine,pi});g.restore();
}
function shark({g,t,raw,pulse,flare,pi}){
 // A small breach with a hinged lower jaw. The lettering is part of the source badge.
 const up=pulse(.09,.64,1.36),s=1+.047*up;
 g.translate(450,560);g.scale(s,s);g.translate(-450,-560);
 raw();
 const bite=pulse(.41,.74,1.24);
 if(bite>0){
  // The sunlit sky behind the closing jaw, bounded by the edge of the muzzle.
  const bg=new Path2D('M510 356 Q581 405 595 362 L605 370 L615 402 L601 426 L543 426 L511 415 L502 380 Z');
  g.save();g.clip(bg);
  let sky=g.createLinearGradient(0,326,0,427);sky.addColorStop(0,'#f64e15');sky.addColorStop(.62,'#ffad32');sky.addColorStop(1,'#ff5916');g.fillStyle=sky;g.fillRect(470,300,170,140);
  g.fillStyle='#ec5319';g.fill(new Path2D('M520 353 L627 351 L627 356 Z M504 418 L618 413 L605 421 Z'));
  g.restore();
  g.fillStyle="#060813";g.fill(new Path2D("M510 343 L531 333 L559 348 L586 360 L590 369 L569 367 L544 357 Z"));
  // Preserve continuous dark mouth behind both rows of teeth.
  g.save();g.translate(504,336);g.rotate(-.57*bite);g.translate(-504,-336);
  g.clip(new Path2D('M467 365 L499 331 L520 331 L543 344 L572 348 L593 365 L606 368 Q597 377 609 375 Q614 394 603 411 Q591 431 551 421 L511 414 L497 430 L467 399Z'));
  raw();g.restore();
 }
 g.save();
 flare(558,248,70*pulse(.14,.47,.9),'#ff8136');
 g.restore();
 for(let i=0;i<38;i++){
  const u=sat((t-.26-(i%7)*.061)/1.374);if(!u||u===1)continue;
  const sign=i%2?1:-1,x=(sign>0?623:232)+sign*u*(80+i*5),y=437-(68+(i*37%179))*4*u*(1-u)+u*42;
  g.save();g.translate(x,y);g.rotate(sign*(.28+1.9*u));g.fillStyle=i%3?'#e7ffff':'#00dded';
  g.globalAlpha=Math.sin(pi*u);g.beginPath();g.ellipse(0,0,3+i%6,6+i%6*2,0,0,pi*2);g.fill();g.restore()
 }
}

function basketball({g,t,raw,pulse,flare,shine,pi}){
 // The name is a fixed foreground layer. A complete basketball rotates behind it,
 // dropping to the lettering, rebounding once and settling into the original art.
 const rim=new Path2D('M163 310 L231 302 L252 335 L250 356 L295 345 L318 355 L335 344 L390 337 L398 338 L405 315 L483 304 L478 331 L540 324 L688 305 L705 83 L175 70Z');
 if(t<1.37){
  g.save();const word=new Path2D();word.rect(0,0,900,900);word.addPath(rim);g.clip(word,'evenodd');raw();g.restore();
  const x=433,y=357;
  const rise=t<.53?52*(1-(t/.53)**2):t<1.04?160*sat((t-.53)/.51)*(1-sat((t-.53)/.51)):48*sat((t-1.04)/.28)*(1-sat((t-1.04)/.28));
  const hit=pulse(.45,.54,.66)+.54*pulse(.97,1.04,1.13);
  const spin=1-ease(t/1.12),lift=pulse(.04,.23,.53);
  g.save();g.translate(x,y-rise-25*lift+16*hit);g.scale(1+.045*hit,1-.075*hit);g.rotate(-3.6*spin);
  const gradient=g.createRadialGradient(83,-125,0,-20,-35,292);
  gradient.addColorStop(0,'#ffdb39');gradient.addColorStop(.52,'#ffa009');gradient.addColorStop(1,'#fc4f00');
  g.fillStyle=gradient;g.strokeStyle='#060300';g.lineWidth=14;
  g.beginPath();g.arc(0,0,243,0,2*pi);g.fill();g.stroke();g.clip();
  g.stroke(new Path2D('M-228 -90 Q-201 54 74 62 Q227 83 179 195 M-195 179 Q-225 -95 66 -160 Q157 -184 81 -265 M-232 -145 Q-27 -277 199 -75 Q262 0 245 92 M-94 242 Q-41 30 135 -213'));
  g.restore();
  // Resolve the spinning surface back to the original exact seams and highlights.
  g.save();g.clip(rim);g.globalAlpha=ease((t-.90)/.13);
  g.translate(x,y);g.rotate(-3.6*spin);g.translate(-x,-y);g.clip(rim);raw();g.restore();
  g.save();g.clip(word,'evenodd');raw();g.restore();
 }else raw();
 shine(.89,1.86,'#fffadb',.56);
 flare(713,321,61*pulse(1.36,1.60,2),'#ffb64c');
 for(let i=0;i<14;i++){
  const u=sat((t-.49-i%4*.042)/.69);if(u<=0||u>=1)continue;
  const dir=i%2?-1:1,x=433+dir*(202+u*(105+i*6)),y=304-4*u*(1-u)*(59+(i*29)%104);
  g.save();g.translate(x,y);g.rotate(dir*(.7+u*2));g.globalAlpha=Math.sin(u*pi);g.fillStyle=i%3?'#ffa920':'#ff6700';
  g.fillRect(-3,-15,7,31);g.restore()
 }
}
function bulldog({g,t,raw,pulse,flare,shine}){
 // The lower jaw opens around the cheek. The collar and both lines of type stay fixed.
 raw();
 const bark=pulse(.22,.455,.70)+.83*pulse(.80,1.04,1.35);
 if(bark>0){
  const jaw=new Path2D('M449 513 L470 484 L495 512 L518 488 L535 511 L561 479 L576 484 L568 509 Q674 500 734 516 L776 489 L837 491 L829 572 L780 594 L767 635 L725 650 L686 656 L638 655 L590 667 L523 688 L465 682 L489 613 L475 570 Z');
  g.save();g.clip(jaw);g.clearRect(400,400,500,300);g.restore();
  g.fillStyle='#080505';g.fill(new Path2D('M447 506 Q460 448 495 504 L521 482 L539 506 L560 479 L573 483 L569 509 Q695 502 766 504 Q788 538 755 591 L517 602 L462 549Z'));
  g.save();g.translate(464,522);g.rotate(.165*bark);g.translate(-464,-522);
  g.fillStyle='#b92222';g.globalAlpha=bark;g.fill(new Path2D('M532 539 Q563 460 676 512 L685 540Z'));
  g.globalAlpha=1;g.clip(jaw);raw();g.restore();
  // A pair of short angular sound marks at the muzzle.
  for(const side of [-1,0,1]){
   g.save();g.translate(801+30*bark,467);g.rotate(-.24+.59*side);g.scale(bark,bark);g.fillStyle='#ff7914';g.strokeStyle='#271404';g.lineWidth=4;
   const mark=new Path2D('M0 -4 L50 -11 L50 11 L0 4Z');g.fill(mark);g.stroke(mark);g.restore()
  }
 }
 flare(512,390,42*pulse(.04,.195,.46),'#ff9626');
 shine(1.21,2.06,'#ffda96',.46);
}

// Existing art fitting still controls the logo size. A paused or disabled entrance
// displays the original <img>, including its alt text and original resolution.
function attach(doc,preview=false){
 const state=doc.getElementById('ss-private-store-state');
 const hero=doc.querySelector('.ps-v3.ps-v3-has-logo');
 const team=teams[doc.querySelector('[data-ss-store-handle]')?.dataset.ssStoreHandle];
 const img=hero?.querySelector('img.ps-logo-img'), art=img?.closest('.ps-v3-art');
 if(!art||!team||!state||!match(team,img.src)||art.querySelector('.ss-team-replay'))return;
 const replay=doc.createElement('button'),canvas=doc.createElement('canvas');
 replay.type='button';replay.className='ss-team-replay';
 replay.setAttribute('aria-label','Replay logo animation: '+team[2]);
 canvas.width=canvas.height=720;canvas.setAttribute('aria-hidden','true');
 if(!canvas.getContext('2d'))return;
 replay.append(canvas);art.append(replay);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,playing=false,active=false,observer;
 function stop(){
  cancelAnimationFrame(frame);observer?.disconnect();
  hero.removeAttribute('data-team-playing');
 }
 function sync(){
  active=state.dataset.logoAnimation==='clean'&&match(team,img.src)&&img.naturalWidth>0;
  hero.toggleAttribute('data-team-entry',active);
  if(!active)stop();
 }
 function play(manual=false){
  stop();sync();if(!active||(!manual&&reduce.matches))return;
  let start;
  function tick(now){
   if(!art.isConnected||!active||!img.naturalWidth||(!manual&&reduce.matches)){stop();return}
   start??=now;
   const progress=(now-start)/durationMs;
   if(progress>=1){stop();return}
   try{paint(canvas,img,team[3],2*progress)}catch{stop();return}
   hero.setAttribute('data-team-playing','');
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 replay.addEventListener('click',()=>play(true));
 img.addEventListener('load',sync);
 new MutationObserver(sync).observe(state,{attributes:true,attributeFilter:['data-logo-animation']});
 sync();
 if(preview){
  const previewState=()=>{
   const running=hero.classList.contains('ss-v3-playing');
   if(running&&!playing)play(hero.classList.contains('ss-v3-manual-motion'));
   playing=running;
  };
  new MutationObserver(previewState).observe(hero,{attributes:true,attributeFilter:['class']});previewState();
  return;
 }
 let leavingForProduct=false;
 const key='ss-team-product:'+location.pathname;
 const product=url=>{try{return /(?:^|\/)products\//.test(new URL(url,location.href).pathname)}catch{return false}};
 const nav=performance.getEntriesByType('navigation')[0]?.type;
 let returning=product(document.referrer);
 try{
  if(nav==='back_forward'&&sessionStorage.getItem(key))returning=true;
  sessionStorage.removeItem(key);
 }catch{}
 doc.addEventListener('click',e=>{
  const link=e.target.closest('a[href]')||e.target.closest('.ss-card-image-hit')?.closest('.ss-card-shell')?.querySelector('a.ss-link-wrapper');
  if(!link||link.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey)return;
  leavingForProduct=product(link.href);
  try{if(leavingForProduct)sessionStorage.setItem(key,'1');else sessionStorage.removeItem(key)}catch{}
 },true);
 let visit=0;
 async function enter(){
  const current=++visit;
  try{await img.decode()}catch{if(!img.naturalWidth)return}
  await window.SSStorefrontV3?.logoContrast(doc);
  if(current!==visit||!art.isConnected||reduce.matches)return;
  // Start only once visible; a background tab or a late-loading image shouldn't
  // use up the entrance. The demo may lay out its toolbar during this time.
  if('IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{
    if(current===visit&&entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.45))play();
   },{threshold:[.45]});observer.observe(art)
  }else play();
 }
 if(nav==='reload'||!returning)enter();
 window.addEventListener('pagehide',()=>{visit++;stop()});
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{sessionStorage.removeItem(key)}catch{}
  if(!leavingForProduct)enter();leavingForProduct=false;
 });
}
const admin=document.querySelector('[data-ss-a3]');
if(admin){
 const team=teams[admin.dataset.handle];
 if(match(team,admin.dataset.logo)){
  for(const option of admin.querySelectorAll('select[data-a3-field="logo_animation"] option[value="clean"]'))option.textContent=team[2]+' · '+(durationMs/1000)+' seconds';
  const frame=admin.querySelector('[data-a3-frame]');
  frame?.addEventListener('load',()=>{if(frame.contentDocument)attach(frame.contentDocument,true)});
 }
}else attach(document);
})();
