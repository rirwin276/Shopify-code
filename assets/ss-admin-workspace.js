/* UI-only enhancements. Product writes remain in the existing admin controller. */
(function () {
  'use strict';
  var root = document.querySelector('.ap-workspace');
  if (!root) return;
  var products = root.querySelector('#apProductsAllContainer');
  var search = root.querySelector('#apProductSearch');
  var result = root.querySelector('#apProductResults');
  var empty = root.querySelector('#apFilterEmpty');
  var selected = 'all';
  var detail, detailRow, detailTrigger;

  function rows() { return products ? Array.from(products.querySelectorAll('.ap-product-row')) : []; }
  function title(row) { var node = row.querySelector('.ap-product-title'); return node ? (node.dataset.ssFullTitle || node.textContent).trim() : 'Store product'; }
  // Keep all writes, permissions, build placeholders and confirmations in the original controller.
  function organize(){
    const get = selector => root.querySelector(selector);
    const panel = get('#apPanelProducts'), toolbar = get('.ap-product-toolbar');
    if (!panel || !toolbar || !search || !products || !root.matches('.ap-workspace-v3:not(.ap-wrap--prospect-demo)')) return;
    root.classList.add('ap-organized');
    const storeName = get('.ap-hero-info h1')?.textContent.trim() || '';
    get('.ap-hero-info')?.insertAdjacentHTML('afterbegin','<span class="ao-kicker">Admin powers</span>');
    if(location.hash==='#share'){
      const share=get('#apBtnShareStore');
      if(share && !share.disabled){
        share.click();
        if(get('#apShareOverlay.open')){
          get('#apShareClose')?.focus({preventScroll:true});
          history.replaceState(history.state,'',location.pathname+location.search);
        }
      }
    }
    const nav = get('.ap-main-tabs-wrap');
    nav?.insertAdjacentHTML('afterbegin','<span class="ao-caption">Manage store</span>');
    const tabs = get('.ap-main-tabs');
    if (tabs) {
      const appearance = get('#apTabBtnAppearance .ap-tab-label');
      if (appearance) appearance.textContent='Store design';
      const add = get('#apTabBtnAddProducts .ap-tab-label');
      if (add) add.textContent='Add products';
    }
    // Keep the existing buttons and anchors so launch links, permissions and uploads still work.
    const settings = get('#apPanelSettings'), identity = get('.ap-identity');
    if (settings && identity){
      const heading = (node, text) => {
        const h = document.createElement('h3'); h.className='ao-group'; h.textContent=text; node.before(h);
      };
      heading(identity,'Name & logo');
      const library = get('.ap-settings-library');
      if (library) heading(library,'Artwork libraries');
      const quick = get('[data-qb-settings]');
      if (quick) quick.insertAdjacentHTML('afterbegin','<h3 class="ao-group">Quick Build</h3>');
      const advanced=get('.ap-v3-advanced');
      if (advanced) {
        advanced.querySelector('summary').textContent='Sleep, wake or delete store';
        advanced.insertAdjacentHTML('beforebegin','<div class="ao-links"><h3 class="ao-group">More store settings</h3><button type="button" data-ap-open-tab="apTabBtnAppearance">Storefront design <span>Colors & layout →</span></button><button type="button" data-ap-open-tab="apTabBtnMembers">Member access <span>Invites & roles →</span></button><button type="button" data-ap-open-tab="apTabBtnMessages">Messages <span>Welcome & updates →</span></button></div>');
      }
    }
    // Put access changes ahead of the optional marketing kit.
    const kit = get('[data-ss-launch-kit]'), memberStatus=get('#apStatusMembers');
    if (kit && memberStatus) memberStatus.after(kit);
    const addHeading=get('#apPanelAddProducts > h2');
    if(addHeading){addHeading.className='ao-heading';addHeading.textContent='Add products'}
    get('#apPanelAppearance')?.insertAdjacentHTML('afterbegin','<h2 class="ao-heading">Storefront design</h2>');
    const catalog=get('.ap-catalog-tools'), controls=get('#apCatalogFilters');
    if(catalog && controls){
      catalog.prepend(controls);
      const guide=get('#apPrintGuideOpen');
      if(guide && addHeading){
        const head=document.createElement('div');
        head.className='ao-shop-head';addHeading.before(head);head.append(addHeading,guide);
        guide.textContent='Printing guide';guide.className='ao-guide';
      }
      const find=get('#apBuilderSearch');
      find.placeholder='Search by item, brand or model';
      controls.insertAdjacentHTML('beforeend','<select id="aoSortCatalog" aria-label="Sort products"><option value="">Recommended</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="name">Name A–Z</option></select>');
      const count=get('#apBuilderProductCount'), section=get('#apCustomBuildersSection');
      count.classList.remove('ap-visually-hidden');
      const tools=document.createElement('div');
      tools.className='ao-results';
      tools.innerHTML='<button type="button" id="aoClearCatalog" hidden>Reset</button>';
      tools.prepend(count);
      get('#apCustomBuildersContainer').before(tools);
      section.classList.add('ao-browse');
      window.dispatchEvent(new Event('ss:organizer-ready'));
    }
    search.placeholder='Search products';
    const icons = {
      grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
      list:'M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12',
      filters:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',
      find:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM15 15l6 6'
    };
    const icon = key => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
    toolbar.querySelector('.ap-product-search').insertAdjacentHTML('afterbegin',icon('find'));
    toolbar.insertAdjacentHTML('beforeend','<button type="button" id="aoFilter" aria-expanded="false" aria-controls="aoOptions">'+icon('filters')+'<span>Filters</span></button>'+
      '<div class="ao-views" role="group" aria-label="Product view">'+['grid','list'].map(v=>'<button type="button" data-view="'+v+'" aria-label="'+v+' view" title="'+v+' view">'+icon(v)+'</button>').join('')+'</div>');
    toolbar.insertAdjacentHTML('afterend','<div id="aoOptions" hidden>'+
      '<label>Product type<select id="aoType"><option value="">All types</option></select></label>'+
      '<label>Fit<select id="aoFit"><option value="">All fits</option><option>Men’s</option><option>Women’s</option><option>Unisex</option><option>Kids’</option><option>Youth</option></select></label>'+
      '<label>Design<select id="aoDesign"><option value="">All designs</option><option value="allover">All-over print</option><option value="names">Personalized</option><option value="both">Front &amp; back</option></select></label>'+
      '<label>Sort this view<select id="aoOrder"><option value="">Default order</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option><option value="type">Product type</option></select></label>'+
      '<p>Sorting only changes your view. Pin products to show them first in the store.</p></div>'+
      '<div class="ao-summary" hidden><button type="button">Clear filters</button></div>');
    const fit=get('#aoFit'), type=get('#aoType'), design=get('#aoDesign'), order=get('#aoOrder'), options=get('#aoOptions'), toggle=get('#aoFilter');
    const summary=get('.ao-summary');
    const source=document.createElement('select');
    source.id='aoSource';
    source.setAttribute('aria-label','Product collection');
    source.innerHTML='<option value="">All products</option><option value="premade">Premade</option><option value="custom">Custom builds</option>';
    const browse=document.createElement('div');
    browse.className='ao-browse-products';
    toolbar.after(browse);
    type.setAttribute('aria-label','Product type');
    const typeLabel=type.parentElement;
    browse.append(source,type);
    typeLabel.remove();
    source.onchange=type.onchange=run;
    summary.prepend(result); result.classList.remove('ap-visually-hidden');
    toggle.onclick=()=>{options.hidden=!options.hidden;toggle.setAttribute('aria-expanded',String(!options.hidden))};
    function view(mode){
      panel.dataset.layout=mode==='list'?'list':'grid';
      toolbar.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===panel.dataset.layout)));
    }
    try{view(localStorage.getItem('ss-admin-layout'))}catch(e){view('grid')}
    toolbar.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
      view(b.dataset.view);try{localStorage.setItem('ss-admin-layout',b.dataset.view)}catch(e){}
    });
    const groups=[
      ['Hoodies',/\b(hoodie|hooded|pullover)\b/i],['Sweatshirts',/sweatshirt|crewneck/i],
      ['Headwear',/\b(hat|cap|beanie|visor|snapback|trucker|headband)\b/i],
      ['Outerwear',/jacket|windbreaker|vest/i],['Tanks',/\btank\b/i],['Polos',/\bpolo\b/i],
      ['Long sleeves',/long[ -]?sleeve/i],['T-shirts',/\b(tees?|t[ -]?shirts?|shirt)\b/i],
      ['Bottoms',/shorts|pants|leggings|trunks|joggers/i],['Bags',/bag|tote|backpack/i],
      ['Blankets',/blanket/i]
    ];
    const original=new WeakMap();
    let serial=0, previousTypes='';
    const clean=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[-–—]/g,' ').trim();
    const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
    function run(){
      const counts={all:0,live:0,hidden:0,pinned:0}, types=new Set();
      const terms=clean(search.value).replace(/\bt shirts?\b|\btshirts?\b|\btees?\b/g,'shirt').split(/\s+/);
      const items=rows().map(row=>{
        const full=title(row);
        const name=storeName && full.startsWith(storeName+' ')?full.slice(storeName.length+1):full;
        const cut=clean(name);
        const audience=/\b(youth|junior)\b/.test(cut)?'Youth':/\b(kids?|toddler|children|baby)\b/.test(cut)?'Kids’':
          /\bwomen(s)?\b/.test(cut)?'Women’s':/\bmen(s)?\b/.test(cut)?'Men’s':/\bunisex\b/.test(cut)?'Unisex':'';
        const family=groups.find(g=>g[1].test(name))?.[0] || 'Other';
        types.add(family);
        if(!original.has(row)){
          original.set(row,serial++);
          const bar=row.querySelector('.ap-product-row__actions');
          // Older listings may have no editor. Keep removal behind the same disclosure.
          if(bar && !bar.querySelector('.ap-product-actions') && bar.querySelector('.ap-btn--danger-sm')){
            const trigger=document.createElement('button'), menu=document.createElement('div');
            trigger.type='button';trigger.className='ap-more-actions';trigger.textContent='•••';
            trigger.setAttribute('aria-label','More actions for '+full);
            menu.className='ap-product-actions';
            menu.append(...bar.querySelectorAll('.ap-btn--pin-sm,.ap-btn--outline-sm,.ap-btn--danger-sm'));
            function expand(open){menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open))}
            expand(false);
            trigger.onclick=()=>expand(menu.hidden);
            bar.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){expand(false);trigger.focus()}});
            const preview=row.querySelector('.ap-product-preview-trigger');
            if(preview){
              const button=document.createElement('button');
              button.type='button';button.textContent='Preview';button.className='ao-preview';
              button.onclick=()=>openDetail(row,button);bar.append(button);
            }
            bar.classList.add('ap-has-more');bar.append(trigger,menu);
          }
          const more=row.querySelector('.ap-product-actions');
          if(more){
            const pin=more.querySelector('.ap-btn--pin-sm'), hide=more.querySelector('.ap-btn--outline-sm');
            if(pin && hide){
              const quick=document.createElement('div');quick.className='ao-actions';
              quick.append(pin,hide);more.closest('.ap-product-row__actions').before(quick);
            }
          }
        }
        const pin=row.querySelector('.ap-btn--pin-sm'), hide=row.querySelector('.ap-btn--outline-sm[data-hidden]');
        const pinned=!!pin?.classList.contains('is-pinned'), hidden=row.dataset.hidden==='true';
        if(pin)pin.setAttribute('aria-label',(pinned?'Unpin ':'Pin ')+full);
        if(hide)hide.setAttribute('aria-label',(hidden?'Show ':'Hide ')+full);
        const badges=row.querySelector('.ap-product-badges');
        const label=badges?.querySelector('.ap-product-badge--includes')?.textContent||'';
        const custom=row.dataset.productSource==='custom'||!!badges?.querySelector('.ap-product-badge:not(.ap-product-badge--includes)');
        const allOver=/^aop/i.test(row.dataset.catalogModel||'')||/\ball ?over\b|\baop\b/.test(cut);
        const text=clean(full+' '+family+' '+label+' '+(row.dataset.catalogModel||'')+(allOver?' all over print aop':'')+(custom?' custom':''));
        const namePrint=/name|personaliz/i.test(label);
        const eligible=(!source.value||source.value===(custom?'custom':'premade'))&&(!fit.value||fit.value===audience)&&terms.every(t=>['men','mens'].includes(t)?/\bmens?\b/.test(text):t==='shirt'?/\b(?:t ?shirts?|shirts?|tees?)\b/.test(text):text.includes(t)) && (!type.value||type.value===family) &&
          (!design.value||design.value==='allover'&&allOver||design.value==='names'&&namePrint||design.value==='both'&&(/front/i.test(label)||namePrint));
        if(eligible){counts.all++;counts[hidden?'hidden':'live']++;if(pinned)counts.pinned++}
        const show=eligible&&(selected==='all'||(selected==='pinned'?pinned:selected===(hidden?'hidden':'live')));
        if(row.hidden===show)row.hidden=!show;
        return {row,name,family};
      });
      if(type.value&&!types.has(type.value)&&items.length){type.value='';return run()}
      const names=Array.from(types).sort(), key=names.join('|');
      if(key!==previousTypes){
        previousTypes=key;const value=type.value;
        type.replaceChildren(new Option('All types',''),...names.map(n=>new Option(n,n)));type.value=value;
      }
      const sorted=items.slice().sort((a,b)=>{
        if(order.value==='type'){const diff=collator.compare(a.family,b.family);if(diff)return diff}
        if(order.value){const diff=collator.compare(a.name,b.name);if(diff)return order.value==='za'?-diff:diff}
        return original.get(a.row)-original.get(b.row);
      });
      if(sorted.some((item,i)=>item!==items[i]))sorted.forEach(item=>products.append(item.row));
      toolbar.querySelectorAll('[data-ap-filter]').forEach(b=>{
        let num=b.querySelector('span');if(!num){num=document.createElement('span');b.append(num)}
        num.textContent=counts[b.dataset.apFilter];
      });
      const filters=[fit.value,design.value,order.value].filter(Boolean).length;
      toggle.querySelector('span').textContent=filters?'Filters ('+filters+')':'Filters';
      summary.hidden=!source.value&&!type.value&&!filters&&!search.value.trim()&&selected==='all';
      const applied=[source,type,fit,design,order].filter(el=>el.value).map(el=>el.selectedOptions[0].textContent);
      const msg=counts[selected]+' of '+items.length+' products'+(applied.length?' · '+applied.join(' · '):'');
      if(result.textContent!==msg)result.textContent=msg;
      empty.hidden=!items.length||counts[selected]>0;
    }
    options.addEventListener('change',run);
    const clear=get('[data-ap-clear-products]');
    clear.addEventListener('click',()=>{source.value=fit.value=type.value=design.value=order.value=''});
    summary.querySelector('button').onclick=()=>clear.click();
    // Show feedback near the viewport even when the catalog is long.
    const status=get('#apStatusProducts');
    if(status){
      let timer;
      new MutationObserver(()=>{
        clearTimeout(timer);
        status.classList.toggle('ao-notice',!!status.textContent.trim()&&!status.querySelector('button'));
        timer=setTimeout(()=>status.classList.remove('ao-notice'),4500);
      }).observe(status,{childList:true,subtree:true,characterData:true});
    }
    return run;
  }
  const organizedFilter=organize();

  function filter() {
    if(organizedFilter)return organizedFilter();
    var list = rows(), visible = 0, term = String(search && search.value || '').trim().toLowerCase();
    list.forEach(function (row) {
      var hidden = row.dataset.hidden === 'true';
      var pinned = !!row.querySelector('.ap-btn--pin-sm.is-pinned');
      var matches = (!term || title(row).toLowerCase().includes(term)) &&
        (selected === 'all' || selected === 'live' && !hidden || selected === 'hidden' && hidden || selected === 'pinned' && pinned);
      row.hidden = !matches;
      if (matches) visible++;
    });
    var summary = list.length ? visible + ' of ' + list.length + ' products' : '';
    if (result && result.textContent !== summary) result.textContent = summary;
    if (empty) empty.hidden = !list.length || visible > 0;
  }

  function closeDetail() { if (detail && detail.open) detail.close(); }
  function openDetail(row, trigger) {
    if (!detail) {
      detail = document.createElement('dialog');
      detail.className = 'ap-detail-dialog';
      detail.setAttribute('aria-labelledby', 'apDetailTitle');
      detail.innerHTML = '<button class="ap-detail-close" type="button" aria-label="Close product preview">×</button>' +
        '<div class="ap-detail-layout"><img class="ap-detail-image" alt=""><div class="ap-detail-copy">' +
        '<span class="ap-detail-eyebrow">Your store · product preview</span><h2 id="apDetailTitle"></h2>' +
        '<p data-ap-detail-state></p><p data-ap-edit-help></p>' +
        '<button type="button" class="ap-detail-edit">Edit product</button></div></div>';
      document.body.appendChild(detail);
      detail.querySelector('.ap-detail-close').addEventListener('click', closeDetail);
      detail.addEventListener('click', function (event) { if (event.target === detail) { var bounds = detail.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDetail(); } });
      detail.addEventListener('close', function () { document.body.classList.remove('ap-product-detail-open'); if (detailTrigger && detailTrigger.isConnected && !document.body.classList.contains('ap-editor-open')) detailTrigger.focus({preventScroll:true}); });
      detail.querySelector('.ap-detail-edit').addEventListener('click', function () {
        // A silent product refresh may replace the original row while the
        // preview is open. Resolve the current row before invoking its editor.
        var current = rows().find(function (item) { return item.dataset.productHandle && item.dataset.productHandle === detailRow.dataset.productHandle; }) || detailRow;
        var editor = current.querySelector('.ap-edit-placement-btn');
        closeDetail();
        if (editor && editor.isConnected && !editor.disabled) editor.click();
      });
    }
    detailRow = row; detailTrigger = trigger;
    var original = row.querySelector('img.ap-product-thumb');
    var picture = detail.querySelector('.ap-detail-image');
    if (original) { picture.removeAttribute('src'); picture.src = original.currentSrc || original.src; picture.alt = title(row); picture.hidden = false; }
    else { picture.removeAttribute('src'); picture.hidden = true; }
    detail.querySelector('h2').textContent = title(row);
    detail.querySelector('[data-ap-detail-state]').textContent = row.dataset.hidden === 'true' ? 'Hidden from your storefront.' : 'Visible in your storefront.';
    var editor = row.querySelector('.ap-edit-placement-btn');
    var redesign = editor && editor.dataset.redesign === 'true';
    detail.querySelector('[data-ap-edit-help]').textContent = redesign
      ? 'Edit the saved design. Selecting Replace product deletes the current listing and builds its replacement.'
      : 'Use the editor to adjust artwork, placement, and available colors. Use the product card to pin an item or change its visibility.';
    detail.querySelector('.ap-detail-edit').disabled = !editor || editor.disabled;
    detail.querySelector('.ap-detail-edit').textContent = (window.SSAP || {}).isProspectDemo ? 'Editing unlocks after claim' : editor ? 'Edit product' : 'Editor unavailable';
    if ((window.SSAP || {}).isProspectDemo) detail.querySelector('[data-ap-detail-state]').textContent = 'Preview product · claim the store to manage it.';
    if (typeof detail.showModal === 'function') { detail.showModal(); document.body.classList.add('ap-product-detail-open'); }
  }

  function enhance() {
    rows().forEach(function (row) {
      var image = row.querySelector('.ap-product-thumb');
      if (!image || image.closest('.ap-product-preview-trigger')) return;
      var button = document.createElement('button');
      button.type = 'button'; button.className = 'ap-product-preview-trigger';
      button.setAttribute('aria-label', 'Preview ' + title(row));
      image.parentNode.insertBefore(button, image); button.appendChild(image);
      button.addEventListener('click', function () { openDetail(row, button); });
    });
    filter();
  }
  // Use one preview target for both the thumbnail and the product name.
  if(products) products.addEventListener('click',function(e){
    if(e.target.closest('a,button,input,select,label,summary,[role="button"]'))return;
    const row=e.target.closest('.ap-product-row');
    if(!row || e.target.closest('.ap-product-row__actions,.ao-actions'))return;
    const preview=row.querySelector('.ap-product-preview-trigger');
    if(preview)openDetail(row,preview);
  });
  if (search) search.addEventListener('input', filter);
  root.querySelectorAll('[data-ap-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      selected = button.dataset.apFilter;
      root.querySelectorAll('[data-ap-filter]').forEach(function (other) { other.setAttribute('aria-pressed', String(other === button)); });
      filter();
    });
  });
  var clear = root.querySelector('[data-ap-clear-products]');
  if (clear) clear.addEventListener('click', function () {
    search.value = '';
    root.querySelector('[data-ap-filter="all"]').click();
    search.focus();
  });
  root.querySelectorAll('[data-ap-open-tab]').forEach(function (button) {
    button.addEventListener('click', function () { var tab = document.getElementById(button.dataset.apOpenTab); if (tab) { tab.click(); tab.focus({preventScroll:true}); } });
  });
  root.addEventListener('click',function(e){
    root.querySelectorAll('.ap-more-actions[aria-expanded="true"]').forEach(function(btn){
      if(!btn.closest('.ap-product-row__actions')?.contains(e.target))btn.click();
    });
  },true);
  var tabs = Array.from(root.querySelectorAll('.ap-main-tab-btn'));
  var nav = root.querySelector('.ap-main-tabs-wrap');
  var isV3 = root.classList.contains('ap-workspace-v3');
  var scrollFrame = 0;
  function syncTabs() { tabs.forEach(function (tab) { tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1; }); }

  // Scroll only for an explicit tab selection, not for background product refreshes.
  // On phones the two-row navigation sticks below the site header. Reserve its
  // measured height rather than guessing an offset based on one phone.
  function revealPanel(tab) {
    if (!isV3 || !nav) return;
    window.cancelAnimationFrame(scrollFrame);
    scrollFrame = window.requestAnimationFrame(function () {
      var panel = document.getElementById(tab.getAttribute('data-main-tab'));
      if (!panel || !panel.classList.contains('active') || !panel.getClientRects().length) return;
      var guided = document.documentElement.classList.contains('ss-tour-active');
      // In the guided Add Products step the tour owns scrolling to the garment,
      // rather than competing with a smooth scroll to the top of the panel.
      if (guided && panel.id === 'apPanelAddProducts') return;
      var style = window.getComputedStyle(nav);
      var top = Math.max(0, parseFloat(style.top) || 0);
      var mobile = window.matchMedia('(max-width:850px)').matches;
      var clearance = top + (mobile ? nav.getBoundingClientRect().height : 0) + 12;
      var panelTop = panel.getBoundingClientRect().top;
      // Keep the selected panel in view even when the previous tab was long.
      if (Math.abs(panelTop - clearance) < 14) return;
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var destination = Math.max(0, Math.min(maxScroll, window.scrollY + panelTop - clearance));
      window.scrollTo({top: destination, left: 0, behavior: guided || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { window.setTimeout(syncTabs, 0); revealPanel(tab); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        const direction=['ArrowLeft','ArrowUp','End'].includes(event.key)?-1:1;
        for(let i=0;i<tabs.length;i++,next=(next+direction+tabs.length)%tabs.length){
          if(tabs[next].disabled||!tabs[next].getClientRects().length)continue;
          tabs[next].click();tabs[next].focus({preventScroll:true});break;
        }
      }
    });
  });
  // Observe only state that the product controller owns. The filter's hidden
  // attribute is intentionally excluded, avoiding an observer feedback loop.
  if (products) new MutationObserver(enhance).observe(products, {childList:true, subtree:true, attributes:true, attributeFilter:['data-hidden','data-pinned']});
  enhance(); syncTabs();
})();
