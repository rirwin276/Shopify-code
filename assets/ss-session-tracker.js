(function () {
  'use strict';
  if (window.__ssSessionTracker) return;
  window.__ssSessionTracker = true;
  var key = 'ss-site-session-v2', ownerKey = 'ss-analytics-exclude', idle = 1800000;
  var state, page, pending = false, lastInput, tickAt, dirty, active = false;
  var timeTimer, sendTimer;
  var formEvents = ['create_opened','create_started','create_submitted','create_accepted',
    'create_failed','create_validation_failed','create_ready'];

  function read() { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; } }
  function save() { try { localStorage.setItem(key, JSON.stringify(state)); } catch (_) {} }
  function id() { return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2); }
  function excluded() {
    try {
      if (window.SS_SESSION_OWNER) localStorage.setItem(ownerKey, '1');
      return window.SS_SESSION_OWNER || localStorage.getItem(ownerKey) === '1';
    } catch (_) { return !!window.SS_SESSION_OWNER; }
  }
  function allowed() {
    try {
      if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return false;
      var privacy = window.Shopify && Shopify.customerPrivacy;
      return !!privacy && privacy.analyticsProcessingAllowed() === true;
    } catch (_) { return false; }
  }
  var demo = document.documentElement.dataset.ssDemo;
  var receiptKey = key + '-preview';
  function safePath() {
    if (demo) return '/demo/' + demo + (/^\/products\//.test(location.pathname) ? '/product' :
      /^\/collections\//.test(location.pathname) ? '/store' : location.pathname === '/pages/portal' ? '/dashboard' : '/admin');
    var path = location.pathname;
    if (/^\/(account|authentication|customer_authentication)/.test(path)) return '/account';
    if (/^\/checkout/.test(path)) return '/checkout';
    if (/^\/cart\//.test(path)) return '/cart';
    if (/@|%40/i.test(path)) return '/';
    return path.slice(0, 200);
  }
  function start() {
    lastInput = tickAt = Date.now();
    dirty = true;
    state = read();
    if (!state || !state.id || !Array.isArray(state.pages) || !(lastInput - state.last_input < idle)) {
      state = { id: id(), pages: [], last_input: lastInput };
    }
    page = { id: id(), path: safePath(), active_seconds: 0, events: ['page_view','conversion_v1'] };
    if (excluded()) { save(); return; }
    var marker = document.querySelector('[data-storefront-activity-tracker]');
    if (demo === 'browse' || demo === 'guided') page.events.push('demo_' + demo);
    if (document.querySelector('#ss-guest-home.ss-show')) page.events.push('paths_home');
    if (!demo && marker) page.store_handle = marker.getAttribute('data-storefront-activity-tracker');
    if (document.getElementById('ss-guest-home')) page.events.push('guest_home');
    var main = document.getElementById('MainContent');
    if (!demo && main && /^product(\.|$)/.test(main.dataset.template) &&
        main.querySelector('.product-information__grid form[data-type="add-to-cart-form"]') &&
        !main.querySelector('.ss-demo-checkout-lock') && !document.documentElement.classList.contains('ps-is-preview')) {
      page.events.push('product_viewed');
    }
    state.pages.push(page);
    state.pages = state.pages.slice(-60);
    state.last_input = lastInput;
    save();
    var container = document.querySelector('[data-storefront-request-form]');
    if (container && !container.hidden && !container.querySelector('[data-resuming]')) event('create_opened');
  }
  function sync() {
    var stored = read();
    if (stored && stored.id !== state.id) return;
    if (stored && stored.id === state.id && Array.isArray(stored.pages)) {
      var map = new Map(stored.pages.map(function(p) { return [p.id, p]; }));
      state.pages.forEach(function(p) { if (!map.has(p.id)) map.set(p.id, p); });
      map.set(page.id, page);
      state.pages = Array.from(map.values()).slice(-60);
      state.last_input = Math.max(state.last_input, stored.last_input || 0);
    }
    save();
  }
  function event(name) {
    if (!active || page.events.includes(name) || !allowed() || excluded()) return;
    if (formEvents.includes(name)) {
      var form = document.getElementById('sf-request-form');
      var kind = form && form.dataset.signedIn === 'true' ? 'account_form' : 'preview_form';
      if (!page.events.includes(kind)) page.events.push(kind);
    }
    page.events.push(name);
    dirty = true;
    sync();
    // A long build can finish after the visitor has stopped interacting.
    if (name === 'create_ready' || name === 'create_accepted' || name === 'create_failed') schedule();
  }
  // The existing claim listener saves claimedAt only after a positive status
  // response. Use its timestamp to pick up a claim on a later visit.
  function checkSavedClaim() {
    try {
      if (!active || !allowed() || excluded()) return;
      var ref = JSON.parse(localStorage.getItem(receiptKey));
      if (!ref || ref.reported === 'claimed') return;
      if (Date.now() - ref.stamp > 48*3600000) { localStorage.removeItem(receiptKey); return; }
      var result = JSON.parse(localStorage.getItem('ss_anonymous_demo_claimed_v1'));
      if (!result || !(result.claimedAt >= ref.stamp)) return;
      var saved = JSON.parse(localStorage.getItem('ss_anonymous_demo_v1'));
      if (saved && saved.journeyAt === ref.stamp && saved.claimedAt >= ref.stamp &&
          saved.handle && result.handle === saved.handle) window.ssPreviewOutcome('claimed', ref.stamp);
    } catch (_) {}
  }
  function accountTime(wasVisible) {
    if (!active) return;
    var now = Date.now();
    if ((wasVisible || !document.hidden) && now - lastInput < 60000) {
      page.active_seconds += Math.min(5, (now - tickAt) / 1000);
      dirty = true;
    }
    tickAt = now;
  }
  function send(leaving) {
    if (!active || !allowed() || !dirty || (pending && !leaving)) return;
    sync();
    var payload = { session_id: state.id, pages: state.pages, exclude: excluded(), automated: !!navigator.webdriver,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '' };
    if (payload.exclude) payload.pages = [];
    pending = true;
    dirty = false;
    fetch('/apps/ss/relay/activity/session', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), keepalive: true, credentials: 'same-origin', referrerPolicy: 'no-referrer' })
      .then(function(r) { if (!r.ok) dirty = true; })
      .catch(function() { dirty = true; }).finally(function() { pending = false; });
  }
  function schedule() {
    if ('requestIdleCallback' in window) requestIdleCallback(function() { send(false); }, { timeout: 1500 });
    else setTimeout(function() { send(false); }, 500);
  }
  function activate() {
    if (!allowed()) {
      if (active) {
        active = false;
        clearInterval(timeTimer);
        clearInterval(sendTimer);
        page = state = null;
      }
      try { localStorage.removeItem(key); localStorage.removeItem(receiptKey); } catch (_) {}
      return;
    }
    if (active) return;
    active = true;
    start();
    schedule();
    if (excluded()) return;
    checkSavedClaim();
    timeTimer = setInterval(function() { accountTime(); if (!document.hidden) checkSavedClaim(); }, 5000);
    sendTimer = setInterval(function() { if (!document.hidden && Date.now() - lastInput < 60000) send(false); }, 30000);
  }

  // The public hook accepts fixed milestone names only. Never include form
  // fields, receipt identifiers, activation links, artwork or cart data.
  // Match a status response to the page that accepted this preview, even
  // after the session ends. The local timestamp never leaves this browser.
  window.ssPreviewOutcome = function(name, stamp) {
    try {
      if (!active || !allowed() || excluded() || navigator.webdriver || !Number.isFinite(stamp)) return;
      if (name === 'accepted') {
        if (!page.events.includes('create_accepted') || !page.events.includes('preview_form')) return;
        localStorage.setItem(receiptKey, JSON.stringify({stamp:stamp, sid:state.id, pid:page.id}));
        send(true);
        return;
      }
      var ref = JSON.parse(localStorage.getItem(receiptKey));
      if (!ref || ref.stamp !== stamp || Date.now() - stamp > 48*3600000 ||
          !['ready','claimed'].includes(name) || ref.reported === name || ref.reported === 'claimed') return;
      fetch('/apps/ss/relay/activity/session', { method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({session_id:ref.sid, pages:[], receipt_page:ref.pid, outcome:'preview_' + name}),
        keepalive:true, credentials:'same-origin', referrerPolicy:'no-referrer' }).then(function(r) {
          if (!r.ok || !allowed() || excluded()) return;
          var latest = JSON.parse(localStorage.getItem(receiptKey));
          if (latest && latest.stamp === stamp && latest.reported !== 'claimed') {
            latest.reported = name; localStorage.setItem(receiptKey, JSON.stringify(latest));
          }
        }).catch(function(){});
    } catch (_) {}
  };
  window.ssJourneyEvent = function(name) {
    try { if (formEvents.includes(name) || name === 'account_ready') event(name); } catch (_) {}
  };
  // This opt-out marker also works on the standalone owner dashboard, which
  // omits storefront scripts. It contains no session or account identifier.
  if (window.SS_SESSION_OWNER) excluded();
  var queued = window.ssJourneyQueue || [];
  window.ssJourneyQueue = [];
  document.addEventListener('visitorConsentCollected', activate);
  document.addEventListener('shopifyCustomerPrivacyApiLoaded', activate);
  if (allowed()) {
    activate();
    queued.forEach(window.ssJourneyEvent);
  } else if (!navigator.globalPrivacyControl && navigator.doNotTrack !== '1' &&
             window.Shopify && !Shopify.customerPrivacy && typeof Shopify.loadFeatures === 'function') {
    try {
      Shopify.loadFeatures([{name:'consent-tracking-api',version:'1.0'}], function(error) {
        if (!error) activate();
      });
    } catch (_) {}
  } else if (window.Shopify && Shopify.customerPrivacy) {
    activate();
  }
  function beginForm(e) {
    if (e.target.closest('#sf-request-form,[data-demo-form]')) event('create_started');
  }
  document.addEventListener('input', beginForm, { passive: true });
  document.addEventListener('change', beginForm, { passive: true });
  document.addEventListener('click', function(e) {
    if (!active) return;
    if (e.target.closest('button[name="checkout"]:not(:disabled),a[href="/checkout"]')) event('checkout_clicked');
    var link = e.target.closest('a[href]');
    if (!link || link.origin !== location.origin) return;
    if (/\/account\/login|\/customer_authentication/.test(link.pathname)) event('sign_in_clicked');
    if (!page.events.includes('guest_home')) return;
    if (link.pathname === '/pages/request-storefront-form') event('build_clicked');
    if (/^\/(collections|products)\//.test(link.pathname) && new URLSearchParams(link.search).get('view') === 'outreach') event('sample_clicked');
  }, { passive: true });
  document.addEventListener('cart:update', function(e) {
    var data = e.detail && e.detail.data;
    if (data && data.source === 'product-form-component' && !data.didError) event('cart_added');
  });
  ['pointerdown', 'keydown', 'scroll'].forEach(function(name) {
    document.addEventListener(name, function() {
      if (!active) return;
      if (Date.now() - lastInput > idle) {
        if (!allowed()) return;
        start();
      }
      lastInput = state.last_input = Date.now();
    }, { passive: true });
  });
  window.addEventListener('pageshow', function(e) {
    if (!e.persisted || !active || !allowed()) return;
    // Restoring a previous page is a new visit to that step, in order.
    start(); schedule();
  });
  window.addEventListener('pagehide', function() { checkSavedClaim(); accountTime(); send(true); });
  document.addEventListener('visibilitychange', function() { if (document.hidden) { accountTime(true); send(true); } tickAt = Date.now(); });
})();
