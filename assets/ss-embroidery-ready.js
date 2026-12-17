/* Signed pilot notices. Only reviewers can fetch the queue summary. */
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
  const review = notice.dataset.review;
  const link = notice.querySelector('a');
  const library = link.href;
  const badge = document.querySelector('[data-emb-review-status]');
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
      let hash = id && (ready || attention) ? await fingerprint(attention ? id + '/' + attention : id) : '';
      let desk = '';
      if (review) {
        const summary = await fetch(review.replace('/review?', '/review-summary?'), {
          cache:'no-store', credentials:'same-origin', signal:controller.signal
        }).then(r => r.ok ? r.json() : null).catch(() => null);
        if (request !== controller || document.hidden) return;
        if (summary && Number.isInteger(summary.count)) {
          if (badge) badge.textContent = summary.count ? summary.count + ' to review' :
            summary.new_logo ? 'Prepare store logo' : 'Up to date';
          readDismissals();
          const events = [
            [summary.new_logo && summary.logo_event, 'logo'],
            [summary.count > 0 && summary.queue_event, 'queue']
          ];
          for (const [event, kind] of events) {
            if (ready && hash && !seen.has(hash)) break;
            if (!event || !/^[a-f0-9]{32}$/.test(event)) continue;
            const candidate = await fingerprint(kind + '/' + event);
            if (candidate && !seen.has(candidate)) { hash = candidate; desk = kind; break; }
          }
        }
      }
      const show = !!desk || !!id && (ready || !!attention);
      if (request !== controller || document.hidden) return;
      active = hash;
      readDismissals();
      if (desk) {
        link.href = review + (desk === 'logo' ? '#prepare' : '');
        link.textContent = desk === 'logo' ? 'Prepare store logo' : 'Review artwork';
        notice.querySelector('[role="status"]').textContent = desk === 'logo'
          ? 'The Stella & Sage logo is available for embroidery review.'
          : 'Stella & Sage has embroidery requests to review.';
      } else if (show) {
        link.href = library;
        notice.querySelector('[role="status"]').textContent = ready ? (data.manual ? 'Your embroidery proof is ready.' : 'Your three embroidery designs are ready.')
          : attention === 'review' ? 'Your embroidery artwork needs a closer look.'
          : attention === 'delayed' ? 'Your embroidery designs are taking longer than usual.'
          : 'Your embroidery request couldn’t be delivered.';
        link.textContent = ready ? (data.manual ? 'Review proof' : 'View designs') : 'Review request';
      }
      notice.hidden = !show || seen.has(active);
      // Empty id means idle. Only poll while this requester has work in progress.
      retry = !!(review && badge) || data.ready === false && !!id && (!attention || attention === 'delayed');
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
