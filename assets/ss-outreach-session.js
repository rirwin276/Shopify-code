/* Private data/session adapter for the existing Shopify pages. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('view') !== 'outreach') return;
  var BASE = 'https://private-outreach-preview-production.up.railway.app';
  var KEY = 'ss-outreach-session-v1';
  var ADMIN = 'clearwater-sharks-3978';
  var CREATE = '/pages/request-storefront-form';
  var state, auth, catalog, modal, previousFocus;
  var images = new Map();
  var domReady = new Promise(function (resolve) {
    if (document.readyState !== 'loading') resolve();
    else document.addEventListener('DOMContentLoaded', resolve, {once:true});
  });
  document.documentElement.classList.add('ss-outreach', 'ss-outreach-pending');
  if (new URLSearchParams(location.search).has('outreach_product')) document.documentElement.classList.add('ss-outreach-private-product');
  function element(tag, text, className) {
    var node = document.createElement(tag); if (text) node.textContent = text;
    if (className) node.className = className; return node;
  }
  function url(path) { var u = new URL(path, location.origin); u.searchParams.set('view', 'outreach'); return u.pathname+u.search+u.hash; }
  function show(title, text) {
    if (!modal) {
      modal = element('dialog', '', 'ss-outreach-dialog ap-detail-dialog');
      modal.setAttribute('aria-labelledby', 'ssOutreachNoticeTitle');
      var close = element('button','×','ap-detail-close'); close.type='button'; close.setAttribute('aria-label','Close');
      var heading=element('h2'); heading.id='ssOutreachNoticeTitle';
      var copy=element('p'); copy.id='ssOutreachNoticeCopy';
      modal.append(close,heading,copy); document.body.append(modal);
      close.addEventListener('click',function(){modal.close();});
      modal.addEventListener('click',function(e){ if(e.target===modal){var r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
      modal.addEventListener('close',function(){if(previousFocus&&previousFocus.isConnected)previousFocus.focus();});
    }
    modal.querySelector('h2').textContent=title; modal.querySelector('p').textContent=text;
    if(!modal.open){previousFocus=document.activeElement;modal.showModal();}
  }
  function restricted(){show('Make it yours','This feature is available when you create your own Stella & Sage store.');}
  async function request(path, options) {
    options=options||{};
    var headers=Object.assign({},options.headers||{}, {'Authorization':'Bearer '+auth.token,'X-Outreach-CSRF':auth.csrf});
    if(typeof options.body==='string')headers['Content-Type']='application/json';
    var response=await fetch(BASE+'/outreach/api/'+path,Object.assign({},options,{headers:headers,credentials:'omit',cache:'no-store'}));
    if(!response.ok){var data=await response.json();if(response.status===401){localStorage.removeItem(KEY);document.documentElement.classList.add('ss-outreach-pending');}throw Error(data.detail||'Please try again.');}
    return response;
  }
  async function api(path,options){return (await request(path,options)).json();}
  async function image(id){
    if(!images.has(id))images.set(id,request('images/'+encodeURIComponent(id)).then(function(r){return r.blob();}).then(function(b){return URL.createObjectURL(b);}));
    return images.get(id);
  }
  async function refresh(){state=await api('session');auth.csrf=state.csrf;demo.state=state;return state;}
  // Keep this optional tour with the visitor's existing same-day session.
  var tourKey=KEY+'-walkthrough', panel, pointed, spotlight, targetObserver, frame;
  function stage(){
    try{var saved=JSON.parse(localStorage.getItem(tourKey));return saved&&saved.expires===auth.expires?saved.step:'';}catch(_){return '';}
  }
  function remember(step,productIds){
    var record={expires:auth.expires,step:step};
    if(productIds)record.productIds=productIds;
    localStorage.setItem(tourKey,JSON.stringify(record));
  }
  function positionSpotlight(){
    if(!pointed||!spotlight)return;
    var r=pointed.getBoundingClientRect();
    var x=r.left+r.width/2,y=r.top+r.height/2;
    // A short viewport can put the last control under the dock even at
    // maximum scroll. Move the hint above it while that control is visible.
    panel.classList.toggle('dock-top',y>innerHeight-panel.offsetHeight-20 && y>panel.offsetHeight+20);
    var hit=document.elementFromPoint(x,y);
    spotlight.hidden=!r.width||!r.height||!pointed.contains(hit);
    Object.assign(spotlight.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  }
  function schedulePosition(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(positionSpotlight);
  }
  window.addEventListener('scroll',schedulePosition,{capture:true,passive:true});
  window.addEventListener('resize',schedulePosition);
  function clearGuide(){
    if(targetObserver)targetObserver.disconnect();
    targetObserver=null;
    cancelAnimationFrame(frame);
    if(spotlight)spotlight.remove();spotlight=null;
    if(panel)panel.remove();panel=null;
    if(pointed)pointed.removeAttribute('data-tour-target');pointed=null;
    document.documentElement.classList.remove('ss-tour-active');
  }
  function focusControl(selector){
    var node=Array.from(document.querySelectorAll(selector)).find(function(el){return el.getClientRects().length;});
    if(!node)return false;
    pointed=node;node.dataset.tourTarget='';
    if(!node.closest('.ss-modal')){
      node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      spotlight=element('div','','ss-tour-spotlight');
      spotlight.hidden=true;spotlight.setAttribute('aria-hidden','true');document.body.append(spotlight);
      // Reposition after fonts and product photos settle, without taking the
      // visitor back if they deliberately scroll elsewhere.
      targetObserver=new ResizeObserver(schedulePosition);
      targetObserver.observe(node);targetObserver.observe(document.body);
    }
    panel.hidden=false;schedulePosition();
    return true;
  }
  function followControl(selector){
    if(focusControl(selector))return;
    // Some native controls are created only after the catalog has loaded.
    targetObserver=new MutationObserver(function(){
      var pending=targetObserver;
      if(focusControl(selector))pending.disconnect();
    });
    targetObserver.observe(document.body,{childList:true,subtree:true});
  }
  function offTrack(){
    clearGuide();
    panel=element('aside','Explore at your own pace. To start the guided tour again, tap Restart walkthrough at the top.','ss-guide-result ss-tour-panel');
    panel.dataset.paused='true';
    document.querySelector('.ss-outreach-toolbar').after(panel);
  }
  function restart(){
    remember('intro');
    if(currentPage()==='dashboard'){renderTour();}
    else location.assign(url('/pages/portal'));
  }
  var sizeControl='main .variant-option label:has(input[name^="Size-" i]:not([aria-disabled="true"])), main select[name="options[Size]" i]';
  function renderTour(){
    clearGuide();
    var page=currentPage(),step=stage(),target,title,copy,label,action;
    if((!step||step==='intro')&&page==='dashboard'){remember('browse');step='browse';}
    if(step==='browse'&&page==='dashboard'){
      title='1 of 6 · Your dashboard';
      copy='Your dashboard holds every store you manage or belong to. Tap Shop Store to visit Clearwater Sharks as a parent.';
      target='a.ss-open-btn[href*="/collections/'+ADMIN+'"]';
    }else if(step==='browse'&&page==='storefront'&&location.pathname==='/collections/'+ADMIN){
      title='2 of 6 · The team store';
      copy='We typically build your starter gear in under 15 minutes using your logo. Edit or delete any starter product, or add your own designs. Tap a product photo.';
      target='[data-ss-private-catalog] .product-grid__item a.ss-link-wrapper[href*="/products/"]';
    }else if((step==='browse'||step==='back')&&page==='product'){
      var hasSize=Array.from(document.querySelectorAll(sizeControl)).some(function(n){return n.getClientRects().length;});
      title='3 of 6 · A parent’s view';
      if(step==='browse'&&hasSize){
        copy='Families choose their own gear and order directly. Try a size.';
        target=sizeControl;
      }else{
        remember('back');copy='Each family places its own order. Tap Dashboard to try running the store.';
        target='.ss-outreach-toolbar a:first-child';
      }
    }else if(step==='back'&&page==='dashboard'){
      title='4 of 6 · Run the store';copy='You manage Clearwater Sharks. Tap Admin to make a shirt for the team.';
      target='a.ss-admin-btn';
    }else if(step==='back'&&page==='admin'){
      remember('manage');return renderTour();
    }else if(step==='manage'&&page==='admin'){
      if(document.querySelector('#apPanelProducts.active')){
        title='4 of 6 · Your lineup';copy='These are the products your families see. Tap + Add product to make another.';
        target='[data-ap-open-tab="apTabBtnAddProducts"]';
      }else if(document.querySelector('#apPanelAddProducts.active')){
        var designer=document.querySelector('.ss-overlay.open .ss-modal__cta');
        if(designer){
          title='5 of 6 · Open the designer';copy='Tap Customize this product to put your design on the shirt.';
          target='.ss-overlay.open .ss-modal__cta';
        }else{
          title='5 of 6 · Choose a shirt';copy='Tap the Bella + Canvas 3001 to see its price and design options.';
          target='.ss-cat[data-ss-builder-id="bc3001"]';
        }
      }else{return offTrack();}
    }else if(step==='building'&&page==='admin'){
      var previous;
      try{
        var record=JSON.parse(localStorage.getItem(tourKey));
        // Older walkthroughs kept their pre-build product list in the original tab.
        previous=record.productIds||JSON.parse(sessionStorage.getItem(tourKey+'-products')||'[]');
      }catch(_){previous=[];}
      var made=state.products.find(function(p){return !p.hidden && !previous.includes(p.id);});
      if(made){
        title='Your product is ready';copy='Your design is now in your private Clearwater Sharks shop. Tap Shop Store to see it alongside the team’s other gear.';
        label='Shop Store';action=function(){remember('finish');location.assign(url('/collections/'+ADMIN));};
      }else if(state.jobs.some(function(j){return j.state==='queued'||j.state==='running';})){
        title='Your gear is being made';copy='We’re making the product images. When they’re ready, you’ll see Shop Store here.';
      }else{return offTrack();}
    }else if(step==='finish'&&page==='storefront'&&location.pathname==='/collections/'+ADMIN){
      remember('done');title='You’ve run your first team store';
      copy='Your new product is here. Browse around, open it, or try another design. When you’re ready for a store of your own, tap Build my store at the top.';
      label='Got it';action=clearGuide;
    }else{if(step&&step!=='done')offTrack();return;}
    document.documentElement.classList.toggle('ss-tour-active',stage()!=='done');
    panel=element('aside','','ss-tour-panel');panel.setAttribute('aria-label','Personal demo walkthrough');
    panel.append(element('strong',title),element('p',copy));panel.setAttribute('aria-live','polite');
    if(label){var next=element('button',label,'ss-guide-done');next.type='button';next.onclick=action;panel.append(next);}
    var stop=element('button','×','ss-tour-end');stop.type='button';stop.setAttribute('aria-label','End walkthrough');
    stop.onclick=function(){remember('done');clearGuide();};if(stage()!=='done')panel.append(stop);
    if(designer){
      // Inside the existing garment sheet, keep its own backdrop and put the
      // instruction in its footer so the Customize button stays reachable.
      designer.before(panel);panel.classList.add('in-sheet');
    }else document.body.append(panel);
    if(target){panel.hidden=true;followControl(target);}
  }
  function currentPage(){return location.pathname.indexOf('/products/')===0?'product':location.pathname.indexOf('/collections/')===0?'storefront':location.pathname==='/pages/admin-powers'?'admin':'dashboard';}
  function toolbar(){
    var nav=element('nav','','ss-outreach-toolbar');nav.setAttribute('aria-label','Demo navigation');
    var onDashboard=currentPage()==='dashboard';
    var home=element('a',onDashboard?'← Demo home':'← Dashboard','button button-secondary');
    home.href=url('/pages/portal')+(onDashboard?'&cover=1':'');
    var help=element('button','Restart walkthrough','button button-secondary');help.type='button';help.addEventListener('click',restart);
    var create=element('a','Build my store','button');create.href=CREATE;create.dataset.outreachExit='true';
    nav.append(home,help,create);document.body.prepend(nav);
  }
  async function start(){
    // Old shared links may include a fragment. Admission only uses the plain link.
    if(new URLSearchParams(location.hash.slice(1)).has('invite'))history.replaceState(null,'',location.pathname+location.search);
    try{auth=JSON.parse(localStorage.getItem(KEY)||'null');}catch(_){auth=null;}
    if(auth&&auth.expires*1000<=Date.now()){auth=null;localStorage.removeItem(KEY);}
    await domReady;
    var cover=document.getElementById('sbr-attract');
    var enter;
    if(cover){
      var root=document.documentElement;
      root.classList.add('ss-outreach-welcome');
      root.classList.remove('ss-outreach-pending');
      enter=new Promise(function(resolve){
        const button=cover.querySelector('[data-sbr-start]');
        button.addEventListener('click',function(){
          button.setAttribute('aria-busy','true');
          button.querySelector('b').textContent='Opening demo…';
          resolve();
        },{once:true});
      });
      // Opening a fresh link shows the booth cover immediately, even on a slow connection.
      var requestedCover=new URLSearchParams(location.search).get('cover')==='1';
      if(!auth||requestedCover)await enter;
      if(requestedCover){
        var resumed=new URL(location.href);
        resumed.searchParams.delete('cover');
        history.replaceState(null,'',resumed.pathname+resumed.search+resumed.hash);
      }
      if(auth&&auth.expires*1000<=Date.now()){auth=null;localStorage.removeItem(KEY);}
    }
    if(!auth){
      var r=await fetch(BASE+'/outreach/theme/session',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:'{}'});
      var data=await r.json();if(!r.ok)throw Error(data.detail||'The demo could not be opened. Please try again.');
      auth=data;localStorage.setItem(KEY,JSON.stringify(auth));
    }
    if(!auth)throw Error('Please reopen the demo link.');
    await refresh();catalog=await api('catalog');demo.catalog=catalog;
    await domReady;toolbar();
    document.documentElement.classList.remove('ss-outreach-pending');
    if(cover){
      if(!state.tutorials.includes('welcome')){
        await enter;
        await api('tutorials/welcome',{method:'POST'});
        state.tutorials.push('welcome');
      }
      cover.hidden=true;
      document.documentElement.classList.remove('ss-outreach-welcome');
      window.scrollTo(0,0);
    }
    var entry=new URL(location.href);
    if(entry.searchParams.get('walkthrough')==='restart'){
      remember('intro');entry.searchParams.delete('walkthrough');history.replaceState(null,'',entry);
    }
    renderTour();
    window.addEventListener('pageshow',function(event){if(event.persisted)renderTour();});
    if(currentPage()==='product'){
      function pickedSize(e){
        if(stage()==='browse' && e.target.closest(sizeControl) && (e.type==='change'||e.target.closest('label'))){
          remember('back');requestAnimationFrame(renderTour);
        }
      }
      document.addEventListener('click',pickedSize,true);document.addEventListener('change',pickedSize,true);
    }
    if(currentPage()==='admin'){
      var lastBuildState='';
      var tabs=document.querySelector('#apPanelAddProducts');
      if(tabs)new MutationObserver(function(){if(stage()==='manage')renderTour();}).observe(tabs,{attributes:true,attributeFilter:['class']});
      // The native garment sheet is created lazily. Its open state also
      // changes on Escape, keyboard activation and backdrop dismissal.
      function observeSheet(){
        var sheet=document.querySelector('.ss-overlay');
        if(!sheet)return false;
        new MutationObserver(function(){
          if(stage()==='manage')renderTour();
        }).observe(sheet,{attributes:true,attributeFilter:['aria-hidden']});
        return true;
      }
      if(!observeSheet()){
        var sheetAdded=new MutationObserver(function(){
          if(observeSheet()){
            sheetAdded.disconnect();
            if(stage()==='manage')renderTour();
          }
        });
        sheetAdded.observe(document.body,{childList:true});
      }
      document.addEventListener('ss:outreach-state',function(){if(stage()==='building'){
          var ids=state.products.map(function(p){return [p.id,p.hidden];});
          var signature=JSON.stringify([ids,state.jobs.map(function(j){return [j.id,j.state];})]);
          if(signature!==lastBuildState){lastBuildState=signature;renderTour();}
        }});
    }
    setTimeout(poll,5000);
    return demo;
  }
  async function poll(){
    try {if(!document.hidden){await refresh();document.dispatchEvent(new CustomEvent('ss:outreach-state',{detail:state}));}}
    catch(error){show('Your demo session',error.message);}
    finally {if(auth&&auth.expires*1000>Date.now())setTimeout(poll,5000);}
  }
  async function openBuilder(model,logo){
    await demo.ready;
    if(!catalog.garments[model])return restricted();
    const form=document.createElement('form');
    form.method='POST';
    var guided=stage()==='manage';
    if(guided){
      remember('building',state.products.map(function(p){return p.id;}));
    }
    form.action=BASE+'/outreach/theme/handoff?tour='+(guided?'guided':'free');
    for(const [name,value] of Object.entries({session:auth.token,model:model})){
      const input=document.createElement('input');
      input.type='hidden';input.name=name;input.value=value;form.append(input);
    }
    document.body.append(form);
    form.submit();
    form.remove();
  }
  function productUrl(product){
    if(product.id.indexOf('original-')===0)return url('/products/'+product.id.slice(9)+'?sh='+ADMIN);
    var originals=catalog.stores.find(function(s){return s.handle===ADMIN;}).products;
    var names={bc3001:/^(?!.*youth).*staple.*(?:tee|t-shirt)/i,bc3413:/tri.blend/i,cc1717:/^(?!.*youth).*(?:comfort.colors|garment.dyed).*(?:tee|t-shirt)/i,m2580:/m2580|pullover hoodie|cotton.heritage.*hoodie|premium.*hoodie/i};
    var base=originals.find(function(p){return (names[product.model]||names.bc3001).test(p.title);})||originals.find(function(p){return /staple t-shirt/i.test(p.title);})||originals[0];
    return url('/products/'+base.id.slice(9)+'?sh='+ADMIN+'&outreach_product='+encodeURIComponent(product.id));
  }
  // Normal page controls stay visible. This handler blocks actions, not tabs
  // or browsing; backend writes remain restricted to the private API as well.
  document.addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();restricted();},true);
  document.addEventListener('click',function(e){
    var node=e.target.closest('a,button,[role="button"]');if(!node)return;
    var denied=node.matches('[data-outreach-restricted],#apBtnShareStore,#psShareStoreBtn,#psShareStoreBtnMobile,[data-ss-share],.ss-share-btn,.ss-leave-btn,#apFrLaunchBtn,#apBtnSleepStore,#apBtnWakeStore,#apBtnNukeStore,#apBtnSaveSettings,#apBtnChangeLogo,.ap-edit-placement-btn,[name="add"],[type="submit"],.shopify-payment-button__button')||node.closest('#apPanelMembers,#apPanelSettings,#apPanelDanger')&&!node.matches('.ap-main-tab-btn');
    if(denied){e.preventDefault();e.stopImmediatePropagation();restricted();return;}
    if(node.tagName==='A'){
      var target=new URL(node.href,location.origin);
      if(node.dataset.outreachExit||target.origin===location.origin&&target.pathname===CREATE)return;
      if(target.origin!==location.origin){e.preventDefault();e.stopImmediatePropagation();restricted();return;}
      if(target.pathname==='/pages/portal'||target.pathname==='/pages/admin-powers'||target.pathname.indexOf('/collections/')===0||target.pathname.indexOf('/products/')===0){
        target.searchParams.set('view','outreach');node.href=target.pathname+target.search+target.hash;
      }else if(target.pathname!==location.pathname||!target.hash){e.preventDefault();e.stopImmediatePropagation();restricted();}
    }
  },true);
  var demo=window.SSOutreach={api:api,image:image,refresh:refresh,restricted:restricted,show:show,url:url,productUrl:productUrl,openBuilder:openBuilder,admin:ADMIN,element:element};
  demo.ready=start().catch(async function(error){await domReady;toolbar();show('Your Stella & Sage demo',error.message);throw error;});
  demo.ready.catch(function(){});
})();
