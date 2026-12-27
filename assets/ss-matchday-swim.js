(()=>{
'use strict';
const preview=document.currentScript?.hasAttribute('data-sport-preview');
if(preview){
 const editor=document.querySelector('[data-ss-a3]');
 editor?.addEventListener('club-intro',e=>{
  if(e.detail?.kind!=='swimming')return;
  const target=editor.querySelector('[data-a3-frame]')?.contentDocument?.querySelector('.ps-v3');
  if(target)attach(target,true,e.detail.color);
 });
}else attach(document.querySelector('[data-club-scene][data-matchday]'),false);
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
 dlg.id='ss-matchday';dlg.setAttribute('aria-label','Swim team entrance');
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
  let draw=makePool(screen,logo,tint);
  draw(0);document.body.append(dlg);dlg.showModal();if(auto)window.ssClubReady();timeout=setTimeout(end,6300);
  try{if(!manual)sessionStorage.setItem(seen,'1')}catch{}
  let origin,last=false;
  function tick(now){
   if(done)return;
   try{
    origin??=now;let t=(now-origin)/1000;
    if(t>=5.25||!hero.isConnected)return end();
    if(!last){draw(Math.min(4.2,t));last=t>=4.2}
    if(t>4.55){let x=(t-4.55)/.7;if(!dlg.hasAttribute("data-ending"))dlg.setAttribute("data-ending","");dlg.style.opacity=1-x*x*(3-2*x)}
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
  if(typeof window.ssClubReady!=='function'||!window.ssClubReady(true))return;
  play(true)
 }catch{}finally{if(typeof window.ssClubReady==='function')window.ssClubReady()}
}
if(!manual)logo.addEventListener('error',()=>{if(typeof window.ssClubReady==='function')window.ssClubReady()},{once:true});
if(logo.complete)ready();else logo.addEventListener('load',ready,{once:true});
function makePool(canvas,logo,tint){
 const secondary=hero.dataset.poolAccent||'#e0faff'
 const g=canvas.getContext('2d',{alpha:false}),W=canvas.width,H=canvas.height,r=W/H,{sin,cos,PI}=Math
 let seed=712;const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
 const specks=Array.from({length:420},()=>[rand(),rand(),rand(),rand()])
 const rays=Array.from({length:42},()=>[rand(),rand(),rand()])
 const water=document.createElement('canvas');water.width=1200;water.height=300
 const q=water.getContext('2d')
 for(let i=0;i<6300;i++){
  let x=rand()*1200,y=rand()*300,w=rand()*68+5
  q.strokeStyle=i%4?'#bbfff8':'#043955';q.globalAlpha=.06+rand()*.48;q.lineWidth=rand()*4
  q.beginPath();q.moveTo(x,y);q.bezierCurveTo(x+w*.4,y+sin(x)*9,x+w*.7,y-4,x+w,y+4);q.stroke()
 }
 function haze(x,y,size,c,a){
  let h=g.createRadialGradient(x,y,0,x,y,size);h.addColorStop(0,c);h.addColorStop(1,c+'00')
  g.save();g.globalAlpha*=a;g.fillStyle=h;g.fillRect(x-size,y-size,size*2,size*2);g.restore()
 }
 return t=>{
  g.setTransform(H,0,0,H,W/2,0)
  let sky=g.createLinearGradient(0,0,0,1)
  ;['#16a3c6','#076791','#00365f','#021b39','#034974'].forEach((c,i)=>sky.addColorStop(i*.25,c))
  g.fillStyle=sky;g.fillRect(-r/2,0,r,1)
  let sun=-.12+.07*sin(t)
  haze(sun,0,.53,'#80fff9',.8)
  g.save();g.globalCompositeOperation='screen'
  for(let [a,b,d] of rays){
   let k=a-.5;g.globalAlpha=.015+.085*b;let f=g.createLinearGradient(0,0,0,.88)
   f.addColorStop(0,'#bcffff');f.addColorStop(1,'#76faff00');g.fillStyle=f
   g.beginPath();g.moveTo(sun+k*.52,0);g.lineTo(sun+k*1.8+.04*sin(t+a*6),.88);g.lineTo(sun+k*1.8+d*.22,.88);g.closePath();g.fill()
  }
  g.restore()
  for(let j=0;j<42;j++){
   const u=j/42;g.globalAlpha=.47*(1-u);g.drawImage(water,0,Math.floor((u*250+28*t)%290),1200,8,-r*.6+.04*sin(u*24+t*2),u*.227,r*1.2,.006)
  }
  g.globalAlpha=1
  // Project the tiled lane floor and segmented floating lane dividers.
  for(let i=0;i<32;i++){
   let z=1/((i+(1-t*3%1))*.28+.7),y=.57+z*.32
   g.fillStyle='#6ae9ff33';g.fillRect(-r/2,y,r,.0012*z)
  }
  for(let k=-3;k<=3;k++){
   g.fillStyle='#011f37aa';g.beginPath();g.moveTo(.016*k,.58);g.lineTo(k*.96-.046,1);g.lineTo(k*.96+.046,1);g.fill()
  }
  for(let k of [-2,-1,1,2]){
   for(let i=110;i>0;i--){
    let z=1/(i*.063+.85-(t*1.28%.063)),x=z*(k-Math.sign(k)*.5)*.92,y=.51-z*.33+.005*sin(i*.29+t)
    let size=z*.027
    g.globalAlpha=Math.min(.88,z*1.7);g.fillStyle=(i+1600-Math.floor(t*1.28/.063))%16<8?tint:secondary
    g.beginPath();g.ellipse(x,y,size,size*1.16,.4*k,0,PI*2);g.fill()
    g.fillStyle='#02203999';g.beginPath();g.arc(x,y+size*.27,size*.83,0,PI);g.fill()
   }
  }
  g.globalAlpha=1;haze(0,.51,.38,'#0086af',.78)
  haze(-.29,.36,.42,tint,.25)
  haze(.29,.36,.42,secondary,.24)
  const fade=smooth((t-2.54)/1.3)
  g.fillStyle='rgba(1,14,34,'+fade+')';g.fillRect(-r/2,0,r,1)
  haze(0,.49,.46,tint,.32*fade)
  for(let [a,b,d,f] of specks){
   let burst=smooth((t-2.1)/1.1),y=(b+4-t*(.039+.095*d)-burst*f*.59)%1,x=(a-.5)*r+.018*sin(4*t+b*38),size=.0005+d**7*.006*(1+burst)
   g.globalAlpha=(.09+.56*f)*(1-fade*.94);g.strokeStyle='#c4ffff';g.lineWidth=size*.22;g.beginPath();g.arc(x,y,size,0,6.29);g.stroke()
   g.fillStyle='#e1ffff';g.fillRect(x-size*.56,y-size*.71,size*.65,size*.35)
  }
  g.globalAlpha=smooth((t-2.78)/1.24)
  let scale=Math.min(r*.78,.63)/Math.max(logo.naturalWidth,logo.naturalHeight),w=scale*logo.naturalWidth,h=scale*logo.naturalHeight
  g.drawImage(logo,-w/2,(1-h)/2,w,h);g.globalAlpha=1
 }
}

}
})();