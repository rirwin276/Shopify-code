// Both films end on the original 400-unit artwork. No page-level timeline.
(() => {
'use strict';
const {sin,cos,PI,exp,sqrt,min,max,abs}=Math, tau=PI*2;
const sat=v=>min(1,max(0,v)), ease=(v,a,b)=>{let q=sat((v-a)/(b-a));return q*q*(3-2*q)};
function seeded(seed){return ()=>((seed=16807*seed%2147483647)/2147483647)}
function disc(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function line(g,path,c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke(path)}
function fill(g,path,c){g.fillStyle=c;g.fill(path)}
function halo(g,x,y,r,c,a,aspect=1){
 if(a<.003)return;
 g.save();g.translate(x,y);g.scale(1,aspect);g.globalAlpha*=sat(a);
 const grad=g.createRadialGradient(0,0,0,0,0,r);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
 g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore();
}
function glint(g,x,y,c,a){
 if(a<.01)return;
 g.save();g.globalCompositeOperation='screen';
 halo(g,x,y,54,c,a*.74);halo(g,x,y,94,'#ffffff',a,.033);halo(g,x,y,4,'#ffffff',a,4);halo(g,x,y,9,'#fffde4',a);g.restore();
}
function ramp(g,y,h,colors){
 const f=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
}
function layer(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function backdrop(g,sea,left,right,top,bottom){
 const rnd=seeded(1007),width=right-left;
 g.fillStyle=ramp(g,top,300-top,sea?['#071433','#0a3461','#177f93','#71ecea']:['#040e26','#113060','#3a72a8','#f89b52']);
 g.fillRect(left,top,width,bottom-top);
 for(let i=0;i<200;i++){
   let x=left+rnd()*width,y=top+rnd()*(230-top);
   halo(g,x,y,26+rnd()*124,'#04122b',rnd()*(sea?.55:.23),.1+rnd()*.23);
 }
 if(sea){
   g.fillStyle=ramp(g,274,185,['#067e98','#043c62','#06152d']);g.fillRect(left,274,width,bottom-274);
   for(let i=0;i<1400;i++){
    const f=rnd()**2;
    g.fillStyle=rnd()<.46?'#09234c62':'#93fafa42';
    g.fillRect(left+rnd()*width,274+f*190,rnd()*(5+f*30),.4+f*1.7);
   }
   return;
 }
 // Stadium tiers, banks of lights, warning track, mown outfield.
 for(let tier=0;tier<3;tier++){
   const y=215+31*tier;
   g.save();g.translate(200,y);
   const bowl=(x,d)=>d-.00023*x*x;
   const p=new Path2D();p.moveTo(-950,bowl(-950,0));p.quadraticCurveTo(0,bowl(950,0)+.00046*950*950,950,bowl(950,0));p.lineTo(950,230);p.lineTo(-950,230);p.closePath();
   fill(g,p,'#071431');line(g,p,tier===1?'#f6ab38':'#cdefff',2.2);
   for(let i=0;i<1060;i++){
    const x=1350*rnd()-675,j=5+rnd()*24;
    disc(g,x,bowl(x,j),.3+rnd()*1.4,['#98c6e677','#fff1cdcf','#fc991e9a','#3872b3'][i%4]);
   }
   g.restore()
 }
 g.fillStyle=ramp(g,311,167,['#377365','#173f4a','#06182a']);g.fillRect(left,311,width,bottom-311);
 for(let k=-36;k<36;k+=2)fill(g,new Path2D('M'+(200+k*23)+' 311h23l'+(k+1)*132+' 260h-155Z'),'#01183133');
 g.fillStyle='#f4cb7a';g.fillRect(left,307,width,3);
 for(const side of [-1,1]){
   const x=200+side*220,y=75;
   g.save();g.translate(x,y);g.rotate(.19*side);
   g.fillStyle='#132d48';g.fillRect(-4,0,8,170);g.fillRect(-53,-21,106,42);
   for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
     disc(g,i*11,j*12,4.3,'#fff');halo(g,i*11,j*12,10,'#ccf4ff',.82);
   }
   halo(g,0,0,135,'#aee6ff',.68,.6);halo(g,0,0,230,'#b8dfff',.76,.035);
   g.restore()
 }
}
// One continuous raised, stitched seam on the surface of a rotating sphere.
// Project only its facing hemisphere. Keep the key and rim lights fixed.
function pitch(g,x,y,r,spin,sea){
 g.save();g.translate(x,y);g.scale(r,r);
 const c=sea?'#f3ff18':'#fffcf1';
 const f=g.createRadialGradient(-.31,-.46,.02,0,0,1);
 [sea?'#ffffa6':'#fff',c,sea?'#d9e405':'#ddd9d0',sea?'#838c07':'#7b7d89',sea?'#f1ff41':'#dbf6ff'].forEach((v,i)=>f.addColorStop([0,.48,.75,.955,1][i],v));
 disc(g,0,0,1.042,'#050e2f');disc(g,0,0,1,f);
 g.beginPath();g.arc(0,0,1,0,tau);g.clip();g.rotate(-.42+spin*.75);spin=.64*sin(spin)+.25;
 const tone=sea?'#d40664':'#aa1232',seam=new Path2D(),thread=new Path2D();
 let prev;
 for(let i=0;i<=360;i++){
   const a=tau*i/360, u=a+.115*sin(4*a),h=.69*cos(2*a), k=sqrt(1-h*h);
   const X=k*cos(u),Y=k*sin(u),Z=h;
   const px=X*cos(spin)+Z*sin(spin),py=Y,pz=Z*cos(spin)-X*sin(spin);
   if(pz<0){prev=null;continue}
   if(prev){
     seam.lineTo(px,py);
     if(i%4===0){
       const dx=px-prev[0],dy=py-prev[1],dz=pz-prev[2],norm=Math.hypot(dx,dy,dz);
       const sx=(py*dz-pz*dy)*.105/norm,sy=(pz*dx-px*dz)*.105/norm;
       thread.moveTo(px+sx,py+sy);thread.lineTo(px+dx*1.52,py+dy*1.52);thread.lineTo(px-sx,py-sy)
     }
   }else seam.moveTo(px,py);
   prev=[px,py,pz];
 }
 line(g,seam,'#3c13283d',.066);line(g,seam,tone,.02);line(g,thread,'#56062247',.044);line(g,thread,sea?'#fa146a':'#d02232',.029);
 g.restore()
}
function spray(g,x,y,t,sea,count=78){
 if(t<=0||t>1.27)return;
 const rnd=seeded(221),a=1-ease(t,.32,1.27);
 g.save();g.globalAlpha*=a;
 for(let i=0;i<count;i++){
   const vx=(rnd()-.5)*670,vy=-65-rnd()*(sea?410:310);
   const xx=x+vx*t,yy=y+vy*t+325*t*t,sz=(.5+rnd()**2*4)*a;
   g.save();g.translate(xx,yy);g.rotate(Math.atan2(vy+650*t,vx));g.scale(sea?1.5:3.2,1);
   disc(g,0,0,sz,sea?['#0cbfdd','#bbfeff','#fff'][i%3]:i%2?'#fffade':'#ffb015');g.restore()
 }
 g.restore()
}
function art(g,img,path){g.save();if(path)g.clip(path);g.drawImage(img,0,0,400,400);g.restore()}
function pose(t,keys){
 const j=keys.findIndex(k=>k[0]>t);
 if(j<1)return keys[j<0?keys.length-1:0].slice(1);
 const a=keys[j-1],b=keys[j],k=ease(t,a[0],b[0]);
 return b.slice(1).map((v,i)=>a[i+1]+(v-a[i+1])*k)
}
// Artwork boundaries in original print coordinates.
const wing=new Path2D('M182 136L211 105 283 0H402V238L293 215 208 214Z');
const body=new Path2D('M0 186L79 181 82 82 220 88 231 164 260 213 166 220 127 226 113 255 93 263 93 249 82 230 77 232 71 243 57 225 53 222 45 233 28 212Z');
const letters=new Path2D('M0 400V313L37 313 76 290 65 266 107 254 120 235 133 230 133 222 161 217 292 212 329 217 330 236 401 232V402Z');
const roll=new Path2D('M0 0H251L273 50 260 88 235 89Q144 71 137 176L147 192 179 212 198 228 130 210Q58 211 0 246Z');
const surgeType=new Path2D('M0 400V248Q52 210 113 211L183 222 203 230 229 214 262 226 289 225 341 203 400 203V400Z');
const bolt=new Path2D('M274 43L397 0 323 76 391 66 253 173 298 105 279 109 260 88 278 62 261 64Z');
const ballFoam=new Path2D('M310 165Q337 109 382 122L399 191 363 197 312 209 290 219 308 187Z');
function hawk(g,img,t){
 const catchAt=1.65;
 // The pitch comes forward, then the hawk closes its talons on the ball.
 const [x,y,r]=pose(t,[[0,395,153,11],[.74,183,176,111],[1.65,55,268,46],[1.88,49,277,46],[2.21,55,268,46]]);
 const k=ease(t,0,1.88);
 if(t<1.66){
   g.save();g.globalAlpha*=.83*(1-ease(t,1.3,1.65));g.translate(x,y);g.rotate(-.32);
   for(let i=-2;i<=2;i++){
     const d=190-i*i*19,u=g.createLinearGradient(0,0,d,0);
     u.addColorStop(0,'#fff9a5');u.addColorStop(1,'#ffa30000');
     fill(g,new Path2D('M0 '+(i*r*.34)+'l'+d+' -8L0 '+(i*r*.34+8)+'Z'),u);
   }
   g.restore()
 }
 if(t<2.56){g.save();g.globalAlpha*=1-ease(t,2.44,2.58);pitch(g,x,y,r,5.1*k-.62,false);g.restore()}
 const [dx,dy,angle,scale,flap]=pose(t,[
  [0,390,-165,.27,.29,-.32],[.51,306,-114,.23,.48,.37],
  [.92,219,-84,.09,.57,-.23],[1.31,91,-79,-.05,.85,.20],
  [1.65,0,0,0,1,-.17],[1.88,-6,9,-.035,1,.09],[2.21,0,0,0,1,-.12],[2.56,0,0,0,1,0]
 ]);
 g.save();g.translate(90+dx,203+dy);g.rotate(angle);g.scale(scale,scale);g.translate(-90,-203);
 // The wing strokes around the shoulder. Foreshorten the downstroke.
 g.save();g.translate(197,161);g.rotate(flap);g.scale(1-.09*abs(flap),1-.49*abs(flap));g.translate(-197,-161);
 fill(g,new Path2D('M154 180L210 114 246 174 226 207 181 195Z'),'#071537');
 art(g,img,wing);
 g.restore();
 fill(g,new Path2D('M113 198L181 130 227 159 221 210 149 219 101 225Z'),'#071537');
 art(g,img,body);
 if(t<2.52){
   const grip=1-ease(t,1.38,1.69);
   for(const [xx,yy,a] of [[58,204,-.18],[83,208,.16],[108,221,.23]]){
     g.save();g.translate(xx,yy);g.rotate(grip*a*2);
     const claw=new Path2D('M-13 7Q-6 -15 14 -3Q-6 0 -10 23Q-15 19 -13 7Z');
     fill(g,claw,'#ffbe0e');line(g,claw,'#061332',3);g.restore()
   }
 }
 g.restore();
 spray(g,71,241,t-catchAt,false,50);
 if(t>1.77){
   g.save();const u=1-ease(t,1.77,2.53);
   g.translate(-418*u,27*u);art(g,img,letters);g.restore();
 }
 g.save();g.globalAlpha*=ease(t,2.40,2.59);art(g,img);g.restore();
 glint(g,124+dx,156+dy,'#ffd84e',sin(PI*ease(t,2.64,3.27)));
}
function ocean(g,t,front){
 const rnd=seeded(front?21:32);
 const lift=sin(PI*ease(t,.05,2.64));
 const y=front?325:265;
 const phase=t*(front?2.7:1.7);
 const level=x=>y+13*sin(x*.026+phase)+6*cos(x*.047-phase)-lift*(front?32:105)*exp(-((x-46-41*t)**2)/14200);
 const path=new Path2D();path.moveTo(-600,level(-600));
 for(let x=-600;x<1000;x+=6)path.lineTo(x,level(x));
 const color=front?'#68ffff':'#97faff';
 line(g,path,color,5);path.lineTo(1000,710);path.lineTo(-600,710);path.closePath();
 fill(g,path,ramp(g,y-92*lift,206,[color,'#00aebf','#08609a','#05274f','#071631']));
 for(let i=0;i<80;i++){
   const x=rnd()*850-220+phase*8, h=level(x);
   disc(g,x,h+rnd()*6-11*lift,rnd()*4,'#ceffffbe');
   g.fillStyle='#d3faff51';g.fillRect(x,h+10+rnd()*90,8+rnd()*27,1.5);
 }
}
function arc(g,t,alpha){
 if(alpha<.01)return;
 const rnd=seeded(752+Math.floor(t*8));
 g.save();g.globalCompositeOperation='screen';g.globalAlpha*=alpha;
 function strike(x,y,a,b,w,branch){
   const path=new Path2D();path.moveTo(x,y);
   for(let k=1;k<=13;k++){
     const i=k/13,u=x+(a-x)*i+(rnd()-.5)*41*sin(PI*i),v=y+(b-y)*i;
     path.lineTo(u,v);
     if(branch&&(k===5||k===10))strike(u,v,u+92*rnd()+25,v+68,w*.32,false);
   }
   line(g,path,'#b525e384',w*5);line(g,path,'#ff4aab',w*2);line(g,path,'#fff9ff',w)
 }
 strike(492,-132,362,30,3.8,true);
 halo(g,349,53,171,'#ff38b2',.69);glint(g,361,32,'#fcd2fd',1);g.restore()
}
function surge(g,img,t){
 const [x,y,r]=pose(t,[[0,92,353,39],[.49,138,236,78],[1.14,205,127,116],[1.89,223,196,80],[2.2,223,176,81]]);
 const rise=ease(t,.27,1.76),swell=sin(PI*rise);
 g.save();g.globalAlpha*=1-ease(t,1.56,2.47);ocean(g,t,false);g.restore();
 g.save();g.translate(108*(rise-1),142*(1-rise));g.translate(131,198);g.rotate(-.77*(1-rise));g.translate(-131,-198);
 g.globalAlpha*=ease(t,.29,.8);art(g,img,roll);g.restore();
 if(t<2.61){g.save();g.globalAlpha*=1-ease(t,2.44,2.58);pitch(g,x,y,r,5.72-6.4*ease(t,.12,2.25),true);g.restore()}
 spray(g,148,263,t-.36,true);
 g.save();g.globalAlpha*=1-ease(t,1.42,2.1);ocean(g,t,true);g.restore();
 if(t>1){
   const sweep=1-ease(t,1,1.94);
   g.save();g.translate(-29*sweep,68*sweep);g.globalAlpha*=1-sweep;art(g,img,ballFoam);g.restore()
 }
 if(t>1.24){
   const v=1-ease(t,1.24,1.82);
   g.save();g.translate(180*v,-152*v);art(g,img,bolt);g.restore()
 }
 arc(g,t,sin(PI*ease(t,1.45,1.96)));
 glint(g,254,171,'#ff70cf',sin(PI*ease(t,1.78,2.39)));
 spray(g,217,234,t-1.77,true,68);
 if(t>1.82){
   const v=1-ease(t,1.82,2.54);
   g.save();g.translate(367*v,-29*v);art(g,img,surgeType);g.restore()
 }
 g.save();g.globalAlpha*=ease(t,2.40,2.59);art(g,img);g.restore();
 glint(g,118+110*swell,40,'#b3fff9',sin(PI*ease(t,2.68,3.29)));
}
function start(canvas){
 const stage=canvas.closest('[data-inning]'),mark=stage.querySelector('.dug-mark'),btn=stage.querySelector('.dug-replay');
 const img=mark||new Image(),sea=canvas.dataset.teamFilm==='softball',reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const g=canvas.getContext('2d');
 if(!g)return;
 let seq=0,frame,scene,shine,scale,left,top,pixels,observer,initialWidth;
 function prepare(){
   const box=stage.getBoundingClientRect(),b=mark?.getBoundingClientRect();
   if(!box.width||!box.height)return false;
   initialWidth=stage.clientWidth;
   const size=b?b.width:min(box.height*.79,box.width*.74);
   const pixel=min(2.5,devicePixelRatio||1,1536/box.width,1000/box.height);
   canvas.width=Math.round(box.width*pixel);canvas.height=Math.round(box.height*pixel);
   scale=size/400*pixel;
   left=(b?b.left-box.left:(box.width-size)/2)*pixel;
   top=(b?b.top-box.top:(box.height-size)/2)*pixel;
   pixels=400*scale;
   scene=layer(canvas.width,canvas.height);
   scene.setTransform(scale,0,0,scale,left,top);
   backdrop(scene,sea,-left/scale-1,(canvas.width-left)/scale+1,-top/scale-1,(canvas.height-top)/scale+1);
   shine=layer(400,400);return true;
 }
 function draw(t){
   g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
   g.globalAlpha=1-ease(t,mark?2.66:3.22,mark?3.86:4.17);
   g.drawImage(scene.canvas,0,0);g.globalAlpha=1;
   g.setTransform(scale,0,0,scale,left,top);g.lineCap='round';g.lineJoin='round';
   const energy=sin(PI*ease(t,.02,3.65));
   g.save();g.globalCompositeOperation='screen';
   halo(g,200,193,283,sea?'#12e9ef':'#ffbd3f',.41*energy);
   g.globalAlpha*=1-ease(t,2.66,3.76);
   if(!sea)for(const side of [-1,1]){
     g.save();g.translate(200+side*220,75);g.rotate(side*(.56+.32*sin(t*1.74+side)));
     fill(g,new Path2D('M-26 0L26 0L104 396H-104Z'),ramp(g,0,396,['#dcf8ff82','#a3ddff29','#aad8ff00']));g.restore()
   }
   g.restore();
   if(t<2.63)(sea?surge:hawk)(g,img,t);
   else{
     art(g,img);
     const q=ease(t,2.62,3.48),u=-105+q*630;
     if(q>0&&q<1){
       shine.clearRect(0,0,400,400);shine.drawImage(img,0,0,400,400);
       shine.globalCompositeOperation='source-in';
       const f=shine.createLinearGradient(u-68,185,u+68,227);
       f.addColorStop(0,'#ffffff00');f.addColorStop(.48,'#ffffff28');f.addColorStop(.58,'#fffce07d');f.addColorStop(1,'#ffffff00');
       shine.fillStyle=f;shine.fillRect(0,0,400,400);shine.globalCompositeOperation='source-over';
       g.drawImage(shine.canvas,0,0);
       glint(g,sea?361:125,sea?30:156,sea?'#ff377f':'#ffcb31',sin(PI*q));
     }
   }
   g.resetTransform();
   // Feather the stage into the banner before the adjacent text.
   if(mark){
     const stacked=stage.clientWidth<=700&&matchMedia('(max-width:700px)').matches;
     const a=(stacked?top:left)+pixels;
     const mask=stacked?g.createLinearGradient(0,a,0,a+pixels*.22):g.createLinearGradient(a,0,a+pixels*.29,0);
     mask.addColorStop(0,'#fff');mask.addColorStop(1,'#fff0');g.globalCompositeOperation='destination-in';
     g.fillStyle=mask;g.fillRect(0,0,canvas.width,canvas.height);g.globalCompositeOperation='source-over';
   }else canvas.style.opacity=String(1-ease(t,3.22,4.17));
 }
 function stop(){
   seq++;cancelAnimationFrame(frame);stage.classList.remove('dug-live');canvas.hidden=true;
   scene=shine=null;canvas.width=canvas.height=1
 }
 async function play(){
   stop();if(reduce.matches)return;
   const run=seq;
   try{
     if(!img.complete||!img.naturalWidth)await img.decode();
     if(run!==seq||!img.naturalWidth||!prepare())return;
     const begin=performance.now();
     function step(now){
       if(run!==seq)return;
       const t=max(0,(now-begin)*.001);
       if(t>=4.18||document.hidden||!stage.isConnected||reduce.matches){stop();return}
       try{draw(t)}catch{stop();return}
       canvas.hidden=false;stage.classList.add('dug-live');btn.hidden=false;
       frame=requestAnimationFrame(step)
     }
     step(begin)
   }catch{if(run===seq)stop()}
 }
 if(!mark)img.src=canvas.dataset.art;
 btn.addEventListener('click',play);
 const ready=()=>{
   observer?.disconnect();stop();btn.hidden=true;
   if(reduce.matches)return;
   if(!('IntersectionObserver' in window)){play();return}
   observer=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.intersectionRatio>=.32)){observer.disconnect();play()}
   },{threshold:.32});
   observer.observe(stage)
 };
 reduce.addEventListener('change',ready);
 window.addEventListener('pagehide',stop);
 window.addEventListener('resize',()=>{if(scene&&Math.abs(initialWidth-stage.clientWidth)>4)stop()});
 ready()
}
document.querySelectorAll('canvas[data-team-film]').forEach(start);
})();
