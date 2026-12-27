// Artwork-specific storefront entrances. Only draw over the current header image.
(() => {
'use strict';
// Keep the original keyframe coordinates and scale the full sequence, including replay.
const durationFor=team=>team[5]||4000;
const teams = {
  'j-combs-and-company-llc-2906': ['j-combs-and-company-llc-2906_logo_2e9ea353-1613-493d-ad9c-f62a55a5fd90.png','1786737618','Leather workshop','workshop','clean',5000],
  'champ-snackz-demo-649e9f': ['champ-snackz-demo-649e9f_logo.png','1796574294','Champ’s one-two',chef,'championship'],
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
// Four seconds, in the original 900-unit badge space. Keep the wordmark
// grounded. Animate the two shoulder/elbow/wrist chains in front of the ring.
function chef({g,t,raw,pulse,flare,shine,pi}){
 const s=2*t;
 if(s<.045||s>=3.41){
  raw();
  shine(1.68,1.98,'#fff3bd',.45);
  flare(425,589,68*pulse(1.75,1.83,1.92),'#ffcd2a');
  flare(626,275,50*pulse(1.83,1.91,1.99),'#ffcb18');
  return;
 }
 // Keyframes in seconds. A brief hold gives each impact a distinct silhouette.
 function pose(keys){
  let i=1;
  while(i<keys.length-1&&keys[i][0]<s)i++;
  const a=keys[i-1],b=keys[i],u=ease((s-a[0])/(b[0]-a[0]));
  return b.slice(1).map((v,j)=>a[j+1]+(v-a[j+1])*u);
 }
 const strength=(a,b,c,d)=>ease((s-a)/(b-a))*(1-ease((s-c)/(d-c)));
 const jab=strength(.57,.785,.865,1.17),cross=strength(1.026,1.28,1.39,1.76);
 const finish=strength(2.08,2.365,2.51,2.99),left=jab+finish,right=cross;
 // lean, lift, shoulder rotation, head tilt, approach
 const [dx,dy,roll,nod,z]=pose([
  [0,0,0,0,0,1],[.17,13,-12,.05,.04,1.02],[.44,49,17,.19,.16,.99],
  [.57,38,24,.25,.24,.97],[.77,90,-19,.48,.04,1.09],[.865,88,-13,.44,.06,1.07],
  [1.04,31,19,.28,.23,1],[1.27,-22,-12,-.06,-.075,1.12],[1.39,-16,-6,-.02,-.05,1.10],
  [1.65,24,13,.1,.12,1],[1.86,84,43,.45,.29,.96],[2.06,76,47,.48,.35,.94],
  [2.36,101,-15,.55,.045,1.11],[2.51,97,-7,.49,.07,1.10],
  [2.86,40,19,.22,.15,.99],[3.16,-5,-7,-.045,-.045,1.02],[3.37,0,0,0,0,1]]);
 // Each glove has its own guard, travel arc, angle, foreshortening and elbow.
 const L=pose([
  [0,261,440,.41,.91,233,543],[.2,248,414,.2,.98,226,535],
  [.43,304,400,.04,1.11,276,550],[.57,256,424,-.18,1.04,231,533],
  [.69,255,363,-.04,1.73,260,492],[.785,272,333,.29,2.55,323,468],
  [.865,275,338,.28,2.49,320,477],[1.09,257,423,.15,1.16,250,539],
  [1.32,205,385,.35,1.08,218,516],[1.54,248,427,.10,1,243,541],
  [1.8,290,438,.23,1.12,271,545],[2.07,229,486,-.64,1.08,272,564],
  [2.22,230,405,-.38,1.99,277,525],[2.365,274,319,.24,3.40,364,476],
  [2.51,280,317,.28,3.31,360,482],[2.68,248,362,.17,2.41,308,503],
  [2.97,270,444,.29,1.06,257,543],[3.18,258,425,.39,.93,231,535],[3.37,261,440,.41,.91,233,543]]);
 const R=pose([
  [0,611,307,.66,1.13,518,419],[.17,589,311,.46,1.13,521,444],
  [.46,587,395,-.07,1.15,550,511],[.8,619,413,.06,1.09,574,515],
  [1.025,603,440,.28,1.02,580,515],[1.166,647,362,.15,1.95,589,477],
  [1.28,606,317,-.26,2.89,515,444],[1.39,611,324,-.22,2.80,523,454],
  [1.59,622,395,-.05,1.56,568,498],[1.82,617,442,-.25,1.15,589,550],
  [2.09,628,423,-.2,1.07,610,538],[2.42,645,414,-.1,1.12,598,500],
  [2.85,558,402,-.2,1.19,547,521],[3.17,624,286,.72,1.16,522,404],
  [3.37,611,307,.66,1.13,518,419]]);
 const ink='#080405',skin='#ffdc90',honey='#ffb92d',shadow='#d8812c';
 const path=(d,color,w=0,stroke=ink)=>{
  const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}
  if(w){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
 };
 const disk=(x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=color;g.fill()};
 const part=d=>{g.save();g.clip(new Path2D(d));raw();g.restore()};
 g.lineJoin='round';g.lineCap='round';
 const shake=(time,amp)=>{
  const f=s-time;
  return f>0&&f<.22?Math.sin(68*f)*amp*(1-f/.22)**2:0;
 };
 const jolt=shake(.778,9)+shake(1.27,-14)+shake(2.35,21);
 g.translate(jolt,-Math.abs(jolt)*.5);
 // Reconstruct the missing area of the circular badge under the chef.
 part('M0 449H900V900H0Z');
 g.save();g.clip(new Path2D('M0 449H900V0H0Z'));
 g.translate(0,-8);g.scale(1,1.012);
 disk(425,467,345,'#ffd01b');disk(425,467,341,'#020000');
 disk(425,467,321,'#812507');
 g.save();g.beginPath();g.arc(425,467,321,0,pi*2);g.clip();
 for(let i=-700;i<880;i+=44)path('M'+i+' 0h20l-445 690h-20Z','#5e1704');
 g.restore();
 g.restore();
 disk(424,473,301,'#fff');disk(424,473,284,'#ffbf19');
 disk(395,475,263,'#ff970e');
 // Cast the moving head's shadow inside the orange disk.
 g.save();g.beginPath();g.arc(424,473,284,0,pi*2);g.clip();
 g.translate(dx-11,dy+38);
 g.translate(391,382);g.rotate(nod);g.scale(z,z);g.translate(-391,-382);
 path('M118 254 Q89 435 229 438 L340 446 Q457 500 494 323 L376 197Z','#9f3910');
 g.restore();
 function ribbon(){
  part('M0 671L106 671 350 605 Q361 601 374 592 Q398 562 448 580 Q470 585 485 580 L492 565 745 491 790 456 819 430 900 440V900H0Z');
 }
 function at(x,y){
  const a=(x-423)*z,b=(y-592)*z;
  return [423+a*Math.cos(roll)-b*Math.sin(roll)+dx*.12,592+a*Math.sin(roll)+b*(Math.cos(roll)-dy*.003)];
 }
 function torso(){
  g.save();g.translate(423+dx*.12,592);g.transform(z*Math.cos(roll),z*Math.sin(roll),-z*Math.sin(roll),z*(Math.cos(roll)-dy*.003),0,0);g.translate(-423,-592);
  path('M356 429Q407 446 432 416L461 425Q496 447 482 487Q470 517 486 620L387 643L343 553L296 492Z',honey,11);
  path('M340 526Q414 505 444 478Q433 545 456 594L433 630 372 611Z',ink);
  path('M379 571 Q384 559 399 561 L407 589 391 609Z M402 561 Q428 549 435 556 L443 592 415 602Z',skin,4);
  part('M293 500Q319 450 371 479L355 445Q392 463 414 450L448 425 469 455 474 502 Q458 550 472 571 L455 577 Q407 551 373 590 L337 548 317 548Z');
  path('M334 522Q333 548 350 552L377 607 M438 522 Q432 542 451 577',null,5);
  path('M391 424L415 428 423 445 388 485Q365 474 349 436Z','#dc8533',6);
  g.restore();
 }
 function head(){
  g.save();g.translate(391+dx,382+dy);g.rotate(nod);g.scale(z,z);g.translate(-391,-382);
  // Complete the ear and hat brim originally hidden by the glove.
  path('M165 374L343 329 337 443 Q299 416 259 417 Q183 465 148 393Z','#1e3455',10);
  path('M316 396Q246 365 259 416Q267 437 311 427L337 434Z',skin,9);
  path('M274 412Q278 386 306 411 Q281 399 286 421Z',ink);
  part('M119 324 Q82 224 183 171 Q216 80 314 87 Q404 35 466 123 Q481 143 485 164 C546 188 564 282 500 315 Q518 363 469 384 Q474 419 423 455 Q406 467 339 449 L308 432 Q277 422 262 398 Q226 400 213 434 C158 432 120 391 139 350 Q126 342 119 324 Z');
  const blink=strength(.28,.31,.36,.391)+strength(1.775,1.805,1.86,1.90);
  if(blink>0){
   g.save();g.globalAlpha=blink;
   path('M329 358 Q368 365 398 366 L398 411 Q306 431 329 358 M414 368L453 351 Q455 379 461 393 Q411 422 414 368',skin);
   path('M333 375Q364 387 387 381 M422 379 Q443 382 454 369',null,5);
   g.restore();
  }
  g.restore();
 }
 // Overlapping tapered muscle contours share a single outline at the elbow.
 function arm(a,sign,depth){
  const [x,y,angle,k,ex,ey]=a;
  const [sx,sy]=at(sign<0?322:451,sign<0?502:452);
  const reach=(54-26*depth)*k,wx=x-reach*Math.sin(angle),wy=y+reach*Math.cos(angle);
  function segment(ax,ay,bx,by,r,wrist,line){
   const d=Math.hypot(by-ay,bx-ax)||1;
   g.save();g.translate(ax,ay);g.rotate(Math.atan2(by-ay,bx-ax));g.scale(d/100,r/32);
   const form=wrist?'M0 -32Q39 -37 100 -25V24Q53 34 0 32Z':'M0 -29Q23 -35 56 -27 Q82 -30 100 -30 L100 30 Q44 36 0 31Z';
   if(line){path(form,ink,14);g.restore();return}
   path(form,skin);
   g.save();g.clip(new Path2D(form));
   path('M-2 29 Q56 26 80 -6 Q85 12 111 3 L107 44H-4Z',wrist?honey:shadow);
   path('M1 -24Q24 -38 92 -26 Q51 -27 42 -18 Q27 -25 1 -24Z','#fff');
   if(wrist)path('M14 -13 Q31 -22 68 -18 Q37 -18 14 -13Z',ink);
   else path('M23 -26Q46 -22 53 -2 Q44 -19 23 -26Z',ink);
   g.restore();
   g.restore();
  }
  const er=31+depth*9;
  for(const line of [true,false]){
   disk(sx,sy,32+(line?8:0),line?ink:skin);disk(ex,ey,er+(line?8:0),line?ink:skin);
   segment(sx,sy,ex,ey,32,false,line);
   segment(ex,ey,wx,wy,er,true,line);
  }
 }
 // Model the knuckles turning toward the camera. At full extension the
 // fingers hide most of the cuff and the thumb rolls under the palm.
 function glove(a,sign,d){
  const [x,y,angle,k]=a;
  g.save();g.translate(x,y);g.rotate(angle);g.scale(-sign*k,k);
  g.save();g.globalAlpha=.26;disk(-1,8,46,'#651704');g.restore();
  const w=8-3.4*d;
  g.save();g.translate(0,44-20*d);g.scale(1-.12*d,1-.55*d);
  path('M-37 -18Q1 -25 37 -14L38 19Q2 30 -37 21Z','#910304',w);
  path('M-35 -14L-1 -12V22L-35 20Z','#d81204');
  path('M-35 12Q-25 15 -7 15L-6 23 -35 19Z','#ff9617');
  path('M-37 1Q-10 9 38 5',null,2);g.restore();
  g.save();g.translate(0,4*d);g.scale(1+.09*d,1+.06*d);
  path('M-45 10C-55 -33 -29 -47 1 -46 C38 -45 46 -29 43 4 Q56 40 16 45 Q-36 48 -45 10Z','#950300',w);
  path('M-44 4Q-50 -43 -1 -44 Q42 -44 42 -7 Q31 25 -7 25 Q-37 24 -44 4Z','#e91e06');
  path('M-43 -11Q-42 -40 -3 -44 Q34 -43 41 -19 C35 21 -26 33 -43 -11Z','#ff410e');
  path('M-42 -21Q-23 -61 29 -35 Q35 -31 39 -23 Q26 -31 12 -31 L8 -10 4 -31 -1 -2 -5 -32 -14 -16 -10 -33 Q-26 -34 -42 -21Z','#ffcf44');
  path('M-34 -29 Q-20 -44 4 -41Q-15 -38 -34 -29Z','#fff5aa');
  path('M-36 1 Q-26 28 18 21 Q-21 33 -36 1Z',ink);
  g.save();g.translate(37+4*d,19+6*d);g.rotate(.56+.42*d);g.scale(1,.98-.34*d);
  path('M-10 -16Q7 -27 14 -9 Q20 17 -6 19 Q-18 17 -15 5','#d40a02',w*.73);
  path('M-10 -13Q9 -25 12 0 Q-3 10 -10 -13Z','#ff4f07');
  path('M-8 -14 Q3 -23 10 -10 Q1 -14 -8 -7Z','#ffc73b');g.restore();
  g.restore();g.restore();
  if(d>.6)flare(x-sign*19*k,y-31*k,20*k*ease((d-.6)/.4),'#ffad1e');
 }
 // A dragged contour on approach and a burst that stays at the contact
 // point when the glove draws back. No flashing full-canvas overlays.
 function accent(time,x,y,r,sign){
  const f=(s-time)/.38;
  if(f<-.20||f>=1)return;
  const u=sat(f);
  g.save();g.translate(x,y);g.scale(sign,1);g.rotate(-.12+.17*u);
  g.globalAlpha=ease(1+f/.20)*(1-ease((u-.18)/.82));
  for(let i=0;i<13;i++){
   if(i===0||i===1||i===12)continue;
   const a=i*2*pi/13,rr=(1.05+u*.32)*r,tip=rr+r*(i%2?.18:.42)*(1-u);
   g.save();g.rotate(a);
   g.beginPath();g.moveTo(rr*(.83+.17*u),-r*.11*(1-u));g.lineTo(tip,0);g.lineTo(rr*(.83+.17*u),r*.09*(1-u));g.closePath();
   g.strokeStyle='#521700';g.lineWidth=5;g.stroke();g.fillStyle=i%2?'#fffcd4':'#ffcb14';g.fill();g.restore();
  }
  // Travelling flecks continue outward after the glove has stopped.
  for(let i=0;i<9;i++){
   g.save();g.rotate(1.21+i*.49);
   g.translate(r*(1+(.24+i%3*.073)*u),0);
   g.scale(.40+.59*u,.40+.59*u);
   path('M0 0L39 -4L52 4 5 6Z',i%2?'#fffbd7':'#ffc524',3,'#701800');
   g.restore();
  }
  g.restore();
 }
 function swoosh(when,x,y,sign){
  const u=(s-when+.26)/.41;
  if(u<0||u>1)return;
  g.save();g.translate(x,y);g.scale(sign*1.03,1.03);
  g.globalAlpha=.9*Math.sin(pi*u);
  g.translate(0,55-115*u);
  path('M23 239 Q-202 194 -117 -39 Q-227 196 23 239Z','#fff4c6');
  path('M-43 228 Q-171 185 -150 42 Q-201 182 -43 228Z','#ffb805',2,'#802200');
  path('M-43 202 Q-129 137 -100 59 Q-151 133 -43 202Z','#fff9c9');
  g.restore();
 }
 swoosh(.78,272,333,1);swoosh(1.28,606,317,-1);swoosh(2.36,274,319,1);
 arm(R,1,right);arm(L,-1,left);
 torso();head();
 accent(.78,272,333,132,1);accent(1.28,606,317,153,-1);accent(2.36,274,319,177,1);
 if(left){glove(R,1,right);glove(L,-1,left)}
 else{glove(L,-1,left);glove(R,1,right)}
 ribbon();
 const blend=1-strength(.045,.077,3.355,3.41);
 if(blend>0){g.globalAlpha=blend;raw();g.globalAlpha=1}
 flare(618,283,74*strength(3.24,3.344,3.35,3.41),'#ffb617');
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
 if(hero?.dataset.clubSport==='swimming'&&hero.hasAttribute('data-matchday'))return;
 const img=hero?.querySelector('img.ps-logo-img'), art=img?.closest('.ps-v3-art');
 if(!art||!team||!state||!match(team,img.src)||art.querySelector('.ss-team-replay'))return;
 const workshop=team[3]==='workshop';
 if(workshop&&!window.SSCombsWorkshop)return;
 const replay=doc.createElement('button'),canvas=doc.createElement('canvas');
 replay.type='button';replay.className='ss-team-replay';
 replay.setAttribute('aria-label','Replay logo animation: '+team[2]);
 canvas.width=workshop?1440:720;canvas.height=720;canvas.setAttribute('aria-hidden','true');
 if(!canvas.getContext('2d'))return;
 replay.append(canvas);art.append(replay);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,playing=false,active=false,observer,run=0,props;
 function reveal(){
  if(hero.dataset.ssIntro==='pending')delete hero.dataset.ssIntro;
 }
 // Cancelling a run must not uncover the image between two canvas frames.
 function cancel(){
  ++run;cancelAnimationFrame(frame);observer?.disconnect();
 }
 function stop(){
  cancel();
  if(workshop)hero.removeAttribute('data-combs-still');
  hero.removeAttribute('data-team-playing');
  reveal();
 }
 function sync(){
  const wasActive=active;
  active=state.dataset.logoAnimation===(team[4]||'clean')&&match(team,img.src);
  hero.toggleAttribute('data-team-entry',active);
  hero.toggleAttribute('data-champ-entry',active&&team[3]===chef);
  if(workshop)hero.toggleAttribute('data-combs-entry',active);
  if(!active&&wasActive)stop();
  if(preview&&active&&!wasActive&&reduce.matches){
   if(workshop)play(false,true);else reveal();
  }
 }
 function render(progress){
  try{
   if(workshop)window.SSCombsWorkshop.draw(canvas,props,progress*durationFor(team)/1000);
   else paint(canvas,img,team[3],2*progress);
  }catch{stop();return false}
  if(workshop)hero.toggleAttribute('data-combs-still',progress===1);
  hero.toggleAttribute('data-team-playing',progress<1);
  reveal();
  return true;
 }
 async function play(manual=false,still=false){
  sync();if(!active||(!manual&&hero.dataset.ssIntro==='static'))return;
  cancel();
  if(!workshop&&!manual&&reduce.matches){stop();return}
  const ticket=run,duration=durationFor(team);
  const current=()=>ticket===run&&active&&art.isConnected&&(manual||hero.dataset.ssIntro!=='static');
  // Fetch the ink sample and workshop props in parallel. Neither the CSS
  // entrance nor a stale decode may expose the flat artwork in the meantime.
  const fit=window.SSStorefrontV3?.logoContrast(doc);
  try{await img.decode()}catch{if(!img.naturalWidth){if(current())stop();return}}
  if(!current())return;
  if(workshop&&!props){
   try{props=await window.SSCombsWorkshop.load(img)}catch{if(current())stop();return}
  }
  await fit;
  if(!current())return;
  if(still||(!manual&&reduce.matches)){if(workshop)render(1);else stop();return}
  let start;
  function tick(now){
   if(!current())return;
   if(!img.naturalWidth||(!workshop&&!manual&&reduce.matches)){stop();return}
   start??=now;
   const progress=!manual&&reduce.matches?1:Math.min(1,(now-start)/duration);
   if(progress===1&&!workshop){stop();return}
   if(render(progress)&&progress<1)frame=requestAnimationFrame(tick);
  }
  // Hold the actual opening frame while offscreen. Only the animation clock
  // waits for visibility, so a slow scroll never exposes the static original.
  if(!preview&&!manual&&'IntersectionObserver' in window){
   if(!render(0))return;
   observer=new IntersectionObserver(entries=>{
    if(current()&&entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.45)){
     observer.disconnect();frame=requestAnimationFrame(tick);
    }
   },{threshold:[.45]});observer.observe(art);
  }else frame=requestAnimationFrame(tick);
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
 function enter(fromProduct){
  sync();if(!active)return;
  const seen='ss-team-seen:'+location.pathname;
  try{
   fromProduct=fromProduct||!!sessionStorage.getItem(seen);
   sessionStorage.setItem(seen,'1');
  }catch{}
  if(!workshop&&(reduce.matches||fromProduct)){stop();return}
  play(false,reduce.matches||fromProduct);
 }
 enter(returning&&nav!=='reload');
 window.addEventListener('pagehide',()=>{
  cancel();
  // Safari can take its page snapshot between any two frames.
  if(workshop&&active&&props&&hero.hasAttribute('data-team-playing'))render(1);
 });
 window.addEventListener('pageshow',e=>{
  if(!e.persisted)return;
  try{sessionStorage.removeItem(key)}catch{}
  enter(leavingForProduct);leavingForProduct=false;
 });
}
const admin=document.querySelector('[data-ss-a3]');
if(admin){
 const team=teams[admin.dataset.handle];
 if(!admin.dataset.clubPreview&&match(team,admin.dataset.logo)){
  for(const option of admin.querySelectorAll('select[data-a3-field="logo_animation"] option[value="'+(team[4]||'clean')+'"]'))option.textContent=team[2]+' · '+(admin.dataset.handle==='clearwater-sharks-3978'?5.25:durationFor(team)/1000)+' seconds';
  const frame=admin.querySelector('[data-a3-frame]');
  frame?.addEventListener('load',()=>{if(frame.contentDocument)attach(frame.contentDocument,true)});
 }
}else attach(document);
})();
