(function(){
'use strict';
const home=document.getElementById('ss-guest-home');if(!home||home.dataset.ready)return;home.dataset.ready='true';
// Outreach uses a strict referrer policy. Save only the public landing path.
function rememberLanding() {
 try { sessionStorage.setItem('ss-outreach-session-v1-landing',location.pathname); } catch (_) {}
}
rememberLanding();
window.addEventListener('pageshow',rememberLanding);
const mascots=(() => {
'use strict';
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
  const u=sat((t-.26-(i%7)*.051)/1.32);if(!u||u===1)continue;
  const sign=i%2?1:-1,x=(sign>0?623:232)+sign*u*(80+i*5),y=437-(68+(i*37%179))*4*u*(1-u)+u*42;
  g.save();g.translate(x,y);g.rotate(sign*(.28+1.9*u));g.fillStyle=i%3?'#e7ffff':'#00dded';
  g.globalAlpha=Math.sin(pi*u);g.beginPath();g.ellipse(0,0,3+i%6,6+i%6*2,0,0,pi*2);g.fill();g.restore()
 }
}

// Trace the original crest's motion streak separately so the lettering stays
// sharp while the ball spins into its exact printed position.
const streak=new Path2D('M317 756 L354 677 L592 567 L651 542 L680 527 L729 486 L735 463 L770 423 L876 446 L875 664 L551 750 Z');
const panel=new Path2D('M709 537 Q711 495 750 481 Q795 460 823 496 Q845 532 815 575 Q784 619 738 601 Q703 587 709 537Z');
function sapphire({g,t,raw,pulse,flare,shine,pi}){
 const u=sat((t-.20)/.92),progress=1-(1-u)**1.32;
 const x=87+684*progress,y=745-205*progress+25*Math.sin(pi*progress);
 // The trail draws on behind the ball. Finish with the unmodified badge.
 if(u<1){
  g.save();
  const word=new Path2D();word.rect(0,0,900,900);word.addPath(streak);
  g.clip(word,'evenodd');raw();g.restore();
  g.save();g.clip(streak);g.beginPath();g.rect(0,0,Math.min(704,x),900);g.clip();raw();g.restore();
  g.save();g.translate(x,y);g.rotate(-.32);
  const ribbon=g.createLinearGradient(-333,0,0,0);
  ribbon.addColorStop(0,'#00beff00');ribbon.addColorStop(.67,'#00f8df');ribbon.addColorStop(1,'#faffff');
  g.globalAlpha=pulse(.19,.51,1.12);g.fillStyle=ribbon;
  for(const dy of [-44,0,35]){
   g.beginPath();g.moveTo(-325+Math.abs(dy)*2,dy+22);g.lineTo(0,dy-10);g.lineTo(0,dy+12);g.fill()
  }
  g.restore();
  g.save();g.translate(x,y);g.rotate(-5.6*(1-progress));
  const size=1+.26*(1-progress);
  g.scale(size,size);g.translate(-771,-540);
  g.fillStyle='#041235';g.beginPath();g.arc(771,540,69,0,pi*2);g.fill();
  g.clip(panel);raw();g.restore();
  if(u>.84){
   g.save();g.clip(streak);g.globalAlpha=ease((u-.84)/.16);raw();g.restore()
  }
 }else raw();
 shine(.39,1.47,'#93fff6',.55);
 flare(271,241,84*pulse(.08,.36,.78),'#39ffe7');
 flare(249,499,46*pulse(.28,.61,.89),'#c9fbff');
 flare(700,209,68*pulse(.68,1.06,1.45),'#61faff');
 flare(798,404,92*pulse(.96,1.22,1.63),'#71fff6');
 flare(784,490,48*pulse(1.13,1.39,1.82),'#bbffff');
 // Small sapphire facets break outward from the leading edge.
 for(let j=0;j<12;j++){
  const k=sat((t-1.03-.035*(j%3))/.61);if(!k||k===1)continue;
  const angle=(j/11-.5)*2.35,r=69+((j*41)%62+38)*k;
  g.save();g.translate(771+r*Math.cos(angle),540+r*Math.sin(angle));g.rotate(angle+.6*k);
  g.globalAlpha=Math.sin(k*pi);g.fillStyle=j%2?'#49ffe3':'#ebffff';
  g.beginPath();g.moveTo(-12,0);g.lineTo(0,-4);g.lineTo(10,0);g.lineTo(0,4);g.fill();g.restore()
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
 flare(713,321,61*pulse(1.36,1.57,1.9),'#ffb64c');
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
 shine(1.21,1.95,'#ffda96',.46);
}
return {shark,basketball,bulldog,sapphire,paint};})();

'use strict';
const $=s=>home.querySelector(s)||document.getElementById('ss-guest-nav').querySelector(s);
const media=JSON.parse(home.querySelector('[data-show-assets]').textContent);
const sport=home.dataset.sport;
const stores=[
 {name:'Clearwater Sharks',short:'Clearwater<br>Sharks',label:'Swim team',mark:'shark.webp',colors:['#087ba1','#e3f6fa','#bcdde8','#064b69','#61efff'],items:['0-02','plain1-00','0-09'],names:['Heather gray hoodie','Black team tee','Trucker hat']},
 {name:'Cashmere Dawgs',short:'Cashmere<br>Dawgs',label:'Basketball',mark:'dawg.webp',colors:['#dc590e','#fff0df','#eadaca','#863008','#ff9330'],items:['1-03','1-05','1-00'],names:['Black pullover hoodie','White logo tee','Black logo tee']},
 {name:'Cashmere Youth Football',short:'Cashmere<br>Football',label:'Youth football',mark:'youth.webp',colors:['#bc5024','#f3f0eb','#d1cbc5','#452718','#ffad55'],items:['2-05','2-01','plain0-09'],names:['Heather gray hoodie','Football tee','Trucker hat']},
 {name:'Sapphire Shooters',short:'Sapphire<br>Shooters',label:'Youth soccer',mark:'sapphire.webp',colors:['#115bbb','#e7f8ff','#b8d7ec','#073c78','#48ffde'],items:['plain1-00','plain3-07','plain0-09'],names:['Black team tee','Sand team tee','Trucker hat']},
 {name:'Pine Ridge Coffee Co.',short:'Pine Ridge<br>Coffee',label:'Small business · sample',mark:'ridge.svg',colors:['#13816b','#e9f3e9','#c8d9cf','#0e4439','#7bffbd'],items:['plain3-07','plain1-00','plain0-09'],names:['Sand café tee','Black café tee','Trucker hat']},
 {name:'Night Watch',short:'Night<br>Watch',label:'47th Rescue · Fictional military unit',mark:'watch.webp',colors:['#7f803d','#f3f1e4','#cecdb9','#333e24','#ffce65'],items:['plain1-00','plain3-07','plain0-09'],names:['Black unit tee','Sand unit tee','Trucker hat']}
];
if(sport){
 // The public sport pages have a single collection. They never rotate through
 // the six different businesses available on the general homepage.
 const colors={
   baseball:['#1864aa','#edf5fe','#c4d9ee','#133967','#8de6ff'],
   softball:['#754791','#fcf1fb','#ead5e8','#562856','#ffadcb'],
   hockey:['#087b72','#e9f6f2','#c1ddd8','#0b493d','#a0f2de'],
   swim:['#087ba1','#e3f6fa','#bcdde8','#064b69','#61efff'],
   soccer:['#246b45','#e9f3eb','#cddfcc','#063c2b','#f2c14b']
 };
 stores.splice(0,stores.length,{name:home.dataset.teamName,label:home.dataset.category,colors:colors[sport]||colors.baseball});
}
const host=$('#showcase'),scene=$('#scene'),stage=$('.stage'),teams=$('#teams'),arrival=$('.arrival'),water=$('.water'),logo=$('#logo'),fx=$('#fx'),viewer=$('#view');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,upload='',generation=0,frame,request=0;
const showcase=home.querySelector('.cw-reel');
const sampleLinks=Array.from(showcase?.querySelectorAll('.cw-slide')||[]);
const displayName=b=>b.dataset.label+' · '+b.dataset.price;
// Product photography: remove only the connected studio background, then
// unmatte the narrow antialiased edge. Never key out white artwork inside a garment.
const photoCache=new Map();
function loadStudioPhoto(src,preserveFrame=false){
 const key=src+'|'+preserveFrame;
 if(photoCache.has(key))return photoCache.get(key);
 const promise=(async()=>{
   const img=new Image();img.crossOrigin='anonymous';img.src=src;
   try{await img.decode()}catch{return {url:src,cutout:false}}
   try{
     const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
     const scale=Math.min(1,900/Math.max(img.naturalWidth,img.naturalHeight));
     const w=c.width=Math.round(img.naturalWidth*scale),h=c.height=Math.round(img.naturalHeight*scale);
     g.drawImage(img,0,0,w,h);
     const raw=g.getImageData(0,0,w,h),px=raw.data,n=w*h;
     // The parent sample sprites already have an alpha mask. Do not crop them:
     // their print coordinates and mascot animation are calibrated to the original frame.
     const bg=[0,1,2].map(ch=>{
       const a=[];for(let x=0;x<w;x+=Math.max(1,Math.floor(w/32))){a.push(px[x*4+ch],px[((h-1)*w+x)*4+ch])}
       for(let y=0;y<h;y+=Math.max(1,Math.floor(h/32))){a.push(px[(y*w)*4+ch],px[(y*w+w-1)*4+ch])}
       a.sort((a,b)=>a-b);return a[Math.floor(a.length/2)]
     });
     const translucent=[0,w-1,(h-1)*w,n-1].some(i=>px[i*4+3]<5);
     if(!translucent&&(!bg.every(v=>v>=211)||Math.max(...bg)-Math.min(...bg)>28))return {url:src,cutout:false};
     const mask=new Uint8Array(n),q=new Uint32Array(n);let first=0,last=0;
     const dist=i=>Math.max(...bg.map((v,k)=>Math.abs(px[i*4+k]-v)));
     // Restrict the seed to nearly exact matte colors, especially for white
     // and heather fabric. Wider thresholds would eat light garments.
     const visit=i=>{
       if(mask[i]||(!translucent&&dist(i)>8)||(translucent&&px[i*4+3]>5))return;
       mask[i]=1;q[last++]=i
     };
     for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x)}
     for(let y=1;y<h-1;y++){visit(y*w);visit(y*w+w-1)}
     while(first<last){const i=q[first++];if(i>=w)visit(i-w);if(i<n-w)visit(i+w);if(i%w)visit(i-1);if(i%w<w-1)visit(i+1)}
     if(last<n*.065||last>n*.88)return {url:src,cutout:false};
     // Propagate distance from the removed background. Only the 4-pixel
     // boundary band can change, leaving all printed artwork untouched.
     const edgeLimit=Math.max(2,Math.round(w/225));
     const depth=new Uint8Array(n);depth.fill(255);for(let k=0;k<last;k++)depth[q[k]]=0;
     first=0;
     while(first<last){const i=q[first++],d=depth[i];if(d>=edgeLimit+2)continue;
       const next=j=>{if(depth[j]!==255)return;depth[j]=d+1;q[last++]=j};
       if(i>=w)next(i-w);if(i<n-w)next(i+w);if(i%w)next(i-1);if(i%w<w-1)next(i+1)
     }
     // Read a stable interior color from the local inward normal. On a dark
     // garment it removes baked white fringes; pale genuine fabric is left as-is.
     const original=new Uint8ClampedArray(px);
     let minX=w,minY=h,maxX=-1,maxY=-1,area=0,paleEdge=0,edgeCount=0;
     for(let i=0;i<n;i++){
       const at=i*4,x=i%w,y=(i/w)|0,d=depth[i];
       if(d===0){px[at+3]=0;continue}
       if(d<=edgeLimit&&original[at+3]){
         let ref=-1,best=Infinity;const radius=edgeLimit+3;
         for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){
           const xx=x+dx,yy=y+dy,r=dx*dx+dy*dy;
           if(xx<0||xx>=w||yy<0||yy>=h||r>=best)continue;
           const t=yy*w+xx;if(depth[t]<edgeLimit+2||original[t*4+3]<235)continue;
           best=r;ref=t*4
         }
         if(ref>=0){
           const matte=translucent?[255,255,255]:bg;
           const v=matte.map((m,k)=>original[ref+k]-m);
           const mag=v.reduce((sum,z)=>sum+z*z,0);
           edgeCount++;if(mag<900)paleEdge++;
           if(mag>=900){
             const a=Math.max(0,Math.min(1,v.reduce((sum,z,k)=>sum+z*(original[at+k]-matte[k]),0)/mag));
             const err=Math.sqrt(v.reduce((sum,z,k)=>sum+(original[at+k]-matte[k]-a*z)**2,0));
             if(a<.96&&err<46){
               const opacity=Math.min(original[at+3],Math.round(a*255));
               if(opacity<10)px[at+3]=0;
               else{px[at+3]=opacity;for(let k=0;k<3;k++)px[at+k]=original[ref+k]}
             }
           }
         }
       }
       if(px[at+3]>30){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);area++}
     }
     // A white garment against a white studio can be ambiguous. Show the real,
     // undamaged photo on its own studio card in that case, not a damaged cutout.
     if(area<n*.09||(!translucent&&edgeCount&&paleEdge/edgeCount>.38))return {url:src,cutout:false};
     // Clear tiny isolated compression islands outside the garment. Retain
     // disconnected details larger than 0.1% of the frame (e.g. straps).
     if(!translucent){
       const seen=new Uint8Array(n);
       for(let i=0;i<n;i++){
         if(seen[i]||!px[i*4+3])continue;
         let begin=0,end=0;seen[i]=1;q[end++]=i;
         while(begin<end){
           const j=q[begin++],add=k=>{if(!seen[k]&&px[k*4+3]){seen[k]=1;q[end++]=k}};
           if(j>=w)add(j-w);if(j<n-w)add(j+w);if(j%w)add(j-1);if(j%w<w-1)add(j+1)
         }
         if(end<n*.001)for(let k=0;k<end;k++)px[q[k]*4+3]=0
       }
     }
     g.putImageData(raw,0,0);
     return {url:c.toDataURL('image/png'),cutout:true}
   }catch{return {url:src,cutout:false}}
 })();
 photoCache.set(key,promise);return promise
}
function setStudioImage(img,src){
 img.src=src;img.dataset.studioSource=src;
 loadStudioPhoto(src).then(asset=>{
   if(img.dataset.studioSource!==src)return;
   img.src=asset.url;img.classList.toggle('studio-original',!asset.cutout)
 }).catch(()=>{})
}
// Trim transparent padding before computing apparel placement. Full-bleed
// opaque uploads keep their original pixels and are never silently edited.
async function trimLogo(img,original){
 const c=document.createElement('canvas'),s=Math.min(1,1000/Math.max(img.naturalWidth,img.naturalHeight));
 const w=c.width=Math.round(img.naturalWidth*s),h=c.height=Math.round(img.naturalHeight*s),g=c.getContext('2d');
 g.drawImage(img,0,0,w,h);
 const p=g.getImageData(0,0,w,h).data;let l=w,r=0,t=h,b=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>20){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 if(l>r||t>b||l===0&&t===0&&r===w-1&&b===h-1)return original;
 const o=document.createElement('canvas');o.width=r-l+1;o.height=b-t+1;
 o.getContext('2d').drawImage(c,l,t,o.width,o.height,0,0,o.width,o.height);
 return o.toDataURL('image/png')
}
function cleanSprites(root){
 root.querySelectorAll('.piece>img:first-child').forEach(img=>{
   if(img.dataset.processed)return;img.dataset.processed='1';
   const src=img.getAttribute('src');loadStudioPhoto(src,true).then(asset=>{if(asset.cutout)img.src=asset.url}).catch(()=>{})
 });
 root.querySelectorAll('.piece .print').forEach(img=>{
   if(img.dataset.trimmed)return;img.dataset.trimmed='1';
   const trim=async()=>{try{const source=new Image();source.crossOrigin='anonymous';source.src=img.src;await source.decode();const url=await trimLogo(source,img.src);if(url!==img.src)img.src=url}catch{}};
   if(img.complete&&img.naturalWidth)trim();else img.addEventListener('load',trim,{once:true})
 })
}
function makeReel(){
 if(!showcase)return;
 const art=showcase.closest('.art'),play=showcase.querySelector('.cw-play');
 const activeLink=showcase.querySelector('.cw-current');
 const deck=showcase.querySelector('.cw-stage'),side=showcase.querySelector('.cw-side');
 const samples=sport?sampleLinks:sampleLinks.filter(b=>Number(b.dataset.slot)<3);
 const loaded=new Map();
 let selected=0,active=[],visible=false,paused=reduce.matches,focus=false,hover=false;
 let timer=0,opening=0,sequence=0,startX=null,startY=null,drag=false,intersecting=true;
 const label=()=>showcase.querySelector('.cw-detail').setAttribute('aria-live',paused||focus?'polite':'off');

 function photo(src){
   if(!loaded.has(src))loaded.set(src,loadStudioPhoto(src));
   // The same cleaned source can safely be used in the hero, rail and products.
   return loaded.get(src).then(asset=>{
     const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
     img.src=asset.url;if(!asset.cutout)img.classList.add('studio-original');
     return img.decode().then(()=>img);
   })
 }
 async function preload(el){
   try{
     const front=await photo(el.dataset.front);
     if(!el.hasChildNodes())el.append(front);
     return el
   }catch{return null}
 }
 function stopMotion(){clearTimeout(timer)}
 function reset(){
   stopMotion();clearTimeout(opening);sequence++;
   if(sport)teamButtons.forEach(b=>b.setAttribute('aria-pressed','false'));
   visible=false;startX=null;hover=false;focus=false;drag=false;
   if(showcase.contains(document.activeElement))$('#replay').focus({preventScroll:true});
   art.classList.remove('has-reel','cw-prepared');showcase.hidden=true;scene.removeAttribute('aria-hidden');
   active.forEach(b=>{
     delete b.dataset.pos;b.classList.remove('show-back');
     b.getAnimations?.().forEach(a=>a.cancel())
   })
 }
 function schedule(){
   stopMotion();
   if(!visible||active.length<2||paused||hover||focus||document.hidden||!intersecting||startX!=null)return;
   timer=setTimeout(()=>step(1),5600)
 }
 function pause(value){
   paused=value;label();
   play.setAttribute('aria-label',value?'Play slideshow':'Pause slideshow');
   play.querySelector('path').setAttribute('d',value?'M7 4 19 12 7 20Z':'M8 5v14M16 5v14');
   schedule()
 }
 function updateSide(){
   const el=active[selected],back=el.classList.contains('show-back');
   side.hidden=!el.querySelector('.cw-back');
   side.textContent=back?'View front':'View back';
   side.setAttribute('aria-label',side.textContent+' of '+el.dataset.label);
   el.setAttribute('aria-label',el.dataset.label+', '+(back?'back':'front')+' view. Open in the sample store')
 }
 function step(delta){
   if(!visible)return;
   const old=active[selected];
   selected=(selected+delta+active.length)%active.length;
   const next=active[selected];
   if(delta&&old===document.activeElement)activeLink.focus({preventScroll:true});
   active.forEach(b=>{
     b.tabIndex=b===next?0:-1;b.setAttribute('aria-hidden',String(b!==next));
     if(b===next){b.classList.remove('show-back');b.dataset.pos='center'}
     else delete b.dataset.pos
   });
   // A short, level dissolve. A held photo stays still until the next selection.
   if(delta&&next.animate&&!reduce.matches){
     const offset=delta>0?'6%':'-6%';
     next.getAnimations?.().forEach(a=>a.cancel());
     next.animate([{opacity:0,transform:'translateX('+offset+')'},{opacity:1,transform:'translateX(0)'}],
       {duration:660,easing:'cubic-bezier(.22,.61,.34,1)'})
   }
   if(sport){
     showcase.querySelector('.cw-team').textContent=next.dataset.teamName;
     teamButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(sampleLinks[i]===next)));
   }
   activeLink.href=next.href;
   activeLink.textContent=displayName(next);
   updateSide();label();schedule()
 }
 function show(items,token){
   if(token!==sequence||current!==0||(!sport&&upload))return;
   if(sport){
     stopIntro();
     play.hidden=items.length<2;
     showcase.querySelectorAll('[data-move]').forEach(b=>b.hidden=play.hidden);
   }
   active=items;selected=0;visible=true;showcase.hidden=false;scene.setAttribute('aria-hidden','true');
   step(0);pause(paused);
   requestAnimationFrame(()=>{if(visible&&token===sequence)art.classList.add('has-reel')});
   active.forEach(async b=>{
     if(!b.dataset.back||b.querySelector('.cw-back'))return;
     try{
       const back=await photo(b.dataset.back);
       if(!b.querySelector('.cw-back')){back.classList.add('cw-back');b.append(back)}
       if(visible&&active[selected]===b)updateSide()
     }catch{}
   })
 }
 // Each sport photo can load independently. Use the requested style first
 // and allow a delayed CDN image to join once it has decoded.
 async function showStyle(first,delay){
   if(!first)return;
   const token=++sequence,started=performance.now();
   clearTimeout(opening);
   const target=await preload(first);
   if(token!==sequence)return;
   if(!target){
     if(!delay&&first!==samples[0]){previewSample(first);return}
     for(const b of samples){
       if(await preload(b)){if(token===sequence)show([b],token);return}
       if(token!==sequence)return
     }
     return
   }
   const ready=[target];
   opening=setTimeout(()=>{
     if(token!==sequence)return;
     const index=ready.indexOf(target);
     show(ready.slice(index).concat(ready.slice(0,index)),token)
   },Math.max(0,delay-(performance.now()-started)));
   const add=async b=>{
     if(b===target||!await preload(b)||token!==sequence)return;
     ready.push(b);ready.sort((a,b)=>samples.indexOf(a)-samples.indexOf(b));
     if(!visible)return;
     const currentSlide=active[selected];
     active=[...ready];selected=active.indexOf(currentSlide);
     if(active.length===2){
       play.hidden=false;showcase.querySelectorAll('[data-move]').forEach(el=>el.hidden=false);schedule()
     }
     if(b.dataset.back&&!b.querySelector('.cw-back')){
       try{
         const back=await photo(b.dataset.back);
         if(!b.querySelector('.cw-back')){back.classList.add('cw-back');b.append(back)}
         if(visible&&active[selected]===b)updateSide()
       }catch{}
     }
   };
   samples.forEach(add)
 }
 function choose(link){
   pause(true);
   const i=active.indexOf(link);
   if(visible&&i!==-1){step(i-selected);return}
   if(visible){previewSample(link);return}
   showStyle(link,0)
 }
 async function open(delay){
   if(sport){showStyle(samples[0],delay);return}
   if(samples.length!==3)return;
   const token=++sequence,started=performance.now();
   const items=await Promise.all(samples.map(preload));
   if(token!==sequence||items.includes(null)||current!==0||upload)return;
   const elapsed=performance.now()-started;
   // Let the mascot land directly on the featured piece on a fast connection.
   // Keep the original team artwork if product images are slow or unavailable.
   if(delay&&elapsed<1350)art.classList.add('cw-prepared');
   opening=setTimeout(()=>show(items,token),Math.max(0,delay-elapsed))
 }
 showcase.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{pause(true);step(+b.dataset.move)});
 play.onclick=()=>{pause(!paused);if(!paused){hover=false;focus=false;schedule()}};
 side.onclick=()=>{
   if(!visible||side.hidden)return;
   pause(true);active[selected].classList.toggle('show-back');updateSide()
 };
 deck.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button>0)return;
   drag=false;startX=e.clientX;startY=e.clientY;stopMotion()
 });
 deck.addEventListener('dragstart',e=>e.preventDefault());
 const end=e=>{
   if(startX===null||e.isPrimary===false)return;
   const dx=e.clientX-startX,dy=e.clientY-startY;
   if(e.type==='pointerup'&&Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)){
     drag=true;pause(true);step(dx<0?1:-1)
   }
   startX=null;schedule()
 };
 window.addEventListener('pointerup',end);
 window.addEventListener('pointercancel',end);
 deck.addEventListener('click',e=>{
   if(drag&&e.detail){e.preventDefault();drag=false}
 });
 showcase.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();pause(true);step(e.key==='ArrowRight'?1:-1)
 });
 showcase.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')){focus=true;label();schedule()}});
 showcase.addEventListener('focusout',e=>{if(!showcase.contains(e.relatedTarget)){focus=false;label();schedule()}});
 showcase.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}});
 showcase.addEventListener('pointerleave',()=>{hover=false;schedule()});
 document.addEventListener('visibilitychange',schedule);
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting;schedule()}).observe(art);
 reduce.addEventListener('change',()=>pause(reduce.matches));
 return {reset,open,choose}
}
const reel=makeReel();
new MutationObserver(()=>cleanSprites(home)).observe(home,{childList:true,subtree:true});
cleanSprites(home);

