
/* Shared storefront presentation helpers. No product or checkout writes. */
(function(){
 "use strict";
 var THEME=["stadium","minimal","heritage","night","coastal"], ANIM=["stadium","championship","velocity","clean","off"], HEAD=["theme","athletic","modern","varsity"];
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
  var s=normalize(input);state.dataset.themeV3=s.theme_v3;state.dataset.logoAnimation=s.logo_animation;state.dataset.headingStyle=s.heading_style;state.dataset.gridColumns=String(s.grid_columns);
  main.style.setProperty("--ss-team-primary",s.primary_color);main.style.setProperty("--ss-team-secondary",s.secondary_color);main.style.setProperty("--ss-team-primary-text",contrast(s.primary_color));main.style.setProperty("--ss-team-secondary-text",contrast(s.secondary_color));main.style.setProperty("--ss-v3-columns",String(s.grid_columns));
  var welcome=doc.querySelector(".ps-v3 .ps-sub"),benefits=doc.querySelector(".ps-v3-benefits"),announcement=doc.querySelector("[data-ss-v3-announcement]");
  if(welcome){welcome.textContent=s.welcome_message||"Your group’s custom gear, made to order.";welcome.hidden=!s.show_welcome}
  if(benefits)benefits.hidden=!s.show_benefits;
  if(announcement){announcement.textContent=s.announcement;announcement.hidden=!(s.show_announcement&&s.announcement)}
  var hero=doc.querySelector(".ps-v3");if(hero)hero.dataset.animation=s.logo_animation;
  return s;
 }
 var timers=new WeakMap();
 var durations={stadium:1950,championship:1800,velocity:1800,clean:550};
 function replay(doc,animation,manual){
  var hero=doc.querySelector(".ps-v3"),state=doc.getElementById("ss-private-store-state");if(!hero||!state)return;
  var selected=ANIM.includes(animation)?animation:state.dataset.logoAnimation;
  var prior=timers.get(hero);if(prior&&prior.timer)clearTimeout(prior.timer);
  var run={timer:null};timers.set(hero,run);
  hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");hero.dataset.animation=selected||"off";
  if(!selected||selected==="off"||(!manual&&window.matchMedia("(prefers-reduced-motion: reduce)").matches))return;
  var logo=hero.querySelector(".ps-logo-img");
  function start(){
   if(timers.get(hero)!==run||!hero.isConnected)return;
   if(logo&&!logo.naturalWidth)return;
   if(manual)hero.classList.add("ss-v3-manual-motion");
   void hero.offsetWidth;
   hero.classList.add("ss-v3-playing");run.timer=setTimeout(function(){
     if(timers.get(hero)!==run)return;
     hero.classList.remove("ss-v3-playing","ss-v3-manual-motion");
   },(durations[selected]||1950)+80);
  }
  // Decode the real image before animating it, including in a freshly loaded
  // appearance iframe. Superseded decode promises cannot restart an old effect.
  if(logo&&typeof logo.decode==="function")logo.decode().then(start,function(){if(logo.complete&&logo.naturalWidth)start()});
  else if(logo&&!logo.complete)logo.addEventListener("load",start,{once:true});
  else start();
 }
 function swatches(doc){
  doc.querySelectorAll(".ss-private-catalog .ss-card-shell").forEach(function(card){
   if(card.closest("[data-outreach-card]"))return;
   var row=card.querySelector(".ss-swatch-row"),link=card.querySelector("a.ss-link-wrapper"),photo=card.querySelector(".ss-img-primary");if(!row||!link||!photo||row.dataset.ssInteractiveSwatches)return;
   var dots=Array.from(row.querySelectorAll("[data-ss-swatch-image]"));if(!dots.length)return;
   row.dataset.ssInteractiveSwatches="true";
   dots.forEach(function(dot){
    var src=dot.dataset.ssSwatchImage;if(!src)return;
    var button=doc.createElement("button");button.type="button";button.className="ss-swatch-select";button.setAttribute("aria-label",dot.getAttribute("aria-label")||dot.title||"Color");button.title=dot.title;button.setAttribute("aria-pressed",String(new URL(src,doc.baseURI).href.split("?")[0]===new URL(photo.src,doc.baseURI).href.split("?")[0]));dot.removeAttribute("role");dot.removeAttribute("aria-label");dot.removeAttribute("data-ss-swatch-image");dot.replaceWith(button);button.appendChild(dot);
    button.addEventListener("click",function(e){e.stopPropagation();photo.removeAttribute("srcset");photo.removeAttribute("sizes");photo.src=src;card.classList.add("ss-swatch-selected");row.querySelectorAll(".ss-swatch-select").forEach(function(b){b.setAttribute("aria-pressed",String(b===button))})});
   });
   // Separate the interactive color buttons from the existing product link.
   link.after(row);
  });
 }
 function demoKey(){return "ss-outreach-appearance-v3-clearwater-sharks-3978"}
 function boot(){
  var state=document.getElementById("ss-private-store-state");if(!state||state.dataset.v3!=="true")return;
  if(state.dataset.templateSuffix==="outreach"&&location.pathname==="/collections/clearwater-sharks-3978"){
   try{var s=JSON.parse(sessionStorage.getItem(demoKey())||"null");if(s)apply(document,s)}catch(e){}
  }
  var hero=document.querySelector(".ps-v3"),img=hero&&hero.querySelector(".ps-logo-img");
  var first=function(){replay(document,state.dataset.logoAnimation,false)};
  if(img&&!img.complete)img.addEventListener("load",first,{once:true});else first();
  swatches(document);var catalog=document.querySelector(".ss-private-catalog");if(catalog)new MutationObserver(function(){swatches(document)}).observe(catalog,{childList:true,subtree:true});
 }
 window.SSStorefrontV3={normalize:normalize,apply:apply,replay:replay,swatches:swatches,demoKey:demoKey,contrast:contrast};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
