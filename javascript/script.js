(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ========================================================================
     1. CLIENT-SIDE SECURITY (ANTI-INSPECT & ANTI-COPY DETERRENT)
     ======================================================================== */
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  document.addEventListener('dragstart', (e) => {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'A')) {
      e.preventDefault();
    }
  });

  document.addEventListener('keydown', (e) => {
    const key = (e.key || '').toUpperCase();
    const ctrlOrCmd = e.ctrlKey || e.metaKey;

    if (
      key === 'F12' ||
      (ctrlOrCmd && e.shiftKey && ['I', 'J', 'C', 'K'].includes(key)) ||
      (ctrlOrCmd && ['U', 'S'].includes(key))
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  });

  /* ========================================================================
     2. NAVBAR, SIDEBAR & ACTIVE LINK HIGHLIGHT
     ======================================================================== */
  const nav = $('nav');
  const navLinks = $('.nav-links');
  const menuOpenBtn = $('.navbar .bx-menu');
  const menuCloseBtn = $('.nav-links .bx-x');
  const jsArrow = $('.bhindi');

  if (menuOpenBtn && navLinks) {
    menuOpenBtn.addEventListener('click', () => {
      navLinks.style.left = '0';
    });
  }

  if (menuCloseBtn && navLinks) {
    menuCloseBtn.addEventListener('click', () => {
      navLinks.style.left = '-100%';
    });
  }

  if (jsArrow && navLinks) {
    jsArrow.addEventListener('click', (e) => {
      e.preventDefault();
      navLinks.classList.toggle('show3');
    });
  }

  document.addEventListener('click', (e) => {
    if (
      navLinks &&
      navLinks.style.left === '0px' &&
      !navLinks.contains(e.target) &&
      menuOpenBtn &&
      !menuOpenBtn.contains(e.target)
    ) {
      navLinks.style.left = '-100%';
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks && navLinks.style.left === '0px') {
      navLinks.style.left = '-100%';
    }
  });

  // Glass navbar on scroll
  const updateNavScroll = () => {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateNavScroll();
  window.addEventListener('scroll', updateNavScroll, { passive: true });

  // Highlight active navigation link (including parent Calculations link for sub-converters)
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const converterPages = new Set([
    'area.html',
    'length.html',
    'volume.html',
    'temperature.html',
    'mass.html',
    'currency.html'
  ]);

  $$('nav .navbar .links a').forEach((link) => {
    const hrefFile = (link.getAttribute('href') || '').split('/').pop();
    const isDirectMatch = hrefFile && hrefFile === currentFile;
    const isParentCalculations =
      converterPages.has(currentFile) &&
      hrefFile === 'calculations.html' &&
      !link.closest('.sub-menu');

    if (isDirectMatch || isParentCalculations) {
      link.classList.add('active-link');
    }
  });

  /* ========================================================================
     3. PWA SERVICE WORKER & "GET APP" INSTALL HANDLER
     ======================================================================== */
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  let deferredInstallPrompt = null;
  const getAppBtn = $('#getAppBtn');

  // Hide button if already running inside installed standalone app
  if (
    getAppBtn &&
    (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true)
  ) {
    getAppBtn.style.display = 'none';
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (getAppBtn) getAppBtn.style.display = 'inline-flex';
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (getAppBtn) getAppBtn.style.display = 'none';
    showToast('Metric Conversion App installed!');
  });

  const openInstallGuideModal = () => {
    let modal = $('#mcInstallModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'mcInstallModal';
      modal.className = 'mc-modal-backdrop';
      modal.innerHTML = `
        <div class="mc-modal-card" role="dialog" aria-modal="true" aria-labelledby="mcModalTitle">
          <div class="mc-modal-top">
            <div class="mc-modal-app">
              <img src="./icon/icon-512.png" alt="Metric Conversion App Icon">
              <div>
                <h3 id="mcModalTitle">Install Metric App</h3>
                <span>Fast offline-ready unit converter</span>
              </div>
            </div>
            <button type="button" class="mc-modal-close" aria-label="Close">&times;</button>
          </div>
          <div class="mc-modal-steps">
            <div class="mc-modal-step"><strong>Android (Chrome):</strong> Tap the <b>⋮</b> menu at the top-right and select <b>Add to Home screen</b> or <b>Install app</b>.</div>
            <div class="mc-modal-step"><strong>iPhone / iPad (Safari):</strong> Tap the <b>Share</b> icon at the bottom and tap <b>Add to Home Screen</b>.</div>
            <div class="mc-modal-step"><strong>PC (Chrome / Edge):</strong> Click the <b>Install icon</b> in the right side of the browser address bar.</div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.mc-modal-close')) {
          modal.classList.remove('is-open');
        }
      });
    }
    requestAnimationFrame(() => modal.classList.add('is-open'));
  };

  if (getAppBtn) {
    getAppBtn.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        const { outcome } = await deferredInstallPrompt.userChoice;
        if (outcome === 'accepted') {
          deferredInstallPrompt = null;
        }
      } else {
        openInstallGuideModal();
      }
    });
  }

  /* ========================================================================
     4. LUCIDE ICONS, 60FPS AOS ANIMATIONS & CURSOR SPOTLIGHT
     ======================================================================== */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  if (window.AOS) {
    AOS.init({
      duration: 750,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      disable: () => reduceMotion
    });
    document.addEventListener('aos:in', (e) => {
      const node = e.detail;
      if (node && node.classList) {
        setTimeout(() => node.classList.add('aos-settled'), 1500);
      }
    });
    window.addEventListener('load', () => AOS.refresh());
  } else {
    $$('[data-aos]').forEach((el) => el.removeAttribute('data-aos'));
  }

  const spotlightSel = '.fx-spotlight, .hdg1, .hdg2 .a, .card, .card1, .card2, .card11, .team-card';
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest ? e.target.closest(spotlightSel) : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });

  /* ========================================================================
     5. TOAST FEEDBACK & NEWSLETTER SUBMIT HANDLER
     ======================================================================== */
  function showToast(message) {
    let toast = $('#mcToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'mcToast';
      toast.className = 'mc-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  $$('.inputbox69').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.value.trim()) {
        showToast('Thanks for subscribing to Metric Conversion!');
        input.value = '';
      }
    });
  });
})();