const sprite=(src,signature,where='')=>'<span class="piece '+where+(src.endsWith('0-09')?' hat':'')+'"><img alt="" draggable="false" src="'+media[src+'.webp']+'">'+(src.startsWith('plain')&&signature?'<img alt="" draggable="false" class="print" src="'+signature+'">':'')+'</span>';
const badge=s=>media[s.mark];
const teamButtons=sport?sampleLinks.map(link=>{
 const b=document.createElement('button'),img=new Image(),label=document.createElement('span');
 b.type='button';b.className='team';b.setAttribute('aria-pressed','false');
 b.setAttribute('aria-label','Show '+link.dataset.teamName+' '+link.dataset.label);
 img.alt='';img.width=62;img.height=62;setStudioImage(img,link.dataset.front);label.textContent=link.dataset.short;
 b.append(img,label);b.onclick=()=>reel.choose(link);teams.append(b);return b
}):stores.map((s,i)=>{
 const b=document.createElement('button');b.className='team';b.type='button';
 b.setAttribute('aria-label',s.name+(i>3?' sample store':''));b.innerHTML='<img src="'+badge(s)+'" alt=""><span>'+s.short+'</span>';
 b.onclick=()=>select(i);teams.append(b);return b;
});
let logoFile=null,transferring=false;
const builderPath='/pages/request-storefront-form';
const build=document.createElement('a');
build.href=builderPath;build.className='btn gold carry-build';
build.textContent='Build my store with this logo →';build.hidden=true;
$('#status').after(build);
const zoomLink=viewer.querySelector('.desc a'),demoURL=zoomLink.getAttribute('href');
function updateBuild(){
 build.hidden=!logoFile;
 zoomLink.href=logoFile?builderPath:demoURL;
 zoomLink.textContent=logoFile?'Build with this logo':'Guided tour · Clearwater Sharks';
}
document.addEventListener('click',async e=>{
 const a=e.target.closest?.('#ss-guest-nav a,#ss-guest-home a');
 if(!a||a.pathname!==builderPath||a.search||!logoFile||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
 e.preventDefault();if(transferring)return;
 const file=logoFile;
 const old=a.textContent;transferring=true;
 a.setAttribute('aria-busy','true');a.textContent='Opening form…';
 try{
   if(!window.ssCarryLogo)throw Error('Transfer unavailable');
   const id=await window.ssCarryLogo(file);
   if(logoFile!==file){
     if(sessionStorage.getItem('ss:logo-transfer:1')===id)sessionStorage.removeItem('ss:logo-transfer:1');
     return;
   }
 }catch(_){/* The form explains how to reselect when browser storage is blocked. */}
 finally{a.removeAttribute('aria-busy');a.textContent=old;transferring=false;updateBuild()}
 if(logoFile===file)location.assign(builderPath+'#with-logo');
},true);

// Only request additional views when the shopper opens a sample.
function previewSample(link){
 const d=link.dataset,frame=viewer.querySelector('.enlarge');
 let photos=[];
 try{photos=JSON.parse(d.gallery)}catch{}
 const img=new Image();
 img.className='cw-photo';
 img.alt=d.label;setStudioImage(img,d.front);
 frame.replaceChildren(img);
 if(photos.length>1){
   const choices=document.createElement('div');
   choices.className='cw-views';
   choices.setAttribute('role','group');
   choices.setAttribute('aria-label',d.label+' photos');
   // Shopify sometimes uses the same product title for every color.
   const names=photos.map(([, ,alt],i)=>alt&&photos.filter(p=>p[2]===alt).length===1
     ?alt:d.label+', photo '+(i+1)+' of '+photos.length);
   const choose=i=>{
     img.alt=names[i];setStudioImage(img,photos[i][0]);
     buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
   };
   const buttons=photos.map(([,thumb],i)=>{
     const b=document.createElement('button'),icon=new Image();
     b.type='button';icon.alt='';icon.src=thumb;
     b.setAttribute('aria-label',names[i]);b.append(icon);
     b.onclick=()=>choose(i);
     return b
   });
   choices.append(...buttons);
   frame.after(choices);
   const first=Math.max(0,photos.findIndex(([url])=>url===d.front));
   img.onerror=()=>{if(buttons[first].getAttribute('aria-pressed')!=='true')choose(first)};
   choose(first)
 }
 viewer.querySelector('.desc h3').textContent=displayName(link);
 $('#pd').textContent=(d.teamName||'Clearwater Sharks')+' · Free U.S. shipping';
 zoomLink.href=link.href;zoomLink.textContent=d.personal==='true'?'Try a name and number':'View in sample store';
 viewer.showModal()
}
function catalog(){
 updateBuild();
 const s=stores[current],names=upload?['Black tee','Sand tee','Trucker hat']:s.names;
 const items=upload?['plain1-00','plain3-07','plain0-09']:s.items;
 $('#kind').textContent=upload?'Your artwork · local preview':s.label+' / Store preview';
 $('#shopname').textContent=upload?'Your collection':s.name;
 $('#status').textContent=upload?'Previewed on this device. You can remove the background on the next page.':'A transparent PNG works best. JPG and WebP work too.';
 $('#reset').hidden=!upload;$('#try').lastChild.textContent=upload?'Change logo':'Try your logo';
 const grid=$('#products');
 const featured=current===0&&!upload&&(sport||sampleLinks.length>2);
 grid.classList.toggle('cw-grid',featured);
 $('.cw-demo').hidden=Boolean(upload);
 if(featured){
   const order=sport?sampleLinks.map(b=>+b.dataset.slot):[3,0,4,1,2,5];
   grid.replaceChildren(...order.map(k=>sampleLinks.find(e=>+e.dataset.slot===k)).filter(Boolean).map(link=>{
     const b=document.createElement('button'),d=link.dataset;
     b.type='button';b.className='product';
     b.innerHTML='<span class="image"><img class="cw-photo" width="900" height="900" alt="" loading="lazy"><svg aria-hidden="true"><use href="#ss-ico-zoom"/></svg></span><span class="cw-item"><span></span><strong></strong></span>';
     setStudioImage(b.querySelector('img'),d.front);
     b.querySelector('.cw-item span').textContent=d.label;
     b.querySelector('strong').textContent=d.price;
     b.setAttribute('aria-label','Preview '+displayName(link));
     b.onclick=()=>previewSample(link);
     return b
   }));
   return
 }
 grid.replaceChildren(...items.map((item,i)=>{
  const b=document.createElement('button'),art=sprite(item,upload||badge(s),!upload&&current===3?'soccer':'');b.type='button';b.className='product';
  b.innerHTML='<span class="image">'+art+'<svg aria-hidden="true"><use href="#ss-ico-zoom"/></svg></span>'+names[i];
  b.setAttribute('aria-label','Enlarge '+names[i]);
  b.onclick=()=>{$('.enlarge').innerHTML=art;$('.desc h3').textContent=names[i];$('#pd').textContent=upload?'Your artwork on a sample item. Position and size are illustrative.':s.name+' · '+(current>3?'Illustrative sample':'Collection preview');viewer.showModal()};return b;
 }));
}
$('.close').onclick=()=>viewer.close();viewer.onclick=e=>{if(e.target===viewer){const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}};
viewer.onclose=()=>{
 viewer.querySelector('.cw-views')?.remove();
 viewer.querySelector('.enlarge').replaceChildren()
};
function clearLogo(){request++;logoFile=null;if(upload.startsWith('blob:'))URL.revokeObjectURL(upload);upload='';$('#file').value=''}
$('#reset').onclick=()=>{clearLogo();catalog();if(!sport&&current===0)reel?.open(0);$('#try').focus()};
$('#try').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const stamp=++request;e.target.value='';
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){$('#status').textContent='Choose a PNG, JPG or WebP up to 12 MB.';return}
 const url=URL.createObjectURL(file),test=new Image();test.src=url;
 try{await test.decode();if(request!==stamp){URL.revokeObjectURL(url);return}clearLogo();if(!sport)reel?.reset();logoFile=file;upload=url;catalog()}
 catch{URL.revokeObjectURL(url);if(stamp===request)$('#status').textContent='This image could not be read. Try another PNG or JPG.'}
};

