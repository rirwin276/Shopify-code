
/* Shared storefront presentation helpers. No product or checkout writes. */
(function(){
 "use strict";
 var THEME=["stadium","minimal","heritage","night","coastal","heritage_classic"], ANIM=["stadium","championship","velocity","clean","off"], HEAD=["theme","athletic","modern","varsity"];
 // The private theme is available only on the designated collection or its appearance editor.
 if(document.querySelector('#ss-private-store-state[data-ss-saddle], [data-ss-a3][data-ss-saddle]'))THEME.push("saddle_leather");
 function color(v,f){return /^#[a-f0-9]{6}$/i.test(String(v||""))?String(v).toLowerCase():f}
 function contrast(hex){var n=[1,3,5].map(function(i){var x=parseInt(hex.slice(i,i+2),16)/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)});return n[0]*.2126+n[1]*.7152+n[2]*.0722>.179?"#111111":"#ffffff"}
 function normalize(s){
  s=s&&typeof s==="object"?s:{};
  var legacy={pro:"night",heritage:"heritage",spray:"stadium",split:"coastal",gradient:"coastal",classic:"minimal",original:"minimal"};
  var theme=THEME.includes(s.theme_v3)?s.theme_v3:legacy[s.layout]||(s.style==="dark"?"night":s.pattern==="stripes"?"heritage":s.pattern==="dots"?"stadium":s.pattern==="diagonal"||s.style==="bold"?"coastal":"minimal");
  if(s.enabled===false&&!THEME.includes(s.theme_v3))theme="minimal";
  var primary=color(s.primary_color,"#1f2937"),secondary=color(s.secondary_color,"#d4af37");
  return {version:3,enabled:true,theme_v3:theme,primary_color:primary,secondary_color:secondary,logo_primary_color:color(s.logo_primary_color,primary),logo_secondary_color:color(s.logo_secondary_color,secondary),logo_animation:ANIM.includes(s.logo_animation)?s.logo_animation:"clean",heading_style:HEAD.includes(s.heading_style)?s.heading_style:"theme",grid_columns:[2,3,4].includes(Number(s.grid_columns))?Number(s.grid_columns):4,welcome_message:String(s.welcome_message||"").slice(0,180),show_welcome:s.show_welcome!==false,announcement:String(s.announcement||"").slice(0,120),show_announcement:!!s.show_announcement,catalog_enabled:s.catalog_enabled!==false,featured_enabled:s.featured_enabled!==false,show_benefits:s.show_benefits!==false};
 }
 function apply(doc,input){
  var state=doc.getElementById("ss-private-store-state"),main=doc.getElementById("MainContent");if(!state||state.dataset.v3!=="true"||!main)return;
  var s=normalize(input);
  if(s.theme_v3==="saddle_leather"&&!state.hasAttribute("data-ss-saddle"))s.theme_v3="night";
  delete state.dataset.ssLaunchIntro;
  state.dataset.themeV3=s.theme_v3;state.dataset.logoAnimation=s.logo_animation;state.dataset.headingStyle=s.heading_style;state.dataset.gridColumns=String(s.grid_columns);
  main.style.setProperty("--ss-team-primary",s.primary_color);main.style.setProperty("--ss-team-secondary",s.secondary_color);main.style.setProperty("--ss-team-primary-text",contrast(s.primary_color));main.style.setProperty("--ss-team-secondary-text",contrast(s.secondary_color));main.style.setProperty("--ss-v3-columns",String(s.grid_columns));
  var welcome=doc.querySelector(".ps-v3 .ps-sub"),benefits=doc.querySelector(".ps-v3-benefits"),announcement=doc.querySelector("[data-ss-v3-announcement]");
  if(welcome){welcome.textContent=s.welcome_message||"Your group’s custom gear, made to order.";welcome.hidden=!s.show_welcome}
  if(benefits)benefits.hidden=!s.show_benefits;
  if(announcement){announcement.textContent=s.announcement;announcement.hidden=!(s.show_announcement&&s.announcement)}
  var hero=doc.querySelector(".ps-v3");if(hero)hero.dataset.animation=s.logo_animation;
  return s;
 }
 // The intro is transient. Keep the source image and its measured box in the DOM,
 // and hand the last frame back to it. Never read pixels or export a canvas.
 function launchable(style){return style==="arena"||style==="studio"}
 function arenaButton(doc,hero,img,state){
  if(!hero||!img||!launchable(state.dataset.ssLaunchIntro)||state.dataset.logoAnimation!=="off"||
     hero.matches("[data-team-entry],[data-ss-gold]")||!doc.createElement||!img.closest)return;
  const art=img.closest(".ps-v3-art");
  if(!art||art.querySelector(".ss-arena-replay")||img.closest("button,a"))return;
  const button=doc.createElement("button");
  button.type="button";button.className="ss-arena-replay";
  button.setAttribute("aria-label","Replay team logo animation");
  button.title="Replay animation";
  button.addEventListener("click",()=>{
   if(launchable(state.dataset.ssLaunchIntro)&&state.dataset.logoAnimation==="off"&&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches)replay(doc,"off",false);
  });
  art.appendChild(button);
 }

 function playArena(doc,hero,img,state){
  if(!doc.createElement||!img.closest)return;
  const art=img.closest(".ps-v3-art"),win=doc.defaultView||window;
  if(!art||!win.requestAnimationFrame||!art.clientWidth||!art.clientHeight)return;
  const surface=doc.createElement("canvas"),ctx=surface.getContext("2d");
  if(!ctx)return;
  const width=art.clientWidth,height=art.clientHeight;
  const ratio=Math.min(3,Math.max(2,win.devicePixelRatio||1),1400/Math.max(width,height));
  surface.width=Math.round(width*ratio);surface.height=Math.round(height*ratio);
  surface.setAttribute("aria-hidden","true");surface.className="ss-arena-stage";
  const source=img.currentSrc||img.src,style=state.dataset.ssLaunchIntro;
  const reduced=win.matchMedia("(prefers-reduced-motion: reduce)");
  // Screen geometry uses the same measured ink bounds as the static image.
  const iw=img.offsetWidth,ih=img.offsetHeight;
  if(!(iw&&ih&&img.naturalWidth&&img.naturalHeight))return;
  const fit=win.getComputedStyle(img).objectFit==="contain"?Math.min(iw/img.naturalWidth,ih/img.naturalHeight):0;
  const box={x:img.offsetLeft+iw/2-width/2,y:img.offsetTop+ih/2-height/2,
   w:fit?img.naturalWidth*fit:iw,h:fit?img.naturalHeight*fit:ih};
  // A rig is specific to one exact, versioned upload. Replaced artwork always
  // uses the universal team sequence, even if the collection keeps its name.
  const handle=doc.querySelector("[data-ss-store-access][data-ss-store-handle]")?.dataset.ssStoreHandle;
  let eagle=false,frog=false;
  try{
   const u=new URL(img.src,doc.baseURI);
   frog=handle==="bone-frog-test-3978"&&u.pathname.endsWith("/bone-frog-test-3978_logo.png")&&
    u.searchParams.get("v")==="1797382792"&&Math.abs(img.naturalWidth/img.naturalHeight-1486/853)<.015;
   eagle=handle==="summit-eagles-demo-448d16"&&u.pathname.endsWith("/summit-eagles-demo-448d16_logo.png")&&
    u.searchParams.get("v")==="1797375068"&&Math.abs(img.naturalWidth/img.naturalHeight-1211/1248)<.012;
  }catch{}
  const render=style==="studio"?studioArtwork(ctx,doc,img,box,width,height,frog,
   color(state.dataset.primary,"#182d46"),color(state.dataset.secondary,"#db9851")):
   arenaArtwork(ctx,doc,img,box,width,height,eagle,color(state.dataset.primary,"#0b2948"),color(state.dataset.secondary,"#ffbd14"));
  let raf=0,start,dead=false;
  function stop(){
   if(dead)return;dead=true;
   win.cancelAnimationFrame(raf);
   if(surface.parentNode)hero.classList.remove("ss-v3-playing");
   surface.remove();delete hero.dataset.ssArena;
   doc.removeEventListener("visibilitychange",stop);
   win.removeEventListener("resize",resize);
  }
  function resize(){if(width!==art.clientWidth||height!==art.clientHeight)stop()}
  function tick(now){
   if(dead)return;
   if(start===undefined)start=now;
   const t=(now-start)/1000;
   if(t>=4||reduced.matches||!art.isConnected||doc.hidden||!img.naturalWidth||state.dataset.ssLaunchIntro!==style||
      (img.currentSrc||img.src)!==source||hero.matches("[data-team-entry],[data-ss-gold]")){stop();return}
   try{
    render(t);
    if(!surface.parentNode){art.appendChild(surface);hero.dataset.ssArena="playing"}
    raf=win.requestAnimationFrame(tick);
   }catch{stop()}
  }
  win.addEventListener("resize",resize,{passive:true});
  doc.addEventListener("visibilitychange",stop);
  tick(win.performance.now());
  return stop;
 }

 function arenaArtwork(g,doc,img,box,w,h,eagle,primary,secondary){
  const pi=Math.PI,navy="#071536",cream="#fff2dc",gold="#ffbd05",teal="#008888";
  const unit=h/1440,half=w/(2*unit);
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
  function pose(t,keys){
   let i=1;
   while(i<keys.length-1&&keys[i][0]<t)i++;
   const a=keys[i-1],b=keys[i],u=ease((t-a[0])/(b[0]-a[0]));
   return b.slice(1).map((v,j)=>a[j+1]+(v-a[j+1])*u);
  }
  const parts=new Map();
  function shape(path,fill,stroke,size){
   let p=parts.get(path);
   if(!p){p=new Path2D(path);parts.set(path,p)}
   if(stroke){g.lineJoin="round";g.strokeStyle=stroke;g.lineWidth=size;g.stroke(p)}
   if(fill){g.fillStyle=fill;g.fill(p)}
  }
  function tint(x,y,x2,y2,stops){
   const gr=g.createLinearGradient(x,y,x2,y2);
   stops.forEach(([u,c])=>gr.addColorStop(u,c));return gr;
  }
  function light(x,y,r,c,alpha=1){
   if(r<1||alpha<=0)return;
   g.save();g.globalAlpha*=alpha;
   // Keep ambient light inside the frame, without a hard cutoff.
   const sx=Math.min(1,Math.max(1,half-Math.abs(x))/r),sy=Math.min(1,Math.max(1,706-Math.abs(y))/r);
   if(r>290){g.translate(x,y);g.scale(sx,sy);x=0;y=0}
   const l=g.createRadialGradient(x,y,0,x,y,r);
   l.addColorStop(0,c);l.addColorStop(.25,c+"7f");l.addColorStop(1,c+"00");
   g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  function glint(x,y,r,c){
   if(r<1)return;
   light(x,y,1.4*r,c,.9);
   g.save();g.translate(x,y);g.scale(r,r);
   shape("M-1 0 Q-.06 -.04 0 -.72 Q.06 -.04 1 0 Q.06 .04 0 .72 Q-.06 .04 -1 0","#fff");
   g.restore();
  }
  function burst(t,start,x,y,c,count=30){
   const dt=t-start;if(dt<0||dt>1.1)return;
   g.save();
   for(let j=0;j<count;j++){
    const k=(j*17%23)/23,a=j*2.4+.2,s=dt*(1.08-.27*k);
    const extent=1050*(k+.25)*(1-(1-s)**3);
    const dx=Math.cos(a)*extent,dy=Math.sin(a)*extent*.6;
    g.save();g.translate(x+dx,y+dy+360*s*s);g.rotate(a+s*k*7);
    g.globalAlpha*=1-ease((s-.25)/.58);
    g.fillStyle=[c,"#fff",cream,c][j%4];
    g.fillRect(-11,-3,12+36*k,Math.max(.6,10*Math.abs(Math.cos(k*10+s*7))));
    g.restore();
   }
   g.restore();
  }
  // Wheel at the shoulder, then flex the wrist. Each primary feather lags
  // behind the previous one. A second row covers the roots on the downbeat.
  function wing(t,side,spread,lift,fold){
   const delay=side===1 ? .02 : 0;
   const bank=lift*.11+Math.sin(t*9-delay)*.04;
   const span=Math.min(1.2,(half-140)/1060);
   const palette=tint(0,0,0,395,[[0,"#fffef9"],[.55,"#e8f7f9"],[1,"#45a6af"]]);
   g.save();g.scale(side,1);g.translate(95,18);
   g.scale(span*(.24+.76*spread),.65+spread*.35);
   g.rotate(.86*fold-.13*lift);
   // Shoulder and the navy underside.
   shape("M10 43 Q249 -142 443 -118 L625 -120 Q594 101 356 280 L134 360Z",navy,cream,20);
   g.translate(367,-90);
   for(let j=7;j>=0;j--){
    const a= j/7;
    const len=(647-205*a)*(1-.16*fold);
    const bend=.21*Math.sin(9.3*t-a*.9-delay);
    const angle=-.47+.88*a-.24*lift+bank+a*bend+fold*.48;
    g.save();g.translate(-109*a,248*a);g.rotate(angle);g.scale(len/620,1);
    shape("M-84 -18 Q198 -22 605 -108 Q490 46 251 90 Q49 135 -64 99Z",cream,navy,20);
    shape("M-68 -8 Q138 1 555 -82 Q357 25 278 32 L349 31 Q210 87 0 95Z",palette);
    shape("M-80 40 Q147 55 427 -29 Q267 55 158 75 L224 73 Q146 105 -66 105Z",navy);
    shape("M225 21 Q364 -4 500 -55 Q391 -4 225 39Z",j===1||j===5?gold:teal);
    shape("M12 71 Q169 67 268 33 Q129 103 25 94Z",j===1||j===5?gold:teal);
    g.restore();
   }
   g.translate(-367,90);
   for(let j=4;j>=0;j--){
    g.save();g.translate(-j*29,j*79);g.rotate(-.31+j*.078-lift*.05);g.scale(1-j*.036,.89);
    shape("M41 -12 Q301 -85 616 -63 Q408 118 176 113 L34 97Z",teal,navy,27);
    shape("M88 0 Q244 -55 526 -52 Q415 -31 339 10 L405 -5 Q271 40 111 61Z",cream);
    shape("M81 41 Q286 22 498 -21 Q308 78 106 86Z",navy);
    g.restore();
   }
   g.restore();
  }
  function head(jaw,blink,gaze,fire){
   // The head/wordmark seam and jaw hinge are authored on the 1254px
   // transparent original. The upload retained x=22..1233, y=6..1254.
   const original=()=>g.drawImage(img,22,6,1211,1248);
   g.save();
   g.clip(new Path2D("M0 0H1254V600H918L850 617L767 619L649 622L459 620L317 621L220 630L173 657L137 681H0Z"));
   if(jaw<=.001)original();
   else{
   g.save();
   // Cut only the movable lower mandible. Keep the hooked upper bill, nape,
   // cheek and eye in their original relationship throughout the call.
   g.clip(new Path2D("M0 0H1254V580H1015V368Q994 363 980 353Q928 338 930 420L880 391L844 358L785 349L780 380L870 470L830 476Q832 540 953 593L960 650L800 710H0Z"));
   original();g.restore();
   if(jaw>.01){
    g.save();g.translate(803,352);
    g.rotate(jaw*.1);
    shape("M-12 -7 Q60 -40 163 -10 L129 50 L66 162 L-33 16Z",navy);
    shape("M9 6 Q57 -25 130 -4 Q81 18 65 77Z","#772331");
    shape("M31 10 Q54 8 72 14 L100 93Z","#d96747");
    g.restore();
   }
   g.save();g.translate(802,354);g.rotate(.51*jaw);g.translate(-802,-354);
   shape("M844 376 Q920 455 960 471 Q977 513 960 535 Q925 499 821 405Z",navy,cream,43);
   shape("M786 349 Q831 341 851 367 Q889 376 958 426 Q994 500 962 550 Q897 484 761 374Z",navy,navy,8);
   shape("M756 361 Q814 344 838 361 C870 383 875 423 946 478 L942 463 Q926 436 877 392 Q916 404 931 424 Q917 353 978 348 Q918 377 958 462 Q974 497 960 525 Q914 479 827 403 Q779 368 756 361Z",gold);
   // Upper lip tapers back into the original bill.
   shape("M790 353 Q853 326 868 395 Q843 349 798 360 L787 367Z",navy);
   g.restore();
   }
   g.save();
   const lid=new Path2D("M756 207 Q796 228 844 241 Q816 283 777 258 Q753 243 756 207Z");
   g.clip(lid);g.fillStyle=gold;g.fillRect(744,200,115,90);
   g.fillStyle=navy;g.beginPath();g.arc(812+gaze,229+blink*9,21,0,2*pi);g.fill();
   g.fillStyle="#fff";g.beginPath();g.arc(820+gaze,240,5,0,2*pi);g.fill();
   if(blink>0){g.translate(0,blink*68);shape("M720 106H890V260Q804 239 720 195Z",navy)}
   g.restore();
   glint(820+gaze,240,69*fire,gold);
   g.restore();
  }
  function summit(t,pulse){
   const [spread,lift,fold,scale,dx,dy,tilt,neck,jaw]=pose(t,[
    // Wing extension, upstroke, fold, distance, neck, pitch and bill.
    [0,0,0,1,1,0,0,0,1,0],[.13,0,0,1,1,-10,4,.02,1,0],
    [.39,.18,-.55,.85,.9,-40,21,.11,.91,0],
    [.63,.84,.3,.2,.74,23,17,-.08,1.11,.05],
    [.92,1,1,0,.694,65,-41,-.37,1.32,1],
    [1.19,.97,.93,.02,.71,70,-38,-.35,1.32,.89],
    [1.52,.85,-1,.4,.81,9,12,-.1,1.15,.12],
    [1.78,.71,-.7,.44,.82,-8,15,.05,1.09,0],
    [2.09,1,.98,0,.71,69,-32,-.27,1.31,.87],
    [2.27,.99,1,0,.713,69,-30,-.3,1.32,.85],
    [2.56,.84,-.45,.35,.78,22,16,-.16,1.16,.18],
    [2.82,.22,-.3,.85,.94,-16,25,.07,.98,0],
    [3.02,0,0,1,1.052,16,1,-.035,1,0],
    [3.38,0,0,1,1,0,0,0,1,0],
    [4,0,0,1,1,0,0,0,1,0]]);
   const blink=pulse(.16,.23,.33)+pulse(1.58,1.65,1.74)+pulse(3.14,3.21,3.3);
   const fire=pulse(.64,.84,1.12)+pulse(2,2.1,2.3)+pulse(3.38,3.49,3.63);
   light(0,-48,1190,teal,.52*spread);
   light(0,20,890,gold,.68*(pulse(.58,.97,1.3)+pulse(1.9,2.14,2.55)));
   if(spread>0){
    g.save();g.globalAlpha=ease(spread*2.3);
    wing(t,-1,spread,lift,fold);wing(t,1,spread,lift,fold);
    g.restore();
   }
   burst(t,.78,0,-21,gold,27);burst(t,2.04,0,-25,teal,34);
   g.save();g.scale(scale,scale);g.translate(-627.5,-630);
   if(t<.1||t>3.3)g.drawImage(img,22,6,1211,1248);
   else{
    // Neck stretches behind the rigid wordmark, never through the text.
    if(t>.08&&t<3.34){
     g.save();g.globalAlpha=ease((t-.08)/.2)*(1-ease((t-3)/.34));
     shape("M177 708Q163 395 493 304L723 291Q650 566 965 632L928 706Z",navy,cream,25);
     shape("M209 658Q270 459 456 416L379 541L510 487L402 653Z",teal);
     shape("M770 513Q820 600 935 636L800 640Z",teal);
     g.restore();
    }
    g.save();g.translate(561+dx,534+dy);g.rotate(tilt);g.scale(neck,neck);g.translate(-561,-534);
    head(jaw,blink,-13*pulse(.13,.38,.61)+8*spread,fire);g.restore();
    g.save();
    g.clip(new Path2D("M0 704L173 699L192 713L208 668L242 645L277 627L647 623L866 618L969 601L1044 601L1254 597V1254H0Z"));
    g.drawImage(img,22,6,1211,1248);
    g.restore();
   }
   g.restore();
   burst(t,2.86,0,115,gold,29);
   glint(193,-392,72*pulse(3.38,3.49,3.63),gold);
   glint(-360,162,146*pulse(3.23,3.36,3.6),cream);
  }
  // For other teams the art itself supplies the silhouette of a dimensional
  // badge. No mascot assumptions, no sample logos and no remote artwork.
  // Only cache the visible mark. Rim highlights are narrow enough for a
  // smaller mask, leaving the original at the device's full resolution.
  const left=Math.max(-w/2,box.x-box.w/2),top=Math.max(-h/2,box.y-box.h/2);
  const cw=Math.min(w/2,box.x+box.w/2)-left,ch=Math.min(h/2,box.y+box.h/2)-top;
  function plate(fill){
   const c=doc.createElement("canvas");
   const ratio=Math.min(2,512/Math.max(cw,ch));
   c.width=Math.ceil(cw*ratio);c.height=Math.ceil(ch*ratio);
   const s=c.getContext("2d");s.scale(c.width/cw,c.height/ch);
   s.drawImage(img,box.x-left-box.w/2,box.y-top-box.h/2,box.w,box.h);
   s.globalCompositeOperation="source-in";s.fillStyle=fill;s.fillRect(0,0,cw,ch);
   return c;
  }
  const accent=!eagle&&plate(secondary),edge=!eagle&&plate(navy);
  function stadiumLamp(side,open,wave,beam){
   const x=(half-244)*side,y=-138-245*open;
   g.save();g.translate(x,y);g.rotate(side*.2);
   shape("M-143 -107H143V107H-143Z",navy,"#a4b7c0",10);
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const bright=ease((wave-.075*(side*j+k))/ .34);
    const bx=-99+j*66,by=-66+k*66;
    g.save();g.translate(bx,by);g.beginPath();g.arc(0,0,26,0,2*pi);
    g.fillStyle="#425571";g.fill();g.globalAlpha*=bright;
    g.fillStyle=cream;g.fill();light(0,0,64,"#fff6d2",bright);g.restore();
   }
   g.restore();
   const target=side*half*(.1+Math.cos(beam*1.6)*.69);
   g.save();
   g.globalAlpha*=.42*ease(wave);
   g.fillStyle=tint(x,y,x,497,[[0,"#ffffef"],[.2,secondary+"a6"],[1,secondary+"00"]]);
   g.beginPath();g.moveTo(x-110,y);g.lineTo(x+110,y);g.lineTo(target+418,508);g.lineTo(target-418,508);g.fill();
   g.restore();
   light(x,y,370,"#fff9e2",.65*ease(wave));
  }
  // Build the two curved seating tiers and ribbon boards once. Moving
  // lights and flashes pass over the cached seating, not through the logo.
  function grandstand(){
   const c=doc.createElement("canvas");c.width=Math.min(800,g.canvas.width);c.height=Math.round(g.canvas.height*.52*c.width/g.canvas.width);
   const f=c.getContext("2d");
   f.setTransform(c.width/(2*half),0,0,c.height/755,0,0);
   const edgeX=half*.97;
   const arc=(x,y)=>y-(x*x)/(half*half)*230;
   f.save();f.translate(half,115);
   let seed=625;
   const random=()=>{seed=(seed*48271)%2147483647;return seed/2147483647};
   const edgeMask=f.createLinearGradient(-half,0,half,0);
   edgeMask.addColorStop(0,"#0000");edgeMask.addColorStop(.14,"#000");edgeMask.addColorStop(.86,"#000");edgeMask.addColorStop(1,"#0000");
   function tier(y,thickness,fill){
    f.beginPath();f.moveTo(-edgeX,arc(edgeX,y));f.quadraticCurveTo(0,y*2-arc(edgeX,y),edgeX,arc(edgeX,y));
    f.lineTo(edgeX,arc(edgeX,y)+thickness);f.quadraticCurveTo(0,y*2-arc(edgeX,y)+thickness,-edgeX,arc(edgeX,y)+thickness);f.closePath();
    f.fillStyle=fill;f.fill();
   }
   for(let k=0;k<2;k++){
    const top=144+174*k;
    tier(top-13,176,navy);
    tier(top-15,8,cream);
    tier(top+121,34,primary);
    tier(top+133,6,secondary);
    for(let i=0;i<1120;i++){
     const x=(random()*2-1)*edgeX,y=arc(x,top+114*random());
     if(Math.abs(x)%165<16)continue;
     f.fillStyle=[primary,secondary,"#fff",primary,"#fefacd"][i%5];
     f.globalAlpha=.2+random()*.61;f.fillRect(x,y,8,10);
    }
    f.globalAlpha=1;
   }
   f.globalCompositeOperation="destination-in";f.fillStyle=edgeMask;f.fillRect(-half,-720,2*half,1440);f.restore();
   return c;
  }
  const seats=!eagle&&grandstand();
  function gameDay(t,pulse){
   const [z,yaw,roll,dy,lift]=pose(t,[
    [0,1,0,0,0,0],[.4,.73,-.29,-.09,62,.53],[.88,.58,-1.05,-.18,112,1],
    [1.34,.83,.27,.04,-50,1],[1.67,.75,-.04,0,0,1],
    [2.12,.8,.14,.04,5,.96],[2.39,.72,.34,.06,20,.84],
    [2.78,1.052,0,0,0,.15],[3.08,.98,0,0,0,0],[3.53,1,0,0,0,0],[4,1,0,0,0,0]]);
   if(lift){
    g.save();g.globalAlpha=ease(lift);
    light(0,0,1100,primary,.78);
    for(const side of [-1,1]){
     g.save();g.translate((half-244)*side,-138-245*lift);g.rotate(side*.2);
     const tower=tint(-60,0,62,0,[[0,navy],[.2,"#537087"],[.39,navy],[.86,primary],[1,navy]]);
     shape("M-40 65L-60 545H60L40 65Z",tower);
     shape("M-41 83L45 155L-50 228L55 302L-57 376L62 449",null,"#7894a2",12);
     g.restore();
    }
    g.imageSmoothingEnabled=false;g.drawImage(seats,-half,-115+236*(1-lift),half*2,755);g.imageSmoothingEnabled=true;
    for(let j=0;j<24;j++){
     const x=(j%2===0?-1:1)*half*(.24+(j*17%29)*.021);
     const y=180+((j*11)%19)*15-230*x*x/(half*half)+236*(1-lift);
     const phase=.4+((j*31)%23)*.093;
     glint(x,y,51*pulse(phase-.04,phase,phase+.16),cream);
    }
    for(const side of [-1,1])stadiumLamp(side,lift,t*2.3-.55-.17*side,t*1.6);
    g.restore();
   }
   burst(t,1.18,0,-85,secondary,42);
   g.save();g.translate(0,dy);g.rotate(roll*Math.min(1,1150/half));g.scale(z*Math.cos(yaw),z);
   const depth=Math.sin(yaw)*77;
   if(lift){
    g.imageSmoothingEnabled=false;
    for(let j=9;j>=0;j-=4){
     const k=j/9;
     g.drawImage(j===5?accent:edge,left/unit-k*depth,top/unit+lift*(k*37+6),cw/unit,ch/unit);
    }
    g.imageSmoothingEnabled=true;
   }
   g.drawImage(img,(box.x-box.w/2)/unit,(box.y-box.h/2)/unit,box.w/unit,box.h/unit);g.restore();
   burst(t,2.57,0,0,secondary,48);
   glint(-half*.57,-338,81*pulse(1.15,1.43,1.68),cream);
   glint(half*.43,-211,91*pulse(2.73,2.89,3.1),secondary);
  }
  return function draw(t){
   function pulse(a,b,c){return ease((t-a)/(b-a))*(1-ease((t-b)/(c-b)))}
   const canvas=g.canvas;
   g.setTransform(canvas.width/w*unit,0,0,canvas.height/h*unit,canvas.width/2,canvas.height/2);
   g.clearRect(-half-1,-721,2*half+2,1442);
   if(eagle)summit(t,pulse);else gameDay(t,pulse);
   // One closing reflection follows the actual ink, not its rectangular box.
   const shine=(t-3.02)/.76;
   if(shine>0&&shine<1){
    g.save();g.globalCompositeOperation="source-atop";
    const x=(2*shine-1)*(half+485);
    g.fillStyle=tint(x-124,-40,x+140,73,[[0,"#ffffff00"],[.27,"#fffffa89"],[.29,"#fffcf413"],[.39,"#fffdf156"],[1,"#ffffff00"]]);
    g.fillRect(-half,-720,2*half,1440);g.restore();
   }
  };
 }

 // A physical screen-print pass for studio launches. Both the print and the
 // last frame use the live, fitted Shopify image. Keep the animation local
 // to the logo stage and leave the store's saved look and print art alone.
 function studioArtwork(g,doc,img,box,w,h,frog,primary,secondary){
  const unit=h/1024,half=w/(2*unit),pi=Math.PI,canvas=g.canvas;
  const cx=box.x/unit,cy=box.y/unit,iw=box.w/unit,ih=box.h/unit;
  const safe=Math.min(1,half/510),scale=Math.min(442/(iw+2*Math.abs(cx)),362/(ih+2*Math.abs(cy)));
  const dark=!frog&&img.closest(".ps-logo")?.dataset.inkContrast==="light";
  const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const lerp=(a,b,x)=>a+(b-a)*x,paths=new Map();
  function shape(key,fill,stroke,width=4){
   if(!paths.has(key))paths.set(key,new Path2D(key));
   const p=paths.get(key);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function gradient(x,y,u,v,colors){
   const a=g.createLinearGradient(x,y,u,v);
   colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
   return a;
  }
  function oval(x,y,rx,ry,fill,stroke,width=4){
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,pi*2);
   if(fill){g.fillStyle=fill;g.fill()}
   if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
  }
  function haze(x,y,rx,ry,c){
   g.save();g.translate(x,y);g.scale(rx,ry);
   const a=g.createRadialGradient(0,0,0,0,0,1);
   a.addColorStop(0,c);a.addColorStop(.52,c+"86");a.addColorStop(1,c+"00");
   g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore();
  }
  function bar(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  function tee(){
   const outline='M-114 -422Q-147 -402 -277 -372Q-309 -363 -337 -326L-468 -105Q-423 -56 -320 -27L-271 -100Q-262 174 -289 417Q-224 445 0 438Q224 445 289 417Q262 174 271 -100L320 -27Q423 -56 468 -105L337 -326Q309 -363 277 -372Q147 -402 114 -422Q0 -404 -114 -422Z';
   const shade=dark?'#020918':'#253646',edge=dark?'#9daabd':'#778796';
   const cloth=gradient(-320,0,320,0,dark?
    ['#303e50','#0c1727','#243247','#1c2d41','#203349','#152336','#334056']:
    ['#bbc9d1','#e5e9ed','#fffef7','#f8f6f0','#fffcf3','#e6ebf1','#bfcbd1']);
   g.save();g.translate(3,14);shape(outline,'#10233536','#142b4221',20);g.restore();
   shape(outline,cloth,edge,6);
   for(const side of [1,-1]){
    g.save();g.scale(side,1);
    shape('M116 -412L279 -359Q240 -274 270 -100 M452 -126Q411 -83 313 -46',null,shade+'74',5);
    shape('M271 -100L316 -216Q294 -121 318 -31Z M271 -100Q267 -215 287 -270Q225 -167 271 -100Z M267 -92L191 206L269 -7Z M269 115L142 309L271 187Z M104 -414L206 -322L121 -382Z',shade+'1f');
    shape('M287 -342L424 -108L338 -149Z M266 -58L204 214L260 81Z M277 301L97 405L276 266Z','#ffffff2b');
    shape('M255 140Q263 305 175 353Q253 314 266 294Z',shade+'14');
    g.setLineDash([8,6]);
    shape('M449 -133Q397 -82 312 -53 M0 417Q242 424 279 400',null,edge+'af',3);
    g.restore();
   }
   shape('M-120 -416Q0 -403 120 -416C110 -269 -110 -269 -120 -416Z',shade+'70',edge,6);
   shape('M-127 -413C-109 -260 109 -260 127 -413L104 -416C94 -307 -94 -307 -104 -416Z',cloth,edge,5);
   bar(-25,-409,50,24,'#f4e8c6');bar(-15,-401,30,5,'#7b6c55');
   shape('M-280 409Q0 435 280 409',null,shade+'4c',3);
  }
  // The moving silk exposes only the ink already passed by the blade.
  function press(t){
   const mesh=smooth((t-.19)/.38)*(1-smooth((t-1.9)/.45));
   const pass=smooth((t-.69)/1.06),y=-224+448*pass;
   g.save();g.beginPath();g.rect(-260,-240,520,y+240);g.clip();print();g.restore();
   if(mesh<=0)return;
   g.save();g.globalAlpha*=mesh;g.translate(0,-94*(1-mesh));
   const metal=gradient(-270,-245,250,235,['#7e97a6','#e6f2f8','#8295a5','#dbe5eb','#688091']);
   bar(-240,y,480,238-y,'#20384f33');
   for(let i=-216;i<=216;i+=14){
    bar(i,y,1,238-y,'#19365640');
    if(i>y)bar(-240,i,480,1,'#19365640');
   }
   const frame='M-256 -245H256V245H-256Z';
   shape(frame,null,'#0b213a',46);shape(frame,null,metal,35);shape(frame,null,'#ffffff84',4);
   for(const x of [-256,256])for(const yy of [-245,245]){
    oval(x,yy,12,12,'#475668');bar(x-7,yy-2,14,4,'#e3e4dd');
   }
   for(const side of [1,-1]){
    g.save();g.scale(side,1);
    bar(269,-37,55,74,'#193043');bar(277,-23,37,46,secondary);bar(302,-23,5,46,'#ffffff82');
    g.restore();
   }
   // The ink ridge bulges ahead of the squeegee. The handle lifts off
   // and leaves its pressure shadow behind as the frame comes away.
   g.translate(0,y);
   g.save();g.scale(.72+.28*mesh,1-smooth((pass-.9)*10));
   shape('M-217 0Q-209 49 -136 30T-7 38T99 36Q192 25 213 37L226 0Z',primary,'#0a121a',5);
   shape('M-190 13Q-117 4 -69 21T54 21T169 19',null,'#ffffff9e',6);g.restore();
   g.translate(0,-76*(1-mesh));g.rotate((1-mesh)*-.18);
   bar(-231,-47,462,60,'#09283d40');bar(-226,-55,452,57,'#101923');bar(-226,-11,452,13,secondary);
   shape('M-224 -83H224Q238 -83 238 -72V-41Q238 -24 220 -24H-220Q-238 -24 -238 -41V-72Q-238 -83 -224 -83Z',
    gradient(0,-85,0,-20,['#855024','#ffe3a0','#bd7943','#704120']),'#38271b',6);
   shape('M-197 -52Q-86 -40 4 -58T182 -51 M-173 -66H-70',null,'#8e542b85',5);
   bar(-220,-36,440,16,metal);
   for(const x of [-177,-78,78,177])oval(x,-29,6,6,'#243850');
   g.restore();
  }
  function print(){g.drawImage(img,(cx-iw/2)*scale,(cy-ih/2)*scale,iw*scale,ih*scale)}
  // Cut each group once, in the coordinates of this specific bone drawing.
  // The motion uses joint pivots so the bone lengths never change.
  function makeRig(){
   function piece(x,y,width,height,path){
    const tile=doc.createElement("canvas");tile.width=width;tile.height=height;
    const c=tile.getContext("2d");c.translate(-x,-y);
    if(path)c.clip(new Path2D(path));
    c.drawImage(img,0,0,1486,853);
    return ()=>g.drawImage(tile,x,y);
   }
   const pelvis=piece(830,298,360,383,'M830 680L855 553L930 370L1042 322L1080 352L1122 305L1146 298L1185 335L1140 351L1117 390L1144 441L1136 468L1116 509L1119 546L899 659Z');
   const skull=piece(1090,153,278,244,'M1091 270L1139 279L1166 279L1155 294L1188 330L1193 360L1225 396L1295 363L1367 162L1241 153L1160 186L1123 224Z');
   const shoulder=piece(1038,270,107,85,'M1038 331L1065 270L1135 286L1139 308L1081 353Z');
   const neck=piece(1124,340,87,91,'M1124 391L1131 368L1160 340L1191 344L1211 397L1173 431L1154 424Z');
   const thigh=piece(518,445,340,207,'M518 448L628 445L858 563L851 652L591 520L547 500Z');
   const shin=piece(503,495,106,221,'M503 700L524 495L598 516L604 553L551 716Z');
   const ankle=piece(352,694,201,115,'M355 804L356 724L500 694L520 710L553 713L547 762L368 809Z');
   const toes=piece(0,557,369,260,'M0 557H340L357 744L353 780L367 814H0Z');
   const farLeg=piece(864,615,357,101,'M864 673L961 645L1218 615L1219 631L1147 666L1099 672L1060 663L913 711L864 692Z');
   const farFoot=piece(887,609,536,244,'M887 717L1060 663L1099 674L1151 668L1220 629L1355 609L1423 752L1265 853H887Z');
   const arm=piece(926,231,135,100,'M926 231L974 238L1056 277L1045 331L926 270Z');
   const wrist=piece(936,182,107,70,'M936 208L1010 182L1035 189L1043 221L982 252L937 231Z');
   const hand=piece(1007,0,306,229,'M1007 181L1024 0H1313V141L1143 158L1134 225L1041 226L1038 195Z');
   const palm=piece(1190,532,82,54,'M1190 584L1212 540L1262 532L1270 564L1240 586Z');
   const elbow=piece(1144,425,69,152,'M1144 425L1201 425L1213 554L1190 577L1151 568Z');
   const digits=piece(1247,310,239,270,'M1247 532L1260 384L1351 310L1486 332V580L1272 579L1268 538Z');
   function joint(x,y,a,draw){g.translate(x,y);g.rotate(a);g.translate(-x,-y);draw()}
   return (tuck,reach,step,nod)=>{
    g.save();
    joint(869,675,-.29*tuck+.19*step,farLeg);
    joint(1141,664,-.54*tuck-.17*step,farFoot);
    g.restore();g.save();
    joint(1053,303,-2.4*tuck-.14*step-.95*reach,arm);
    joint(944,239,2.93*tuck-.5*step-.3*reach,wrist);
    joint(1038,201,-.1*tuck+.62*step-.55*reach,hand);
    g.restore();
    pelvis();neck();shoulder();
    g.save();joint(1168,305,nod,skull);g.restore();
    g.save();
    joint(1174,426,-.49*tuck-.17*step-.9*reach,elbow);
    joint(1198,564,.8*tuck-.12*step+.9*reach,palm);
    joint(1264,546,-.07*tuck+.02*step+.4*reach,digits);
    g.restore();g.save();
    joint(843,635,-.1*tuck-.08*step-.96*reach,thigh);
    joint(555,511,-.53*tuck+.24*step-.22*reach,shin);
    joint(525,709,-.3*tuck-.48*step+.57*reach,ankle);
    joint(354,764,.56*tuck+.52*step+.15*reach,toes);
    g.restore();
   };
  }
  const rig=frog?makeRig():null;
  function splash(t,x,y,size){
   if(t<=0||t>=.78)return;
   g.save();g.translate(x,y);g.scale(size,size);
   const u=t/.78;
   g.globalAlpha*=1-smooth((u-.4)/.6);
   oval(0,0,30+335*u,9+65*u,null,'#227f85',6);
   oval(0,6,15+247*u,5+40*u,null,'#9eddd3',4);
   for(let i=0;i<20;i++){
    const k=(i*17%29)/29,dx=(i%2?1:-1)*u*(124+338*k);
    const dy=u*((i%3)*193-859)+u*u*807;
    g.save();g.translate(dx,dy);g.rotate(Math.sign(dx)*(.27+u*2.3));g.scale(1.2-u,1.2-u);
    shape('M0 -28Q-24 15 0 16Q24 15 0 -28Z',i%2?'#167177':'#4eb7b6','#dfebdf',2);g.restore();
   }
   g.restore();
  }
  function pond(t,x,y){
   g.save();g.translate(x,y);g.globalAlpha*=1-smooth((t-1.26)/.56);
   for(let i=0;i<3;i++){
    const p=(i+t*1.4)%3;
    oval(0,17,240+68*p,34+23*p,null,'#3c9f9c'+['bd','94','40'][i],4);
   }
   g.translate(0,14*Math.sin(t*4)+22*Math.sin((t-1.04)*15)*smooth((t-1.04)/.21));g.scale(1.46,1.08);
   shape('M-275 0C-248 -68 241 -87 262 -12L117 9L255 14C219 94 -280 80 -275 0Z','#134b4f');
   shape('M-275 -11C-248 -79 241 -98 262 -23L72 -5L255 3C219 83 -280 69 -275 -11Z',
    gradient(-275,0,263,0,['#1c5a5a','#66a873','#194e49']),'#113c3b',5);
   shape('M23 -11L-199 -43 M23 -11L-243 2 M23 -11L-94 39 M23 -11L115 43 M23 -11L169 -55',null,'#ace4aa86',4);
   g.restore();
  }
  // A firefly darts onto the chest ahead of the jump.
  function firefly(t){
   const u=smooth((t-.19)/1.16);
   g.save();g.globalAlpha*=1-smooth((t-1.18)/.23);
   g.translate((-.4+.63*u)*Math.min(half,935),-140-133*Math.sin(u*pi)+34*Math.cos(10*t));
   const beat=.6+.4*Math.cos(54*t);
   haze(0,0,131,118,'#ffcf57');
   for(const side of [-1,1]){
    g.save();g.scale(side,beat);
    shape('M0 -3C-12 -73 -99 -38 -3 5Z','#e1fffd','#395e65',6);g.restore();
   }
   oval(0,3,12,19,'#244849');
   oval(0,10,11,10,'#ffe58a');
   g.restore();
  }
  function frogLeap(t,x,y,z){
   const launch=1.06,land=1.88,air=clamp((t-launch)/(land-launch));
   const hop=clamp((t-.14)/.5),step=Math.sin(hop*pi);
   const move=smooth((air+.07)/1.07);
   const lift=Math.sin(air*pi),kick=Math.sin(air*pi*2);
   const stress=smooth((t-.56)/.4)*(1-smooth((t-.96)/.38));
   const bend=smooth((t-1.73)/.21)*(1-smooth((t-1.94)/.3));
   const tuck=1-smooth((t-.92)/.42)+.51*bend;
   const startX=-Math.min(half*.39,402),startY=208;
   const endX=x+(cx+iw*(855/1486-.5))*scale*z,endY=y+(cy+ih*(653/853-.5))*scale*z;
   const size=lerp(Math.min(.65,half/1335),scale*iw*z/1486,move)*(1+.13*lift);
   const fx=lerp(startX-Math.min(89,half*.085)*(1-smooth(hop)),endX,move);
   const fy=lerp(startY-92*step+11*stress,endY,air)-228*4*air*(1-air)+28*bend;
   if(t<1.82)pond(t,startX-3,startY+99);
   if(t<1.41)firefly(t);
   splash(t-.62,startX-24,startY+98,.48);splash(t-launch,startX-102,startY+97,.91);
   g.save();g.translate(fx,fy);
   g.rotate(.32*tuck+.13*stress-.18*step-.135*kick+.16*lift);
   g.scale(size,size);g.translate(-855,-653);
   rig(tuck,.86*lift,step-.31*stress,-.12*stress-.21*step+.2*bend);
   g.restore();
  }
  function guides(t){
   const rev=1-smooth((t-2.15)/.6),edge=half-109;
   if(!rev||edge<405)return;
   for(const side of [-1,1]){
    g.save();g.globalAlpha*=rev;g.scale(side,1);
    const x=edge-51*(1-smooth(t/.65));
    for(const y of [-316,316]){
     g.save();g.translate(x,y);g.rotate(t*1.04);
     oval(0,0,42,42,null,'#728797',4);
     shape('M-62 0H62M0 -62V62',null,'#728797',4);
     oval(0,0,13,13,secondary);g.restore();
    }
    for(let i=0;i<9;i++){
     const y=36*(i-4),l=12+smooth(Math.sin(4*t-.37*i))*(i%2?18:44);
     bar(x-l,y,l,6,i%3?primary:secondary);
    }
    g.restore();
   }
  }
  return t=>{
   g.setTransform(canvas.width/w*unit,0,0,canvas.height/h*unit,canvas.width/2,canvas.height/2);
   g.clearRect(-half-1,-513,2*half+2,1026);
   g.lineCap='round';g.lineJoin='round';
   const travel=smooth((t-.72)/1.55),fade=1-smooth((t-2.65)/.6);
   const zoom=smooth((t-2.29)/1.03),impact=t<1.88?0:Math.sin((t-1.88)*23)*Math.exp(-10*(t-1.88));
   const x=frog?Math.min(half*.47,435)*(1-travel):0;
   const y=lerp(-37+58*(1-smooth(t/.49))+31*impact,0,zoom);
   const z=lerp(safe*(.85+.15*smooth(t/.58)+.08*travel-.1*impact),1/scale,zoom);
   const roll=frog?-.08*(1-travel):-.065*(1-smooth(t/.58));
   if(fade>0){
    g.save();g.globalAlpha*=fade;
    if(frog){
     g.save();g.globalAlpha*=1-smooth((t-1.78)/.51);
     haze(-half*.36,-4,half*.635,505,'#eef5e7');
     g.globalAlpha*=.52;haze(-half*.70,69,half*.295,379,'#eef5e7');g.restore();
    }else guides(t);
    g.translate(x,y);g.rotate(roll);g.scale(z,z);g.translate(0,53);
    tee();g.restore();
    // Soften the shirt at the stage edges as it zooms. Draw the
    // original artwork afterwards so the logo stays sharp.
    if(zoom>0){
     g.save();g.globalCompositeOperation='destination-in';g.scale(half,512);
     const vignette=g.createRadialGradient(0,0,.71,0,0,1);
     const rim=1-smooth((t-2.29)/.12);
     vignette.addColorStop(0,'#000');vignette.addColorStop(1,'rgba(0,0,0,'+rim+')');
     bar(-1,-1,2,2,vignette);g.restore();
    }
   }
   if(frog){
    splash(t-1.88,x+iw*.036,y+57,.74);
   }
   if(frog&&t<2.25)frogLeap(t,x,y,z);
   else{
    g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z);
    if(frog)print();else press(t);
    g.restore();
   }
   if(t>3.22&&t<3.88){
    const a=(t-3.22)/.66,d=(2*a-1)*(half+286);
    g.save();g.globalCompositeOperation='source-atop';
    bar(-half,-512,half*2,1024,gradient(d-147,0,d+147,81,['#ffecb500','#fff7e47a','#fffedb21','#d8efffaa','#fff7e400']));
    g.restore();
   }
  };
 }

 var timers=new WeakMap();
 var durations={stadium:2550,championship:2350,velocity:1750,clean:650,arena:4000,studio:4000};
 // A custom canvas has its own first frame, sometimes after the CSS entrance.
 function revealLogo(hero){
  if(hero&&hero.dataset.ssIntro==="pending"&&!hero.matches("[data-team-entry],[data-ss-gold]"))delete hero.dataset.ssIntro;
 }
 function replay(doc,animation,manual){
  var hero=doc.querySelector(".ps-v3"),state=doc.getElementById("ss-private-store-state");if(!hero||!state)return;
  if(!manual&&hero.dataset.ssIntro==="static")return;
  var launch=!manual&&state.dataset.logoAnimation==="off"&&state.dataset.ssLaunchIntro;
  if(launch&&launch!=="arena"&&launch!=="studio")return;
  var selected=launch||(ANIM.includes(animation)?animation:state.dataset.logoAnimation);
  var prior=timers.get(hero);if(prior&&prior.timer)clearTimeout(prior.timer);if(prior&&prior.stop)prior.stop();
  var run={timer:null};timers.set(hero,run);
  hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");hero.dataset.animation=selected||"off";
  if(!selected||selected==="off"||(!manual&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)){revealLogo(hero);return}
  var logo=hero.querySelector(".ps-logo-img");
  if(manual&&logo&&!hero.matches("[data-team-playing],[data-combs-still],[data-ss-gold]"))hero.dataset.ssIntro="pending";
  if(doc!==document&&hero.dataset.ssIntro==="pending"){
   setTimeout(function(){
    if(timers.get(hero)===run&&hero.dataset.ssIntro==="pending")hero.dataset.ssIntro="static";
   },4000);
  }
  function start(){
   if(timers.get(hero)!==run||!hero.isConnected||hero.dataset.ssIntro==="static")return;
   if(launch&&(!logo||doc.hidden||state.dataset.ssLaunchIntro!==launch||hero.matches("[data-team-entry],[data-ss-gold]")))return;
   if(logo&&!logo.naturalWidth){revealLogo(hero);return}
   if(manual)hero.classList.add("ss-v3-manual-motion");
   void hero.offsetWidth;
   hero.classList.add("ss-v3-playing");
   revealLogo(hero);
   if(launchable(launch)){try{run.stop=playArena(doc,hero,logo,state)}catch{}}
   run.timer=setTimeout(function(){
     if(timers.get(hero)!==run)return;
     if(run.stop){run.stop();run.stop=null}
     hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");
   },(durations[selected]||1950)+80);
  }
  // Decode the real image before animating it, including in a freshly loaded
  // appearance iframe. Superseded decode promises cannot restart an old effect.
  function fitted(){if(timers.get(hero)!==run)return;Promise.resolve(logoContrast(doc)).then(start,start)}
  if(logo&&typeof logo.decode==="function")logo.decode().then(fitted,function(){if(logo.complete&&logo.naturalWidth)fitted();else if(timers.get(hero)===run)revealLogo(hero)});
  else if(logo&&!logo.complete){logo.addEventListener("load",fitted,{once:true});logo.addEventListener("error",function(){if(timers.get(hero)===run)revealLogo(hero)},{once:true})}
  else fitted();
 }

 // Match real product mockups, never an arbitrary second gallery image.
 // Published builders use three filename formats. Explicit side/color alt
 // labels also work. Unknown images remain available on the product page.
 function colorKey(value){return String(value||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")}
 function imageKey(url,base){if(!url)return "";try{var u=new URL(url,base);return decodeURIComponent(u.pathname.split("/").pop())}catch(e){return ""}}
 function mockupInfo(media,base){
  var alt=String(media.alt||"").trim();
  if(/^Lifestyle mockup:/i.test(alt))return null;
  // New publishers persist explicit, readable side/color metadata. It takes
  // precedence over the filename (which Shopify may rename when attaching).
  var match=alt.match(/^(front|back)\s*(?:view|mockup)?\s*[:–-]\s*(.+)$/i);
  if(match)return {side:match[1].toLowerCase(),color:colorKey(match[2])};
  match=alt.match(/^Additional product view:\s*(.+?)\s+[—–-]\s+(?:blank\s+)?(front|back)$/i);
  if(match)return {side:match[2].toLowerCase(),color:colorKey(match[1])};
  var name=imageKey(media.src,base).toLowerCase().replace(/\.[a-z0-9]+$/i,"").replace(/_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:_\d+)?$/i,"");
  // Older published products have only filenames. Never infer a side from
  // gallery order, a lifestyle shot, or an unnamed color.
  match=name.match(/^mockup_.+_[a-f0-9]{8}_(front|back)_(?:\d+_)?(.+)$/);
  if(match&&!/^(?:namebase|sample)(?:_|-)/.test(match[2]))return {side:match[1],color:colorKey(match[2])};
  match=name.match(/__([^_]+)__(front|back)_mockup$/);
  if(match)return {side:match[2],color:colorKey(match[1])};
  match=name.match(/^[a-z0-9]+-(front|back)-(.+)$/);
  if(match)return {side:match[1],color:colorKey(match[2])};
  return null;
 }
 function cardPairs(media,base){
  var byColor=new Map(),byImage=new Map();
  media.forEach(function(m){
   var info=mockupInfo(m,base);if(!info||!info.color)return;
   if(!byColor.has(info.color))byColor.set(info.color,{});
   var pair=byColor.get(info.color);
   if(!pair[info.side])pair[info.side]=m.src;
   byImage.set(imageKey(m.src,base),info);
  });
  return {byColor:byColor,byImage:byImage};
 }
 function oppositeSide(pairs,src,color,base){
  var info=pairs.byImage.get(imageKey(src,base));
  // A known variant source alone is not proof of which side it depicts.
  if(!info||color&&info.color!==color)return null;
  var pair=pairs.byColor.get(info.color),side=info.side==="front"?"back":"front";
  return pair&&pair[side]&&imageKey(pair[side],base)!==imageKey(src,base)?{src:pair[side],side:side}:null;
 }
 var initializedCards=new WeakSet();
 function swatches(doc){
  doc.querySelectorAll(".ss-private-catalog .ss-card-shell").forEach(function(card){
   if(initializedCards.has(card)||card.closest("[data-outreach-card]"))return;
   var row=card.querySelector(".ss-swatch-row"),link=card.querySelector("a.ss-link-wrapper"),photo=card.querySelector(".ss-img-primary"),stage=card.querySelector(".ss-image-stage");
   if(!link||!photo||!stage)return;
   initializedCards.add(card);
   var media=Array.from(card.querySelectorAll("[data-ss-card-media] [data-ss-media-src]")).map(function(n){return{src:n.dataset.ssMediaSrc,alt:n.dataset.ssMediaAlt||""}});
   // The bag publisher verifies the studio, on-model and rear images in this order.
   var bagModel=media.length>=2 && ((media[0].alt==="Drawstring bag, front view" && media[1].alt==="Drawstring bag worn by a model") || (media[0].alt==="Swim trunks, front view" && media[1].alt==="Swim trunks worn by a model") || (media[0].alt==="All-over T-shirt, front view" && media[1].alt==="All-over T-shirt worn by a model")) ? media[1] : null;
   var pairs=cardPairs(media,doc.baseURI),initialSrc=photo.getAttribute("src")||photo.src;
   var initialInfo=pairs.byImage.get(imageKey(initialSrc,doc.baseURI)),preferred=initialInfo?initialInfo.side:"front";
   var secondary=card.querySelector(".ss-img-secondary"),toggle=doc.createElement("button"),alternate=null,shown=false,holdTimer=null,gesture=null,suppressUntil=0,revision=0,loaded=false,hovered=false,wantsView=false;
   toggle.type="button";toggle.className="ss-side-toggle";toggle.hidden=true;toggle.setAttribute("aria-pressed","false");
   var win=doc.defaultView||window;
   // The image is no longer inside an anchor. iOS can otherwise display its
   // native link preview before a contextmenu handler has any effect.
   var hit=doc.createElement("button"),title=card.querySelector(".ss-title");
   hit.type="button";hit.className="ss-card-image-hit";
   hit.setAttribute("aria-label","Open "+(title?title.textContent.trim():"product"));
   stage.setAttribute("data-ss-image-touch","true");
   card.insertBefore(stage,link);
   stage.appendChild(hit);
   function now(){return Date.now()}
   function label(){
    if(bagModel){
     toggle.textContent=shown?"Front ↻":"On model ↻";
     toggle.setAttribute("aria-label",shown?"Show the front of the bag":"Show the bag on a model");
     toggle.setAttribute("aria-pressed",String(shown));return;
    }
    toggle.textContent=shown?(alternate&&alternate.side==="back"?"Front ↻":"Back ↻"):(alternate&&alternate.side==="front"?"Front ↻":"Back ↻");toggle.setAttribute("aria-label",shown?"Return to original product view":"View "+(alternate?alternate.side:"other side")+" of selected color");toggle.setAttribute("aria-pressed",String(shown))}
   function show(value){
    shown=!!(value&&alternate&&loaded);card.classList.toggle("ss-show-other-side",shown);label();
   }
   function cancelHold(){if(holdTimer!==null){win.clearTimeout(holdTimer);holdTimer=null}}
   function warmAlternate(){if(secondary&&alternate&&!loaded){secondary.loading="eager"}}
   function setPair(color,src){
    revision++;var version=revision;cancelHold();gesture=null;wantsView=false;show(false);loaded=false;alternate=bagModel?{src:bagModel.src,side:"on model"}:oppositeSide(pairs,src,color,doc.baseURI);
    toggle.hidden=!alternate;stage.toggleAttribute("data-ss-side-ready",!!alternate);label();
    if(!alternate)return;
    if(!secondary){secondary=doc.createElement("img");secondary.className="ss-shirt-img ss-img-secondary";secondary.alt="";secondary.setAttribute("aria-hidden","true");card.querySelector(".ss-image-layers").appendChild(secondary)}
    secondary.removeAttribute("srcset");secondary.removeAttribute("sizes");
    secondary.loading="lazy";secondary.decoding="async";secondary.draggable=false;
    var expected=imageKey(alternate.src,doc.baseURI);
    function actualLoaded(){return secondary.complete&&secondary.naturalWidth&&imageKey(secondary.currentSrc||secondary.src,doc.baseURI)===expected}
    function ready(){
     if(version!==revision||!alternate||!actualLoaded())return;
     loaded=true;if(hovered||wantsView||gesture&&gesture.held)show(true);
    }
    // Decode the selected alternate before the fade; late decode promises
    // cannot expose a previous swatch's image.
    function decode(){if(typeof secondary.decode==="function")secondary.decode().then(ready,function(){ready()});else ready()}
    secondary.onload=decode;
    secondary.onerror=function(){if(version===revision){loaded=false;show(false);toggle.hidden=true;stage.removeAttribute("data-ss-side-ready")}};
    secondary.src=alternate.src;
    if(actualLoaded())decode();
   }
   // Forward a normal image tap to the existing product link. This preserves
   // private-store access, demo routing, and the Appearance iframe click handler.
   hit.addEventListener("click",function(e){
    e.preventDefault();e.stopPropagation();
    if(suppressUntil>now()){suppressUntil=0;return}
    link.click();
   });
   hit.addEventListener("contextmenu",function(e){e.preventDefault();e.stopPropagation()});
   stage.addEventListener("contextmenu",function(e){e.preventDefault()});
   stage.addEventListener("dragstart",function(e){e.preventDefault()});
   // A fresh pointer contact always resets the previous hold suppression.
   hit.addEventListener("pointerdown",function(){suppressUntil=0},{passive:true});
   function select(dot,button){
    var color=colorKey(dot.dataset.ssSwatchColor||dot.title),pair=pairs.byColor.get(color),src=dot.dataset.ssSwatchImage;
    if(pair)src=pair[preferred]||pair.front||pair.back||src;
    if(!src)return;
    var known=pairs.byImage.get(imageKey(src,doc.baseURI));
    if(known&&known.color!==color)return;
    photo.removeAttribute("srcset");photo.removeAttribute("sizes");photo.src=src;
    card.classList.add("ss-swatch-selected");
    if(row)row.querySelectorAll(".ss-swatch-select").forEach(function(b){b.setAttribute("aria-pressed",String(b===button))});
    setPair(color,src);
   }
   if(row){
    row.dataset.ssInteractiveSwatches="true";
    Array.from(row.querySelectorAll("[data-ss-swatch-color],[data-ss-swatch-image]")).forEach(function(dot){
     var color=colorKey(dot.dataset.ssSwatchColor||dot.title);
     if(!dot.dataset.ssSwatchImage&&!pairs.byColor.has(color))return;
     var button=doc.createElement("button");button.type="button";button.className="ss-swatch-select"+(dot.classList.contains("ss-swatch-more")?" ss-swatch-named":"");
     button.setAttribute("aria-label",dot.getAttribute("aria-label")||dot.title||"Color");button.title=dot.title;
     var selected=initialInfo?initialInfo.color===color:imageKey(dot.dataset.ssSwatchImage||"",doc.baseURI)===imageKey(initialSrc,doc.baseURI);
     button.setAttribute("aria-pressed",String(selected));dot.removeAttribute("role");dot.removeAttribute("aria-label");
     dot.replaceWith(button);button.appendChild(dot);
     button.addEventListener("click",function(e){e.stopPropagation();select(dot,button)});
    });
    link.after(row);
   }
   // Only display a side control when a verified alternate actually exists.
   var hasPairs=Array.from(pairs.byColor.values()).some(function(p){return p.front&&p.back});
   if(!hasPairs&&!bagModel)return;
   if(!row){row=doc.createElement("div");row.className="ss-swatch-row";row.dataset.ssInteractiveSwatches="true";link.after(row)}
   row.appendChild(toggle);
   toggle.addEventListener("click",function(e){e.stopPropagation();if(!alternate)return;wantsView=loaded?!shown:!wantsView;if(loaded)show(wantsView);else warmAlternate()});
   hit.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){hovered=true;warmAlternate();if(alternate&&loaded)show(true)}});
   hit.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"){hovered=false;if(!wantsView)show(false)}});
   hit.addEventListener("pointerdown",function(e){
    if((e.pointerType!=="touch"&&e.pointerType!=="pen")||!alternate||e.isPrimary===false)return;
    cancelHold();wantsView=false;show(false);warmAlternate();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,held:false};
    holdTimer=win.setTimeout(function(){holdTimer=null;if(!gesture)return;gesture.held=true;if(loaded)show(true)},180);
   },{passive:true});
   hit.addEventListener("pointermove",function(e){
    if(gesture&&gesture.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10){
     cancelHold();suppressUntil=now()+800;gesture=null;show(false);
    }
   },{passive:true});
   function endGesture(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    cancelHold();
    if(gesture.held||e.type==="pointercancel"||e.type==="lostpointercapture")suppressUntil=now()+800;
    gesture=null;show(false);
   }
   hit.addEventListener("pointerup",endGesture);hit.addEventListener("pointercancel",endGesture);hit.addEventListener("lostpointercapture",endGesture);
   setPair(initialInfo&&initialInfo.color,initialSrc);
  });
 }

 // Measure visible ink, not the uploaded canvas. The original image stays
 // untouched; percentage offsets fit its visible bounds inside a stable box.
 function measureLogoInk(data,w,h){
  if(!data||w<1||h<1||data.length<w*h*4)return null;
  var left=w,top=h,right=-1,bottom=-1,count=0,sum=0,solid=0;
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
   var i=(y*w+x)*4,a=data[i+3];
   if(a>=24){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);count++}
   if(a>=190){sum+=.299*data[i]+.587*data[i+1]+.114*data[i+2];solid++}
  }
  if(count<Math.max(4,w*h*.0005)||right<left||bottom<top)return null;
  // Keep antialiasing and fine lettering. A two-sample-pixel safety border
  // also protects the edges of downsampled artwork.
  left=Math.max(0,left-2);top=Math.max(0,top-2);
  right=Math.min(w,right+3);bottom=Math.min(h,bottom+3);
  return {left:left/w,top:top/h,width:(right-left)/w,height:(bottom-top)/h,ratio:w/h,luma:solid>=12?sum/solid:null};
 }
 function fitLogoInk(ink,w,h){
  if(!ink||!(w>0&&h>0&&ink.width>0&&ink.height>0&&ink.ratio>0))return null;
  // Reserve room for a small entrance overshoot. Wide artwork uses width;
  // tall artwork uses height. Bound extreme zoom from tiny isolated pixels.
  var inkW=ink.width*ink.ratio,inkH=ink.height,theta=2*Math.PI/180;
  // The 7.5% entrance overshoot and 2 degree rotation must also fit.
  var animatedW=1.075*(inkW*Math.cos(theta)+inkH*Math.sin(theta));
  var animatedH=1.075*(inkW*Math.sin(theta)+inkH*Math.cos(theta));
  var scale=Math.min(w*.89/inkW,h*.87/inkH,w*.979/animatedW,h*.979/animatedH,4*w/ink.ratio,4*h);
  var iw=scale*ink.ratio,ih=scale;
  return {width:100*iw/w,height:100*ih/h,left:100*((w-iw*ink.width)/2-iw*ink.left)/w,top:100*((h-ih*ink.height)/2-ih*ink.top)/h};
 }
 function logoStageHeight(ink,w,mobile){
  if(!ink||!(w>0&&ink.width>0&&ink.height>0&&ink.ratio>0))return null;
  var shape=ink.width*ink.ratio/ink.height;
  var lo=mobile?105:190,hi=mobile?Math.min(184,w*.98):365;
  return Math.round(Math.min(Math.max(lo,hi),Math.max(lo,w*.89/(shape*.87))));
 }
 var inkRequests=new WeakMap();
 function logoContrast(doc){
  var stage=doc.querySelector(".ps-v3 .ps-logo"),logo=stage&&stage.querySelector(".ps-logo-img"),art=stage&&stage.querySelector(".ps-v3-art");
  if(!logo||!art)return Promise.resolve();
  var source=logo.currentSrc||logo.getAttribute("src");
  if(!source)return Promise.resolve();
  var prior=inkRequests.get(stage);
  if(prior&&prior.source===source)return prior.promise;
  if(prior&&prior.observer)prior.observer.disconnect();
  delete stage.dataset.inkFit;delete stage.dataset.inkContrast;stage.style.removeProperty("--ss-logo-height");
  var run={source:source,observer:null,promise:null};
  inkRequests.set(stage,run);
  if(stage.dataset.ssContrastApplied==="1"){stage.style.removeProperty("background");stage.style.removeProperty("border-color");stage.classList.remove("ss-logo-frame--dark");delete stage.dataset.ssContrastApplied}
  run.promise=new Promise(function(resolve){
   var finished=false,timer;
   function finish(){if(finished)return;finished=true;clearTimeout(timer);resolve()}
   timer=setTimeout(finish,1050);
   try{
    var u=new URL(source,doc.baseURI);
    if(u.protocol!=="https:"&&u.origin!==window.location.origin){finish();return}
    if(u.hostname==="cdn.shopify.com"||u.pathname.includes("/cdn/shop/"))u.searchParams.set("width","192");
    var probe=new Image();probe.crossOrigin="anonymous";
    probe.onload=function(){
     // A failed, superseded or very slow sample must not resize artwork
     // halfway through an entrance or while someone is already shopping.
     if(finished||inkRequests.get(stage)!==run||!stage.isConnected){finish();return}
     try{
      var ratio=Math.min(1,192/Math.max(probe.naturalWidth,probe.naturalHeight));
      var canvas=doc.createElement("canvas");canvas.width=Math.max(1,Math.round(probe.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(probe.naturalHeight*ratio));
      var ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx){finish();return}
      ctx.drawImage(probe,0,0,canvas.width,canvas.height);
      var ink=measureLogoInk(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
      if(!ink){finish();return}
      ink.ratio=probe.naturalWidth/probe.naturalHeight;
      if(ink.luma!==null)stage.dataset.inkContrast=ink.luma<76?"dark":ink.luma>183?"light":"balanced";
      function fit(){
       if(inkRequests.get(stage)!==run||!stage.isConnected){if(run.observer)run.observer.disconnect();return}
       var win=doc.defaultView||window;
       var desired=logoStageHeight(ink,stage.clientWidth,win.matchMedia("(max-width:768px)").matches);
       if(desired&&stage.style.getPropertyValue("--ss-logo-height")!==desired+"px")stage.style.setProperty("--ss-logo-height",desired+"px");
       var f=fitLogoInk(ink,art.clientWidth,art.clientHeight);if(!f)return;
       Object.keys(f).forEach(function(key){art.style.setProperty("--ss-ink-"+key,f[key].toFixed(4)+"%")});
       stage.dataset.inkFit="true";
      }
      fit();
      var win=doc.defaultView||window;
      if(win.ResizeObserver){run.observer=new win.ResizeObserver(fit);run.observer.observe(art)}
     }catch(e){/* CORS/decoding failure: use the normal, uncropped image. */}
     finish();
    };
    probe.onerror=finish;probe.src=u.href;
   }catch(e){finish()}
  });
  return run.promise;
 }
 function navigationBack(win){
  try{var entry=win.performance.getEntriesByType("navigation")[0];if(entry)return entry.type==="back_forward";return win.performance.navigation&&win.performance.navigation.type===2}catch(e){return false}
 }
 function shouldAutoPlay(doc,state){
  if(navigationBack(window))return false;
  // Product-to-store links should not replay the entrance even if storage
  // is unavailable or a browser implements Back as a new navigation.
  try{var ref=new URL(doc.referrer);if(ref.origin===window.location.origin&&/\/products\//.test(ref.pathname))return false}catch(e){}
  var handle=doc.querySelector("[data-ss-store-access][data-ss-store-handle]");
  var key="ss-v3-entrance-seen:"+String(handle?handle.dataset.ssStoreHandle:window.location.pathname)+":"+(state.dataset.templateSuffix==="outreach"?"demo":"live");
  if(state.dataset.ssLaunchIntro==="arena")key+=":arena2";
  if(state.dataset.ssLaunchIntro==="studio")key+=":studio2";
  try{if(sessionStorage.getItem(key))return false;sessionStorage.setItem(key,"1")}catch(e){if(state.dataset.ssLaunchIntro)return false}
  return true;
 }
 function scrollBranding(doc){
  var card=doc.querySelector(".ps-v3 .ps-hero-card");
  if(!card)return;
  var win=doc.defaultView||window,queued=false,motion=win.matchMedia("(prefers-reduced-motion: reduce)");
  function reset(){card.style.removeProperty("--ss-v3-hero-opacity");card.style.removeProperty("--ss-v3-hero-offset")}
  function update(){
   queued=false;if(motion.matches){reset();return}
   var rect=card.getBoundingClientRect();
   // Begin only when the artwork is actually scrolling past the viewport.
   var progress=Math.max(0,Math.min(1,-rect.top/Math.max(120,rect.height*.65)));
   card.style.setProperty("--ss-v3-hero-opacity",String(1-.65*progress));
   card.style.setProperty("--ss-v3-hero-offset",(-8*progress).toFixed(2)+"px");
  }
  function schedule(){if(!queued){queued=true;win.requestAnimationFrame(update)}}
  win.addEventListener("scroll",schedule,{passive:true});
  win.addEventListener("resize",schedule,{passive:true});
  win.addEventListener("pageshow",schedule);
  if(motion.addEventListener)motion.addEventListener("change",schedule);
  schedule();
 }
 function demoKey(){return "ss-outreach-appearance-v3-clearwater-sharks-3978"}
 function boot(){
  var state=document.getElementById("ss-private-store-state");if(!state||state.dataset.v3!=="true")return;
  if(state.dataset.templateSuffix==="outreach"&&location.pathname==="/collections/clearwater-sharks-3978"){
   try{var s=JSON.parse(sessionStorage.getItem(demoKey())||"null");if(s)apply(document,s)}catch(e){}
  }
  var hero=document.querySelector(".ps-v3"),img=hero&&hero.querySelector(".ps-logo-img");
  var launch=state.dataset.ssLaunchIntro;
  if(launchable(launch)&&img&&state.dataset.logoAnimation==="off"&&!hero.matches("[data-team-entry],[data-ss-gold]")){
   hero.dataset.animation=launch;
   arenaButton(document,hero,img,state);
  }
  var auto=(!launch||(img&&(launch==="arena"||launch==="studio")))&&shouldAutoPlay(document,state);
  var first=function(){logoContrast(document);if(auto)replay(document,state.dataset.logoAnimation,false);else revealLogo(hero)};
  function begin(){
   if(img&&!img.complete){
    img.addEventListener("load",first,{once:true});
    img.addEventListener("error",function(){revealLogo(hero)},{once:true});
   }else first();
  }
  // The other deferred scripts can still be loading at readyState "interactive".
  // Wait for canvas ownership here, without delaying the catalog or demo settings.
  if(document.readyState==="interactive"&&document.currentScript?.defer)document.addEventListener("DOMContentLoaded",begin,{once:true});
  else begin();
  if(img)img.addEventListener("load",function(){logoContrast(document)});
  scrollBranding(document);
  // Safari can preserve a page while a CSS animation is still running.
  // End any pending entrance before the page enters the back/forward cache.
  window.addEventListener("pagehide",function(){
   if(!hero)return;
   var run=timers.get(hero);if(run&&run.timer)clearTimeout(run.timer);
   if(run&&run.stop)run.stop();
   timers.delete(hero);hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");
   revealLogo(hero);
  });
  swatches(document);var catalog=document.querySelector(".ss-private-catalog");if(catalog)new MutationObserver(function(){swatches(document)}).observe(catalog,{childList:true,subtree:true});
 }
 window.SSStorefrontV3={normalize:normalize,apply:apply,replay:replay,swatches:swatches,demoKey:demoKey,contrast:contrast,logoContrast:logoContrast};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
