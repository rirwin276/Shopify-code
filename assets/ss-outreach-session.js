/* Private data/session adapter for the existing Shopify pages. */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('view') !== 'outreach' || window.SSOutreach) return;
  var BASE = 'https://private-outreach-preview-production.up.railway.app';
  var KEY = 'ss-outreach-session-v1';
  var swim = !!document.currentScript?.hasAttribute('data-swim-visit');
  var ADMIN = 'clearwater-sharks-3978';
  var browse = swim || (/^\/(collections|products)\//.test(location.pathname) &&
    new URLSearchParams(location.search).get('demo') === 'browse');
  document.documentElement.dataset.ssDemo = browse ? 'browse' : 'guided';
  // Only return to a known public landing page. Keep the origin local to this tab.
  var back = '/', originKey = KEY + '-landing';
  function landing(path) {
    return /^\/pages\/(?:(?:baseball|softball|hockey|swim)-team-spirit-wear|baseball-softball-spirit-wear|team-stores-parents-order-individually)$/.test(path);
  }
  try {
    var ref = document.referrer && new URL(document.referrer);
    if (ref && ref.origin === location.origin && landing(ref.pathname)) back = ref.pathname;
    else if ((ref && ref.origin === location.origin) || history.state?.ssLanding) {
      var saved = history.state?.ssLanding || sessionStorage.getItem(originKey);
      if (landing(saved)) back = saved;
    }
    sessionStorage.setItem(originKey, back);
    history.replaceState(Object.assign({},history.state,{ssLanding:back}),'',location.href);
  } catch (_) {}
  function prepareDemo() {
    var labels = document.querySelectorAll('.ps-meta-row span');
    labels.forEach(function(el){
      if(el.textContent.trim()==='Direct checkout') el.textContent='Checkout disabled';
      if(el.textContent.trim()==='Reorder anytime') el.textContent='Sample store';
    });
    if (!browse) return;
    document.querySelectorAll('.ps-shop-anchor').forEach(function(a) {
      a.href=location.pathname+location.search+'#ProductGridContainer';
    });
    document.querySelectorAll('.ps-btn-ghost[href="/"],.ps-btn-ghost[href^="/pages/portal"],.ss-pdp-nav .ss-backbtn--solid').forEach(function(a){
      a.textContent = back === '/' ? '← Home' : '← Exit demo';
      a.href = back; a.dataset.outreachExit='true';
    });
    document.querySelectorAll('a[href*="/products/"],a[href*="/collections/"]').forEach(function(a){
      var u=new URL(a.href,location.origin);
      if(u.origin===location.origin && /^\/(products|collections)\//.test(u.pathname)){
        u.searchParams.set('view','outreach'); u.searchParams.set('demo','browse'); a.href=u.href;
      }
    });
  }
  var shareCopy='In your own store, send the invite link or show the QR code. Families sign in to join as members and shop. Each store they join appears on their dashboard. Admin access is separate.';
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
  function url(path) { var u = new URL(path, location.origin); if(browse && /^\/(products|collections)\//.test(u.pathname))u.searchParams.set('demo','browse'); u.searchParams.set('view', 'outreach'); return u.pathname+u.search+u.hash; }
  function show(title, text, offerStore) {
    if (!modal) {
      modal = element('dialog', '', 'ss-outreach-dialog ap-detail-dialog');
      modal.setAttribute('aria-labelledby', 'ssOutreachNoticeTitle');
      modal.setAttribute('aria-describedby', 'ssOutreachNoticeCopy');
      var close = element('button','×','ap-detail-close'); close.type='button'; close.setAttribute('aria-label','Close');
      var heading=element('h2'); heading.id='ssOutreachNoticeTitle';
      var copy=element('p'); copy.id='ssOutreachNoticeCopy';
      modal.append(close,heading,copy); document.body.append(modal);
      close.addEventListener('click',function(){modal.close();});
      modal.addEventListener('click',function(e){ if(e.target===modal){var r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
      modal.addEventListener('close',function(){if(previousFocus&&previousFocus.isConnected)previousFocus.focus();});
    }
    modal.querySelector('h2').textContent=title; modal.querySelector('p').textContent=text;
    // The same dialog also shows errors and sharing help. Keep those separate.
    modal.querySelector('.ss-sample-actions')?.remove();
    if(offerStore===true){
      var actions=element('div','','ss-sample-actions');
      var create=element('a','Build my free store');
      create.href=CREATE;
      var back=element('button','Keep browsing');
      back.type='button';
      back.addEventListener('click',function(){modal.close();});
      actions.append(create,back);
      modal.append(actions);
    }
    if(!modal.open){previousFocus=document.activeElement;modal.showModal();}
  }
  function restricted(){show('Make it yours','This feature is available when you create your own Stella & Sage store.');}
  function sampleOrder(){
    show('This is a sample store','Checkout is off here. Add your team’s logo to open a free store where families can order their own gear.',true);
  }
  async function request(path, options) {
    options=options||{};
    var headers=Object.assign({},options.headers||{}, {'Authorization':'Bearer '+auth.token,'X-Outreach-CSRF':auth.csrf});
    if(typeof options.body==='string')headers['Content-Type']='application/json';
    var response=await fetch(BASE+'/outreach/api/'+path,Object.assign({},options,{headers:headers,credentials:'omit',cache:'no-store'}));
    if(!response.ok){var data=await response.json();if(response.status===401){localStorage.removeItem(KEY);location.replace(browse ? location.pathname+location.search : url('/pages/portal'));}throw Error(data.detail||'Please try again.');}
    return response;
  }
  async function api(path,options){return (await request(path,options)).json();}
  async function image(id){
    if(!images.has(id))images.set(id,request('images/'+encodeURIComponent(id)).then(function(r){return r.blob();}).then(function(b){return URL.createObjectURL(b);}));
    return images.get(id);
  }
  async function refresh(){state=await api('session');auth.csrf=state.csrf;demo.state=state;return state;}
  // Keep this optional tour with the visitor's existing same-day session.
  var tourKey=KEY+'-walkthrough', panel, pointed, pointer;
  function stage(){
    try{var saved=JSON.parse(localStorage.getItem(tourKey));return saved&&saved.expires===auth.expires?saved.step:'';}catch(_){return '';}
  }
  function remember(step,productIds){
    var record={expires:auth.expires,step:step};
    if(productIds)record.productIds=productIds;
    localStorage.setItem(tourKey,JSON.stringify(record));
  }
  var targetSelector='', guideFrame=0, lastTarget=null, guideButton=null, guideActionText='', guideTitle='', guideCopy='';
  var guideRetry=0, guideAttempt=0;
  function visibleTarget(node){
    if(!node||!node.getClientRects().length||node.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
    var style=getComputedStyle(node);
    return style.visibility!=='hidden'&&style.display!=='none';
  }
  function resolveTarget(){
    var modal=stage()==='manage'?document.querySelector('.ss-overlay.open .ss-modal__cta'):null;
    return visibleTarget(modal)?modal:Array.from(document.querySelectorAll(targetSelector)).find(visibleTarget);
  }
  function activateGuide(){
    var node=resolveTarget();
    if(!node||node.disabled||node.getAttribute('aria-disabled')==='true')return;
    node.click();
  }
  function placePointer(){
    if(!panel||!targetSelector)return;
    var node=resolveTarget();
    if(!node){
      if(guideButton)guideButton.disabled=guideButton.onclick===activateGuide;
      // A late section reveal can leave the target hidden on the first frame.
      // Retry briefly without depending on a scroll or click from the visitor.
      if(guideButton&&guideButton.disabled&&!guideRetry&&guideAttempt<12){
        guideAttempt++;
        guideRetry=setTimeout(function(){guideRetry=0;scheduleGuide();},Math.min(500,60*guideAttempt));
      }
      if(pointed)pointed.classList.remove('ss-guide-point');pointed=null;
      return;
    }
    clearTimeout(guideRetry);guideRetry=0;guideAttempt=0;
    var inModal=node.matches('.ss-modal__cta');
    var highlight=node.closest('.ss-card-shell')||node;
    if(pointed!==highlight){
      if(pointed)pointed.classList.remove('ss-guide-point');
      pointed=highlight;highlight.classList.add('ss-guide-point');
    }
    if(inModal){
      var foot=node.closest('.ss-modal__foot')||node.parentElement;
      panel.classList.add('ss-tour-in-modal');
      if(panel.parentElement!==foot)foot.insertBefore(panel,node);
      panel.querySelector('strong').textContent='4 / 6 · Design a shirt';
      panel.querySelector('p').textContent='Now customize your shirt.';
      // The real garment button is already the primary action inside the dialog.
      if(guideButton)guideButton.hidden=true;
      return;
    }
    if(panel.classList.contains('ss-tour-in-modal')){
      panel.classList.remove('ss-tour-in-modal');
      document.body.append(panel);
      panel.querySelector('strong').textContent=guideTitle;
      panel.querySelector('p').textContent=guideCopy;
    }
    if(guideButton){
      guideButton.hidden=false;
      if(guideButton.textContent!==guideActionText+' →')guideButton.textContent=guideActionText+' →';
      guideButton.disabled=!!node.disabled||node.getAttribute('aria-disabled')==='true';
    }
    if(lastTarget!==node){
      lastTarget=node;
      // Leave the product detail page at its natural start so families can browse.
      if(currentPage()!=='product' && currentPage()!=='storefront'){
        var focus=node.querySelector('.ss-image-stage')||highlight;
        var r=focus.getBoundingClientRect();
        // Account for the two-row sticky admin navigation and the bottom
        // walkthrough dock so the highlighted control is actually tappable.
        var top=12;
        var nav=document.querySelector('.ap-workspace-v3 .ap-main-tabs-wrap');
        if(nav){
          var stickyTop=Math.max(0,parseFloat(getComputedStyle(nav).top)||0);
          top=stickyTop+12;
          if(matchMedia('(max-width:850px)').matches&&!nav.contains(node))top+=nav.getBoundingClientRect().height;
        }
        var bottom=Math.max(top+1,innerHeight-panel.offsetHeight-18);
        if(r.top<top||r.bottom>bottom){
          var room=bottom-top;
          var dest=top+Math.max(0,(room-Math.min(r.height,room))/2);
          var y=Math.max(0,window.scrollY+r.top-dest);
          window.scrollTo({top:y,left:0,behavior:'instant'});
        }
      }
    }
  }
  function guideFailure(error){
    // Guidance is optional; a presentation failure must never block the real demo.
    clearGuide();
    console.warn('Stella & Sage walkthrough:',error);
  }
  function scheduleGuide(){cancelAnimationFrame(guideFrame);guideFrame=requestAnimationFrame(function(){try{placePointer();}catch(error){guideFailure(error);}});}
  window.addEventListener('scroll',scheduleGuide,{capture:true,passive:true});
  window.addEventListener('resize',scheduleGuide);
  function clearGuide(){
    clearTimeout(guideRetry);guideRetry=0;guideAttempt=0;
    cancelAnimationFrame(guideFrame);targetSelector='';lastTarget=null;guideButton=null;
    if(pointer)pointer.remove();pointer=null;
    if(panel)panel.remove();panel=null;
    document.documentElement.classList.remove('ss-tour-active');
    if(pointed)pointed.classList.remove('ss-guide-point');pointed=null;
    document.documentElement.classList.remove('ss-tour-catalog');
  }
  function offTrack(){
    clearGuide();
    panel=element('aside','Explore at your own pace. To start the guided tour again, tap Restart tour at the top.','ss-guide-result ss-tour-panel');
    panel.dataset.paused='true';
    document.querySelector('.ss-outreach-toolbar').after(panel);
  }
  function restart(){
    remember('intro');
    if(currentPage()==='dashboard'){renderTour();}
    else location.assign(url('/pages/portal'));
  }
  function renderTour(){
    try{return drawTour();}catch(error){guideFailure(error);}
  }
  function drawTour(){
    clearGuide();
    var page=currentPage(),step=stage(),target,title,copy,label,action,actionText;
    if((!step||step==='intro')&&page==='dashboard'){remember('browse');step='browse';}
    if(step==='browse'&&page==='dashboard'){
      title='1 / 6 · Your dashboard';
      copy='Every store you join or manage lives here. Open the Clearwater Sharks store to shop.';actionText='Open team store';
      target='a.ss-open-btn[href*="/collections/'+ADMIN+'"]';
      // The tour always opens the public demo team, even if dashboard cards
      // are still fading in. Preserve the private demo view on every visit.
      action=function(){location.assign(url('/collections/'+ADMIN));};
    }else if(step==='browse'&&page==='storefront'&&location.pathname==='/collections/'+ADMIN){
      title='2 / 6 · Shop as a parent';copy='Browse by garment type, tap color swatches or open a product. Dashboard returns to your stores.';actionText='Explore this product';
      var card='[data-ss-private-catalog] .product-grid__item:not([hidden]) a.ss-link-wrapper';
      var featured=card+'[href*="/products/bella-canvas-unisex-tri-blend-tee-24"]';
      target=visibleTarget(document.querySelector(featured))?featured:card+'[href*="/products/"]';
    }else if((step==='browse'||step==='back')&&page==='product'){
      remember('back');title='3 / 6 · Families order individually';
      copy='Explore the available garment options. Each family orders its own gear.';actionText='Open Admin Powers';
      target='variant-picker fieldset, variant-picker select';
      action=function(){location.assign(url('/pages/admin-powers?shop='+ADMIN));};
    }else if(step==='back'&&page==='dashboard'){
      title='4 / 6 · Manage your store';copy='Open Admin Powers to customize the store and add gear.';actionText='Open Admin Powers';
      target='a.ss-admin-btn[href*="'+ADMIN+'"]';
    }else if(step==='back'&&page==='admin'){
      remember('appearance');return renderTour();
    }else if(step==='appearance'&&page==='admin'){
      if(document.querySelector('#apPanelAppearance.active')){remember('appearance_edit');return renderTour();}
      title='4 / 6 · Make the store yours';copy='Store Appearance lets you change the theme, colors and logo entrance without rebuilding products.';actionText='Store Appearance';
      target='#apTabBtnAppearance';
      if(!document.querySelector(target)){remember('manage');return renderTour();}
    }else if(step==='appearance_edit'&&page==='admin'){
      title='4 / 6 · Try your own look';copy='Choose a theme, change colors or replay the logo. Save applies only to this demo.';
      label='Continue to Add Products';action=function(){remember('manage');document.querySelector('#apTabBtnAddProducts')?.click();renderTour();};
    }else if(step==='manage'&&page==='admin'){
      if(document.querySelector('#apPanelProducts.active')){
        title='4 / 6 · Add Products';copy='Choose Add Products to design new gear for your store.';actionText='Add Products';
        target='#apTabBtnAddProducts';
      }else if(document.querySelector('#apPanelAddProducts.active')){
        title='4 / 6 · Add Products';copy='Browse the garment categories. Let’s start with a Bella + Canvas tee.';actionText='Choose this shirt';
        var all=document.querySelector('#apBuilderCategoryNav [data-category="all"]');if(all&&all.getAttribute('aria-pressed')!=='true')all.click();
        var search=document.querySelector('#apBuilderSearch');if(search&&search.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}));}
        target='.ss-cat[data-ss-builder-id="bc3001"]';
        document.documentElement.classList.add('ss-tour-catalog');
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
        title='6 / 6 · Your product is ready';copy='See the shirt you just created in your team store.';
        label='View my finished store';action=function(){remember('finish');location.assign(url('/collections/'+ADMIN));};
      }else if(state.jobs.some(function(j){return j.state==='queued'||j.state==='running';})){
        title='6 / 6 · Building your gear';copy='We’re generating your product images. You can keep exploring.';
      }else if(state.jobs.some(function(j){return j.state==='failed';})){
        title='Your build did not finish';copy='Open Add Products to try again. Your existing demo gear is still here.';
        label='Try again';action=function(){remember('manage');document.querySelector('#apTabBtnAddProducts')?.click();renderTour();};
      }else{return offTrack();}
    }else if(step==='finish'&&page==='storefront'&&location.pathname==='/collections/'+ADMIN){
      title='Your shirt is ready to share';
      copy='Select Share store to see how families join. No invitations will be sent.';
      target='#psShareStoreBtn,#psShareStoreBtnMobile';actionText='Share Store';
    }else if(step==='sharing'&&page==='storefront'){
      title='One invite brings the team together';
      copy=shareCopy;
      label='Build my free store';action=function(){remember('done');location.assign(CREATE);};
    }else{if(step&&step!=='done')offTrack();return;}
    panel=element('aside','','ss-guide-result ss-tour-panel');panel.setAttribute('aria-label','Personal demo walkthrough');
    var heading=element('strong',title);panel.append(heading,element('p',copy));
    var controls=element('div','','ss-tour-actions');panel.append(controls);
    panel.classList.add('ss-tour-dock');
    document.documentElement.classList.add('ss-tour-active');
    if(target){
      targetSelector=target;guideTitle=title;guideCopy=copy;guideActionText=actionText;
      guideButton=element('button',actionText+' →','ss-guide-done');guideButton.type='button';
      guideButton.disabled=!action;guideButton.onclick=action||activateGuide;controls.append(guideButton);
    }
    if(label){var next=element('button',label,'ss-guide-done');next.type='button';next.onclick=action;controls.append(next);}
    var stop=element('button',step==='sharing'?'Keep exploring':'Skip tour','ss-tour-skip');stop.type='button';
    stop.onclick=function(){remember('done');clearGuide();};if(stage()!=='done')controls.append(stop);
    document.body.append(panel);placePointer();scheduleGuide();
  }
  function currentPage(){return location.pathname.indexOf('/products/')===0?'product':location.pathname.indexOf('/collections/')===0?'storefront':location.pathname==='/pages/admin-powers'?'admin':'dashboard';}
  function toolbar(){
    if(document.readyState !== 'loading')prepareDemo();
    var existing=document.querySelector('.ss-outreach-toolbar');
    if(existing){
      var restartButton=existing.querySelector('[data-ss-restart]');
      if(restartButton && document.readyState!=='loading')restartButton.disabled=false;
      return existing;
    }
    var nav=element('nav','','ss-outreach-toolbar');nav.setAttribute('aria-label','Demo navigation');
    var onDashboard=currentPage()==='dashboard';
    var home=element('a',onDashboard?'← Home':'← Dashboard','button button-secondary');
    home.href=onDashboard?'/':url('/pages/portal');
    if(onDashboard)home.dataset.outreachExit='true';
    var help=element('button','Restart tour','button button-secondary');help.type='button';help.dataset.ssRestart='';help.disabled=document.readyState==='loading';help.setAttribute('aria-label','Restart walkthrough');help.addEventListener('click',restart);
    var create=element('a','Build my store','button');create.href=CREATE;create.dataset.outreachExit='true';
    var guide=element('a','Exit tour','button button-secondary');
    guide.href=back;guide.dataset.outreachExit='true';
    if(browse){
      home.textContent=back==='/'?'← Home':'← Exit demo';home.href=back;home.dataset.outreachExit='true';
      nav.append(home,element('span','Sample store','ss-demo-label'),create);document.body.prepend(nav);return nav;
    }
    if(onDashboard) nav.append(guide,help,create);
    else nav.append(home,guide,help,create);document.body.prepend(nav);return nav;
  }
  // Reserve the final navigation height before the page can paint.
  // Walkthrough controls still wait for session readiness.
  document.addEventListener('ss:demo-body',toolbar,{once:true});
  async function start(){
    if(swim){
      await domReady;
      toolbar();
      document.documentElement.classList.remove('ss-outreach-pending');
      return;
    }
    // Old shared links may include a fragment. Admission only uses the plain link.
    if(new URLSearchParams(location.hash.slice(1)).has('invite'))history.replaceState(null,'',location.pathname+location.search);
    try{auth=JSON.parse(localStorage.getItem(KEY)||'null');}catch(_){auth=null;}
    if(auth&&auth.expires*1000<=Date.now()){auth=null;localStorage.removeItem(KEY);}
    if(!auth){
      var r=await fetch(BASE+'/outreach/theme/session',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:'{}'});
      var data=await r.json();if(!r.ok)throw Error(data.detail||'The demo could not be opened. Please try again.');
      auth=data;localStorage.setItem(KEY,JSON.stringify(auth));
    }
    if(!auth)throw Error('Please reopen the demo link.');
    // Both reads use the session credential and can run during HTML parsing.
    var initial=await Promise.all([refresh(),currentPage()==='dashboard'?null:api('catalog')]);
    catalog=initial[1];demo.catalog=catalog;
    await domReady;toolbar();
    document.documentElement.classList.remove('ss-outreach-pending');
    if(browse)return demo;
    // The public homepage is the welcome screen. The booth keeps its own cover.
    if(Array.isArray(state.tutorials)&&!state.tutorials.includes('welcome')){
      api('tutorials/welcome',{method:'POST'}).then(function(){if(!state.tutorials.includes('welcome'))state.tutorials.push('welcome');}).catch(function(){});
    }
    var entry=new URL(location.href);
    var walkthrough=entry.searchParams.get('walkthrough');
    if(walkthrough==='restart')remember('intro');
    else if(walkthrough==='store'&&currentPage()==='storefront'&&location.pathname==='/collections/'+ADMIN)remember('browse');
    if(walkthrough==='restart'||walkthrough==='store'||entry.searchParams.has('cover')){
      entry.searchParams.delete('walkthrough');entry.searchParams.delete('cover');history.replaceState(history.state,'',entry);
    }
    renderTour();
    // Observe only visibility/overlay changes, not guide DOM itself.
    var guideObserver=new MutationObserver(function(records){if(records.some(function(r){return r.target.matches?.('.ss-overlay,#apPanelAddProducts,#apPanelProducts,.product-grid__item')||r.type==='childList'&&Array.from(r.addedNodes).some(function(n){return n.nodeType===1&&(n.matches?.('.ss-cat,.product-grid__item,.ss-overlay')||n.querySelector?.('.ss-cat,.product-grid__item,.ss-overlay'));});}))scheduleGuide();});
    guideObserver.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-hidden']});
    document.addEventListener('click',function(){setTimeout(scheduleGuide,80);},true);
    document.addEventListener('ss:outreach-state',scheduleGuide);
    window.addEventListener('pageshow',function(event){if(event.persisted)renderTour();});
    if(currentPage()==='admin'){
      var lastBuildState='';
      var tabs=document.querySelector('#apPanelAddProducts');
      if(tabs)new MutationObserver(function(){if(stage()==='manage')renderTour();}).observe(tabs,{attributes:true,attributeFilter:['class']});
      var appearance=document.querySelector('#apPanelAppearance');
      if(appearance)new MutationObserver(function(){if(stage()==='appearance'&&appearance.classList.contains('active'))renderTour();}).observe(appearance,{attributes:true,attributeFilter:['class']});
      document.querySelector('#apTabBtnAddProducts')?.addEventListener('click',function(){if(stage()==='appearance'||stage()==='appearance_edit'){remember('manage');setTimeout(renderTour,0);}});
      document.addEventListener('ss:outreach-state',function(){if(stage()==='building'){
          var ids=state.products.map(function(p){return [p.id,p.hidden];});
          var signature=JSON.stringify([ids,state.jobs.map(function(j){return [j.id,j.state];})]);
          if(signature!==lastBuildState){lastBuildState=signature;renderTour();}
        }});
    }
    setTimeout(poll,pollDelay());
    return demo;
  }
  function pollDelay(){
    return state.jobs.some(function(job){return job.state==='running'||job.state==='queued';})||stage()==='building'?5000:30000;
  }
  async function poll(){
    try {if(!document.hidden){await refresh();document.dispatchEvent(new CustomEvent('ss:outreach-state',{detail:state}));}}
    catch(error){show('Your demo session',error.message);}
    finally {if(auth&&auth.expires*1000>Date.now())setTimeout(poll,pollDelay());}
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
  document.addEventListener('submit',function(e){
    e.preventDefault();e.stopImmediatePropagation();
    if(currentPage()==='product' && e.target.matches('form[action*="/cart/add"],form[data-type="add-to-cart-form"]'))sampleOrder();
    else restricted();
  },true);
  document.addEventListener('click',function(e){
    var node=e.target.closest('a,button,[role="button"]');if(!node)return;

    if(node.matches('#apBtnShareStore,#psShareStoreBtn,#psShareStoreBtnMobile,[data-ss-share],.ss-share-btn')){
      e.preventDefault();e.stopImmediatePropagation();
      if(stage()==='finish'){remember('sharing');renderTour();}
      else show('Share your private store',shareCopy);
      return;
    }
    var denied=node.matches('[data-outreach-restricted],.ss-leave-btn,#apFrLaunchBtn,#apBtnSleepStore,#apBtnWakeStore,#apBtnNukeStore,#apNukeBtn,#apNukeDestroy,#apBtnSaveSettings,#apBtnChangeLogo,.ap-edit-placement-btn,[name="add"],[type="submit"],.shopify-payment-button__button')||node.closest('#apPanelMembers,#apPanelSettings,#apPanelDanger')&&!node.matches('.ap-main-tab-btn');
    if(denied){
      e.preventDefault();e.stopImmediatePropagation();
      if(currentPage()==='product' && node.matches('[name="add"],.add-to-cart-button[data-outreach-restricted],.shopify-payment-button__button,[type="submit"]'))sampleOrder();
      else restricted();
      return;
    }
    if(node.tagName==='A'){
      var target=new URL(node.href,location.origin);
      if(target.origin===location.origin && target.pathname===location.pathname && target.hash && target.search===location.search)return;
      if(browse && target.origin===location.origin && /^\/(products|collections)\//.test(target.pathname))target.searchParams.set('demo','browse');
      if(swim && target.origin===location.origin && target.pathname==='/')return;
      if(node.dataset.outreachExit||target.origin===location.origin&&(target.pathname===CREATE||target.pathname==='/pages/private-storefronts'))return;
      if(target.origin!==location.origin){e.preventDefault();e.stopImmediatePropagation();restricted();return;}
      if(target.pathname==='/pages/portal'||target.pathname==='/pages/admin-powers'||target.pathname.indexOf('/collections/')===0||target.pathname.indexOf('/products/')===0){
        target.searchParams.set('view','outreach');node.href=target.pathname+target.search+target.hash;
      }else if(target.pathname!==location.pathname||!target.hash){e.preventDefault();e.stopImmediatePropagation();restricted();}
    }
  },true);
  var demo=window.SSOutreach={api:api,image:image,refresh:refresh,restricted:restricted,show:show,url:url,productUrl:productUrl,openBuilder:openBuilder,admin:ADMIN,element:element};
  demo.ready=start().catch(async function(error){await domReady;toolbar();var opening=document.querySelector('[data-outreach-opening]');if(opening){opening.querySelector('strong').textContent='Could not open the demo';opening.querySelector('p').textContent='Please retry or return to the homepage.';opening.querySelector('[data-outreach-retry]').hidden=false;}show('Your Stella & Sage demo',error.message);throw error;});
  demo.ready.catch(function(){});
})();
