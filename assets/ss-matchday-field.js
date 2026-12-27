(()=>{
'use strict';
const preview=document.currentScript?.hasAttribute('data-sport-preview');
if(preview){
 const editor=document.querySelector('[data-ss-a3]');
 editor?.addEventListener('club-intro',e=>{
  if(e.detail?.kind!=='field')return;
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
const background=hero.ownerDocument.querySelector('[data-ss-venue]')
function startReady(){
 if(!background||background.complete)return ready()
 let started=false
 const begin=()=>{if(!started){started=true;ready()}}
 background.addEventListener('load',begin,{once:true})
 background.addEventListener('error',begin,{once:true})
 setTimeout(begin,700)
}
if(logo.complete)startReady();else logo.addEventListener('load',startReady,{once:true});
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
function entrance(canvas,img,sport,base,alt,venue){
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
 const white='#fffef4',tau=PI*2, sky='#c2edff',m=Y-23
 function save(x,y,rot=0,s=1){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s)}
 function streak(x,y,l,c,o){g.save();g.globalAlpha*=o;g.globalCompositeOperation='lighter';const v=g.createLinearGradient(x-l,y,x+l,y);v.addColorStop(0,c+'00');v.addColorStop(.5,c);v.addColorStop(1,c+'00');rect(x-l,y-1,l*2,2,v);rect(x-l*.55,y-4,l*1.1,8,v);g.restore()}
 const ballSurface=document.createElement('canvas');ballSurface.width=ballSurface.height=660
 if(!ice&&!track){
 let q=ballSurface.getContext('2d'),v=q.createRadialGradient(222,144,5,330,330,334)
 ;(soft?['#ffffe1','#faff42','#dbfc03','#ada203','#625321','#f5d442']:['#fffef2','#fff5e1','#dfccae','#977b6d','#342b36','#ffd997']).forEach((a,i)=>v.addColorStop([0,.32,.62,.81,.965,1][i],a))
 q.fillStyle=v;q.beginPath();q.arc(330,330,329,0,tau);q.fill()
 const im=q.getImageData(0,0,660,660),buf=im.data
 for(let i=0;i<buf.length;i+=4){let n=(rand()-.5)*33;for(let j=0;j<3;j++)buf[i+j]+=n}
 q.putImageData(im,0,0)
 }
 function baseball(x,y,r,t){
 save(x,y,0,r/330);g.drawImage(ballSurface,-330,-330);g.rotate(t*.68+.4)
 g.beginPath();g.arc(0,0,329,0,tau);g.clip()
 const c=cos(t),s=sin(t),p=cos(.51+t*.44),q=sin(.51+t*.44)
 function seam(a){
 let u=.75*cos(a)+.25*cos(3*a),v=.75*sin(a)-.25*sin(3*a),z=.8660254*sin(2*a)
 let l=u*c-z*s,k=u*s+z*c
 return [l*330,(v*p-k*q)*330,v*q+k*p]
 }
 g.lineCap='round'
 for(let j=0;j<108;j++){
 let a=j*tau/108,[x0,y0,z]=seam(a),[x1,y1]=seam(a+tau/108)
 if(z<-.03)continue
 let u=x1-x0,v=y1-y0,len=Math.hypot(u,v)||1,b=21*z/len
 line(x0,y0,x1,y1,'#7f302c80',7);line(x0+1,y0+4,x1+1,y1+4,'#fffcd685',2)
 for(let k of [-1,1]){
 let ex=x0+.43*u+k*v*b,ey=y0+.43*v-k*u*b
 dot(ex,ey,4,'#47111d',3)
 line(x0,y0+2,ex,ey+2,'#390d18a0',6);line(x0,y0,ex,ey,soft?'#ef0850':'#b62023',4.5);line(x0-1,y0-1,ex-1,ey-1,'#ffa582',1.35)
 }
 }
 if(soft){
   g.rotate(-t*.53)
   g.save();g.globalAlpha=.93;g.drawImage(img,-149,-145,298,290);g.restore()
 }
 g.restore()
 }
 function bat(x,y,angle){
 save(x,y,angle)
 const shape=()=>{g.beginPath();g.moveTo(-960,-17);g.bezierCurveTo(-435,-15,-360,-67,119,-67);g.quadraticCurveTo(160,-66,160,0);g.quadraticCurveTo(160,65,119,67);g.bezierCurveTo(-360,67,-435,15,-960,17);g.closePath()}
 shape();g.fillStyle=grad(-67,67,'#fff3bb','#d9a15e','#f6c07b','#ad662b','#542812','#32170b','#e09149');g.fill();g.clip()
 for(let [a,b,c] of noise.slice(0,170)){let y=b*135-67;line(-810*a,y,160*c,y+c*6,'#44160440',c*1.8)}
 for(let i of [-375,-351,-327])rect(i,-54,10,108,'#141222')
 rect(-249,-70,347,140,'#141322cc')
 for(let i of [-249,-238,86,97])rect(i,-69,5,138,A)
 g.drawImage(img,-139,-60,127,120)
 dot(135,0,20,'#56290d',60);dot(138,-4,15,'#2b140b',50)
 g.restore()
 }
 function burst(t,x,y,type,amplitude=1){
 if(t<0||t>1.68)return
 g.save()
 for(let [a,b,c,d] of noise.slice(0,395)){
 const theta=tau*a,v=(180+b*b*1610)*amplitude,drag=3.5-c*2,dt=(1-Math.exp(-drag*t))/drag
 let vx=cos(theta)*v,vy=(type==='dirt'?-abs(sin(theta)):sin(theta))*v,px=x+vx*dt,py=y+vy*dt+(type==='dirt'?660:200)*t*t
 if(type==='dirt'&&py>y+12)continue
 let color=type==='dirt'?(c<.4?'#803612':c<.86?'#fcad5c':'#ffe2a9'):type==='ice'?(c<.6?white:'#89eaff'):c<.53?A:c<.8?'#ffad4b':white
 g.globalAlpha=cl((1.37-t)*1.6)*(.3+.69*d)
 let j=.048*Math.exp(-drag*t)
 line(px,py,px-vx*j,py-vy*j,color,1.5+4*c*c)
 if(d>.87)poly(color,px,py,px+6,py-8*b,px-13*c,py-5)
 }
 g.restore()
 }
 function rush(t,intensity){
 g.save();g.globalCompositeOperation='lighter'
 for(let [a,b,c,d] of noise.slice(0,160)){
 let u=(b+t*(.8+c))%1,z=.08+u*u*.93,dx=cos(a*tau)*w,dy=sin(a*tau)*h
 g.globalAlpha=intensity*.56*d*u
 line(X+z*dx,Y+z*dy,X+(z+u*.24)*dx,Y+(z+.24*u)*dy,c>.5?A:sky,1+4*d)
 }
 g.restore()
 }
 function pitch(t){
 let u=cl((t-.1)/1.82),s=cl((t-1.92)/1.23),k=1/(1+17*(1-u)**2)
 let x=X+242*(1-u)-42,y=m-245*sin(PI*u)+94*k,r=17+138*k
 if(s>0){r=155/(1+s*s*135);x+=s*150;y-=h*.58*(1-(1-s)**3)}
 if(t<2.39){let ang=-.42+.26*ease((t-1.47)/.45)+.22*s-1.4*ease(s/.36)
 bat(X+80-140*ease((t-1.45)/.47)+1200*ease(s/.38),m+530-223*ease((t-1.35)/.57)-1500*ease(s/.37),ang)}
 if(s<.85)baseball(x,y,r,t*6.8+2)
 burst(t-1.91,X-32,m+219,'fire')
 if(t>1.94&&t<2.9){glow(x,y,46,A,.75);streak(x,y,100,A,.6)}
 rush(t,.53*ease((t-1.4)/.5)*(1-ease(s*2)))
 for(let j=0;j<3;j++)burst(t-2.54-.19*j,X+(j-1)*271,Y-388+j%2*152,'fire',.6)
 }
 function fastpitch(t){
 let u=cl(t/1.17),v=cl((t-1.17)/1.94),r=44+u*u*74+v*v*327,x=X+(1-u)*w*.46-88+v*111,y=m+327*u**2-410*sin(v*2.64)-75*(1-u)
 if(v<.91)dot(x,m+455,135+v*135,'#33120885',23)
 burst(t-1.1,X-80,m+441,'dirt',1.47)
 if(t>1.17){
 for(let [a,b,c,d] of noise.slice(0,80)){
 let l=cl((t-1.17)*1.8)*d,dx=sin(a*tau)*r*.76,dy=cos(a*tau)*r*.47
 g.save();g.globalAlpha=.35*b*l;line(x+dx,y+dy,x+dx-200*l,y+dy+650*l,c>.6?A:B,9*b);g.restore()
 }}
 baseball(x,y,r,t*5-3*ease(v));rush(t,v*.68)
 }
 function puck(x,y,r,t){
 save(x,y,0,r/150);dot(0,26,162,'#0d1a2f7a',44)
 g.fillStyle=grad(-49,42,'#1b2538','#030813','#192233','#010205');g.beginPath();g.ellipse(0,0,150,38,0,0,PI);g.lineTo(-150,-67);g.lineTo(150,-67);g.fill()
 for(let j=0;j<80;j++){let a=j/80*PI;let xx=cos(a)*149,yy=sin(a)*37;line(xx,yy-62,xx-6,yy-5,j%2?'#53627255':'#010614',1.9)}
 dot(0,-67,150,'#8cb0bf',38);dot(0,-65,149,'#111927',37);dot(0,-65,136,'#020712',34)
 save(0,-65);g.scale(1,.25);g.rotate(.55*sin(t*4)+4*max(t-1.45,0));g.drawImage(img,-121,-121,242,242);g.restore();g.restore()
 }
 function slap(t){
 let sizeIce=max(w,h),z=ease((t-1.43)/1.47),s=.57+1.24*z,x=X+110-178*ease(t/1.4)+218*z,y=m+h*.325-z*(h*.325+164-sizeIce*.135)
 save(X,m+sizeIce*.135+130*z,0,s)
 let flex=56*sin((t-2.84)*11)*Math.exp(-4*max(0,t-2.84))*(t>2.84?1:0)
 rect(-219,-271,438,271,'#08243b75')
 for(let j=-250;j<230;j+=13)for(let v of [-1,1]){g.save();g.beginPath();g.rect(-219,-271,438,271);g.clip();line(j-135*v,-271,j+flex,-138,'#fffceb99',1.7);line(j+flex,-138,j+135*v,0,'#ffffffaa',1.7);g.restore()}
 g.lineJoin='round'
 for(let [c,l] of [['#6d1519',23],['#eb1826',17],['#ffaf84',3]]){g.beginPath();g.moveTo(-222,0);g.lineTo(-222,-270);g.lineTo(222,-270);g.lineTo(222,0);g.strokeStyle=c;g.lineWidth=l;g.stroke()}
 g.restore()
 if(t<1.94){
 const swing=ease((t-.82)/.62),follow=ease((t-1.43)/.47)
 const bladeX=X+48-160*swing+follow*(w*.54+460), bladeY=m+h*.325+min(176,h*.15)*(1-swing)-272*follow
 save(bladeX,bladeY,.06*(1-swing)-.34*follow,.97-.34*follow)
 dot(-83,17,213,'#00152844',18)
 // Lower carbon shaft, with its heel curving into a rockered blade.
 let shaft=new Path2D('M-875 -1110 L-831 -1110 L-248 -124 Q-228 -90 -192 -89 L106 -103 Q156 -104 155 -63 Q155 -12 119 -3 Q-40 22 -199 9 Q-244 7 -264 -32 Z')
 g.save();g.clip(shaft)
 rect(-885,-1112,1060,1140,grad(-195,15,'#0b1222','#343e48','#111820','#00060b'))
 for(let i=-10;i<230;i++){
 let y=-i*5,x=-230-i*2.84
 line(x-53,y,x+52,y-15,i%2?'#6c798544':'#00000070',2.7)
 }
 line(-850,-1090,-260,-89,'#526672',10);line(-860,-1090,-264,-80,'#071117',8)
 for(let k of [0,1,2])line(-573-k*56,-698-k*99,-403-k*53,-419-k*98,k===1?white:A,k===1?5:12)
 line(-557,-602,-270,-95,'#ffffff61',3)
 for(let i=0;i<74;i++)line(-270+i*6,15,-240+i*6,-101,i%2?'#75889a24':'#00000056',3)
 // Overlapping cloth wraps, fine fibers and ice scuffs.
 for(let i=0;i<13;i++){
 let x=-145+i*25
 poly(grad(-104,12,'#eff4f6','#d2d6d2','#8b949c','#494f59'),x,-113,x+28,-113,x+8,18,x-20,18)
 line(x,-112,x-19,18,'#39444d99',1.8);line(x+1,-110,x-18,17,'#fff9',1)
 }
 for(let [a,b,c] of noise.slice(0,560))line(-144+a*310,b*110-100,-143+a*310+15*c,b*110-102,c>.45?'#17253440':'#ffffff45',1.1)
 g.restore();g.strokeStyle='#060e19';g.lineWidth=4;g.stroke(shaft)
 line(-226,-86,104,-102,'#effaff9c',2)
 g.restore()
 }
 puck(x,y,158-133*z,t);burst(t-1.41,X-70,m+h*.335,'ice',1.6);rush(t,1.1*sin(PI*z))
 if(t>2.83){glow(X,m-300,480,'#ff1302',.62);burst(t-2.83,x,y,'ice',1.46)}
 }
 function sprint(t){
 const u=cl((t-.82)/2.12),travel=24*u*u,y=Y-.004*h
 if(t<1.55){
 let p=1+pow(cl((t-.84)/.7),2)*4
 save(X,y,0,p)
 rect(-35,159,70,660,grad(159,800,'#1e1824','#605252','#112237'))
 for(let j=0;j<15;j++)rect(-19,188+j*42,38,11,'#0a1021')
 for(let k of [-1,1]){
 let o=380+92*k
 poly('#162437',0,o,208*k,o,249*k,o-14,0,o-28)
 poly('#c4c3bb',49*k,o,232*k,o,195*k,o-173,66*k,o-173)
 poly(A,58*k,o-9,223*k,o-9,189*k,o-161,71*k,o-161)
 for(let i=0;i<11;i++)line((67+i)*k,o-18-i*13,(213-i*2.3)*k,o-18-i*13,'#08131f90',6)
 }
 g.restore()
 }
 if(t<1.23){
 g.save();g.globalAlpha=1-ease((t-.84)/.38)
 for(let j=-1;j<=1;j++){let x=X+j*99,r=y-225,c=t>.78?'#47ffbc':t>.20*(j+1)?'#ff271d':'#382033'
 dot(x,r,42,'#090f1a');dot(x,r,31,'#343643');dot(x,r,28,c);glow(x,r,93,c,.84)}
 g.restore()}
 for(let j=1;j<=12;j++){
 let q=1/((j-travel%1)*.57+.46)
 if(t>.86){rect(0,y+q*h*.34,w,q*6,'#ffe6c956');for(let k of [-1,1])line(X+k*w*.39*q,y+q*h*.34,X+k*w*.45*q,y+q*h*.395,'#fff8d9b5',q*7)}
 }
 let z=.075+.925*ease((t-1.39)/1.29),cut=ease((travel-21)/3)
 if(t>2.91)cut=1
 g.save();g.globalAlpha=1-ease((t-2.91)/.24)
 for(let side of [-1,1]){
 for(let i=0;i<116;i++){
 let a=i/115,x=X+side*(a*w*.52+cut*w*.55),b=y-(215+18*cos(5*a+7*t))*z+cut*187*sin(a*14+side+t*13)
 rect(x,b,side*(w/216+2),157*z,A);rect(x,b+12*z,side*(w/216+2),6*z,white);rect(x,b+139*z,side*(w/216+2),6*z,white)
 
 }
 for(let f of [.14,.43,.72]){
 let x=X+side*(f*w*.52+cut*w*.55),b=y-(215+18*cos(5*f+7*t))*z+cut*187*sin(f*14+side+t*13)
 g.drawImage(img,x-60*z,b+18*z,120*z,120*z)
 }
 }
 g.restore();rush(t,ease(u*2));burst(t-2.8,X,Y-90,'fire',2)
 }
 function stamp(x,y,r){
 const k=r*2/max(img.naturalWidth,img.naturalHeight)
 g.drawImage(img,x-img.naturalWidth*k/2,y-img.naturalHeight*k/2,img.naturalWidth*k,img.naturalHeight*k)
 }
 function sphere(x,y,r,light,middle,dark){
 const v=g.createRadialGradient(x-r*.45,y-r*.52,r*.02,x,y,r)
 ;[light,middle,dark].forEach((c,i)=>v.addColorStop([0,.58,1][i],c))
 dot(x,y,r,v)
 }
 function gameball(t,x,y,r,kind){
 save(x,y,t*(kind==='football'?4.7:2.12),r/150)
 if(kind==='football')g.scale(1.55,.94)
 const brown=kind==='football',orange=kind==='basketball',fuzz=kind==='tennis'
 sphere(0,0,150,...(brown?['#eb995b','#853817','#200d0a']:orange?['#ffb657','#dd570a','#481205']:fuzz?['#ffffbe','#dafa22','#6a9319']:['#fff','#ebeeee','#73838c']))
 g.save();g.beginPath();g.arc(0,0,150,0,tau);g.clip()
 if(brown||orange||fuzz)for(let [a,b,c] of noise.slice(0,1030))dot(300*a-150,300*b-150,1.4,c>.55?'#ffffff47':'#14060039')
 g.lineCap='round'
 if(brown){
 for(let j of [-1,1])rect(j*103-6,-160,12,320,'#ffffee')
 line(-108,-46,108,-46,'#2f130d',6);line(-54,-45,54,-45,white,7)
 for(let i=-49;i<=49;i+=14)line(i,-60,i,-30,white,5)
 stamp(0,41,54)
 }else if(orange||fuzz){
 for(let i of [-1,1]){g.strokeStyle=fuzz?white:'#31110b';g.lineWidth=fuzz?9:5;g.beginPath();g.moveTo(i*133,-114);g.bezierCurveTo(i*18,-38,i*18,38,i*133,114);g.stroke()}
 if(orange){line(0,-150,0,150,'#281610',5);line(-150,0,150,0,'#281610',5)}
 stamp(0,0,51)
 }else{
 for(let j=0;j<3;j++){
 g.rotate(tau/3)
 for(let i=0;i<3;i++){
 g.lineWidth=23;g.strokeStyle=[A,'#f3faff',B][i]
 g.beginPath();g.moveTo(-53+26*i,-160);g.quadraticCurveTo(90+24*i,-16,57+i*18,111);g.stroke()
 }}
 dot(0,0,62,white);stamp(0,0,55)
 }
 g.restore();g.restore()
 }
 function football(t){
 let u=cl((t-.25)/2.4),p=ease(u),x=X-250*(1-p),y=m+290*(1-p)-451*sin(u*PI*.91),r=185/(1+18*u*u)
 if(t<.55)dot(X-250,m+430,119,'#0008',25)
 gameball(t,x,y,r,'football')
 rush(t,.72*sin(PI*p))
 for(let j of [-1,1])burst(t-2.38,X+232*j,Y-240,'fire',.95)
 }
 function hoops(t){
 let u=cl((t-.28)/2.68),x=X+(1-u)*(-390+u*480),y=m-140+438*(1-u)-478*sin(PI*u)+1140*max(0,u-.77)
 let r=176-93*ease(u*1.6),q=sin(PI*cl((t-2.47)/.54)),rim=Y-107
 rect(X-276,rim-330,552,340,'#abcfea41')
 for(let [a,b] of [[276,330],[113,141]]){g.strokeStyle=white;g.lineWidth=10;g.strokeRect(X-a,rim-b,2*a,b+9)}
 rect(X-288,rim+5,576,23,B);rect(X-38,rim-21,76,28,'#a73114')
 dot(X,rim,143,'#6c1609',26);dot(X,rim,125,'#0a101f',14)
 if(t<2.96)gameball(t,x,y,r,'basketball')
 for(let j=-6;j<=6;j++)for(let k of [-1,1]){
 let a=j/6*1.5
 for(let i=0;i<6;i++){
 let d=i/6,f=(i+1)/6,rad=z=>138-66*z+41*q*z
 line(X+sin(a+k*d)*rad(d),rim+19*cos(a)+d*(166+68*q),X+sin(a+k*f)*rad(f),rim+19*cos(a)+f*(166+68*q),white,3)
 }}
 g.strokeStyle='#fb4d1b';g.lineWidth=13;g.beginPath();g.ellipse(X,rim,140,22,0,0,PI);g.stroke()
 burst(t-2.58,X,rim+68,'fire',.7)
 }
 function rally(t){
 let tennis=sport==='tennis',ny=m+(tennis?24:-68)
 for(let j=0;j<10;j++)line(0,ny+j*20,w,ny+j*20,'#0c192da8',2)
 for(let i=0;i<w;i+=21)line(i,ny,i,ny+180,'#0c192da8',2)
 rect(0,ny-9,w,16,white);rect(0,ny+177,w,9,A)
 let u=cl(t/2.85),v=cl((t-1.77)/1.08),x=X+(.39-u*.69)*w+v*v*w*.20,y=ny-40-270*sin(PI*min(1,u*1.55))+361*v*v,r=29+u*u*(tennis?110:222)
 if(tennis){
 y-=220*sin(v*PI);if(v>.76)y-=440*ease((v-.76)/.24)
 if(t>2.57)burst(t-2.57,x,ny+266,'dirt',.84)
 }else{
 y-=150*sin(PI*v);burst(t-1.61,x,ny-154,'fire',.55)
 }
 gameball(t,x,y,r,sport);rush(t,.68*v)
 }
 function lacrosse(t){
 let u=ease((t-.7)/1.28),v=ease((t-1.84)/1.14)
 save(X-207+246*u+780*v,m+148-185*u-566*v,-.43+.62*u+.68*v,1.25)
 rect(-18,140,36,900,'#222934');rect(-12,140,6,900,'#afb9c0')
 for(let j=-8;j<9;j++){
 line(16*j,-176,5*j,102,'#fffddd',3)
 line(-130+abs(j)*2,j*16-30,130-abs(j)*2,j*16-30,'#f2eedf',2)
 }
 g.lineJoin='round';g.strokeStyle=A;g.lineWidth=26;g.beginPath();g.moveTo(0,167)
 for(let i of [-1,1]){g.moveTo(0,167);g.bezierCurveTo(i*134,51,i*140,-105,i*140,-164);g.quadraticCurveTo(i*100,-194,0,-194);g.stroke()}
 rect(-33,140,66,122,B);stamp(0,193,31);g.restore()
 let x=X-207+246*u-30*v,y=m+140-185*u-120*sin(PI*v),r=69+299*v*v
 sphere(x,y,r,'#fff','#efeeea','#747784');stamp(x,y,r*.57);rush(t,v);burst(t-2.81,x,y,'fire')
 }
 function mat(t){
 let u=ease((t-.3)/1.78),v=ease((t-2.08)/.74)
 save(X,m+48,-.13*(1-u),.53+.53*u+.4*v)
 // Twin padded ear guards, vent cups, rivets, chin straps.
 for(let j of [-1,1]){
 save(j*(160+535*(1-u)),0,j*(.2+.7*(1-u)))
 for(let k of [-1,1]){
 let dx=-j*191,dy=k*232
 line(0,k*118,dx,dy,'#111a27',71);line(0,k*118,dx,dy,'#39425a',56)
 line(0,k*118,dx,dy,A,8)
 }
 dot(0,0,157,'#060b12',200);dot(0,0,145,A,188);dot(0,0,133,'#162837',176)
 for(let i=0;i<12;i++)dot(116*cos(i*PI/6),153*sin(i*PI/6),7,'#c7d9e3')
 sphere(0,0,105,'#8494ac',B,'#060d17');stamp(0,0,63)
 for(let k of [-1,1])for(let i=-2;i<=2;i++)dot(i*21,k*74,6,'#000')
 g.restore()}
 g.restore();burst(t-2.03,X,Y,'fire',1.44)
 }
 function trail(t){
 let u=cl(t/3.1),dist=u*u*17
 for(let j=12;j>=1;j--){
 let z=1/(.35+j-dist%1)
 for(let k of [-1,1]){
 let x=X+k*774*z,y=m+620*z
 line(x,y,x,y-910*z,'#332215',10*z)
 poly(j%2?A:B,x,y-907*z,x-360*k*z,y-824*z,x,y-690*z)
 if(z>.14)stamp(x-84*k*z,y-814*z,60*z)
 }}
 for(let [a,b,c,d] of noise.slice(0,128)){
 let z=(c+dist*.09)%1
 save(X+(a-.5)*z*w*1.7,m+(b-.5)*h*z*1.3,8*d+t*4,z*z+.05)
 poly(d<.4?'#d96c18':'#feb737',-21,0,-12,-9,0,-15,23,0,5,9,-6,8);line(-21,0,15,0,'#97481b',1);g.restore()
 }
 rush(t,u*.62);burst(t-2.8,X,m,'fire')
 }
 function green(t){
 let u=ease(t/2.85),y=m+416-386*u,x=X+245-450*u+205*u*u,r=141-120*u
 let hole=m+30
 dot(X,hole,48,'#eff7df',13);dot(X,hole,44,'#071918',10)
 rect(X-3,hole-390,6,389,'#eee')
 for(let j=0;j<148;j++){let a=hole-389+j*.2+8*sin(t*6+j*.055);rect(X+j,a,1.6,100-j*.29,A)}
 stamp(X+48,hole-334,37)
 if(t<2.81){
 dot(x+4,y+2,r*1.17,'#101b12aa',r*.31)
 save(x,y-r+60*ease((t-2.62)/.25),-u*7.2,r/140)
 sphere(0,0,140,white,'#ebefe9','#495761')
 for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){let x=i*16+j%2*8,y=j*16;if(x*x+y*y<17000){dot(x,y,6,'#34415940');dot(x,y+2,5,'#ffffff70')}}
 stamp(0,0,61);g.restore()}
 burst(t-2.78,X,hole,'fire',.8)
 }
 function spirit(t){
 let u=ease(t/.98)
 for(let j of [-1,1]){
 let x=X+j*(274+56*sin(7*t)),y=m+153*sin(6*t+j)-220*u
 save(x,y,j*t*1.8,u+.01)
 for(let [a,b,c,d] of noise.slice(0,240)){
 let theta=a*tau,r=145+109*c
 save(0,0,theta)
 let color=b<.34?A:b<.72?B:white
 poly(color,0,0,r*.63,d*36-15,r,13,r*.68,22,r*.43,11)
 line(r*.52,7,r*.87,10,'#ffffff88',3)
 g.restore()
 }
 g.restore()
 }
 save(X,m+100,-.04+.13*sin(t*3),ease((t-.61)/1.3))
 for(let j of [-1,1]){
 poly(B,j*30,-21,j*204,228,j*78,199,j*26,270,0,0)
 poly(A,0,0,j*273,-143,j*233,115,0,36)
 line(0,0,j*246,-54,'#ffffff99',5)
 }
 dot(0,0,102,'#051428');stamp(0,0,91);g.restore()
 burst(t-2.2,X,m,'fire',1.5)
 }
 const extras={football,basketball:hoops,volleyball:rally,tennis:rally,lacrosse,wrestling:mat,'cross-country':trail,golf:green,cheer:spirit}
 function finale(t){
 let u=t-3.04,k=ease(u/.66)
 if(u<-.15)return
 rect(0,0,w,h,'rgba(1,9,22,'+.86*k+')')
 glow(X,Y,550,A,.26*k);glow(X,Y+60,760,B,.22*k)
 g.save();g.globalCompositeOperation='lighter'
 for(let [a,b,c,d] of noise.slice(0,245)){
 let p=max(0,u),q=420+460*b+75*sin(p*3+b),r=q*(1-Math.exp(-4*p)),theta=a*tau+p*.26
 let x=X+cos(theta)*r,y=Y+sin(theta)*r+57*p*p
 g.globalAlpha=cl(.94-p*.38)*c
 line(x,y,x+cos(theta)*22*(1-k),y+sin(theta)*26*(1-k)+3,A,1+d*5)
 }
 g.restore()
 if(u>0){
 glow(X,Y,920,'#ffead0',.68*pow(1-cl(u/.61),3))
 streak(X,Y-310+660*ease(u/.91),720,A,sin(PI*cl(u/.91))*.64)
 for(let i=0;i<2;i++){
 let r=275+ease((u-i*.095)/.8)*377
 g.save();g.globalAlpha=.74*(1-ease(u/1.2));g.strokeStyle=i?white:A;g.lineWidth=i?1.4:5;g.beginPath();g.arc(X,Y,r,0,tau);g.stroke();g.restore()
 }
 const sc=760/max(img.naturalWidth,img.naturalHeight)
 g.save();g.globalAlpha=ease((u-.09)/.55)
 g.shadowBlur=34;g.shadowColor='#020a17';g.drawImage(img,X-img.naturalWidth*sc/2,Y-img.naturalHeight*sc/2,sc*img.naturalWidth,sc*img.naturalHeight);g.restore()
 }}
 return t=>{
 g.setTransform(S/1000,0,0,S/1000,0,0);g.globalAlpha=1
 let size=max(w,h)
 rect(0,0,w,h,'#06182d')
 if(venue?.naturalWidth)g.drawImage(venue,X-size/2,h/2-size/2,size,size)
 rect(0,0,w,h,grad(0,h,'#01051458','#0a152200','#03081b55'))
 glow(X,m,510,A,.11)
 for(let [a,b,c,d] of noise.slice(0,145)){
 let x=w*((a+t*.037*d)%1),y=h*((b+1-t*c*.056)%1)
 dot(x,y,.4+d*2.1,ice?'#eeffffac':'#ffd98b9e')
 }
 if(t<3.74){g.save();g.globalAlpha=1-ease((t-3.04)/.45);if(extras[sport])extras[sport](t);else if(ice)slap(t);else if(track)sprint(t);else if(soft)fastpitch(t);else pitch(t);g.restore()}
 finale(t)
 }
}
function makePitch(canvas,logo,tint){
 return entrance(canvas,logo,hero.dataset.clubScene,tint,hero.dataset.poolAccent,hero.ownerDocument.querySelector('[data-ss-venue]'))
}
}
})();