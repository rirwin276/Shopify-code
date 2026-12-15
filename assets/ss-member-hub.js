/* Each card is built from this account's server-rendered memberships. Never infer access from browser storage. */
(() => {
  'use strict';
  const root = document.querySelector('[data-member-hub]');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = 'true';
  const old = document.querySelector('[data-ss-member-home-control]');
  const wrapper = old && old.closest('.shopify-section');
  if (wrapper && !wrapper.contains(root)) wrapper.classList.add('ss-member-control-section');
  const get = key => root.querySelector('[data-' + key + ']');
  const data = key => {
    try {
      const list = JSON.parse(get(key).textContent);
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  };
  const stores = data('stores').filter(s => s && /^[a-z0-9_-]+$/.test(s.handle) && s.name);
  const products = data('releases');
  let arrivals = [], currentAvailability;
  const now = Date.now();
  const recent = value => Number.isFinite(value) && value <= now && now - value < 30 * 86400000;
  const latest = store => (store.items || []).filter(p => recent(Number(p.published) * 1000));
  const dashboard = get('dashboard').getAttribute('href');
  const start = get('start').getAttribute('href');
  const owns = s => s && s.role === 'admin' && s.status === 'live' &&
    s.adminUrl === '/pages/admin-powers?shop=' + s.handle;
  const el = (tag, name, text) => {
    const n = document.createElement(tag);
    if (name) n.className = 'smh-' + name;
    if (text) n.textContent = text;
    return n;
  };
  const link = (url, label, cls) => {
    const n = el('a', cls, label);
    n.href = url;
    return n;
  };
  const icon = key => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href','#smh-' + key);
    svg.appendChild(use);
    return svg;
  };
  const pic = (target, src, fallback, aboveFold, backup) => {
    const showFallback = () => {target.textContent = fallback; target.classList.add('smh-placeholder');};
    if (!src) return showFallback();
    const im = el('img');
    im.alt = '';
    im.decoding = 'async';
    im.loading = aboveFold ? 'eager' : 'lazy';
    im.referrerPolicy = 'no-referrer';
    im.addEventListener('error', () => {
      if (im.parentNode !== target) return;
      if (backup && backup !== src) {
        im.remove();
        pic(target, backup, fallback, aboveFold);
      } else showFallback();
    }, {once:true});
    target.appendChild(im);
    im.src = src;
  };
  const letters = name => name.trim().split(/\s+/).slice(0,2).map(w => w.charAt(0)).join('').toUpperCase();
  const spot = get('spot'), rail = get('switcher');
  const liveStore = s => s && s.status === 'live' && s.url;
  let selected;
  function makeSelector(store) {
    const b = el('button', 'tab');
    b.type = 'button';
    const mark = el('span','mini');
    mark.setAttribute('aria-hidden','true');
    pic(mark, store.logo, letters(store.name));
    b.append(mark, el('span', 'tab-name', store.name));
    b.title = store.name;
    if (latest(store).length) b.append(el('span','fresh','New'));
    b.addEventListener('click', () => {
      if (store !== selected) {
        render(store);
        get('notice').textContent = 'Showing ' + store.name;
        try { sessionStorage.setItem('ss_member_home_choice',store.handle); } catch (_) {}
      }
      rail.scrollLeft = Math.max(0, b.offsetLeft - (rail.clientWidth - b.offsetWidth)/2);
    });
    rail.appendChild(b);
  }
  function spotlight(store) {
    if (!store) return;
    Array.from(rail.children).forEach((b,i) => b.setAttribute('aria-pressed', String(stores[i] === store)));
    get('empty').hidden = true;
    get('name').textContent = store.name;
    get('name').classList.toggle('smh-long', store.name.length > 23);
    const role = store.role === 'admin' ? 'Store admin' : 'Member';
    const status = {building:'Building', sleeping:'Sleeping', waking:'Waking up', locked:'Locked'};
    const live = liveStore(store);
    const count = Number.isInteger(store.count) && store.count > 0 ? '   /   ' + store.count + (store.count === 1 ? ' product' : ' products') : '';
    get('role').textContent = role + (live ? count : '   /   ' + (status[store.status] || 'Unavailable'));
    const state = get('state');
    state.hidden = !!live;
    state.textContent = live ? '' : (store.status === 'building' ? 'Follow the build on your dashboard.' : 'Open your dashboard to check this store’s status.');
    const art = get('art'), actions = get('actions');
    art.textContent = actions.textContent = '';
    art.classList.remove('smh-placeholder');
    pic(art,store.logo || store.art,letters(store.name),true);
    if (live) {
      if (owns(store)) {
        const admin = link(store.adminUrl,'Admin','btn smh-gold');
        admin.setAttribute('aria-label','Admin for ' + store.name);
        actions.append(admin);
      }
      const shop = link(store.url,'Shop store',owns(store)?'btn smh-light':'btn smh-gold');
      shop.append(icon('next'));
      actions.append(shop);
    } else actions.append(link(dashboard,'View status','btn smh-gold'));
    spot.hidden = false;
  }
  function shelf(store) {
    const section = get('recent'), container = get('products');
    container.textContent = '';
    section.hidden = true;
    get('browse').removeAttribute('href');
    get('recency').textContent = '';
    root.querySelector('#smh-store-label').textContent = '';
    if (!liveStore(store) || !store.items || !store.items.length) return;
    const fresh = latest(store);
    const rows = (fresh.length ? fresh : store.items).slice(0,4);
    get('recency').textContent = fresh.length ? 'Just added' : 'In your store';
    root.querySelector('#smh-store-label').textContent = store.name;
    get('browse').href = store.url;
    container.dataset.quantity = String(rows.length);
    for (const p of rows) {
      if (!p.url || !p.title) continue;
      const card = link(p.url,'','item');
      const frame = el('div','photo');
      pic(frame,p.image,letters(store.name));
      if (fresh.length) {
        const date = new Date(p.published * 1000);
        const label = el('time','stamp',date.toLocaleDateString('en-US',{month:'short', day:'numeric'}));
        label.dateTime = date.toISOString();
        frame.append(label);
      }
      const meta = el('div','meta');
      meta.append(el('h3','',p.title),el('span','price',p.price));
      if (rows.length === 1) {
        const detail = el('span','link','View product');
        detail.append(icon('next'));
        meta.append(detail);
      }
      card.append(frame,meta);
      container.append(card);
    }
    container.scrollLeft = 0;
    section.hidden = !container.childElementCount;
  }

  // Members prepare their own request. No recipient lookup, automatic send or publish.
  const dialog = get('ask'), draft = get('draft'), note = get('copy-result');
  let opener;
  function ask(store, item, trigger) {
    opener = trigger;
    draft.value = 'Could we add the ' + item.name + ' to ' + store.name + '? I’d love to order one. It’s in Add Products under Admin on Stella & Sage.';
    note.textContent = '';
    get('share').hidden = !navigator.share;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open','');
    get('close').focus();
  }
  get('close').onclick = () => {
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
    if (opener) opener.focus();
  };
  get('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      note.textContent = 'Copied. Paste it into a message to your admin.';
    } catch (_) {
      draft.focus(); draft.select();
      note.textContent = 'Use Copy on the selected message.';
    }
  };
  get('share').onclick = async () => {
    try { await navigator.share({text: draft.value}); }
    catch (e) { if (e.name !== 'AbortError') note.textContent = 'Use Copy message to send it yourself.'; }
  };
  function catalog(store, allowed) {
    const box = get('suggestions'), all = get('all'), admin = owns(store);
    // Keep the current selection in place if the user is already navigating a suggestion.
    if (selected !== store || (allowed && box.contains(document.activeElement))) return;
    const eligible = arrivals.concat(products).filter(p => {
      if (p.date && Date.parse(p.date) > now) return false;
      if (!p.gate) return true;
      return admin && allowed && allowed[p.gate] && (!(store.pilot === 'beanie' || allowed.beanie_only) || p.id === 'aop458');
    });
    const suggestions = eligible.slice(0,3);
    const newItems = suggestions.filter(p => recent(Date.parse(p.date)));
    currentAvailability = allowed;
    get('kicker').textContent = newItems.length ? 'New to Stella & Sage' : 'Stella & Sage catalog';
    root.querySelector('#smh-catalog-title').textContent = admin ? 'Add to your store' : store ? 'Want this in your store?' : 'Ideas for your store';
    all.hidden = !admin;
    if (admin) all.href = store.adminUrl + '&suggest=all';
    else all.removeAttribute('href');
    box.textContent = '';
    for (const p of suggestions) {
      const tile = el('article','idea'), frame = el('div','shot'), copy = el('div','idea-copy');
      pic(frame,p.image,letters(p.name),false,p.backup);
      if (newItems.includes(p) || p.discovered) copy.append(el('span','newtag',p.discovered ? 'New to you' : 'New'));
      copy.append(el('h3','',p.name));
      let cta;
      if (admin) {
        cta = link(store.adminUrl + '&suggest=' + encodeURIComponent(p.id),'Add to store','more');
        cta.append(icon('plus'));
        cta.setAttribute('aria-label','Add ' + p.name + ' to ' + store.name);
      } else if (store) {
        cta = el('button','more','Ask your admin');
        cta.type = 'button';
        cta.setAttribute('aria-label','Ask your admin about the ' + p.name);
        cta.onclick = () => ask(store,p,cta);
        cta.append(icon('next'));
      } else {
        cta = link(start,'Start a store','more');
        cta.append(icon('next'));
      }
      copy.append(cta);
      tile.append(frame,copy);
      box.append(tile);
    }
    get('catalog').hidden = !box.childElementCount;
  }
  const access = new Map();
  async function eligibleReleases(store) {
    if (!owns(store) || !['full','beanie'].includes(store.pilot)) return;
    if (!access.has(store.handle)) {
      access.set(store.handle,fetch('/apps/ss/admin/product-lab/all-over-bag/available?store=' +
        encodeURIComponent(store.handle),{cache:'no-store',credentials:'same-origin'})
        .then(r=>r.ok ? r.json() : null).catch(()=>null));
    }
    const allowed = await access.get(store.handle);
    if (!allowed || allowed.available !== true) return;
    if ((store.pilot === 'beanie' || allowed.beanie_only) ? !allowed.beanie_price : !allowed.price) return;
    catalog(store,allowed);
  }
  function render(store) {
    selected = store;
    spotlight(store);
    shelf(store);
    get('catalog').hidden = true;
    if (!store || liveStore(store)) {
      catalog(store);
      eligibleReleases(store);
    } else {
      get('suggestions').textContent = '';
      get('all').removeAttribute('href');
    }
  }
  // The public endpoint only timestamps the request. Compare complete public snapshots instead.
  // Keep only public IDs and first-seen times on this device. No store or customer identifiers.
  async function checkPublicCatalog() {
    const key = 'ss_public_catalog_seen_v1';
    try {
      const memo = JSON.parse(localStorage.getItem(key) || 'null');
      const known = new Map(memo && Array.isArray(memo.entries) ? memo.entries : []);
      const response = await fetch('https://printfulautomation-production.up.railway.app/public/catalog',
        {credentials:'omit',referrerPolicy:'no-referrer',cache:'default'});
      if (!response.ok) return;
      const result = await response.json();
      if (!result || !result.ok || !Array.isArray(result.products) || result.products.length < 10) return;
      const established = known.size >= 10, additions = [];
      for (const row of result.products) {
        if (!row || !/^[a-z0-9_]{1,60}$/.test(row.id) || /^aop/.test(row.id)) continue;
        if (!known.has(row.id)) known.set(row.id, established ? now : 0);
        if (!recent(known.get(row.id)) || !row.name || !row.image || products.some(p => p.id === row.id)) continue;
        const image = new URL(row.image, location.origin);
        if (image.protocol !== 'https:' || !['cdn.shopify.com','files.cdn.printful.com','printfulautomation-production.up.railway.app'].includes(image.hostname)) continue;
        additions.push({id:row.id, name:row.name, image:image.href, discovered:known.get(row.id)});
      }
      localStorage.setItem(key, JSON.stringify({entries:Array.from(known).slice(-300)}));
      if (additions.length && root.isConnected) {
        arrivals = additions.sort((a,b)=>b.discovered-a.discovered);
        if ((!selected || liveStore(selected)) && !get('suggestions').contains(document.activeElement)) {
          catalog(selected,currentAvailability);
        }
      }
    } catch (_) { /* Blocked storage or unavailable catalog leaves the curated picks intact. */ }
  }
  let pick;
  try {
    const preference = sessionStorage.getItem('ss_member_home_choice');
    pick = stores.find(s => s.handle === preference && liveStore(s));
  } catch (_) {}
  if (stores.length > 1) {
    stores.forEach(makeSelector);
    rail.hidden = false;
  }
  render(pick || stores[0]);
  const active = rail.querySelector('[aria-pressed="true"]');
  if (active) rail.scrollLeft = Math.max(0, active.offsetLeft - 8);
  // Load after the hero and store products. This request never holds up navigation.
  if ('IntersectionObserver' in window) {
    const watch = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        watch.disconnect();
        checkPublicCatalog();
      }
    }, {rootMargin:'180px'});
    watch.observe(get('catalog'));
  }
})();
