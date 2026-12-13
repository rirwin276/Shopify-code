// A five-second overhead view of the J Combs leather patch. Camera space
// is 1600 x 800. The two rendered props share a 100 unit / inch scale.
(() => {
 'use strict';
 const urls=document.currentScript.dataset;
 const {sin,cos,PI,exp}=Math, clamp=v=>Math.min(1,Math.max(0,v));
 function ease(t,a,b){const v=clamp((t-a)/(b-a));return v*v*(3-2*v)}
 function surface(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d');
 }
 function path(g,p,color,width){
  g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);
  g.lineCap='round';g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function glow(g,x,y,r,color,alpha,squash=1){
  if(alpha<=.001)return;
  g.save();g.translate(x,y);g.scale(1,squash);g.globalAlpha*=clamp(alpha);
  const f=g.createRadialGradient(0,0,0,0,0,r);
  f.addColorStop(0,color);f.addColorStop(1,color+'00');
  g.fillStyle=f;g.fillRect(-r,-r,2*r,2*r);g.restore();
 }
 function sparkle(g,x,y,a){
  if(a<.01)return;
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=clamp(a);
  glow(g,x,y,76,'#ffaf48',.72);glow(g,x,y,97,'#fff9d4',1,.045);
  glow(g,x,y,16,'#fff5bf',.84,2.7);glow(g,x,y,14,'#ffffff',1);
  g.restore();
 }
 // Use the uploaded transparent mark itself as the die cutout. Composite
 // the raised lip and dark impression once, without reading any CDN pixels.
 function impression(img,patch){
  const ink=surface(720,720),edge=surface(720,720);
  ink.imageSmoothingQuality='high';ink.drawImage(img,0,0,720,720);
  function coat(color){
   ink.globalCompositeOperation='source-in';ink.fillStyle=color;ink.fillRect(0,0,720,720);
  }
  coat('#230c03');edge.shadowColor='#652206';edge.shadowBlur=10;
  edge.drawImage(ink.canvas,0,0);edge.shadowBlur=0;
  coat('#ffd794');edge.globalAlpha=.85;edge.drawImage(ink.canvas,1.7,3.25);
  coat('#762d08');edge.globalAlpha=1;edge.drawImage(ink.canvas,.54,1.7);
  coat('#160903');edge.drawImage(ink.canvas,0,0);
  ink.globalCompositeOperation='source-atop';ink.globalAlpha=.15;
  ink.drawImage(patch,-65,-2.5,850,725);
  edge.drawImage(ink.canvas,2.1,2.3);
  return edge.canvas;
 }
 // Equal-pitch saddle stitching around the recessed channel, including
 // the four rounded corners. Each stitch casts a fine contact shadow.
 const seam=(()=>{
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');
  p.setAttribute('d','M -335 -310 H335 A35 35 0 0 1 370 -275 V275 A35 35 0 0 1 335 310 H-335 A35 35 0 0 1 -370 275 V-275 A35 35 0 0 1 -335 -310Z');
  const pitch=p.getTotalLength()/106;
  const stitches=Array.from({length:106},(_,i)=>{
   const a=p.getPointAtLength(i*pitch),b=p.getPointAtLength((i+.81)*pitch);
   return [a.x,a.y,b.x,b.y];
  });
  return stitches.slice(92).concat(stitches.slice(0,92));
 })();
 function stitch(g,count){
  for(let i=0;i<count;i++){
   const [x,y,u,v]=seam[i];
   path(g,[x,y,u,v],'#491e0b',8);
   path(g,[x,y,u,v],'#bb824a',5.7);
   path(g,[x,y-1.2,u,v-1.2],'#ffe1a7',3.6);
  }
 }
 function prepare(img,patch,die){
  const stitched=surface(800,680);stitched.translate(400,340);stitch(stitched,seam.length);
  const shadow=surface(1000,800);
  shadow.shadowBlur=52;shadow.shadowColor='#190500';shadow.fillStyle='#190500';
  shadow.beginPath();shadow.roundRect(158,140,684,520,34);shadow.fill();
  return {patch,die,shadow:shadow.canvas,mark:impression(img,patch),thread:stitched.canvas};
 }
 let assets;
 function load(img){
  if(!assets)assets=Promise.all([urls.patch,urls.die].map(src=>{
   const prop=new Image();prop.src=src;return prop.decode().then(()=>prop);
  })).catch(e=>{assets=null;throw e});
  return assets.then(([patch,die])=>prepare(img,patch,die));
 }
 function press(g,t,props){
  if(t<.51||t>2.48)return;
  const approach=1-ease(t,.51,1.25),lift=ease(t,1.77,2.48);
  const h=1-clamp((t-1.04)/.4)**3+ease(t,1.69,2.19);
  const x=approach*769-lift*631,y=-approach*1015-lift*1060;
  g.save();g.translate(x,y);g.rotate(.35*approach-.47*lift);
  const z=1+.29*h;
  g.scale(z,z);
  g.save();g.translate(7+42*h,10+55*h);g.globalAlpha=.82-.4*h;
  g.drawImage(props.shadow,-500,-400);g.restore();
  g.drawImage(props.die,-375,-287.5,750,575);
  sparkle(g,-249+380*ease(t,.89,1.44),-254,.8*sin(PI*ease(t,.93,1.39)));
  g.restore();
 }
 function beacon(g,t){
  if(t<2.4)return;
  // Light up the actual panes in the tower. The last pass leaves a
  // warm glow in the windows and the dark lettering clear on the hide.
  const power=ease(t,2.42,2.94),pan=ease(t,2.95,4.42),beam=sin(PI*pan);
  g.save();g.globalCompositeOperation='screen';
  for(let i=0;i<8;i++){
   const x=[-126,-72,-18,36,89,135,167,195][i];
   const y=[-77,-79,-81,-83,-85,-82,-66,-52][i];
   const h=ease(t,2.42+i*.069,2.62+i*.069);
   g.globalAlpha=h*(.65+.35*beam);
   const w=i<5?43:i<7?21:15;
   const grad=g.createLinearGradient(x,y-35,x,y+35);
   grad.addColorStop(0,'#d9520b');grad.addColorStop(.54,'#ffcf63');grad.addColorStop(1,'#ee7909');
   g.save();g.translate(x,y);g.transform(1,i<5?-.054:.485,0,1,0,0);g.fillStyle=grad;
   g.fillRect(-w/2,-34,w,i<6?68:61);g.restore();
  }
  g.globalAlpha=1;
  glow(g,6,-78,260,'#ff7c0b',power*(.21+.31*beam),.43);
  const sx=-137+292*pan,sy=-82;
  if(beam>.01){
   const len=(pan-.5)*2210,spread=15+Math.abs(len)*.29;
   const light=g.createLinearGradient(sx,sy,sx+len,sy+1);
   light.addColorStop(0,'#fff1a7ab');light.addColorStop(1,'#ff852600');
   g.save();g.globalAlpha=beam*.86*ease(Math.abs(len),0,370);g.fillStyle=light;g.beginPath();g.moveTo(sx,sy-16);
   g.lineTo(sx+len,sy-spread);g.lineTo(sx+len,sy+spread);g.lineTo(sx,sy+16);g.fill();g.restore();
   glow(g,sx,sy,195,'#ffc751',beam);glow(g,sx,sy,680,'#ffcd74',beam*.79,.046);
   sparkle(g,sx,sy,beam);
  }
  g.restore();
 }
 function draw(canvas,props,t){
  const g=canvas.getContext('2d'),impact=1.44,dt=Math.max(0,t-impact);
  const vibration=t<impact?0:exp(-13*dt)*sin(72*dt);
  const move=1-ease(t,-.18,1.28),reveal=ease(t,1.72,2.74),settle=ease(t,2.76,4.93);
  // The tools belong to the storefront. Leave every pixel outside the
  // leather transparent except for the moving stamp and impact particles.
  const zoom=.979-.132*move+.06*reveal-.039*settle-.038*vibration;
  g.clearRect(0,0,canvas.width,canvas.height);
  g.save();g.setTransform(canvas.width/1600,0,0,canvas.height/800,canvas.width/2,canvas.height/2);
  g.save();g.scale(zoom,zoom);g.rotate(-.103*move+.012*vibration+.023*(reveal-settle));
  g.translate(-32*move,21*move+12*vibration+8*(reveal-settle));
  g.drawImage(props.patch,-425,-362.5,850,725);
  const sewn=ease(t,.02,1.41)*seam.length;
  if(sewn<seam.length){
   stitch(g,Math.floor(sewn));const pt=seam[Math.floor(sewn)];
   sparkle(g,pt[0],pt[1],sin(PI*Math.pow(sewn/seam.length,.62)));
  }else g.drawImage(props.thread,-400,-340);
  if(t>=impact)g.drawImage(props.mark,-360,-360);
  g.save();
  g.beginPath();g.roundRect(-402,-342,804,684,68);g.clip();
  beacon(g,t);
  const shade=g.createRadialGradient(-55,-62,155,0,0,546);
  shade.addColorStop(0,'#2e0c0300');shade.addColorStop(.68,'#2e0c0312');shade.addColorStop(1,'#210a0266');
  g.fillStyle=shade;g.fillRect(-405,-345,810,690);
  g.globalCompositeOperation='screen';
  glow(g,-300,-310,571,'#ffae59',.1+.26*move);
  g.restore();
  press(g,t,props);
  if(dt>0&&dt<1.3){
   for(let i=0;i<65;i++){
    const a=i*2.4,s=85+(i*137%240),u=dt*s;
    const d=Math.min(348/Math.abs(cos(a)),266/Math.abs(sin(a)))+u;
    glow(g,d*cos(a),d*sin(a)-45*dt+105*dt*dt,2+i%5,'#ffdf96',(1-dt/1.3)*.88);
   }
  }
  sparkle(g,-369,-64,sin(PI*ease(t,.01,.58)));
  sparkle(g,366,-236,sin(PI*ease(t,3.98,4.67))*.84);
  g.restore();
  g.globalCompositeOperation='source-atop';
  glow(g,0,10,548,'#ffc86e',t>=impact ? .27*exp(-12*dt):0);
  for(let i=0;i<32;i++){
   const x=395*sin(24*i+.09*t),y=338*cos(7*i+.17*t);
   glow(g,x,y,2+i%5,'#fff1bf',(.16+.17*sin(i*67+t*2))*(1-settle));
  }
  g.restore();
 }
 window.SSCombsWorkshop={load,draw};
})();
