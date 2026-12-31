// Replace a completed request in browser history. Guest resume credentials
// stay exclusively in the existing guest flow, never in our URL or state.
(function () {
  'use strict';
  const form = document.getElementById('sf-request-form');
  if (!form) return;
  const signed = form.dataset.signedIn === 'true';
  const exit = signed ? SF_PORTAL_URL : '/';
  const stamp = new URLSearchParams(location.search).get('ss_build');
  function record(url) {
    try {
      history.replaceState({ ssBuildExit: true }, '', exit);
      history.pushState({ ssBuildRoom: true }, '', url);
    } catch (_) {
      // The receipt is still valid even if navigation state is unavailable.
      location.replace(exit);
    }
  }
  function onBack() {
    if (history.state?.ssBuildExit) location.replace(exit);
  }
  window.addEventListener('popstate', onBack);
  window.addEventListener('pageshow', onBack);
  document.addEventListener('click', e => {
    const link = e.target.closest('[data-build-exit]');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    if (history.state?.ssBuildRoom) history.back();
    else location.replace(exit);
  });
  if (!signed) {
    if (stamp) location.replace('/');
    window.SSRequestWait = {record};
    return;
  }

  const key = 'ss:store-build:' + form.elements.customer_id.value;
  const container = form.closest('[data-storefront-request-form]');
  const template = document.getElementById('sf-account-wait');
  let receipt, room, timer, request, pending = false, checking = false;
  const find = selector => room.querySelector(selector);
  function guard(event) {
    event.preventDefault();
    event.returnValue = '';
  }
  function begin(data) {
    pending = true;
    window.addEventListener('beforeunload', guard);
    receipt = {name:data.get('storefront_name').trim(), handle:data.get('storefront_handle'), at:Date.now()};
    show(document.getElementById('MainLogoPreview')?.dataset.objectUrl);
  }
  function show(logo) {
    room = template.content.firstElementChild.cloneNode(true);
    find('[data-receipt-name]').textContent = receipt.name;
    const initials = find('[data-receipt-initials]');
    initials.textContent = receipt.name.split(/\s+/).slice(0,2).map(word => word.charAt(0)).join('').toUpperCase();
    if (logo) {
      const img = find('[data-receipt-logo]');
      img.onload = () => { img.hidden = false; initials.hidden = true; };
      img.src = logo;
    }
    container.hidden = true;
    template.after(room);
    find('h2').focus({preventScroll:true});
    find('[data-demo-wait]').scrollIntoView({block:'start', behavior:'instant'});
  }
  function finishUpload() {
    pending = false;
    window.removeEventListener('beforeunload', guard);
  }
  function cancel() {
    finishUpload();
    room.remove();
    receipt = null;
    container.hidden = false;
  }
  function stage(index, label, title, copy) {
    find('[data-receipt-label]').textContent = label;
    find('[data-receipt-title]').textContent = title;
    find('[data-receipt-copy]').textContent = copy;
    room.querySelectorAll('[data-build-exit]').forEach(el => el.hidden = false);
    find('[data-usual-time]').hidden = index !== 1;
    find('.ss-demo-spinner').hidden = index < 0;
    find('.ss-demo-spinner').classList.toggle('is-done', index === 3);
    find('.ss-demo-progress').hidden = index < 0;
    room.querySelectorAll('.ss-demo-progress li').forEach((item,i) => {
      item.className = i < index ? 'is-done' : i === index ? 'is-active' : '';
      if (i === index) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    });
  }
  function pause() {
    clearTimeout(timer);
    request?.abort();
  }
  async function firstGear(handle,signal) {
    const open=find('[data-open-built-store]');
    if (!open.hidden || Date.now()-receipt.at < 300000 || !/^[a-z0-9-]+$/.test(handle)) return;
    const path='/collections/'+encodeURIComponent(handle);
    const res=await fetch(path+'?view_check=gear',{signal,cache:'no-store'});
    if(!res.ok)return;
    const match=(await res.text()).match(/data-ss-progress="([a-z0-9-]+)" data-count="(\d+)"/);
    if(!match || match[1]!==handle || +match[2]<2 || receipt?.handle!==handle || !checking)return;
    stage(1,'First products ready','Your store is open.','Browse your first products now. We’re still adding more gear.');
    find('[data-usual-time]').hidden=true;
    open.href=path;
    open.hidden=false;
    find('.ss-demo-button[data-build-exit]').classList.replace('ss-demo-button--dark','ss-demo-button--light');
  }
  async function poll() {
    if (!checking || document.hidden || request) return;
    clearTimeout(timer);
    request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 15000);
    const handle = receipt.handle;
    try {
      const res = await fetch(SF_UPLOADER_BASE + '/store/' + encodeURIComponent(handle) + '/ready-status',
        {cache:'no-store', signal:request.signal});
      if (!res.ok) return; // A store that hasn't been provisioned yet returns 404.
      const state = await res.json();
      if (state.handle !== handle) return;
      if (state.ready !== true || state.status !== 'active') {
        if (!state.status || state.status === 'building' || state.status === 'active') await firstGear(handle,request.signal);
        return;
      }
      checking = false;
      stage(3, 'Build complete', 'Your store is ready.', 'Check your gear, then invite your group.');
      try { window.ssJourneyEvent?.('create_ready'); window.ssJourneyEvent?.('account_ready'); } catch (_) {}
      const open = find('[data-open-built-store]');
      open.href = '/collections/' + encodeURIComponent(handle);
      open.hidden = false;
      const dashboard = find('.ss-demo-button[data-build-exit]');
      dashboard.classList.replace('ss-demo-button--dark','ss-demo-button--light');
      window.ssReadyGear?.(room,handle,open.href,true);
    } catch (_) {
      // A status check never changes the outcome of the submission.
    } finally {
      clearTimeout(timeout);
      request = null;
      if (checking && !document.hidden) {
        const age = Date.now() - receipt.at;
        if (age >= 15 * 60000 && find('[data-open-built-store]').hidden) {
          find('[data-receipt-copy]').textContent = 'We received your request. Check your dashboard for the latest status. There’s no need to submit again.';
          find('[data-usual-time]').hidden = true;
        }
        if (age < 30 * 60000) timer = setTimeout(poll, age < 10 * 60000 ? 12000 : 30000);
      }
    }
  }
  function building() {
    stage(1, 'Request received', 'Your store is building.',
      'Check back in about five minutes for your first products. We’ll keep building if you leave.');
    checking = true;
    poll();
  }
  function accepted() {
    finishUpload();
    form.dispatchEvent(new Event('ss:setup-accepted'));
    try {
      localStorage.removeItem('sf_pending_form_v1');
      localStorage.removeItem('sf_pending_form_v2');
    } catch (_) {}
    try { sessionStorage.setItem(key, JSON.stringify(receipt)); } catch (_) {}
    record(location.pathname + '?ss_build=' + receipt.at);
    building();
  }
  function unconfirmed() {
    finishUpload();
    stage(-1, 'Check dashboard', 'We couldn’t confirm your request.',
      'Your store may already be building. Check your dashboard in a few minutes before submitting again.');
    record(location.pathname + '?ss_build=check');
  }
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : poll());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    if (pending) unconfirmed();
    else poll();
  });
  window.SSRequestWait = {begin, accepted, cancel, unconfirmed};
  if (stamp) {
    container.hidden = true;
    // Card returns are separate from the last submission. Neither can select
    // another customer's receipt or put a name, handle or credential in the URL.
    try {
      if (/^\d{13}$/.test(stamp)) {
        receipt = JSON.parse(sessionStorage.getItem(key + ':card:' + stamp) || sessionStorage.getItem(key));
      }
    } catch (_) {}
    if (!receipt || !Number.isSafeInteger(receipt.at) || String(receipt.at) !== stamp ||
        receipt.at > Date.now() || Date.now() - receipt.at >= 30 * 60000 ||
        typeof receipt.name !== 'string' || !receipt.name.trim() ||
        typeof receipt.handle !== 'string' || !/^[a-z0-9][a-z0-9-]{0,254}$/.test(receipt.handle)) {
      location.replace(exit);
      return;
    }
    document.getElementById('sf-submit-btn').dataset.busy = '1';
    show();
    building();
  }
})();
