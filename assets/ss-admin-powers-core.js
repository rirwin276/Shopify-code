(function(){
  // ── REBUILDING TOAST ─────────────────────────────────────────
  function apShowRebuildingToast() {
    // If a toast is already on-screen, don't stack them
    if (document.querySelector('.ap-rebuilding-toast')) return;

    var toast = document.createElement('div');
    toast.className = 'ap-rebuilding-toast';
    toast.innerHTML =
      '<strong>✅ Thank you — your placement and colors are saved.</strong><br>' +
      'We’re rebuilding this auto-build product now. Allow 2–4 minutes, then refresh ' +
      'this page to see the updated mockups. If it still looks off, you can edit the ' +
      'placement again or build a fresh one. ' +
      '<button type="button" class="ap-rebuilding-toast__close" aria-label="Dismiss">✕</button>';
    document.body.appendChild(toast);
    toast.querySelector('.ap-rebuilding-toast__close')
      .addEventListener('click', function(){ toast.remove(); });
    // Auto-dismiss after 15s so the admin view returns to a clean state.
    setTimeout(function(){ if (toast && toast.parentNode) toast.remove(); }, 15000);
  }

  (function apMaybeShowRebuildingToast(){
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get('rebuilding') !== '1') return;
      apShowRebuildingToast();
      // Clean ?rebuilding=1 from the URL so a page refresh doesn't re-show the toast
      if (window.history && window.history.replaceState) {
        var cleanParams = new URLSearchParams(window.location.search);
        cleanParams.delete('rebuilding');
        var qs = cleanParams.toString();
        var clean = window.location.origin + window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
        window.history.replaceState({}, document.title, clean);
      }
    } catch(_e){}
  })();

  // ── SMART TOOLTIPS ───────────────────────────────────────────
  function apInstallSmartTooltip(anchor, bubble, opts) {
    if (!anchor || !bubble) return;
    opts = opts || {};
    var gap = opts.gap || 10;
    var margin = opts.margin || 12;
    var arrow = opts.arrow || bubble.querySelector('.ap-smart-tooltip-arrow');
    var hideTimer = null;
    var isPointerOverAnchor = false;
    var isFocusActive = false;

    function isMobileTooltipBlocked() {
      return window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
    }

    function place() {
      if (isMobileTooltipBlocked()) {
        bubble.style.display = 'none';
        return;
      }

      clearTimeout(hideTimer);
      bubble.style.display = 'block';
      bubble.style.visibility = 'hidden';
      bubble.style.position = 'fixed';
      bubble.style.bottom = 'auto';
      bubble.style.right = 'auto';
      bubble.style.transform = 'none';
      bubble.style.zIndex = opts.zIndex || 10050;

      var anchorRect = anchor.getBoundingClientRect();
      var vw = window.innerWidth || document.documentElement.clientWidth;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var bRect = bubble.getBoundingClientRect();
      var bubbleW = bRect.width;
      var bubbleH = bRect.height;
      var anchorCenter = anchorRect.left + (anchorRect.width / 2);

      var roomAbove = anchorRect.top;
      var roomBelow = vh - anchorRect.bottom;
      var placement = (roomAbove >= bubbleH + gap + margin || roomAbove >= roomBelow) ? 'top' : 'bottom';

      var top;
      if (placement === 'top') {
        top = anchorRect.top - bubbleH - gap;
        if (top < margin) {
          placement = 'bottom';
          top = anchorRect.bottom + gap;
        }
      } else {
        top = anchorRect.bottom + gap;
        if (top + bubbleH > vh - margin && roomAbove > roomBelow) {
          placement = 'top';
          top = anchorRect.top - bubbleH - gap;
        }
      }

      top = Math.max(margin, Math.min(top, vh - bubbleH - margin));
      var left = anchorCenter - (bubbleW / 2);
      left = Math.max(margin, Math.min(left, vw - bubbleW - margin));

      bubble.style.top = Math.round(top) + 'px';
      bubble.style.left = Math.round(left) + 'px';
      bubble.style.visibility = 'visible';
      bubble.setAttribute('data-placement', placement);

      if (arrow) {
        var arrowSize = arrow.offsetWidth || 12;
        var arrowLeft = anchorCenter - left - (arrowSize / 2);
        arrowLeft = Math.max(14, Math.min(arrowLeft, bubbleW - 14 - arrowSize));
        arrow.style.left = Math.round(arrowLeft) + 'px';
        arrow.style.right = 'auto';
        arrow.style.transform = 'rotate(45deg)';
        arrow.style.background = '#11100e';

        if (placement === 'top') {
          arrow.style.top = 'auto';
          arrow.style.bottom = '-' + Math.round(arrowSize / 2) + 'px';
          arrow.style.borderRight = '1px solid rgba(255,255,255,0.09)';
          arrow.style.borderBottom = '1px solid rgba(255,255,255,0.09)';
          arrow.style.borderLeft = '0';
          arrow.style.borderTop = '0';
        } else {
          arrow.style.bottom = 'auto';
          arrow.style.top = '-' + Math.round(arrowSize / 2) + 'px';
          arrow.style.borderLeft = '1px solid rgba(255,255,255,0.09)';
          arrow.style.borderTop = '1px solid rgba(255,255,255,0.09)';
          arrow.style.borderRight = '0';
          arrow.style.borderBottom = '0';
        }
      }
    }

    function hide() {
      hideTimer = setTimeout(function(){
        bubble.style.display = 'none';
        bubble.style.visibility = 'hidden';
      }, 40);
    }

    anchor.addEventListener('mouseenter', function(){ isPointerOverAnchor = true; place(); });
    anchor.addEventListener('focusin', function(){ isFocusActive = true; place(); });
    anchor.addEventListener('mouseleave', function(){ isPointerOverAnchor = false; hide(); });
    anchor.addEventListener('focusout', function(){ isFocusActive = false; hide(); });
    window.addEventListener('resize', function(){ if (bubble.style.display === 'block' && (isPointerOverAnchor || isFocusActive)) place(); });
    window.addEventListener('scroll', function(){
      if (bubble.style.display === 'block') {
        bubble.style.display = 'none';
        bubble.style.visibility = 'hidden';
      }
    }, true);
  }

  apInstallSmartTooltip(
    document.querySelector('.ap-share-help'),
    document.getElementById('apShareHelpBubble'),
    { gap: 12, margin: 14, zIndex: 10060 }
  );

  // ── BC3413 EDITOR MODAL ─────────────────────────────────────
  var apEditorOverlay = document.getElementById('apEditorOverlay');
  var apEditorIframe  = document.getElementById('apEditorIframe');
  var apEditorClose   = document.getElementById('apEditorClose');
  var _apEditorKeydown = null;

  // Opt-in QA controls exercise the real iframe at phone dimensions. They
  // are absent from the normal store-admin flow and never reload a design.
  if (apEditorOverlay && new URLSearchParams(window.location.search).get('editor_preview') === '1') {
    var previewTools = document.createElement('label');
    previewTools.style.cssText = 'position:fixed;left:12px;top:12px;z-index:20;background:#fff;color:#142238;padding:10px;border-radius:10px;font:12px sans-serif;box-shadow:0 2px 12px #0003';
    previewTools.textContent = 'Editor screen ';
    var previewSize = document.createElement('select');
    previewSize.setAttribute('aria-label', 'Editor screen size');
    [['','Desktop'],['375x667','Phone · 375 × 667'],['390x844','Phone · 390 × 844'],['430x932','Phone · 430 × 932'],['812x375','Landscape · 812 × 375']].forEach(function(item) {
      var option=document.createElement('option');option.value=item[0];option.textContent=item[1];previewSize.appendChild(option);
    });
    previewTools.appendChild(previewSize);apEditorOverlay.appendChild(previewTools);
    previewSize.addEventListener('change', function() {
      var dialog=apEditorOverlay.querySelector('.ap-editor-dialog'),size=previewSize.value.split('x');
      if(!previewSize.value){dialog.style.removeProperty('width');dialog.style.removeProperty('height');return;}
      dialog.style.setProperty('width',size[0]+'px','important');
      dialog.style.setProperty('height','min('+size[1]+'px, calc(100dvh - 48px))','important');
    });
  }

  var _apEditorSrcOrigin = '';
  var _apEditorOpenId = '';
  var _apEditorWaitsForReady = false;
  var _apEditorSlowTimer = null;
  var _apEditorSequence = 0;
  var _apEditorLaunchUrl = '';
  var apEditorLoading = null;

  function apRevealEditor() {
    clearTimeout(_apEditorSlowTimer);
    apEditorOverlay.classList.remove('ap-editor-loading');
    apEditorIframe.removeAttribute('inert');
  }

  function apEnsureEditorLoading() {
    if (apEditorLoading) return;
    apEditorLoading = document.createElement('div');
    apEditorLoading.className = 'ap-editor-loading-screen';
    apEditorLoading.setAttribute('role', 'status');
    apEditorLoading.setAttribute('aria-live', 'polite');
    apEditorLoading.innerHTML = '<div class="ap-editor-loading-copy"><div class="ap-editor-spinner"></div>' +
      '<strong>Opening your product</strong><span>Loading artwork and restoring your design…</span>' +
      '<button type="button" hidden>Retry opening</button></div>';
    apEditorOverlay.querySelector('.ap-editor-dialog').appendChild(apEditorLoading);
    apEditorLoading.querySelector('button').addEventListener('click', function() { apOpenEditorModal(_apEditorLaunchUrl); });
  }

  if (apEditorIframe) apEditorIframe.addEventListener('load', function() {
    // Older placement editors and the logo uploader do not send readiness.
    if (!_apEditorWaitsForReady && _apEditorOpenId) apRevealEditor();
  });

  window.addEventListener('message', function(event) {
    var data = event.data;
    if (!data || data.type !== 'pb:editor-state' || !_apEditorOpenId) return;
    if (event.source !== apEditorIframe.contentWindow || event.origin !== _apEditorSrcOrigin || data.openId !== _apEditorOpenId) return;
    if (data.state === 'ready' || data.state === 'problem') apRevealEditor();
  });

  // The active editor uses the same signed, store-scoped route as All-Over Print.
  window.addEventListener('message', async function(event) {
    var data=event.data, port=event.ports[0];
    if(!port || !data || data.type!=='pb:lettering-preset' || !apEditorIframe ||
       event.source!==apEditorIframe.contentWindow || !_apEditorOpenId ||
       event.origin!==_apEditorSrcOrigin || event.origin!=='https://printfulautomation-production.up.railway.app') return;
    try {
      if(!SSAP.shopHandle || data.store!==SSAP.shopHandle || SSAP.isProspectDemo ||
         SSAP.isOutreachDemo || SSAP.isBoothDemo || !/^\/editor\//.test(new URL(apEditorIframe.src).pathname)){
        port.postMessage({status:403});return;
      }
      var change=data.change, options={cache:'no-store',signal:AbortSignal.timeout?.(10000)};
      if(change!==undefined){
        if(!change?.pro || typeof change.pro.font!=='string' || typeof change.pro.color!=='string'){
          port.postMessage({status:422});return;
        }
        options.method='POST';options.headers={'Content-Type':'application/json'};
        options.body=JSON.stringify({rev:change.rev,pro:{font:change.pro.font,color:change.pro.color}});
      }
      var response=await fetch('/apps/ss/admin/product-lab/all-over-bag/lettering-preset?store='+
        encodeURIComponent(SSAP.shopHandle),options);
      port.postMessage({status:response.status,value:response.ok?await response.json():null});
    }catch(_){port.postMessage({status:503});}
    finally{port.close();}
  });

  function apOpenEditorModal(url) {
    if (!apEditorOverlay || !apEditorIframe) {
      // Modal DOM missing — fall back to new tab so the user isn't stuck
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    _apEditorLaunchUrl = url;
    _apEditorOpenId = Date.now().toString(36) + '-' + (++_apEditorSequence);
    try {
      var editorUrl = new URL(url, window.location.href);
      _apEditorSrcOrigin = editorUrl.origin;
      _apEditorWaitsForReady = /^\/editor\/pro-shirt\/[a-z0-9_]+(?:\/edit)?\/?$/.test(editorUrl.pathname);
      if (_apEditorWaitsForReady) editorUrl.searchParams.set('pb_open_id', _apEditorOpenId);
      url = editorUrl.href;
    }
    catch (_e) { _apEditorSrcOrigin = ''; }
    clearTimeout(_apEditorSlowTimer);
    if (_apEditorKeydown) document.removeEventListener('keydown', _apEditorKeydown);
    apEnsureEditorLoading();
    apEditorLoading.querySelector('span').textContent = 'Loading artwork and restoring your design…';
    apEditorLoading.querySelector('button').hidden = true;
    apEditorOverlay.classList.add('ap-editor-loading');
    apEditorIframe.setAttribute('inert', '');
    apEditorOverlay.classList.add('open');
    apEditorOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('ap-editor-open');
    apEditorIframe.src = url;
    _apEditorSlowTimer = setTimeout(function() {
      if (!apEditorOverlay.classList.contains('ap-editor-loading')) return;
      apEditorLoading.querySelector('span').textContent = 'This is taking longer than usual. You can retry or close the editor.';
      apEditorLoading.querySelector('button').hidden = false;
    }, 15000);
    if (apEditorClose) apEditorClose.focus();
    _apEditorKeydown = function(e){ if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); apCloseEditorModal(); } };
    document.addEventListener('keydown', _apEditorKeydown);
  }

  function apCloseEditorModal() {
    if (!apEditorOverlay || !apEditorIframe) return;
    clearTimeout(_apEditorSlowTimer);
    _apEditorOpenId = '';
    _apEditorWaitsForReady = false;
    apEditorOverlay.classList.remove('ap-editor-loading');
    apEditorOverlay.classList.remove('open');
    apEditorOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('ap-editor-open');
    // Clear iframe so the editor stops running (and next open starts fresh)
    apEditorIframe.src = 'about:blank';
    if (_apEditorKeydown) {
      document.removeEventListener('keydown', _apEditorKeydown);
      _apEditorKeydown = null;
    }
  }

  // Expose close + open for other scopes (render function attaches click handlers)
  window.apOpenEditorModal  = apOpenEditorModal;
  window.apCloseEditorModal = apCloseEditorModal;

  // Close button + backdrop click
  if (apEditorClose) {
    apEditorClose.addEventListener('click', apCloseEditorModal);
  }
  if (apEditorOverlay) {
    apEditorOverlay.addEventListener('click', function(e){
      // Only close on direct backdrop clicks, not on dialog content
      if (e.target === apEditorOverlay) apCloseEditorModal();
    });
  }

  // postMessage listener — editor signals save/close from inside the iframe
  window.addEventListener('message', function(e){
    var data = e && e.data;
    if (!data || typeof data !== 'object') return;
    // Validate origin against the known editor base URL to reject messages
    // from unrelated frames. Falls back to allowing the message if the base
    // URL is unavailable (shouldn't happen in practice).
    try {
      // The origin of the URL this modal actually opened is always trusted —
      // the configured base URLs can lag behind where the editors really
      // live, and a mismatch silently dropped every close/save message,
      // stranding the admin on the build-started screen.
      var _expectedOrigin = new URL(SSAP.editorBaseUrl || '').origin;
      var _railwayOrigin = new URL(SSAP.railwayUrl || '').origin;
      if (e.origin !== _apEditorSrcOrigin
          && _expectedOrigin && e.origin !== _expectedOrigin && e.origin !== _railwayOrigin) return;
    } catch(_origErr){}
    // Generic pro-builder close/save handling: every editor posts
    // '<model>_placement_saved' (build kicked off) or '<model>_close'
    // (back/cancel). A hardcoded per-model chain silently ignored any
    // builder missing from it — cc1717, ec8000, m2480, and ls14003 never
    // closed. Match the shape instead so every current and future builder
    // works.
    var _pbMsg = /^([a-z0-9]+)_(placement_saved|close)$/.exec(String(data.type || ''));
    if (_pbMsg) {
      apCloseEditorModal();
      if (_pbMsg[2] === 'placement_saved') {
        var pbHandle = data.product_handle;
        var pbJobId  = data.job_id;
        if (pbJobId && pbHandle) {
          apStartInlineRebuilding(pbHandle, pbJobId);
        } else {
          // Fallback: no job_id (old async flow or missing handle)
          apShowRebuildingToast();
        }
      }
    } else if (data.type === 'studio-uploader:done' && data.slot === 'settings-logo' && data.session_id) {
      if (e.source === apEditorIframe.contentWindow && e.origin === _apEditorSrcOrigin && typeof window.apSettingsHandleLogoDone === 'function') {
        window.apSettingsHandleLogoDone(data);
      }
    }
  });

  // ── INLINE REBUILDING PROGRESS ───────────────────────────────
  function apCssEscape(s) {
    if (window.CSS && CSS.escape) return CSS.escape(s);
    return String(s).replace(/[^\w-]/g, function(c) { return '\\' + c; });
  }

  function apEscapeAttr(s) {
    return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  function apFindRowByEditButton(handle) {
    var btn = document.querySelector('.ap-edit-placement-btn[data-product-handle="' + apCssEscape(handle) + '"]');
    return btn ? btn.closest('.ap-product-row') : null;
  }

  function apStartInlineRebuilding(productHandle, jobId) {
    var row = document.querySelector('.ap-product-row[data-product-handle="' + apCssEscape(productHandle) + '"]')
           || apFindRowByEditButton(productHandle);
    if (!row) return;

    var actions = row.querySelector('.ap-product-row__actions');
    if (!actions) return;

    // The editor may deliver placement_saved more than once (auto-return plus
    // a manual "Back to Store Manager" tap). Re-initializing would overwrite
    // the saved original actions with the spinner markup — skip duplicates.
    if (actions.querySelector('.ap-rebuilding-inline')) return;

    actions.dataset.apOriginalActions = actions.innerHTML;
    actions.innerHTML =
      '<div class="ap-rebuilding-inline" data-job-id="' + apEscapeAttr(jobId) + '" data-product-handle="' + apEscapeAttr(productHandle) + '">' +
        '<div class="ap-rebuilding-inline__bar"><div class="ap-rebuilding-inline__bar-fill"></div></div>' +
        '<div class="ap-rebuilding-inline__label">Rebuilding\u2026 <span class="ap-rebuilding-inline__step">starting</span></div>' +
      '</div>';

    apPollApplyStatus(productHandle, jobId, actions);
  }

  function apPollApplyStatus(handle, jobId, actionsEl) {
    var url = (SSAP.editorBaseUrl || '').replace(/\/editor\/bc3413\/?$/, '') +
              '/editor/bc3413/apply_status/' + encodeURIComponent(jobId) +
              '?secret=' + encodeURIComponent(SSAP.editorSecret || '');

    var tries = 0;
    var maxTries = 240;      // 240 × 3 s = 12 minute hard cap
    var intervalMs = 3000;   // poll every 3 s
    var consecutiveErrors = 0;

    function tick() {
      tries++;
      fetch(url).then(function(r){ return r.json(); }).then(function(j){
        consecutiveErrors = 0;
        var wrap = actionsEl.querySelector('.ap-rebuilding-inline');
        if (!wrap) return;
        var stepEl = wrap.querySelector('.ap-rebuilding-inline__step');

        if (j.status === 'succeeded') {
          wrap.classList.add('ap-rebuilding-inline--success');
          wrap.querySelector('.ap-rebuilding-inline__label').textContent = '✅ Rebuild complete — refreshing…';
          setTimeout(function(){ window.location.reload(); }, 1500);
          return;
        }
        if (j.status === 'failed') {
          wrap.classList.add('ap-rebuilding-inline--error');
          wrap.querySelector('.ap-rebuilding-inline__label').textContent =
            '❌ Rebuild failed: ' + (j.error || 'unknown error');
          setTimeout(function(){
            if (actionsEl.dataset.apOriginalActions) {
              actionsEl.innerHTML = actionsEl.dataset.apOriginalActions;
              delete actionsEl.dataset.apOriginalActions;
            }
          }, 6000);
          return;
        }
        if (stepEl) {
          stepEl.textContent = (j.progress || j.current_step || j.status || 'working') + '\u2026';
        }
        if (tries < maxTries) {
          setTimeout(tick, intervalMs);
        } else {
          if (stepEl) stepEl.textContent = 'taking longer than expected \u2014 check back soon';
        }
      }).catch(function(){
        consecutiveErrors++;
        var wrap = actionsEl.querySelector('.ap-rebuilding-inline');
        var stepEl = wrap && wrap.querySelector('.ap-rebuilding-inline__step');
        if (stepEl && consecutiveErrors >= 3) {
          stepEl.textContent = 'connection issues \u2014 retrying\u2026';
        }
        if (tries < maxTries) setTimeout(tick, intervalMs);
      });
    }

    tick();
  }

  // ── SHARE STORE MODAL ───────────────────────────────────────
  var apBtnShareStore = document.getElementById('apBtnShareStore');
  var apShareOverlay = document.getElementById('apShareOverlay');
  var apShareClose = document.getElementById('apShareClose');
  function apOpenShareModal(){
    if(!apShareOverlay) return;
    apShareOverlay.classList.add('open');
    apShareOverlay.setAttribute('aria-hidden', 'false');
  }
  function apCloseShareModal(){
    if(!apShareOverlay) return;
    apShareOverlay.classList.remove('open');
    apShareOverlay.setAttribute('aria-hidden', 'true');
  }
  if(apBtnShareStore) apBtnShareStore.addEventListener('click', apOpenShareModal);
  if(apShareClose) apShareClose.addEventListener('click', apCloseShareModal);
  if(apShareOverlay){
    apShareOverlay.addEventListener('click', function(e){ if(e.target === apShareOverlay) apCloseShareModal(); });
  }

  // ── MAIN TAB SWITCHING ──────────────────────────────────────
  var apProductsLoaded = false;

  document.querySelectorAll('.ap-main-tab-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var targetId = btn.getAttribute('data-main-tab');
      // Deactivate all tabs and panels
      document.querySelectorAll('.ap-main-tab-btn').forEach(function(b){ b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.ap-main-panel').forEach(function(p){ p.classList.remove('active'); });
      // Activate clicked tab and its panel
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      var panel = document.getElementById(targetId);
      if(panel) panel.classList.add('active');
      // Lazy-load products when Products tab is first clicked
      if(!SSAP.isProspectDemo && (targetId === 'apPanelProducts' || targetId === 'apPanelAddProducts') && !apProductsLoaded){
        apProductsLoaded = true;
        apLoadProducts();
      }
    });
  });

  // TAB SWITCHING (inner tabs — Copy Link / QR Code)
  document.querySelectorAll('.ap-tab-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var targetId = btn.getAttribute('data-tab');
      var scope = btn.closest('.ap-main-panel') || btn.closest('.ap-card') || document;
      scope.querySelectorAll('.ap-tab-content').forEach(function(c){ c.style.display = 'none'; });
      scope.querySelectorAll('.ap-tab-btn').forEach(function(b){ b.classList.remove('active'); });
      document.getElementById(targetId).style.display = 'block';
      btn.classList.add('active');
    });
  });

  // RADIO SYNC
  document.addEventListener('change', function(e){
    if(e.target && e.target.name === 'ap-joinmode'){
      document.querySelectorAll('.ap-radio').forEach(function(r){ r.classList.remove('selected'); });
      e.target.closest('.ap-radio').classList.add('selected');
      var apBlockPublic = document.getElementById('apBlockPublic');
      if(apBlockPublic) apBlockPublic.style.display = (e.target.value === 'public') ? 'block' : 'none';
    }
  });

  // QR CODE
  if(typeof QRCode !== 'undefined' && document.getElementById('ap-qrcode')){
    new QRCode(document.getElementById('ap-qrcode'), {
      text: SSAP.joinLink,
      width: 160, height: 160,
      colorDark: '#0f172a', colorLight: '#ffffff',
      correctLevel: QRCode.CorrectLevel.H
    });
  }

  var ADMIN_ACTION_URL = (SSAP.railwayUrl || '') + '/api/admin-action';

  function buildAdminActionPayload(action, payload){
    return Object.assign({
      action: action,
      shop_handle: String(SSAP.collectionHandle || ''),
      requested_by_customer_id: SSAP.customerId,
      requested_by_email: SSAP.customerEmail
    }, payload || {});
  }

  async function apPost(action, payload){
    if(!SSAP.railwayUrl){
      throw new Error('Admin backend URL is missing.');
    }

    return fetch(ADMIN_ACTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildAdminActionPayload(action, payload))
    });
  }
  function setStatus(el, msg, type){
    if(!el) return;
    el.textContent = msg;
    el.className = 'ap-status ' + (type || '');
  }

  function setStatusLines(el, lines, type){
    if(!el) return;
    el.innerHTML = '';
    el.className = 'ap-status ' + (type || '');
    (lines || []).forEach(function(lineText){
      var line = document.createElement('div');
      line.textContent = lineText;
      el.appendChild(line);
    });
  }

  // SAVE MODE (legacy join-mode UI is hidden in V13; guard in case it is re-enabled later)
  var apBtnSaveMode = document.getElementById('apBtnSaveMode');
  if(apBtnSaveMode){
    apBtnSaveMode.addEventListener('click', async function(){
      var btn = this;
      var checkedMode = document.querySelector('input[name="ap-joinmode"]:checked');
      if(!checkedMode) return;
      var mode = checkedMode.value;
      btn.disabled = true; btn.textContent = 'Saving…';
      setStatus(document.getElementById('apStatusMode'), '', '');
      try {
        var res = await apPost('set_join_mode', { join_mode: mode });
        if(!res.ok) throw new Error();
        setStatus(document.getElementById('apStatusMode'), '✅ Settings saved!', 'ok');
      } catch(e) {
        setStatus(document.getElementById('apStatusMode'), '❌ Error saving settings.', 'err');
      } finally {
        btn.disabled = false; btn.textContent = 'Save & Apply Settings';
      }
    });
  }

  // COPY LINK
  var apBtnCopy = document.getElementById('apBtnCopy');
  if(apBtnCopy) apBtnCopy.addEventListener('click', function(){
    var btn = this;
    var link = document.getElementById('apInputJoinLink').value;
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(link).then(function(){
        btn.textContent = 'Copied!';
        setTimeout(function(){ btn.textContent = 'Copy'; }, 1600);
      }).catch(function(){
        btn.textContent = 'Copy manually';
        setTimeout(function(){ btn.textContent = 'Copy'; }, 2400);
      });
    } else {
      // Fallback for non-HTTPS or unsupported browsers
      document.getElementById('apInputJoinLink').select();
      btn.textContent = 'Select & copy';
      setTimeout(function(){ btn.textContent = 'Copy'; }, 2400);
    }
  });

  // ADD / REMOVE MEMBERS
  function apGetMemberActionConfig(action, role){
    if(action === 'add'){
      if(role === 'remove-admin') return null;
      return {
        route: role === 'admin' ? 'add-admin' : 'add-member',
        successText: '✅ Added '
      };
    }
    if(action === 'remove-admin'){
      return {
        route: 'remove-admin',
        successText: '✅ Removed admin role for '
      };
    }
    return {
      route: 'remove-member',
      successText: '✅ Removed '
    };
  }

  async function handleMemberAction(action){
    var rawText = document.getElementById('apInputEmails').value || '';
    var emails = rawText.split(/[\s,;]+/).map(function(e){ return e.trim().toLowerCase(); }).filter(function(e){ return e.length > 0; });
    var role = document.getElementById('apInputRole').value;
    var statusEl = document.getElementById('apStatusMembers');
    var btnAdd = document.getElementById('apBtnAdd');
    var btnRemove = document.getElementById('apBtnRemove');
    var btnRemoveAdmin = document.getElementById('apBtnRemoveAdmin');
    var handle = String(SSAP.shopHandle || '').trim();
    var actionConfig = apGetMemberActionConfig(action, role);

    if(emails.length === 0){
      setStatus(statusEl, '⚠️ Please enter at least one email.', 'err');
      return;
    }
    if(!handle){
      setStatus(statusEl, '⚠️ Select a store first.', 'err');
      return;
    }
    if(!actionConfig){
      setStatus(statusEl, '⚠️ Choose Member or Admin when adding access.', 'err');
      return;
    }
    if((action === 'remove' || action === 'remove-admin') && !confirm((actionConfig.route === 'remove-admin' ? 'Remove admin role for ' : 'Remove access for ') + emails.length + ' email(s)?')) return;

    setStatus(statusEl, 'Processing…', '');
    btnAdd.disabled = true; btnRemove.disabled = true;
    if(btnRemoveAdmin) btnRemoveAdmin.disabled = true;

    try {
      var lines = [];
      var hasFailure = false;

      for (var i = 0; i < emails.length; i++) {
        var email = emails[i];
        var res = await fetch(
          '/apps/ss/relay/store/' + encodeURIComponent(handle) + '/' + actionConfig.route,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email: email }),
            cache: 'no-store'
          }
        );

        var errorPayload = await res.json().catch(function(){ return {}; });
        if (!res.ok || errorPayload.ok === false) {
          hasFailure = true;
          var errorMessage = errorPayload.error || errorPayload.message || ('HTTP ' + res.status);
          if (actionConfig.route === 'remove-admin' && /last admin/i.test(errorMessage || '')) {
            lines.push('❌ Cannot remove the last admin of this store');
          } else {
            lines.push('❌ ' + email + ': ' + errorMessage);
          }
          continue;
        }
        lines.push(actionConfig.successText + email);
      }

      if (!hasFailure) {
        document.getElementById('apInputEmails').value = '';
      }
      setStatusLines(statusEl, lines, hasFailure ? 'err' : 'ok');
    } catch(e) {
      setStatus(statusEl, '❌ Could not process request. ' + (e.message || ''), 'err');
    } finally {
      btnAdd.disabled = false; btnRemove.disabled = false;
      if(btnRemoveAdmin) btnRemoveAdmin.disabled = false;
      document.dispatchEvent(new CustomEvent('ss-members-changed'));
    }
  }

  var apBtnAddMember = document.getElementById('apBtnAdd');
  var apBtnRemoveMember = document.getElementById('apBtnRemove');
  var apBtnRemoveAdminRole = document.getElementById('apBtnRemoveAdmin');
  if(apBtnAddMember) apBtnAddMember.addEventListener('click', function(){ handleMemberAction('add'); });
  if(apBtnRemoveMember) apBtnRemoveMember.addEventListener('click', function(){ handleMemberAction('remove'); });
  if(apBtnRemoveAdminRole) apBtnRemoveAdminRole.addEventListener('click', function(){
    var roleSelect = document.getElementById('apInputRole');
    if(roleSelect) roleSelect.value = 'remove-admin';
    handleMemberAction('remove-admin');
  });

  // ── SLEEP / WAKE STORE ────────────────────────────────────
  var AP_PROXY_URL = '/apps/ss';
  var apStatusSleep = document.getElementById('apStatusSleep');

  function apSleepStatus(msg, type){
    if(!apStatusSleep) return;
    apStatusSleep.textContent = msg;
    apStatusSleep.className = 'ap-status ' + (type || '');
  }

  var apBtnSleepStore = document.getElementById('apBtnSleepStore');
  if(apBtnSleepStore){
    apBtnSleepStore.addEventListener('click', async function(){
      if(!confirm('Put "' + (SSAP.shopHandle || 'this store') + '" to sleep? All products will be deleted. Member tags are preserved.')) return;
      apBtnSleepStore.disabled = true;
      apBtnSleepStore.textContent = 'Putting to sleep\u2026';
      apSleepStatus('', '');
      try {
        var res = await fetch(AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/sleep', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        var data = await res.json();
        if(data.job_id || data.status === 'ok' || res.ok){
          apSleepStatus('\u2705 Store is going to sleep. Reloading\u2026', 'ok');
          setTimeout(function(){ window.location.reload(); }, 2000);
        } else {
          apSleepStatus('\u274C ' + (data.error || 'Failed'), 'err');
          apBtnSleepStore.disabled = false;
          apBtnSleepStore.textContent = '\ud83d\udca4 Put Store to Sleep';
        }
      } catch(e) {
        apSleepStatus('\u274C Network error: ' + (e.message || 'unknown'), 'err');
        apBtnSleepStore.disabled = false;
        apBtnSleepStore.textContent = '\ud83d\udca4 Put Store to Sleep';
      }
    });
  }

  var apBtnWakeStore = document.getElementById('apBtnWakeStore');
  if(apBtnWakeStore){
    apBtnWakeStore.addEventListener('click', async function(){
      if(!confirm('Wake up "' + (SSAP.shopHandle || 'this store') + '"? Printful will rebuild all products.')) return;
      apBtnWakeStore.disabled = true;
      apBtnWakeStore.textContent = 'Waking up\u2026';
      apSleepStatus('', '');
      try {
        var res = await fetch(AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/wakeup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        var data = await res.json();
        if(data.job_id || data.status === 'ok' || res.ok){
          apSleepStatus('\u2705 Store is waking up! Products are being rebuilt. Reloading\u2026', 'ok');
          setTimeout(function(){ window.location.reload(); }, 2000);
        } else {
          apSleepStatus('\u274C ' + (data.error || 'Failed'), 'err');
          apBtnWakeStore.disabled = false;
          apBtnWakeStore.textContent = '\u2600\ufe0f Wake Up Store';
        }
      } catch(e) {
        apSleepStatus('\u274C Network error: ' + (e.message || 'unknown'), 'err');
        apBtnWakeStore.disabled = false;
        apBtnWakeStore.textContent = '\u2600\ufe0f Wake Up Store';
      }
    });
  }

  // ── NUKE STORE ────────────────────────────────────────────
  var NUKE_BACKEND_URL = '/apps/ss';
  var NUKE_HANDLE = String(SSAP.shopHandle || '');
  var apNukeBtn = document.getElementById('apNukeBtn');
  var apNukeOverlay = document.getElementById('apNukeOverlay');
  var apNukeInput = document.getElementById('apNukeInput');
  var apNukeDestroy = document.getElementById('apNukeDestroy');
  var apNukeCancel = document.getElementById('apNukeCancel');
  var apNukeLog = document.getElementById('apNukeLog');

  function appendNukeLog(msg){
    apNukeLog.style.display = 'block';
    apNukeLog.textContent += msg + '\n';
    apNukeLog.scrollTop = apNukeLog.scrollHeight;
  }

  apNukeBtn && apNukeBtn.addEventListener('click', function(){
    apNukeInput.value = '';
    apNukeDestroy.disabled = true;
    apNukeLog.textContent = '';
    apNukeLog.style.display = 'none';
    apNukeOverlay.classList.add('open');
  });

  apNukeCancel && apNukeCancel.addEventListener('click', function(){
    apNukeOverlay.classList.remove('open');
  });

  apNukeOverlay && apNukeOverlay.addEventListener('click', function(e){
    if(e.target === apNukeOverlay) apNukeOverlay.classList.remove('open');
  });

  apNukeInput && apNukeInput.addEventListener('input', function(){
    apNukeDestroy.disabled = (apNukeInput.value.trim() !== 'gone');
  });

  apNukeDestroy && apNukeDestroy.addEventListener('click', async function(){
    if(apNukeInput.value.trim() !== 'gone') return;
    if(!NUKE_BACKEND_URL){
      appendNukeLog('ERROR: No backend URL configured.');
      return;
    }
    apNukeDestroy.disabled = true;
    apNukeCancel.disabled = true;
    appendNukeLog('Starting nuke for "' + NUKE_HANDLE + '"…');

    try {
      var res = await fetch(NUKE_BACKEND_URL + '/relay/storefront/' + encodeURIComponent(NUKE_HANDLE) + '/nuke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if(!res.ok){
        appendNukeLog('ERROR: ' + res.status + ' ' + res.statusText);
        apNukeDestroy.disabled = false;
        apNukeCancel.disabled = false;
        return;
      }

      var data = await res.json();
      var jobId = data.job_id;
      if(!jobId){
        appendNukeLog('ERROR: No job_id in response.');
        apNukeDestroy.disabled = false;
        apNukeCancel.disabled = false;
        return;
      }
      appendNukeLog('Job started: ' + jobId);

      var lastLog = 0;
      var pollInterval = setInterval(async function(){
        try {
          var pollRes = await fetch(NUKE_BACKEND_URL + '/relay/job/' + encodeURIComponent(jobId));
          if(!pollRes.ok){ appendNukeLog('Poll error: ' + pollRes.status); return; }
          var job = await pollRes.json();
          var lines = job.log || [];
          for(var i = lastLog; i < lines.length; i++){ appendNukeLog(lines[i]); }
          lastLog = lines.length;

          if(job.status === 'done'){
            clearInterval(pollInterval);
            appendNukeLog('✅ Store destroyed. Redirecting…');
            setTimeout(function(){ window.location.href = SSAP.dashboardUrl; }, 2000);
          } else if(job.status === 'error'){
            clearInterval(pollInterval);
            appendNukeLog('❌ Error: ' + (job.error || 'Unknown error'));
            apNukeCancel.disabled = false;
          }
        } catch(pollErr){
          appendNukeLog('Poll network error: ' + (pollErr.message || 'unknown'));
        }
      }, 2000);

    } catch(err){
      appendNukeLog('Network error: ' + (err.message || 'unknown'));
      apNukeDestroy.disabled = false;
      apNukeCancel.disabled = false;
    }
  });

  // ── PRODUCTS TAB ──────────────────────────────────────────────
  var apProductsSpinner         = document.getElementById('apProductsSpinner');
  var apProductsEmpty           = document.getElementById('apProductsEmpty');
  // One unified product list (custom/pro products are sorted first within it).
  var apProductsAllContainer    = document.getElementById('apProductsAllContainer');
  var apProductsContainer       = apProductsAllContainer; // legacy fallback for older helpers
  var apAllProductCount         = document.getElementById('apAllProductCount');
  var apStatusProducts          = document.getElementById('apStatusProducts');

  function apProductsStatus(msg, type){
    if(!apStatusProducts) return;
    apStatusProducts.textContent = msg;
    apStatusProducts.className = 'ap-status ' + (type || '');
  }

  function apProductTagsArray(tags){
    if(Array.isArray(tags)) return tags.map(function(t){ return String(t || '').toLowerCase().trim(); });
    if(typeof tags === 'string') return tags.split(',').map(function(t){ return String(t || '').toLowerCase().trim(); });
    return [];
  }

  function apIsCustomProduct(product){
    var tags = apProductTagsArray(product && product.tags);
    for(var i = 0; i < tags.length; i++){
      var t = tags[i];
      if(t === 'custom-build' || t.indexOf('custom-build--') === 0 || t.indexOf('pro-shirt') === 0) return true;
    }
    return false;
  }

  function apRefreshProductEmptyStates(mainCount, customCount, builderCount){
    mainCount = mainCount || 0;
    customCount = customCount || 0;
    builderCount = builderCount || 0;
    var storeCount = mainCount + customCount; // products live in the store (one list)
    var apBuilderProductCount = document.getElementById('apBuilderProductCount');
    var apCustomBuildersEmpty = document.getElementById('apCustomBuildersEmpty');
    if(apAllProductCount) apAllProductCount.textContent = String(storeCount);
    if(apBuilderProductCount) apBuilderProductCount.textContent = String(builderCount);
    if(apCustomBuildersSection) apCustomBuildersSection.style.display = builderCount ? 'block' : 'none';
    if(apCustomBuildersEmpty) apCustomBuildersEmpty.style.display = builderCount ? 'none' : 'block';
    if(apProductsEmpty) apProductsEmpty.style.display = storeCount ? 'none' : 'block';
  }

  function apPolishEditorButtons(actionsEl){
    if(!actionsEl) return;
    Array.prototype.slice.call(actionsEl.querySelectorAll('.ap-edit-placement-btn')).forEach(function(btn){
      if(/edit colors/i.test(btn.textContent || '')) btn.remove();
    });
    Array.prototype.slice.call(actionsEl.querySelectorAll('.ap-edit-placement-btn')).forEach(function(btn){
      var noLogo = /no logo/i.test(btn.textContent || '') || btn.classList.contains('ap-edit-placement-btn--disabled');
      btn.innerHTML = noLogo ? '✏️ Edit (add logo)' : '✏️ Edit';
      btn.title = noLogo
        ? 'Add a logo first before editing placement and colors.'
        : 'Click to adjust logo size, logo placement, and product color options.';
      if(!btn.parentNode.classList || !btn.parentNode.classList.contains('ap-product-editor-wrap')){
        var wrap = document.createElement('span');
        wrap.className = 'ap-product-editor-wrap';
        btn.parentNode.insertBefore(wrap, btn);
        wrap.appendChild(btn);
        var tip = document.createElement('span');
        tip.className = 'ap-product-editor-tip';
        tip.textContent = noLogo ? 'Add a logo first, then you can edit placement and colors.' : 'Adjust logo size, placement, and product colors.';
        wrap.appendChild(tip);
      }
    });
  }

  function apRenderProducts(products){
    if(apProductsAllContainer) apProductsAllContainer.innerHTML = '';
    if(apCustomBuildersContainer && !SSAP.isOutreachDemo) apCustomBuildersContainer.innerHTML = '';
    var apMainCount = 0;
    var apCustomCount = 0;
    var apBuilderCount = 0;
    // Collect into two buckets so custom/pro products render first in the
    // single unified list (no visible section split — just ordering).
    var pinnedRows = [];
    var customRows = [];
    var mainRows = [];
    if(!products || products.length === 0){
      apRefreshProductEmptyStates(0, 0);
      return;
    }
    if(apProductsEmpty) apProductsEmpty.style.display = 'none';
    function _isBc3413Tag(t){
      return String(t || '').toLowerCase().trim().indexOf('bc3413_') === 0;
    }
    products.forEach(function(product){
      var isHidden = !!product.hidden;
      var isCustom = apIsCustomProduct(product);
      var row = document.createElement('div');
      row.className = 'ap-product-row';
      row.dataset.productHandle = product.handle || '';
      row.dataset.hidden = isHidden ? 'true' : 'false';

      var imgSrc = product.featured_image || product.image ||
                   (product.images && product.images[0] && (product.images[0].src || product.images[0])) ||
                   null;

      // A builder-made product with no mockup image yet is still BUILDING —
      // keep it out of the admin so nobody opens a half-made product. Mockups
      // attach at the end of the build, and the silent 60s products refresh
      // brings it in automatically once it's fully live. Covers pro-built
      // (custom-build/pro-shirt tags) AND legacy-built products (model-- tags,
      // e.g. the tanks).
      var _pbTagsRaw = Array.isArray(product.tags) ? product.tags : String(product.tags || '').split(',');
      // The pin is a tag, so it survives the 60s silent refresh for free —
      // there is no client-side state to lose.
      var _pinTag = ('pinned--' + (SSAP.shopHandle || '')).toLowerCase();
      var isPinned = _pbTagsRaw.some(function(t){ return String(t || '').trim().toLowerCase() === _pinTag; });
      var _pbBuilderMade = isCustom || _pbTagsRaw.some(function(t){
        return String(t || '').toLowerCase().trim().indexOf('model--') === 0;
      });
      if (_pbBuilderMade && !imgSrc) { return; }

      var imgEl;
      if(imgSrc){
        imgEl = document.createElement('img');
        imgEl.className = 'ap-product-thumb';
        imgEl.src = imgSrc;
        imgEl.alt = product.title || '';
        imgEl.loading = 'lazy';
        imgEl.decoding = 'async';
      } else {
        imgEl = document.createElement('div');
        imgEl.className = 'ap-product-thumb-empty';
        imgEl.textContent = '🖼️';
      }

      var titleEl = document.createElement('span');
      titleEl.className = 'ap-product-title';
      titleEl.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';
      titleEl.textContent = product.title || product.id || '';

      var toggleBtn = document.createElement('button');
      toggleBtn.className = 'ap-btn--outline-sm';
      toggleBtn.textContent = isHidden ? 'Show' : 'Hide';
      toggleBtn.dataset.hidden = isHidden ? '1' : '0';

      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'ap-btn--danger-sm';
      deleteBtn.textContent = 'Delete';

      // Pin: the only way an admin can influence what shoppers see first.
      // A store's collection is a SMART collection, so Shopify itself cannot
      // hold a manual order for it — the pin is a tag and the storefront
      // sorts on it.
      var pinBtn = document.createElement('button');
      pinBtn.className = 'ap-btn--pin-sm' + (isPinned ? ' is-pinned' : '');
      pinBtn.textContent = isPinned ? '★ Pinned' : '☆ Pin';
      pinBtn.dataset.pinned = isPinned ? '1' : '0';
      pinBtn.title = isPinned
        ? 'Showing first in your store — click to unpin'
        : 'Pin to show this first in your store';
      pinBtn.setAttribute('aria-pressed', isPinned ? 'true' : 'false');

      var actionsEl = document.createElement('div');
      actionsEl.className = 'ap-product-row__actions';
      actionsEl.appendChild(pinBtn);
      actionsEl.appendChild(toggleBtn);
      actionsEl.appendChild(deleteBtn);

      // BC3413 placement editor — show for any product tagged bc3413_*
      var productTags = product.tags || [];
      var _tagListForProCheck = Array.isArray(productTags)
        ? productTags.map(function(t){ return String(t||'').toLowerCase().trim(); })
        : String(productTags||'').split(',').map(function(t){ return t.toLowerCase().trim(); });
      var isProEditorBuild = _tagListForProCheck.some(function(t){
        return t === 'custom-build' || t.indexOf('custom-build--') === 0 || t.indexOf('pro-shirt') === 0 || t === 'pro-editor' || t === 'custom-pro';
      });
      if(!isProEditorBuild){
      var isBc3413 = false;
      if(Array.isArray(productTags)){
        for(var ti = 0; ti < productTags.length; ti++){
          if(_isBc3413Tag(productTags[ti])){ isBc3413 = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isBc3413 = productTags.split(',').some(_isBc3413Tag);
      }

      if(isBc3413 && SSAP.editorSecret){
        // BC3413 now opens the full Pro Editor to edit IN PLACE — logo
        // placement, shirt colors, a back image, and the image library — just
        // like a pro-built product. Replaces the old single-purpose titan
        // placement/colors editor. The pro editor preloads the product's saved
        // artwork/colors and re-publishing updates this same product (the
        // backend keys edit-in-place off edit_product_handle).
        var _bc3413Origin = '';
        try { _bc3413Origin = new URL(SSAP.editorProShirtBc3413BaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _bc3413Origin = ''; }
        if(_bc3413Origin){
          var _bc3413ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _bc3413EditUrl = _bc3413Origin + '/editor/pro-shirt/bc3413/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_bc3413ReturnUrl)
            + '&mode=embedded';
          var bc3413EditBtn = document.createElement('button');
          bc3413EditBtn.type = 'button';
          bc3413EditBtn.className = 'ap-edit-placement-btn';
          bc3413EditBtn.dataset.productHandle = product.handle || '';
          bc3413EditBtn.innerHTML = '✏️ Edit';
          bc3413EditBtn.title = 'Open the Pro Editor to change placement, colors, add a back image, or swap artwork — edits this product in place';
          bc3413EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_bc3413EditUrl));
          actionsEl.appendChild(bc3413EditBtn);
        }
      }

      // BC3413 Back placement editor — show for any product tagged bc3413_back
      function _isBc3413BackTag(t){
        return String(t || '').toLowerCase().trim() === 'bc3413_back';
      }
      var isBc3413Back = false;
      if(Array.isArray(productTags)){
        for(var bc3413BackTagIdx = 0; bc3413BackTagIdx < productTags.length; bc3413BackTagIdx++){
          if(_isBc3413BackTag(productTags[bc3413BackTagIdx])){ isBc3413Back = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isBc3413Back = productTags.split(',').some(_isBc3413BackTag);
      }

      if(!isProEditorBuild && isBc3413Back && SSAP.editorSecret){
        var bc3413BackLogoSrc = SSAP.shopLogoSrc || '';
        var bc3413BackEditorBtn;
        if(bc3413BackLogoSrc){
          var bc3413BackEditorUrl = SSAP.editorBc3413BackBaseUrl
            + '?logo_url=' + encodeURIComponent(bc3413BackLogoSrc)
            + '&logo_kind=titan'
            + '&product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&mode=embedded';
          bc3413BackEditorBtn = document.createElement('button');
          bc3413BackEditorBtn.type = 'button';
          bc3413BackEditorBtn.className = 'ap-edit-placement-btn';
          bc3413BackEditorBtn.dataset.productHandle = product.handle || '';
          bc3413BackEditorBtn.innerHTML = '✏️ Edit BC3413 Back (beta)';
          bc3413BackEditorBtn.title = 'Adjust back logo placement for this product only';
          bc3413BackEditorBtn.addEventListener('click', function(){ apOpenEditorModal(bc3413BackEditorUrl); });
          var bc3413BackEditColorsBtn = document.createElement('button');
          bc3413BackEditColorsBtn.type = 'button';
          bc3413BackEditColorsBtn.className = 'ap-edit-placement-btn';
          bc3413BackEditColorsBtn.innerHTML = '🎨 Edit Colors (beta)';
          bc3413BackEditColorsBtn.title = 'Edit shirt colors for this product';
          bc3413BackEditColorsBtn.addEventListener('click', function(){ apOpenEditorModal(bc3413BackEditorUrl + '&tab=colors'); });
          actionsEl.appendChild(bc3413BackEditorBtn);
          actionsEl.appendChild(bc3413BackEditColorsBtn);
        } else {
          bc3413BackEditorBtn = document.createElement('span');
          bc3413BackEditorBtn.className = 'ap-edit-placement-btn ap-edit-placement-btn--disabled';
          bc3413BackEditorBtn.title = 'No logo on custom_shop metaobject — add a logo image first';
          bc3413BackEditorBtn.textContent = '✏️ Edit BC3413 Back (no logo)';
          var bc3413BackEditColorsDisabledBtn = document.createElement('span');
          bc3413BackEditColorsDisabledBtn.className = 'ap-edit-placement-btn ap-edit-placement-btn--disabled';
          bc3413BackEditColorsDisabledBtn.title = 'No logo on custom_shop metaobject — add a logo image first';
          bc3413BackEditColorsDisabledBtn.textContent = '🎨 Edit Colors (no logo)';
          actionsEl.appendChild(bc3413BackEditorBtn);
          actionsEl.appendChild(bc3413BackEditColorsDisabledBtn);
        }
      }

      // BC3001Y placement editor — show for any product tagged bc3001y_front
      function _isBc3001yTag(t){
        return String(t || '').toLowerCase().trim() === 'bc3001y_front';
      }
      var isBc3001y = false;
      if(Array.isArray(productTags)){
        for(var tagIndex = 0; tagIndex < productTags.length; tagIndex++){
          if(_isBc3001yTag(productTags[tagIndex])){ isBc3001y = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isBc3001y = productTags.split(',').some(_isBc3001yTag);
      }

      if(!isProEditorBuild && isBc3001y && SSAP.editorSecret){
        // BC3001Y now opens the full Pro Editor to edit in place — placement,
        // colors, back image, and the image library — re-publishing updates
        // this same product (backend keys edit-in-place off edit_product_handle).
        var _bc3001yOrigin = '';
        try { _bc3001yOrigin = new URL(SSAP.editorProShirtBc3001yBaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _bc3001yOrigin = ''; }
        if(_bc3001yOrigin){
          var _bc3001yReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _bc3001yEditUrl = _bc3001yOrigin + '/editor/pro-shirt/bc3001y/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_bc3001yReturnUrl)
            + '&mode=embedded';
          var bc3001yEditBtn = document.createElement('button');
          bc3001yEditBtn.type = 'button';
          bc3001yEditBtn.className = 'ap-edit-placement-btn';
          bc3001yEditBtn.dataset.productHandle = product.handle || '';
          bc3001yEditBtn.innerHTML = '✏️ Edit';
          bc3001yEditBtn.title = 'Open the Pro Editor to change placement, colors, add a back image, or swap artwork — edits this product in place';
          bc3001yEditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_bc3001yEditUrl));
          actionsEl.appendChild(bc3001yEditBtn);
        }
      }

      // BC3001 (adult) editor — show for any initial-build product tagged
      // bc3001_front / model--bc3001. Exact match so the youth tags
      // (bc3001y_front / model--bc3001y) never collide with the adult tee.
      function _isBc3001AdultTag(t){
        var tag = String(t || '').toLowerCase().trim();
        return tag === 'bc3001_front' || tag === 'model--bc3001';
      }
      var isBc3001Adult = false;
      if(Array.isArray(productTags)){
        for(var bc3001TagIdx = 0; bc3001TagIdx < productTags.length; bc3001TagIdx++){
          if(_isBc3001AdultTag(productTags[bc3001TagIdx])){ isBc3001Adult = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isBc3001Adult = productTags.split(',').some(_isBc3001AdultTag);
      }

      if(!isProEditorBuild && isBc3001Adult && SSAP.editorSecret){
        // Opens the full BC3001 Pro Editor preloaded with this product's saved
        // artwork/colors; publishing rebuilds this same product (the backend
        // routes provisioned products through the legacy rebuild flow).
        var _bc3001Origin = '';
        try { _bc3001Origin = new URL(SSAP.editorBaseUrl || SSAP.editorProShirtBc3413BaseUrl || '').origin; } catch(_e){ _bc3001Origin = ''; }
        if(_bc3001Origin){
          var _bc3001ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _bc3001EditUrl = _bc3001Origin + '/editor/pro-shirt/bc3001/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_bc3001ReturnUrl)
            + '&mode=embedded';
          var bc3001EditBtn = document.createElement('button');
          bc3001EditBtn.type = 'button';
          bc3001EditBtn.className = 'ap-edit-placement-btn';
          bc3001EditBtn.dataset.productHandle = product.handle || '';
          bc3001EditBtn.innerHTML = '✏️ Edit';
          bc3001EditBtn.title = 'Open the Pro Editor to change placement, colors, add a back image, or swap artwork — rebuilds this product';
          bc3001EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_bc3001EditUrl));
          actionsEl.appendChild(bc3001EditBtn);
        }
      }

      // NL6733 placement editor — show for any product tagged nl6733_front
      function _isNl6733Tag(t){
        return String(t || '').toLowerCase().trim() === 'nl6733_front';
      }
      var isNl6733 = false;
      if(Array.isArray(productTags)){
        for(var nl6733TagIdx = 0; nl6733TagIdx < productTags.length; nl6733TagIdx++){
          if(_isNl6733Tag(productTags[nl6733TagIdx])){ isNl6733 = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isNl6733 = productTags.split(',').some(_isNl6733Tag);
      }

      if(!isProEditorBuild && isNl6733 && SSAP.editorSecret){
        // NL6733 now opens the full Pro Editor (not the old placement editor).
        // The tank pro-builder build is idempotent per store, so re-publishing
        // updates this same product in place instead of creating a duplicate.
        var _nl6733Origin = '';
        try { _nl6733Origin = new URL(SSAP.editorNl6733BaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _nl6733Origin = ''; }
        if(_nl6733Origin){
          var _nl6733ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          // No product_handle: matches the working Add Products publish flow.
          // The tank build is idempotent per store, so this updates the existing
          // tank in place rather than creating a duplicate.
          var _nl6733EditUrl = _nl6733Origin + '/editor/pro-shirt/nl6733/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_nl6733ReturnUrl)
            + '&mode=embedded';
          if(SSAP.shopLogoSrc) _nl6733EditUrl += '&logo_url=' + encodeURIComponent(SSAP.shopLogoSrc);
          var nl6733EditBtn = document.createElement('button');
          nl6733EditBtn.type = 'button';
          nl6733EditBtn.className = 'ap-edit-placement-btn';
          nl6733EditBtn.dataset.productHandle = product.handle || '';
          nl6733EditBtn.innerHTML = '✏️ Edit';
          nl6733EditBtn.title = 'Open the Pro Editor to change placement, colors, or swap artwork — edits this tank in place';
          nl6733EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_nl6733EditUrl));
          actionsEl.appendChild(nl6733EditBtn);
        }
      }

      // MC1790 placement editor — show for any product tagged mc1790_front
      function _isMc1790Tag(t){
        return String(t || '').toLowerCase().trim() === 'mc1790_front';
      }
      var isMc1790 = false;
      if(Array.isArray(productTags)){
        for(var mc1790TagIdx = 0; mc1790TagIdx < productTags.length; mc1790TagIdx++){
          if(_isMc1790Tag(productTags[mc1790TagIdx])){ isMc1790 = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isMc1790 = productTags.split(',').some(_isMc1790Tag);
      }

      if(!isProEditorBuild && isMc1790 && SSAP.editorSecret){
        // MC1790 now opens the full Pro Editor (not the old placement editor).
        // The tank pro-builder build is idempotent per store, so re-publishing
        // updates this same product in place instead of creating a duplicate.
        var _mc1790Origin = '';
        try { _mc1790Origin = new URL(SSAP.editorMc1790BaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _mc1790Origin = ''; }
        if(_mc1790Origin){
          var _mc1790ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          // No product_handle: matches the working Add Products publish flow.
          // The tank build is idempotent per store, so this updates the existing
          // tank in place rather than creating a duplicate.
          var _mc1790EditUrl = _mc1790Origin + '/editor/pro-shirt/mc1790/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_mc1790ReturnUrl)
            + '&mode=embedded';
          if(SSAP.shopLogoSrc) _mc1790EditUrl += '&logo_url=' + encodeURIComponent(SSAP.shopLogoSrc);
          var mc1790EditBtn = document.createElement('button');
          mc1790EditBtn.type = 'button';
          mc1790EditBtn.className = 'ap-edit-placement-btn';
          mc1790EditBtn.dataset.productHandle = product.handle || '';
          mc1790EditBtn.innerHTML = '✏️ Edit';
          mc1790EditBtn.title = 'Open the Pro Editor to change placement, colors, or swap artwork — edits this tank in place';
          mc1790EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_mc1790EditUrl));
          actionsEl.appendChild(mc1790EditBtn);
        }
      }

      // M2580 products:
      // - Existing standard M2580 products with only m2580_front keep the normal placement/color editor button.
      // - New Pro Builder custom M2580 products with custom-build/custom-build--... hide edit buttons for now.
      //
      // Keep all tags. Tags like M2580_front and M2580_front_back are still useful
      // for future bulk pricing, filtering, reporting, and operations. This logic
      // only controls whether this admin page renders an edit button.
      function _m2580TagList(){
        if(Array.isArray(productTags)){
          return productTags.map(function(t){ return String(t || '').toLowerCase().trim(); });
        }
        if(typeof productTags === 'string'){
          return productTags.split(',').map(function(t){ return String(t || '').toLowerCase().trim(); });
        }
        return [];
      }

      var m2580Tags = _m2580TagList();
      var isM2580 = m2580Tags.some(function(tag){
        return (
          tag === 'm2580_front' ||
          tag === 'm2580_front_back' ||
          tag === 'model--m2580' ||
          tag === 'pro-builder-m2580' ||
          tag === 'pro-shirt-m2580'
        );
      });
      var isM2580CustomBuild = isM2580 && m2580Tags.some(function(tag){
        return tag === 'custom-build' || tag.indexOf('custom-build--') === 0;
      });

      if(isM2580CustomBuild){
        // Intentionally append nothing for new M2580 Pro Builder custom products.
        // Existing-product rebuild/edit will be added later as a separate real workflow.
      } else if(!isProEditorBuild && isM2580 && SSAP.editorSecret){
        // M2580 now opens the full Pro Editor to edit in place — placement,
        // colors, back image, and the image library — re-publishing updates
        // this same product (backend keys edit-in-place off edit_product_handle).
        var _m2580Origin = '';
        try { _m2580Origin = new URL(SSAP.editorProShirtM2580BaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _m2580Origin = ''; }
        if(_m2580Origin){
          var _m2580ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _m2580EditUrl = _m2580Origin + '/editor/pro-shirt/m2580/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_m2580ReturnUrl)
            + '&mode=embedded';
          var m2580EditBtn = document.createElement('button');
          m2580EditBtn.type = 'button';
          m2580EditBtn.className = 'ap-edit-placement-btn';
          m2580EditBtn.dataset.productHandle = product.handle || '';
          m2580EditBtn.innerHTML = '✏️ Edit';
          m2580EditBtn.title = 'Open the Pro Editor to change placement, colors, add a back image, or swap artwork — edits this product in place';
          m2580EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_m2580EditUrl));
          actionsEl.appendChild(m2580EditBtn);
        }
      }

      // CC1467Y placement editor — show for any product tagged cc1467y_front
      function _isCc1467yTag(t){
        return String(t || '').toLowerCase().trim() === 'cc1467y_front';
      }
      var isCc1467y = false;
      if(Array.isArray(productTags)){
        for(var cc1467yTagIdx = 0; cc1467yTagIdx < productTags.length; cc1467yTagIdx++){
          if(_isCc1467yTag(productTags[cc1467yTagIdx])){ isCc1467y = true; break; }
        }
      } else if(typeof productTags === 'string'){
        isCc1467y = productTags.split(',').some(_isCc1467yTag);
      }

      if(!isProEditorBuild && isCc1467y && SSAP.editorSecret){
        // CC1467Y now opens the full Pro Editor to edit in place — placement,
        // colors, a back image, Name & Number, and the image library. The old
        // single-purpose /editor/cc1467y placement editor is dead (it couldn't
        // add a back image). Re-publishing deletes this product and rebuilds it
        // fresh (backend keys the delete-then-rebuild off edit_product_handle).
        var _cc1467yOrigin = '';
        try { _cc1467yOrigin = new URL(SSAP.editorProShirtCc1467yBaseUrl || SSAP.editorBaseUrl || '').origin; } catch(_e){ _cc1467yOrigin = ''; }
        if(_cc1467yOrigin){
          var _cc1467yReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _cc1467yEditUrl = _cc1467yOrigin + '/editor/pro-shirt/cc1467y/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_cc1467yReturnUrl)
            + '&mode=embedded';
          var cc1467yEditBtn = document.createElement('button');
          cc1467yEditBtn.type = 'button';
          cc1467yEditBtn.className = 'ap-edit-placement-btn';
          cc1467yEditBtn.dataset.productHandle = product.handle || '';
          cc1467yEditBtn.innerHTML = '✏️ Edit';
          cc1467yEditBtn.title = 'Open the Pro Editor to change placement, colors, add a back image, or Name & Number — rebuilds this product';
          cc1467yEditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_cc1467yEditUrl));
          actionsEl.appendChild(cc1467yEditBtn);
        }
      }

      // 39165 Foam Trucker Hat initial-build editor ? show for legacy initial-build hats.
      // New Pro Builder hats are handled below by the generic pro-built edit button.
      var isHat39165 = _tagListForProCheck.some(function(tag){
        return (
          tag === '39165_front_dtflex' ||
          tag === 'model--39165' ||
          tag === 'module:39165_front_dtflex_printful'
        );
      });

      if(!isProEditorBuild && isHat39165 && SSAP.editorSecret){
        var _hat39165Origin = '';
        try { _hat39165Origin = new URL(SSAP.editorBaseUrl || SSAP.editorProShirtBc3413BaseUrl || '').origin; } catch(_e){ _hat39165Origin = ''; }
        if(_hat39165Origin){
          var _hat39165ReturnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _hat39165EditUrl = _hat39165Origin + '/editor/pro-shirt/hat39165/edit'
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_hat39165ReturnUrl)
            + '&mode=embedded';
          if(SSAP.shopLogoSrc) _hat39165EditUrl += '&logo_url=' + encodeURIComponent(SSAP.shopLogoSrc);

          var hat39165EditBtn = document.createElement('button');
          hat39165EditBtn.type = 'button';
          hat39165EditBtn.className = 'ap-edit-placement-btn';
          hat39165EditBtn.dataset.productHandle = product.handle || '';
          hat39165EditBtn.innerHTML = 'Edit';
          hat39165EditBtn.title = 'Open the Pro Editor to change hat logo placement, colors, or artwork - rebuilds this hat product';
          hat39165EditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_hat39165EditUrl));
          actionsEl.appendChild(hat39165EditBtn);
        }
      }

      apPolishEditorButtons(actionsEl);
      } // end if(!isProEditorBuild)

      // Pro Builder re-edit button — shown only for pro-built products.
      // The pro-builder routes live on the Printful Automation app, not the
      // uploader app (SSAP.railwayUrl), so derive that origin from an existing
      // editor base URL (e.g. https://printfulautomation-production.up.railway.app/editor/bc3413).
      var _proBuilderOrigin = '';
      try { _proBuilderOrigin = new URL(SSAP.editorBaseUrl || SSAP.editorProShirtBc3413BaseUrl || '').origin; } catch(_e){ _proBuilderOrigin = ''; }
      if(isProEditorBuild && SSAP.editorSecret && _proBuilderOrigin){
        // The product names its own builder, so the key is read out of the tag
        // rather than matched against a list kept here.
        //
        // The list is why three products could be made and then never edited.
        // Adding the Bella+Canvas hoodie and the two long sleeves to the
        // automatic build gave them everything else — tags, metafields, a
        // working /editor/pro-shirt/<key>/edit route — and they still had no
        // Edit button, because nobody knew this array existed. A shop owner
        // was left with a product they could not change.
        //
        // There is nothing to keep in sync now: every builder registers
        // /editor/pro-shirt/<key>/edit, standard_routes.py for most of them and
        // tank_front_common.py for the tanks, so a tag naming a builder always
        // has a route behind it.
        var _proTags = _tagListForProCheck;
        var _proEditPath = null;
        _proTags.some(function(t){
          var _m = /^pro-(?:shirt|builder)-([a-z0-9]+)$/.exec(t);
          if(!_m) return false;
          _proEditPath = '/editor/pro-shirt/' + _m[1] + '/edit';
          return true;
        });
        if(_proEditPath){
          var _returnUrl = (window.location.origin + window.location.pathname + window.location.search);
          var _proEditUrl = _proBuilderOrigin + _proEditPath
            + '?product_handle=' + encodeURIComponent(product.handle || '')
            + '&shop_handle=' + encodeURIComponent(SSAP.shopHandle || '')
            + '&secret=' + encodeURIComponent(SSAP.editorSecret)
            + '&return_url=' + encodeURIComponent(_returnUrl)
            + '&mode=embedded';
          // Tanks load their artwork from logo_url; other models ignore it.
          if(SSAP.shopLogoSrc) _proEditUrl += '&logo_url=' + encodeURIComponent(SSAP.shopLogoSrc);
          var _proEditBtn = document.createElement('button');
          _proEditBtn.type = 'button';
          _proEditBtn.className = 'ap-edit-placement-btn';
          _proEditBtn.innerHTML = '✏️ Edit';
          _proEditBtn.title = 'Re-open this product in the Pro Builder to adjust image, placement, or colors';
          _proEditBtn.addEventListener('click', (function(url){ return function(){ apOpenEditorModal(url); }; })(_proEditUrl));
          actionsEl.appendChild(_proEditBtn);
        }
      }

      var pilot = document.getElementById('apAllOverPrintPilot');
      if(pilot && !SSAP.isProspectDemo && pilot.dataset.store === SSAP.shopHandle){
        var types = {'model--aop458':'beanie','model--aop545':'headband','model--aop189':'leggings','model--aop322':'kidsleggings','model--aop711':'blanket','model--aop332':'longshorts','model--aop388':'hoodie','model--aop571':'trunks','model--aop257':'tee','model--aop261':'womenstee','model--aop262':'bag'};
        if (pilot.hasAttribute('data-quick-only')) types = {'model--aop458':'beanie','model--aop388':'hoodie'};
        if (pilot.hasAttribute('data-beanie-only')) types = {'model--aop458':'beanie'};
        var model = _tagListForProCheck.find(function(t){return Object.prototype.hasOwnProperty.call(types,t);});
        if(model){
          var redesign = document.createElement('button');
          redesign.type = 'button';
          redesign.className = 'ap-edit-placement-btn';
          redesign.textContent = 'Edit product';
          redesign.dataset.redesign = 'true';
          redesign.addEventListener('click', function(){
            var params = new URLSearchParams({store:pilot.dataset.store, product:types[model], redesign:product.handle});
            window.location.assign('/apps/ss/admin/product-lab/all-over-bag/?' + params);
          });
          actionsEl.appendChild(redesign);
        }
      }

      // Every badge lives in ONE wrapping cluster in the card's top-left.
      // They used to be three independently placed elements — CUSTOM pinned
      // absolute-left, NAME & NUMBER pinned absolute-right, and the status
      // pill in normal flow. On a phone-width card the right-anchored pill ran
      // straight through the left-anchored one and both sat on top of the
      // status strip. A single flex row that wraps cannot collide with itself.
      var badgesEl = document.createElement('div');
      badgesEl.className = 'ap-product-badges';

      // State leads: whether a product is live is what an admin scans for.
      // Before this pill it was conveyed only by the toggle reading "Hide" vs
      // "Show" — a button label is an action, not a state. The pill is the
      // state, and the toggle flips it.
      var statusEl = document.createElement('span');
      statusEl.className = 'ap-badge ap-badge--status ' + (isHidden ? 'ap-badge--hidden' : 'ap-badge--visible');
      statusEl.textContent = isHidden ? 'Hidden' : 'Live';
      badgesEl.appendChild(statusEl);

      // Then type: "Custom" on pro-built products so they're distinguishable
      // without needing a separate section header.
      if(isCustom){
        var badgeEl = document.createElement('span');
        badgeEl.className = 'ap-product-badge';
        badgeEl.textContent = 'Custom';
        badgesEl.appendChild(badgeEl);
      }

      // What the listing includes, matching the storefront card.
      //
      // Two products can be the same garment and differ only by a back print
      // or by name & number. The storefront badges that; this grid did not, so
      // an admin looking at their own catalogue had to read to the end of a
      // wrapping title to tell two otherwise identical rows apart.
      //
      // Same rule as snippets/pro-listing-includes: name & number wins,
      // because it is what is being paid for and it implies a back print
      // anyway.
      var includesLabel = '';
      if(_pbTagsRaw.indexOf('personalized-names') !== -1){
        includesLabel = _pbTagsRaw.indexOf('personalized-back') !== -1 ? 'Personalized Names + Number' : 'Personalized Names';
      } else if(_pbTagsRaw.some(function(t){ return String(t).trim() === 'personalized-back'; })){
        includesLabel = 'Name & Number';
      } else if(_pbTagsRaw.some(function(t){ return String(t).indexOf('_front_back') !== -1; })){
        includesLabel = 'Front & Back';
      }
      if(includesLabel){
        var includesEl = document.createElement('span');
        includesEl.className = 'ap-product-badge ap-product-badge--includes';
        includesEl.textContent = includesLabel;
        badgesEl.appendChild(includesEl);
      }

      row.appendChild(badgesEl);
      row.appendChild(imgEl);
      row.appendChild(titleEl);
      row.appendChild(actionsEl);

      toggleBtn.addEventListener('click', function(){
        var curHidden = toggleBtn.dataset.hidden === '1';
        apToggleProductVisibility(product.id, curHidden, toggleBtn);
      });
      deleteBtn.addEventListener('click', function(){
        apDeleteProduct(product.id, product.title || product.id, row);
      });
      pinBtn.addEventListener('click', function(){
        apTogglePin(product.id, pinBtn.dataset.pinned === '1', pinBtn);
      });

      // Pinned first, then the existing custom-before-standard order within
      // the rest. The admin list mirrors what a shopper will see.
      if(isPinned){
        if(isCustom) apCustomCount++; else apMainCount++;
        pinnedRows.push(row);
      } else if(isCustom){
        apCustomCount++;
        customRows.push(row);
      } else {
        apMainCount++;
        mainRows.push(row);
      }
    }); // end products.forEach

    // Render custom/pro products first, then standard — one unified grid.
    if(apProductsAllContainer){
      pinnedRows.forEach(function(r){ apProductsAllContainer.appendChild(r); });
      customRows.forEach(function(r){ apProductsAllContainer.appendChild(r); });
      mainRows.forEach(function(r){ apProductsAllContainer.appendChild(r); });
    }

    // ── Add Products catalog cards ──────────────────────────────────────────
    // The pro-builder catalog cards are rendered by the standalone asset
    // assets/ss-admin-pro-builder-cards.js (catalog grid + product detail
    // modal). That asset owns #apCustomBuildersContainer, sets the
    // #apBuilderProductCount badge, and shows #apCustomBuildersSection.
    // We report a non-zero builder count here so apRefreshProductEmptyStates
    // keeps that section visible; the asset overwrites the exact count text
    // when it renders.
    apBuilderCount = 11;

    apRefreshProductEmptyStates(apMainCount, apCustomCount, apBuilderCount);
  }    // end apRenderProducts
  if (SSAP.isOutreachDemo && window.SSOutreach) window.SSOutreach.renderProducts = apRenderProducts;

  function apEscape(str){
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function apLoadProducts(options){
    options = options || {};
    var silent = !!options.silent;
    if(apProductsSpinner && !silent) apProductsSpinner.style.display = 'block';
    if(apProductsEmpty && !silent) apProductsEmpty.style.display = 'none';
    if(!silent){
      if(apProductsAllContainer) apProductsAllContainer.innerHTML = '';
      if(apCustomBuildersContainer && !SSAP.isOutreachDemo) apCustomBuildersContainer.innerHTML = '';
      apProductsStatus('', '');
    }
    try {
      var res = await fetch(
        AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/products?ts=' + Date.now(),
        { cache: 'no-store' }
      );
      if(!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      var products = Array.isArray(data) ? data : (data.products || []);
      apRenderProducts(products);
    } catch(e){
      if(!silent) apProductsStatus('❌ Could not load products: ' + (e.message || 'unknown error'), 'err');
    } finally {
      if(apProductsSpinner && !silent) apProductsSpinner.style.display = 'none';
    }
  }

  async function apToggleProductVisibility(productId, currentHidden, btn){
    if (SSAP.isOutreachDemo) return window.SSOutreach.manageProduct('hide', productId);
    btn.disabled = true;
    apProductsStatus('Updating…', '');
    try {
      var res = await fetch(
        AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/products/' + encodeURIComponent(productId) + '/hide',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hidden: !currentHidden })
        }
      );
      if(!res.ok) throw new Error('HTTP ' + res.status);
      var newHidden = !currentHidden;
      btn.textContent = newHidden ? 'Show' : 'Hide';
      btn.dataset.hidden = newHidden ? '1' : '0';
      var rowEl = btn.closest('.ap-product-row');
      if (rowEl) {
        rowEl.dataset.hidden = newHidden ? 'true' : 'false';
        var pill = rowEl.querySelector('.ap-badge--status');
        if (pill) {
          pill.classList.toggle('ap-badge--hidden', newHidden);
          pill.classList.toggle('ap-badge--visible', !newHidden);
          pill.textContent = newHidden ? 'Hidden' : 'Live';
        }
      }
      apProductsStatus('✅ Visibility updated.', 'ok');
    } catch(e){
      apProductsStatus('❌ Could not update visibility: ' + (e.message || 'unknown error'), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  // Mirrors apToggleProductVisibility: optimistic label flip on success,
  // status line either way, button re-enabled in finally. The row is NOT
  // moved here — a row jumping out from under the finger that just tapped it
  // is worse than waiting for the next refresh, which reorders anyway.
  async function apTogglePin(productId, currentPinned, btn){
    if (SSAP.isOutreachDemo) return window.SSOutreach.manageProduct('pin', productId);
    btn.disabled = true;
    apProductsStatus(currentPinned ? 'Unpinning…' : 'Pinning…', '');
    try {
      var res = await fetch(
        AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/products/' + encodeURIComponent(productId) + '/pin',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pinned: !currentPinned }),
          cache: 'no-store'
        }
      );
      if(!res.ok) throw new Error('HTTP ' + res.status);
      var nowPinned = !currentPinned;
      btn.dataset.pinned = nowPinned ? '1' : '0';
      btn.textContent = nowPinned ? '★ Pinned' : '☆ Pin';
      btn.classList.toggle('is-pinned', nowPinned);
      btn.setAttribute('aria-pressed', nowPinned ? 'true' : 'false');
      btn.title = nowPinned
        ? 'Showing first in your store — click to unpin'
        : 'Pin to show this first in your store';
      apProductsStatus(nowPinned
        ? '✅ Pinned — this shows first in your store.'
        : '✅ Unpinned.', 'ok');
    } catch(e){
      apProductsStatus('❌ Could not update the pin: ' + (e.message || 'unknown error'), 'err');
    } finally {
      btn.disabled = false;
    }
  }

  async function apDeleteProduct(productId, productTitle, row){
    if (SSAP.isOutreachDemo) return window.SSOutreach.manageProduct('delete', productId);
    if(!confirm('Delete ' + productTitle + '? This cannot be undone.')) return;
    apProductsStatus('Deleting…', '');
    try {
      var res = await fetch(
        AP_PROXY_URL + '/relay/store/' + encodeURIComponent(SSAP.shopHandle || '') + '/products/' + encodeURIComponent(productId),
        {
          method: 'DELETE'
        }
      );
      if(!res.ok) throw new Error('HTTP ' + res.status);
      row.remove();
      apProductsStatus('✅ Product deleted.', 'ok');
      var storeCountAfterDelete = apProductsAllContainer ? apProductsAllContainer.children.length : 0;
      var builderCountAfterDelete = apCustomBuildersContainer ? apCustomBuildersContainer.children.length : 0;
      apRefreshProductEmptyStates(storeCountAfterDelete, 0, builderCountAfterDelete);
    } catch(e){
      apProductsStatus('❌ Could not delete product: ' + (e.message || 'unknown error'), 'err');
    }
  }

  // Products is the default tab in V13, so load immediately.
  if(!SSAP.isProspectDemo){
    apProductsLoaded = true;
    apLoadProducts();
  }

  // Quiet background refresh so newly built/rebuilt products show up without a manual browser refresh.
  setInterval(function(){
    if(document.hidden || SSAP.isProspectDemo) return;
    var productsPanel = document.getElementById('apPanelProducts');
    if(productsPanel && productsPanel.classList.contains('active')){
      apLoadProducts({ silent: true });
    }
  }, 60000);

})();

// ── SETTINGS TAB ─────────────────────────────────────────────
(function(){
  var $ = function(id){return document.getElementById(id);};
  var btn = $('apBtnSaveSettings'), change = $('apBtnChangeLogo'), status = $('apStatusSettings');
  var choices = $('apSettingsLogoMode'), warning = $('apSettingsRebuildWarning'), confirm = $('apConfirmRebuild');
  var name = $('apSettingsName'), library = $('apBtnOpenLibrary');
  if (!btn || !change || !name || !choices) return;

  var originalName = String(SSAP.storeName || name.value).trim();
  var sessionId = null, saving = false;
  var endpoint = '/apps/ss/relay/store/' + encodeURIComponent(SSAP.shopHandle);
  function message(text, error) {
    status.className = 'ap-status ' + (error ? 'err' : 'ok');
    status.textContent = text;
  }
  function mode(){return choices.querySelector('input:checked')?.value || 'storefront_only';}
  function sync(){
    choices.hidden = !sessionId;
    warning.hidden = !sessionId || mode() !== 'rebuild';
    btn.textContent = sessionId && mode() === 'rebuild' ? 'Replace products & rebuild' : 'Save settings';
    btn.classList.toggle('ap-settings-destructive', !!sessionId && mode() === 'rebuild');
    btn.disabled = saving;
  }
  choices.addEventListener('change', sync);

  // The existing uploader sends its finalized session ID back to this frame.
  window.apSettingsHandleLogoDone = function(data){
    if (saving || !/^[0-9a-f-]{36}$/i.test(String(data.session_id || ''))) return;
    sessionId = data.session_id;
    choices.querySelector('[value="storefront_only"]').checked = true;
    confirm.value = '';
    window.apCloseEditorModal?.();
    var image = document.createElement('img');
    image.src = SSAP.railwayUrl + '/final-file/' + encodeURIComponent(sessionId) + '?t=' + Date.now();
    image.alt = 'New logo preview';
    image.className = 'ap-settings-logo-new';
    $('apSettingsLogoPreview').replaceChildren(image);
    $('apSettingsLogoStatus').textContent = 'New logo selected — choose how to apply it.';
    sync();
  };

  change.addEventListener('click', function(){
    if (saving) return;
    if (SSAP.isProspectDemo) {message('Claim your store to change its logo.', true);return;}
    $('apEditorTitle').textContent = 'Change store logo';
    window.apOpenEditorModal?.(SSAP.railwayUrl + '/ui?slot=settings-logo&return=postmessage&embed=1');
  });

  if(library) library.addEventListener('click', function(){
    if (saving) return;
    $('apEditorTitle').textContent = 'Image library';
    window.apOpenEditorModal?.('/apps/ss/relay/library/art-picker?store=' + encodeURIComponent(SSAP.shopHandle));
  });
  window.addEventListener('message', function(e){
    var frame = $('apEditorIframe');
    if (e.origin === location.origin && frame && e.source === frame.contentWindow &&
        frame.src.includes('/relay/library/art-picker') && e.data?.type === 'close-art-library') {
      window.apCloseEditorModal?.();
      library?.focus();
    }
  });

  async function readResponse(response){
    var result = await response.json().catch(function(){return {};});
    if (!response.ok) throw Error(result.error || result.detail || 'Unable to update settings. Please refresh and try again.');
    return result;
  }
  function delay(ms){return new Promise(function(resolve){setTimeout(resolve,ms);});}
  async function waitForJob(id, rebuild){
    for(var attempt=0;attempt<(rebuild?120:60);attempt++){
      if(attempt) await delay(2000);
      var result=await readResponse(await fetch(endpoint+'/identity-job/'+encodeURIComponent(id),{cache:'no-store',credentials:'same-origin'}));
      if(result.status==='done')return true;
      if(result.status==='error')throw Error(result.error || 'Update failed. Contact Stella & Sage before retrying.');
    }
    return false;
  }
  btn.addEventListener('click', async function(){
    if(saving)return;
    if(SSAP.isProspectDemo){message('Claim your store to update its settings.',true);return;}
    var nextName=name.value.trim(), nameChanged=nextName!==originalName;
    var selectedMode=mode(), rebuild=!!sessionId && selectedMode==='rebuild';
    if(!nextName){message('Enter a store name.',true);name.focus();return;}
    if(!nameChanged && !sessionId){message('No changes to save.',true);return;}
    if(rebuild && confirm.value.trim().toLowerCase()!==originalName.toLowerCase()){
      message('Type the current store name to confirm catalog replacement.',true);confirm.focus();return;
    }
    saving=true;sync();btn.textContent=rebuild?'Starting rebuild…':'Saving…';
    change.disabled=true;name.disabled=true;choices.disabled=true;if(library)library.disabled=true;
    var accepted=false;
    try{
      var fd=new FormData();
      if(nameChanged)fd.append('store_name',nextName);
      if(sessionId){fd.append('main_session_id',sessionId);fd.append('logo_mode',selectedMode);}
      if(rebuild)fd.append('confirm_rebuild',SSAP.shopHandle);
      var result=await readResponse(await fetch(endpoint+'/update-identity',{method:'POST',body:fd,cache:'no-store',credentials:'same-origin'}));
      if(!result.job_id || result.needs_rebuild!==rebuild)throw Error('The server did not confirm the requested update. Contact Stella & Sage before retrying.');
      accepted=true;
      message(rebuild?'Replacing your catalog…':'Applying your changes…',false);
      var complete=await waitForJob(result.job_id,rebuild);
      if(!complete){
        message('Your update was accepted and is still processing. Check your dashboard; do not submit it again.',false);
        btn.textContent='Update in progress';
        return;
      }
      if(rebuild){
        var overlay=$('apRebuildOverlay');
        overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');
        setTimeout(function(){window.location.href=SSAP.dashboardUrl || '/pages/portal';},3000);
        return;
      }
      message('Settings saved. Your existing products are unchanged.',false);
      // Reload authoritative logo and name sources for Appearance and all builders.
      var url=new URL(location.href);url.searchParams.set('tab','settings');
      try{sessionStorage.setItem('ss-settings-saved:'+SSAP.shopHandle,'1');}catch(_){}
      setTimeout(function(){location.assign(url.href);},700);
    }catch(e){
      message(e.message || 'Save failed.',true);
      if(accepted){btn.textContent='Check dashboard before retrying';return;}
      saving=false;change.disabled=false;name.disabled=false;choices.disabled=false;if(library)library.disabled=false;sync();
    }
  });
  if(new URL(location.href).searchParams.get('tab')==='settings'){
    $('apTabBtnSettings')?.click();
    try{if(sessionStorage.getItem('ss-settings-saved:'+SSAP.shopHandle)){sessionStorage.removeItem('ss-settings-saved:'+SSAP.shopHandle);message('Settings saved. Your existing products are unchanged.',false);}}catch(_){}
  }
  sync();
})();
