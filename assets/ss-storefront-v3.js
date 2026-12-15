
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
  var prior=timers.get(hero);if(prior&&prior.timer)clearTimeout(prior.timer);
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
   run.timer=setTimeout(function(){
     if(timers.get(hero)!==run)return;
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
   timers.delete(hero);hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");
   revealLogo(hero);
  });
  swatches(document);var catalog=document.querySelector(".ss-private-catalog");if(catalog)new MutationObserver(function(){swatches(document)}).observe(catalog,{childList:true,subtree:true});
 }
 window.SSStorefrontV3={normalize:normalize,apply:apply,replay:replay,swatches:swatches,demoKey:demoKey,contrast:contrast,logoContrast:logoContrast};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
