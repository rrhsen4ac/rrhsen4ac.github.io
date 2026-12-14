/* RRHS En4AC — site scripts */

// Show clean URLs (/projects instead of /projects.html) on the live site
(() => {
  const { protocol, pathname, search, hash } = window.location;
  if (protocol !== 'http:' && protocol !== 'https:') return;
  const cleanRoutes = {
    '/index': '/',
    '/index.html': '/',
    '/home': '/',
    '/home.html': '/',
    '/projects.html': '/projects',
    '/blog.html': '/blog',
    '/join.html': '/join',
    '/partners.html': '/partners',
  };
  const cleanPath = cleanRoutes[pathname];
  if (cleanPath && window.history && window.history.replaceState) {
    window.history.replaceState(null, '', cleanPath + search + hash);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  const { protocol, hostname } = window.location;
  const shouldRewriteLinks =
    (protocol === 'http:' || protocol === 'https:') &&
    hostname !== 'localhost' &&
    hostname !== '127.0.0.1';

  const linkMap = {
    'index.html': '/',
    'projects.html': '/projects',
    'blog.html': '/blog',
    'join.html': '/join',
    'partners.html': '/partners',
  };

  const rewriteInternalLinks = (root = document) => {
    if (!shouldRewriteLinks || !root) return;
    root.querySelectorAll('a[href]').forEach((anchor) => {
      const href = anchor.getAttribute('href');
      if (!href || /^(https?:|mailto:|#)/.test(href)) return;
      const [filePart, hashPart] = href.split('#');
      if (Object.prototype.hasOwnProperty.call(linkMap, filePart)) {
        anchor.setAttribute('href', linkMap[filePart] + (hashPart ? '#' + hashPart : ''));
      }
    });
  };

  // ---------- Mobile menu ----------
  const toggleBtn = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('primary-nav');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.textContent = open ? 'Close' : 'Menu';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('is-open')) {
        navLinks.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.textContent = 'Menu';
        toggleBtn.focus();
      }
    });
  }

  // ---------- Toast + copy helpers ----------
  let toastEl = null;
  let toastTimer = null;
  const showToast = (message) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  };

  const fallbackCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    area.remove();
  };

  const copyText = (text, message) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => fallbackCopy(text)).finally(() => showToast(message));
    } else {
      fallbackCopy(text);
      showToast(message);
    }
  };

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const email = btn.getAttribute('data-copy-email');
      copyText(email, 'Copied ' + email);
    });
  });

  // ---------- Updates: open the post a link points to ----------
  const openFromHash = () => {
    if (!window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (target && target.classList.contains('blog-entry')) {
      const details = target.querySelector('details');
      if (details) details.open = true;
      target.classList.add('is-highlighted');
    }
  };
  openFromHash();
  window.addEventListener('hashchange', openFromHash);

  rewriteInternalLinks(document);
});
