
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
  const defaultSport=root.dataset.clubPreview||'none';
  const choices=$('[data-a3-field="sport_theme"]');
  const activeTheme=s=>s.sport_theme!=='none';
  const activeScene=s=>s.sport_intro!=='none';
  const legacyPilot=['clearwater-sharks-3978','sapphire-shooters-3978'].includes(root.dataset.handle);
  const autoSport=!savedRaw.sport_theme;
  let followTheme=!savedRaw.sport_intro&&savedRaw.logo_animation!=='off';
  if(!savedRaw.sport_theme)savedRaw.sport_theme=(!savedRaw.theme_v3||savedRaw.theme_v3==='stadium'||legacyPilot)?defaultSport:'none';
  if(!savedRaw.sport_intro)savedRaw.sport_intro=savedRaw.logo_animation==='off'?'none':savedRaw.sport_theme;
  const art=v=>Array.from(choices.options).find(o=>o.value===v)?.dataset.art||'';
  function sportsPreview(doc){
    const hero=doc.querySelector('.ps-v3'),main=doc.getElementById('MainContent')
    if(!hero||!main)return
    let sheet=doc.querySelector('[data-ss-sport-sheet]')
    if(activeTheme(draft)){
      if(!sheet||!sheet.textContent.includes('--ss-venue:')){
        if(sheet)sheet.remove()
        sheet=doc.importNode($('template[data-scene-style]').content.querySelector('style'),true);doc.head.appendChild(sheet)
      }
      hero.dataset.clubSport=draft.sport_theme
      main.style.setProperty('--ss-venue','url("'+art(draft.sport_theme)+'")')
      main.style.setProperty('--match-accent',draft.primary_color)
      hero.toggleAttribute('data-explicit-benefits',draft.show_benefits)
      const logo=hero.querySelector('.ps-logo-img')
      if(logo&&window.ssVenuePalette){
        if(logo.naturalWidth)window.ssVenuePalette(main,hero,logo)
        else logo.addEventListener('load',()=>{if(activeTheme(draft))window.ssVenuePalette(main,hero,logo)},{once:true})
      }
    }else{
      delete hero.dataset.clubSport
      for(let k of ['--ss-venue','--match-accent','--venue-ink'])main.style.removeProperty(k)
    }
    const action=hero.querySelector('[data-replay-goal]')
    if(action){action.hidden=!activeScene(draft);action.onclick=()=>replay()}
    if(activeScene(draft)){
      hero.dataset.clubScene=draft.sport_intro
      hero.dataset.poolAccent=draft.logo_secondary_color
      let bg=main.querySelector('[data-ss-venue]')
      if(!bg){bg=doc.createElement('img');bg.hidden=true;bg.alt='';bg.dataset.ssVenue='';main.appendChild(bg)}
      if(bg.getAttribute('src')!==art(draft.sport_intro))bg.setAttribute('src',art(draft.sport_intro))
    }else delete hero.dataset.clubScene
  }
  function intro(doc,value,manual){
   if(!activeScene(draft))return UI.replay(doc,value,manual);
   const hero=doc.querySelector('.ps-v3');
   if(hero){delete hero.dataset.ssIntro;hero.dataset.animation='off'}
   if(manual){
    if(!hero?.querySelector('.ps-logo-img')?.naturalWidth){status('Wait for your logo to load, then preview again.',true);return}
    const kind=['soccer','swimming'].includes(draft.sport_intro)?draft.sport_intro:'field'
    root.dispatchEvent(new CustomEvent('club-intro',{detail:{kind,color:draft.logo_primary_color}}))
   }
  }
  var hasGeneratedEntrance=!!$('select[data-a3-field="logo_animation"] option[value="custom"]');
  if(hasGeneratedEntrance&&(!savedRaw.logo_animation||savedRaw.initial_look_v1===true&&savedRaw.logo_animation==="stadium"))savedRaw.logo_animation="custom";
  if(!hasGeneratedEntrance&&savedRaw.logo_animation==="custom")savedRaw.logo_animation="off";
  if(autoSport&&savedRaw.sport_theme!=='none')savedRaw.show_benefits=false;
  saved=UI.normalize(savedRaw);draft=Object.assign({},saved);
  var palette=savedRaw.logo_primary_color&&savedRaw.logo_secondary_color?{primary:saved.logo_primary_color,secondary:saved.logo_secondary_color}:null;
  var stateFields=["sport_theme","sport_intro","theme_v3","banner_style","banner_layout","primary_color","secondary_color","logo_primary_color","logo_secondary_color","logo_animation","heading_style","grid_columns","welcome_message","show_welcome","announcement","show_announcement","show_benefits","shared_gear_enabled","catalog_enabled","featured_enabled"];
  function status(msg,error){var e=$("[data-a3-status]");e.textContent=msg;e.dataset.error=String(!!error)}
  var syncDraft=function(){},syncMotion=function(){};
  function render(replay){
   syncDraft();
   const scene=activeScene(draft),themed=activeTheme(draft)
   const thumb=(el,enabled,key)=>{el.hidden=!enabled;el.style.backgroundImage=enabled?'url("'+art(key)+'")':''}
   thumb($('[data-art-theme]'),themed,draft.sport_theme)
   thumb($('[data-art-intro]'),scene,draft.sport_intro)
   $('[data-play-sport]').disabled=!scene||!frameReady
   $('[data-match-theme]').hidden=!scene||draft.sport_intro===draft.sport_theme
   $('[data-use-logo]').hidden=!scene
   $('[data-logo-notice]').hidden=!scene
   $('[data-logo-notice]').textContent='A sport entrance is active. Choose a logo animation to switch back.'
   $('[data-scene-note]').textContent=scene?'Plays once per tab in your team colors. Visitors can skip or replay it.':draft.logo_animation==='off'?'The store opens directly with no animation.':'The animation chosen under Logo will play.'
   
   $$("[data-a3-field]").forEach(function(el){var k=el.dataset.a3Field;if(el.type==="checkbox")el.checked=!!draft[k];else el.value=k==="sport_intro"&&!scene&&draft.logo_animation==="off"?"off":String(draft[k])});
   $$("[data-a3-theme]").forEach(function(b){b.setAttribute("aria-pressed",String(!themed&&b.dataset.a3Theme===draft.theme_v3))});
   $$("[data-a3-hex]").forEach(function(o){o.textContent=draft[o.dataset.a3Hex].toUpperCase()});
   if(frameReady){try{var doc=frame.contentDocument;if(doc&&doc.getElementById("ss-private-store-state")){UI.apply(doc,draft);sportsPreview(doc)}}catch(e){}}
  }
  function changed(replay){dirty=!equal(saved,draft);render(replay);status(dirty?"Unsaved changes":"Current design")}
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
   if(hero&&!activeScene(draft)&&draft.logo_animation!=="off")hero.dataset.ssIntro="pending";
   out.body.appendChild(out.importNode(main,true));
   return "<!doctype html>"+out.documentElement.outerHTML;
  }
  let displayImage='';
  function updateDisplay(){
    if(!frameReady||!displayImage)return;
    const doc=frame.contentDocument,logo=doc?.querySelector('.ps-v3 .ps-logo-img');
    if(!logo||logo.getAttribute('src')===displayImage)return;
    logo.removeAttribute('srcset');logo.removeAttribute('sizes');
    logo.src=displayImage;
    render(false);
    if(UI.logoContrast)UI.logoContrast(doc);
  }
  panel?.addEventListener('ss:store-image',e=>{
    displayImage=e.detail.src;
    if(root.dataset.logo!==displayImage){root.dataset.logo=displayImage;palette=null}
    updateDisplay();
  });
  function bindFrame(){
   var doc;try{doc=frame.contentDocument}catch(e){return}
   if(!doc||!doc.getElementById("ss-private-store-state")||doc.body.dataset.a3Ready)return;
   doc.body.dataset.a3Ready="true";frameReady=true;loaded=true;loading=false;$("[data-a3-refresh]").disabled=false;
   updateDisplay();render(false);UI.swatches(doc);if(UI.logoContrast)UI.logoContrast(doc);intro(doc,draft.logo_animation,false);
   if(UI.catalogControls)UI.catalogControls(doc);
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
  function replay(logoOnly){if(!frameReady){status('The preview is still loading. Try again in a moment.',true);return}try{var d=frame.contentDocument;d.documentElement.scrollTop=0;d.body.scrollTop=0;var nav=document.querySelector(".ap-workspace-v3 .ap-main-tabs-wrap"),top=nav&&window.matchMedia("(max-width:850px)").matches?Math.max(0,parseFloat(getComputedStyle(nav).top)||0)+nav.getBoundingClientRect().height+10:12;var box=frame.getBoundingClientRect();if(box.top<top||box.top>innerHeight*.52)window.scrollTo({top:Math.max(0,scrollY+box.top-top),behavior:"instant"});if(logoOnly===true)UI.replay(d,draft.logo_animation,true);else intro(d,draft.logo_animation,true)}catch(e){}}
  $$("[data-a3-replay]").forEach(function(b){b.addEventListener("click",()=>replay(!!b.closest("fieldset")))});
  $('[data-play-sport]').onclick=()=>replay()
  $('[data-match-theme]').onclick=()=>{draft.sport_theme=draft.sport_intro;changed(false)}
  $('[data-use-logo]').onclick=()=>{followTheme=false;draft.sport_intro='none';changed(false)}
  $$("[data-a3-field]").forEach(function(el){var k=el.dataset.a3Field;el.addEventListener(el.type==="checkbox"||el.tagName==="SELECT"?"change":"input",function(){if(k==='sport_intro'||k==='logo_animation')followTheme=false;draft[k]=el.type==="checkbox"?el.checked:k==="grid_columns"?Number(el.value):el.value;if(k==='theme_v3')draft.sport_theme='none';
   if(followTheme&&(k==='sport_theme'||k==='theme_v3'))draft.sport_intro=draft.sport_theme;
   if(k==='logo_animation')draft.sport_intro='none';
   if(k==='sport_intro'&&draft.sport_intro==='off'){draft.sport_intro='none';draft.logo_animation='off'}
   changed(false)})});
  $$("[data-a3-theme]").forEach(function(b){b.addEventListener("click",function(){draft.sport_theme='none';if(followTheme)draft.sport_intro='none';draft.theme_v3=b.dataset.a3Theme;changed(false)})});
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
   try{var p;try{p=await readPalette(true)}catch(error){if(!palette)throw error;p=palette}if(reset)draft=UI.normalize({sport_intro:defaultSport,sport_theme:defaultSport,theme_v3:"stadium",logo_animation:pilot?draft.logo_animation:hasGeneratedEntrance?"custom":"stadium",primary_color:p.primary,secondary_color:p.secondary,logo_primary_color:p.primary,logo_secondary_color:p.secondary,shared_gear_enabled:draft.shared_gear_enabled,catalog_enabled:draft.catalog_enabled,featured_enabled:draft.featured_enabled});else Object.assign(draft,{primary_color:p.primary,secondary_color:p.secondary,logo_primary_color:p.primary,logo_secondary_color:p.secondary});$("[data-a3-palette]").textContent="Logo palette applied. Either color can be overridden.";changed(false)}
   catch(e){status("Could not read the logo colors. Your chosen colors are unchanged.",true)}
   finally{button.disabled=false}
  }
  $("[data-a3-logo-colors]").addEventListener("click",function(){logoColors(false)});
  $("[data-a3-reset]").addEventListener("click",function(){if(window.confirm("Restore the default appearance with your logo colors? Save to apply it."))logoColors(true)});
  function endpoint(){return "/apps/ss/relay/store/"+encodeURIComponent(root.dataset.handle)+"/appearance"}
  function equal(a,b){return stateFields.every(function(k){return a[k]===b[k]})}
  async function save(){
   if(busy)return;busy=true;root.classList.add("ao-saving");$("[data-a3-controls]").inert=true;var button=$("[data-a3-save]");button.disabled=true;button.textContent="Saving…";status("Saving appearance…");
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
    followTheme=false;draft=Object.assign({},saved);dirty=false;render(false);status(outreach?"Saved for this demo only":"Appearance saved and verified.");
   }catch(e){dirty=true;status("Could not confirm save: "+e.message,true)}
   finally{busy=false;root.classList.remove("ao-saving");$("[data-a3-controls]").inert=false;button.disabled=false;button.textContent=root.classList.contains("ao-studio")?"Save design":"Save appearance"}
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
    if(current.logo_animation!==value||activeScene(current)){
     var r=await fetch(endpoint(),{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({},current,{logo_animation:value,sport_intro:'none'})),signal:AbortSignal.timeout(30000)});
     if(!r.ok||!(await r.json()).ok)throw Error("Could not save your animation choice. Refresh and try again.");
     current=await readCurrent();
    }
    if(current.logo_animation!==value)throw Error("Animation change not confirmed. Refresh to check.");
    saved=UI.normalize(current);if(!dirty)draft=Object.assign({},saved);followTheme=false;draft.logo_animation=value;draft.sport_intro='none';syncMotion(value);
    render(value!=="off");status(dirty?"Animation saved. Other appearance changes are unsaved.":"Animation saved and verified.");
   }finally{busy=false;saveBtn.disabled=false}
  });
  $("[data-a3-save]").addEventListener("click",save);
  if(panel && !outreach && !prospect && !root.closest('.ap-wrap--prospect-demo')){
   root.classList.add('ao-studio');
   const controls=$('[data-a3-controls]'),preview=$('.ss-a3-preview'),wrap=frame.parentElement;
   const fields=Array.from(controls.querySelectorAll('fieldset'));
   const specialLogo=controls.querySelector(':scope > .ssd-box');const logoIndex=fields.findIndex(f=>f.querySelector('[data-a3-field="logo_animation"]'));
   if(specialLogo&&logoIndex>=0)fields[logoIndex]=specialLogo;
   const nav=document.createElement('div');
   nav.className='ao-design-nav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Design controls');
   controls.prepend(nav);
   const labels=controls.querySelector('.ss-banner-settings')?['Theme','Banner','Colors','Logo','Store entrance','Layout']:['Theme','Colors','Logo','Store entrance','Layout'];
   function choose(index){
    fields.forEach((el,i)=>{el.hidden=i!==index;nav.children[i].setAttribute('aria-pressed',String(index===i))});
   }
   fields.forEach((field,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=labels[i];field.id='aoDesign'+i;
    b.setAttribute('aria-controls',field.id);nav.append(b);b.onclick=()=>choose(i);
   });
   choose(0);
   const head=$('.ss-a3-preview-head');
   head.querySelector('h3').textContent='Preview';
   head.insertAdjacentHTML('beforeend','<button type="button" class="ss-a3-btn ao-expand" aria-pressed="false">Expand</button>');
   const expand=$('.ao-expand');
   function enlarge(on){
    root.classList.toggle('ao-large',on);
    expand.textContent=on?'Done':'Expand';
    expand.setAttribute('aria-pressed',String(on));
    if(on)preview.scrollIntoView({block:'nearest'});
    else expand.focus({preventScroll:true});
   }
   expand.onclick=()=>enlarge(!root.classList.contains('ao-large'));
   root.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('ao-large'))enlarge(false)});
   frame.addEventListener('load',()=>{try{frame.contentDocument.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('ao-large'))enlarge(false)})}catch(e){}});
   function fitFrame(){
    if(!wrap.clientWidth||!wrap.clientHeight)return;
    const w=wrap.classList.contains('mobile')?390:1280;
    const scale=Math.min(1,wrap.clientWidth/w);
    frame.style.width=w+'px';frame.style.height=Math.ceil(wrap.clientHeight/scale)+'px';
    frame.style.transform='scale('+scale+')';
   }
   if(matchMedia('(max-width: 950px)').matches)$('[data-a3-device="mobile"]').click();
   if(window.ResizeObserver)new ResizeObserver(function(){requestAnimationFrame(fitFrame)}).observe(wrap);
   window.addEventListener('resize',fitFrame);
   $$('[data-a3-device]').forEach(b=>b.addEventListener('click',fitFrame));
   new MutationObserver(fitFrame).observe(panel,{attributes:true,attributeFilter:['class']});
   fitFrame();
   // Keep revision history local to the current page and store. Coalesce typing and color drags.
   const footer=$('.ss-a3-footer'),saveBtn=$('[data-a3-save]');
   const historyBar=document.createElement('div');
   historyBar.className='ao-history';
   historyBar.innerHTML='<button type="button" class="ss-a3-btn" data-back>Undo</button><button type="button" class="ss-a3-btn" data-forward>Redo</button><button type="button" class="ss-a3-btn" data-discard>Discard</button>';
   footer.prepend(historyBar);
   const undo=historyBar.children[0],redo=historyBar.children[1],discard=historyBar.children[2];
   const past=[],future=[];
   let current={...draft},lastField=null,lastTime=0;
   syncMotion=value=>{for(const item of [...past,...future,current]){item.logo_animation=value;item.sport_intro="none"}};
   function move(from,to){
    if(!from.length||busy)return;
    to.push(current);current=from.pop();draft={...current};lastField=null;
    changed(true);
   }
   undo.onclick=()=>move(past,future);redo.onclick=()=>move(future,past);
   discard.onclick=()=>{if(!busy){lastField=null;draft={...saved};changed(true)}};
   syncDraft=()=>{
    if(!equal(current,draft)){
     const focus=document.activeElement,now=Date.now();
     const field=focus?.matches('input[type="text"],input[type="color"]')?focus:null;
     if(!field||field!==lastField||now-lastTime>800){past.push(current);if(past.length>40)past.shift()}
     future.length=0;current={...draft};lastTime=now;lastField=field;
    }
    undo.disabled=!past.length;redo.disabled=!future.length;discard.disabled=equal(saved,draft);
    root.classList.toggle('ao-dirty',!equal(saved,draft));
    const designTab=document.getElementById('apTabBtnAppearance');
    if(designTab){
      designTab.classList.toggle('ap-has-draft',dirty);
      designTab.setAttribute('aria-label',dirty?'Appearance, unsaved changes':'Appearance');
      designTab.title=dirty?'Unsaved changes':'';
    }
   };
   const actions=$('.ss-a3-preview-actions');
   actions.querySelector('[data-a3-edit]').hidden=true;
   const defaults=$('[data-a3-reset]');controls.append(defaults);
   const hint=document.createElement('p');hint.className='ao-hint';hint.textContent=specialLogo?'Logo animation requests and changes take effect separately.':'Changes stay in preview until you save.';
   defaults.before(hint);
   saveBtn.textContent='Save design';
  }

  window.addEventListener("beforeunload",function(e){if(dirty&&!outreach){e.preventDefault();e.returnValue=""}});
  render(false);if(panel&&panel.classList.contains("active"))loadPreview(false);
 }
 document.querySelectorAll("[data-ss-a3]").forEach(init);
})();
