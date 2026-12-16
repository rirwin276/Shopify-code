
(function(){
 "use strict";
 var UI=window.SSStorefrontV3;if(!UI)return;
 function readJSON(s){try{return JSON.parse(s||"null")||{}}catch(e){return {}}}
 function init(root){
  if(root.dataset.ready==="true")return;root.dataset.ready="true";
  var $=function(q){return root.querySelector(q)},$$=function(q){return Array.from(root.querySelectorAll(q))};
  var frame=$("[data-a3-frame]"),panel=root.closest(".ap-main-panel"),outreach=root.dataset.outreach==="true",prospect=root.dataset.prospect==="true",savedRaw=readJSON(root.dataset.settings),saved,draft,dirty=false,busy=false,loaded=false,loading=false,frameReady=false,requestNo=0;
  if(!savedRaw.layout&&root.dataset.legacyLayout&&root.dataset.legacyLayout!=="private-store")savedRaw.layout=root.dataset.legacyLayout;
  if(outreach){if(!savedRaw.logo_animation)savedRaw.logo_animation="stadium";try{var temp=JSON.parse(sessionStorage.getItem(UI.demoKey())||"null");if(temp)savedRaw=temp}catch(e){}}
  var hasGeneratedEntrance=!!$('select[data-a3-field="logo_animation"] option[value="custom"]');
  if(hasGeneratedEntrance&&(!savedRaw.logo_animation||savedRaw.initial_look_v1===true&&savedRaw.logo_animation==="stadium"))savedRaw.logo_animation="custom";
  if(!hasGeneratedEntrance&&savedRaw.logo_animation==="custom")savedRaw.logo_animation="off";
  saved=UI.normalize(savedRaw);draft=Object.assign({},saved);
  var palette=savedRaw.logo_primary_color&&savedRaw.logo_secondary_color?{primary:saved.logo_primary_color,secondary:saved.logo_secondary_color}:null;
  var stateFields=["theme_v3","primary_color","secondary_color","logo_primary_color","logo_secondary_color","logo_animation","heading_style","grid_columns","welcome_message","show_welcome","announcement","show_announcement","show_benefits","catalog_enabled","featured_enabled"];
  function status(msg,error){var e=$("[data-a3-status]");e.textContent=msg;e.dataset.error=String(!!error)}
  function render(replay){
   $$("[data-a3-field]").forEach(function(el){var k=el.dataset.a3Field;if(el.type==="checkbox")el.checked=!!draft[k];else el.value=String(draft[k])});
   $$("[data-a3-theme]").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.a3Theme===draft.theme_v3))});
   $$("[data-a3-hex]").forEach(function(o){o.textContent=draft[o.dataset.a3Hex].toUpperCase()});
   if(frameReady){try{var doc=frame.contentDocument;if(doc&&doc.getElementById("ss-private-store-state")){UI.apply(doc,draft);if(replay)UI.replay(doc,draft.logo_animation,true)}}catch(e){}}
  }
  function changed(replay){dirty=true;render(replay);status("Unsaved appearance changes")}
  function loadError(message){loaded=false;loading=false;status(message,true);$("[data-a3-refresh]").disabled=false;frame.setAttribute("aria-label",message)}
  function storeURL(){
   var u=new URL(root.dataset.storeUrl,location.origin);
   if(u.origin!==location.origin||!u.pathname.startsWith("/collections/"))throw Error("Invalid preview route");
   if(outreach)u.searchParams.set("view","outreach");
   else {u.searchParams.set("view","private-store")}
   var current=new URL(location.href);["preview_theme_id","pb","_fd"].forEach(function(k){if(current.searchParams.has(k))u.searchParams.set(k,current.searchParams.get(k))});
   if(!u.searchParams.has("preview_theme_id")&&window.Shopify&&window.Shopify.theme&&window.Shopify.theme.role!=="main"&&window.Shopify.theme.id)u.searchParams.set("preview_theme_id",String(window.Shopify.theme.id));
   u.searchParams.set("ss_builder_snapshot","1");return u;
  }
  function snapshot(html){
   var parsed=new DOMParser().parseFromString(html,"text/html"),main=parsed.getElementById("MainContent"),state=parsed.getElementById("ss-private-store-state"),access=parsed.querySelector("[data-ss-store-access]");
   if(!main||!state||state.dataset.v3!=="true"||!access||!["admin","member","preview","outreach"].includes(access.dataset.ssStoreAccess)||!main.querySelector(".ps-v3"))throw Error("Storefront preview access or template unavailable");
   // A sandbox with no script or form execution. Only visual collection markup
   // and trusted same-origin theme styles are copied; clicks are bound below.
   parsed.querySelectorAll("script,noscript,iframe,object,embed,form,meta[http-equiv],base").forEach(function(n){n.remove()});
   main.querySelectorAll("#psShareOverlay,.ps-preview-banner,[data-private-store-preview-links]").forEach(function(n){n.remove()});
   parsed.querySelectorAll("*").forEach(function(n){Array.from(n.attributes||[]).forEach(function(a){if(/^on/i.test(a.name)||a.name==="srcdoc"||a.name==="autofocus")n.removeAttribute(a.name)})});
   main.querySelectorAll("a").forEach(function(a){a.dataset.a3Href=a.getAttribute("href")||"";a.setAttribute("href","#");a.removeAttribute("target");a.removeAttribute("download")});
   var out=document.implementation.createHTMLDocument("Storefront appearance preview"),base=out.createElement("base");base.href=location.origin+"/";out.head.appendChild(base);
   var meta=out.createElement("meta");meta.name="viewport";meta.content="width=device-width,initial-scale=1";out.head.appendChild(meta);
   parsed.head.querySelectorAll('style,link[rel="stylesheet"]').forEach(function(n){out.head.appendChild(out.importNode(n,true))});
   var style=out.createElement("style");style.textContent="html,body{margin:0!important;overflow:auto!important;scrollbar-width:thin}#MainContent{padding:0!important;margin:0!important;min-height:100vh!important} [hidden]{display:none!important} .ps-hero{scroll-margin-top:0}";out.head.appendChild(style);
   // The theme defines its responsive grid widths on the storefront body classes.
   out.body.className=parsed.body.className;
   // The sandbox strips the live page bootstrap. Reserve the same stage
   // in the snapshot before the iframe can paint a cached logo.
   var hero=main.querySelector(".ps-v3.ps-v3-has-logo");
   if(hero&&draft.logo_animation!=="off")hero.dataset.ssIntro="pending";
   out.body.appendChild(out.importNode(main,true));
   return "<!doctype html>"+out.documentElement.outerHTML;
  }
  function bindFrame(){
   var doc;try{doc=frame.contentDocument}catch(e){return}
   if(!doc||!doc.getElementById("ss-private-store-state")||doc.body.dataset.a3Ready)return;
   doc.body.dataset.a3Ready="true";frameReady=true;loaded=true;loading=false;$("[data-a3-refresh]").disabled=false;
   UI.apply(doc,draft);UI.swatches(doc);if(UI.logoContrast)UI.logoContrast(doc);UI.replay(doc,draft.logo_animation,false);
   var catalog=doc.querySelector("[data-ss-private-catalog]");
   if(catalog){
    var items=Array.from(catalog.querySelectorAll(".product-grid__item[data-product-id]")),tabs=Array.from(catalog.querySelectorAll("[data-ss-category]")),available=new Set();
    items.forEach(function(i){String(i.dataset.ssCategories||"other").split(/\s+/).forEach(function(c){if(c)available.add(c)})});
    tabs.forEach(function(b){var c=b.dataset.ssCategory;b.hidden=c!=="all"&&!available.has(c);b.addEventListener("click",function(){tabs.forEach(function(x){x.classList.toggle("active",x===b);x.setAttribute("aria-selected",String(x===b))});items.forEach(function(x){x.hidden=c!=="all"&&!String(x.dataset.ssCategories||"other").split(/\s+/).includes(c)})})});
   }
   doc.addEventListener("click",function(e){
    var b=e.target.closest("a,button");if(!b)return;
    if(b.matches("#psShareStoreBtn,#psShareStoreBtnMobile")){e.preventDefault();var share=document.getElementById("apBtnShareStore");if(share)share.click();return}
    if(b.tagName!=="A")return;
    e.preventDefault();var href=b.dataset.a3Href||"";
    if(href.startsWith("#")){var target=doc.getElementById(href.slice(1));if(target)target.scrollIntoView({block:"start",behavior:"smooth"});return}
    var u;try{u=new URL(href,location.origin)}catch(_){return}
    if(u.origin!==location.origin||!["/pages/portal","/pages/admin-powers","/pages/join-store"].includes(u.pathname)&&!u.pathname.startsWith("/products/")&&!u.pathname.startsWith("/collections/"))return;
    if(u.pathname==="/pages/admin-powers"){var tab=document.getElementById("apTabBtnProducts");if(tab)tab.click();return}
    if(outreach){if(u.pathname==="/pages/join-store")return;u.searchParams.set("view","outreach");if(u.pathname.startsWith("/products/"))u.searchParams.set("sh",root.dataset.handle)}
    if(prospect&&!outreach&&u.pathname.startsWith("/products/")){var p=new URL(root.dataset.storeUrl,location.origin).searchParams.get("preview");if(p)u.searchParams.set("preview",p);u.searchParams.set("sh",root.dataset.handle)}
    window.open(u.href,"_blank","noopener");
   },true);
   status(dirty?"Unsaved appearance changes":outreach?"Demo only · changes stay in this browser":"Current appearance");
  }
  async function loadPreview(force){
   if(loading||loaded&&!force)return;loading=true;frameReady=false;var n=++requestNo;$("[data-a3-refresh]").disabled=true;
   status("Loading actual storefront preview…");
   try{var res=await fetch(storeURL(),{credentials:"same-origin",cache:"no-store",headers:{Accept:"text/html"}});if(!res.ok)throw Error("HTTP "+res.status);var html=await res.text();if(n!==requestNo)return;frame.srcdoc=snapshot(html)}
   catch(e){if(n===requestNo)loadError("Preview could not load. "+(e.message||"Try Refresh preview."))}
  }
  frame.addEventListener("load",bindFrame);
  if(panel){new MutationObserver(function(){if(panel.classList.contains("active"))loadPreview(false)}).observe(panel,{attributes:true,attributeFilter:["class"]})}
  function replay(){if(!frameReady)return;try{var d=frame.contentDocument;d.documentElement.scrollTop=0;d.body.scrollTop=0;var nav=document.querySelector(".ap-workspace-v3 .ap-main-tabs-wrap"),top=nav&&window.matchMedia("(max-width:850px)").matches?Math.max(0,parseFloat(getComputedStyle(nav).top)||0)+nav.getBoundingClientRect().height+10:12;var box=frame.getBoundingClientRect();if(box.top<top||box.top>innerHeight*.52)window.scrollTo({top:Math.max(0,scrollY+box.top-top),behavior:"instant"});UI.replay(d,draft.logo_animation,true)}catch(e){}}
  $$("[data-a3-replay]").forEach(function(b){b.addEventListener("click",replay)});
  $$("[data-a3-field]").forEach(function(el){var k=el.dataset.a3Field;el.addEventListener(el.type==="checkbox"||el.tagName==="SELECT"?"change":"input",function(){draft[k]=el.type==="checkbox"?el.checked:k==="grid_columns"?Number(el.value):el.value;changed(k==="logo_animation"||k==="theme_v3")})});
  $$("[data-a3-theme]").forEach(function(b){b.addEventListener("click",function(){draft.theme_v3=b.dataset.a3Theme;changed(true)})});
  $$("[data-a3-device]").forEach(function(b){b.addEventListener("click",function(){var mobile=b.dataset.a3Device==="mobile";frame.parentElement.classList.toggle("mobile",mobile);$$("[data-a3-device]").forEach(function(x){x.setAttribute("aria-pressed",String(x===b))})})});
  $("[data-a3-edit]").addEventListener("click",function(){$("[data-a3-controls]").scrollIntoView({block:"start",behavior:"smooth"})});
  $("[data-a3-refresh]").addEventListener("click",function(){loadPreview(true)});
  function hex(a){return "#"+a.map(function(n){return Math.round(n).toString(16).padStart(2,"0")}).join("")}
  function palettePixels(data){
   var bins=new Map(),opaque=0;
   for(var i=0;i<data.length;i+=4){var a=data[i+3];if(a<190)continue;opaque++;var r=data[i],g=data[i+1],b=data[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min,key=[r>>5,g>>5,b>>5].join(","),weight=delta>=29&&delta/Math.max(1,max)>.22&&max>48?2.4:1,v=bins.get(key)||{n:0,w:0,r:0,g:0,b:0};v.n++;v.w+=weight;v.r+=r;v.g+=g;v.b+=b;bins.set(key,v)}
   var ranked=Array.from(bins.values()).filter(function(v){return v.n>=Math.max(2,opaque*.006)}).sort(function(a,b){return b.w-a.w}).map(function(v){return [v.r/v.n,v.g/v.n,v.b/v.n]});
   if(!ranked.length)throw Error("No visible logo colors");
   var p=ranked[0],q=ranked.find(function(v){return Math.hypot(v[0]-p[0],v[1]-p[1],v[2]-p[2])>90});
   if(!q)q=UI.contrast(hex(p))==="#ffffff"?[245,245,245]:[17,17,17];
   return {primary:hex(p),secondary:hex(q)};
  }
  async function readPalette(force){
   if(palette&&!force)return palette;
   var u=new URL(root.dataset.logo,location.origin);if(u.protocol!=="https:"&&u.origin!==location.origin)throw Error("Invalid image");
   var img=await new Promise(function(resolve,reject){var image=new Image(),timer=setTimeout(function(){reject(Error("Logo read timed out"))},8000);image.crossOrigin="anonymous";image.onload=function(){clearTimeout(timer);resolve(image)};image.onerror=function(){clearTimeout(timer);reject(Error("Logo could not be read"))};image.src=u.href});
   var c=document.createElement("canvas"),r=Math.min(1,160/Math.max(img.naturalWidth,img.naturalHeight));c.width=Math.max(1,Math.round(img.naturalWidth*r));c.height=Math.max(1,Math.round(img.naturalHeight*r));var ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,c.width,c.height);palette=palettePixels(ctx.getImageData(0,0,c.width,c.height).data);return palette;
  }
  async function logoColors(reset){
   var button=$("[data-a3-logo-colors]");button.disabled=true;
   try{var p;try{p=await readPalette(true)}catch(error){if(!palette)throw error;p=palette}if(reset)draft=UI.normalize({theme_v3:"stadium",logo_animation:pilot?draft.logo_animation:hasGeneratedEntrance?"custom":"stadium",primary_color:p.primary,secondary_color:p.secondary,logo_primary_color:p.primary,logo_secondary_color:p.secondary,catalog_enabled:draft.catalog_enabled,featured_enabled:draft.featured_enabled});else Object.assign(draft,{primary_color:p.primary,secondary_color:p.secondary,logo_primary_color:p.primary,logo_secondary_color:p.secondary});$("[data-a3-palette]").textContent="Logo palette applied. Either color can be overridden.";changed(false)}
   catch(e){status("Could not read the logo colors. Your chosen colors are unchanged.",true)}
   finally{button.disabled=false}
  }
  $("[data-a3-logo-colors]").addEventListener("click",function(){logoColors(false)});
  $("[data-a3-reset]").addEventListener("click",function(){if(window.confirm("Restore the default appearance with your logo colors? Save to apply it."))logoColors(true)});
  function endpoint(){return "/apps/ss/relay/store/"+encodeURIComponent(root.dataset.handle)+"/appearance"}
  function equal(a,b){return stateFields.every(function(k){return a[k]===b[k]})}
  async function save(){
   if(busy)return;busy=true;var button=$("[data-a3-save]");button.disabled=true;button.textContent="Saving…";status("Saving appearance…");
   var pending=UI.normalize(draft);pending.welcome_message=pending.welcome_message.trim();pending.announcement=pending.announcement.trim();if(!pending.announcement)pending.show_announcement=false;
   try{
    if(outreach){if(!window.SSOutreach)throw Error("Demo session unavailable");await window.SSOutreach.ready;sessionStorage.setItem(UI.demoKey(),JSON.stringify(pending));var verify=UI.normalize(JSON.parse(sessionStorage.getItem(UI.demoKey())));if(!equal(verify,pending))throw Error("Demo save could not be verified");saved=verify;}
    else{
     var payload=Object.assign({},pending);if(prospect){var demo=window.SSProspectDemo;if(!demo||!demo.token)throw Error("Your secure preview session is still loading");payload._prospect_demo_token=demo.token}
     var res=await fetch(endpoint(),{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}),data=await res.json().catch(function(){return {}});
     if(!res.ok||data.ok!==true||!data.settings||data.settings.version!==3)throw Error(data.error||"The server did not confirm the new appearance");
     if(!equal(UI.normalize(data.settings),pending))throw Error("Some settings were not saved. Please retry.");
     if(!prospect){var read=await fetch(endpoint(),{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"}}),stored=await read.json().catch(function(){return {}});if(!read.ok||stored.ok!==true||!stored.settings||stored.settings.version!==3||!equal(UI.normalize(stored.settings),pending))throw Error("Saved appearance could not be verified. Refresh to confirm before retrying.");saved=UI.normalize(stored.settings)}else saved=UI.normalize(data.settings);
    }
    draft=Object.assign({},saved);dirty=false;render(false);status(outreach?"Saved for this demo only":"Appearance saved and verified.");
   }catch(e){dirty=true;status("Could not confirm save: "+e.message,true)}
   finally{busy=false;button.disabled=false;button.textContent="Save appearance"}
  }
  // The private pilot updates only motion, preserving unsaved palette and layout edits.
  var pilot=root.dataset.handle==="stella-sage-3978"&&!outreach&&!prospect&&window.SSDesignHelp;
  if(pilot)pilot(root,async function setMotion(value){
   if(busy)throw Error("Please wait for the appearance save to finish.");
   busy=true;var saveBtn=$("[data-a3-save]");saveBtn.disabled=true;
   async function readCurrent(){
    var r=await fetch(endpoint(),{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json"},signal:AbortSignal.timeout(25000)});
    var data=await r.json();if(!r.ok||!data.ok||data.settings?.version!==3)throw Error("Could not verify your current appearance. Refresh and try again.");
    return data.settings;
   }
   try{
    var current=await readCurrent();
    if(current.logo_animation!==value){
     var r=await fetch(endpoint(),{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({},current,{logo_animation:value})),signal:AbortSignal.timeout(30000)});
     if(!r.ok||!(await r.json()).ok)throw Error("Could not save your animation choice. Refresh and try again.");
     current=await readCurrent();
    }
    if(current.logo_animation!==value)throw Error("Animation change not confirmed. Refresh to check.");
    saved=UI.normalize(current);if(!dirty)draft=Object.assign({},saved);draft.logo_animation=value;
    render(value!=="off");status(dirty?"Animation saved. Other appearance changes are unsaved.":"Animation saved and verified.");
   }finally{busy=false;saveBtn.disabled=false}
  });
  $("[data-a3-save]").addEventListener("click",save);
  window.addEventListener("beforeunload",function(e){if(dirty&&!outreach){e.preventDefault();e.returnValue=""}});
  render(false);if(panel&&panel.classList.contains("active"))loadPreview(false);
 }
 document.querySelectorAll("[data-ss-a3]").forEach(init);
})();