const flecks=Array.from({length:335},(_,i)=>[i*2.39996,(i*31%83)/83,(i*53%97)/97,(i*17%113)/113]);
function atmosphere(i){
 const g=fx.getContext('2d'),c=stores[i].colors[4];
 g.clearRect(0,0,1250,1000);g.save();g.translate(630,490);

 if(i===5){
  // Irregular elevation contours behind the mountain rescue patch.
  g.save();g.strokeStyle='#f3dba3';g.rotate(-.27);
  for(let level=0;level<23;level++){
   g.beginPath();g.globalAlpha=level%5===0?.32:.145;g.lineWidth=level%5===0?2.5:1.6;
   for(let a=0;a<Math.PI*2+.025;a+=.025){
    const r=158+level*16+Math.sin(3*a+.084*level)*31+Math.cos(5*a)*18+Math.sin(11*a)*6;
    g.lineTo(Math.cos(a)*r*1.19,Math.sin(a)*r*.78)
   }
   g.closePath();g.stroke()
  }
  g.restore();
 }else if(i!==0){
  g.save();g.rotate(-.43);g.strokeStyle=c;
  for(let j=0;j<8;j++){
   g.globalAlpha=.21-j*.022;g.lineWidth=j===0?4:1.7;g.beginPath();g.ellipse(0,0,540+j*19,304+j*21,0,0,Math.PI*2);g.stroke();
  }
  if(i===1||i===2){
   const beam=g.createLinearGradient(-660,0,660,0);beam.addColorStop(0,'transparent');beam.addColorStop(.25,c);beam.addColorStop(.8,c);beam.addColorStop(1,'transparent');
   for(let n=0;n<25;n++){g.fillStyle=beam;g.globalAlpha=n%5===0?.15:.05;g.fillRect(-690,-293+n*24,1380,n%5===0?13:2)}
  }
  g.restore();
 }
 for(const [angle,r,size,d] of flecks){
  const x=Math.cos(angle)*(145+r*462),y=Math.sin(angle)*(110+r*320)+45*(d-.5);
  g.globalAlpha=(1-Math.pow(r,5))*(.2+.64*d);
  g.fillStyle=size>.91?'#fffbde':c;g.beginPath();
  g.ellipse(x,y,.6+size**4*2,i===1||i===2?1+size**5*10:.6+size**4*2,angle+Math.PI/2,0,Math.PI*2);g.fill()
 }
 g.restore();
}
// Each footprint is measured in percentages of the lead photo's square.
// Both the large animated mark and the finished print ride the same garment.
const footprints=[
 [29.63,16.67,40.93], [32.78,17.59,34.81], [34.26,21.85,31.85],
 [30,17.5,40], [33,21,34], [33,21,34]
];
const smooth='cubic-bezier(.42,0,.18,1)';
function nightWatch({g,raw,pulse,flare,shine}){
 raw();
 flare(450,232,78*pulse(.07,.43,.93),'#fff2bc');
 const light=pulse(.39,.94,1.60);
 if(light>0) {
  g.save();g.globalCompositeOperation='screen';
  for(const x of [385,515]){
   const glow=g.createRadialGradient(x,468,4,x,468,58);
   glow.addColorStop(0,'#ffad16');glow.addColorStop(1,'#ff800000');
   g.fillStyle=glow;g.globalAlpha=.78*light;g.fillRect(x-60,408,120,120);
   g.globalAlpha=.94;flare(x-6,461,17*light,'#ffda80')
  }
  g.restore()
 }
 shine(.8,1.93,'#fff1c0',.33)
}
let outgoing;
function cancelMotion(){
 outgoing=null;
 cancelAnimationFrame(frame);
 stage.getAnimations({subtree:true}).forEach(a=>a.cancel());
 arrival.style.visibility='hidden';
}
function enter(i,icon,lead,side,third){
 const [left,top,width]=footprints[i];
 const custom=({raw,shine,g,pulse})=>{
  const a=pulse(.01,.58,1.4);
  g.translate(450,450);g.rotate(.07*a);g.scale(1+.06*a,1+.06*a);g.translate(-450,-450);
  raw();shine(.18,1.65,stores[i].colors[4],.73)
 };
 const render=[mascots.shark,mascots.basketball,mascots.bulldog,mascots.sapphire,custom,nightWatch][i];
 const move=(el,keys,duration,delay=0,easing=smooth)=>el.animate(keys,{duration,delay,easing,fill:el===arrival?'both':'backwards'});
 // Start with only the emblem visible. Land at precisely the print's size
 // before dissolving into the photographed artwork.
 Object.assign(arrival.style,{left:left+'%',top:top+'%',width:width+'%',visibility:'visible'});
 const targetScale=i===5?69:i===3?88:77;
 const initialScale=targetScale/width;
 const center='translate('+((50-left-width/2)*100/width)+'%,'+((48-top-width/2)*100/width)+'%) ';
 const intro=move(arrival,[
  {opacity:0,transform:center+'scale('+initialScale*.84+')',offset:0,easing:'ease-out'},
  {opacity:1,transform:center+'scale('+initialScale+')',offset:.17,easing:'ease-in-out'},
  {opacity:1,transform:center+'scale('+initialScale*.985+')',offset:.44,easing:'cubic-bezier(.41,.02,.22,1)'},
  {opacity:1,transform:'translate(0%,0%) scale(1)',offset:.785,easing:'ease-in-out'},
  {opacity:0,transform:'translate(0%,0%) scale(1)',offset:1}
 ],2580,0,'linear');
 for(const photo of lead.querySelectorAll('img')){
  move(photo,[{opacity:0},{opacity:1}],750,1470,'ease-in-out')
 }
 const cap=scene.classList.contains('cap');
 // Keep the alternate team photos upright as they settle into place.
 move(lead,[
  {transform:cap?'translate(-14.615%,0%) scale(1.045)':'translate(1.64%,0%) scale(1.08)'},
  {transform:'translate(0%,0%) scale(1)'}
 ],1640,2300);
 for(const [el,from,delay] of [
  [side,'translate(54%,1%) scale(.88)',2260],
  [third,cap?'translate(-32%,6%) scale(.8)':'translate(-56%,0%) scale(.88)',cap?2710:2420]
 ]){
  move(el,[{transform:from},{transform:'translate(0%,0%) scale(1)'}],1540,delay);
  move(el,[{opacity:0},{opacity:1}],680,delay,'ease-in-out')
 }
 if(!water.hidden)move(water,[{transform:'scale(.8) translateY(6%)',opacity:.23},{transform:'scale(1)',opacity:1}],2250,1910);
 move(fx,[{transform:'scale(.76)',opacity:.44},{transform:'scale(1)',opacity:1}],2520,1540);
 move($('.aura'),[{opacity:.57},{opacity:.94,offset:.47},{opacity:.72}],2380,1410);
 intro.onfinish=()=>{
  if(lead.parentNode===scene){
   arrival.style.visibility='hidden';
   intro.cancel()
  }
 };
 const paint=()=>{
  if(intro.playState==='idle')return;
  const ms=intro.currentTime||0;
  mascots.paint(logo,icon,render,Math.min(2,ms/875));
  if(ms<1750)frame=requestAnimationFrame(paint)
 };
 paint();
}
// Draw a short, one-shot pitch or slap shot in the existing showcase stage.
// Timing is tied to real elapsed time. Replay and reduced motion use the same cleanup.
let introFrame=0,entrance=null;
const clip=scene.querySelector('video');
function stopIntro(){
 cancelAnimationFrame(introFrame);
 entrance?.cancel();
 if(clip){clip.onplaying=null;clip.pause();clip.classList.remove('playing')}
 if(sport&&fx)fx.getContext('2d')?.clearRect(0,0,fx.width,fx.height);
}
function playIntro(){
 if(clip){
   if(!clip.getAttribute('src'))clip.src=clip.dataset.src;
   clip.currentTime=0;clip.muted=true;
   clip.onplaying=()=>clip.classList.add('playing');
   clip.play().catch(()=>clip.classList.remove('playing'));
   return
 }
 const g=fx?.getContext('2d');
 if(!g)return;
 const ice=sport==='hockey',soft=sport==='softball',football=sport==='soccer';
 const began=performance.now(),pi=Math.PI;
 const tint=ice?'#acfaff':soft?'#ffdc77':football?'#eecd64':'#ffc661';
 const clamp=v=>Math.min(1,Math.max(0,v));
 entrance=scene.querySelector('.ss-badges').animate([
   {opacity:0,transform:'scale(.77)',offset:0},
   {opacity:0,transform:'scale(.77)',offset:.36},
   {opacity:1,transform:'scale(1.045)',offset:.62,easing:'ease-out'},
   {opacity:1,transform:'scale(1)',offset:1}
 ],{duration:1160,fill:'both'});
 function draw(timestamp){
   const t=(timestamp-began)/1000,u=clamp(t/.51);
   const x=football?740-390*u:ice?710-360*u:-40+390*u;
   const y=football?445-170*u-245*u*(1-u):ice?390-115*u:325-50*u-340*u*(1-u);
   g.save();g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,700,550);
   if(t<.62){
     g.globalAlpha=clamp((.62-t)/.15);
     g.lineCap='round';
     for(let i=0;i<4;i++){
       g.beginPath();
       for(let j=0;j<15;j++){
         const a=Math.max(0,u-(.24+.026*i)*j/14);
         g.lineTo(football?740-390*a:ice?710-360*a:-40+390*a,(football?445-170*a-245*a*(1-a):ice?390-115*a:325-50*a-340*a*(1-a))+6*i-9)
       }
       g.lineWidth=1+i;g.strokeStyle=['#d2ffff44',tint+'77','#ffffffad','#d2ffff33'][i];g.stroke()
     }
     g.save();g.translate(x,y);g.scale(.36+u*.92,.36+u*.92);
     if(ice){
       g.rotate(-.19);
       g.fillStyle='#030b14';g.beginPath();g.ellipse(0,6,44,17,0,0,2*pi);g.fill();g.fillRect(-44,-7,88,14);
       g.fillStyle='#1d303b';g.strokeStyle='#aad9ee';g.lineWidth=1.5;
       g.beginPath();g.ellipse(0,-7,44,18,0,0,2*pi);g.fill();g.stroke();
       g.strokeStyle='#627784';g.beginPath();g.ellipse(0,-7,36,14,0,0,2*pi);g.stroke()
     }else if(football){
       // A shaded, spinning soccer ball with recognizable pentagonal panels.
       const shade=g.createRadialGradient(-12,-15,4,0,0,39);
       shade.addColorStop(0,'#fffdf5');shade.addColorStop(.65,'#eeeae0');shade.addColorStop(1,'#7c8a85');
       g.beginPath();g.arc(0,0,34,0,pi*2);g.fillStyle=shade;g.fill();g.clip();g.rotate(-u*7.2);
       const poly=(x,y,r,n,rot)=>{
        g.beginPath();for(let j=0;j<n;j++){const a=rot+j*pi*2/n;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath()
       };
       g.fillStyle='#10201c';poly(0,0,13,5,-pi/2);g.fill();
       g.strokeStyle='#334039';g.lineWidth=1.15;
       for(let j=0;j<5;j++){
         const a=-pi/2+j*pi*2/5;g.beginPath();g.moveTo(Math.cos(a)*13,Math.sin(a)*13);g.lineTo(Math.cos(a)*33,Math.sin(a)*33);g.stroke();
         const v=a+pi/5;poly(Math.cos(v)*32,Math.sin(v)*32,10,5,v);g.fill()
       }
     }else{
       const shade=g.createRadialGradient(-9,-13,4,0,0,35);
       shade.addColorStop(0,soft?'#ffffba':'#fff');shade.addColorStop(.7,soft?'#f5fe42':'#f7ede0');shade.addColorStop(1,soft?'#af9f0e':'#8193a7');
       g.beginPath();g.arc(0,0,34,0,pi*2);g.fillStyle=shade;g.fill();g.clip();g.rotate(u*5);
       g.strokeStyle='#b91b34';g.lineWidth=1.8;
       for(const sign of [-1,1]){
         g.beginPath();g.moveTo(sign*27,-27);g.quadraticCurveTo(sign*1,0,sign*27,27);g.stroke();
         for(let k=-7;k<=7;k++){const a=k*3.8,b=sign*(14+a*a/56);g.beginPath();g.moveTo(b-3*sign,a-1.7);g.lineTo(b+3*sign,a+1.7);g.stroke()}
       }
     }
     g.restore()
   }
   const p=clamp((t-.45)/.93);
   if(p>0&&p<1){
     g.globalCompositeOperation='lighter';g.translate(350,275);
     const flash=g.createRadialGradient(0,0,1,0,0,88+185*p);
     flash.addColorStop(0,'#ffffff');flash.addColorStop(1,tint+'00');
     g.globalAlpha=clamp(1-p*3.8);g.fillStyle=flash;g.fillRect(-260,-260,520,520);
     for(let i=0;i<64;i++){
       const a=i*2.39996,r=(110+(i*53%230))*(1-(1-p)**3);
       g.globalAlpha=(1-p)**1.3;g.beginPath();
       g.moveTo(Math.cos(a)*r,Math.sin(a)*r*.78+36*p*p);
       const start=r-(6+i%11)*(1-p);
       g.lineTo(Math.cos(a)*start,Math.sin(a)*start*.78+36*p*p);g.strokeStyle=i%3?'#ffffff':tint;g.lineWidth=1+i%3;g.stroke()
     }
   }
   g.restore();
   if(t<1.45)introFrame=requestAnimationFrame(draw)
 }
 introFrame=requestAnimationFrame(draw)
}

