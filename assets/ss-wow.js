// ss-wow.js — Stella & Sage visual enhancements
// Scroll-reveal animations using IntersectionObserver
(function() {
  if (typeof window === 'undefined') return;

  // Remember the exact store being submitted before the provisioning flow
  // redirects to the dashboard. Some backend redirects only include
  // ?new_store=1; without the handle the onboarding modal used to guess from
  // the first building card and could display another store's logo.
  function initNewStoreContextCapture() {
    document.addEventListener('submit', function(event) {
      var form = event.target;
      if (!form || form.id !== 'sf-request-form') return;

      var handleEl = document.getElementById('HiddenHandle');
      var nameEl = document.getElementById('StoreName');
      var handle = handleEl ? String(handleEl.value || '').trim() : '';
      var name = nameEl ? String(nameEl.value || '').trim() : '';
      if (!handle) return;

      var payload = JSON.stringify({
        handle: handle,
        name: name,
        savedAt: Date.now()
      });

      try { sessionStorage.setItem('ss_new_store_context', payload); } catch (e) {}
      // Local storage is only a short-lived fallback for browsers that lose
      // sessionStorage while crossing the provisioning redirect.
      try { localStorage.setItem('ss_new_store_context', payload); } catch (e) {}
    }, true);
  }

  // --- SCROLL REVEAL ---
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('ss-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // Build a map of parent -> stagger index so each stagger group starts at 0
    const staggerCounters = new Map();

    document.querySelectorAll('.ss-reveal').forEach((el) => {
      let delay;
      if (el.dataset.delay) {
        delay = el.dataset.delay;
      } else if (el.dataset.stagger) {
        const parent = el.parentElement;
        const idx = staggerCounters.get(parent) || 0;
        staggerCounters.set(parent, idx + 1);
        delay = idx * 80;
      } else {
        delay = 0;
      }
      el.style.setProperty('--ss-reveal-delay', delay + 'ms');
      revealObserver.observe(el);
    });
  }

  // --- HERO BROWSER PARALLAX ---
  function initBrowserParallax() {
    const frame = document.querySelector('.sshub__browserFrame');
    if (!frame) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const maxScroll = 400;
          const progress = Math.min(scrollY / maxScroll, 1);
          const rotateX = 5 * (1 - progress);
          const translateY = scrollY * 0.12;
          frame.style.transform = `rotateX(${rotateX}deg) translateY(${translateY}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  // --- BUTTON PRESS EFFECT ---
  function initButtonPress() {
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest('a.sshub__btn, button.sf-btn, a.sf-btn, a.ssx-btn');
      if (!btn) return;
      btn.style.transform = 'scale(0.96)';
    });
    document.addEventListener('pointerup', (e) => {
      const btn = e.target.closest('a.sshub__btn, button.sf-btn, a.sf-btn, a.ssx-btn');
      if (!btn) return;
      btn.style.transform = '';
    });
    document.addEventListener('pointercancel', (e) => {
      const btn = e.target.closest('a.sshub__btn, button.sf-btn, a.sf-btn, a.ssx-btn');
      if (!btn) return;
      btn.style.transform = '';
    });
  }

  // --- STAT COUNTER ANIMATION ---
  function initCounters() {
    const counters = document.querySelectorAll('.ss-stat-num[data-target]');
    if (!counters.length) return;
    if (!('IntersectionObserver' in window)) {
      counters.forEach(el => {
        const target = Number(el.dataset.target);
        if (Number.isFinite(target)) {
          el.textContent = (el.dataset.prefix || '') + target.toLocaleString() + (el.dataset.suffix || '');
        }
      });
      return;
    }

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const duration = 1400;
        const start = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * target);
          el.textContent = prefix + current.toLocaleString() + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    }, { threshold: 0.5 });

    counters.forEach(el => counterObserver.observe(el));
  }

  // Capture submit context immediately; this listener must exist before the
  // inline form handler starts the provisioning timer.
  initNewStoreContextCapture();

  // --- INIT ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initReveal();
      initBrowserParallax();
      initButtonPress();
      initCounters();
    });
  } else {
    initReveal();
    initBrowserParallax();
    initButtonPress();
    initCounters();
  }
})();
