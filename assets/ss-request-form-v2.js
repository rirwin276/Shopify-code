(function () {
  'use strict';

  var path = window.location.pathname || '';
  var isRequestPage =
    path.indexOf('/pages/request-storefront-form') === 0 ||
    path.indexOf('/pages/private-storefronts') === 0 ||
    path.indexOf('/pages/storefront') === 0 ||
    path.indexOf('/pages/request') === 0;
  var isAdminPage = path.indexOf('/pages/admin-powers') === 0;

  /* This asset used to run on every page and rewrite links by reading their
   * visible text. Article titles such as “How to Start a School Store” and the
   * “Open my dashboard” card were therefore mistaken for create-store CTAs.
   * The asset is now strictly scoped to the two pages it actually supports.
   */
  if (!isRequestPage && !isAdminPage) return;

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function labelFor(element) {
    if (!element) return null;
    if (element.id) {
      var direct = qs('label[for="' + element.id + '"]');
      if (direct) return direct;
    }
    var field = element.closest ? element.closest('.sf-field') : null;
    return field ? qs('.sf-label', field) : null;
  }

  function hideField(selector) {
    var element = qs(selector);
    if (!element) return;
    var field = element.closest ? element.closest('.sf-field') : null;
    if (field) field.classList.add('ss-request-v2-hidden');
    element.required = false;
    element.disabled = true;
  }

  function getUploaderBase() {
    var fallback = 'https://studio-uploader-production.up.railway.app';
    if (window.SF_UPLOADER_BASE) return String(window.SF_UPLOADER_BASE).replace(/\/+$/, '');
    try {
      if (typeof SF_UPLOADER_BASE !== 'undefined' && SF_UPLOADER_BASE) {
        return String(SF_UPLOADER_BASE).replace(/\/+$/, '');
      }
    } catch (error) {}
    return fallback;
  }

  function wireRequestLogin() {
    var loginHref = '/account/login?return_to=' + encodeURIComponent('/pages/request-storefront-form');
    qsa('[data-storefront-request-form] .sf-auth-actions a.sf-btn--solid').forEach(function (link) {
      link.setAttribute('href', loginHref);
      link.removeAttribute('onclick');
    });
  }

  function simplifyForm(form) {
    if (!form || form.dataset.ssRequestV2Ready === '1') return;
    form.dataset.ssRequestV2Ready = '1';
    document.documentElement.classList.add('ss-request-v2');

    hideField('[name="user_count"]');
    hideField('[name="duration"]');
    hideField('#BranchInput');


    var military = qs('#MilitaryBranch');
    if (military) military.classList.add('ss-request-v2-hidden');


    var organization = qs('#OrgType');
    if (organization) {
      organization.innerHTML = '<option value="" disabled selected>Select store type...</option><option value="Sports Team">Sports Team</option><option value="Small Business">Small Business</option><option value="Other">Other</option>';
      organization.required = true;
      var organizationLabel = labelFor(organization);
      if (organizationLabel) organizationLabel.textContent = 'Store Type *';
      organization.addEventListener('change', function () {
        var hidden = qs('#SF_TYPE_OF_STORE');
        if (hidden) hidden.value = organization.value || '';
        if (typeof window.updateSubmitEnabled === 'function') window.updateSubmitEnabled();
      });
    }

    var color = qs('#PrimaryColor');
    if (color) {
      var colorLabel = labelFor(color);
      if (colorLabel) colorLabel.textContent = 'Preferred Default Shirt Color *';
      var colorField = color.closest ? color.closest('.sf-field') : null;
      var help = colorField ? qs('.sf-help', colorField) : null;
      if (help) help.textContent = 'Pick the shirt color you want shown first in your store. You can still offer other colors later.';
    }

    var title = qs('.sf-h1');
    if (title) title.textContent = 'Request a Storefront';
    var subtitle = qs('.sf-sub');
    if (subtitle) subtitle.textContent = 'Upload your logo, pick a preferred shirt color, and we will build your private merch store.';

    var logoText = qs('#MainLogoText');
    if (logoText) logoText.textContent = 'Upload & review logo';

    var drop = qs('#MainLogoDrop');
    if (drop && drop.dataset.ssRequestV2Wired !== '1') {
      drop.dataset.ssRequestV2Wired = '1';
      drop.classList.add('ss-request-upload-card');
      if (!qs('.ss-request-upload-button', drop)) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'ss-request-upload-button';
        button.textContent = 'Choose Image';
        drop.appendChild(button);
      }
    }

    qsa('.sf-legend').forEach(function (legend) {
      if (/basics/i.test(legend.textContent || '')) legend.textContent = 'Store Details';
      if (/logo/i.test(legend.textContent || '')) legend.textContent = 'Logo Upload';
    });

    if (typeof window.openUploaderModal === 'function' && !window.__ssRequestOpenPatched) {
      window.__ssRequestOpenPatched = true;
      window.openUploaderModal = function () {
        var modal = qs('#sf-uploader-modal');
        var iframe = qs('#sf-uploader-iframe');
        if (!modal || !iframe) return false;
        if (modal.parentNode !== document.body) document.body.appendChild(modal);
        iframe.contentWindow.location.replace(getUploaderBase() + '/ui?embed=1&return=postmessage&slot=main&mode=request&autopick=1');
        modal.classList.remove('sf-hidden');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        return false;
      };
    }

    wireRequestLogin();
    document.dispatchEvent(new Event("ss:request-ready"));
  }

  function waitForForm() {
    var mounted = qs('#sf-request-form');
    if (mounted) { simplifyForm(mounted); return; }
    var attempts = 0;
    var timer = window.setInterval(function () {
      attempts += 1;
      var form = qs('#sf-request-form');
      if (form) {
        window.clearInterval(timer);
        simplifyForm(form);
      } else if (attempts >= 100) {
        window.clearInterval(timer);
      }
    }, 80);
  }

  function installAdminGuards() {
    if (!document.head || document.getElementById('ss-admin-no-flash-guards')) return;

    var style = document.createElement('style');
    style.id = 'ss-admin-no-flash-guards';
    style.textContent = [
      '.ap-share-overlay:not(.open),.ap-frw-overlay:not(.open),.ap-frd-overlay:not(.open),.ap-nuke-overlay:not(.open),.ap-rebuild-overlay:not(.open),.ap-editor-overlay:not(.open){display:none!important;visibility:hidden!important;pointer-events:none!important;opacity:0!important}',
      '.ap-main-panel:not(.active){display:none!important}',
      '.ap-main-panel.active{display:block!important}',
      '.ap-frw-overlay:not(.open) .ap-frw-step-content{display:none!important}',
      '.ap-frw-overlay.open .ap-frw-step-content:not(.ap-frw-active){display:none!important}',
      '.ap-frw-overlay.open .ap-frw-step-content.ap-frw-active{display:flex!important;flex-direction:column!important}',
      'html.ss-frw-modal-open,body.ss-frw-modal-open{overflow:hidden!important;overscroll-behavior:none!important}',
      '.ap-frw-overlay.open{position:fixed!important;inset:0!important;width:100vw!important;height:calc(var(--ss-frw-vh,1vh)*100)!important;overflow:hidden!important;align-items:center!important;justify-content:center!important}',
      '.ap-frw-modal{min-height:0!important;max-height:calc((var(--ss-frw-vh,1vh)*100) - 32px)!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}',
      '.ap-frw-body{min-height:0!important;flex:1 1 auto!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch!important}',
      '@media(max-width:600px){.ap-frw-overlay.open{align-items:stretch!important;padding:max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))!important}.ap-frw-modal{width:100%!important;height:calc((var(--ss-frw-vh,1vh)*100) - 20px - env(safe-area-inset-top) - env(safe-area-inset-bottom))!important;max-height:none!important;border-radius:24px!important}.ap-frw-body{padding:20px!important}}'
    ].join('\n');
    document.head.appendChild(style);

    function setViewportHeight() {
      var height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      if (height) document.documentElement.style.setProperty('--ss-frw-vh', (height * 0.01) + 'px');
    }

    function syncOverlay() {
      var overlay = qs('#apFrwOverlay');
      var open = !!(overlay && overlay.classList.contains('open'));
      document.documentElement.classList.toggle('ss-frw-modal-open', open);
      if (document.body) document.body.classList.toggle('ss-frw-modal-open', open);
      if (open) setViewportHeight();
      return overlay;
    }

    setViewportHeight();
    window.addEventListener('resize', setViewportHeight);
    window.addEventListener('orientationchange', function () { window.setTimeout(setViewportHeight, 250); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', setViewportHeight);

    var attempts = 0;
    var timer = window.setInterval(function () {
      attempts += 1;
      var overlay = syncOverlay();
      if (overlay && overlay.dataset.ssScopedGuard !== '1') {
        overlay.dataset.ssScopedGuard = '1';
        try {
          var observer = new MutationObserver(syncOverlay);
          observer.observe(overlay, { attributes: true, attributeFilter: ['class', 'aria-hidden'] });
        } catch (error) {}
        window.clearInterval(timer);
      } else if (attempts >= 100) {
        window.clearInterval(timer);
      }
    }, 100);
  }

  function init() {
    if (isRequestPage) waitForForm();
    if (isAdminPage) installAdminGuards();
  }

  if (document.readyState === 'loading' || (isRequestPage && document.readyState === 'interactive' && document.currentScript?.defer)) {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
// Same-tab, single-use transfer. Only store a draft when the visitor chooses to build.
// The tab holds an opaque reference, never an image URL or a file in the query string.
(function(){
  'use strict';
  const form=document.getElementById('sf-request-form');
  if(!form&&!document.getElementById('ss-guest-home'))return;
  const key='ss:logo-transfer:1', ttl=15*60*1000;
  function transfer(id, save){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('ss-logo-transfer',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('drafts');
      open.onerror=open.onblocked=()=>reject(new Error('Storage unavailable'));
      open.onsuccess=()=>{
        const db=open.result, tx=db.transaction('drafts','readwrite'), drafts=tx.objectStore('drafts');
        let row;
        tx.oncomplete=()=>{db.close();resolve(row)};
        tx.onabort=()=>{db.close();reject(tx.error)};
        const cursor=drafts.openCursor();
        cursor.onsuccess=()=>{
          const c=cursor.result;if(!c)return;
          if(c.value.expires<Date.now())c.delete();
          c.continue();
        };
        if(save)drafts.put({...save,expires:Date.now()+ttl},id);
        else{
          const get=drafts.get(id);
          get.onsuccess=()=>{row=get.result;if(row)drafts.delete(id)};
        }
      };
    });
  }
  async function save(file){
    const id=crypto.randomUUID();
    sessionStorage.removeItem(key);
    // Use bytes rather than File so private Safari tabs can clone the record.
    const data=await file.arrayBuffer();
    await transfer(id,{data,name:file.name,type:file.type});
    sessionStorage.setItem(key,id);
    return id;
  }
  async function take(){
    const id=sessionStorage.getItem(key);
    if(!id)return;
    sessionStorage.removeItem(key);
    const row=await transfer(id);
    if(!row||row.expires<Date.now()||!/^image\/(png|jpeg|webp)$/.test(row.type)||row.data.byteLength>12*1024*1024)return;
    return new File([row.data],row.name,{type:row.type});
  }
  if(!form){window.ssCarryLogo=save;return}
  function start(){
    if(!form.dataset.ssRequestV2Ready)return;
    const input=document.getElementById('MainLogo');
    if(!input||form.dataset.ssCarry)return;
    form.dataset.ssCarry='1';
    const requested=location.hash==='#with-logo';
    if(requested)history.replaceState(history.state,'',location.pathname+location.search);
    const note=document.createElement('section');
    note.className='ss-carry';note.setAttribute('role','status');
    function inform(message){
      note.textContent=message;form.prepend(note)
    }
    take().then(file=>{
      if(input.files.length)return;
      if(!file){if(requested)inform('Please choose your logo below. Your preview was unavailable in this tab.');return}
      review(file);
    }).catch(()=>{if(requested)inform('Choose your logo below to continue. Your browser could not bring it over.')});

    function review(original){
      const isGuest=form.dataset.signedIn==='false', slot=document.getElementById('SF_MAIN_SESSION');
      const sub=document.querySelector('.sf-sub'),prior=sub?.textContent;
      const legend=document.getElementById('MainLogoDrop')?.closest('.sf-block')?.querySelector('.sf-legend');
      let chosen,cleaned,closed=false,working=false;
      const controller=new AbortController(), signal=controller.signal, urls=[];
      const url=file=>{const u=URL.createObjectURL(file);urls.push(u);return u};
      const originalUrl=url(original);
      note.innerHTML='<div class="carry-images"><img alt="Original logo"></div><div class="carry-detail"><strong>Your logo is ready</strong><p></p><div class="carry-actions"><button type="button">Remove background</button><button type="button">Keep original</button></div></div>';
      const images=note.querySelector('.carry-images'),first=note.querySelector('img');
      const title=note.querySelector('strong'),copy=note.querySelector('p'),[clean,keep]=note.querySelectorAll('button');
      first.src=originalUrl;
      const active=()=>!closed&&input.files[0]===chosen;
      function dispose(){
        if(closed)return;
        closed=true;controller.abort();watch.disconnect();note.remove();urls.forEach(u=>URL.revokeObjectURL(u));
        if(sub)sub.textContent=prior;
        if(legend)legend.textContent='Logo Upload';
        delete form.dataset.logoLoaded;
      }
      // A change via the Studio editor assigns input.files directly.
      const watch=new MutationObserver(()=>{if(!active())dispose()});
      function apply(file){
        const files=new DataTransfer();files.items.add(file);input.files=files.files;
        chosen=input.files[0];if(!chosen)throw Error('No file');
        if(slot)slot.value='';
        if(isGuest)input.dispatchEvent(new Event('change',{bubbles:true}));
        else window.applyEditedPreview(chosen);
        if(!active())throw Error('Logo unavailable');
      }
      apply(original);
      form.dataset.logoLoaded='true';
      if(sub)sub.textContent='Your logo is here. Choose a shirt color and tell us about your store.';
      if(legend)legend.textContent='Review logo';
      form.prepend(note);
      watch.observe(document.getElementById('MainLogoPreviewRow'),{attributes:true,childList:true,subtree:true});
      input.addEventListener('change',()=>{if(!active())dispose()},{signal});
      const signin=document.querySelector('.sf-entry-choice a');
      if(signin)signin.addEventListener('click',async e=>{
        if(!active()||e.metaKey||e.ctrlKey)return;
        e.preventDefault();try{await save(chosen)}catch(_){}
        location.assign(signin.href);
      },{signal});
      function message(background){
        title.textContent=background?'Keep the background?':'Your logo is ready';
        copy.textContent=background?'The background may print as a box. Preview it removed or keep the original.':'We brought over your logo. You can still change it below.';
        keep.hidden=!background;
        clean.textContent=background?'Remove background':'Preview background removal';
      }
      message(false);
      first.decode().then(()=>{
        if(!active()||working||cleaned)return;
        const c=document.createElement('canvas');c.width=c.height=96;
        const g=c.getContext('2d');g.drawImage(first,0,0,96,96);
        const d=g.getImageData(0,0,96,96).data;
        // Check the boundary of the artwork, including logos with transparent padding.
        let l=96,t=96,r=-1,b=-1;
        for(let y=0;y<96;y++)for(let x=0;x<96;x++)if(d[(96*y+x)*4+3]>208){
          l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
        }
        let ink=0,total=0;
        for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(x-l<2||r-x<2||y-t<2||b-y<2){
          total++;if(d[(96*y+x)*4+3]>208)ink++;
        }
        message(total>0&&ink/total>.78);
      }).catch(()=>{});
      async function call(path,method='GET',body){
        if(!active())throw Error('Logo changed');
        const controllerForRequest=new AbortController();
        const timeout=setTimeout(()=>controllerForRequest.abort(),30000);
        const cancel=()=>controllerForRequest.abort();
        signal.addEventListener('abort',cancel,{once:true});
        let response;
        try{response=await fetch(SF_UPLOADER_BASE+path,{method,body,signal:controllerForRequest.signal,cache:'no-store'})}
        finally{clearTimeout(timeout);signal.removeEventListener('abort',cancel)}
        if(!response.ok||!active())throw Error('Cleanup failed');
        return response;
      }
      async function removeBackground(){
        const data=new FormData();data.append('file',original);
        const session=await (await call('/upload','POST',data)).json();
        const id=session.session_id;
        if(!/^[a-f\d-]{36}$/i.test(id))throw Error('Invalid session');
        await call('/process/'+id,'POST');
        for(let tries=0;tries<90;tries++){
          await new Promise(done=>setTimeout(done,1000));
          const status=await (await call('/session-info/'+id)).json();
          if(status.status==='failed')throw Error('Cleanup failed');
          if(!status.processed_available)continue;
          await call('/set-active/'+id+'?version=processed','POST');
          await call('/finalize/'+id,'POST');
          const blob=await (await call('/final-file/'+id)).blob();
          if(!blob.size||blob.size>12*1024*1024)throw Error('Bad file');
          return new File([blob],'logo-transparent.png',{type:'image/png'});
        }
        throw Error('Cleanup timed out');
      }
      function select(version){
        if(!active())return;
        apply(version);
        const removed=version===cleaned;
        title.textContent=removed?'Background removed':'Original logo selected';
        copy.textContent=removed?'Check the edges and lettering before you build.':'Your original will be used as shown.';
        clean.hidden=removed;keep.hidden=!removed;
        clean.textContent=cleaned?'Use cleaned logo':'Remove background';
        keep.textContent='Restore original';
        first.hidden=removed;if(images.lastChild!==first)images.lastChild.hidden=!removed;
      }
      keep.onclick=()=>{if(working){dispose();return}select(original)};
      clean.onclick=async()=>{
        if(cleaned){select(cleaned);return}
        if(working||!active()||form.getAttribute('aria-busy')==='true')return;
        working=true;clean.disabled=true;keep.hidden=false;keep.textContent='Keep original';
        title.textContent='Removing the background…';copy.textContent='You can fill out the form while we prepare a preview.';
        try{
          const result=await removeBackground();
          const second=new Image();second.alt='Without background';second.src=url(result);await second.decode();
          if(!active())return;
          cleaned=result;first.hidden=false;images.append(second);images.classList.add('comparing');
          title.textContent='Which version should we print?';
          copy.textContent='Original on the left, background removed on the right. Check the details before choosing.';
          clean.textContent='Use cleaned logo';
        }catch(_){
          if(!active())return;
          title.textContent='Your original is still selected';copy.textContent='We couldn’t remove the background. Retry or keep the original.';
          clean.textContent='Try again';
        }finally{clean.disabled=false;working=false}
      };
      form.addEventListener('submit',e=>{
        const comparing=cleaned&&!images.lastChild.hidden&&!first.hidden;
        if(!active()||(!working&&!comparing))return;
        e.preventDefault();e.stopImmediatePropagation();note.scrollIntoView({block:'center'});
        copy.textContent=working?'Wait for the preview or choose Keep original to continue.':'Please choose the original or the cleaned logo before building.';
      },{capture:true,signal});
    }
  }
  document.addEventListener('ss:request-ready',start,{once:true});
})();
