document.addEventListener('DOMContentLoaded', () => {
  // =========================================================
  // 1. Cross-Platform Haptics Engine (Android + iOS Safari + Visual Press)
  // =========================================================
  let iosHapticLabel = null;

  const setupIosHapticBridge = () => {
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.id = 'en4ac-ios-haptic';
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    input.style.cssText =
      'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;';

    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText =
      'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;';

    document.body.append(input, label);
    iosHapticLabel = label;
  };

  setupIosHapticBridge();

  const triggerHaptic = (style = 'light') => {
    const patterns = {
      light: 10,
      medium: 18,
      success: [12, 35, 18],
    };

    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(patterns[style] || 10);
      return;
    }

    // Fallback for iOS 18+ Safari Taptic Engine
    if (iosHapticLabel) {
      iosHapticLabel.click();
    }
  };

  // Attach haptics + press-bounce to all interactive controls
  const interactiveSelector = 'a, button, .btn, .nav-toggle, [role="button"]';

  document.addEventListener('pointerdown', (e) => {
    if (!e.isTrusted) return;
    const target = e.target.closest(interactiveSelector);
    if (!target || target.id === 'en4ac-ios-haptic' || target === iosHapticLabel) return;

    target.classList.add('haptic-pressed');
    const clearPress = () => target.classList.remove('haptic-pressed');
    target.addEventListener('pointerup', clearPress, { once: true });
    target.addEventListener('pointercancel', clearPress, { once: true });
    target.addEventListener('pointerleave', clearPress, { once: true });
  });

  document.addEventListener('click', (e) => {
    if (!e.isTrusted) return;
    const target = e.target.closest(interactiveSelector);
    if (!target || target.id === 'en4ac-ios-haptic' || target === iosHapticLabel) return;

    // Menu toggle and copy buttons trigger custom patterns below
    if (target.matches('.nav-toggle') || target.hasAttribute('data-copy-email')) return;
    triggerHaptic('light');
  });

  // =========================================================
  // 2. Upgraded Mobile Navigation Drawer
  // =========================================================
  const toggleBtn = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('primary-nav');

  if (toggleBtn && navLinks) {
    // Upgrade toggle button markup to animated 3-bar hamburger -> X
    toggleBtn.innerHTML = `
      <span class="hamburger-lines" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </span>
    `;
    if (!toggleBtn.getAttribute('aria-label')) {
      toggleBtn.setAttribute('aria-label', 'Toggle navigation menu');
    }

    // Add a clean menu section header at the top of the mobile drawer
    if (!navLinks.querySelector('.mobile-menu-label')) {
      const labelEl = document.createElement(navLinks.tagName === 'UL' ? 'li' : 'div');
      labelEl.className = 'mobile-menu-label';
      labelEl.textContent = 'Navigation';
      labelEl.setAttribute('aria-hidden', 'true');
      navLinks.prepend(labelEl);
    }

    // Index links for staggered slide-in animations
    const links = Array.from(navLinks.querySelectorAll('a'));
    links.forEach((link, idx) => {
      link.style.setProperty('--item-index', idx);
    });

    // Create dimmed blurred backdrop right before the drawer
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    navLinks.parentElement.insertBefore(backdrop, navLinks);

    // Hide the mobile-only header label on desktop
    const syncLabelVisibility = () => {
      const labelEl = navLinks.querySelector('.mobile-menu-label');
      if (labelEl) {
        labelEl.style.display = window.innerWidth <= 860 ? 'block' : 'none';
      }
    };
    syncLabelVisibility();

    const setMenuOpen = (open, withHaptic = true) => {
      toggleBtn.setAttribute('aria-expanded', String(open));
      navLinks.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);

      if (withHaptic) {
        triggerHaptic('medium');
      }
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen, true);
    });

    // Close when tapping the blurred backdrop
    backdrop.addEventListener('click', () => setMenuOpen(false, true));

    // Close when tapping any navigation link
    links.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false, false));
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        setMenuOpen(false, false);
        toggleBtn.focus();
      }
    });

    // Reset drawer cleanly if rotated/resized to desktop width
    window.addEventListener('resize', () => {
      syncLabelVisibility();
      if (window.innerWidth > 860 && navLinks.classList.contains('is-open')) {
        setMenuOpen(false, false);
      }
    });
  }

  // =========================================================
  // 3. Copy Email Button + Toast Notification (with Success Haptic)
  // =========================================================
  const copyButtons = document.querySelectorAll('[data-copy-email]');
  const toast = document.getElementById('toast');
  let toastTimer;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  };

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      const label = btn.querySelector('.copy-label');

      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const tempInput = document.createElement('input');
        tempInput.value = email;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        tempInput.remove();
      }

      triggerHaptic('success');
      btn.classList.add('is-copied');
      if (label) label.textContent = 'Copied to Clipboard';
      showToast(`Copied ${email} to clipboard`);

      setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = `Copy ${email}`;
      }, 2400);
    });
  });

  // =========================================================
  // 4. Subtle Scroll Reveal
  // =========================================================
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
});