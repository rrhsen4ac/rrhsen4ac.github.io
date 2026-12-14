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

  // ---------- Progress tracker (data in js/progress.js) ----------
  const stages = window.RRHS_STAGES || [];
  const partners = window.RRHS_PARTNERS || [];
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  const statusFor = (stage) => {
    if (stage >= stages.length) return { cls: 'status status-done', label: 'Delivered' };
    if (stage >= 4) return { cls: 'status status-active', label: 'Active' };
    return { cls: 'status status-talks', label: 'In talks' };
  };

  const stageBlock = (p) => {
    const wrap = el('div');
    const bar = el('div', 'stage-bar');
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', 'Stage ' + p.stage + ' of ' + stages.length + ': ' + stages[p.stage - 1]);
    stages.forEach((_, i) => {
      const seg = el('span');
      if (i + 1 < p.stage) seg.className = 'on';
      if (i + 1 === p.stage) seg.className = 'now';
      bar.appendChild(seg);
    });
    const name = el('div', 'stage-name', p.stage + '. ' + stages[p.stage - 1]);
    if (p.stageNote) {
      name.appendChild(document.createElement('br'));
      name.appendChild(el('small', null, p.stageNote));
    }
    wrap.append(bar, name);
    return wrap;
  };

  const tracker = document.getElementById('tracker-body');
  if (tracker) {
    tracker.innerHTML = '';
    partners.forEach((p) => {
      const tr = el('tr');

      const tdOrg = el('td');
      tdOrg.dataset.label = 'Nonprofit';
      const org = el('span', 'org-name');
      const a = el('a', null, p.name);
      a.href = p.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      org.appendChild(a);
      tdOrg.appendChild(org);
      const st = statusFor(p.stage);
      const meta = el('span', 'org-meta');
      meta.appendChild(el('span', st.cls, st.label));
      tdOrg.appendChild(meta);

      const tdProj = el('td');
      tdProj.dataset.label = 'Project';
      tdProj.append(el('span', 'project-title', p.project), el('span', 'project-note', p.projectNote));

      const tdStage = el('td', 'col-stage');
      tdStage.dataset.label = 'Stage';
      tdStage.appendChild(stageBlock(p));

      const tdNext = el('td', 'next', p.next);
      tdNext.dataset.label = 'Next step';

      tr.append(tdOrg, tdProj, tdStage, tdNext);
      tracker.appendChild(tr);
    });
  }

  const snapshot = document.getElementById('snapshot');
  if (snapshot) {
    snapshot.innerHTML = '';
    partners.forEach((p) => {
      const li = el('li');
      li.append(el('span', 'org-name', p.name), el('span', 'project', p.project), stageBlock(p));
      snapshot.appendChild(li);
    });
  }

  const stageKey = document.getElementById('stage-key');
  if (stageKey) {
    stages.forEach((s, i) => {
      const li = el('li');
      li.append(el('b', null, String(i + 1)), document.createTextNode(s));
      stageKey.appendChild(li);
    });
  }

  // Counts
  const outreach = window.RRHS_OUTREACH || {};
  const setText = (id, value) => {
    const node = document.getElementById(id);
    if (node && value != null) node.textContent = value;
  };
  setText('count-contacted', outreach.contacted);
  setText('count-interested', partners.length);
  setText('count-active', partners.filter((p) => p.stage >= 4 && p.stage < stages.length).length);
  setText('count-delivered', partners.filter((p) => p.stage >= stages.length).length);
  setText('progress-updated', outreach.updated);

  // Timeline
  const timeline = document.getElementById('timeline-list');
  if (timeline && Array.isArray(window.RRHS_TIMELINE)) {
    timeline.innerHTML = '';
    const labels = { done: ['status status-done', 'Done'], current: ['status status-talks', 'In progress'], planned: ['status status-planned', 'Planned'] };
    window.RRHS_TIMELINE.forEach((item) => {
      const li = el('li', item.status === 'done' ? '' : 'upcoming');
      li.appendChild(el('span', 'when', item.when));
      const h = el('h3', null, item.title);
      const lab = labels[item.status] || labels.planned;
      h.appendChild(el('span', lab[0], lab[1]));
      li.appendChild(h);
      if (item.text) li.appendChild(el('p', null, item.text));
      if (Array.isArray(item.list)) {
        const ul = el('ul', 'plain-list');
        item.list.forEach((t) => ul.appendChild(el('li', null, t)));
        li.appendChild(ul);
      }
      if (item.link) {
        const p = el('p');
        const a = el('a', null, item.link.label);
        a.href = item.link.href;
        p.appendChild(a);
        li.appendChild(p);
      }
      timeline.appendChild(li);
    });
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
          showToast('Update link copied');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(notify).catch(() => {
            fallbackCopy(url);
            notify();
          });
        } else {
          fallbackCopy(url);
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

  rewriteInternalLinks(document);
});
