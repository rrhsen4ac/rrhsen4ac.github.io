(() => {
  const { protocol, pathname, search, hash } = window.location;
  if (protocol !== 'http:' && protocol !== 'https:') return;

  const cleanRoutes = {
    '/': '/home',
    '/index': '/home',
    '/index.html': '/home',
    '/home.html': '/home',
    '/projects.html': '/projects',
    '/blog.html': '/blog',
    '/join.html': '/join',
    '/partners.html': '/partners',
  };

  const cleanPath = cleanRoutes[pathname];
  if (cleanPath && window.history && typeof window.history.replaceState === 'function') {
    window.history.replaceState(null, '', cleanPath + search + hash);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // Rewrite internal .html links to clean paths on deployed HTTP(S) hosts (e.g. GitHub Pages)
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
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('#')) return;
      const [filePart, hashPart] = href.split('#');
      if (Object.prototype.hasOwnProperty.call(linkMap, filePart)) {
        anchor.setAttribute('href', linkMap[filePart] + (hashPart ? '#' + hashPart : ''));
      }
    });
  };

  rewriteInternalLinks(document);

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
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  };

  const fallbackCopy = (text) => {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.setAttribute('readonly', '');
    tempInput.style.position = 'absolute';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    tempInput.remove();
  };

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email');
      const label = btn.querySelector('.copy-label');

      try {
        await navigator.clipboard.writeText(email);
      } catch {
        fallbackCopy(email);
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
  // 4. Filterable Capability Rows (projects.html) & FAQ Accordions
  // =========================================================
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
          row.classList.toggle('is-hidden', selected !== 'all' && track !== selected);
        });
      });
    });
  }

  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      if (item) {
        item.classList.toggle('is-open', !expanded);
      }
    });
  });

  // =========================================================
  // 5. Subtle Scroll Reveal
  // =========================================================
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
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
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  // =========================================================
  // 6. Blog feed renderer, category filter, and direct-link sharing
  // =========================================================
  const blogFeed = document.getElementById('blog-feed');

  if (blogFeed && Array.isArray(window.RRHS_POSTS)) {
    const posts = window.RRHS_POSTS;
    const countEl = document.getElementById('blog-count');
    const latestEl = document.getElementById('blog-latest');
    const blogFilterBtns = Array.from(
      document.querySelectorAll('[data-blog-filter], .filter-bar .filter-btn')
    );
    const initialHash = window.location.hash ? window.location.hash.slice(1) : '';

    if (countEl) countEl.textContent = String(posts.length);
    if (latestEl && posts.length > 0) latestEl.textContent = posts[0].date;

    function getButtonCategory(button) {
      const attr =
        button.getAttribute('data-blog-filter') ||
        button.getAttribute('data-filter') ||
        button.textContent.trim();
      return attr.toLowerCase() === 'all updates' ? 'all' : attr.trim();
    }

    function buildPostElement(post, index) {
      const article = document.createElement('article');
      article.className = 'blog-entry';
      article.id = post.id;

      const shouldExpand = initialHash ? post.id === initialHash : index === 0;
      if (shouldExpand) article.classList.add('is-expanded');
      if (initialHash && post.id === initialHash) article.classList.add('is-highlighted');

      const meta = document.createElement('div');
      meta.className = 'blog-meta';

      const dateEl = document.createElement('time');
      dateEl.className = 'blog-date';
      dateEl.textContent = post.date;

      const tagWrap = document.createElement('div');
      tagWrap.className = 'blog-tags';

      const postTags = Array.isArray(post.tags) && post.tags.length > 0
        ? post.tags
        : [post.category].filter(Boolean);

      postTags.forEach((tagName, tagIdx) => {
        const tagEl = document.createElement('span');
        tagEl.className = tagIdx === 0 ? 'tag tag-gold' : 'tag';
        tagEl.textContent = tagName;
        tagWrap.appendChild(tagEl);
      });

      meta.appendChild(dateEl);
      meta.appendChild(tagWrap);

      if (post.author) {
        const authorEl = document.createElement('span');
        authorEl.className = 'blog-author';
        authorEl.textContent = 'By ' + post.author;
        meta.appendChild(authorEl);
      }

      const bodyWrap = document.createElement('div');
      bodyWrap.className = 'blog-body';

      const titleEl = document.createElement('h2');
      titleEl.textContent = post.title;

      const summaryEl = document.createElement('p');
      summaryEl.className = 'blog-summary';
      summaryEl.textContent = post.summary;

      bodyWrap.appendChild(titleEl);
      bodyWrap.appendChild(summaryEl);

      const details = document.createElement('div');
      details.className = 'blog-details';

      if (Array.isArray(post.body)) {
        post.body.forEach((paragraph) => {
          const p = document.createElement('p');
          p.textContent = paragraph;
          details.appendChild(p);
        });
      }

      if (Array.isArray(post.highlights) && post.highlights.length > 0) {
        const ul = document.createElement('ul');
        ul.className = 'blog-highlights';
        post.highlights.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          ul.appendChild(li);
        });
        details.appendChild(ul);
      }

      if (post.image) {
        const figure = document.createElement('figure');
        figure.className = 'blog-media';
        const img = document.createElement('img');
        img.src = post.image;
        img.alt = post.imageAlt || post.title;
        img.loading = 'lazy';
        figure.appendChild(img);
        details.appendChild(figure);
      }

      if (Array.isArray(post.cta) && post.cta.length > 0) {
        const ctaWrap = document.createElement('div');
        ctaWrap.className = 'blog-cta';
        post.cta.forEach((item) => {
          const link = document.createElement('a');
          link.href = item.href;
          link.className = item.style === 'primary' ? 'btn btn-primary' : 'btn btn-secondary';
          link.textContent = item.label;
          if (item.href && item.href.indexOf('mailto:') !== 0 && item.href.indexOf('#') !== 0) {
            const isExternal = /^https?:/i.test(item.href);
            if (isExternal) {
              link.target = '_blank';
              link.rel = 'noopener noreferrer';
            }
          }
          ctaWrap.appendChild(link);
        });
        details.appendChild(ctaWrap);
      }

      bodyWrap.appendChild(details);

      const actions = document.createElement('div');
      actions.className = 'blog-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'blog-toggle';
      toggleBtn.setAttribute('aria-expanded', String(shouldExpand));
      toggleBtn.textContent = shouldExpand ? 'Collapse update' : 'Read full update';

      toggleBtn.addEventListener('click', () => {
        const expanded = article.classList.toggle('is-expanded');
        toggleBtn.setAttribute('aria-expanded', String(expanded));
        toggleBtn.textContent = expanded ? 'Collapse update' : 'Read full update';
      });

      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'blog-share';
      shareBtn.textContent = 'Copy link';

      shareBtn.addEventListener('click', () => {
        const url = window.location.origin + window.location.pathname + '#' + post.id;
        const notify = () => {
          if (typeof showToast === 'function') showToast('Update link copied');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(notify).catch(() => {
            if (typeof fallbackCopy === 'function') fallbackCopy(url);
            notify();
          });
        } else {
          if (typeof fallbackCopy === 'function') fallbackCopy(url);
          notify();
        }
      });

      actions.appendChild(toggleBtn);
      actions.appendChild(shareBtn);
      bodyWrap.appendChild(actions);

      article.appendChild(meta);
      article.appendChild(bodyWrap);
      return article;
    }

    function renderPosts(category) {
      blogFeed.innerHTML = '';
      const normalized = category.toLowerCase();
      const filtered = normalized === 'all'
        ? posts
        : posts.filter((post) => {
            const matchesCategory = (post.category || '').trim().toLowerCase() === normalized;
            const matchesTags = Array.isArray(post.tags) &&
              post.tags.some((t) => t.trim().toLowerCase() === normalized);
            return matchesCategory || matchesTags;
          });

      if (filtered.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'blog-empty';
        empty.textContent = 'There is nothing here yet.';
        blogFeed.appendChild(empty);
        return;
      }

      filtered.forEach((post, index) => {
        blogFeed.appendChild(buildPostElement(post, index));
      });

      rewriteInternalLinks(blogFeed);
    }

    blogFilterBtns.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = getButtonCategory(button);
        blogFilterBtns.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-pressed', String(active));
        });
        renderPosts(selected);
      });
    });

    renderPosts('all');

    if (initialHash) {
      const target = document.getElementById(initialHash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
});