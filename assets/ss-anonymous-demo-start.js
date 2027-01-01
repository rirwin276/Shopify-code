/* Anonymous store build: resumable, real progress, no forced redirect. */
(function () {
  'use strict';
  var root = document.querySelector('[data-ss-demo-start]');
  if (!root || root.getAttribute('data-enabled') !== 'true') return;
  var key = 'ss_anonymous_demo_v1';
  var api = String(root.getAttribute('data-api-base') || '').replace(/\/+$/, '');
  var $ = function (s) { return root.querySelector(s); };
  var choice = $('[data-demo-choice]'), formPanel = $('[data-demo-form-panel]'), waitPanel = $('[data-demo-wait]');
  var form = $('[data-demo-form]'), submit = $('[data-demo-submit]');
  var embedded = root.getAttribute('data-embedded') === 'true';
  var current = null, timer = null, clockTimer = null, controller = null, generation = 0, checking = false, storageWorks = true;
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function visible(node, yes) { if (node) node.hidden = !yes; }
  function text(selector, value) { var node = $(selector); if (node && node.textContent !== value) node.textContent = value; }
  function record(name) { try { window.ssJourneyEvent?.(name); } catch (_) {} }
  function event(name, details) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({event:name}, details || {}));
  }
  function save(value) {
    current = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { storageWorks = false; }
    try { if (value && value.token) document.cookie = 'ss_anonymous_demo_resume=' + encodeURIComponent(value.token) + '; Max-Age=172800; Path=/; SameSite=Lax; Secure'; } catch (_) {}
    updatePrivateLink();
    text('[data-demo-return-copy]', storageWorks ? 'You can close this page and return here in this browser to continue.' : 'Keep this private link somewhere safe so you can return to this build.');
  }
  function clear() { current = null; try { localStorage.removeItem(key); } catch (_) {} try { document.cookie = 'ss_anonymous_demo_resume=; Max-Age=0; Path=/; SameSite=Lax; Secure'; } catch (_) {} }
  function stop() { generation++; clearTimeout(timer); clearInterval(clockTimer); clockTimer = null; if (controller) controller.abort(); controller = null; checking = false; }
  function returnUrl(token) { return location.origin + '/pages/request-storefront-form?view=start-team-store#resume=' + encodeURIComponent(token || ''); }
  function updatePrivateLink() { var input = $('[data-demo-private-link]'); if (input && current && current.token) input.value = returnUrl(current.token); }
  function formatElapsed(ms) { var seconds = Math.max(0, Math.floor(ms / 1000)), minutes = Math.floor(seconds / 60); return String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); }
  function restoreSummary(){
    if(!current)return;
    if(current.storeName)text('[data-demo-team-name]',current.storeName);
    const photo=$('[data-demo-team-logo]');
    if(photo && current.logoThumb && safeLogo(current.logoThumb)){
      if(!photo.getAttribute('src'))photo.src=safeLogo(current.logoThumb);
      visible(photo,true);visible($('[data-demo-team-initials]'),false);
    }
    if(current.createdAt && Date.now()-current.createdAt>=300000)text('.ss-build-summary__clock small','Checking gear');
  }
  function startClock() {
    restoreSummary();
    clearInterval(clockTimer);
    function tick() { var started = Number(current && current.createdAt) || Date.now(); text('[data-demo-elapsed]', Date.now()-started>=300000 ? '5 min+' : formatElapsed(300999+started-Date.now())); }
    tick(); clockTimer = setInterval(tick, 1000);
  }
  function panel(node) {
    [choice, formPanel, waitPanel].forEach(function (p) { visible(p, p === node); });
    visible(root.querySelector('.ss-demo-start__header'), node !== waitPanel);
    if (node) node.scrollIntoView({behavior:reducedMotion ? 'auto' : 'smooth', block:'start'});
  }
  function error(message) { text('[data-demo-error]', message); visible($('[data-demo-error]'), !!message); }
  function stage(index) {
    root.querySelectorAll('[data-demo-progress] li').forEach(function (node, i) {
      node.className = i < index ? 'is-done' : i === index ? 'is-active' : '';
      if (i === index) node.setAttribute('aria-current', 'step'); else node.removeAttribute('aria-current');
    });
  }
  function safeLink(selector, value, fallback) {
    var node = $(selector); if (!node) return;
    try { var u = new URL(value || fallback, location.origin); node.href = u.origin === location.origin ? u.href : fallback; }
    catch (_) { node.href = fallback; }
  }
  function safeLogo(value) {
    if (/^data:image\/(png|jpeg|webp);base64,/.test(String(value || ''))) return String(value);
    try {
      var resolved = new URL(value || '', api + '/');
      return resolved.origin === new URL(api).origin && resolved.protocol === 'https:' ? resolved.href : '';
    } catch (_) { return ''; }
  }
  function status(state) {
    visible($('[data-build-exit]'), true);
    if($('[data-build-exit]'))$('[data-build-exit]').onclick=null;
    var phase = String(state.phase || 'building');
    const finished = phase === 'ready' || phase === 'claimed';
    text('[data-demo-save-label]', finished ? 'Build complete' : 'Your build is saved');
    text('.ss-lessons h2', finished ? 'Store tutorials' : 'While we build');
    text('.ss-wait-nav strong', finished ? 'Explore' : 'While we build');
    visible($('.ss-build-summary__clock'), !finished);
    visible(root.querySelector('.ss-demo-return'), true);
    visible(root.querySelector('.ss-wait-other'), true);
    visible($('[data-demo-ready-actions]'), false);
    visible($('[data-demo-expiry]'),false);
    if(phase!=='ready')visible($('[data-final-gear]'),false);
    visible($('[data-demo-recovery]'), false);
    var spinner = $('[data-demo-spinner]');
    if (spinner) { spinner.hidden = false; spinner.classList.toggle('is-done', phase === 'ready' || phase === 'claimed'); }
    var name = state.storefront_name || current.storeName || 'Your team store';
    var serverStarted = Date.parse(state.created_at || '');
    if (Number.isFinite(serverStarted) && serverStarted > 0 && current.createdAt !== serverStarted) {
      current.createdAt = serverStarted;
      save(current);
      startClock();
    }
    text('[data-demo-team-name]', name);
    text('[data-demo-team-initials]', name.split(/\s+/).slice(0,2).map(function (part) { return part.charAt(0); }).join('').toUpperCase());
    var logoNode = $('[data-demo-team-logo]');
    var logoSource = safeLogo(current.logoThumb || state.logo_url || '');
    if (logoNode && logoSource) {
      if (logoNode.getAttribute('src') !== logoSource) logoNode.src = logoSource;
      visible(logoNode, true); visible($('[data-demo-team-initials]'), false);
    }
    var labels = {
      saved:['Starting your store build.', 'Your logo and team name are saved.', 1],
      store:['Setting up your store.', 'We’re connecting your logo and store details.', 1],
      products:['Your store is building.', 'We’re adding your logo to your starter products.', 2],
      finishing:['A few finishing touches.', 'We’re checking your product previews.', 2]
    };
    if (phase === 'ready' || phase === 'claimed') {
      clearInterval(clockTimer); clockTimer = null;
      stage(4);
      text('[data-demo-status-title]', name + (phase === 'ready' ? ' is ready.' : ' is yours.'));
      text('[data-demo-status-copy]', phase === 'ready' ? 'Try a name & number tee next. You can add up to 10 products without signing in.' : 'Your products and saved changes are connected to your account.');
      text('[data-demo-timing]', phase === 'ready' ? 'Claim your free store within 48 hours to keep it, share it and take orders.' : 'Your store is ready to share.');
      var waitingRoom = '/pages/request-storefront-form?view=start-team-store';
      // Completed demos use the same Shopify collection as the claimed store.
      var storeHandle = String(state.storefront_handle || '');
      var validHandle = /^[a-z0-9][a-z0-9-]{0,127}$/.test(storeHandle);
      var collectionPath = '/collections/' + encodeURIComponent(storeHandle);
      var realPreview = collectionPath + (phase === 'claimed' ? '' : '?preview=1');
      if (validHandle && phase === 'ready' && state.preview_url) {
        try {
          var supplied = new URL(state.preview_url, location.origin);
          if (supplied.origin === location.origin && supplied.pathname === collectionPath && supplied.searchParams.get('preview')) {
            realPreview = collectionPath + '?preview=' + encodeURIComponent(supplied.searchParams.get('preview'));
          }
        } catch (_) {}
      }
      safeLink('[data-open-preview]', validHandle ? realPreview : waitingRoom, waitingRoom);
      safeLink('[data-open-admin]', validHandle ? '/pages/admin-powers?shop=' + encodeURIComponent(storeHandle) + (phase === 'ready' ? '&prospect_demo=1' : '') : waitingRoom, waitingRoom);
      safeLink('[data-claim-store]', validHandle ? '/pages/join-store?shop=' + encodeURIComponent(storeHandle) : waitingRoom, waitingRoom);
      visible($('[data-demo-ready-actions]'), true);
      if(validHandle && phase==='ready')window.ssReadyGear?.(root,storeHandle,realPreview,false);
      window.ssPreviewOutcome?.(phase, current.journeyAt);
      if (phase === 'claimed') {
        text('[data-open-preview]', 'Open my store →');
        visible($('[data-open-admin]'), false); visible($('[data-claim-store]'), false); visible($('[data-demo-expiry]'), false);
        clear(); history.replaceState(null, '', location.pathname + location.search); return;
      }
      visible($('[data-open-admin]'),validHandle);visible($('[data-claim-store]'),validHandle);
      var expires = new Date(state.expires_at || '');
      if (!isNaN(expires.getTime())) {
        text('[data-demo-expiry]', 'Claim by ' + expires.toLocaleString(undefined, {month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}) + '. Unclaimed stores are removed during overnight cleanup.');
        visible($('[data-demo-expiry]'), true);
      }
      record('create_ready');
      if (!current.readyReported) { current.readyReported = true; save(current); event('anonymous_demo_ready', {storefront_handle:state.storefront_handle}); }
      return;
    }
    if (phase === 'expired' || phase === 'failed') {
      clearInterval(clockTimer); clockTimer = null;
      if (spinner) spinner.hidden = true;
      text('[data-demo-status-title]', phase === 'expired' ? 'Ready for a fresh start?' : 'This is taking longer than expected.');
      text('[data-demo-status-copy]', phase === 'expired' ? 'This unclaimed preview has expired. You can create a new store below.' : 'Your request is saved. Check again or contact us for help with your store.');
      text('[data-demo-timing]', 'No payment was taken.');
      visible($('[data-demo-recovery]'), phase === 'failed');
      if (phase === 'expired') {
        clear();
        visible(root.querySelector('.ss-demo-return'),false);
        text('[data-build-exit]','Start a new store');
        var exit=$('[data-build-exit]');if(exit)exit.href='/pages/request-storefront-form';
        text('[data-demo-save-label]','Preview expired');
      }
      return;
    }
    var entry = labels[state.build_stage] || labels.store;
    text('[data-demo-status-title]', entry[0]); text('[data-demo-status-copy]', entry[1]); stage(entry[2]);
    const early = phase === 'building' && state.first_gear?.length >= 2 && storageWorks &&
      state.storefront_handle === current.handle && /^[a-z0-9-]+-demo-[a-f0-9]{6}$/.test(current.handle);
    visible($('.ss-build-summary__clock'), !early);
    if (early) {
      text('.ss-build-summary__clock small','Adding more gear');
      text('[data-demo-status-title]', 'Your first products are ready.');
      text('[data-demo-status-copy]', 'Open your demo now. We’re still adding gear.');
      text('[data-demo-timing]', 'Try personalization or explore Admin Powers now. New products appear automatically.');
      safeLink('[data-open-admin]', '/pages/admin-powers?shop='+encodeURIComponent(current.handle)+'&prospect_demo=1&tab=products','/');visible($('[data-open-admin]'),true);
      visible($('[data-claim-store]'),false);
      safeLink('[data-open-preview]', '/collections/'+encodeURIComponent(current.handle)+'?preview=1','/');
      visible($('[data-demo-ready-actions]'),true);
    } else if (current.createdAt && Date.now() - current.createdAt >= 5 * 60 * 1000) {
      text('[data-demo-timing]', 'It’s taking a little longer. We’re still building your store. You can open it here as soon as two products are ready.');
    }
    if (!clockTimer) startClock();
    const untilFirst=Number(current.createdAt)+300100-Date.now();
    if (!document.hidden) timer=setTimeout(poll,early ? 10000 : untilFirst>0 ? Math.max(250,Math.min(4500,untilFirst)) : 4500);
  }
  async function poll() {
    if (!current || !current.token || checking || document.hidden) return;
    restoreSummary();
    clearTimeout(timer); checking = true;
    var mine = generation; var token = current.token;
    controller = new AbortController();
    var timeout = setTimeout(function () { if (mine === generation && controller) controller.abort(); }, 55000);
    try {
      var response = await fetch(api + '/api/demo/status?gear=1', {cache:'no-store', headers:{Authorization:'Bearer ' + token, Accept:'application/json'}, signal:controller.signal});
      var data = await response.json().catch(function () { return {}; });
      if (mine !== generation) return;
      if (response.status === 401 || response.status === 404 || response.status === 410) { status({phase:'expired'}); return; }
      if (!response.ok) throw new Error('Status unavailable');
      var handle = data.storefront_handle || current.handle;
      var storeName = data.storefront_name || current.storeName;
      if (current.handle && current.handle !== handle) { status({phase:'expired'}); return; }
      if (current.handle !== handle || current.storeName !== storeName || !current.apiBase) {
        current.apiBase = api;
        current.handle = handle; current.storeName = storeName; save(current);
      }
      status(data);
    } catch (_) {
      if (mine !== generation) return;
      text('[data-demo-status-copy]', 'The connection paused. Your build can continue while we reconnect.');
      visible($('[data-demo-recovery]'), true); timer = setTimeout(poll, 8000);
    } finally { clearTimeout(timeout); if (mine === generation) { checking = false; controller = null; } }
  }
  function thumbnail(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        try {
          var canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128;
          var scale = Math.min(128 / img.width, 128 / img.height), w = img.width * scale, h = img.height * scale;
          canvas.getContext('2d').drawImage(img, (128-w)/2, (128-h)/2, w, h);
          resolve(canvas.toDataURL('image/png'));
        } catch (_) { resolve(''); }
        URL.revokeObjectURL(url);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(''); };
      img.src = url;
    });
  }
  if (form) form.addEventListener('submit', async function (e) {
    e.preventDefault(); error(''); if (!form.reportValidity() || submit.disabled) return;
    var logo = form.elements.storefront_logo_file.files[0];
    if (!logo || logo.size > 12 * 1024 * 1024) { error('Please choose a PNG, JPG or WebP smaller than 12 MB.'); return; }
    submit.disabled = true; submit.textContent = 'Saving your logo…';
    try {
      var logoThumb = await thumbnail(logo);
      record('create_submitted');
      var response = await fetch(api + '/api/demo/storefront-request', {method:'POST', body:new FormData(form)});
      var data = await response.json().catch(function () { return {}; });
      if (!response.ok || !data.resume_token) throw new Error(data.error || 'Unable to save your request. Please try again.');
      record('create_accepted');
      var journeyAt = Date.now();
      window.ssPreviewOutcome?.('accepted', journeyAt);
      stop(); save({journeyAt:journeyAt,token:data.resume_token,handle:data.storefront_handle,storeName:form.elements.storefront_name.value,createdAt:Date.now(),readyReported:false,logoThumb:logoThumb,apiBase:api,startUrl:location.pathname+location.search});
      history.replaceState(null, '', location.pathname + location.search); panel(waitPanel); status({phase:'queued',build_stage:'saved'}); poll();
      event('anonymous_demo_started', {storefront_handle:data.storefront_handle});
    } catch (err) { record('create_failed'); error(err.message); } finally { submit.disabled = false; submit.textContent = 'Build my free store →'; }
  });
  root.querySelectorAll('[data-open-demo-form]').forEach(function (button) { button.addEventListener('click', function () { panel(formPanel); record('create_opened'); }); });
  if ($('[data-back-to-choice]')) $('[data-back-to-choice]').addEventListener('click', function () { panel(choice); });
  $('[data-demo-retry]').addEventListener('click', function () { stop(); poll(); });
  $('[data-demo-start-over]').addEventListener('click', function () {
    if (current && !window.confirm('Start a different store? Your current unclaimed preview will still expire on schedule.')) return;
    stop(); clear(); window.location.assign(root.getAttribute('data-permanent-url') || '/pages/request-storefront-form');
  });
  $('[data-demo-copy-link]').addEventListener('click', async function () {
    var input = $('[data-demo-private-link]'); if (!input || !input.value) return;
    try { await navigator.clipboard.writeText(input.value); text('[data-demo-copy-result]', 'Private link copied.'); }
    catch (_) { input.focus(); input.select(); text('[data-demo-copy-result]', 'Link selected. Tap Copy in your browser.'); }
  });
  if ($('[data-demo-logo]')) $('[data-demo-logo]').addEventListener('change', function (e) { text('[data-demo-file-copy]', e.target.files[0] ? e.target.files[0].name : 'PNG, JPG, or WebP · maximum 12 MB'); });
  document.addEventListener('visibilitychange', function () {
    if (!current || !current.token) return;
    if (document.hidden) stop();
    else poll();
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', function (e) { if (e.persisted && current) poll(); });
  if (!embedded) {
    // Reloading the guest room uses a separate template without the request form.
    function leaveSavedRoom() {
      if (history.state?.ssBuildExit) location.replace($('[data-build-exit]')?.href || '/');
    }
    window.addEventListener('popstate', leaveSavedRoom);
    window.addEventListener('pageshow', leaveSavedRoom);
  }
  if (embedded) {
    // The form and the return URL use this same room. No intermediate screen
    // and no second page load while the upload request is being accepted.
    window.SSPreviewWaitingRoom = {
      begin: function (details) {
        stop(); current = details; visible(root, true); panel(waitPanel); stage(0); startClock();
        const exit=$('[data-build-exit]');
        visible(exit,true);
        if(exit)exit.onclick=function(e){
          if(!current?.token&&!window.confirm('Your request is still saving. If you leave now, you may lose the link to your preview. Leave anyway?'))e.preventDefault()
        };
        visible($('[data-demo-recovery]'),false);
        text('[data-demo-team-name]', details.storeName || 'Your team');
        text('[data-demo-save-label]', 'Saving your request');
        text('[data-demo-status-title]', 'Let’s get your store started.');
        text('[data-demo-status-copy]', 'We’re securely saving your logo and team details. Your build will begin as soon as they’re received.');
        const gear=$('[data-final-gear]');
        if(gear){gear.hidden=true;gear.replaceChildren();delete gear.dataset.store}
        text('[data-demo-timing]', 'Keep this page open while we save your request. You can explore the tips below.');
        visible(root.querySelector('.ss-demo-return'), false);
        visible(root.querySelector('.ss-wait-other'), false);
        visible($('[data-demo-ready-actions]'), false);
      },
      accepted: function (details) {
        details.journeyAt = details.createdAt;
        window.ssPreviewOutcome?.('accepted', details.journeyAt);
        stop(); save(details);
        document.getElementById('sf-request-form')?.dispatchEvent(new Event('ss:setup-accepted'));
        var url = '/pages/request-storefront-form?view=start-team-store';
        if (window.SSRequestWait) window.SSRequestWait.record(url);
        else history.replaceState(null, '', url);
        text('[data-demo-timing]', '');
        status({phase:'queued', build_stage:'saved'}); poll();
      },
      cancel: function () { stop(); current = null; visible(root, false); }
    };
    window.SSPreviewWaitingRoom.logo = function (thumb) {
      var safe = safeLogo(thumb);
      if (!safe || !current) return;
      current.logoThumb = safe;
      if (current.token) save(current);
      var logoNode = $('[data-demo-team-logo]');
      if (logoNode) { logoNode.src = safe; visible(logoNode, true); visible($('[data-demo-team-initials]'), false); }
    };
    return;
  }
  var saved = null; try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) {}
  if (!saved || !saved.token) {
    try {
      var cookie = document.cookie.split('; ').find(function (part) { return part.indexOf('ss_anonymous_demo_resume=') === 0; });
      if (cookie) saved = {token:decodeURIComponent(cookie.split('=').slice(1).join('=')),createdAt:Date.now()};
    } catch (_) {}
  }
  var oldToken = new URLSearchParams(location.hash.slice(1)).get('resume');
  if (oldToken) {
    saved = saved && saved.token === oldToken
      ? Object.assign({}, saved, {startUrl:location.pathname+location.search})
      : {token:oldToken,createdAt:0,startUrl:location.pathname+location.search};
    history.replaceState(null, '', location.pathname + location.search);
  }
  if (saved && saved.token) { if(saved.apiBase && ['https://anonymous-demo-preview-production.up.railway.app','https://studio-uploader-production.up.railway.app'].includes(saved.apiBase))api=saved.apiBase; if (!saved.createdAt) saved.createdAt = Date.now(); save(saved); panel(waitPanel); startClock(); poll(); }
  else window.location.replace(root.getAttribute('data-permanent-url') || '/pages/request-storefront-form');
})();

