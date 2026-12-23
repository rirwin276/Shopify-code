/* Records the durable claim as the primary anonymous-demo conversion. */
(function () {
  'use strict';
  var key = 'ss_anonymous_demo_v1';
  var saved;
  try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_e) { return; }
  if (!saved || !saved.token) return;
  var allowed = ['https://studio-uploader-production.up.railway.app','https://anonymous-demo-preview-production.up.railway.app'];
  var api = allowed.indexOf(saved.apiBase) !== -1 ? saved.apiBase : allowed[0];
  try { var previous = JSON.parse(localStorage.getItem('ss_anonymous_demo_claimed_v1') || 'null'); if (previous && previous.handle === saved.handle) return; } catch (_) {}
  fetch(api + '/api/demo/status', {cache:'no-store', headers:{'Authorization':'Bearer ' + saved.token, 'Accept':'application/json'}})
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (state) {
      if (!state) return;
      if ((state.phase === 'ready' || state.phase === 'claimed') &&
          (!saved.handle || !state.storefront_handle || saved.handle === state.storefront_handle)) {
        window.ssPreviewOutcome?.(state.phase, saved.journeyAt);
      }
      if (state.phase === 'claimed') {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event:'anonymous_demo_claimed',
          storefront_handle:state.storefront_handle || saved.handle || ''
        });
        try {
          localStorage.setItem('ss_anonymous_demo_claimed_v1', JSON.stringify({
            handle:state.storefront_handle || saved.handle || '',
            claimedAt:Date.now()
          }));
          saved.claimedAt = Date.now();
          localStorage.setItem(key, JSON.stringify(saved));
        } catch (_e) {}
      } else if (state.phase === 'expired') {
        try { localStorage.removeItem(key); } catch (_e) {}
      }
    }).catch(function () {});
})();
