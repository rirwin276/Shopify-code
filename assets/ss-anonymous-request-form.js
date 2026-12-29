/* Use the live request-form UI for a private, claimable anonymous preview. */
(function () {
  'use strict';
  var form = document.getElementById('sf-request-form');
  if (!form || form.dataset.signedIn !== 'false') return;
  var waitingRoom = '/pages/request-storefront-form?view=start-team-store';
  try {
    var existing = JSON.parse(localStorage.getItem('ss_anonymous_demo_v1') || 'null');
    if (existing && existing.token) {
      form.dataset.resuming = 'true';
      if (typeof window.__ssAnonymousNavigate === 'function') window.__ssAnonymousNavigate(waitingRoom);
      else window.location.replace(waitingRoom);
      return;
    }
  } catch (_) {}
  var api = String(form.dataset.anonymousApi || '').replace(/\/+$/, '');
  var submit = document.getElementById('sf-submit-btn');
  var input = document.getElementById('MainLogo');
  var drop = document.getElementById('MainLogoDrop');
  var previewRow = document.getElementById('MainLogoPreviewRow');
  var preview = document.getElementById('MainLogoPreview');
  var actions = document.getElementById('MainLogoActions');
  var badge = document.getElementById('MainLogoBadge');
  var quality = document.getElementById('MainLogoQualitySub');
  var error = document.getElementById('sf-error-inline');
  var objectUrl = '';
  var readyLogo = null;
  var requestPending = false;
  var container = document.querySelector('[data-storefront-request-form]');
  function record(name) { try { window.ssJourneyEvent?.(name); } catch (_) {} }
  function showHandoff(details) {
    container.hidden = true;
    window.SSPreviewWaitingRoom.begin(details);
  }
  function restoreForm() {
    window.SSPreviewWaitingRoom.cancel();
    container.hidden = false;
  }
  window.addEventListener('beforeunload', function (event) {
    if (!requestPending) return;
    event.preventDefault(); event.returnValue = '';
  });

  function showError(message) {
    if (!error) return;
    error.textContent = message || 'Please check the form and try again.';
    error.classList.remove('sf-hidden');
    error.scrollIntoView({behavior:'smooth', block:'center'});
  }
  function clearError() { if (error) { error.textContent = ''; error.classList.add('sf-hidden'); } }
  function selectedColor() { var picked = form.querySelector('input[name="primary_color"]:checked'); return picked ? picked.value : ''; }
  function typeOfStore() {
    var type = document.getElementById('OrgType');
    var kind = type ? String(type.value || '').trim() : '';
    var sport = document.getElementById('SportInput');
    return kind === 'Sports Team' && sport ? sport.value : kind;
  }
  function valid() {
    return !!(typeOfStore() && selectedColor() && document.getElementById('StoreName').value.trim() && input && input.files && readyLogo && readyLogo === input.files[0]);
  }
  function update() {
    if (!submit || submit.dataset.busy) return;
    submit.disabled = !valid() || !!window.ssProductBuildingPaused;
    submit.style.opacity = submit.disabled ? '0.6' : '1';
  }
  // The shared editor installs its final file through DataTransfer, which
  // does not generate a native change event. Verify that exact file too.
  input?.addEventListener('ss:reviewed-logo', previewFile);
  window.updateSubmitEnabled = update;
  function imageThumb(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file), image = new Image();
      image.onload = function () {
        try {
          var canvas = document.createElement('canvas'), size = 128;
          canvas.width = size; canvas.height = size;
          var scale = Math.min(size / image.width, size / image.height);
          var width = image.width * scale, height = image.height * scale;
          canvas.getContext('2d').drawImage(image, (size-width)/2, (size-height)/2, width, height);
          resolve(canvas.toDataURL('image/png'));
        } catch (_) { resolve(''); }
        URL.revokeObjectURL(url);
      };
      image.onerror = function () { URL.revokeObjectURL(url); resolve(''); };
      image.src = url;
    });
  }
  function previewFile() {
    var file = input && input.files && input.files[0];
    if (!file) { clearAnonymousLogo(); return; }
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) {
      showError('Choose a PNG, JPG or WebP image smaller than 12 MB.'); clearAnonymousLogo(); return;
    }
    clearError();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    readyLogo = null;
    objectUrl = URL.createObjectURL(file); preview.src = objectUrl;
    previewRow.classList.remove('sf-hidden'); actions.classList.remove('sf-hidden');
    badge.textContent = 'Checking logo…'; badge.className = 'sf-badge';
    var selected = objectUrl;
    preview.decode().then(function(){
      if(selected !== objectUrl) return;
      readyLogo = file;
      if(typeof sfQualityState!=='undefined')Object.assign(sfQualityState.main,{hasFile:true,okToSubmit:true,tier:'good'});
      var w=preview.naturalWidth,h=preview.naturalHeight;
      var longest=Math.max(w,h);
      badge.textContent = longest>=3000?'Large print':longest>=1800?'Medium print':longest>=900?'Small print':'Low resolution';
      badge.className = 'sf-badge sf-badge--'+(longest>=1800?'good':'risky');
      quality.textContent = 'About '+(w/300).toFixed(1)+' × '+(h/300).toFixed(1)+' in at 300 ppi. Actual fit varies by product.';
      update();
    }).catch(function(){
      if(selected !== objectUrl) return;
      clearAnonymousLogo();
      showError('This image could not be opened. Choose another PNG, JPG or WebP file.');
    });
    quality.textContent = file.name; document.getElementById('MainLogoText').textContent = 'Logo selected';
    drop.classList.remove('sf-field-error'); update();
  }
  window.openAnonymousLogoPicker = function () { if (input) input.click(); return false; };
  window.clearAnonymousLogo = function () {
    readyLogo = null;
    var slot=document.getElementById('SF_MAIN_SESSION'); if(slot)slot.value='';
    if (input) input.value = ''; if (objectUrl) URL.revokeObjectURL(objectUrl); objectUrl = '';
    if(typeof sfQualityState!=='undefined')Object.assign(sfQualityState.main,{hasFile:false,okToSubmit:false,tier:null});
    if (preview) preview.removeAttribute('src'); if (previewRow) previewRow.classList.add('sf-hidden');
    if (actions) actions.classList.add('sf-hidden');
    var label = document.getElementById('MainLogoText'); if (label) label.textContent = 'Upload & review logo';
    update(); return false;
  };
  window.toggleConditionals = function () {
    var group = document.getElementById('SportType'), sport = document.getElementById('SportInput'), org = document.getElementById('OrgType');
    var team = !!org && org.value === 'Sports Team';
    if (group) group.classList.toggle('sf-hidden', !team);
    if (sport) sport.required = team;
    var hidden = document.getElementById('SF_TYPE_OF_STORE'); if (hidden) hidden.value = typeOfStore(); update();
  };
  window.generateHandle = function () {
    var name = document.getElementById('StoreName').value || '';
    var handle = name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,72);
    var display = document.getElementById('HandlePreview'); if (display) display.textContent = handle || '...';
    var hidden = document.getElementById('HiddenHandle'); if (hidden) hidden.value = handle; update();
  };
  window.sfToastHide = function () {};
  window.submitAnonymousPreview = async function (event) {
    event.preventDefault();
    if (requestPending || submit.dataset.busy || window.ssProductBuildingPaused) return;
    clearError(); generateHandle();
    if (!valid()) { record('create_validation_failed'); showError('Choose a store type and shirt color, enter the storefront name, and add your logo.'); return; }
    var file = input.files[0];
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 12 * 1024 * 1024) { record('create_validation_failed'); showError('Choose a PNG, JPG or WebP image smaller than 12 MB.'); return; }
    if (!api.startsWith('https://')) { showError('The private preview service is unavailable right now.'); return; }
    if (!window.SSPreviewWaitingRoom) { showError('The waiting room is still loading. Please try again in a moment.'); return; }
    var startedAt = Date.now();
    submit.dataset.busy = '1'; submit.disabled = true; submit.textContent = 'Opening your waiting room…';
    form.setAttribute('aria-busy', 'true');
    requestPending = true;
    var controller = new AbortController();
    var timer = setTimeout(function(){ controller.abort(); },90000);
    try {
      showHandoff({storeName:document.getElementById('StoreName').value.trim(), createdAt:startedAt});
      var logoThumb = '', body = new FormData();
      // Thumbnail work must never delay the request or the waiting room.
      imageThumb(file).then(function (thumb) {
        logoThumb = thumb;
        if (thumb && window.SSPreviewWaitingRoom && typeof window.SSPreviewWaitingRoom.logo === 'function') {
          window.SSPreviewWaitingRoom.logo(thumb);
        }
      });
      body.set('storefront_name', document.getElementById('StoreName').value.trim());
      body.set('type_of_store', typeOfStore()); body.set('primary_color', selectedColor());
      body.set('storefront_logo_file', file);
      body.set('reviewed_session',document.getElementById('SF_MAIN_SESSION')?.value||''); body.set('website', '');
      record('create_submitted');
      var response = await fetch(api + '/api/demo/storefront-request', {method:'POST', body:body, signal:controller.signal});
      var data = await response.json().catch(function () { return {}; });
      if (!response.ok || !data.resume_token) throw new Error(data.error || 'We could not start your preview. Please try again.');
      requestPending = false;
      record('create_accepted');
      form.dispatchEvent(new Event('ss:setup-accepted'));
      window.SSPreviewWaitingRoom.accepted({token:data.resume_token, handle:data.storefront_handle, storeName:document.getElementById('StoreName').value.trim(), createdAt:startedAt, readyReported:false, logoThumb:logoThumb, apiBase:api, startUrl:waitingRoom});
    } catch (problem) {
      requestPending = false;
      record('create_failed');
      restoreForm();
      form.removeAttribute('aria-busy');
      delete submit.dataset.busy; submit.textContent = 'Build my free preview'; update();
      showError(controller.signal.aborted || problem instanceof TypeError
        ? 'We lost the connection and could not confirm your preview. Check your connection before trying again.'
        : problem.message);
    } finally { clearTimeout(timer); }
  };
  if (input) input.addEventListener('change', previewFile);
  form.addEventListener('input', update); form.addEventListener('change', window.toggleConditionals);
  generateHandle(); toggleConditionals(); update();
})();
