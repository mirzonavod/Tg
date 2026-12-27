(function (global) {
  'use strict';

  const App = (global.GrammarApp = global.GrammarApp || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TAB_ORDER = ['home', 'quiz', 'writing', 'speaking'];

  const ICON_PATHS = {
    search: [
      { tag: 'circle', cx: '11', cy: '11', r: '7' },
      { tag: 'path', d: 'M20 20l-3.5-3.5' }
    ],
    close: [
      { tag: 'path', d: 'M18 6L6 18' },
      { tag: 'path', d: 'M6 6l12 12' }
    ],
    chevronRight: [{ tag: 'path', d: 'M9 6l6 6-6 6' }],
    back: [{ tag: 'path', d: 'M15 18l-6-6 6-6' }],
    check: [{ tag: 'path', d: 'M20 6L9 17l-5-5' }],
    cross: [
      { tag: 'path', d: 'M18 6L6 18' },
      { tag: 'path', d: 'M6 6l12 12' }
    ],
    bookmark: [{ tag: 'path', d: 'M6 4h12v17l-6-4-6 4V4z' }],
    bookmarkFilled: [{ tag: 'path', d: 'M6 4h12v17l-6-4-6 4V4z', fill: 'currentColor' }],
    book: [
      { tag: 'path', d: 'M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 004 22V5.5z' },
      { tag: 'path', d: 'M4 19.5A2.5 2.5 0 016.5 17H20' }
    ],
    layers: [
      { tag: 'path', d: 'M12 3l9 4.5-9 4.5-9-4.5L12 3z' },
      { tag: 'path', d: 'M3 12l9 4.5 9-4.5' },
      { tag: 'path', d: 'M3 16.5l9 4.5 9-4.5' }
    ],
    compass: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M15.5 8.5l-2 5-5 2 2-5 5-2z' }
    ],
    spark: [
      { tag: 'path', d: 'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z' }
    ],
    edit: [
      { tag: 'path', d: 'M12 20h9' },
      { tag: 'path', d: 'M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4L16.5 3.5z' }
    ],
    quiz: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M9.5 9a2.5 2.5 0 015 .8c0 1.7-2.5 2.2-2.5 3.7' },
      { tag: 'circle', cx: '12', cy: '17', r: '0.6', fill: 'currentColor' }
    ],
    alert: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'path', d: 'M12 8v5' },
      { tag: 'circle', cx: '12', cy: '16.5', r: '0.6', fill: 'currentColor' }
    ],
    refresh: [
      { tag: 'path', d: 'M21 12a9 9 0 10-2.6 6.4' },
      { tag: 'path', d: 'M21 4v5h-5' }
    ],
    flame: [
      { tag: 'path', d: 'M12 3s5 4 5 9a5 5 0 01-10 0c0-2.2 1.2-4.3 2.5-5.7.2 1.6 1 2.7 2 3.2.2-2.2.5-4.3.5-6.5z' }
    ],
    target: [
      { tag: 'circle', cx: '12', cy: '12', r: '9' },
      { tag: 'circle', cx: '12', cy: '12', r: '5' },
      { tag: 'circle', cx: '12', cy: '12', r: '1.5', fill: 'currentColor' }
    ],
    sun: [
      { tag: 'circle', cx: '12', cy: '12', r: '4.5' },
      { tag: 'path', d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' }
    ],
    moon: [
      { tag: 'path', d: 'M20 14.5A8.5 8.5 0 019.5 4a7 7 0 1010.5 10.5z' }
    ],
    copy: [
      { tag: 'rect', x: '9', y: '9', width: '11', height: '11', rx: '2' },
      { tag: 'path', d: 'M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1' }
    ],
    trash: [
      { tag: 'path', d: 'M4 7h16' },
      { tag: 'path', d: 'M9 7V4h6v3' },
      { tag: 'path', d: 'M7 7l1 13h8l1-13' }
    ],
    history: [
      { tag: 'path', d: 'M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.7L3 8' },
      { tag: 'path', d: 'M3 3v5h5' },
      { tag: 'path', d: 'M12 7v5l3 2' }
    ],
    mic: [
      { tag: 'rect', x: '9', y: '3', width: '6', height: '11', rx: '3' },
      { tag: 'path', d: 'M5 10v1a7 7 0 0014 0v-1' },
      { tag: 'path', d: 'M12 18v3' },
      { tag: 'path', d: 'M8.5 21h7' }
    ],
    stop: [
      { tag: 'rect', x: '6', y: '6', width: '12', height: '12', rx: '2', fill: 'currentColor' }
    ],
    play: [
      { tag: 'polygon', points: '7,5 19,12 7,19', fill: 'currentColor' }
    ],
    pause: [
      { tag: 'rect', x: '6', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor' },
      { tag: 'rect', x: '14', y: '5', width: '4', height: '14', rx: '1', fill: 'currentColor' }
    ],
    download: [
      { tag: 'path', d: 'M12 3v12' },
      { tag: 'path', d: 'M7 10l5 5 5-5' },
      { tag: 'path', d: 'M4 19h16' }
    ],
    upload: [
      { tag: 'path', d: 'M12 15V3' },
      { tag: 'path', d: 'M7 8l5-5 5 5' },
      { tag: 'path', d: 'M4 19h16' }
    ],
    share: [
      { tag: 'circle', cx: '18', cy: '5', r: '3' },
      { tag: 'circle', cx: '6', cy: '12', r: '3' },
      { tag: 'circle', cx: '18', cy: '19', r: '3' },
      { tag: 'path', d: 'M8.6 13.5l6.8 4' },
      { tag: 'path', d: 'M15.4 6.5l-6.8 4' }
    ],
    geoCross: [
      { tag: 'path', d: 'M6 3h4l2 5 2-5h4l-3.5 9L18 21h-4l-2-5-2 5H6l3.5-9L6 3z' }
    ]
  };

  function icon(name, size) {
    const px = size || 20;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(px));
    svg.setAttribute('height', String(px));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const shapes = ICON_PATHS[name] || ICON_PATHS.book;
    shapes.forEach(function (spec) {
      const node = document.createElementNS(SVG_NS, spec.tag);
      Object.keys(spec).forEach(function (attr) {
        if (attr !== 'tag') {
          node.setAttribute(attr, spec[attr]);
        }
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  // Geometric SVG ring dial (inspired by Reference 3)
  function buildRingDial(percent, label, opts) {
    const options = opts || {};
    const clamped = Math.max(0, Math.min(100, Math.round(percent || 0)));
    const wrap = el('div', 'ring-dial' + (options.large ? ' is-lg' : ''));
    const r = 40;
    const circumference = 2 * Math.PI * r;
    const targetOffset = circumference - (clamped / 100) * circumference;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');

    // Outer subtle tick ring
    const ticks = document.createElementNS(SVG_NS, 'circle');
    ticks.setAttribute('cx', '50');
    ticks.setAttribute('cy', '50');
    ticks.setAttribute('r', '47');
    ticks.setAttribute('fill', 'none');
    ticks.setAttribute('stroke', 'currentColor');
    ticks.setAttribute('stroke-opacity', '0.16');
    ticks.setAttribute('stroke-width', '1.5');
    ticks.setAttribute('stroke-dasharray', '1.5 6');
    svg.appendChild(ticks);

    // Track circle
    const track = document.createElementNS(SVG_NS, 'circle');
    track.setAttribute('class', 'ring-track');
    track.setAttribute('cx', '50');
    track.setAttribute('cy', '50');
    track.setAttribute('r', String(r));
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke-width', '7');
    svg.appendChild(track);

    // Progress arc
    const prog = document.createElementNS(SVG_NS, 'circle');
    prog.setAttribute('class', 'ring-progress' + (options.isSuccess ? ' is-success' : ''));
    prog.setAttribute('cx', '50');
    prog.setAttribute('cy', '50');
    prog.setAttribute('r', String(r));
    prog.setAttribute('fill', 'none');
    prog.setAttribute('stroke-width', '7');
    prog.setAttribute('stroke-linecap', 'round');
    prog.setAttribute('stroke-dasharray', String(circumference));
    prog.setAttribute('stroke-dashoffset', String(circumference));
    prog.setAttribute('transform', 'rotate(-90 50 50)');
    svg.appendChild(prog);

    wrap.appendChild(svg);

    const center = el('div', 'ring-center');
    center.appendChild(el('span', 'ring-value', options.centerText || (clamped + '%')));
    if (label) {
      center.appendChild(el('span', 'ring-label', label));
    }
    wrap.appendChild(center);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        prog.setAttribute('stroke-dashoffset', String(targetOffset));
      });
    });

    return wrap;
  }

  function buildProgressBar(percent, isSuccess) {
    const clamped = Math.max(0, Math.min(100, percent || 0));
    const track = el('div', 'progress-track');
    const fill = el('div', 'progress-fill' + (isSuccess ? ' is-success' : ''));
    track.appendChild(fill);
    requestAnimationFrame(function () {
      fill.style.transform = 'scaleX(' + (clamped / 100).toFixed(3) + ')';
    });
    return track;
  }

  function buildSkeletonCards(count) {
    const stack = el('div', 'skeleton-stack');
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-label', 'Yuklanmoqda');
    for (let i = 0; i < (count || 2); i += 1) {
      const card = el('div', 'skeleton-card');
      card.appendChild(el('div', 'skeleton-line w-40'));
      card.appendChild(el('div', 'skeleton-line w-90'));
      card.appendChild(el('div', 'skeleton-bar'));
      stack.appendChild(card);
    }
    return stack;
  }

  function buildStateCard(opts) {
    const card = el('div', 'state-card' + (opts.isError ? ' is-error' : ''));
    const iconBox = el('div', 'state-icon');
    iconBox.appendChild(icon(opts.icon || (opts.isError ? 'alert' : 'book'), 22));
    card.appendChild(iconBox);
    card.appendChild(el('p', 'state-title', opts.title || ''));
    if (opts.desc) {
      card.appendChild(el('p', 'state-desc', opts.desc));
    }
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const btn = el('button', 'btn-secondary btn-inline', opts.actionLabel);
      btn.type = 'button';
      btn.addEventListener('click', opts.onAction);
      card.appendChild(btn);
    }
    return card;
  }

  function tagStagger(node, index) {
    node.classList.add('stagger-item');
    node.style.setProperty('--stagger', String(Math.min(index, 6)));
    return node;
  }

  const dom = {};
  const stack = [];
  let ctaHandler = null;
  let bannerTimer = null;
  let activeCleanup = null;

  function runCleanup() {
    if (typeof activeCleanup === 'function') {
      const fn = activeCleanup;
      activeCleanup = null;
      try {
        fn();
      } catch (e) {
        // Never block navigation on cleanup failure
      }
    }
  }

  function showBanner(message, type) {
    if (!dom.banner) return;
    clear(dom.banner);
    dom.banner.className = 'status-banner is-' + (type || 'info');
    dom.banner.appendChild(icon(type === 'error' ? 'alert' : 'check', 18));
    dom.banner.appendChild(el('span', 'status-banner-text', message));

    const closeBtn = el('button', 'status-banner-close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Xabarni yopish');
    closeBtn.appendChild(icon('close', 16));
    closeBtn.addEventListener('click', hideBanner);
    dom.banner.appendChild(closeBtn);

    if (bannerTimer) clearTimeout(bannerTimer);
    if (type !== 'error') {
      bannerTimer = setTimeout(hideBanner, 3200);
    }
  }

  function hideBanner() {
    if (!dom.banner) return;
    dom.banner.className = 'status-banner hidden';
    clear(dom.banner);
  }

  function setHeader(opts) {
    if (opts.eyebrow) {
      dom.eyebrow.textContent = opts.eyebrow;
      dom.eyebrow.classList.remove('hidden');
    } else {
      dom.eyebrow.textContent = '';
      dom.eyebrow.classList.add('hidden');
    }
    dom.title.textContent = opts.title || App.data.TEXTS.appTitle;

    clear(dom.actions);
    if (Array.isArray(opts.actions)) {
      opts.actions.forEach(function (actNode) {
        dom.actions.appendChild(actNode);
      });
    }
  }

  function setPrimaryCta(opts) {
    if (!opts || !opts.visible) {
      dom.bottomBar.classList.add('hidden');
      ctaHandler = null;
      return;
    }
    dom.bottomBar.classList.remove('hidden');
    dom.bottomBar.classList.toggle('is-solo', dom.tabBar.classList.contains('hidden'));
    clear(dom.primaryCta);
    if (opts.icon) {
      dom.primaryCta.appendChild(icon(opts.icon, 19));
    }
    dom.primaryCta.appendChild(el('span', '', opts.label || 'Davom etish'));
    dom.primaryCta.disabled = Boolean(opts.disabled);
    ctaHandler = typeof opts.onClick === 'function' ? opts.onClick : null;
  }

  function syncTabBar(screenName) {
    const tabIndex = TAB_ORDER.indexOf(screenName);
    const showTabs = tabIndex !== -1 && stack.length === 1;
    dom.tabBar.classList.toggle('hidden', !showTabs);
    dom.bottomBar.classList.toggle('is-solo', !showTabs);

    if (showTabs && dom.tabIndicator) {
      dom.tabIndicator.style.setProperty('--active-tab', String(tabIndex));
      dom.tabButtons.forEach(function (btn) {
        const isActive = btn.getAttribute('data-tab') === screenName;
        btn.classList.toggle('is-active', isActive);
        if (isActive) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }
  }

  function syncBackButtons() {
    const modalOpen = Boolean(App.backup && typeof App.backup.isOpen === 'function' && App.backup.isOpen());
    const canGoBack = stack.length > 1 || modalOpen;
    const usingNative = App.telegram.setBackButton(canGoBack, goBack);
    if (stack.length > 1 && !usingNative && !modalOpen) {
      dom.headerBack.classList.remove('hidden');
    } else {
      dom.headerBack.classList.add('hidden');
    }
  }

  function renderCurrent(animate) {
    const entry = stack[stack.length - 1];
    if (!entry) return;
    const renderer = App.screens && App.screens[entry.name];
    if (typeof renderer !== 'function') {
      clear(dom.container);
      dom.container.appendChild(
        buildStateCard({
          isError: true,
          icon: 'alert',
          title: 'Ekran yuklanmadi',
          desc: 'Dastur qismi topilmadi. Asosiy sahifaga qayting.',
          actionLabel: 'Asosiy sahifa',
          onAction: function () {
            switchTab('home');
          }
        })
      );
      return;
    }

    syncBackButtons();
    syncTabBar(entry.name);

    const ctxObj = {
      params: entry.params || {},
      state: entry.state,
      setState: function (nextState) {
        entry.state = nextState;
        ctxObj.state = nextState;
      },
      onCleanup: function (fn) {
        activeCleanup = typeof fn === 'function' ? fn : null;
      },
      navigate: navigate,
      switchTab: switchTab,
      goBack: goBack,
      rerender: function () {
        renderCurrent(false);
      }
    };

    if (animate) {
      dom.container.classList.remove('screen-enter');
      void dom.container.offsetWidth;
      dom.container.classList.add('screen-enter');
    }

    renderer(dom.container, ctxObj);
    if (animate && global.scrollTo) {
      global.scrollTo(0, 0);
    }
  }

  function switchTab(tabName, params) {
    hideBanner();
    if (App.backup && App.backup.isOpen()) {
      App.backup.close();
    }
    runCleanup();
    App.telegram.hapticSelect();
    stack.length = 0;
    stack.push({
      name: tabName,
      params: params || {},
      state: null
    });
    renderCurrent(true);
  }

  function navigate(name, params, opts) {
    hideBanner();
    runCleanup();
    const entry = {
      name: name,
      params: params || {},
      state: null
    };
    if (opts && opts.replace && stack.length > 0) {
      stack[stack.length - 1] = entry;
    } else {
      stack.push(entry);
    }
    renderCurrent(true);
  }

  function goBack() {
    if (App.backup && typeof App.backup.isOpen === 'function' && App.backup.isOpen()) {
      App.telegram.hapticSelect();
      App.backup.close();
      return;
    }
    hideBanner();
    if (stack.length > 1) {
      runCleanup();
      App.telegram.hapticSelect();
      stack.pop();
      renderCurrent(true);
    }
  }

  App.ui = {
    icon: icon,
    el: el,
    clear: clear,
    buildRingDial: buildRingDial,
    buildProgressBar: buildProgressBar,
    buildSkeletonCards: buildSkeletonCards,
    buildStateCard: buildStateCard,
    tagStagger: tagStagger,
    setHeader: setHeader,
    setPrimaryCta: setPrimaryCta,
    syncBackButtons: syncBackButtons,
    showBanner: showBanner,
    hideBanner: hideBanner
  };

  async function bootstrap() {
    dom.headerBack = document.getElementById('header-back-btn');
    dom.eyebrow = document.getElementById('topbar-eyebrow');
    dom.title = document.getElementById('topbar-title');
    dom.actions = document.getElementById('topbar-actions');
    dom.banner = document.getElementById('status-banner');
    dom.container = document.getElementById('screen-container');
    dom.bottomBar = document.getElementById('bottom-bar');
    dom.primaryCta = document.getElementById('primary-cta');
    dom.tabBar = document.getElementById('tab-bar');
    dom.tabIndicator = document.getElementById('tab-indicator');
    dom.tabButtons = Array.prototype.slice.call(dom.tabBar.querySelectorAll('.tab-btn'));

    dom.headerBack.addEventListener('click', goBack);
    dom.primaryCta.addEventListener('click', function () {
      if (typeof ctaHandler === 'function') {
        ctaHandler();
      }
    });

    dom.tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.getAttribute('data-tab');
        if (!target) return;
        const current = stack[stack.length - 1];
        if (current && current.name === target && stack.length === 1) return;
        switchTab(target);
      });
    });

    global.addEventListener('pagehide', runCleanup);

    App.telegram.init();

    const initRes = await App.store.init();
    if (!initRes.ok && initRes.error) {
      showBanner(initRes.error, 'error');
    }

    navigate('home', {}, { replace: true });
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