async function run(replay=false){
 reel?.reset();
 if(sport){
   $('#now').textContent=stores[0].name;
   $('.rail').hidden=!sampleLinks.length;
   const motion=(!reduce.matches||replay)&&typeof stage.animate==='function';
   stopIntro();
   if(motion)playIntro();
   reel?.open(motion?(sport==='swim'?5350:1850):0);
   return
 }
 const id=++generation,i=current,s=stores[i],icon=teamButtons[i].querySelector('img');
 const motion=(!reduce.matches||replay)&&typeof stage.animate==='function';
 const next=document.createElement('div');
 next.innerHTML=sprite(s.items[1],badge(s),'side')+sprite(s.items[2],badge(s),'third')+sprite(s.items[0],badge(s),'lead');
 const [side,third,lead]=next.children;
 // Keep the current display intact while decoding. Only the newest tap wins.
 const images=[icon,...next.querySelectorAll('img')];
 await Promise.all(images.map(img=>img.decode().catch(()=>{})));
 if(id!==generation)return;
 if(motion&&scene.childElementCount&&scene.querySelector('.side')){
  outgoing??=scene.animate([{opacity:1},{opacity:0}],{duration:175,easing:'ease-in',fill:'forwards'});
  await outgoing.finished.catch(()=>{});
  if(id!==generation)return;
 }
 cancelMotion();
 lead.append(arrival);
 scene.replaceChildren(side,third,lead);
 if(i===3)scene.querySelectorAll('.piece').forEach(el=>el.classList.add('soccer'));
 scene.className=s.items[2].endsWith('0-09')?'cap':'';
 scene.setAttribute('aria-label',s.name+' — '+s.names.join(', '));
 $('#now').textContent=s.name;
 water.hidden=i!==0;
 atmosphere(i);
 if(motion&&images.every(img=>img.naturalWidth))enter(i,icon,lead,side,third);
 if(i===0&&!upload)reel?.open(motion?1770:0);
}
function select(i){
 current=i;const s=stores[i];host.dataset.team=i;
 ['ss-sheen','paper','surface','tone','spark'].forEach((n,k)=>host.style.setProperty('--'+n,s.colors[k]));
 if(!sport)teamButtons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 catalog();run();
}
$('#replay').onclick=()=>run(true);
reduce.addEventListener('change',()=>{if(reduce.matches)run()});

