(()=>{
'use strict';
const preview=document.currentScript?.hasAttribute('data-sport-preview');
if(preview){
 const editor=document.querySelector('[data-ss-a3]');
 editor?.addEventListener('club-intro',e=>{
  if(e.detail?.kind!=='soccer')return;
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
 dlg.id='ss-matchday';dlg.setAttribute('aria-label','Team soccer entrance');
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
function makePitch(canvas,logo,tint){
 const W=canvas.width,H=canvas.height,A=W/H,ctx=canvas.getContext('2d',{alpha:false});
 const tau=2*Math.PI,cos=Math.cos,sin=Math.sin,clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,sm=x=>(x=clamp(x),x*x*(3-2*x)),PI=Math.PI
 let seed=41471;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 function layer(w,h){let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')}
 function grad(c,y,Y,...colors){let g=c.createLinearGradient(0,y,0,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function halo(c,x,y,r,color,amp=1){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.save();c.globalAlpha*=amp;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 function line(c,x,y,X,Y,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function circle(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 const sky=layer(2880,900),field=layer(1800,780),grain=layer(240,240)
 sky.fillStyle=grad(sky,0,900,'#020616','#071531','#154269','#66aacb');sky.fillRect(0,0,2880,900);
 for(let i=0;i<320;i++)halo(sky,rand()*2880,rand()*750,60+rand()*320,i%3?'#040d23':'#61abcf',.065);
 for(let i=0;i<600;i++)circle(sky,rand()*2880,rand()*610,rand()*1.4,'#ecfeff55');
 const roof=x=>530-95*Math.cos(x/290)
 for(let x=0;x<2880;x++){
  let h=roof(x);sky.fillStyle='#061325';sky.fillRect(x,h,1,900-h);
  for(let j=0;j<3;j++){let y=mix(h,864,j/3);sky.fillStyle='#14354a';sky.fillRect(x,y,1,10);sky.fillStyle='#010918';sky.fillRect(x,y+10,1,15);sky.fillStyle=j===1?tint:'#7cd7ef';sky.fillRect(x,y+4,1,j===1?5:1)}
 }
 for(let x=0;x<2880;x+=21){
  let y=roof(x),z=roof(x+21);
  line(sky,x,y,x+21,z-18,'#031121',3);line(sky,x,y-18,x+21,z-18,'#061831',3);
  if(x%126===0)line(sky,x,y-17,x+22,870,'#10243b',8)
 }
 for(let i=0;i<58000;i++){
  const x=rand()*2880,y=rand(),h=roof(x);if(y*3%1<.23)continue;
  const color=['#367997','#23516b','#051121','#113855','#eafaff',tint][Math.floor(rand()*6)];
  sky.globalAlpha=rand()**3*.75;sky.fillStyle=color;sky.fillRect(x,mix(h,860,y),2+rand()*3,2+rand()*4)
 }
 sky.globalAlpha=1
 for(let x=0;x<2880;x+=7){const y=roof(x);circle(sky,x,y+3,1.6,'#daffff');if(x%28===0)halo(sky,x,y,42,'#89ccff',.22)}
 for(let i=0;i<90;i++){let x=rand()*2880,y=mix(roof(x),850,.1+rand()*.9);halo(sky,x,y,9,'#e7ffff',.65);circle(sky,x,y,1.5,'#ffffff')}
 sky.fillStyle='#071324';sky.fillRect(0,856,2880,44)
 for(let x=0;x<2880;x+=155){sky.fillStyle=tint;sky.globalAlpha=.67;sky.fillRect(x,862,148,3);sky.fillRect(x,890,148,2);sky.font='italic 900 18px sans-serif';sky.fillText('  ///   ///   ///',x+8,883)}
 sky.globalAlpha=1
 for(let x of [225,690,1100,1760,2200,2620]){
  let y=roof(x)-128
  for(let j of [-32,32])line(sky,x+j,y,x+j,roof(x),'#000918',10)
  sky.fillStyle='#041224';sky.fillRect(x-83,y-34,166,68)
  sky.globalCompositeOperation='lighter'
  halo(sky,x,y,340,'#68b4f9',.36);halo(sky,x,y,155,'#81ceff',.6)
  for(let j=-6;j<=6;j++)for(let i=-2;i<=2;i++){let X=x+j*12,Y=y+i*11;halo(sky,X,Y,10,'#b0f5ff',.95);circle(sky,X,Y,4.5,'#ffffff')}
  sky.save();sky.translate(x,y);sky.scale(1,.02);halo(sky,0,0,440,'#c9ffff',.58);sky.restore()
  sky.globalCompositeOperation='source-over'
 }
 field.fillStyle=grad(field,0,780,'#2b8069','#12544c','#093933','#031713');field.fillRect(0,0,1800,780)
 for(let i=0;i<11;i++){let y=780*(i/11)**2;field.fillStyle=i%2?'#72c79213':'#0018110c';field.fillRect(0,y,1800,780*((i+1)/11)**2-y)}
 for(let i=0;i<215000;i++){
  let x=rand()*1800,y=rand()*780,z=y/780,r=rand(),l=(.5+z*z*32)*rand();
  line(field,x,y,x+(rand()-.48)*l,y-l,['#010f17a0','#082620bb','#64c58c66','#93e3b550','#25997e77'][Math.floor(r*5)],.5+z*2)
 }
 // A second camera just behind the goal line sees the same strike from the net.
 const reverse=layer(1900,1120)
 reverse.fillStyle='#00091a';reverse.fillRect(0,0,1900,1120)
 reverse.filter='blur(3px)';reverse.drawImage(sky.canvas,-370,-80,2850,890)
 reverse.drawImage(field.canvas,0,809,1900,455);reverse.filter='none'
 const dust=Array.from({length:175},()=>[rand(),rand(),rand(),rand()])
 const turf=Array.from({length:240},()=>[rand()*2-1,rand(),rand(),rand()])
 for(let i=0;i<16500;i++){grain.fillStyle=rand()>.5?'#ffffff16':'#00000020';grain.fillRect(rand()*240,rand()*240,1,1)}
 const noise=ctx.createPattern(grain.canvas,'repeat')
 // Truncate the vertices of an icosahedron into twelve pentagons and twenty hexagons.
 const unit=v=>{let l=Math.hypot(...v);return v.map(n=>n/l)},dot=(a,b)=>a.reduce((r,x,i)=>r+x*b[i],0),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 let V=[],F=[],phi=(1+Math.sqrt(5))/2
 for(let i of [-1,1])for(let j of [-phi,phi])V.push(...[[0,i,j],[j,0,i],[i,j,0]].map(unit))
 const near=(a,b)=>dot(a,b)>.44&&a!==b,pt=(a,b)=>unit(a.map((n,k)=>2*n+b[k]))
 V.forEach((a,i)=>{
  let n=V.filter(b=>near(a,b)),ex=unit(cross(n[0],a)),ey=cross(a,ex),f=b=>Math.atan2(dot(b,ey),dot(b,ex))
  n.sort((x,y)=>f(x)-f(y));F.push(n.map(b=>pt(a,b)))
  for(let b of n)for(let c of n)if(i<V.indexOf(b)&&V.indexOf(b)<V.indexOf(c)&&near(b,c))F.push([pt(a,b),pt(b,a),pt(b,c),pt(c,b),pt(c,a),pt(a,c)])
 })
 function ball(x,y,r,spin){
  let c=ctx;c.save();c.translate(x,y);c.scale(r,r);
  let a=spin*.53+.23,b=spin-.19
  const rot=([i,j,k])=>{let h=i*cos(a)+k*sin(a),l=k*cos(a)-i*sin(a);return [h,j*cos(b)+l*sin(b),l*cos(b)-j*sin(b)]}
  circle(c,0,0,1,'#e9f5ff');c.clip()
  F.map(p=>p.map(rot)).sort((p,q)=>p.reduce((s,v)=>s+v[2],0)/p.length-q.reduce((s,v)=>s+v[2],0)/q.length).forEach(p=>{
   if(p.every(q=>q[2]<0))return
   const center=unit(p.reduce((v,u)=>u.map((n,i)=>n+v[i]),[0,0,0]))
   function panel(scale){
    c.beginPath()
    for(let i=0;i<p.length;i++)for(let j=0;j<8;j++){
     const u=p[i],v=p[(i+1)%p.length],l=unit(u.map((z,k)=>mix(center[k],mix(z,v[k],j/8),scale)))
     c.lineTo(l[0],l[1])
    }
    c.closePath()
   }
   panel(1);c.fillStyle=p.length===5?'#06172b':'#e4edf1';c.fill();c.lineJoin='round';c.lineWidth=.016;c.strokeStyle='#102334';c.stroke()
   panel(.963);c.lineWidth=.009;c.strokeStyle=p.length===5?tint:'#fff';c.stroke()
   if(p.length===5){panel(.82);c.strokeStyle='#2f4659';c.stroke()}
  })
  c.fillStyle=grad(c,-1,1,'#ffffff44','#ffffff00','#00142a30','#000a1cb0','#010611fa');c.fillRect(-1,-1,2,2)
  let g=c.createRadialGradient(0,-.08,.45,0,0,1);g.addColorStop(0,'#00000000');g.addColorStop(.85,'#000d2255');g.addColorStop(.96,tint+'80');g.addColorStop(1,'#ffffffbf');c.fillStyle=g;c.fillRect(-1,-1,2,2)
  halo(c,-.53,-.69,.41,'#e5fbff',.8);halo(c,.7,-.54,.33,tint,.62)
  if(r>36){c.globalAlpha=.55;c.scale(1/r,1/r);c.fillStyle=noise;c.fillRect(-r,-r,r*2,r*2)}
  c.restore()
 }
 return function frame(t){
  const c=ctx,u=clamp((t-.65)/1.78),hit=Math.max(0,t-2.43),kick=sm((t-.65)/.34)
  let v=c.createRadialGradient(W*.5,H*.48,H*.16,W*.5,H*.48,Math.hypot(W,H)*.56);v.addColorStop(0,'#00081700');v.addColorStop(1,'#000617c9');
  if(t<2.14){
  let p=u*(1.38-.38*u),rel=1-Math.exp(-hit*6)
  const bx=3.12*p+.38*sin(PI*p),by=.11+3.37*p-1.44*p*p-.53*rel*rel,bz=11*p+.93*rel
  let dist=.57-.1*sm(t/.67)+2.38*sm(u)+hit*.32
  const focal=.81*H,zoom=focal/dist,camZ=bz-dist,camX=bx+.052-.34*sm(u)-.31*rel,camY=by+dist*(.148-.238*sm(u/.62))+.012*rel
  const horizon=H*(.467+.035*sm(u)+.009*sin(28*t)*Math.exp(-hit*10)*(hit>0?1:0))
  const X=(x,z)=>W/2+focal*(x-camX)/(z-camZ),Y=(y,z)=>horizon+focal*(camY-y)/(z-camZ)
  const x=X(bx,bz),y=Y(by,bz),R=.11*zoom
  c.fillStyle='#030918';c.fillRect(0,0,W,H)
  
  let edge=Y(0,38),scale=H*(.55+.16*p)/900
  c.drawImage(sky.canvas,W/2-1430*scale-camX*H*.042,edge-900*scale,2880*scale,900*scale)
  if(A>1.28){
   let off=W/2-1430*scale-camX*H*.042
   for(let s of [-1,1])c.drawImage(sky.canvas,off+s*2880*scale,edge-900*scale,2880*scale,900*scale)
  }
  c.drawImage(field.canvas,-W*.19,edge-1,W*1.38,H*.64)
  for(let z of [5.5,11])if(z>camZ+.2)line(c,0,Y(0,z),W,Y(0,z),'#e1fff4a8',Math.max(1,.12*camY*focal/(z-camZ)**2))
  let qx=X(0,11),qy=Y(0,11),size=focal/(11-camZ)
  c.save();c.translate(qx,qy);c.scale(size,-size)
  const bulge=.84*(1-Math.exp(-hit*17))*Math.exp(-hit*1.4)
  function net(a,b){
   let d=Math.hypot(a-3.12,b-2.04),n=bulge*Math.exp(-d*d*1.8)+.12*Math.sin(d*14-hit*30)*Math.exp(-d*2)*bulge
   let depth=.32+n*1.25+.15*(2.44-b)
   return [(X(a+.14*n,11+depth)-qx)/size,(qy-Y(b-.28*n,11+depth))/size]
  }
  c.lineWidth=.006;c.strokeStyle='#deefffc0'
  for(let j=0;j<=20;j++){
   c.beginPath();for(let i=0;i<=60;i++)c.lineTo(...net(7.32*i/60-3.66,j*.122));c.stroke()
  }
  for(let i=0;i<=60;i++){
   let a=i*.122-3.66;c.beginPath();c.moveTo(a,0);for(let j=0;j<=20;j++)c.lineTo(...net(a,j*.122));c.lineTo(a,2.44);c.stroke()
  }
  for(let side of [-3.66,3.66])for(let j=0;j<=20;j++)line(c,side,j*.122,...net(side,j*.122),'#ccedff99',.006)
  for(let [width,col] of [[.103,'#253e52'],[.086,'#8da2ad'],[.064,'#e5f6fc'],[.03,'#ffffff']]){
   c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(-3.66,0);c.lineTo(-3.66,2.44);c.lineTo(3.66,2.44);c.lineTo(3.66,0);c.stroke()
  }
  c.restore()
  for(let [a,b,r,d] of dust){let j=(a+.014*t+u*d*.15)%1;circle(c,j*W,((b+.95-.021*t+.14*d*u)%1)*H,(r*r*1.5+.2)*H/900,d>.55?'#ddffff70':tint+'60')}
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<19;j++){
   let fx=W*.5+sin(j*469)*H*.87-camX*.042*H,fy=edge-H*(.03+Math.abs(sin(j*17.3))*.147)
   let intensity=Math.pow(Math.max(0,sin(t*6+j*80)),34)
   if(intensity>.02){halo(c,fx,fy,H*.047,'#a3e5ff',intensity*.64);circle(c,fx,fy,H*.0022*intensity,'#ffffff')}
  }
  c.restore()
  if(u<.4){
   c.save();c.translate(x,Y(0,bz));c.scale(1,.18);halo(c,0,0,R*1.65,'#000410',1);halo(c,0,0,R*1.13,'#000208',1);c.restore()
  }
  if(t<1.1){
   c.save();c.globalAlpha=1-sm((t-.65)/.35);
   for(let j=0;j<460;j++){
    const xx=W/2+sin(j*71.8)*H,yy=H*(.86+.2*sin(j*17.55)**2)+H*u*.66
    const h=H*(.012+.074*cos(j*3.1)**2)
    c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+2,yy-h*.64,xx+sin(j*38)*h*.51,yy-h)
    c.lineTo(xx+H*.004,yy);c.fillStyle=['#143a2a','#1c573b','#051b14','#337655','#09271c'][j%5];c.fill()
   }c.restore()
  }
  let dt=t-.65
  if(dt>0&&dt<.88){
   c.save();c.globalAlpha=(1-dt/.88)**2
   for(let [a,b,e,g] of turf){let xx=W/2+H*a*(.07+dt*1.65),yy=H*(.78-b*dt*2.4+dt*dt*2.8)
    line(c,xx,yy,xx+a*g*H*.009,yy+H*e*.009,b>.64?'#bcfee2':'#368b60',.6+e*2)}
   c.restore()
  }
  if(u>0&&u<1){
   c.save();c.globalCompositeOperation='lighter'
   for(let j of [-1,1]){
    let v=R*j*.7;let a=x-R*1.9,b=y+R*2.2
    const g=c.createLinearGradient(x,y,a,b);g.addColorStop(0,tint+'90');g.addColorStop(1,tint+'00')
    c.strokeStyle=g;c.lineWidth=R*.053;c.beginPath();c.moveTo(x+v,y);c.quadraticCurveTo(x+v-R*.9,y+R*.65,a+v,b);c.stroke()
   }
   c.restore()
  }
  ball(x,y,R,.38+t*.10+p*14.7+rel*1.2)
  // The inside of the boot sweeps through the close foreground.
  if(t>.42 && t<.855){
   const f=(t-.65)/.16
   c.save();c.translate(W*.5+(.068-f*.62)*H,H*(.705-.09*f-.071*f*f));c.scale(H*.29,H*.29);c.rotate(.05+f*.56)
   c.globalAlpha=1-sm((t-.68)/.145)
   c.beginPath();c.moveTo(.9,-.73);c.lineTo(1.4,-3.7);c.lineTo(2.4,-3.6);c.lineTo(1.68,-.67);c.closePath()
   c.fillStyle=grad(c,-2,-.7,'#0b1624','#203043','#020e21');c.fill();
   for(let j=0;j<2;j++)line(c,1.08,-1.2+j*.1,1.72,-.88+j*.1,tint,.046)
   c.fillStyle=grad(c,-.72,.13,'#091021','#253549','#081425','#040812')
   const boot=new Path2D('M-.07 -.11 Q-.09 -.26 .14 -.32 Q.49 -.38 .87 -.84 L1.13 -1.34 L1.91 -.86 L1.66 -.57 Q1.67 -.19 1.46 -.075 Q.96 .05 .46 .09 Q-.085 .18 -.07 -.11Z')
   c.fill(boot);c.strokeStyle='#587084';c.lineWidth=.009;c.stroke(boot)
   c.save();c.clip(boot)
   for(let j=0;j<38;j++)line(c,j*.046,-.71,.22+j*.046,.13,'#a6c8dc26',.008)
   for(let j=0;j<6;j++){line(c,.22+j*.085,-.37-j*.046,.32+j*.085,-.24-j*.056,'#000617',.05);line(c,.22+j*.085,-.37-j*.046,.32+j*.085,-.24-j*.056,'#385268',.012)}
   for(let j=0;j<3;j++)line(c,.51+j*.145,-.1,.83+j*.145,-.35,tint,.046)
   c.restore()
   c.strokeStyle=tint;c.lineWidth=.025;c.beginPath();c.moveTo(-.065,-.05);c.bezierCurveTo(-.055,.21,.48,.08,1.48,-.075);c.stroke()
   for(let j=0;j<5;j++){let a=.09+j*.28;c.fillStyle='#061018';c.fillRect(a,.094-.092*a,.085,.092);c.fillStyle=tint;c.fillRect(a,.164-.092*a,.085,.016)}
   c.restore()
  }
  if(hit>0){
   c.save();c.globalCompositeOperation='lighter'
   halo(c,x,y,R*7,tint,Math.exp(-hit*8)*.4)
   for(let [a,b,r,d] of dust){let l=H*hit*(.05+.63*r),xx=x+cos(a*tau)*l,yy=y+sin(a*tau)*l+hit*hit*H*.16;c.globalAlpha=clamp(1-hit*1.8)*d;line(c,xx,yy,xx+cos(a*tau)*r*H*.012,yy+sin(a*tau)*r*H*.012,r>.45?'#fff':tint,1+r*1.3)}
   c.restore()
  }
c.fillStyle=v;c.fillRect(0,0,W,H)
  c.globalAlpha=.28;c.fillStyle=noise;c.fillRect(0,0,W,H);c.globalAlpha=1
  }else if(t<4.02){
   const time=t-2.43,after=Math.max(0,time),travel=clamp(1+time/.29),burst=after>0?(1-Math.exp(-after*23))*Math.exp(-after*2.85):0;
   const px=W*.5+H*(.225*(1-travel)-.052*burst-.016),py=H*(.446+.22*(1-travel)**2+.2*after**1.6)
   const kickShake=H*.013*sin(after*68)*Math.exp(-after*9)
   c.fillStyle='#000c1e';c.fillRect(0,0,W,H)
   c.save();c.translate(kickShake*.45,kickShake)
   c.drawImage(reverse.canvas,W*.5-H*1.05,-H*.04,H*2.1,H*1.22)
   c.restore()
   c.fillStyle='#00081c59';c.fillRect(0,0,W,H)
   halo(c,W*.55,H*.4,H*.64,'#489fe7',.26)
   const radius=H*(.036+.088*travel**2.6+.113*burst-.062*sm(after/.92))
   const bend=after>0?1-Math.exp(-after*40):0
   // Wrap the net over the leading hemisphere. Ripples move out from contact.
   function point(i,j){
    let xx=i*.081+.008,yy=j*.081-.014,dx=xx+.016,dy=yy+.054;
    const d=Math.hypot(dx,dy),wave=.19*sin(37*d-23*after)*Math.exp(-d*3-after*2.1)*bend
    const z=1.14*burst*Math.exp(-d*d*9)+wave
    return [W*.5+H*(xx+dx*z-.044*burst*Math.exp(-d*d*20)+.009*sin(4*yy+1.3*t))+kickShake,H*(.5+yy+dy*z+.18*burst*after*Math.exp(-d*d*20)+.007*cos(xx*5+t))+kickShake]
   }
   const grid=[];
   for(let i=-14;i<=14;i++){let a=[];for(let j=-8;j<=8;j++)a.push(point(i,j));grid.push(a)}
   function mesh(color,weight){
    c.beginPath()
    for(const row of grid){c.moveTo(...row[0]);for(let n=1;n<row.length;n++)c.lineTo(...row[n])}
    for(let j=0;j<17;j++){c.moveTo(...grid[0][j]);for(let n=1;n<grid.length;n++)c.lineTo(...grid[n][j])}
    c.lineJoin='round';c.strokeStyle=color;c.lineWidth=weight*H;c.stroke()
   }
   ball(px,py,radius,-14.5-(time<0?time*8:1.4*(1-Math.exp(-after*5))))
   c.save();c.translate(H*.003,H*.004);mesh('#010917a0',.0044);c.restore()
   mesh('#88aebc',.0034);mesh('#efffff',.00145);
   for(const row of grid)for(const p of row)circle(c,...p,H*.0029,'#b1d1df')
   if(time>0){
    c.save();c.globalCompositeOperation='lighter'
    halo(c,px,py,H*.54,tint,.45*Math.exp(-after*7))
    for(const [a,b,d,r] of dust){
     let l=H*(.095+after*(.16+d*1.45)),xx=px+cos(tau*a)*l,yy=py+sin(tau*a)*l+after*after*H*.18
     c.globalAlpha=clamp(1-after*1.36)*r
     circle(c,xx,yy,H*.003*d,r>.4?'#fff':tint)
    }
    c.restore()
   }
   c.fillStyle=v;c.fillRect(0,0,W,H)
  }
  const fade=sm((t-2.94)/1.08)
  if(fade>0){
   c.fillStyle='rgba(3,14,31,'+fade+')';c.fillRect(0,0,W,H)
   halo(c,W/2,H*.5,H*.46,tint,fade*.26)
   c.save();c.globalAlpha=sm((t-3.12)/1.05)
   const width=Math.min(W*.73,H*.6)
   c.shadowColor=tint+'88';c.shadowBlur=H*.05
   const scale=width/Math.max(logo.naturalWidth,logo.naturalHeight)
   const lw=logo.naturalWidth*scale,lh=logo.naturalHeight*scale
   c.drawImage(logo,(W-lw)/2,(H-lh)/2,lw,lh)
   c.restore()
  }
 }
}
}
})();