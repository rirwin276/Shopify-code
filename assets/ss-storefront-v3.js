
/* Shared storefront presentation helpers. No product or checkout writes. */
(function(){
 "use strict";
 var THEME=["stadium","minimal","heritage","night","coastal","heritage_classic","varsity_club", "aurora", "blueprint", "gallery"], ANIM=["stadium","championship","velocity","clean","off","custom"], HEAD=["theme","athletic","modern","varsity"];
 // The private theme is available only on the designated collection or its appearance editor.
 if(document.querySelector('#ss-private-store-state[data-ss-saddle], [data-ss-a3][data-ss-saddle]'))THEME.push("saddle_leather");
 function color(v,f){return /^#[a-f0-9]{6}$/i.test(String(v||""))?String(v).toLowerCase():f}
 function contrast(hex){var n=[1,3,5].map(function(i){var x=parseInt(hex.slice(i,i+2),16)/255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)});return n[0]*.2126+n[1]*.7152+n[2]*.0722>.179?"#111111":"#ffffff"}
 var backgrounds=["auto", "crest", "stripes", "lights", "waves", "aurora", "grid", "track", "halo", "plain"], positions=["auto", "classic", "reverse", "center", "compact"];
 const allowedSports=new Set('hockey,baseball,softball,track,football,basketball,volleyball,tennis,lacrosse,wrestling,cross-country,golf,cheer,soccer,swimming'.split(','));
 function sportChoice(val){return allowedSports.has(val)?val:'none'}
 function normalize(s){
  s=s&&typeof s==="object"?s:{};
  var legacy={pro:"night",heritage:"heritage",spray:"stadium",split:"coastal",gradient:"coastal",classic:"minimal",original:"minimal"};
  var theme=THEME.includes(s.theme_v3)?s.theme_v3:legacy[s.layout]||(s.style==="dark"?"night":s.pattern==="stripes"?"heritage":s.pattern==="dots"?"stadium":s.pattern==="diagonal"||s.style==="bold"?"coastal":"minimal");
  if(s.enabled===false&&!THEME.includes(s.theme_v3))theme="minimal";
  var primary=color(s.primary_color,"#1f2937"),secondary=color(s.secondary_color,"#d4af37");
  return {version:3,enabled:true,sport_theme:sportChoice(s.sport_theme),sport_intro:sportChoice(s.sport_intro),theme_v3:theme,banner_style:backgrounds.includes(s.banner_style)?s.banner_style:"auto",banner_layout:positions.includes(s.banner_layout)?s.banner_layout:"auto",primary_color:primary,secondary_color:secondary,logo_primary_color:color(s.logo_primary_color,primary),logo_secondary_color:color(s.logo_secondary_color,secondary),logo_animation:ANIM.includes(s.logo_animation)?s.logo_animation:"clean",heading_style:HEAD.includes(s.heading_style)?s.heading_style:"theme",grid_columns:[2,3,4].includes(Number(s.grid_columns))?Number(s.grid_columns):4,welcome_message:String(s.welcome_message||"").slice(0,180),show_welcome:s.show_welcome!==false,announcement:String(s.announcement||"").slice(0,120),show_announcement:!!s.show_announcement,shared_gear_enabled:s.shared_gear_enabled!==false,catalog_enabled:s.catalog_enabled!==false,featured_enabled:s.featured_enabled!==false,show_benefits:s.show_benefits!==false};
 }
 function decorate(doc,state){
  var hero=doc.querySelector(".ps-v3"),card=hero&&hero.querySelector(".ps-hero-card");
  if(!card)return;
  var theme=state.dataset.themeV3;
  var preset={
   stadium:"crest",heritage:"track",heritage_classic:"stripes",minimal:"plain",coastal:"waves",night:"lights",
   varsity_club:"stripes",aurora:"aurora",blueprint:"grid",gallery:"plain"
  };
  var style=state.dataset.bannerStyle,layout=state.dataset.bannerLayout;
  var automatic=hero.matches(".ps-hckc,[data-ss-gold]")||theme==="saddle_leather";
  card.dataset.backdrop=style&&style!=="auto"?style:automatic?"original":preset[theme]||"plain";
  card.dataset.composition=layout&&layout!=="auto"?layout:theme==="varsity_club"?"reverse":theme==="gallery"?"center":theme==="blueprint"?"compact":"classic";
  var img=hero.querySelector(".ps-logo-img");
  if(card.dataset.backdrop==="crest"&&img){
   var src=img.currentSrc||img.src;
   if(/^https:\/\//i.test(src))card.style.setProperty("--ss-banner-mark","url("+JSON.stringify(src)+")");
  }else card.style.removeProperty("--ss-banner-mark");
 }

 function apply(doc,input){
  var state=doc.getElementById("ss-private-store-state"),main=doc.getElementById("MainContent");if(!state||state.dataset.v3!=="true"||!main)return;
  var s=normalize(input);
  if(s.theme_v3==="saddle_leather"&&!state.hasAttribute("data-ss-saddle"))s.theme_v3="night";
  delete state.dataset.ssLaunchIntro;delete state.dataset.ssMotion;
  if(s.logo_animation==="custom"){
   if(state.dataset.ssCustomMotion){
    state.dataset.ssLaunchIntro="mark";state.dataset.ssMotion=state.dataset.ssCustomMotion;
   }else s.logo_animation="off";
  }
  state.dataset.themeV3=s.theme_v3;state.dataset.logoAnimation=s.logo_animation;state.dataset.headingStyle=s.heading_style;state.dataset.gridColumns=String(s.grid_columns);
  main.style.setProperty("--ss-team-primary",s.primary_color);main.style.setProperty("--ss-team-secondary",s.secondary_color);main.style.setProperty("--ss-team-primary-text",contrast(s.primary_color));main.style.setProperty("--ss-team-secondary-text",contrast(s.secondary_color));main.style.setProperty("--ss-v3-columns",String(s.grid_columns));
  var welcome=doc.querySelector(".ps-v3 .ps-sub"),benefits=doc.querySelector(".ps-v3-benefits"),announcement=doc.querySelector("[data-ss-v3-announcement]");
  if(welcome){welcome.textContent=s.welcome_message||"Your group’s custom gear, made to order.";welcome.hidden=!s.show_welcome}
  if(welcome&&welcome.closest(".ps-hckc"))welcome.toggleAttribute("data-hckc-default",!s.welcome_message);
  if(benefits)benefits.hidden=!s.show_benefits;
  if(announcement){announcement.textContent=s.announcement;announcement.hidden=!(s.show_announcement&&s.announcement)}
  var hero=doc.querySelector(".ps-v3");if(hero)hero.dataset.animation=s.logo_animation;
  state.dataset.bannerStyle=s.banner_style;state.dataset.bannerLayout=s.banner_layout;
  decorate(doc,state);
  return s;
 }
 // The intro is transient. Keep the source image and its measured box in the DOM,
 // and hand the last frame back to it. Never read pixels or export a canvas.
 function launchable(style){return ["arena","studio","flight","pounce","tide","mark"].includes(style)}
 function entrance(style,handle){
  if(style!=="arena"&&style!=="studio")return style;
  const words=String(handle||"").toLowerCase().split(/[-_]/);
  const cues=[
   ["flight",/^(eagles?|hawks?|falcons?|ospreys?|ravens?|owls?|firebirds?|thunderbirds?|wings?)$/],
   ["pounce",/^(tigers?|panthers?|cougars?|wildcats?|bobcats?|jaguars?|lions?|lynx|leopards?|claws?)$/],
   ["tide",/^(sharks?|mako|hammerheads?|barracudas?|dolphins?|waves?|marlin|tide|riptide|tsunami)$/]
  ].filter(([,test])=>words.some(word=>test.test(word)));
  return cues.length===1?cues[0][0]:style;
 }
 function arenaButton(doc,hero,img,state){
  if(!hero||!img||!launchable(state.dataset.ssLaunchIntro)||!["off","custom"].includes(state.dataset.logoAnimation)||
     hero.matches("[data-team-entry],[data-ss-gold]")||!doc.createElement||!img.closest)return;
  const art=img.closest(".ps-v3-art");
  if(!art||art.querySelector(".ss-arena-replay")||img.closest("button,a"))return;
  const button=doc.createElement("button");
  button.type="button";button.className="ss-arena-replay";
  button.setAttribute("aria-label","Replay team logo animation");
  button.title="Replay animation";
  button.addEventListener("click",()=>{
   if(launchable(state.dataset.ssLaunchIntro)&&["off","custom"].includes(state.dataset.logoAnimation)&&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches)replay(doc,state.dataset.logoAnimation,state.dataset.logoAnimation==="custom");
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
  // A rig is tied to a versioned upload. Never reuse it on replacement art.
  const handle=doc.querySelector("[data-ss-store-access][data-ss-store-handle]")?.dataset.ssStoreHandle;
  let eagle=false,frog=false;
  try{
   const u=new URL(source,doc.baseURI);
   frog=handle==="bone-frog-test-3978"&&u.pathname.endsWith("/bone-frog-test-3978_logo.png")&&
    u.searchParams.get("v")==="1797382792"&&Math.abs(img.naturalWidth/img.naturalHeight-1486/853)<.015;
   eagle=handle==="summit-eagles-demo-448d16"&&u.pathname.endsWith("/summit-eagles-demo-448d16_logo.png")&&
    u.searchParams.get("v")==="1797375068"&&Math.abs(img.naturalWidth/img.naturalHeight-1211/1248)<.012;
  }catch{}
  const scene=eagle?"arena":entrance(style,handle);
  const sample=inkRequests.get(img.closest(".ps-logo"));
  const ink=sample?.source===source?sample.ink:null;
  const render=frog?swimArtwork(ctx,doc,img,box,width,height):
   scene==="mark"?livingArtwork(ctx,doc,img,box,width,height,state,source,ink):
   scene==="studio"?studioArtwork(ctx,doc,img,box,width,height,
   color(state.dataset.primary,"#182d46"),color(state.dataset.secondary,"#db9851")):
   arenaArtwork(ctx,doc,img,box,width,height,eagle,color(state.dataset.primary,"#0b2948"),color(state.dataset.secondary,"#ffbd14"),scene,handle);
  const duration=frog||scene==="mark"?3.6:4;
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
   if(t>=duration||reduced.matches||!art.isConnected||doc.hidden||!img.naturalWidth||state.dataset.ssLaunchIntro!==style||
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

 // Only for the verified Bone Frog revision. Each transparent joint mask
 // clips the store's own PNG. There is no separate copy of the logo.
 function swimArtwork(g,doc,img,box,w,h){
  const unit=Math.min(w/1080,h/720),deg=Math.PI/180;
  const sx=502.25/1486,sy=287.175171/853;
  const ox=48.9,oy=5.794415;
  function piece(x,y,width,height,mask){
   const tile=doc.createElement("canvas");
   tile.width=width;tile.height=height;
   const c=tile.getContext("2d");
   c.translate(-x,-y);c.clip(new Path2D(mask));c.drawImage(img,0,0,1486,853);
   return ()=>g.drawImage(tile,ox+x*sx,oy+y*sy,width*sx,height*sy);
  }
  const pelvis=piece(833,384,289,303,"M833 384L968 384L972 409L1032 420L1043 445L1070 457L1087 517L1122 503L1093 596L884 657L833 687L854 593Z");
  const spine=piece(967,270,247,238,"M1057 270L1152 288L1175 312L1214 392L1214 425L1151 431L1124 502L1081 508L1064 448L1043 445L1024 416L968 401L967 330L1037 330L1057 292Z");
  const skull=piece(1087,152,275,240,"M1362 152L1311 371L1213 392L1175 312L1152 288L1087 270L1153 171Z");
  const arm=piece(923,234,134,95,"M923 234L962 236L979 252L1054 253L1057 292L1037 329L923 329Z");
  const wrist=piece(931,178,111,74,"M931 178L1007 178L1031 189L1042 204L1037 220L979 252L962 236L932 237Z");
  const hand=piece(1007,0,298,232,"M1007 0L1305 0L1273 141L1136 207L1103 232L1037 232L1039 198L1026 186L1007 179Z");
  const elbow=piece(1143,425,73,155,"M1216 425L1216 534L1203 565L1172 580L1143 445L1152 430Z");
  const palm=piece(1184,528,88,62,"M1219 528L1245 528L1272 544L1260 590L1184 579L1203 565Z");
  const digits=piece(1246,307,240,276,"M1322 307L1486 307L1486 583L1262 583L1272 544L1246 529L1246 403Z");
  const thigh=piece(519,448,334,198,"M519 448L802 499L853 574L853 599L835 646L634 607L596 520L564 515L540 496L519 493Z");
  const shin=piece(500,494,107,226,"M500 494L540 496L564 515L593 519L607 528L572 720L547 712L521 713L515 710L500 692Z");
  const ankle=piece(355,692,199,121,"M374 692L501 692L518 712L554 713L534 813L365 813L365 791L355 778L357 744Z");
  const toes=piece(0,553,371,262,"M0 553L371 553L355 776L365 798L365 815L0 815Z");
  const farThigh=piece(858,615,316,101,"M1161 615L1174 657L1128 674L1080 665L1066 665L922 702L882 716L858 682L876 661L904 650Z");
  const farShin=piece(882,665,267,93,"M1066 665L1128 674L1144 668L1149 672L1131 687L1038 700L968 721L932 739L914 758L882 758L882 715L922 702Z");
  const farAnkle=piece(914,727,135,49,"M1022 727L1049 729L1045 776L914 776L914 757L932 739L951 732Z");
  const farToes=piece(958,603,464,250,"M1159 603L1422 604L1422 853L1036 853L1052 731L1022 727L958 732L968 721L1038 700L1114 692L1136 684L1180 653Z");
  function smooth(u){u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
  function keys(t,frames){
   let i=1;
   while(i<frames.length-1&&t>frames[i][0])i++;
   const a=frames[i-1],b=frames[i],f=smooth((t-a[0])/(b[0]-a[0]));
   return a.slice(1).map((x,j)=>x+(b[j+1]-x)*f);
  }
  function joint(x,y,r){g.translate(x,y);g.rotate(r*deg);g.translate(-x,-y)}
  function limb(list,angles){
   g.save();
   for(let i=0;i<list.length;i++){
    const [x,y,draw]=list[i];
    joint(x,y,angles[i]-(i?angles[i-1]:0));draw();
   }
   g.restore();
  }
  function stroke(t){
   const [x,y,z,rot]=keys(t,[[0,306,428,1.18,24],[.50,288,395,1.05,22],
    [1.07,478,319,1.035,10],[1.64,524,335,1.08,8],[2.45,605,486,1.8,0]]);
   const [neck,pitch]=keys(t,[[0,-5,0],[.2,-11,-4],[.53,6,5],[.78,1,2],
    [1.32,-7,-5],[1.86,-3,-2],[2.23,4,3],[2.59,0,0]]);
   const left=keys(t,[[0,42,7,55,55],[.48,70,8,99,88],[.62,38,21,94,80],
    [.92,-37,49,0,-18],[1.12,-41,54,-7,-27],[1.47,-21,25,3,-2],
    [1.89,35,9,55,41],[2.32,-7,7,-5,-3],[2.58,0,0,0,0]]);
   const right=keys(t,[[0,19,2,22,21],[.49,2,0,2,-2],[.63,32,-15,23,15],
    [.91,121,-25,110,101],[1.16,127,-27,131,124],[1.37,101,-28,117,120],
    [1.94,12,-5,22,29],[2.18,-2,2,-3,0],[2.47,0,0,0,0]]);
   const reach=keys(t,[[0,13,-29,-29],[.26,-9,-50,-50],[.5,-1,-31,-47],
    [.8,36,4,3],[1.19,32,0,3],[1.6,-14,-70,-68],[1.92,-5,-35,-42],
    [2.24,9,2,7],[2.56,0,0,0]]);
   const pull=keys(t,[[0,-18,11,21],[.28,8,33,50],[.5,4,29,48],
    [.86,-37,-8,-6],[1.22,-28,-4,-3],[1.6,16,31,43],[1.94,9,11,17],
    [2.30,-5,-2,-6],[2.6,0,0,0]]);
   g.translate((x-540)*unit,(y-360)*unit);g.rotate(rot*deg);g.scale(z*unit,z*unit);g.translate(-336,-220);
   limb([[336,209,thigh],[235,173,shin],[229,245,ankle],[169,267,toes]],left);
   limb([[342,234,farThigh],[435,230,farShin],[355,257,farAnkle],[404,255,farToes]],right);
   pelvis();joint(402,152,pitch);spine();
   limb([[405,107,arm],[367,89,wrist],[395,74,hand]],reach);
   limb([[446,149,elbow],[452,196,palm],[477,190,digits]],pull);
   joint(439,112,neck);skull();
  }
  return t=>{
   const {width,height}=g.canvas;
   g.save();
   g.setTransform(width/w,0,0,height/h,width/2,height/2);
   g.clearRect(-w/2-1,-h/2-1,w+2,h+2);
   if(t<2.6)stroke(t);
   else if(t<3.2){
    // Leave the locked pose as one intact PNG, then ease to its measured DOM box.
    const f=smooth((t-2.6)/.6),mix=(x,y)=>x*unit*(1-f)+y*f;
    g.drawImage(img,mix(65+(ox-336)*1.8,box.x-box.w/2),mix(126+(oy-220)*1.8,box.y-box.h/2),
     mix(502.25*1.8,box.w),mix(287.175171*1.8,box.h));
   }else g.drawImage(img,box.x-box.w/2,box.y-box.h/2,box.w,box.h);
   g.restore();
  };
 }

 // A small time-of-arrival map lets the foil follow the actual connected
 // strokes of a flat logo. Only the existing, local alpha probe is sampled.
 function imprintArtwork(g,doc,img,box,w,h,primary,secondary,ink){
  const X=box.x-box.w/2,Y=box.y-box.h/2,W=box.w,H=box.h;
  const nx=ink?.w,ny=ink?.h,n=nx*ny;
  const valid=Number.isInteger(nx)&&Number.isInteger(ny)&&nx>0&&ny>0&&nx<=192&&ny<=192&&ink.data?.length>=4*n;
  const clamp=u=>Math.max(0,Math.min(1,u));
  const ease=u=>clamp(u)**2*(3-2*clamp(u));
  const gradient=(x,y,dx,dy,stops)=>{
   const paint=g.createLinearGradient(x,y,x+dx,y+dy);
   for(const [at,value] of stops)paint.addColorStop(at,value);
   return paint;
  };
  function analyze(){
   if(!valid)return;
   const bits=new Uint8Array(n),rows=new Uint8Array(ny);
   let l=nx,r=0,top=ny,bottom=0,count=0;
   for(let i=0;i<n;i++)if(ink.data[4*i+3]>=12){
    const x=i%nx,y=(i/nx)|0;
    bits[i]=rows[y]=1; count++;
    l=Math.min(x,l);r=Math.max(x+1,r);top=Math.min(y,top);bottom=Math.max(y+1,bottom);
   }
   const width=r-l,height=bottom-top;
   // A solid photo, flat background or missing sample gets a clean, uncoloured reveal.
   if(count<12||count>.94*width*height||Math.min(width,height)<4)return;
   function spaces(line,a,b,min){
    const cuts=[];
    for(let i=a;i<b;){
     if(line[i]){i++;continue}
     let start=i;
     while(i<b&&!line[i])i++;
     if(i-start>=min&&start>a&&i<b)cuts.push((start+i)/2);
    }
    return cuts;
   }
   const splits=spaces(rows,top,bottom,2).filter(k=>k>top+.38*height&&k<bottom-.035*height).slice(0,2);
   const end=splits[0]||bottom,center=(l+r)/2;
   // Blank columns protect connected script, ligatures and accents. Separate
   // letters rise together from the centre on a second or third line.
   const tiles=[];
   function line(a,b,index){
    const occupied=new Uint8Array(nx);
    for(let y=Math.ceil(a);y<b;y++)for(let x=0;x<nx;x++)if(bits[x+y*nx])occupied[x]=1;
    let cuts=spaces(occupied,0,nx,2);
    if(!index)cuts=[];
    if(cuts.length>22)cuts=[];
    cuts.push(nx);
    let x0=0;
    for(const x1 of cuts){
     const mid=(Math.max(l,x0)+Math.min(r,x1))/2;
     tiles.push({x0,x1,a,b,index,lag:Math.min(1,2*Math.abs(mid-center)/width)});
     x0=x1;
    }
   }
   line(0,splits[0]||ny,0);
   splits.forEach((a,i)=>line(a,splits[i+1]||ny,i+1));
   const text=width>1.85*(end-top);
   const mask=doc.createElement("canvas");mask.width=nx;mask.height=ny;
   const ctx=mask.getContext("2d");
   if(!ctx||!ctx.createImageData||!ctx.putImageData)return;
   const frame=ctx.createImageData(nx,ny),stamp=new Float32Array(n),queue=new Int32Array(n);
   const delta=[-1,1,-nx,nx,-nx-1,-nx+1,nx-1,nx+1];
   // Flood each connected piece once to find its pen origin, then again
   // to trace from there, letting the strokes fork around open counters.
   function flood(seed,from,to){
    let k=0,len=1,best=Infinity,origin=seed;
    bits[seed]=to;queue[0]=seed;stamp[seed]=0;
    while(k<len){
     const p=queue[k++],x=p%nx,y=(p/nx)|0;
     const cost=text?x+.35*(y-top):Math.abs(x-center)*.88+(end-y);
     if(cost<best){best=cost;origin=p}
     for(const d of delta){
      const j=p+d;
      if(bits[j]!==from||Math.abs(j%nx-x)>1)continue;
      bits[j]=to;queue[len++]=j;stamp[j]=stamp[p]+1;
     }
    }
    return {len,origin};
   }
   let earliest=1;
   for(let i=0;i<end*nx;i++)if(bits[i]===1){
    const {origin}=flood(i,1,2),{len}=flood(origin,2,3);
    const last=Math.max(1,stamp[queue[len-1]]),x=origin%nx,y=(origin/nx)|0;
    const delay=text ? .64*(x-l)/width:.48*Math.abs(x-center)/width+.15*(end-y)/(end-top);
    earliest=Math.min(delay,earliest);
    const speed=text ? .35+.35*Math.min(1,last/width):.33+.73*Math.min(1,last/height);
    for(let j=0;j<len;j++)stamp[queue[j]]=delay+speed*stamp[queue[j]]/last;
   }
   // Pad the low-resolution time field to protect soft antialiased edges
   // when the full-resolution source is masked.
   for(let i=0;i<n;i++)if(!bits[i]){
    for(const d of delta)if(bits[i+d]===3&&Math.abs((i+d)%nx-i%nx)<=1){stamp[i]=stamp[i+d];break}
   }
   return {tiles,top,end,bottom,width,height,l,mask,ctx,frame,stamp,earliest};
  }
  const map=analyze();
  const left=X+W*(map?map.l/nx:0),wide=W*(map?map.width/nx:1);
  const high=H*(map?map.height/ny:1),cy=Y+H*(map?(map.top+map.bottom)/(2*ny):.5);
  function through(t){
   // Highlight stays entirely on the original ink.
   if(t<=1.67||t>=2.56)return;
   const span=(wide+high*.3)*.32;
   const x=left-span-high*.16+(wide+span*2+high*.32)*(t-1.67)/.89;
   g.globalCompositeOperation="source-atop";
   g.fillStyle=gradient(x-span/2,cy,span,span*.3,[
    [0,"#d5ab5800"],[.29,"#d5ab583d"],[.46,"#fff0bca1"],[.49,"#fff7db70"],[.75,"#eed99521"],[1,"#d5ab5800"]]);
   g.fillRect(-w/2,-h/2,w,h);
  }
  function emboss(t){
   const {tiles,top,end,mask,frame,stamp,ctx,earliest}=map;
   const settle=ease((t-1.16)/.78);
   const mid=Y+H*(top+end)/(2*ny);
   const mag=1+(1-settle)*Math.max(0,Math.min(.27,h*.83/(H*(end-top)/ny)-1,w*.93/wide-1));
   const scale=mag*(.91+.09*ease((t+.17)/1.03));
   const sourceW=img.naturalWidth||img.width,sourceH=img.naturalHeight||img.height;
   for(const tile of tiles){
    const {x0,x1,a,b,index,lag}=tile;
    const k=index?ease((t-1.61-.18*(index-1)-.35*lag)/.44):1;
    if(!k)continue;
    const x=X+W*x0/nx,y=Y+H*a/ny;
    g.save();
    if(!index){
     g.translate(0,mid*settle);g.scale(scale,scale);g.translate(0,-mid);
    }
    g.translate(0,(1-k)*Math.min(h*.06,.28*H*(b-a)/ny));
    g.globalAlpha=k;
    g.drawImage(img,sourceW*x0/nx,sourceH*a/ny,sourceW*(x1-x0)/nx,sourceH*(b-a)/ny,
     x,y,W*(x1-x0)/nx,H*(b-a)/ny);
    g.restore();
   }
   const front=left-wide*.42-high*.26+(wide*1.84+high*.52)*ease((t-.70)/1.07);
   if(t<1.79){
    const d=Math.max(wide*.24,high*.28);
    g.globalCompositeOperation="source-atop";
    g.fillStyle=gradient(front-d/2,cy,d,d*.33,[
     [0,"#ba854000"],[.29,"#c18332bb"],[.47,"#ffe8a7"],[.61,"#af7535"],[1,"#c99248"]]);
    g.fillRect(-w/2,-h/2,w,h);
   }
   if(t<1.4){
    const progress=t+.17+earliest;
    for(let i=0;i<n;i++)frame.data[i*4+3]=2833*(progress-stamp[i]);
    ctx.putImageData(frame,0,0);
    g.globalCompositeOperation="destination-in";
    g.translate(0,mid*settle);g.scale(scale,scale);g.translate(0,-mid);
    g.drawImage(mask,X,Y,W,H);
   }
  }
  return function(t){
   const canvas=g.canvas;
   g.save();
   g.setTransform(canvas.width/w,0,0,canvas.height/h,canvas.width/2,canvas.height/2);
   g.clearRect(-w/2,-h/2,w,h);
   g.save();
   if(t>=2.6||(!map&&t>=1.2))g.drawImage(img,X,Y,W,H);
   else if(map)emboss(t);
   else{
    const k=ease((t+.38)/1.56);
    g.translate(0,.035*h*(1-k));
    g.drawImage(img,X,Y,W,H);
    if(k<1){
     const x=left+.04*wide-.005*high+(1.22*wide+.26*high)*k;
     g.globalCompositeOperation="destination-in";
     g.fillStyle=gradient(x-.14*wide,cy,.28*wide,.084*wide,[[0,"#000"],[1,"#0000"]]);
     g.fillRect(-w,-h,2*w,2*h);
    }
   }
   g.restore();through(t);g.restore();
  };
 }

 // Plans contain only normalized rectangles, never instructions, URLs or paths.
 // Liquid checks MediaImage identity. Recheck the revision of the displayed pixels.
 function motionPlan(value,source,doc){
  if(typeof value!=="string"||value.length>144)return null;
  const parts=value.split(":");
  if(parts.length!==8||parts[0]!=="live1"||!/^\d{6,20}$/.test(parts[1])||!/^\d{8,15}$/.test(parts[2]))return null;
  try{if(new URL(source,doc.baseURI).searchParams.get("v")!==parts[2])return null}catch{return null}
  const [, , ,action,cut]=parts;
  if(!["roar","biteL","biteR","swimL","swimR","wings","look","hop"].includes(action)||
     !/^(100|[4-9]\d)$/.test(cut))return null;
  const rect=[];
  for(const token of parts.slice(5)){
   if(token==="-"){rect.push(null);continue}
   if(!/^\d{1,2}(,\d{1,2}){3}$/.test(token))return null;
   const [x,y,w,h]=token.split(",").map(Number);
   if(w<2||h<2||x+w>100||y+h>+cut)return null;
   rect.push({x,y,w,h});
  }
  const [feature,left,right]=rect;
  if((!feature&&action!=="look")||(action==="look"&&(!left||feature)))return null;
  if(action==="wings"){
   if(!left||feature.x+feature.w>left.x||right&&(right.w>33||right.h>22))return null;
  }else{
   for(const eye of [left,right]){
    if(!eye)continue;
    if(eye.w>33||eye.h>22)return null;
    if(feature&&(action==="roar"||action.startsWith("bite"))&&eye.y+eye.h>feature.y)return null;
   }
   if(left&&right&&left.x+left.w>right.x)return null;
   if(feature&&(feature.w>86||feature.h>60))return null;
  }
  return {action,cut:+cut,rect};
 }
 function livingArtwork(g,doc,img,box,w,h,state,source,ink){
  const plan=motionPlan(state.dataset.ssMotion,source,doc);
  const fallback=()=>imprintArtwork(g,doc,img,box,w,h,color(state.dataset.primary,"#1f2937"),color(state.dataset.secondary,"#d4af37"),ink);
  if(!plan)return fallback();
  const {action,cut,rect}=plan,face=action==="roar",bite=action.startsWith("bite"),
   swim=action.startsWith("swim"),wings=action==="wings",hop=action==="hop";
  const dir=action.endsWith("R")?1:-1;
  const width=img.naturalWidth,height=img.naturalHeight;
  const ratio=width/height;
  if(ratio<.36||ratio>3.6)return fallback();
  // Opaque rectangular photos and uncertain feature regions stay intact.
  if(ink?.data){
   if(ink.top+.12>=cut/100||ink.width<.15||ink.height<.15)return fallback();
   let edge=0,hits=0;
   for(const y of [0,ink.h-1])for(const x of [0,ink.w-1]){
    if(ink.data[4*(x+y*ink.w)+3]>235)edge++;
   }
   if(edge===4)return fallback();
   for(const r of rect)if(r){
    hits=0;
    for(let y=Math.floor(r.y*ink.h/100);y<(r.y+r.h)*ink.h/100;y++)
     for(let x=Math.floor(r.x*ink.w/100);x<(r.x+r.w)*ink.w/100;x++)
      if(ink.data[(y*ink.w+x)*4+3]>32)hits++;
    if(hits<2)return fallback();
   }
  }
  const W=Math.round(Math.min(480,480*ratio,Math.max(240,box.w*g.canvas.width/w)));
  const H=Math.round(W/ratio),body=Math.round(H*cut/100),pad=Math.ceil(.32*H);
  const X=box.x-box.w/2,Y=box.y-box.h/2;
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
  const px=v=>Math.round(v),sprite=doc.createElement("canvas"),sheet=doc.createElement("canvas");
  sprite.width=sheet.width=W;sprite.height=body;sheet.height=body+2*pad;
  const base=sprite.getContext("2d"),c=sheet.getContext("2d");
  if(!base||!c)return fallback();
  base.drawImage(img,0,0,W,H);
  // Work in original image space, including transparent padding. Precalculate
  // per-column influence once. The stage never needs access to source pixels.
  const columns=[];
  function tooth(x,y){
   if(!ink?.data)return false;
   const i=(Math.floor(x*ink.w/W)+ink.w*Math.floor(y*ink.h/H))*4;
   const p=ink.data;
   return p[i+3]>70&&p[i]+p[i+1]+p[i+2]>488;
  }
  for(let x=0;x<W;x++){
   const channel={};
   rect.forEach((r,i)=>{
    if(!r)return;
    const u=((x+.5)*100/W-r.x)/r.w;
    const onLip=bite&&i===0;
    if((u<0&&(!onLip||dir>0))||(u>1&&(!onLip||dir<0)))return;
    const a=px(r.y*H/100),b=Math.min(body,px((r.y+r.h)*H/100));
    const weight=ease(Math.min(u,1-u)*5);
    if((wings&&i===2)||(!wings&&i>0))channel.eye={a,b,weight};
    else if(face||bite){
     // The opening follows a curved seam. The hinge is at the rear in profile.
     const root=bite?clamp(dir<0?1-u:u):1;
     let seam=px(a+(b-a)*(bite ? .47:.42+.05*Math.cos(Math.PI*2*u)));
     // Keep bright teeth on the upper jaw instead of stretching or breaking them.
     if(face)while(seam<b&&tooth(x,seam))seam++;
     const amount=bite?body*.256*root**1.38:Math.min(body*.23,(b-a)*1.72)*Math.pow(Math.sin(Math.PI*u),.53);
     channel.jaw={seam,amount,root};
    }else{
     const d=wings?(i?u:1-u):swim?(dir<0?u:1-u):u;
     channel.fin={d,a,b,side:i?1:-1,power:hop?weight:ease(d)};
    }
   });
   columns.push(channel);
  }
  // A shared column boundary between pieces avoids cracks in a transparent logo.
  function paint(x,y0,y1,dy0,dy1){
   if(y1>y0&&dy1>dy0)c.drawImage(sprite,x,y0,1,y1-y0,x,pad+dy0,1,dy1-dy0);
  }
  // Pick up the animal's own dark outline for the mouth interior.
  function interior(){
   const r=rect[0];
   if(!r||!ink?.data)return "#101821";
   let best=800,shade="#101821";
   for(let y=Math.floor(r.y*ink.h/100);y<(r.y+r.h)*ink.h/100;y++)
    for(let x=Math.floor(r.x*ink.w/100);x<(r.x+r.w)*ink.w/100;x++){
     const i=(y*ink.w+x)*4,d=ink.data,v=d[i]+d[i+1]+d[i+2];
     if(d[i+3]>200&&v<best){best=v;shade="rgb("+d[i]+","+d[i+1]+","+d[i+2]+")"}
    }
   return shade;
  }
  const inside=interior();
  function animate(t,open,blink,settle){
   c.clearRect(0,0,W,sheet.height);
   c.fillStyle=inside;
   const ears=(face||action==="look")?body*(.036*Math.sin(t*9+.4)+.027*open)*(1-settle):0;
   for(let x=0;x<W;x++){
    const {eye,jaw,fin}=columns[x];
    let y=0,start=0;
    if(ears)start=px(ears*Math.pow(Math.abs(2*x/W-1),1.25));
    if(!fin&&(!jaw||!open)&&(!eye||!blink)){
     let end=x+1;
     while(end<W){
      const next=columns[end];
      if(next.fin||(next.jaw&&open)||(next.eye&&blink))break;
      if(ears&&px(ears*Math.pow(Math.abs(2*end/W-1),1.25))!==start)break;
      end++;
     }
     c.drawImage(sprite,x,0,end-x,body,x,pad+start,end-x,body-start);
     x=end-1;continue;
    }
    if(eye){
     const {a,b,weight}=eye;
     const q=px((b-a)*.46*blink*weight);
     if(q){
      const up=Math.max(0,a-(b-a)),down=Math.min(body,b+(b-a));
      paint(x,0,up,start,up);paint(x,up,a,up,a+q);paint(x,a,b,a+q,b-q);
      y=jaw?Math.min(down,jaw.seam-1):down;start=y;
      paint(x,b,y,b-q,y);
     }
    }
    if(jaw&&open>0){
     const {seam,amount,root}=jaw;
     const lift=px(open*amount);
     if(lift){
      paint(x,y,seam,start,seam);
      // The profile jaw swings clear of the upper teeth. Preserve the gap.
      if(face||root<.26)c.fillRect(x,pad+seam,1,lift);
      paint(x,seam,body,seam+lift,body+lift);
      continue;
     }
    }
    if(fin&&fin.a>=y){
     const {a,b,d,power}=fin;
     const wave=wings?Math.sin(8.7*t-1.3*d):swim?Math.sin(9*t-1.6*d):Math.sin(t*8);
     const bend=px((wings?body*.19:swim?body*.14:body*.095)*power*wave*(1-settle));
     const tip=px(wings?Math.max(0,wave)*power*(b-a)*.16*(1-settle):0);
     paint(x,y,a,start,a+bend+tip);
     paint(x,a,b,a+bend+tip,b+bend);
     paint(x,b,body,b+bend,body+bend);
    }else paint(x,y,body,start,body);
   }
  }
  let previous=-1;
  return t=>{
   // Bound draw calls on 120 Hz phones. Keep the native image for the hold.
   const frame=Math.floor(t*30);
   if(frame===previous)return;
   previous=frame;
   const s=(a,b)=>ease((t-a)/(b-a)),bump=(a,b,c,d)=>s(a,b)-s(c,d);
   g.save();
   g.setTransform(g.canvas.width/w,0,0,g.canvas.height/h,g.canvas.width/2,g.canvas.height/2);
   g.clearRect(-w/2-1,-h/2-1,w+2,h+2);
   if(t>=2.33){g.drawImage(img,X,Y,box.w,box.h);g.restore();return}
   const settle=s(1.56,2.21),drift=1-settle,duck=bump(.34,.78,.81,1.06);
   const blink=.98*bump(.29,.395,.43,.57)+.77*bump(1.75,1.85,1.88,2.04);
   const open=(face?bump(.79,1.07,1.51,1.87):bite?bump(.57,1.13,1.27,1.47):0);
   const tilt=face?-.045+.052*s(.11,.52)+.035*duck:swim||bite?
    dir*(.115*Math.sin(5.4*t-.6)-.10*open):wings ? .06*Math.sin(5*t):
    .11*Math.sin(5*t-.95);
   const dx=swim||bite?dir*(-.22+.39*s(0,.68)-.30*s(.72,1.2)+.24*s(1.18,1.49)):
    hop?-.19+.32*s(.58,1.19):-.033*Math.sin(t*4.4);
   const dy=hop ? .13-.34*Math.sin(Math.PI*clamp((t-.54)/.72)):wings ? .108*Math.cos(8.7*t-.4):
    face ? .092*duck-.049*open:swim||bite ? .072*Math.sin(5*t):.05*Math.cos(6*t);
   animate(t,open,blink,settle);
   const extent=ink||{left:0,top:0,width:1,height:1};
   const visibleHeight=Math.min(1-extent.top,cut/100-extent.top);
   const cx=extent.left+extent.width/2,cy=extent.top+visibleHeight/2;
   const angle=tilt*drift;
   const margin=face||bite?(.28*open+.067*drift):wings ? .4*drift:swim ? .30*drift:hop ? .21*drift:.08*drift;
   const bh=box.h*(visibleHeight+margin);
   const bw=box.w*extent.width;
   const rw=Math.cos(angle)*bw+Math.abs(Math.sin(angle))*bh;
   const rh=Math.cos(angle)*bh+Math.abs(Math.sin(angle))*bw;
   const scale=Math.min(w*.946/rw,h*.95/rh,(face?1.11-.12*duck+.09*open:swim||bite ? .78+.35*s(.6,1.43):hop ? .78+.22*s(.42,1.12):1.05));
   const z=scale*drift+settle;
   const offset=(v,space)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,space));
   const ax=X+box.w*cx,ay=Y+box.h*cy;
   g.save();
   g.translate(ax*settle+drift*offset(dx*w,(w-rw*scale)*.47),
    ay*settle+drift*(offset(dy*h,(h-rh*scale)*.46)-box.h*.11*open*scale));
   g.rotate(angle);g.scale(z,z);
   // For integrated sports badges, round the lower silhouette until the
   // original nameplate catches it. A detached wordmark needs no extra ink.
   if(cut<100&&t<2.3){
    const x0=-box.w*cx,y0=-box.h*cy,y1=y0+box.h*body/H;
    const bh0=box.h*body/H;
    const k=1-s(1.9,2.22);
    const z0=(face||bite) ? .23*open*box.h*body/H:0;
    const cy0=y1-bh0*.17*k;
    const depth=bh0*.25*k;
    g.beginPath();g.moveTo(x0,y0-box.h);g.lineTo(x0+box.w,y0-box.h);
    g.lineTo(x0+box.w,cy0);
    g.quadraticCurveTo(x0+box.w*.5,y1+depth*.67+z0*2,x0,cy0);
    g.closePath();g.clip();
   }
   g.drawImage(sheet,-box.w*cx,-box.h*(cy+pad/H),box.w,box.h*sheet.height/H);
   g.restore();
   if(cut!==100&&t>1.75){
    // Lettering never bends with the moving mascot.
    const k=s(1.97,2.32),y=Y+box.h*body/H;
    g.save();g.globalAlpha=k;
    g.translate(0,h*.045*(1-k));
    const span=box.w*1.01;
    g.beginPath();g.rect(box.x-span/2,y-1,span,box.h);g.clip();
    g.drawImage(img,X,Y,box.w,box.h);g.restore();
   }

   g.restore();
  };
 }

 function arenaArtwork(g,doc,img,box,w,h,eagle,primary,secondary,scene="arena",handle=""){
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
  const seats=!eagle&&scene==="arena"&&grandstand();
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
  // One stage, measured in art-height units. The logo itself always uses
  // the live source and the exact fitted bounds, including transparent trims.
  const flight=scene==="flight",tide=scene==="tide",span=Math.min(1,half/1230);
  const shark=tide&&/(^|[-_])(sharks?|mako|hammerheads?|fins?)([-_]|$)/i.test(handle);
  const dark=contrast(primary)==="#ffffff"?primary:"#10213b";
  const hot=contrast(secondary)==="#111111"?secondary:(flight?"#ffbe45":tide?"#46f5e0":"#ff8553");
  const frost="#efffff",ink="#08142b",sides=[-1,1];
  function oval(x,y,a,b,fill){
   g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);g.fillStyle=fill;g.fill();
  }
  function sky(t){
   const sunX=(flight?.31:tide?-.33:.16)*half,sy=(tide?20:-247)-112*ease(t/1.7);
   const horizon=flight?"#ffe3aa":tide?"#fff7cd":"#e1978f";
   const stops=flight?["#183775","#6bb9de","#ffac6d"]:tide?["#08518d","#31bfd9","#fdaa61"]:["#0f1235",dark,"#954265"];
   g.fillStyle=tint(0,-720,0,430,[[0,stops[0]],[.38,stops[1]],[.64,stops[2]],[.79,horizon],[1,dark]]);
   g.fillRect(-half,-720,2*half,1440);
   light(sunX,sy,480,horizon,.95);
   oval(sunX,sy,158,158,flight?"#fff7d7":tide?"#fffddd":"#ffedf1");
   if(!flight&&!tide){
    for(let i=0;i<40;i++){
     const x=((i*53%41)/21-1)*half,y=-105-i*43%501;
     oval(x,y,3+2*Math.cos(t*4+i),4,frost);
    }
   }else for(let i=0;i<6;i++){
    g.save();g.translate(((i*5%7)/3-1)*half+76*t,-375+(i*127%406));g.scale(.55+i*.18,.42+i*.08);
    shape("M-399 14Q-316 -6 -212 -3Q-174 -62 -92 -27Q-24 -128 96 -45Q174 -52 192 -5L399 8L104 15L180 34Z","#fff9e58a");
    g.restore();
   }
  }
  function ridge(t){
   for(let i=0;i<3;i++){
    const depth=[.66,.92,1.11][i],drift=t*(35+i*47);
    g.save();g.translate(-drift,70+201*i);g.scale(depth,depth);
    for(let x=-Math.ceil(half/700/depth)*700;x<half/depth+drift+700;x+=700){
     g.save();g.translate(x,(Math.cos(x*1.37+i)-.4)*77);
     shape("M-556 210L-346 -51L-279 -34L-77 -257L40 -397L146 -253L178 -267L283 -120L327 -146L554 175V980H-556Z",["#85758c","#405283",dark][i]);
     shape("M-493 160L-346 -51L-279 -34L-77 -257L40 -397L-33 -127L64 -204L-153 87L-113 -83L-251 81L-245 16Z",["#ebb897","#988dab","#55618b"][i]);
     if(flight)shape("M-120 -209L40 -397L146 -253L178 -267L236 -183L175 -225L134 -193L85 -301L83 -245L38 -329L-6 -255L-9 -290Z",i===2?"#acedff":"#fff4d9");
     g.restore();
    }
    g.restore();
   }
   if(!flight){
    g.fillStyle=ink;g.fillRect(-half,524,2*half,202);
   }
   if(!flight)for(let k=0;k<17;k++){
    g.save();g.translate(half*(k/8-1)-t*41,575);g.scale(.6+.24*(k%3),.62+Math.abs(k-8)*.14);
    shape("M0 -603L90 -372L52 -392L143 -205L88 -226L178 -9L39 -22L31 260H-27L-44 -12L-190 32L-95 -197L-133 -175L-54 -399L-99 -362Z",ink);g.restore();
   }
  }
  function backdrop(t,fade){
   if(fade<=0)return;
   g.save();sky(t);
   if(tide)sea(t,0);else ridge(t);
   g.globalCompositeOperation="destination-in";
   g.scale(half,720);
   const feather=g.createRadialGradient(0,0,.63,0,0,1);
   feather.addColorStop(0,"#000");feather.addColorStop(.72,"#0009");feather.addColorStop(1,"#0000");
   g.fillStyle=feather;g.globalAlpha=fade;g.fillRect(-1.01,-1.01,2.02,2.02);
   g.restore();
  }
  function crest(x,y,z,angle,depth=1){
   if(z<=0)return;
   g.save();g.translate(x,y);g.rotate(angle);g.scale(z,z);
   const dx=left/unit,dy=top/unit,dw=cw/unit,dh=ch/unit;
   if(depth>0){
    g.save();g.globalAlpha*=depth;
    g.drawImage(edge,dx,dy+37,dw,dh);
    g.drawImage(accent,dx,dy+23,dw,dh);
    for(const i of sides)g.drawImage(edge,dx+9*i,dy+9,dw,dh);
    g.restore();
   }
   g.drawImage(img,(box.x-box.w/2)/unit,(box.y-box.h/2)/unit,box.w/unit,box.h/unit);
   g.restore();
  }
  function airborne(t,pulse,fade){
   const [x,y,z,bank]=pose(t,[
    [0,-.51,-.14,.16,-.31],[.57,-.27,-.28,.38,.2],[1.14,.082,.045,.59,-.112],
    [1.61,.04,-.10,.63,.04],[1.98,0,.07,.69,0],[2.33,0,-.045,.79,0],
    [2.74,0,.008,.98,0],[3.17,0,0,1,0]]);
   const flap=Math.sin(t*7.9-1.23),lift=flap*.5+.5;
   const spread=(.38+.62*ease(t/1.29))*(1-ease((t-2.24)/.71));
   const tx=x*half,ty=y*720+37*flap*fade+68*pulse(.31,1.31,2.24);
   if(spread>0){
    g.save();g.globalAlpha=fade;g.translate(tx,ty);g.rotate(bank);
    for(const side of sides){
     g.save();g.scale(side,1);
     g.translate(Math.min(310,half*.27)*z,-68*z);
     g.scale(span*spread*.996,spread*.72);
     g.rotate(.38-.86*lift);
     shape("M-60 44Q246 -136 429 -103L867 -218L661 118L217 367L0 310Z",dark,cream,23);
     for(let i=7;i>=0;i--){
      const f=i/7,whip=Math.sin(7.9*t-2.0-.91*f);
      g.save();g.translate(339-165*f,-91+294*f);
      g.rotate(-.32+.86*f-.31*whip-.11*lift);
      g.scale(1-.39*f,1);
      shape("M-156 -8C50 -31 281 37 655 -96Q511 74 250 97Q90 128 -113 85Z",frost,ink,25);
      shape("M-66 10Q198 47 550 -37L366 36L411 21Q281 94 -84 84Z",i%3===0?hot:primary);
      shape("M-104 59Q119 93 350 26L234 65Q264 58 285 61Q90 125 -72 97Z",ink);
      g.restore();
     }
     for(let j=4;j>=0;j--){
      g.save();g.translate(0,j*63);g.rotate(-.21+.078*j);g.scale(1-j*.065,1);
      shape("M-60 30Q177 -64 512 -25Q336 127 56 142L-82 138Z",dark,ink,19);
      shape("M-15 52Q148 -8 424 -7L281 31L335 23Q198 93 16 95Z",j%2===0?hot:frost);
      g.restore();
     }
     g.restore();
    }
    g.restore();
   }
   for(let i=0;i<10;i++){
    const v=clamp((t-.62-i%4*.37)/1.27),side=i%2?1:-1;
    if(v<=0||v>=1)continue;
    g.save();g.globalAlpha=fade*Math.sin(pi*v);g.translate(side*half*(.12+.76*v),-284+799*v*v-185*Math.sin(i));
    g.rotate(side*(1.9+i+v*5));g.scale(.74,.45+.3*Math.cos(i+8*v));
    shape("M-111 5Q-6 -94 126 -9L46 18L58 9Q-7 59 -111 5Z",i%3?frost:hot,ink,7);
    shape("M-129 3Q-49 11 106 -6",null,dark,5);g.restore();
   }
   crest(tx,ty,z,bank,fade);
   if(t<2.95)glint(tx+half*z*.33,ty-314*z,120*pulse(1.8,2.18,2.54),hot);
  }
  function cat(t,pulse,fade){
   const rise=ease((t-.09)/.9),leap=clamp((t-1.05)/.82),land=ease((t-1.7)/.32);
   const bend=pulse(.58,1.01,1.27);
   const size=(.29+.66*rise+.38*leap)*Math.min(1,half/820);
   const y=311-275*rise+110*bend-197*4*leap*(1-leap)+75*land;
   const paw=side=>{
    const reach=clamp((t-1.08+(side===1?.04:-.1))/.83);
    const thrust=Math.sin(pi*reach),exit=ease((t-1.74+(side===1?.05:-.04))/.49);
    const x=side*(308+156*thrust+251*exit)*Math.min(1,half/975),dy=213-226*thrust+162*exit;
    g.save();g.translate(x,dy);g.scale(side,1);g.rotate(.22-.66*thrust);
    shape("M-82 -45Q-123 -126 -107 -215Q-9 -323 62 -192L118 -72L134 33H-72Z",dark,ink,20);
    shape("M-27 -221Q48 -197 83 -86L79 -151L116 -79L64 -199Z",hot);
    g.scale(1+.34*thrust,1+.31*thrust);
    oval(0,6,147,115,ink);oval(-4,-18,139,97,dark);
    for(let k=-1;k<=1;k++){
     g.save();g.translate(k*91,23-Math.abs(k)*22);g.rotate(-k*.23);
     const claw=70+130*thrust;
     shape("M-46 20Q-64 -52 -10 -61Q50 -66 52 -12L64 56Q3 96 -46 55Z",dark,ink,12);
     shape("M-48 9Q-39 -47 5 -38L33 -19Q-18 -33 -28 25Z",hot);
     g.save();g.translate(0,32);g.scale(1,claw/100);
     shape("M-27 -9Q18 -33 33 5Q31 74 -21 95Q5 49 -27 -9Z",cream,ink,9);
     shape("M-20 -3Q8 21 -8 69Q19 43 12 4Z","#87b2cf");g.restore();g.restore();
    }
    g.restore();
   };
   g.save();g.globalAlpha=fade*(1-ease((t-1.68)/.32));
   g.translate(0,y);g.scale(size,size);
   oval(0,77,340,208,ink);oval(0,-41,295,293,dark);
   for(const side of sides){
    g.save();g.scale(side,1);
    shape("M116 -221 Q287 -448 368 -368 Q402 -291 320 -139 L360 -32L296 -55L410 122L334 100L298 188L262 161L68 311L-4 323V-304Z",dark,ink,23);
    shape("M144 -243Q298 -406 354 -356Q381 -310 293 -160L317 -306Q262 -302 167 -201Z",hot);
    shape("M-6 -304L100 -315L216 -225L163 -215L279 -115L201 -127L287 -52L106 -104L42 -69L23 -150L99 -134L-6 -216Z",primary);
    shape("M44 -154L3 -256L106 -182L97 -219L227 -139L151 -154L118 -111Z M285 -64L365 -26L312 -23L392 74L278 28L316 21Z",ink);
    shape("M40 -247L103 -289L154 -252L120 -247L203 -177L136 -201L106 -175Z",hot);
    shape("M33 -22Q181 -142 287 -74L198 -19L241 -15L133 62L28 118Z",ink);
    shape("M32 -54Q204 -148 237 -102Q129 -108 61 -34Z",hot);
    shape("M82 48Q200 23 251 -53L208 39L248 34L181 80L100 73L125 68Z M274 88Q229 168 165 179Q227 182 246 158L215 212L283 179Z",ink);
    const blink=pulse(.45,.54,.65);
    g.save();g.translate(131,-24);g.scale(1,1-.94*blink);
    shape("M-81 20Q-12 -21 93 -24L46 17Q-24 68 -81 20Z",hot);
    const gx=side*41*Math.sin(t*6)*clamp(1-t);
    oval(gx,9,9,27,ink);oval(gx-11,-1,10,9,frost);g.restore();
    shape("M133 114L220 70L266 8L267 79L328 86L224 159L243 123L145 206Z",secondary);
    shape("M1 95L28 -14L61 37L54 75L168 145Q192 250 87 252L-5 220Z",cream);
    shape("M54 213L110 241L99 297Q58 259 54 213Z",frost,ink,8);
    for(let j=0;j<3;j++){
     g.save();g.translate(99,152+24*j);g.rotate(j*.17);
     shape("M0 0Q105 -37 262 -14Q93 -27 0 6Z",frost,ink,4);g.restore();
    }
    g.restore();
   }
   shape("M-88 93Q0 63 88 93L0 170Z",ink);
   shape("M-53 97L50 97L-6 113Z",hot);
   for(const side of sides)paw(side);
   g.restore();
   // Three staggered openings follow the swiping claws. A single clip
   // reveals the full-color emblem, with no resampling or splitting.
   const open=ease((t-1.79)/.59);
   if(t>1.37){
    g.save();const rip=new Path2D();
    for(let i=-1;i<=1;i++){
     const k=ease((t-1.37-.07*(i+1))/.57),rx=half*.32*i;
     const cut=new Path2D("M0 0Q-66 415 -551 1080Q-274 854 -154 648L-151 718Q61 355 0 0Z");
     if(k>0&&open<1){
      g.save();g.globalAlpha*=k*(1-open);
      g.translate(rx+half*.22,-547);g.scale(.5+span*.52,k);
      g.strokeStyle=ink;g.lineWidth=69;g.stroke(cut);
      g.strokeStyle=hot;g.lineWidth=36;g.stroke(cut);g.fillStyle=frost;g.fill(cut);g.restore();
     }
     const x=rx+half*.22,width=half*(.022+open),bottom=-554+1650*k;
     rip.moveTo(x-width,-820);rip.lineTo(x+width,-820);
     rip.lineTo(x+width-835*k,bottom);rip.lineTo(x-width-835*k,bottom);rip.closePath();
    }
    if(open<1)g.clip(rip);
    crest(0,0,.57+ease((t-1.55)/1.39)*.43,-.08*(1-open),fade);
    g.restore();
   }
   for(const side of sides)burst(t,1.81,side*280,126,hot,19);
  }
  function sea(t,layer){
   const base=layer?326:148;
   const a=t*(layer?4:2.8),freq=layer?.0075:.005;
   const wave=x=>base+(layer?67:36)*Math.sin(x*freq-a)+18*Math.cos(.013*x+a)+29*Math.sin(x*.002);
   g.save();
   g.beginPath();g.moveTo(-half,725);
   for(let x=-half;x<half+30;x+=27)g.lineTo(x,wave(x));
   g.lineTo(half+30,725);g.closePath();
   g.fillStyle=tint(0,base-78,0,700,[[0,layer?"#c4fff9":"#d9ffff"],[.12,layer?"#22bcb4":"#38b7ce"],[.55,layer?"#067699":dark],[1,ink]]);
   g.fill();g.clip();g.strokeStyle=frost;g.lineWidth=24;g.stroke();
   for(let i=0;i<67;i++){
    const x=((i*13%67)/33-1)*half+62*Math.sin(i-a),y=wave(x)+21+(i*17%281);
    oval(x,y,18+47*Math.sin(i+a)**2,3+(i%5),i%3?"#eaffff80":"#06245554");
   }
   g.restore();
  }
  function spray(t,delay,x,y,dir){
   const dt=t-delay;if(dt<0||dt>1.41)return;
   g.save();g.globalAlpha=1-ease((dt-.58)/.78);
   for(let i=0;i<51;i++){
    const f=(i*23%51)/51,vel=550+1150*(i*17%37)/37;
    const dx=(125+f*876)*dir*dt,dy=dt*(1420*dt-vel);
    g.save();g.translate(x+dx,y+dy);g.rotate(Math.atan2(dy-55,dx)-pi/2);
    const z=(.21+.64*f)*(1+Math.max(0,.26-dt)*4);
    g.scale(z,z);
    shape("M-12 4Q-17 -17 0 -64Q21 4 12 9Q-2 26 -12 4Z",i%3?frost:"#10d6d2","#1486ab",3);
    g.restore();
   }
   g.restore();
  }
  function breach(t){
   const v=clamp((t-.14)/1.82);
   if(v<=0||v>=1)return;
   const arc=4*v*(1-v);
   g.save();g.globalAlpha=ease(v*9)*(1-ease((v-.8)/.2));
   g.translate(half*(v-.5)*1.45,537-730*arc);g.rotate(Math.atan2(-1460+2920*v,half*.87));
   const z=span*(.36+.60*arc);
   g.scale(z,z);
   g.save();g.translate(-393,14);g.rotate(.26*Math.sin(11*t));
   shape("M8 -32C-197 -53 -180 -259 -376 -284Q-243 -102 -280 -8Q-308 87 -381 147Q-266 135 -197 81Q-122 33 29 57Z",dark,ink,15);
   shape("M-15 -15Q-238 -11 -309 -204Q-222 -65 -241 7L-150 2Z","#56b7ca");
   g.restore();
   shape("M-351 -37Q-99 -113 -179 -319Q50 -267 86 -83L202 -82L58 11Z",dark,ink,17);
   shape("M-403 -28Q-106 -121 217 -150Q508 -174 643 -37Q613 4 458 24L330 48L487 90Q142 250 -268 71L-427 57Z",
    tint(0,-146,0,171,[[0,"#79d8e3"],[.39,"#087ca5"],[.61,dark],[1,"#86adbf"]]),ink,17);
   shape("M-385 23Q124 156 340 -4Q478 -11 609 -27L480 11L299 51L465 94Q129 225 -271 67Z",frost);
   shape("M303 35L543 -5L503 73Q430 125 304 95Z",ink);
   shape("M322 56L480 26Q437 83 387 91Z","#fb6d71");
   for(let i=0;i<7;i++){
    g.save();g.translate(332+26*i,35-4*i);
    shape("M0 0L28 -5L15 23Z",frost);g.restore();
   }
   shape("M284 79Q431 119 552 32Q513 170 139 151Z",frost,ink,10);
   shape("M481 -118Q432 -75 332 -71Q418 -27 458 -87Z",ink);
   oval(417,-70,18,17,hot);oval(423,-71,9,10,ink);oval(430,-77,5,4,frost);
   for(let j=0;j<4;j++){
    g.save();g.translate(161+j*26,0);shape("M0 -68Q-23 -11 6 36Q-6 -7 0 -68Z",ink);g.restore();
   }
   g.save();g.translate(54,71);g.rotate(.33*Math.sin(6*t));
   shape("M-124 -43Q-146 149 -304 240Q-51 219 67 -12Z",dark,ink,15);
   shape("M-97 -11L-149 139L26 -1Z","#3ca0aa");g.restore();
   g.restore();
  }
  function surf(t,pulse,fade){
   const x=half*.38,p=ease((t-(shark?1.25:.34))/(shark?1.65:2.53));
   if(shark&&t<1.99)breach(t);
   if(fade>0)for(const side of sides){
    const k=ease((t-.21)/1.36)*(1-ease((t-1.82)/.93));
    g.save();g.globalAlpha=fade;g.translate(side*x*1.18,386);g.scale(side*span*k,k);
    shape("M-488 121C219 -1 -75 -543 -402 -219C-295 -592 137 -604 353 -242L541 163L292 216Z",
     tint(0,-521,0,171,[[0,"#effefa"],[.22,"#15e2d0"],[.6,"#116a9d"],[1,ink]]),dark,12);
    shape("M-488 124Q-81 33 -60 -201Q30 1 292 176Z",hot);
    shape("M-471 -216Q-403 -415 -293 -430Q-304 -531 -133 -509Q26 -586 127 -487Q219 -505 297 -359Q204 -417 135 -399L172 -350Q27 -444 -55 -376L-47 -315Q-174 -398 -271 -321L-256 -253Q-373 -279 -408 -142L-428 -236Z",frost);
    shape("M-19 -311Q96 -313 86 -161Q122 -210 102 -286Q239 -152 296 -74Q264 -152 228 -247Q357 -199 431 39Q284 -119 137 -56Q0 -89 -19 -311Z","#b3fbf4");
    g.restore();
   }
   if(p)crest((shark?x:0)*(1-p)*.54,490*(1-p)-342*Math.sin(pi*p),.24+.76*p,
    (shark?.34:-.27)*(1-p),fade);
   if(fade>0){
    g.save();g.globalAlpha=fade;g.translate(0,472*ease((t-1.62)/1.15));sea(t,1);g.restore();
    spray(t,.39,-x,243,-1);spray(t,1.37,x,305,1);spray(t,1.59,0,345,-1);
    glint(395,-345,98*pulse(2.1,2.45,2.71),frost);
    if(t<2.59){
     g.save();g.globalCompositeOperation="destination-in";g.scale(half,720);
     const mask=g.createRadialGradient(0,0,.75,0,0,1.01);
     mask.addColorStop(0,"#000");mask.addColorStop(1,"rgba(0,0,0,"+ease((t-2.34)/.25)+")");
     g.fillStyle=mask;g.fillRect(-1.01,-1.01,2.02,2.02);g.restore();
    }
   }
  }
  function wildlife(t,pulse){
   const fade=1-ease((t-2.28)/.84);
   backdrop(t,fade);
   if(flight)airborne(t,pulse,fade);
   else if(tide)surf(t,pulse,fade);
   else cat(t,pulse,fade);
  }
  return function draw(t){
   function pulse(a,b,c){return ease((t-a)/(b-a))*(1-ease((t-b)/(c-b)))}
   const canvas=g.canvas;
   g.setTransform(canvas.width/w*unit,0,0,canvas.height/h*unit,canvas.width/2,canvas.height/2);
   g.clearRect(-half-1,-721,2*half+2,1442);
   if(eagle)summit(t,pulse);else if(scene==="arena")gameDay(t,pulse);else wildlife(t,pulse);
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
 function studioArtwork(g,doc,img,box,w,h,primary,secondary){
  const unit=h/1024,half=w/(2*unit),pi=Math.PI,canvas=g.canvas;
  const cx=box.x/unit,cy=box.y/unit,iw=box.w/unit,ih=box.h/unit;
  const safe=Math.min(1,half/510),scale=Math.min(442/(iw+2*Math.abs(cx)),362/(ih+2*Math.abs(cy)));
  const dark=img.closest(".ps-logo")?.dataset.inkContrast==="light";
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
   const x=0;
   const y=lerp(-37+58*(1-smooth(t/.49))+31*impact,0,zoom);
   const z=lerp(safe*(.85+.15*smooth(t/.58)+.08*travel-.1*impact),1/scale,zoom);
   const roll=-.065*(1-smooth(t/.58));
   if(fade>0){
    g.save();g.globalAlpha*=fade;
    guides(t);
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
   g.save();g.translate(x,y);g.rotate(roll);g.scale(z,z);
   press(t);
   g.restore();
   if(t>3.22&&t<3.88){
    const a=(t-3.22)/.66,d=(2*a-1)*(half+286);
    g.save();g.globalCompositeOperation='source-atop';
    bar(-half,-512,half*2,1024,gradient(d-147,0,d+147,81,['#ffecb500','#fff7e47a','#fffedb21','#d8efffaa','#fff7e400']));
    g.restore();
   }
  };
 }

 var timers=new WeakMap();
 var durations={stadium:2550,championship:2350,velocity:1750,clean:650,arena:4000,studio:4000,flight:4000,pounce:4000,tide:4000,mark:3600};
 // A custom canvas has its own first frame, sometimes after the CSS entrance.
 function revealLogo(hero){
  if(hero&&hero.dataset.ssIntro==="pending"&&!hero.matches("[data-team-entry],[data-ss-gold]"))delete hero.dataset.ssIntro;
 }
 function replay(doc,animation,manual){
  var hero=doc.querySelector(".ps-v3"),state=doc.getElementById("ss-private-store-state");if(!hero||!state)return;
  if(!manual&&hero.dataset.ssIntro==="static")return;
  var launch=state.dataset.logoAnimation==="custom"&&animation==="custom" ? state.dataset.ssLaunchIntro :
   !manual&&state.dataset.logoAnimation==="off"&&state.dataset.ssLaunchIntro;
  if(launch&&!launchable(launch))return;
  var selected=launch||(ANIM.includes(animation)?animation:state.dataset.logoAnimation);
  if(selected==="custom")selected="off";
  var prior=timers.get(hero);if(prior&&prior.timer)clearTimeout(prior.timer);if(prior&&prior.stop)prior.stop();
  var run={timer:null};timers.set(hero,run);
  hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");hero.dataset.animation=selected||"off";
  // Dedicated artwork owns autoplay. Forward explicit replays from the appearance editor.
  if(selected==="clean"&&hero.classList.contains("ps-hckc")){
   var canoe=hero.querySelector("[data-hckc-emblem]");
   if(canoe){revealLogo(hero);if(manual)canoe.click();return}
  }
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
   if(launch&&(!logo||doc.hidden||state.dataset.ssLaunchIntro!==launch||hero.matches("[data-team-entry],[data-ss-gold]"))){revealLogo(hero);return}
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
  if(/^(?:Lifestyle mockup:)|\b(?:model|models|worn by)\b/i.test(alt))return null;
  // The all-over publisher describes views by garment instead of color.
  // These single-design items have no color swatches. Ignore detail shots.
  // Athletic shorts lead with the angled hero. The other angle is not a back.
  if(/^Athletic long shorts, left three-quarter view$/i.test(alt))return {side:'front',color:'aop:athletic-long-shorts'};
  if(/^Athletic long shorts, ghost back$/i.test(alt))return {side:'back',color:'aop:athletic-long-shorts'};
  var garment=alt.match(/^(?:all[- ]over(?: print)? )?(.+?), (front|back|rear) view$/i);
  if(garment)return {side:garment[2].toLowerCase()==='front'?'front':'back',color:'aop:'+colorKey(garment[1])};
  // New publishers persist explicit, readable side/color metadata. It takes
  // precedence over the filename (which Shopify may rename when attaching).
  var match=alt.match(/^(front|back)\s*(?:view|mockup)?\s*[:–-]\s*(.+)$/i);
  if(match)return {side:match[1].toLowerCase(),color:colorKey(match[2])};
  match=alt.match(/^Additional product view:\s*(.+?)\s+[—–-]\s+(?:blank\s+)?(front|back)$/i);
  if(match)return {side:match[2].toLowerCase(),color:colorKey(match[1])};
  // Current listings end in " – Color – side". The title can itself say Front & Back.
  match=alt.match(/^.+\s+[–—]\s+(.+?)\s+[–—]\s+(front|back)$/i);
  if(match)return {side:match[2].toLowerCase(),color:colorKey(match[1])};
  var name=imageKey(media.src,base).toLowerCase().replace(/\.[a-z0-9]+$/i,"").replace(/_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(?:_\d+)?$/i,"");
  // Older published products have only filenames. Never infer a side from
  // gallery order, a lifestyle shot, or an unnamed color.
  match=name.match(/^mockup_.+_[a-f0-9]{8,10}_(front|back)_(?:\d+_)?(.+)$/);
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
 // One controller for the live store and its no-script Appearance iframe.
 // One active category. A product can appear in multiple tabs.
 function catalogControls(doc) {
  const root=doc.querySelector('[data-ss-private-catalog]');
  if(!root || root.dataset.ssCategoryReady) return;
  const grid=root.querySelector('.product-grid');
  const controls=root.querySelector('[data-ss-catalog-controls]');
  const heading=root.querySelector('.ss-v3-catalog-heading');
  const empty=root.querySelector('.ss-filter-empty');
  const count=root.querySelector('[data-ss-count]');
  const sort=root.querySelector('[data-ss-sort]');
  if(!grid || !controls || !empty || !heading || !count || !sort) return;
  root.dataset.ssCategoryReady='1';
  const win=doc.defaultView || window;
  const buttons=Array.from(controls.querySelectorAll('[data-ss-category]'));
  let category='all';
  // Customer price sorting is valid only with every product on screen.
  // The demo can prepend temporary items, so read its actual inserted cards.
  const canSort=grid.dataset.lastPage==='1';
  const cards=()=>Array.from(grid.children).filter(card=>card.matches('.product-grid__item[data-product-id]'));
  let featured=cards();
  function arrange(){
   const direction=sort.value==='low'?1:sort.value==='high'?-1:0;
   const ordered=direction ? featured.slice().sort((a,b)=>direction*(Number(a.dataset.ssPrice)-Number(b.dataset.ssPrice))) : featured;
   grid.toggleAttribute('data-price-sort',!!direction);
   // Match keyboard order to visual order. No cloning of card listeners.
   ordered.forEach((el,i)=>{if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null)});
  }
  function apply(){
   const available=new Set(['all']);
   const panels=Array.from(root.querySelectorAll('[data-shared-gear]'));
   const shared=panels.find(panel=>panel.dataset.sharedGear===category);
   const showing=!!shared;
   panels.forEach(panel=>{
    available.add(panel.dataset.sharedGear);
    panel.hidden=panel!==shared;
   });
   grid.toggleAttribute('data-team-grid-hidden',showing);
   let total=0;
   featured.forEach(card=>{
    const cats=(card.dataset.ssCategories||'other').split(/\s+/);
    cats.forEach(c=>available.add(c));
    card.hidden=showing || category!=='all' && !cats.includes(category);
    if(!card.hidden)total++;
   });
   buttons.forEach(b=>{
    const key=b.dataset.ssCategory;
    const selected=key===category;
    b.hidden=!selected && !available.has(key);
    b.classList.toggle('active',selected);
    b.setAttribute('aria-pressed',String(selected));
   });
   controls.hidden=!featured.length && !panels.length;
   if(showing){
    const n=shared.querySelectorAll('a').length;
    count.textContent=n ? n+' '+(n===1?'item':'items') : 'Admin preview';
    sort.hidden=empty.hidden=true;
    return;
   }
   count.textContent=total+' '+(total===1?'item':'items');
   sort.hidden=!canSort||featured.length<2;
   empty.hidden=!featured.length||total>0;
  }
  function choose(key){
   category=key;
   const style=win.getComputedStyle(controls);
   const top=parseFloat(style.top)||0;
   const reveal=style.position==='sticky' && controls.getBoundingClientRect().top<=top+3 &&
     heading.getBoundingClientRect().bottom<top-20 && !doc.documentElement.classList.contains('ss-tour-active');
   const destination=win.scrollY+heading.getBoundingClientRect().bottom-top;
   apply();
   if(reveal)win.requestAnimationFrame(()=>win.scrollTo({top:Math.max(0,destination),behavior:win.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  }
  buttons.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.ssCategory)));
  empty.querySelector('[data-ss-reset]').addEventListener('click',()=>{
   choose('all');buttons[0].focus({preventScroll:true});controls.scrollLeft=0;
  });
  sort.addEventListener('change',()=>{if(canSort)arrange()});
  sort.value='featured';
  apply();
  // Observe list membership only. Image swaps, filter counts and sort moves
  // must not reset user choices or trigger another layout.
  new MutationObserver(()=>{
   const next=cards();
   const old=new Set(featured);
   if(next.length===featured.length && next.every(el=>old.has(el)))return;
   if(sort.value==='featured')featured=next;
   else {
    const present=new Set(next);
    featured=next.filter(el=>!old.has(el)).concat(featured.filter(el=>present.has(el)));
    arrange();
   }
   apply();
  }).observe(grid,{childList:true});
 }
 var initializedCards=new WeakSet();
 function swatches(doc){
  doc.querySelectorAll(".ss-private-catalog .ss-card-shell").forEach(function(card){
   if(initializedCards.has(card)||card.closest("[data-outreach-card]"))return;
   var row=card.querySelector(".ss-swatch-row"),link=card.querySelector("a.ss-link-wrapper"),photo=card.querySelector(".ss-img-primary"),stage=card.querySelector(".ss-image-stage");
   if(!link||!photo||!stage)return;
   initializedCards.add(card);
   var media=Array.from(card.querySelectorAll("[data-ss-card-media] [data-ss-media-src]")).map(function(n){return{src:n.dataset.ssMediaSrc,alt:n.dataset.ssMediaAlt||""}});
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
    toggle.textContent=shown?(alternate&&alternate.side==="back"?"Front ↻":"Back ↻"):(alternate&&alternate.side==="front"?"Front ↻":"Back ↻");toggle.setAttribute("aria-label",shown?"Return to original product view":"View "+(alternate?alternate.side:"other side")+" of selected color");toggle.setAttribute("aria-pressed",String(shown))}
   function show(value){
    shown=!!(value&&alternate&&loaded);card.classList.toggle("ss-show-other-side",shown);label();
   }
   function cancelHold(){if(holdTimer!==null){win.clearTimeout(holdTimer);holdTimer=null}}
   function warmAlternate(proof=true){
    if(!secondary||!alternate)return;
    if(!loaded)secondary.loading="eager";
    if(proof&&alternate.side==="back"&&card.querySelector("template[data-ss-back]")){
     var info=pairs.byImage.get(imageKey(alternate.src,doc.baseURI));
     card.dispatchEvent(new CustomEvent("ss:back-intent",{bubbles:true,detail:{color:info.color,img:secondary}}));
    }
   }
   function setPair(color,src){
    if(card.querySelector("template[data-ss-back]"))card.dispatchEvent(new CustomEvent("ss:back-reset",{bubbles:true}));
    revision++;var version=revision;cancelHold();gesture=null;wantsView=false;show(false);loaded=false;alternate=oppositeSide(pairs,src,color,doc.baseURI);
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
    // Keep the buyer's color on the PDP without replacing the shop,
    // preview or walkthrough parameters which own access and routing.
    const hrefKey=link.dataset.a3Href?"a3Href":null;
    try{
     const url=new URL(hrefKey?link.dataset.a3Href:link.href,doc.baseURI);
     if(url.pathname.startsWith("/products/")){
      if(/^\d+$/.test(dot.dataset.ssColorVariant||""))url.searchParams.set("variant",dot.dataset.ssColorVariant);
      else url.searchParams.delete("variant");
      if(hrefKey)link.dataset.a3Href=url.href;
      else link.href=url.href;
     }
    }catch{}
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
   if(!hasPairs)return;
   if(!row){row=doc.createElement("div");row.className="ss-swatch-row";row.dataset.ssInteractiveSwatches="true";link.after(row)}
   row.appendChild(toggle);
   toggle.addEventListener("click",function(e){e.stopPropagation();if(!alternate)return;wantsView=loaded?!shown:!wantsView;if(wantsView)warmAlternate();if(loaded)show(wantsView)});
   hit.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse"){hovered=true;warmAlternate();if(alternate&&loaded)show(true)}});
   hit.addEventListener("pointerleave",function(e){if(e.pointerType==="mouse"){hovered=false;if(!wantsView)show(false)}});
   hit.addEventListener("pointerdown",function(e){
    if((e.pointerType!=="touch"&&e.pointerType!=="pen")||!alternate||e.isPrimary===false)return;
    cancelHold();wantsView=false;show(false);warmAlternate(false);gesture={id:e.pointerId,x:e.clientX,y:e.clientY,held:false};
    holdTimer=win.setTimeout(function(){holdTimer=null;if(!gesture)return;gesture.held=true;warmAlternate();if(loaded)show(true)},180);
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
    // The responsive image is already decoded on most shop pages. Keep
    // the smaller CORS probe for CDN images or a canvas that cannot be read.
    var local=u.origin===doc.location.origin&&logo.complete&&logo.naturalWidth>0;
    var probe;
    function requestSample(){
     local=false;
     probe=new Image();probe.crossOrigin="anonymous";
     probe.onload=measure;probe.onerror=finish;probe.src=u.href;
    }
    function measure(){
     // A failed, superseded or very slow sample must not resize artwork
     // halfway through an entrance or while someone is already shopping.
     if(finished||inkRequests.get(stage)!==run||!stage.isConnected){finish();return}
     try{
      var ratio=Math.min(1,192/Math.max(probe.naturalWidth,probe.naturalHeight));
      var canvas=doc.createElement("canvas");canvas.width=Math.max(1,Math.round(probe.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(probe.naturalHeight*ratio));
      var ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx){finish();return}
      ctx.drawImage(probe,0,0,canvas.width,canvas.height);
      var pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
      var ink=measureLogoInk(pixels,canvas.width,canvas.height);
      if(!ink){finish();return}
      if(doc.getElementById("ss-private-store-state")?.dataset.ssLaunchIntro==="mark"){
       run.ink={...ink,data:pixels,w:canvas.width,h:canvas.height};
      }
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
      if(win.ResizeObserver){run.observer=new win.ResizeObserver(function(){win.requestAnimationFrame(fit)});run.observer.observe(art)}
     }catch(e){if(local){requestSample();return}}
     finish();
    }
    if(local){probe=logo;measure()}else requestSample();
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
  if(launchable(state.dataset.ssLaunchIntro)){
   key+=":"+state.dataset.ssLaunchIntro+(handle?.dataset.ssStoreHandle==="bone-frog-test-3978"?"3":"2");
  }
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
  decorate(document,state);
  var launch=state.dataset.ssLaunchIntro;
  if(launchable(launch)&&img&&["off","custom"].includes(state.dataset.logoAnimation)&&!hero.matches("[data-team-entry],[data-ss-gold]")){
   hero.dataset.animation=launch;
   arenaButton(document,hero,img,state);
  }
  var auto=(!launch||(img&&launchable(launch)))&&shouldAutoPlay(document,state);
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
  catalogControls(document);swatches(document);var catalog=document.querySelector(".ss-private-catalog");if(catalog)new MutationObserver(function(){swatches(document)}).observe(catalog,{childList:true,subtree:true});
 }
 window.SSStorefrontV3={catalogControls:catalogControls,normalize:normalize,apply:apply,replay:replay,swatches:swatches,demoKey:demoKey,contrast:contrast,logoContrast:logoContrast};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
