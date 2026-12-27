(()=>{
'use strict';
const preview=document.currentScript?.hasAttribute('data-sport-preview');
if(preview){
 const editor=document.querySelector('[data-ss-a3]');
 editor?.addEventListener('club-intro',e=>{
  const target=editor.querySelector('[data-a3-frame]')?.contentDocument?.querySelector('.ps-v3[data-club-sport]');
  if(target)attach(target,true,e.detail);
 });
}else attach(document.querySelector('[data-club-sport][data-matchday]'),false);
function attach(hero,manual,accent){
if(!hero||(!manual&&hero.dataset.readyMatch)||!window.HTMLDialogElement)return;
const logo=hero.querySelector('.ps-logo-img'),button=hero.querySelector('[data-replay-goal]');
if(!logo||(!button&&!manual))return;
hero.dataset.readyMatch='1';
const tint=accent||hero.dataset.tint||'#25ead9',motion=matchMedia('(prefers-reduced-motion: reduce)');
const seen='matchday:'+hero.dataset.matchday+':v1';
let stop=null;
function play(auto){
 if(document.getElementById('ss-matchday')||stop||document.hidden||!logo.naturalWidth||!hero.isConnected)return;
 let dlg=document.createElement('dialog'),screen=document.createElement('canvas'),skip=document.createElement('button'),raf,timeout,done=false;
 dlg.id='ss-matchday';dlg.setAttribute('aria-label','Team store entrance');
 skip.type='button';skip.textContent='Skip intro ›';screen.setAttribute('aria-hidden','true');
 dlg.append(screen,skip);
 function end(){
  if(done)return;
  done=true;cancelAnimationFrame(raf);clearTimeout(timeout);
  document.removeEventListener('visibilitychange',end);window.removeEventListener('pagehide',end);
  motion.removeEventListener?.('change',end);if(dlg.open)dlg.close();dlg.remove();stop=null;
 }
 try{
  stop=end;skip.onclick=end;dlg.oncancel=end;dlg.onclose=end;
  document.addEventListener('visibilitychange',end);window.addEventListener('pagehide',end);motion.addEventListener?.('change',end);
  let r=Math.min(devicePixelRatio,1200/Math.max(innerWidth,innerHeight));
  screen.width=Math.round(innerWidth*r);screen.height=Math.round(innerHeight*r);
  let draw=makePitch(screen,logo,tint);
  draw(0);document.body.append(dlg);dlg.showModal();timeout=setTimeout(end,6300);
  try{if(!manual)sessionStorage.setItem(seen,'1')}catch{}
  let origin,last=false;
  function tick(now){
   if(done)return;
   try{
    origin??=now;let t=(now-origin)/1000;
    if(t>=5.25||!hero.isConnected)return end();
    if(!last){draw(Math.min(4.2,t));last=t>=4.2}
    if(t>4.55){let x=(t-4.55)/.7;dlg.style.opacity=1-x*x*(3-2*x)}
    raf=requestAnimationFrame(tick);
   }catch{end()}
  }
  raf=requestAnimationFrame(tick);
 }catch{end()}
}
function ready(){
 if(!logo.naturalWidth)return;
 if(manual){play(false);return}
 button.hidden=false;button.onclick=()=>play(false);
 try{
  if(window.self!==window.top||motion.matches||window.Shopify?.designMode||performance.now()>4500||document.hidden||scrollY>40||location.hash||document.querySelector('dialog[open]')||performance.getEntriesByType('navigation')[0]?.type==='back_forward'||sessionStorage.getItem(seen)||/\/products\//.test(document.referrer))return;
  if(window.ssClubReady===false || (typeof window.ssClubReady==='function'&&!window.ssClubReady()))return;
  play(true)
 }catch{}finally{if(typeof window.ssClubReady==='function')window.ssClubReady()}
}
if(!manual)logo.addEventListener('error',()=>{if(typeof window.ssClubReady==='function')window.ssClubReady()},{once:true});
if(logo.complete)ready();else logo.addEventListener('load',ready,{once:true});
function makePitch(canvas,logo,tint){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,m=Math.min(w,h)
 const field=new Path2D(hero.ownerDocument.querySelector('[data-match-lines]').dataset.matchLines)
 const portrait=w<h,scale=Math.min((portrait?h:w)/700,(portrait?w:h)/440)
 const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
 const ice=hero.dataset.clubSport==='hockey'
 let seed=42;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const dust=Array.from({length:180},()=>[rand(),rand(),rand()])
 function flare(x,y,r,color,a){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,color+'00');g.save();g.globalAlpha*=a;g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
 }
 return t=>{
  const open=ease(t/2.72),fade=ease((t-2.43)/1.16)
  g.fillStyle='#041226';g.fillRect(0,0,w,h)
  g.save();g.globalAlpha=1-fade
  flare(w*.65,h*.32,Math.max(w,h),ice?'#6794c9':tint,.35)
  g.save();g.translate(w/2,h/2);g.rotate((portrait?Math.PI/2:0)+.22*(1-open)-.06);let s=scale*(1.65-.76*open)
  g.scale(s,s*(.57+.43*open));g.translate(-350,-220)
  g.fillStyle=ice?'#bde5ff29':'#010d2344';g.fillRect(-500,-500,1800,1500)
  g.strokeStyle='#bde8ff12';g.lineWidth=.65;g.beginPath()
  for(let k=-40;k<65;k++){g.moveTo(k*20,-500);g.lineTo(k*20,1100);g.moveTo(-500,k*20);g.lineTo(1300,k*20)}
  g.stroke()
  const x=-130+960*ease(t/2.38),light=g.createLinearGradient(x-280,0,x+100,0)
  for(let [p,c] of [[0,'#b8ebffad'],[.45,tint],[.72,'#ffffff'],[.75,'#edffff'],[1,'#a0daff16']])light.addColorStop(p,c)
  g.strokeStyle=light;g.lineWidth=2.1;g.shadowColor=tint;g.shadowBlur=12;g.stroke(field);g.shadowBlur=0
  flare(x,220,150,tint,.23)
  const beam=g.createLinearGradient(x-55,0,x+55,0);beam.addColorStop(0,'#fff0');beam.addColorStop(.5,'#c8faff36');beam.addColorStop(1,'#fff0')
  g.fillStyle=beam;g.fillRect(x-55,-520,110,1540);g.restore()
  for(const [a,b,d] of dust){g.fillStyle='#cbffff80';g.beginPath();g.arc(a*w,((b+2-t*.044*d)%1)*h,m*.0024*d,0,6.29);g.fill()}
  flare(w*.51,h*.5,m,tint,ease((t-1.85)/1.1)*.4);g.restore()
  flare(w/2,h/2,m*.62,tint,.21*fade)
  let k=Math.min(.76*w,.61*h)/Math.max(logo.naturalWidth,logo.naturalHeight),lw=logo.naturalWidth*k,lh=logo.naturalHeight*k
  g.globalAlpha=ease((t-2.67)/1.28);g.drawImage(logo,(w-lw)/2,(h-lh)/2,lw,lh);g.globalAlpha=1
 }
}
}
})();