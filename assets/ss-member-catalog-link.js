/* A home suggestion selects an existing catalog card. Only the admin can start a build. */
(() => {
  'use strict';
  const url = new URL(location.href);
  const id = url.searchParams.get('suggest');
  if (!id || !/^[a-z0-9_-]{1,64}$/i.test(id) || url.hash || url.searchParams.has('editor_preview')) return;

  function openCatalog() {
    const account = window.SSAP;
    const tab = document.getElementById('apTabBtnAddProducts');
    const panel = document.getElementById('apPanelAddProducts');
    const list = document.getElementById('apCustomBuildersContainer');
    const status = document.querySelector('.ap-hero-pill--status');
    if (!account || !account.customerId || account.isProspectDemo || account.isBoothDemo || account.isOutreachDemo ||
        !account.shopHandle || account.shopHandle !== url.searchParams.get('shop') ||
        !tab || tab.disabled || !panel || !list || (status && status.textContent.trim() !== 'Active')) return;

    // Never cover or acknowledge the first-time printing guide.
    const guide = document.getElementById('apPrintGuide');
    if (guide && guide.open) {
      guide.addEventListener('close', openCatalog, {once:true});
      return;
    }
    if (account.printGuideRead !== true || document.querySelector('dialog[open], .ss-overlay.open')) return;
    tab.click();
    if (!panel.classList.contains('active')) return;
    // Don't reopen this suggestion when returning from the editor or refreshing.
    const current = new URL(location.href);
    current.searchParams.delete('suggest');
    try { history.replaceState(history.state, '', current.href); } catch (_) {}
    if (id === 'all') return;

    const observer = new MutationObserver(selectCard);
    const timer = setTimeout(stop, 12000);
    function stop() {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('pointerdown', stop, true);
      document.removeEventListener('keydown', stop, true);
      window.removeEventListener('pagehide', stop);
    }
    function selectCard() {
      if (!panel.classList.contains('active') || document.querySelector('dialog[open], .ss-overlay.open')) return stop();
      const card = list.querySelector('.ss-cat[data-ss-builder-id="' + id + '"]');
      if (!card || card.hidden || !card.getClientRects().length) return;
      stop();
      // "Design" cards navigate to a separate studio. Only "Preview" opens a details dialog.
      if (card.matches('[aria-label^="Preview "]') && !/^aop/i.test(id)) {
        card.click();
      } else {
        card.focus({preventScroll:true});
        card.scrollIntoView({block:'center'});
      }
    }
    document.addEventListener('pointerdown', stop, true);
    document.addEventListener('keydown', stop, true);
    window.addEventListener('pagehide', stop);
    observer.observe(list, {childList:true});
    selectCard();
  }
  // Loaded with defer in the head. Let Admin Powers wire its own tabs first.
  if (document.readyState === 'complete') openCatalog();
  else document.addEventListener('DOMContentLoaded', openCatalog, {once:true});
})();