const menu=$('#menu'),nav=$('#links');
function toggle(open){menu.setAttribute('aria-expanded',open);nav.classList.toggle('open',open)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}});
select(0);

// Only show excerpts while the corresponding text is still featured by the store.
async function loadReviews(){
 const config=document.querySelector('[data-show-review-api]');
 if(!config)return;
 const url=new URL('/reviews/featured?limit=5',config.dataset.showReviewApi);
 const res=await fetch(url,{headers:{Accept:'application/json'}});
 if(!res.ok)return;
 const {reviews}=await res.json();
 const highlights=[
  'I uploaded our logo, sent one link, and parents ordered their own sizes and put names on the back. I didn’t collect a thing.',
  'Everyone ordered what they wanted, paid themselves, and it showed up at their house. I just planned the trip.',
  'I just shared my team logo, and it gave me a store, which was already perfect. Then I was able to keep designing and it became kind of addicting.'
 ];
 const list=(reviews||[]).filter(r=>r&&String(r.body||'').trim());
 if(!list.length)return;
 const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el};
 const cards=list.map(r=>{
  const fig=document.createElement('figure'),rating=Number(r.rating);
  const body=String(r.body).trim(),excerpt=highlights.find(h=>body.includes(h))||(body.length<=235?body:body.slice(0,220).replace(/\s+\S*$/,'')+'…');
  if(Number.isInteger(rating)&&rating>=1&&rating<=5){
   const stars=node('div','★'.repeat(rating)+'☆'.repeat(5-rating));stars.setAttribute('aria-label',rating+' out of 5 stars');fig.append(stars)
  }
  const name=node('figcaption',r.reviewer_name||'Stella & Sage customer');
  name.append(node('span',String(r.group_name||r.store_name||'').replace(/^Saphire Shooters$/i,'Sapphire Shooters')));
  fig.append(node('blockquote',/^[“"]/.test(excerpt)?excerpt:'“'+excerpt+'”'),name);
  if(body!==excerpt){const detail=document.createElement('details');detail.append(node('summary','Full review'),node('p',body));fig.append(detail)}
  return fig
 });
 $('.quotes').replaceChildren(...cards);$('#reviews').hidden=false;
 document.querySelectorAll('#ss-guest-home a[href="#reviews"]').forEach(link=>link.hidden=false);
}
loadReviews().catch(()=>{});
})();
