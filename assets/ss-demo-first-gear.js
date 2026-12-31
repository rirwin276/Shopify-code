/* The creator's private first look. Only the normal ready flow publishes products. */
(function () {
  'use strict';
  const grid = document.querySelector('[data-demo-first-gear]');
  if (!grid) return;
  const handle = grid.dataset.demoFirstGear;
  const message = grid.querySelector('[role=status]');
  const link = grid.querySelector('a');
  const cards = grid.querySelector('.ss-first-cards');
  const key = 'ss_anonymous_demo_v1';
  const endpoints = ['https://studio-uploader-production.up.railway.app','https://anonymous-demo-preview-production.up.railway.app'];
  function session() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.handle === handle && saved.token && !saved.claimedAt && endpoints.includes(saved.apiBase)) return saved;
    } catch (_) {}
  }
  let timer, controller, finished = false;
  function stop() {
    clearTimeout(timer);
    controller?.abort();
    controller = null;
  }
  function end(note) {
    stop();
    cards.replaceChildren();
    message.textContent = note;
    link.hidden = false;
    finished = true;
  }
  function render(items) {
    const previous = new Map(Array.from(cards.children, el => [el.dataset.front, el]));
    const kept = new Set();
    for (const item of items) {
      if (!item.front?.startsWith('https://cdn.shopify.com/') || kept.has(item.front)) continue;
      kept.add(item.front);
      if (previous.has(item.front)) continue;
      const card = document.createElement('article');
      const photo = document.createElement('img');
      const title = document.createElement('h3');
      title.textContent = item.title;
      card.dataset.front = item.front;
      photo.src = item.front;
      photo.loading = 'lazy';
      photo.alt = item.title + ' front';
      card.append(photo,title);
      if (item.back?.startsWith('https://cdn.shopify.com/')) {
        const turn = document.createElement('button');
        turn.type = 'button';
        turn.textContent = 'View back ↻';
        let back = false;
        turn.addEventListener('click', () => {
          back = !back;
          photo.src = back ? item.back : item.front;
          photo.alt = item.title + (back ? ' back' : ' front');
          turn.textContent = back ? 'View front ↻' : 'View back ↻';
        });
        card.append(turn);
      }
      cards.append(card);
    }
    previous.forEach((el,src) => { if (!kept.has(src)) el.remove(); });
    const note = cards.childElementCount + ' products to browse. We’re still adding gear. Admin Powers and Quick Build will open when the full store is ready.';
    if (message.textContent !== note) message.textContent = note;
  }
  async function poll() {
    if (controller || finished || document.hidden) return;
    const saved = session();
    const unavailable = 'Return to the waiting room on the device you used to start this demo.';
    if (!saved) return end(unavailable);
    const request = controller = new AbortController();
    const timeout = setTimeout(() => request.abort(), 14000);
    try {
      const response = await fetch(saved.apiBase + '/api/demo/status?gear=1', {
        cache:'no-store', redirect:'error', signal:request.signal,
        headers:{Authorization:'Bearer '+saved.token, Accept:'application/json'}
      });
      if (controller !== request) return;
      if ([401,403,404,410].includes(response.status)) return end(unavailable);
      if (!response.ok) throw Error();
      const state = await response.json();
      if (controller !== request) return;
      if (session()?.token !== saved.token || state.storefront_handle !== handle) return end(unavailable);
      if (state.phase === 'ready') {
        message.textContent = 'Your full store is ready. Try Quick Build or add your own design in Admin Powers.';
        link.textContent = 'Open full store →';
        link.href = '/collections/' + encodeURIComponent(handle) + '?preview=1';
        link.hidden = false;
        finished = true;
      } else if (state.phase === 'building' && state.first_gear?.length >= 2) {
        render(state.first_gear);
      } else if (state.phase === 'building') {
        cards.replaceChildren();
        message.textContent = 'We’re checking your first product photos. They’ll appear here automatically.';
      } else {
        end('Check the latest status of your demo in the waiting room.');
      }
    } catch (_) {
      if (controller === request) message.textContent = 'Reconnecting to your preview. Your build can continue.';
    } finally {
      clearTimeout(timeout);
      if (controller === request) {
        controller = null;
        if (!finished) timer = setTimeout(poll,20000);
      }
    }
  }
  window.addEventListener('storage', e => { if ((!e.key || e.key===key) && !session()) end('Return to the waiting room to reopen your demo.'); });
  document.addEventListener('visibilitychange', () => { stop(); if (!document.hidden) poll(); });
  window.addEventListener('pagehide',stop);
  window.addEventListener('pageshow', e => { if(e.persisted) poll(); });
  poll();
})();
