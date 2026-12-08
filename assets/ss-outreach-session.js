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
  async function tip(page,replay){
    var progressKey=page==='product'?'storefront':page;
    if(!state||(!replay&&state.tutorials.includes(progressKey)))return;
    var adding=page==='admin' && document.querySelector('#apPanelAddProducts.active');
    var otherTab=page==='admin' && document.querySelector('.ap-main-panel.active:not(#apPanelProducts):not(#apPanelAddProducts)');
    var target=page==='dashboard'?'a.ss-admin-btn':adding?'.ss-cat[data-ss-builder-id="bc3001"]':otherTab?'#apTabBtnAddProducts':page==='admin'?'[data-ap-open-tab="apTabBtnAddProducts"]':null;
    var tips={
      dashboard:['Run the Clearwater Sharks store','Imagine this is your team. Let’s make a shirt a parent would love to wear on meet day.',[
        ['Start with Admin','Tap Admin on the Clearwater Sharks card. You can design a shirt there and see it in your own demo shop.'],
        ['Just browsing?','Shop Store opens the team shop the way a parent would see it.']]],
      admin:adding?['Pick your first tee','Try the Bella + Canvas 3001 for a classic team shirt.',[
        ['Tap the garment card','Its details open first, with the price and available options.'],
        ['Open the designer','Tap Customize this product at the bottom of the details.']]]:
        ['Add a shirt for your team','The Sharks already have a lineup. Add one piece of your own to see how it works.',[
        ['Open the garment choices',otherTab?'Tap Add Products to see the available garments.':'Tap + Add product to open the garment choices.'],
        ['Try the classic tee','Tap the Bella + Canvas 3001 card to see its details, then tap Customize this product.']]],
      storefront:['Take a look around the store','This is the team shop your members would open from their dashboard.',[
        ['Open an item','Tap a product photo to explore its colors, sizes and price.'],
        ['How ordering works','In your real store, each person orders their own gear. Stella & Sage prints it and ships it to them.']]],
      product:['Try the fit and colors','This is where a team member chooses their gear.',[
        ['Preview a color','Tap a color swatch to see the garment, then select a size.'],
        ['Personalize supported items','If this design offers a name or number, try those options here. Checkout is available in your real store.']]]
    };
    if(!tips[page] || document.querySelector('.ss-demo-guide[open]'))return;
    var guide=tips[page], opener=document.activeElement;
    var card=element('dialog','','ss-demo-guide');
    card.setAttribute('aria-labelledby','ssGuideTitle');
    var close=element('button','×','ss-guide-x');close.type='button';close.setAttribute('aria-label','Close');
    var title=element('h2',guide[0]);title.id='ssGuideTitle';title.tabIndex=-1;title.autofocus=true;
    card.append(element('p','Stella & Sage  /  Demo guide','ss-guide-brand'),close,title,element('p',guide[1],'ss-guide-intro'));
    guide[2].forEach(function(step){
      var row=element('div','','ss-guide-row');row.append(element('strong',step[0]),element('p',step[1]));card.append(row);
    });
    var done=element('button',target?'Show me where':'Got it','ss-guide-done');done.type='button';card.append(done);
    close.onclick=function(){card.close();};
    done.onclick=function(){card.close(target?'point':'');};
    card.addEventListener('click',function(e){
      var r=card.getBoundingClientRect();
      if(e.target===card&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))card.close();
    });
    card.addEventListener('close',function(){card.remove();
      var next=card.returnValue==='point' && document.querySelector(target);
      if(next && next.getClientRects().length){
        next.scrollIntoView({block:'center'});next.focus({preventScroll:true});
        next.classList.add('ss-guide-point');setTimeout(function(){next.classList.remove('ss-guide-point');},6500);
        return;
      }
      if(opener&&opener.isConnected)opener.focus({preventScroll:true});},{once:true});
    document.body.append(card);card.showModal();title.focus({preventScroll:true});
    if(!state.tutorials.includes(progressKey)){await api('tutorials/'+progressKey,{method:'POST'});state.tutorials.push(progressKey);}
  }
  function currentPage(){return location.pathname.indexOf('/products/')===0?'product':location.pathname.indexOf('/collections/')===0?'storefront':location.pathname==='/pages/admin-powers'?'admin':'dashboard';}
  function toolbar(){
    var nav=element('nav','','ss-outreach-toolbar');nav.setAttribute('aria-label','Demo navigation');
    var onDashboard=currentPage()==='dashboard';
    var home=element('a',onDashboard?'← Demo home':'← Dashboard','button button-secondary');
    home.href=url('/pages/portal')+(onDashboard?'&cover=1':'');
    var help=element('button','Demo guide','button button-secondary');help.type='button';help.addEventListener('click',function(){tip(currentPage(),true);});
    var create=element('a','Build my own store','button');create.href=CREATE;create.dataset.outreachExit='true';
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
    if(currentPage()==='admin'){
      var intro=document.querySelector('#apPanelAddProducts .ap-panel-head p');
      if(intro)intro.textContent='Start with the Bella + Canvas 3001 tee. Tap its card, then Customize this product.';
      var productsPanel=document.getElementById('apPanelProducts');
      if(productsPanel){
        var result=element('aside','','ss-guide-result');result.hidden=true;
        productsPanel.prepend(result);
        var copy=element('span','');copy.setAttribute('role','status');
        var shop=element('a','See my shirt');result.append(copy,shop);
        function updateResult(){
          var visible=state.products.filter(function(p){return !p.hidden;});
          var running=state.jobs.some(function(j){return j.state==='running'||j.state==='queued';});
          var message=running?'Your new gear is being made. This page updates when it’s ready.':
            visible.length===1?'Your product is ready. Take a look in your private shop.':visible.length?'Your gear is ready in your private shop.':'';
          result.hidden=!message;if(copy.textContent!==message)copy.textContent=message;
          shop.hidden=running||!visible.length;
          if(!shop.hidden){
            shop.href=visible.length===1?productUrl(visible[0]):url('/collections/'+ADMIN);
            shop.textContent=visible.length===1?'See my product':'Shop Store';
          }
        }
        updateResult();document.addEventListener('ss:outreach-state',updateResult);
      }
    }
    tip(currentPage());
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
    form.action=BASE+'/outreach/theme/handoff';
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
  var demo=window.SSOutreach={api:api,image:image,refresh:refresh,restricted:restricted,show:show,tip:tip,url:url,productUrl:productUrl,openBuilder:openBuilder,admin:ADMIN,element:element};
  demo.ready=start().catch(async function(error){await domReady;toolbar();show('Your Stella & Sage demo',error.message);throw error;});
  demo.ready.catch(function(){});
})();
