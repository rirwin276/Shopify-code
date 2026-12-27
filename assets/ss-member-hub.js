/* Only show updates for the memberships rendered on this request. Never infer access from browser storage. */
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
  const list = get('updates');
  if (!list) return;
  const stores = data('stores').filter(s => s && s.status === 'live' && s.name &&
    ['member','admin'].includes(s.role) && /^[a-z0-9_-]+$/.test(s.handle));
  const now = Date.now();
  const recent = t => t <= now && t > now - 30 * 86400000;
  const byDate = (a,b) => b.time - a.time;
  const format = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric'});

  function notice({title,name,image,time,productPath}) {
    const row = document.createElement('li');
    const thumb = document.createElement('img');
    thumb.alt = '';
    thumb.width = thumb.height = 64;
    thumb.decoding = 'async';
    thumb.referrerPolicy = 'no-referrer';
    thumb.onerror = () => thumb.remove();
    thumb.src = image;
    const copy = document.createElement('div');
    const heading = document.createElement('strong');
    heading.textContent = title;
    const product = document.createElement('p');
    product.textContent = name;
    copy.append(heading,product);
    const date = document.createElement('time');
    date.dateTime = new Date(time).toISOString();
    date.textContent = format.format(time);
    if(typeof productPath==='string' && /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?products\/[a-z0-9_-]+$/i.test(productPath)){
      const link=document.createElement('a');
      link.href=productPath;
      link.className='smh-product-link';
      link.append(thumb,copy,date);
      row.append(link);
    }else row.append(thumb,copy,date);
    return row;
  }

  // Store previews are ready with the page, independent of catalog availability.
  const updates = [];
  for (const store of stores) {
    const item = (store.items || []).find(p => p && p.title && p.image && recent(p.published * 1000));
    if (item) updates.push({productPath:item.url,title:'New at ' + store.name, name:item.title, image:item.image, time:item.published * 1000});
  }
  updates.sort(byDate).slice(0,3).forEach(update => list.append(notice(update)));
  get('empty').hidden = list.childElementCount > 0;

  // Reserve at most one line for catalog news. Never let a late response replace a newer release.
  let releaseRow, releaseTime = 0;
  function announce(entry) {
    if (!root.isConnected || !entry || entry.time <= releaseTime) return;
    const row = notice(entry);
    if(!entry.gate){
      const link=document.createElement('a');
      link.className='smh-product-link';
      link.href='/pages/private-storefronts#product-catalog';
      link.title='Browse the catalog';
      link.append(...Array.from(row.children));
      row.append(link);
    }
    if (releaseRow) releaseRow.replaceWith(row);
    else list.append(row);
    releaseRow = row;
    releaseTime = entry.time;
    get('empty').hidden = true;
  }
  const releases = data('releases')
    .filter(p => p && p.name && p.image && recent(Date.parse(p.date)))
    .map(p => ({...p, title:'New in the catalog', time:Date.parse(p.date)})).sort(byDate);
  announce(releases.find(p => !p.gate && !/^aop/.test(p.id)));

  // Limited releases require both an explicit admin membership and current availability.
  async function checkLimitedReleases() {
    if (!releases.some(p => p.gate)) return;
    const pilots = stores.filter(s => s.role === 'admin' && ['full','beanie'].includes(s.pilot));
    const store = pilots.find(s => s.pilot === 'full') || pilots[0];
    if (!store) return;
    try {
      const res = await fetch('/apps/ss/admin/product-lab/all-over-bag/available?store=' +
        encodeURIComponent(store.handle),{cache:'no-store',credentials:'same-origin'});
      if (!res.ok) return;
      const allowed = await res.json();
      if (!allowed || allowed.available !== true) return;
      const limited = store.pilot === 'beanie' || allowed.beanie_only;
      if (limited ? !allowed.beanie_price : !allowed.price) return;
      announce(releases.find(p => p.gate && allowed[p.gate] && (!limited || p.id === 'aop458')));
    } catch (_) { /* No verified release to show. */ }
  }
  // Public products have no release dates. Keep a baseline of public IDs only, then
  // label later additions as new to this browser. Never treat the first visit as a launch.
  async function checkPublicCatalog() {
    const key = 'ss_public_catalog_seen_v1';
    try {
      const memo = JSON.parse(localStorage.getItem(key) || 'null');
      const known = new Map(memo && Array.isArray(memo.entries) ? memo.entries : []);
      const response = await fetch('https://printfulautomation-production.up.railway.app/public/catalog',
        {credentials:'omit',referrerPolicy:'no-referrer',cache:'default'});
      if (!response.ok) return;
      const result = await response.json();
      if (!result || !result.ok || !Array.isArray(result.products)) return;
      const rows = result.products.filter(p => p && typeof p.id === 'string' &&
        /^[a-z0-9_]{1,60}$/.test(p.id) && !/^aop/.test(p.id));
      if (rows.length < 10) return;
      const established = known.size >= 10, additions = [];
      for (const row of rows) {
        if (!known.has(row.id)) known.set(row.id, established ? now : 0);
        const time = known.get(row.id);
        if (!recent(time) || !row.name || !row.image || releases.some(p => p.id === row.id)) continue;
        const image = new URL(row.image, location.origin);
        if (image.protocol !== 'https:' || !['cdn.shopify.com','files.cdn.printful.com','printfulautomation-production.up.railway.app'].includes(image.hostname)) continue;
        additions.push({title:'New to you', name:row.name, image:image.href, time});
      }
      localStorage.setItem(key, JSON.stringify({entries:Array.from(known).slice(-300)}));
      announce(additions.sort(byDate)[0]);
    } catch (_) { /* A private browser or an offline catalog can still show store updates. */ }
  }
  checkLimitedReleases();
  checkPublicCatalog();
})();
