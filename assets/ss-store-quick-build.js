/* Built-in store permissions and the authenticated preview service control access.
   This UI only opens editors. A separate action in the editor creates the product. */
(function () {
  'use strict';
  const base = '/apps/ss/admin/product-lab/all-over-bag/';
  const presets = {
    polo: ['Under Armour polo', 'Start with your logo on the left chest. Check the color and placement before adding the polo to your store.'],
    hoodie: ['Duck Camo hoodie', 'We’ll fit your logo to the front and check the contrast. You can add a name and number before you finish.'],
    beanie: ['Duck Camo beanie', 'We’ll size the pattern for the cuff and fit your logo. Check the placement before adding it to your store.']
  };

  function bind(root) {
    if (root.dataset.bound || !root.querySelector('dialog').showModal) return;
    const {handle, access, scope} = root.dataset;
    const workspace = root.hasAttribute('data-workspace');
    const preview = access === 'demo' || access === 'operator';
    if (!/^[a-z0-9][a-z0-9_-]{0,149}$/.test(handle) || (!preview && access !== 'admin')) return;
    if (workspace && (!window.SSAP || window.SSAP.shopHandle !== handle || window.SSAP.isOutreachDemo || window.SSAP.isBoothDemo)) return;
    root.dataset.bound = 'true';
    const modal = root.querySelector('dialog');
    const choices = [...root.querySelectorAll('[data-choice]')];
    const status = root.querySelector('[data-notice]');
    const undo = root.querySelector('[data-undo]');
    const quick = modal.querySelector('[data-quick]');
    const full = modal.querySelector('[data-full]');
    const hide = modal.querySelector('[data-hide]');
    const query = '?store=' + encodeURIComponent(handle);
    const key = button => 'ss:quick:' + scope + ':' + button.dataset.choice;
    let active, undoTimer, session, generation = 0, launchId = 0;
    hide.hidden = workspace;

    function dismissed(button) {
      if (workspace) return false;
      try { return localStorage.getItem(key(button)) === '1'; } catch (_) { return false; }
    }
    function notice(message, restore) {
      clearTimeout(undoTimer);
      status.querySelector('span').textContent = message;
      status.hidden = false;
      undo.hidden = !restore;
      if (restore) {
        undo.onclick = () => {
          clearTimeout(undoTimer);
          try { localStorage.removeItem(key(restore)); } catch (_) {}
          status.hidden = true;
          restore.hidden = false;
          restore.focus();
        };
        undo.focus({preventScroll:true});
        undoTimer = setTimeout(() => {
          status.hidden = true;
          root.hidden = choices.every(button => button.hidden);
        }, 10000);
      }
    }
    async function eligibility() {
      if (!preview) {
        const pilot = workspace && document.getElementById('apAllOverPrintPilot');
        if (pilot && pilot.dataset.store === handle && pilot.ssAvailability) return pilot.ssAvailability;
        const response = await fetch(base + 'available' + query, {credentials:'same-origin', cache:'no-store'});
        return response.ok ? response.json() : null;
      }
      // A URL parameter, local handle or arbitrary session ID grants nothing.
      // The server verifies this against the unclaimed shop, live role and quota.
      let resume = '';
      if (access === 'demo') {
        let saved;
        try { saved = JSON.parse(localStorage.getItem('ss_anonymous_demo_v1') || 'null'); } catch (_) {}
        if (saved && saved.handle && saved.handle !== handle) return null;
        if (saved && saved.claimedAt) return null;
        resume = saved && saved.token;
        if (!resume) {
          const m = document.cookie.match(/(?:^|;\s*)ss_anonymous_demo_resume=([^;]+)/);
          if (m) resume = decodeURIComponent(m[1]);
        }
        if (typeof resume !== 'string' || !resume) return null;
      }
      const response = await fetch(base + 'quick-session' + query, {
        method:'POST', cache:'no-store', redirect:'error', credentials:'same-origin',
        headers:{'Content-Type':'application/json',Accept:'application/json'},
        body:JSON.stringify({resume_token:resume})
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (!data || data.available !== true || typeof data.access !== 'string' || !data.access) return null;
      return data;
    }
    function permitted(data, product) {
      if (preview && !(data && data.access)) return false;
      if (product === 'polo') return true;
      if (!data || data.available !== true || !['hoodie','beanie'].includes(product)) return false;
      const guard = document.getElementById('apAllOverPrintPilot');
      if (product !== 'beanie' && (data.beanie_only || (guard && guard.hasAttribute('data-beanie-only')))) return false;
      const price = data[product + '_price'];
      return (typeof price === 'string' || typeof price === 'number') && Number.isFinite(Number(price)) && Number(price) > 0;
    }
    function reveal(data) {
      choices.forEach(button => {
        button.hidden = !permitted(data, button.dataset.choice) || dismissed(button);
      });
      root.hidden = choices.every(button => button.hidden);
    }
    function openPolo(preset) {
      if (!workspace) {
        const params = new URLSearchParams({shop:handle});
        if (preview) params.set('prospect_demo','1');
        params.set('ss_build', preset ? 'polo' : 'polo-full');
        window.location.assign('/pages/admin-powers?' + params);
        return;
      }
      const s = window.SSAP;
      if (!s || s.shopHandle !== handle || typeof s.openQuickPolo !== 'function') throw Error('No editor');
      return s.openQuickPolo(preset, preview);
    }
    function guestLaunch(path, token) {
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = path;
      form.hidden = true;
      const field = document.createElement('input');
      field.type = 'hidden';
      field.name = 'quick_access';
      field.value = token;
      form.appendChild(field);
      document.body.appendChild(form);
      form.submit();
      form.remove();
    }
    async function launch(product, preset) {
      const ticket = ++launchId;
      [quick,full,hide].forEach(button => {button.disabled = true;});
      try {
        let data = session;
        if (preview && (!data || Date.now() - data.at > 30000)) {
          const response = await eligibility();
          if (launchId !== ticket || !root.isConnected) return;
          data = session = response ? {...response,at:Date.now()} : null;
        }
        if (launchId !== ticket || !permitted(data, product)) throw Error('Unavailable');
        if (modal.open && (!active || active.dataset.choice !== product)) return;
        modal.close();
        if (product === 'polo') return await openPolo(preset);
        const params = new URLSearchParams({store:handle,product});
        if (preset) params.set('quick_add','duck');
        const path = base + '?' + params;
        if (preview) guestLaunch(path, data.access);
        else window.location.assign(path);
      } catch (_) {
        modal.close();
        notice('This builder couldn’t open. Refresh the page and try again.');
      } finally {
        [quick,full,hide].forEach(button => {button.disabled = false;});
      }
    }
    choices.forEach(button => button.onclick = () => {
      active = button;
      const [title, info] = presets[button.dataset.choice];
      const drawing = button.querySelector('svg').cloneNode(true);
      const pattern = drawing.querySelector('pattern');
      if (pattern) {
        const name = pattern.id;
        pattern.id += '-modal';
        drawing.querySelectorAll('path').forEach(p => {
          if (p.getAttribute('fill') === 'url(#' + name + ')') p.setAttribute('fill','url(#' + pattern.id + ')');
        });
      }
      const illustration = modal.querySelector('[data-illustration]');
      illustration.textContent = '';
      illustration.appendChild(drawing);
      modal.querySelector('h2').textContent = title;
      modal.querySelector('p').textContent = info;
      modal.showModal();
    });
    quick.onclick = () => launch(active.dataset.choice, true);
    full.onclick = () => launch(active.dataset.choice, false);
    hide.onclick = () => {
      modal.close();
      active.hidden = true;
      try { localStorage.setItem(key(active), '1'); } catch (_) {}
      notice(active.querySelector('b').textContent + ' hidden.', active);
    };
    modal.querySelector('[data-close]').onclick = () => { ++launchId; modal.close(); };
    modal.addEventListener('cancel', () => { ++launchId; });

    async function refresh() {
      const ticket = ++generation;
      if (!workspace && choices.every(dismissed)) return;
      let destination;
      if (workspace) {
        const u = new URL(location.href);
        const value = u.searchParams.get('ss_build');
        if (u.searchParams.getAll('shop').length === 1 && u.searchParams.get('shop') === handle &&
            u.searchParams.getAll('ss_build').length === 1 && ['polo','polo-full'].includes(value)) {
          u.searchParams.delete('ss_build');
          history.replaceState(history.state, '', u.href);
          document.getElementById('apTabBtnAddProducts')?.click();
          destination = value;
        }
      }
      if (!preview) {
        reveal(null);
        if (destination) launch('polo', destination === 'polo');
      }
      let data;
      try { data = await eligibility(); } catch (_) { return; }
      if (!root.isConnected || ticket !== generation || !data) return;
      session = {...data,at:Date.now()};
      reveal(session);
      if (preview && destination) launch('polo', destination === 'polo');
    }
    window.addEventListener('pagehide', () => {
      ++generation;
      ++launchId;
      session = null;
      clearTimeout(undoTimer);
      if (modal.open) modal.close();
      status.hidden = true;
      root.hidden = true;
      choices.forEach(button => {button.hidden = true;});
    });
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
    refresh();
  }
  function start() { document.querySelectorAll('[data-ss-quick]').forEach(bind); }
  if (document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', start, {once:true});
  else setTimeout(start, 0);
})();
