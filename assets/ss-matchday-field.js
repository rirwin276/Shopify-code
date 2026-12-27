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
 if(t<1.68){
 let swing=ease((t-.85)/.62)
 save(X-410+300*swing,m+h*.328+142*(1-swing)-800*ease((t-1.47)/.21),-.69+.8*swing)
 poly('#050b16',-860,-880,-800,-880,-189,-87,228,-72,235,8,-223,0)
 line(-785,-852,-208,-39,A,10)
 for(let j=0;j<23;j++){rect(-126+j*15,-70,14,70,'#dfe2de');line(-126+j*15,-70,-119+j*15,0,'#6a708c',1)}
 g.restore()}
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
 if(t<3.74){g.save();g.globalAlpha=1-ease((t-3.04)/.45);if(ice)slap(t);else if(track)sprint(t);else if(soft)fastpitch(t);else pitch(t);g.restore()}
 finale(t)
 }
}
function makePitch(canvas,logo,tint){
 if(['hockey','baseball','softball','track'].includes(hero.dataset.clubSport))return entrance(canvas,logo,hero.dataset.clubSport,tint,hero.dataset.poolAccent,hero.ownerDocument.querySelector('[data-ss-venue]'));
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