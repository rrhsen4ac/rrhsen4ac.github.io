document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile navigation drawer
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('primary-nav');

  function closeNav() {
    if (!navToggle || !navLinks) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navLinks.classList.remove('is-open');
    document.body.classList.remove('nav-open');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeNav();
      } else {
        navToggle.setAttribute('aria-expanded', 'true');
        navLinks.classList.add('is-open');
        document.body.classList.add('nav-open');
      }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeNav();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720) {
        closeNav();
      }
    });
  }

  // 2. Project track filter tabs (projects.html)
  const filterButtons = document.querySelectorAll('[data-filter]');
  const trackRows = document.querySelectorAll('[data-track]');

  if (filterButtons.length > 0 && trackRows.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.getAttribute('data-filter');

        filterButtons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });

        trackRows.forEach((row) => {
          const track = row.getAttribute('data-track');
          const shouldShow = selected === 'all' || track === selected;
          row.classList.toggle('is-hidden', !shouldShow);
        });
      });
    });
  }

  // 3. FAQ accordions (join.html and partners.html)
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (item) {
        item.classList.toggle('is-open', !expanded);
      }
    });
  });

  // 4. Copy email with toast feedback
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  const copyButtons = document.querySelectorAll('[data-copy-email]');
  copyButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const email = button.getAttribute('data-copy-email');
      const label = button.querySelector('.copy-label');
      const originalText = label ? label.textContent : '';

      const onCopied = () => {
        button.classList.add('is-copied');
        if (label) label.textContent = 'Copied to clipboard';
        showToast('Copied ' + email + ' to clipboard');
        setTimeout(() => {
          button.classList.remove('is-copied');
          if (label) label.textContent = originalText;
        }, 2500);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(onCopied).catch(() => {
          fallbackCopy(email);
          onCopied();
        });
      } else {
        fallbackCopy(email);
        onCopied();
      }
    });
  });

  function fallbackCopy(text) {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
  }

  // 5. Subtle scroll reveal
  const revealItems = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }
});