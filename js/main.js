document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation drawer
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

  // Filterable capability rows on projects.html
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

  // FAQ accordions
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

  // Copy email with toast feedback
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

  document.querySelectorAll('[data-copy-email]').forEach((button) => {
    button.addEventListener('click', () => {
      const email = button.getAttribute('data-copy-email');
      const label = button.querySelector('.copy-label');
      const originalText = label ? label.textContent : '';

      const onCopied = () => {
        button.classList.add('is-copied');
        if (label) label.textContent = 'Copied to clipboard';
        showToast('Copied ' + email);
        setTimeout(() => {
          button.classList.remove('is-copied');
          if (label) label.textContent = originalText;
        }, 2400);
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

  // Scroll reveal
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
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }
  const blogFeed = document.getElementById('blog-feed');

  if (blogFeed && Array.isArray(window.RRHS_POSTS)) {
    const posts = window.RRHS_POSTS;
    const countEl = document.getElementById('blog-count');
    const latestEl = document.getElementById('blog-latest');
    const blogFilterBtns = document.querySelectorAll('[data-blog-filter]');
    const initialHash = window.location.hash ? window.location.hash.slice(1) : '';

    if (countEl) countEl.textContent = String(posts.length);
    if (latestEl && posts.length > 0) latestEl.textContent = posts[0].date;

    function buildPostElement(post, index) {
      const article = document.createElement('article');
      article.className = 'blog-entry';
      article.id = post.id;

      const shouldExpand = initialHash ? post.id === initialHash : index === 0;
      if (shouldExpand) article.classList.add('is-expanded');
      if (initialHash && post.id === initialHash) article.classList.add('is-highlighted');

      // Left metadata column
      const meta = document.createElement('div');
      meta.className = 'blog-meta';

      const dateEl = document.createElement('time');
      dateEl.className = 'blog-date';
      dateEl.textContent = post.date;

      const tagEl = document.createElement('span');
      tagEl.className = 'tag tag-gold';
      tagEl.textContent = post.category;

      meta.appendChild(dateEl);
      meta.appendChild(tagEl);

      if (post.author) {
        const authorEl = document.createElement('span');
        authorEl.className = 'blog-author';
        authorEl.textContent = 'By ' + post.author;
        meta.appendChild(authorEl);
      }

      // Right content column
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

      bodyWrap.appendChild(details);

      // Action row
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
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => showToast('Update link copied')).catch(() => {
            fallbackCopy(url);
            showToast('Update link copied');
          });
        } else {
          fallbackCopy(url);
          showToast('Update link copied');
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
      const filtered = category === 'all'
        ? posts
        : posts.filter((post) => post.category === category);

      if (filtered.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'blog-empty';
        empty.textContent = 'No updates in this category yet. Check back as our teams launch new work.';
        blogFeed.appendChild(empty);
        return;
      }

      filtered.forEach((post, index) => {
        blogFeed.appendChild(buildPostElement(post, index));
      });
    }

    blogFilterBtns.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.getAttribute('data-blog-filter');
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