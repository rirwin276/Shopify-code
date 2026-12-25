(() => {
  if (window.top !== window || window.Shopify?.designMode) return;

  // Navigation feedback never captures clicks or delays the destination.
  let delay, expiry, notice;
  function reset() {
    clearTimeout(delay);
    clearTimeout(expiry);
    notice?.remove();
  }
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', reset);
  window.addEventListener('popstate', reset);
  window.addEventListener('click', event => {
    reset();
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    const path = url.pathname;
    const message = path.includes('/products/') ? 'Opening product…'
      : path.startsWith('/collections/') ? 'Opening store…'
      : path === '/pages/portal' ? 'Opening dashboard…'
      : path === '/pages/admin-powers' ? 'Opening Admin Powers…'
      : path === '/pages/request-storefront-form' ? 'Opening store setup…' : '';
    if (!message) return;
    delay = setTimeout(() => {
      if (event.defaultPrevented || document.hidden || document.querySelector('#apTravel,dialog[open]')) return;
      notice ||= document.createElement('div');
      notice.id = 'ss-trip';
      notice.setAttribute('role','status');
      notice.textContent = message;
      document.body.append(notice);
      expiry = setTimeout(reset, 7500);
    }, 450);
  }, {passive:true});
})();
