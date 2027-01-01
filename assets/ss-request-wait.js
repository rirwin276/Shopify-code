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
    clearInterval(clock);
    request?.abort();
  }
  let clock, start, lastMode;
  function tick() {
    if (!checking || document.hidden || !find('[data-open-built-store]').hidden) return;
    const seconds = Math.max(0,Math.ceil((start+300000-Date.now())/1000));
    const delayed = seconds === 0;
    const mode = delayed ? 'delayed' : 'countdown';
    if (mode !== lastMode) {
      lastMode = mode;
      stage(1, 'Request received', 'Your store is building.', delayed ?
        'It’s taking a little longer. We’re still building your store. You can open it here as soon as two products are ready.' :
        'Your first products should be ready in about five minutes. We’ll keep building if you leave.');
      find('[data-usual-time] small').textContent = delayed ? 'Checking gear' : 'First gear';
    }
    find('[data-usual-time] strong').textContent = delayed ? '5 min+' :
      Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  }
  async function poll() {
    if (!checking || document.hidden || request) return;
    clearTimeout(timer);
    clearInterval(clock);
    tick();
    clock=setInterval(tick,1000);
    request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 15000);
    const handle = receipt.handle;
    const path='/collections/'+encodeURIComponent(handle);
    try {
      const res=await fetch(path+'?view_check=gear',{signal:request.signal,cache:'no-store'});
      if (!res.ok) return;
      const match=(await res.text()).match(/data-ss-(progress|complete)="([a-z0-9-]+)" data-count="(\d+)" data-age="(\d+)"/);
      if (!match || match[2]!==handle || request.signal.aborted) return;
      // Card receipt timestamps identify navigation, not when the build started.
      const age=Number(match[4]);
      start=Date.now()-age*1000;
      const open=find('[data-open-built-store]');
      const done=match[1]==='complete';
      if (age<300 || Number(match[3])<2 || (!done && age>=86400)) {
        open.hidden=true;
        open.removeAttribute('href');
        tick();
        return;
      }
      if (!done && !open.hidden) return;
      lastMode='open';
      stage(done?3:1,done?'Build complete':'First products ready',done?'Your store is ready.':'Your store is open.',
        done?'Check your gear, then invite your group.':'Browse your first products now. We’re still adding more gear.');
      find('[data-usual-time]').hidden=true;
      open.href=path;
      open.hidden=false;
      find('.ss-demo-button[data-build-exit]').classList.replace('ss-demo-button--dark','ss-demo-button--light');
      if (!done) return;
      checking=false;
      clearInterval(clock);
      try { window.ssJourneyEvent?.('create_ready'); window.ssJourneyEvent?.('account_ready'); } catch (_) {}
      window.ssReadyGear?.(room,handle,open.href,true);
    } catch (_) {
      // A transient connection failure never grants entry.
    } finally {
      clearTimeout(timeout);
      request=null;
      if (checking && !document.hidden) {
        const remaining=start+300000-Date.now();
        timer=setTimeout(poll,remaining>0 ? Math.min(12000,remaining+120) : 9000);
      }
    }
  }
  function building() {
    start=receipt.at;
    checking=true;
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
