/* Built-in store permissions and the authenticated preview service control access.
   This UI only opens editors. A separate action in the editor creates the product. */
(function () {
  'use strict';
  const base = '/apps/ss/admin/product-lab/all-over-bag/';
  function bind(root) {
    if (root.dataset.bound || new URLSearchParams(location.search).get('booth_view')==='1') return;
    const {handle, access, scope} = root.dataset;
    const workspace = root.hasAttribute('data-workspace');
    const preview = access === 'demo' || access === 'operator';
    if (!/^[a-z0-9][a-z0-9_-]{0,149}$/.test(handle) || (!preview && access !== 'admin')) return;
    if (workspace && (!window.SSAP || window.SSAP.shopHandle !== handle || window.SSAP.isOutreachDemo || window.SSAP.isBoothDemo)) return;
    root.dataset.bound = 'true';
    const aopAdmin = access === 'admin' && ['stella-sage-3978','champ-snackz-demo-649e9f','j-combs-and-company-llc-2906'].includes(handle);
    const modal = root.querySelector('dialog');
    const choices = [...root.querySelectorAll('[data-choice]')];
    const status = root.querySelector('[data-notice]');
    const query = '?store=' + encodeURIComponent(handle);
    const rail = root.querySelector('.ssq-options');
    const arrows = [...root.querySelectorAll('[data-scroll]')];
    const hint = status.textContent;
    const key = 'ss:qb:' + (preview ? 'preview' : 'admin') + ':closed';
    const preference = 'ss:qb:changed:' + handle;
    let session, generation = 0, launchId = 0, launching = false, closedHere = false;

    function closed() {
      try {
        const data = JSON.parse(sessionStorage.getItem(key) || '[]');
        return Array.isArray(data) ? data : [];
      } catch (_) { return []; }
    }
    function dismissed() {
      return !workspace && (root.hasAttribute('data-muted') || closedHere || closed().includes(scope));
    }
    function position() {
      const max = rail.scrollWidth - rail.clientWidth;
      arrows.forEach(a => {
        a.hidden = max < 2;
        a.disabled = a.dataset.scroll === '1' ? rail.scrollLeft >= max-2 : rail.scrollLeft < 2;
      });
    }
    arrows.forEach(a => a.onclick = () => {
      const first = rail.querySelector('.ssq-player') || choices.find(b => !b.hidden);
      if (!first) return;
      rail.scrollBy({left:Number(a.dataset.scroll)*(first.offsetWidth+10)*Math.max(1,Math.floor(rail.clientWidth/(first.offsetWidth+10))),
        behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    });
    rail.addEventListener('scroll', position, {passive:true});
    if (window.ResizeObserver) new ResizeObserver(position).observe(rail);
    else window.addEventListener('resize',position);
    if (modal) {
      root.querySelector('[data-dismiss]').onclick = () => modal.showModal();
      modal.querySelector('[data-keep]').onclick = () => modal.close();
      modal.querySelector('[data-hide]').onclick = () => {
        modal.close();
        ++launchId; ++generation;
        closedHere = true;
        try { sessionStorage.setItem(key, JSON.stringify([...new Set([...closed(),scope])])); } catch (_) {}
        root.hidden = true;
      };
    }
    // A store preference is committed separately from the logo/rebuild form.
    const settings = workspace && !preview && document.querySelector('[data-qb-settings]');
    if (settings) {
      const box = settings.querySelector('input');
      const result = settings.querySelector('[data-qb-result]');
      settings.hidden = false;
      box.onchange = async () => {
        const hidden = box.checked;
        box.disabled = true;
        result.textContent = 'Saving…';
        try {
          const r = await fetch(base+'quick-preference'+query, {method:'POST',credentials:'same-origin',
            redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({hidden})});
          if (!r.ok || (await r.json()).hidden !== hidden) throw Error();
          result.textContent = hidden ? 'Hidden on the storefront for all admins.' : 'Shown on the storefront for all admins.';
          try {
            if (!hidden) sessionStorage.setItem(key, JSON.stringify(closed().filter(s => s!==scope)));
            localStorage.setItem(preference, JSON.stringify({hidden,at:Date.now()}));
          } catch (_) {}
        } catch (_) {
          box.checked = !hidden;
          result.textContent = 'Couldn’t save this change. Please try again.';
        } finally { box.disabled = false; }
      };
    }
    function applyPreference(value) {
      if (preview || !value) return;
      try {
        const update = JSON.parse(value);
        if (typeof update.hidden !== 'boolean' || update.at < performance.timeOrigin) return;
        root.toggleAttribute('data-muted', update.hidden);
        if (settings) settings.querySelector('input').checked = update.hidden;
        if (!workspace) {
          if (update.hidden) root.hidden = true;
          else { closedHere=false; refresh(); }
        }
      } catch (_) {}
    }
    window.addEventListener('storage', e => { if (e.key === preference) applyPreference(e.newValue); });
    // The card samples the thumbnail. The print editor tests the original art
    // against the actual fabric before committing a color.
    function tint() {
      const logo = document.querySelector(workspace ? '#apSettingsLogoPreview img,.ap-hero-logo img' : '.ps-logo-img');
      const src = logo && (logo.currentSrc || logo.src);
      if (!src) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width=canvas.height=48;
          const ctx=canvas.getContext('2d');
          ctx.drawImage(img,0,0,48,48);
          const px=ctx.getImageData(0,0,48,48).data, bins=new Map();
          let opaque=0,cream=0;
          for (let i=0;i<px.length;i+=4) {
            if (px[i+3]<160) continue;
            opaque++;
            if ((px[i]-252)**2+(px[i+1]-249)**2+(px[i+2]-239)**2<64**2) cream++;
            const rgb=[px[i],px[i+1],px[i+2]];
            if (Math.max(...rgb)-Math.min(...rgb)<32) continue;
            const id=rgb.map(x=>x>>5).join('');
            const bin=bins.get(id)||{rgb,count:0};
            bin.count++; bins.set(id,bin);
          }
          const ranked=[...bins.values()].sort((a,b)=>b.count-a.count);
          if (opaque) {
            const [r,g,b]=ranked[0]?.rgb||[0,0,0];
            let matching=0;
            for (let i=0;i<px.length;i+=4) {
              if (px[i+3]>=160&&(px[i]-r)**2+(px[i+1]-g)**2+(px[i+2]-b)**2<64**2) matching++;
            }
            const ice=cream*2>opaque?'#a60d47':!ranked.length||matching*2>opaque?'#fcf9ef':'rgb('+[r,g,b].join(',')+')';
            root.style.setProperty('--qb-ice',ice);
          }
          if (!ranked.length) return;
          const one=ranked[0].rgb, two=ranked.find(b=>Math.hypot(...b.rgb.map((x,i)=>x-one[i]))>115);
          root.style.setProperty('--qb-a','rgb('+one.join(',')+')');
          root.style.setProperty('--qb-b',two?'rgb('+two.rgb.join(',')+')':Math.max(...one)>180?'#14283e':'#faf6ed');
        } catch (_) {}
      };
      img.src=src;
    }
    let tinted=false;
    async function eligibility() {
      if (!preview) {
        if (!aopAdmin) return null;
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
      if (!aopAdmin || !data || data.available !== true || !['hoodie','beanie'].includes(product)) return false;
      const guard = document.getElementById('apAllOverPrintPilot');
      if (product !== 'beanie' && (data.beanie_only || (guard && guard.hasAttribute('data-beanie-only')))) return false;
      const price = data[product + '_price'];
      return (typeof price === 'string' || typeof price === 'number') && Number.isFinite(Number(price)) && Number(price) > 0;
    }
    let loadingPicks;
    async function addPlayers(){
      if(preview||!root.dataset.pickSport||rail.querySelector('.ssq-player'))return;
      const url='/apps/ss/pro-builder-assets/designs/';
      const menu=await fetch(url+'sport-picks-v1.json').then(r=>r.json());
      const picks=menu[root.dataset.pickSport];
      if(!Array.isArray(picks))return;
      const module=await import(url+'team-v1.js');
      const cards=await Promise.all(picks.map(async pick=>{
        const painter=await module.load(pick.template);
        const button=document.createElement('button'),canvas=document.createElement('canvas');
        canvas.width=canvas.height=256;
        canvas.style.cssText='width:68px;height:68px;border-radius:8px';
        const [r,g,b]=pick.colors.slice(0,6).match(/../g).map(n=>parseInt(n,16));
        canvas.style.backgroundColor=r*.299+g*.587+b*.114>140?'#293446':'#f5ecdb';
        painter.draw(canvas,pick.template,pick.sample,pick.digits,pick.colors);
        button.type='button';button.className='ssq-choice ssq-player';
        const title=document.createElement('b'),sub=document.createElement('small');
        title.textContent=pick.name;sub.textContent='Personalizable tee';
        button.append(canvas,title,sub);
        button.onclick=()=>{
          if(workspace&&window.apOpenSportPick)return window.apOpenSportPick(pick.template);
          const params=new URLSearchParams({shop:handle});
          location.assign('/pages/admin-powers?'+params+'#quick-build/'+pick.template)
        };
        return button
      }));
      if(root.isConnected){rail.prepend(...cards);position()}
    }
    function reveal(data) {
      choices.forEach(button => { button.hidden = !permitted(data, button.dataset.choice); });
      if(workspace)document.dispatchEvent(new Event('ss:quick-options'));
      root.hidden = dismissed() || choices.every(button => button.hidden);
      if (!root.hidden) {
        position();
        loadingPicks ||= addPlayers().catch(()=>{loadingPicks=null});
        if (!tinted) { tinted=true; tint(); }
      }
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
    function resetLaunch() {
      launching=false;
      root.removeAttribute('aria-busy');
      choices.forEach(button=>button.disabled=false);
      status.textContent=hint;
    }
    async function launch(product, look) {
      if (launching) return;
      const ticket = ++launchId;
      launching=true;
      root.setAttribute('aria-busy','true');
      status.textContent='Opening your '+product+' preview…';
      choices.forEach(button=>button.disabled=true);
      try {
        let data = session;
        if (preview && (!data || Date.now() - data.at > 30000)) {
          const response = await eligibility();
          if (launchId !== ticket || !root.isConnected) return;
          data = session = response ? {...response,at:Date.now()} : null;
        }
        if (launchId !== ticket || !permitted(data, product)) throw Error('Unavailable');
        if (product === 'polo') {
          await openPolo(look === 'polo');
          if (workspace) resetLaunch();
        } else {
          const params = new URLSearchParams({store:handle,product,quick_add:look});
          const path = base + '?' + params;
          if (preview) guestLaunch(path, data.access);
          else window.location.assign(path);
        }
        // Unlock if navigation was cancelled.
        setTimeout(()=>{ if (ticket===launchId && launching) resetLaunch(); },8000);
      } catch (_) {
        resetLaunch();
        status.textContent='Couldn’t open this preview. Refresh and try again.';
      }
    }
    choices.forEach(button => button.onclick = () => launch(button.dataset.choice, button.dataset.look));

    async function refresh() {
      const ticket = ++generation;
      if (dismissed()) { root.hidden=true; return; }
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
      if (!preview && destination) launch('polo', destination);
      let data;
      try { data = await eligibility(); } catch (_) {}
      if (!root.isConnected || ticket !== generation) return;
      // Render the complete rail together. A temporary single card changes scroll snap.
      if (!data) { if (!preview) reveal(null); else root.hidden=true; return; }
      session = {...data,at:Date.now()};
      reveal(session);
      if (preview && destination) launch('polo', destination);
    }
    window.addEventListener('pagehide', () => {
      ++generation;
      ++launchId;
      session = null;
      resetLaunch();
      if (modal && modal.open) modal.close();
      if (preview) root.hidden = true;
    });
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      try { applyPreference(localStorage.getItem(preference)); } catch (_) {}
      refresh();
    });
    refresh();
  }
  function start() { document.querySelectorAll('[data-ss-quick]').forEach(bind); }
  // Deferred workspace scripts register eligibility and polo launch on DOMContentLoaded.
  if (document.readyState === 'loading' ||
      (document.readyState === 'interactive' && document.currentScript?.defer && !document.currentScript.async))
    document.addEventListener('DOMContentLoaded', start, {once:true});
  else setTimeout(start, 0);
})();
