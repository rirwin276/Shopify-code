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
function colors(img,base='#24dace',alt='#ffba32'){
 const c=document.createElement('canvas');c.width=c.height=72
 const g=c.getContext('2d',{willReadFrequently:true})
 try{
 g.drawImage(img,0,0,72,72)
 const data=g.getImageData(0,0,72,72).data,bins=new Map
 for(let i=0;i<data.length;i+=4){
 let [r,b,d,a]=data.subarray(i,i+4),v=Math.max(r,b,d),s=v-Math.min(r,b,d)
 if(a<195||v<32||s<(v<110?24:48))continue
 let k=(r>>5)*64+(b>>5)*8+(d>>5),q=bins.get(k)||[0,0,0,0,0]
 q[0]+=r;q[1]+=b;q[2]+=d;q[3]++;q[4]+=s*Math.sqrt(v);bins.set(k,q)
 }
 let list=[...bins.values()].sort((a,b)=>b[4]-a[4]).map(q=>q.slice(0,3).map(x=>Math.round(x/q[3])))
 if(!list.length)return [base,alt]
 let first=list[0],second=list.find(q=>Math.hypot(...q.map((x,i)=>x-first[i]))>145)
 function hex(v){return '#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')}
 return [hex(first),second?hex(second):alt]
 }catch{return [base,alt]}
}
function entrance(canvas,img,sport,base,alt){
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height,S=Math.min(W,H),w=W/S*1000,h=H/S*1000,X=w/2,Y=h*.49
 let [A,B]=colors(img,base,alt)
 if(parseInt(A.slice(1,3),16)+parseInt(A.slice(3,5),16)+parseInt(A.slice(5),16)<235)[A,B]=[B,A]
 const {sin,cos,PI,pow,abs,max,min}=Math,cl=x=>min(1,max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,u)=>a+(b-a)*u
 let seed=666,rand=()=> (seed=seed*16807%2147483647)/2147483647,noise=Array.from({length:2200},()=>[rand(),rand(),rand(),rand()])
 const ice=sport==='hockey',track=sport==='track',soft=sport==='softball'
 function rect(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b)}
 function dot(x,y,r,c,ry=r){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,2*PI);g.fill()}
 function line(x,y,a,b,c,l=2){g.strokeStyle=c;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 function grad(y,t,...cs){let v=g.createLinearGradient(0,y,0,t);cs.forEach((c,i)=>v.addColorStop(i/(cs.length-1),c));return v}
 function glow(x,y,r,c,o){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c+'00');g.save();g.globalAlpha*=o;g.globalCompositeOperation='lighter';rect(x-r,y-r,2*r,2*r,v);g.restore()}
 function poly(c,...pts){g.fillStyle=c;g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()}
 function stadium(t){
 rect(0,0,w,h,grad(0,Y,'#020714','#09213c','#205070'))
 glow(X,Y-180,630,A,.23)
 for(let k=-1;k<=1;k+=2){
 let x=X+k*w*.355,y=Y-355
 g.save();g.translate(x,y);g.rotate(.16*k)
 poly(grad(0,460,'#e1faff23','#b7eaff00'),-91,0,91,0,270-k*275,460,-280-k*275,460)
 rect(-103,-40,206,82,'#020915')
 for(let i=-5;i<=5;i++)for(let j=-1;j<=1;j++)dot(i*18,j*20,6,'#ffffff')
 glow(0,0,172,'#a6e0ff',.75);g.restore()
 }
 for(let j=0;j<3;j++){
 let y=Y-211+j*65
 rect(0,y,w,66,grad(y,y+64,'#000917','#143355'))
 for(let [a,b,c,d] of noise.slice(j*470,j*470+470))rect(w*a,y+5+b*49,1+c*4,2+d*4,d>.88?A:d<.1?B:'#e1ecff48')
 rect(0,y+51,w,9,j===2?A:j===1?B:'#091427')
 for(let i=0;i<w;i+=90)rect(i,y+53,54,3,'#ffffff74')
 }
 for(let i=0;i<w;i+=72)rect(i,Y-24,3,26,'#d9faff68')
 }
 function rink(t){
 const p=ease((t-.06)/2.64)
 rect(0,Y-16,w,46,'#e0eff9');rect(0,Y+23,w,8,'#f8ba41')
 rect(0,Y+30,w,h,grad(Y+30,h,'#e9fcff','#9cc1d7','#334864'))
 for(let [a,b,c,d] of noise){let y=Y+31+b*b*(h-Y);line(w*a,y,w*a+(c-.5)*112,y+d*11,'#f6ffff44',.5+b)}
 dot(X,Y+58,298,'#70bbda',70);dot(X,Y+58,298,'#de3a36',3)
 dot(X,Y+285,610,'#aa282e',72);dot(X,Y+285,600,'#abccd9',66)
 g.save();g.translate(X,Y+60);g.scale(.82+.38*p,.82+.38*p)
 let hit=ease((t-2.32)/.08)*(1-ease((t-2.4)/.48)),bend=hit*55
 rect(-216,-267,432,267,'#0b223c8f')
 for(let i=-210;i<=210;i+=14){let x=i+bend*cos(i/134);line(i,-265,x,-122,'#f2ffff9c',1.4);line(x,-122,i,0,'#f2ffff9c',1.4)}
 for(let i=0;i<265;i+=12)line(-215,-i,215,-i,'#f2ffff9c',1.4)
 g.lineJoin='round';g.lineCap='round'
 for(let [c,l] of [['#731523',22],['#f32a33',15],['#ff896e',4]]){g.beginPath();g.moveTo(-220,0);g.lineTo(-220,-262);g.lineTo(220,-262);g.lineTo(220,0);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
 g.restore()
 let z=cl((t-1.26)/1.08)**1.8,r=140/(1+7*z),y=Y+53+(.32*h+40)*(1-z)/(1+5*z)-173*z+135*ease((t-2.37)/.5),x=X-155+260*z+45*sin(3*t)*(1-z)
 dot(x,y+35+r*.18,r*1.15,'#0e1c3960',r*.29)
 rect(x-r,y-r*.38,r*2,r*.38,'#070c15');dot(x,y,r,'#050711',.32*r);dot(x,y-r*.38,r,'#283749',r*.32);dot(x,y-r*.4,r*.9,'#0b1521',r*.28)
 for(let i=0;i<24;i++){let a=i*PI/12+t*8;dot(x+cos(a)*r*.73,y-r*.41+sin(a)*r*.22,r*.024,'#788399')}
 if(t>2.31){glow(X,Y-220,530,'#ff2d11',.7*abs(sin(12*(t-2.31))));glow(X,Y-279,110,'#ff2304',1)}
 }
 function ball(t){
 rect(0,Y,w,h,grad(Y,h,'#22805d','#0b413c','#041e26'))
 for(let i=-12;i<12;i+=2)poly('#ceffb512',X+i*56,Y,X+(i+1)*56,Y,X+(i+1)*292,h,X+i*292,h)
 let bottom=Y+h*.31
 poly(grad(Y,bottom,'#904126','#d1884a','#743a22'),X,Y+8,w+170,bottom-100,X,h+300,-170,bottom-100)
 for(let [a,b,c,d] of noise){let y=b*b*(h-Y);if(abs(a*w-X)<y*2)dot(a*w,Y+y,.4+c*1.6,'#ffe2c533')}
 for(let k of [-1,1])line(X,bottom,X+k*w,Y+48,'#fff8df',9)
 poly('#fff4dc',X-100,bottom-46,X+100,bottom-46,X+100,bottom-12,X,bottom+30,X-100,bottom-12)
 let u=cl((t-.15)/2.72),z=1/(1+10*(1-u)**2),r=23+z*319
 let x=X+(soft?1:-1)*w*(.41-u*.49),y=Y+(soft?(.31*h-65)*(1-ease((u-.29)/.62))-sin(u*PI)*180+70:-210*sin(PI*u)-40)
 if(soft){
  const a=ease((t-.15)/1.07),b=ease((t-1.22)/1.52)
  x=X+w*(.38-.45*a+.09*b);r=50+a*54+245*b
  y=bottom-106-(1-a)*255-325*sin(b*2.13)
  let q=cl((t-1.15)/1.4)
  if(q>0){
   for(let [m,n,k,d] of noise.slice(0,410)){
    let xx=X-.07*w+(m-.5)*q*1450,yy=bottom-670*q*n+740*q*q
    if(yy>bottom)continue
    g.globalAlpha=(1-q)*d;dot(xx,yy,1+k*7,k<.4?'#f4c474':'#cd7949')
   }
   g.globalAlpha=1
  }
 }
 dot(x,bottom,r*.95,'#140e16a8',r*.15)
 g.save();g.translate(x,y);g.rotate((soft?1:-1)*u*6.4);g.scale(r,r)
 let v=g.createRadialGradient(-.37,-.47,.04,0,0,1)
 ;(soft?['#ffffcf','#edff32','#dfef00','#af9106','#5e4500']:['#ffffff','#fff4de','#e6d9c8','#8f8790','#263146']).forEach((c,i)=>v.addColorStop(i/4,c))
 dot(0,0,1,v)
 for(let [a,b,c] of noise){let x=a*2-1,y=b*2-1;if(x*x+y*y<.98)dot(x,y,.001+c*.004,'#4029002c')}
 let spin=(soft?-1:1)*(1.51+.32*sin(t*4))
 for(let j=0;j<260;j++){
 let a=j*PI/130,phi=.83*cos(2*a),u=cos(phi)*cos(a),b=cos(phi)*sin(a),d=sin(phi)
 let x=u*cos(spin)+d*sin(spin),z=d*cos(spin)-u*sin(spin)
 if(z<0)continue
 let dx=-sin(a)*cos(phi)*cos(spin)+(-1.66*sin(2*a))*(cos(phi)*sin(spin)-sin(phi)*cos(a)*cos(spin)),dy=cos(phi)*cos(a)-(-1.66*sin(2*a))*sin(phi)*sin(a)
 line(x,b,x+dx*.026,b+dy*.026,'#8b1b28',.016)
 if(j%4===0)for(let k of [-1,1])line(x,b,x+.026*dx+k*dy*.048*z,b+.026*dy-k*dx*.048*z,soft?'#d41356':'#c21326',.019)
 }
 g.restore()
 }
 function run(t){
 let u=cl((t-.62)/2.4),speed=u**2*16
 rect(0,Y,w,h,grad(Y,h,'#652637','#ce5037','#572035'))
 for(let j=-6;j<=6;j++){let a=j+.5;line(X+a*30,Y,X+a*785,h,'#ffe9cd',6)}
 for(let i=1;i<=17;i++){
 let p=1/(1+(i-speed%1)*.6);rect(0,Y+(h-Y)*p,w,p*5,'#ffdcc88c')
 }
 for(let j=-2;j<=2;j++){
 let p=1/(1+max(0,6-speed)*.52),y=Y+p*(h-Y)*.88
 if(speed>6)p=1+(speed-6)*.5
 g.save();g.translate(X+j*p*600,Y+p*(h-Y)*.8);g.scale(p,p*.62);g.fillStyle='white';g.font='italic 900 240px sans-serif';g.textAlign='center';g.fillText(j+4,0,0);g.restore()
 }
 for(let j=-1;j<=1;j++){let x=X+j*119,y=Y-290,c=t>.81?'#59ffb6':t>.16*(j+1)?'#ff472f':'#361719';dot(x,y,57,'#061523');dot(x,y,39,c);glow(x,y,110,c,.65)}
 let scale=1/(1+max(0,10-speed)*.46),y=Y-113*scale
 if(speed<10){for(let j of [-1,1])rect(X+440*scale*j-5,Y-309*scale,10,450*scale,'#e9feff')}
 let open=ease((speed-10)/2)
 for(let j of [-1,1])for(let i=0;i<80;i++){let a=i/80,x=X+j*(a*441*scale+open*w*.6),b=y+scale*(sin(a*5+t*7)*11+open*180*sin(a*9));rect(x,b,j*(7*scale+2),72*scale,A);rect(x,b+6*scale,j*(7*scale+2),4*scale,'white')}
 }
 return t=>{
 g.setTransform(S/1000,0,0,S/1000,0,0);g.globalAlpha=1
 g.save();g.translate(X,Y);let zoom=1+.12*ease(t/2.8);g.scale(zoom,zoom);g.translate(-X,-Y)
 stadium(t);if(ice)rink(t);else if(track)run(t);else ball(t);g.restore()
 let time=t-(ice?2.35:track?2.51:2.69),q=ease(time/.72)
 rect(0,0,w,h,'rgba(3,12,26,'+q*.96+')')
 glow(X,Y,690,A,.24*q);glow(X,Y+100,500,B,.27*q)
 if(time>0){
 let flash=.56*pow(1-cl(time/.52),3)
 glow(X,Y,1360,'#eafaff',flash)
 for(let [a,b,c,d] of noise.slice(0,330)){
 let dist=(.09+b**2)*970*(1-Math.exp(-2*time)),x=X+cos(a*6.28)*dist,y=Y+sin(a*6.28)*dist+time*time*45
 g.globalAlpha=cl(1.4-time*.56)*d;line(x,y,x+cos(a*6.28)*c*42*flash,y+sin(a*6.28)*c*42*flash,c>.5?A:'#fff',2+4*d)
 }
 g.globalAlpha=ease((time-.15)/.72);let f=735/max(img.naturalWidth,img.naturalHeight),a=img.naturalWidth*f,b=img.naturalHeight*f
 g.shadowColor='#030a1e';g.shadowBlur=22;g.drawImage(img,X-a/2,Y-b/2,a,b);g.shadowBlur=0;g.globalAlpha=1
 }
 }
}

function makePitch(canvas,logo,tint){
 if(['hockey','baseball','softball','track'].includes(hero.dataset.clubSport))return entrance(canvas,logo,hero.dataset.clubSport,tint,hero.dataset.poolAccent);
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