/* Signed, requester-only notice. No artwork or approval links in shared store messages. */
(function () {
  'use strict';
  const notice = document.getElementById('ss-embroidery-ready');
  const account = window.SSAP || {};
  const query = new URLSearchParams(location.search);
  if (!notice || window.self !== window.top || /\/(?:checkouts?|apps\/ss\/admin\/product-lab\/embroidery)(?:\/|$)/.test(location.pathname) ||
      account.isProspectDemo || account.isBoothDemo || account.isOutreachDemo ||
      ['outreach','booth','demo'].includes(query.get('view')) ||
      ['prospect_demo','booth_view','booth_admin','kiosk'].some(k => query.get(k) === '1') ||
      document.querySelector('[data-ss-prospect-demo-wrap],[data-ss-demo-start]')) return;

  // Only opaque digests of dismissed jobs survive navigation. Never store the
  // signed-in customer, request ID, image URL, or the server's readiness answer.
  const key = 'ss:embroidery:dismissed:v1';
  const seen = new Set();
  let active = '', timer, request;
  async function fingerprint(id) {
    if (!window.crypto?.subtle) return '';
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id));
    return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('');
  }
  function readDismissals() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(ids)) ids.slice(-20).forEach(id => seen.add(id));
    } catch (_) { /* Private browsing can disable storage. */ }
  }
  function dismiss() {
    notice.hidden = true;
    if (!active) return;
    readDismissals();
    seen.add(active);
    try { localStorage.setItem(key, JSON.stringify(Array.from(seen).slice(-20))); } catch (_) {}
  }
  notice.querySelector('button').addEventListener('click', dismiss);
  notice.querySelector('a').addEventListener('click', dismiss);
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    readDismissals();
    if (seen.has(active)) notice.hidden = true;
  });

  function pause() {
    clearTimeout(timer);
    if (request) request.abort();
    request = null;
    active = '';
    notice.hidden = true;
  }
  async function refresh() {
    if (request || document.hidden || navigator.onLine === false) return;
    clearTimeout(timer);
    const controller = request = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    let retry = true;
    try {
      const response = await fetch(notice.dataset.status, {
        cache: 'no-store', credentials: 'same-origin', signal: controller.signal
      });
      if (request !== controller) return;
      if (!response.ok) {
        retry = response.status >= 500 || response.status === 429;
        notice.hidden = true;
        return;
      }
      const data = await response.json();
      const id = typeof data.request_id === 'string' && data.request_id.length <= 128 ? data.request_id : '';
      const ready = data.ready === true;
      const attention = data.ready === false && ['review','delivery_failed','delayed'].includes(data.attention)
        ? data.attention : '';
      const show = !!id && (ready || !!attention);
      const hash = show ? await fingerprint(attention ? id + '/' + attention : id) : '';
      if (request !== controller || document.hidden) return;
      active = hash;
      readDismissals();
      if (show) {
        notice.querySelector('[role="status"]').textContent = ready ? 'Your three embroidery designs are ready.'
          : attention === 'review' ? 'Your embroidery artwork needs a closer look.'
          : attention === 'delayed' ? 'Your embroidery designs are taking longer than usual.'
          : 'Your embroidery request couldn’t be delivered.';
        notice.querySelector('a').textContent = ready ? 'View designs' : 'Review request';
      }
      notice.hidden = !show || seen.has(active);
      // Empty id means idle. Only poll while this requester has work in progress.
      retry = data.ready === false && !!id && (!attention || attention === 'delayed');
    } catch (_) {
      if (request === controller) notice.hidden = true;
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        request = null;
        if (retry && !document.hidden) timer = setTimeout(refresh, 45000);
      }
    }
  }
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : refresh());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  window.addEventListener('online', refresh);
  return refresh();
})();
