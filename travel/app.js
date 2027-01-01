(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var STORAGE_CHECKLIST = 'travel-checklist-v1';
  var STORAGE_FAVORITES = 'travel-favorites-v2';
  var STORAGE_NOTES = 'travel-notes-v2';

  var MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MAX_COMPARE = 3;
  var FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  var CURRENCY_LABELS = {
    ur: 'UR',
    c1: 'C1',
    mr: 'MR',
    aeroplan: 'Aeroplan'
  };

  var VERDICT_BADGE_CLASS = {
    'points-win': 'badge-points',
    'business-steal': 'badge-biz',
    'aeroplan-15': 'badge-aeroplan',
    'cash-flip': 'badge-cash'
  };

  var STOPOVER_BADGE_CLASS = {
    'free-cash': 'badge-points',
    'award': 'badge-biz',
    'hotel-perk': 'badge-cash'
  };

  var TOOL_TIER_META = [
    { key: 'paid-sniper', label: 'Primary Live Award Engine' },
    { key: 'no-login', label: 'Zero-Login Fast Scanners' },
    { key: 'free-login', label: 'Free Account Power Tools' }
  ];

  var HASH_TO_DRAWER = {
    '#tools': 'drawer-intel',
    '#drawer-intel': 'drawer-intel',
    '#evaluator': 'drawer-evaluator',
    '#drawer-evaluator': 'drawer-evaluator',
    '#calendar': 'drawer-calendar',
    '#drawer-calendar': 'drawer-calendar',
    '#stopovers': 'drawer-stopovers',
    '#drawer-stopovers': 'drawer-stopovers',
    '#checklist': 'drawer-checklist',
    '#drawer-checklist': 'drawer-checklist'
  };

  const VISUAL_PLANNER_URLS = {
    japan: 'japan.html',
    hawaii: 'hawaii.html',
    'south-korea': 'korea.html',
    alaska: 'alaska.html',
    netherlands: 'europe.html',
    france: 'europe.html'
  };

  var state = {
    data: null,
    destMap: Object.create(null),
    viewMode: 'top4',
    filters: {
      search: '',
      strategy: 'all',
      region: 'all',
      month: 'all',
      cabin: 'economy',
      sort: 'rank'
    },
    evaluator: {
      cash: 7400,
      points: 240000,
      taxes: 260,
      bonus: 0,
      activePreset: null
    },
    stopoverType: 'all',
    heatmapSelection: { destId: null, month: null },
    favorites: Object.create(null),
    compareIds: [],
    checklistDone: Object.create(null),
    checklistClearArmed: false,
    checklistClearTimer: null,
    notesText: '',
    activeIntelTab: 'truth',
    openDetailId: null,
    lastModalTrigger: null
  };

  /* ── Utilities ───────────────────────────────────────────── */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function fmtPtsShort(n) {
    var val = Math.round(Number(n) || 0);
    if (val >= 1000) {
      var k = val / 1000;
      return (Number.isInteger(k) ? k : Number(k.toFixed(1))) + 'k';
    }
    return String(val);
  }

  function fmtUsd(n) {
    return '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  }

  function fmtFx(pct) {
    var num = Number(pct) || 0;
    if (num > 0) return '+' + num.toFixed(1) + '%';
    if (num < 0) return '\u2212' + Math.abs(num).toFixed(1) + '%';
    return '0.0%';
  }

  function safeStorageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  }

  function monthStatusClass(status, prefix) {
    if (status === 'peak-value') return prefix + '-peak';
    if (status === 'good') return prefix + '-good';
    if (status === 'caution') return prefix + '-caution';
    return prefix + '-avoid';
  }

  function monthStatusLabel(status) {
    if (status === 'peak-value') return 'Peak Value';
    if (status === 'good') return 'Good';
    if (status === 'caution') return 'Caution';
    return 'Avoid';
  }

  function monthStatusShort(status) {
    if (status === 'peak-value') return 'Peak';
    if (status === 'good') return 'Good';
    if (status === 'caution') return 'Warn';
    return 'Skip';
  }

  function cabinBadgeClass(cabin) {
    var c = String(cabin || '').toLowerCase();
    if (c.indexOf('business') !== -1) return 'badge-biz';
    if (c.indexOf('split') !== -1) return 'badge-cash';
    return 'badge-points';
  }

  function bindImageFallback(root) {
    if (!root) return;
    var imgs = root.querySelectorAll('img[data-fallback]');
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        function markLoaded() {
          img.classList.remove('is-loading');
          img.classList.add('is-loaded');
        }
        if (img.complete && img.naturalWidth > 0) {
          markLoaded();
        } else {
          img.addEventListener('load', markLoaded, { once: true });
        }
        img.addEventListener('error', function () {
          if (img.dataset.fallbackUsed === '1') {
            markLoaded();
            return;
          }
          img.dataset.fallbackUsed = '1';
          var fb = img.getAttribute('data-fallback');
          if (fb && img.src !== fb) {
            img.src = fb;
          } else {
            markLoaded();
          }
        });
      })(imgs[i]);
    }
  }

  function copyTextToClipboard(text, btnEl, defaultLabel) {
    function flash(msg) {
      if (!btnEl) return;
      btnEl.textContent = msg;
      window.setTimeout(function () {
        btnEl.textContent = defaultLabel;
      }, 1800);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(function () {
        flash('Link Copied!');
      }).catch(function () {
        flash('Copy Failed');
      });
    } else {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        flash('Link Copied!');
      } catch (e) {
        flash('Copy Failed');
      }
    }
  }

  function openToolkitDrawer(drawerId, shouldScroll) {
    var drawer = document.getElementById(drawerId);
    if (!drawer) return;
    drawer.open = true;
    if (shouldScroll) {
      drawer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function openDrawerForHash(hash, shouldScroll) {
    if (!hash) return;
    var drawerId = HASH_TO_DRAWER[hash];
    if (drawerId) {
      openToolkitDrawer(drawerId, shouldScroll);
    }
  }

  function getScopeDestinations() {
    var all = (state.data && state.data.destinations) || [];
    if (state.viewMode === 'top4') {
      return all.filter(function (d) { return Boolean(d.isPriority); });
    }
    return all;
  }

  function getScopePlays() {
    var all = (state.data && state.data.topPlays) || [];
    if (state.viewMode === 'top4') {
      return all.filter(function (p) { return Boolean(p.isPriority); });
    }
    return all;
  }

  function syncViewChrome() {
    var isTop4 = state.viewMode === 'top4';
    var allDests = (state.data && state.data.destinations) || [];
    var scopeDests = getScopeDestinations();
    var allPlays = (state.data && state.data.topPlays) || [];

    var tabTop4 = document.getElementById('view-tab-top4');
    var tabAll = document.getElementById('view-tab-all');
    if (tabTop4) {
      tabTop4.classList.toggle('is-active', isTop4);
      tabTop4.setAttribute('aria-selected', String(isTop4));
    }
    if (tabAll) {
      tabAll.classList.toggle('is-active', !isTop4);
      tabAll.setAttribute('aria-selected', String(!isTop4));
    }

    var elCount = document.getElementById('hero-stat-count');
    var elCountLabel = document.getElementById('hero-stat-label');
    if (elCount) elCount.textContent = String(scopeDests.length);
    if (elCountLabel) elCountLabel.textContent = isTop4 ? 'Top 4 Finalists' : ('All ' + allDests.length + ' Finalists');

    var elSpotTitle = document.getElementById('spotlight-title');
    if (elSpotTitle) {
      elSpotTitle.textContent = isTop4
        ? 'Top 4 Priority Plays'
        : (allPlays.length + ' Highest-Value 2027 Plays');
    }

    var elKicker = document.getElementById('explorer-kicker');
    var elExpTitle = document.getElementById('explorer-title');
    var elAllBtn = document.getElementById('strategy-all-btn');
    var elPriorityBtn = document.getElementById('strategy-priority-btn');
    var elExpandBanner = document.getElementById('expand-banner');
    var elCalCount = document.getElementById('badge-calendar-count');

    if (elKicker) {
      elKicker.textContent = isTop4
        ? 'Top 4 Priority Finalists'
        : (allDests.length + ' Finalist Destinations');
    }
    if (elExpTitle) {
      elExpTitle.textContent = isTop4 ? 'Top 4 Destinations' : 'All Destinations';
    }
    if (elAllBtn) {
      elAllBtn.textContent = 'All ' + scopeDests.length;
    }
    if (elPriorityBtn) {
      elPriorityBtn.hidden = isTop4;
    }
    if (elExpandBanner) {
      elExpandBanner.hidden = !isTop4;
    }
    if (elCalCount) {
      elCalCount.textContent = scopeDests.length + ' \u00d7 8 Matrix';
    }
  }

  function setViewMode(mode) {
    var nextMode = mode === 'expanded' ? 'expanded' : 'top4';
    if (nextMode === state.viewMode) return;
    state.viewMode = nextMode;

    if (nextMode === 'top4' && state.filters.strategy === 'priority') {
      state.filters.strategy = 'all';
      syncPillGroup('#strategy-pills', 'data-strategy', 'all');
    }

    populateRegions();
    syncViewChrome();
    syncUrlState();
    renderSpotlight();
    renderExplorer();
    renderHeatmap();
  }

  function initViewSwitcher() {
    var tabList = document.querySelector('.view-tabs');
    if (tabList) {
      tabList.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-view-mode]');
        if (!btn) return;
        setViewMode(btn.getAttribute('data-view-mode'));
      });
      tabList.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        var tabs = tabList.querySelectorAll('[data-view-mode]');
        if (tabs.length < 2) return;
        e.preventDefault();
        var nextMode = state.viewMode === 'top4' ? 'expanded' : 'top4';
        setViewMode(nextMode);
        var targetBtn = tabList.querySelector('[data-view-mode="' + nextMode + '"]');
        if (targetBtn) targetBtn.focus();
      });
    }

    var expandBtn = document.getElementById('expand-to-all-btn');
    if (expandBtn) {
      expandBtn.addEventListener('click', function () {
        setViewMode('expanded');
      });
    }
  }

  /* ── URL State Sync ──────────────────────────────────────── */

  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      var params = new URLSearchParams();
      var f = state.filters;
      if (state.viewMode === 'expanded') params.set('view', 'expanded');
      if (f.cabin && f.cabin !== 'economy') params.set('cabin', f.cabin);
      if (f.strategy && f.strategy !== 'all') params.set('strategy', f.strategy);
      if (f.region && f.region !== 'all') params.set('region', f.region);
      if (f.month && f.month !== 'all') params.set('month', f.month);
      if (f.sort && f.sort !== 'rank') params.set('sort', f.sort);
      if (f.search && f.search.trim()) params.set('q', f.search.trim());
      if (state.openDetailId) params.set('dest', state.openDetailId);

      var qs = params.toString();
      var nextUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
      window.history.replaceState(null, '', nextUrl);
    } catch (e) {}
  }

  function hydrateStateFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var view = params.get('view');
      state.viewMode = view === 'expanded' ? 'expanded' : 'top4';
      populateRegions();

      var cabin = params.get('cabin');
      if (cabin === 'economy' || cabin === 'business') {
        state.filters.cabin = cabin;
        syncPillGroup('.cabin-switch', 'data-cabin', cabin);
      }

      var strategy = params.get('strategy');
      var validStrategies = ['all', 'priority', 'live-dates', 'points-win', 'business-steal', 'aeroplan-15', 'cash-flip', 'favorites'];
      if (strategy && validStrategies.indexOf(strategy) !== -1) {
        if (state.viewMode === 'top4' && strategy === 'priority') {
          state.filters.strategy = 'all';
        } else {
          state.filters.strategy = strategy;
        }
        syncPillGroup('#strategy-pills', 'data-strategy', state.filters.strategy);
      }

      var region = params.get('region');
      var regionSelect = document.getElementById('region-select');
      if (region && regionSelect) {
        for (var i = 0; i < regionSelect.options.length; i++) {
          if (regionSelect.options[i].value === region) {
            state.filters.region = region;
            regionSelect.value = region;
            break;
          }
        }
      }

      var month = params.get('month');
      if (month && (month === 'all' || MONTHS.indexOf(month) !== -1)) {
        state.filters.month = month;
        syncPillGroup('#month-pills', 'data-month', month);
      }

      var sort = params.get('sort');
      var validSorts = ['rank', 'cpp', 'points', 'cash', 'fx'];
      var sortSelect = document.getElementById('sort-select');
      if (sort && validSorts.indexOf(sort) !== -1) {
        state.filters.sort = sort;
        if (sortSelect) sortSelect.value = sort;
      }

      var q = params.get('q');
      if (q) {
        state.filters.search = q;
        var searchInput = document.getElementById('search-input');
        var searchClear = document.getElementById('search-clear');
        if (searchInput) searchInput.value = q;
        if (searchClear) searchClear.hidden = false;
      }

      var destId = params.get('dest');
      if (destId && state.destMap[destId]) {
        return destId;
      }
    } catch (e) {}
    return null;
  }

  /* ── Theme Toggle & Scroll-Spy ───────────────────────────── */

  function getActiveTheme() {
    var t = document.documentElement.dataset.theme;
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateThemeButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var current = getActiveTheme();
    var next = current === 'dark' ? 'light' : 'dark';
    btn.innerHTML = current === 'dark' ? ICON_SUN : ICON_MOON;
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.setAttribute('title', 'Switch to ' + next + ' theme');
  }

  function initThemeToggle() {
    updateThemeButton();
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      safeStorageSet(STORAGE_THEME, next);
      updateThemeButton();
    });
  }

  function initScrollSpy() {
    var nav = document.querySelector('.topbar-nav');
    if (!nav || typeof window.IntersectionObserver !== 'function') return;
    var links = nav.querySelectorAll('a[href^="#"]');
    var linkById = Object.create(null);
    var sections = [];

    for (var i = 0; i < links.length; i++) {
      var id = links[i].getAttribute('href').slice(1);
      var sec = document.getElementById(id);
      if (sec) {
        linkById[id] = links[i];
        sections.push(sec);
      }
    }
    if (sections.length === 0) return;

    var activeId = null;
    function setActive(id) {
      if (id === activeId) return;
      activeId = id;
      for (var j = 0; j < links.length; j++) {
        var isMatch = links[j] === linkById[id];
        links[j].classList.toggle('is-active', isMatch);
        if (isMatch) links[j].setAttribute('aria-current', 'location');
        else links[j].removeAttribute('aria-current');
      }
    }

    var observer = new IntersectionObserver(function (entries) {
      var best = null;
      for (var k = 0; k < entries.length; k++) {
        if (entries[k].isIntersecting) {
          if (!best || entries[k].boundingClientRect.top < best.boundingClientRect.top) {
            best = entries[k];
          }
        }
      }
      if (best && best.target && best.target.id) {
        setActive(best.target.id);
      }
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });

    for (var m = 0; m < sections.length; m++) {
      observer.observe(sections[m]);
    }
  }

  /* ── Favorites Persistence ───────────────────────────────── */

  function loadFavorites() {
    var raw = safeStorageGet(STORAGE_FAVORITES);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.favorites = parsed;
          return;
        }
      } catch (e) {}
    }
    state.favorites = Object.create(null);
    if (state.data && state.data.destinations) {
      state.data.destinations.forEach(function (d) {
        if (d.isFavorite) state.favorites[d.id] = true;
      });
    }
  }

  function isDestinationFavorite(id) {
    return Boolean(state.favorites[id]);
  }

  function toggleFavorite(id) {
    state.favorites[id] = !state.favorites[id];
    safeStorageSet(STORAGE_FAVORITES, JSON.stringify(state.favorites));
    renderExplorer();
    renderHeatmap();
  }

  /* ── Option & Cash Helpers ───────────────────────────────── */

  function getActiveOption(dest, cabin) {
    var pts = dest.points || {};
    if (cabin === 'business') {
      if (pts.recommendedCabin === 'split' && pts.splitOption && pts.business) {
        return {
          pts: pts.splitOption.pts,
          taxes: pts.splitOption.taxes,
          program: pts.business.program,
          bankSources: pts.business.bankSources || ['ur', 'c1', 'mr'],
          cpp: pts.business.cpp,
          cppDisplay: pts.business.cppDisplay,
          summary: pts.splitOption.summary,
          bonusNote: pts.business.bonusNote,
          cabinLabel: 'Split J/Y (2 pax)',
          isSplit: true,
          isEconFallback: false
        };
      }
      if (pts.business) {
        return {
          pts: pts.business.pts,
          taxes: pts.business.taxes,
          program: pts.business.program,
          bankSources: pts.business.bankSources || ['ur', 'c1', 'mr'],
          cpp: pts.business.cpp,
          cppDisplay: pts.business.cppDisplay,
          summary: pts.business.summary,
          bonusNote: pts.business.bonusNote,
          cabinLabel: 'Business (2 pax)',
          isSplit: false,
          isEconFallback: false
        };
      }
      var econFb = pts.economy;
      return {
        pts: econFb.pts,
        taxes: econFb.taxes,
        program: econFb.program,
        bankSources: econFb.bankSources || ['ur', 'c1', 'mr'],
        cpp: econFb.cpp,
        cppDisplay: econFb.cppDisplay,
        summary: econFb.summary,
        bonusNote: econFb.bonusNote,
        cabinLabel: 'Economy Best (2 pax)',
        isSplit: false,
        isEconFallback: true
      };
    }

    var econ = pts.economy;
    return {
      pts: econ.pts,
      taxes: econ.taxes,
      program: econ.program,
      bankSources: econ.bankSources || ['ur', 'c1', 'mr'],
      cpp: econ.cpp,
      cppDisplay: econ.cppDisplay,
      summary: econ.summary,
      bonusNote: econ.bonusNote,
      cabinLabel: 'Best Points (2 pax)',
      isSplit: false,
      isEconFallback: false
    };
  }

  function getLiveCashView(dest) {
    var low = Number(dest.liveCash.lowTotal) || 0;
    return {
      headline: fmtUsd(low),
      note: dest.liveCash.display,
      rawLow: low
    };
  }

  function fxBadgeClass(fx) {
    if (fx.isTrap || Number(fx.vs2019Pct) < 0) return 'badge-fx-trap';
    if (Number(fx.vs2019Pct) >= 10) return 'badge-fx-good';
    return 'badge-fx-neutral';
  }

  /* ── Hero & Section 1: Top Deal Breakdowns ───────────────── */

  function renderHero() {
    var meta = state.data.meta || {};
    var totalDests = (state.data.destinations || []).length;
    var heroImg = document.getElementById('hero-img');
    if (heroImg && meta.heroPhoto) {
      heroImg.src = meta.heroPhoto.src;
      heroImg.alt = meta.heroPhoto.alt || heroImg.alt;
      heroImg.setAttribute('data-fallback', meta.heroPhoto.fallbackUrl || '');
      bindImageFallback(heroImg.parentElement);
    }

    var elTitle = document.getElementById('hero-title');
    var elSub = document.getElementById('hero-subtitle');
    var elEyebrow = document.getElementById('hero-eyebrow');
    var elCredit = document.getElementById('hero-credit');
    var elUpdated = document.getElementById('hero-stat-updated');
    var elFooter = document.getElementById('footer-meta');

    if (elTitle && meta.title) elTitle.textContent = meta.title;
    if (elSub && meta.subtitle) elSub.textContent = meta.subtitle;
    if (elEyebrow && meta.originAirports) {
      elEyebrow.textContent = meta.originAirports.join(' \u00b7 ') + ' \u00b7 ' + (meta.targetWindow || 'May \u2013 Dec 2027') + ' \u00b7 2 Adults';
    }
    if (elCredit && meta.heroPhoto) {
      elCredit.textContent = 'Photo: ' + (meta.heroPhoto.credit || 'Unsplash');
      elCredit.href = meta.heroPhoto.creditUrl || 'https://unsplash.com/license';
    }
    if (elUpdated && meta.updated) elUpdated.textContent = meta.updated;
    syncViewChrome();
    if (elFooter && meta.routingRule) {
      elFooter.textContent = (meta.title || '2027 Travel Guide') + ' \u00b7 ' + totalDests + ' Finalists \u00b7 Updated ' + (meta.updated || '2027-01-01') + ' \u00b7 ' + meta.routingRule + '.';
    }
  }

  function renderSpotlight() {
    var grid = document.getElementById('spotlight-grid');
    if (!grid || !state.data) return;
    var isTop4 = state.viewMode === 'top4';
    var plays = getScopePlays();
    grid.classList.toggle('is-top4', isTop4);

    grid.innerHTML = plays.map(function (play) {
      var secIds = Array.isArray(play.secondaryIds) ? play.secondaryIds : [];
      var secHtml = '';
      if (secIds.length > 0) {
        var pills = secIds.map(function (sid) {
          var sd = state.destMap[sid];
          if (!sd) return '';
          var shortName = sd.name.replace(/\s*\([^)]*\)/g, '');
          return '<button type="button" class="spotlight-sec-pill" data-open-dest="' + esc(sid) + '">' + esc(shortName) + '</button>';
        }).join('');
        if (pills) {
          secHtml = '<div class="spotlight-secondary"><span class="spotlight-sec-label">Also inside:</span>' + pills + '</div>';
        }
      }

      return (
        '<article class="spotlight-card' + (play.isPriority ? ' is-priority' : '') + '" data-category="' + esc(play.category) + '" role="button" tabindex="0" data-open-dest="' + esc(play.id) + '" aria-label="Open playbook for ' + esc(play.title) + '">' +
          '<div class="spotlight-top">' +
            '<span class="spotlight-cat">' + esc(play.categoryLabel) + '</span>' +
            '<span class="spotlight-cpp">' + esc(play.cpp) + '</span>' +
          '</div>' +
          '<h3>' + esc(play.title) + '</h3>' +
          '<div class="spotlight-headline">' + esc(play.headline) + '</div>' +
          '<div class="spotlight-window"><span class="live-dot is-live" aria-hidden="true"></span><span>' + esc(play.window) + '</span></div>' +
          '<p class="spotlight-summary" title="' + esc(play.summary) + '">' + esc(play.summary) + '</p>' +
          '<div class="spotlight-footer">' +
            secHtml +
            '<div class="spotlight-cta-row">' +
              '<span class="spotlight-cta">Open Playbook &rarr;</span>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ── Section 2: Minimalist Explorer ──────────────────────── */

  function populateRegions() {
    var select = document.getElementById('region-select');
    if (!select || !state.data) return;
    var seen = Object.create(null);
    var regions = [];
    getScopeDestinations().forEach(function (d) {
      if (d.region && !seen[d.region]) {
        seen[d.region] = true;
        regions.push(d.region);
      }
    });
    if (state.filters.region !== 'all' && !seen[state.filters.region]) {
      state.filters.region = 'all';
    }
    select.innerHTML = '<option value="all">All Regions</option>' + regions.map(function (r) {
      return '<option value="' + esc(r) + '">' + esc(r) + '</option>';
    }).join('');
    select.value = state.filters.region;
  }

  function hasActiveFilters() {
    var f = state.filters;
    return Boolean(
      f.search.trim() !== '' ||
      f.strategy !== 'all' ||
      f.region !== 'all' ||
      f.month !== 'all' ||
      f.sort !== 'rank'
    );
  }

  function getFilteredDestinations() {
    var f = state.filters;
    var q = f.search.trim().toLowerCase();

    var list = getScopeDestinations().filter(function (d) {
      if (f.strategy === 'favorites') {
        if (!isDestinationFavorite(d.id)) return false;
      } else if (f.strategy === 'priority') {
        if (!d.isPriority) return false;
      } else if (f.strategy === 'live-dates') {
        if (!d.liveSeats || !d.liveSeats.hasLiveDates) return false;
      } else if (f.strategy !== 'all') {
        if (d.verdictType !== f.strategy) return false;
      }

      if (f.region !== 'all' && d.region !== f.region) return false;

      if (f.month !== 'all') {
        var m = d.months && d.months[f.month];
        if (!m || (m.status !== 'peak-value' && m.status !== 'good')) return false;
      }

      if (q) {
        var haystack = [
          d.name,
          d.country,
          d.region,
          d.priorityBadge,
          (d.airports || []).join(' '),
          d.verdictLabel,
          d.verdictSummary,
          d.sweetSpotWindows,
          d.liveSeats && d.liveSeats.shortCallout,
          d.routing && d.routing.primary,
          d.points && d.points.economy && d.points.economy.program,
          d.points && d.points.business && d.points.business.program
        ].join(' ').toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }

      return true;
    });

    list.sort(function (a, b) {
      if (f.sort === 'cpp') {
        var cppA = Number(getActiveOption(a, f.cabin).cpp) || 0;
        var cppB = Number(getActiveOption(b, f.cabin).cpp) || 0;
        return (cppB - cppA) || (a.rank - b.rank);
      }
      if (f.sort === 'points') {
        var ptsA = Number(getActiveOption(a, f.cabin).pts) || 0;
        var ptsB = Number(getActiveOption(b, f.cabin).pts) || 0;
        return (ptsA - ptsB) || (a.rank - b.rank);
      }
      if (f.sort === 'cash') {
        return ((Number(a.liveCash.lowTotal) || 0) - (Number(b.liveCash.lowTotal) || 0)) || (a.rank - b.rank);
      }
      if (f.sort === 'fx') {
        return ((Number(b.fx.vs2019Pct) || 0) - (Number(a.fx.vs2019Pct) || 0)) || (a.rank - b.rank);
      }
      return a.rank - b.rank;
    });

    return list;
  }

  function renderDestinationCard(d) {
    var cabin = state.filters.cabin;
    var opt = getActiveOption(d, cabin);
    var cash = getLiveCashView(d);
    var vBadgeCls = VERDICT_BADGE_CLASS[d.verdictType] || 'badge-points';
    var fBadgeCls = fxBadgeClass(d.fx);
    var isFav = isDestinationFavorite(d.id);
    var isCompared = state.compareIds.indexOf(d.id) !== -1;
    var plannerUrl = VISUAL_PLANNER_URLS[d.id] || '';
    var compareDisabled = !isCompared && state.compareIds.length >= MAX_COMPARE;

    var fxShort = d.fx.vs2019Pct === 0
      ? esc(d.fx.currency)
      : 'USD ' + fmtFx(d.fx.vs2019Pct);

    var liveSeats = d.liveSeats || {};
    var hasLive = Boolean(liveSeats.hasLiveDates);
    var liveCallout = liveSeats.shortCallout || d.sweetSpotWindows || '';
    var cppVal = Number(opt.cpp) ? (Number(opt.cpp).toFixed(2) + '\u00a2/pt') : '';

    return (
      '<article class="dest-card' + (d.isPriority ? ' is-priority' : '') + '" data-dest-id="' + esc(d.id) + '" data-open-dest="' + esc(d.id) + '" tabindex="0" aria-label="Open playbook for ' + esc(d.name) + '">' +
        '<div class="dest-photo-wrap">' +
          '<img class="dest-photo is-loading" loading="lazy" decoding="async" width="1200" height="800" src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '">' +
          '<div class="photo-overlay-top">' +
            '<span class="badge ' + vBadgeCls + '">' + esc(d.verdictLabel) + '</span>' +
            '<div class="photo-overlay-right">' +
              '<span class="badge ' + fBadgeCls + '" title="' + esc(d.fx.label) + '">' + esc(fxShort) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="dest-body">' +
          '<div class="dest-header">' +
            '<div class="dest-title-row">' +
              '<h3 class="dest-title"><span class="dest-rank">#' + esc(d.rank) + '</span>' + esc(d.name) + '</h3>' +
              (isFav ? '<span class="dest-fav-star" title="Favorite destination" aria-label="Favorite">&#9733;</span>' : '') +
            '</div>' +
            '<div class="dest-meta-row">' +
              '<div class="dest-airports">' + esc((d.airports || []).join(' \u00b7 ')) + '</div>' +
              (d.priorityBadge ? '<span class="priority-pill">' + esc(d.priorityBadge) + '</span>' : '') +
            '</div>' +
          '</div>' +

          '<div class="dest-live-line' + (hasLive ? ' has-live' : '') + '" title="' + esc(liveCallout) + '">' +
            '<span class="live-dot ' + (hasLive ? 'is-live' : 'is-check') + '" aria-hidden="true"></span>' +
            '<span>' + esc(liveCallout) + '</span>' +
          '</div>' +

          '<div class="price-split">' +
            '<div class="price-col">' +
              '<span class="price-label">Live Cash (2 pax)</span>' +
              '<strong class="price-val">' + esc(cash.headline) + '</strong>' +
              '<span class="price-note" title="' + esc(d.liveCash.display) + '">' + esc(d.liveCash.display) + '</span>' +
            '</div>' +
            '<div class="price-col">' +
              '<span class="price-label">' + esc(opt.cabinLabel) + '</span>' +
              '<strong class="price-val">' + esc(fmtPtsShort(opt.pts)) + ' +' + esc(fmtUsd(opt.taxes)) + '</strong>' +
              (cppVal ? '<span class="price-cpp" title="' + esc(opt.cppDisplay || cppVal) + '">' + esc(cppVal) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="dest-footer">' +
          '<div style="display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="card-open-link" data-open-dest="' + esc(d.id) + '">Open Playbook &rarr;</button>' +
            (plannerUrl ? '<a class="btn btn-ghost btn-sm" href="' + esc(plannerUrl) + '" data-visual-planner="1">Visual Planner &rarr;</a>' : '') +
          '</div>' +
          '<label class="compare-check' + (isCompared ? ' is-active' : '') + '">' +
            '<input type="checkbox" data-compare-toggle="' + esc(d.id) + '"' + (isCompared ? ' checked' : '') + (compareDisabled ? ' disabled' : '') + '>' +
            '<span>' + (isCompared ? 'Pinned' : 'Compare') + '</span>' +
          '</label>' +
        '</div>' +
      '</article>'
    );
  }

  function renderExplorer() {
    var grid = document.getElementById('dest-grid');
    var countEl = document.getElementById('results-count');
    var resetBtn = document.getElementById('reset-filters-btn');
    if (!grid || !state.data) return;

    var isTop4 = state.viewMode === 'top4';
    grid.classList.toggle('is-top4', isTop4);

    var filtered = getFilteredDestinations();
    var total = getScopeDestinations().length;

    if (countEl) {
      var baseLabel = isTop4
        ? ('Showing ' + filtered.length + ' of ' + total + ' top finalists')
        : ('Showing ' + filtered.length + ' of ' + total + ' destinations');
      var parts = [baseLabel];
      if (!isTop4 && state.filters.strategy === 'priority') parts.push('Top 4 Priority finalists');
      if (state.filters.strategy === 'live-dates') parts.push('Seats.aero Pro live dates');
      if (state.filters.month !== 'all') parts.push('Good/Peak in ' + state.filters.month);
      countEl.textContent = parts.join(' \u00b7 ');
    }
    if (resetBtn) {
      resetBtn.hidden = !hasActiveFilters();
    }

    if (filtered.length === 0) {
      var expandAction = isTop4
        ? ' <button type="button" class="btn btn-sm" id="empty-expand-btn">Switch to Expanded (All ' + state.data.destinations.length + ')</button>'
        : '';
      grid.innerHTML = (
        '<div class="empty-state">' +
          '<h3>No destinations match these filters</h3>' +
          '<p>' + (isTop4 ? 'Try clearing filters or switching to Expanded View to search all ' + state.data.destinations.length + ' finalists.' : 'Try clearing your search query or switching strategy and month filters.') + '</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Reset All Filters</button>' +
          expandAction +
        '</div>'
      );
      var emptyBtn = document.getElementById('empty-reset-btn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', resetFilters);
      }
      var emptyExpandBtn = document.getElementById('empty-expand-btn');
      if (emptyExpandBtn) {
        emptyExpandBtn.addEventListener('click', function () {
          setViewMode('expanded');
        });
      }
      return;
    }

    grid.innerHTML = filtered.map(function (d) {
      return renderDestinationCard(d);
    }).join('');
    bindImageFallback(grid);
  }

  function resetFilters() {
    state.filters.search = '';
    state.filters.strategy = 'all';
    state.filters.region = 'all';
    state.filters.month = 'all';
    state.filters.sort = 'rank';

    var searchInput = document.getElementById('search-input');
    var searchClear = document.getElementById('search-clear');
    var regionSelect = document.getElementById('region-select');
    var sortSelect = document.getElementById('sort-select');

    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    if (regionSelect) regionSelect.value = 'all';
    if (sortSelect) sortSelect.value = 'rank';

    syncPillGroup('#strategy-pills', 'data-strategy', 'all');
    syncPillGroup('#month-pills', 'data-month', 'all');
    syncUrlState();
    renderExplorer();
  }

  function syncPillGroup(selector, attr, activeValue) {
    var btns = document.querySelectorAll(selector + ' [' + attr + ']');
    for (var i = 0; i < btns.length; i++) {
      var isMatch = btns[i].getAttribute(attr) === activeValue;
      btns[i].classList.toggle('is-active', isMatch);
      btns[i].setAttribute('aria-pressed', String(isMatch));
    }
  }

  function initExplorerControls() {
    var searchInput = document.getElementById('search-input');
    var searchClear = document.getElementById('search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.filters.search = searchInput.value;
        if (searchClear) searchClear.hidden = searchInput.value === '';
        syncUrlState();
        renderExplorer();
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        state.filters.search = '';
        searchClear.hidden = true;
        syncUrlState();
        renderExplorer();
      });
    }

    var cabinBtns = document.querySelectorAll('.cabin-switch [data-cabin]');
    for (var i = 0; i < cabinBtns.length; i++) {
      cabinBtns[i].addEventListener('click', function (e) {
        var cabin = e.currentTarget.getAttribute('data-cabin');
        if (cabin === state.filters.cabin) return;
        state.filters.cabin = cabin;
        syncPillGroup('.cabin-switch', 'data-cabin', cabin);
        syncUrlState();
        renderExplorer();
      });
    }

    var sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.filters.sort = sortSelect.value;
        syncUrlState();
        renderExplorer();
      });
    }

    var regionSelect = document.getElementById('region-select');
    if (regionSelect) {
      regionSelect.addEventListener('change', function () {
        state.filters.region = regionSelect.value;
        syncUrlState();
        renderExplorer();
      });
    }

    var strategyGroup = document.getElementById('strategy-pills');
    if (strategyGroup) {
      strategyGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-strategy]');
        if (!btn) return;
        var val = btn.getAttribute('data-strategy');
        state.filters.strategy = val;
        syncPillGroup('#strategy-pills', 'data-strategy', val);
        syncUrlState();
        renderExplorer();
      });
    }

    var monthGroup = document.getElementById('month-pills');
    if (monthGroup) {
      monthGroup.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-month]');
        if (!btn) return;
        var val = btn.getAttribute('data-month');
        state.filters.month = val;
        syncPillGroup('#month-pills', 'data-month', val);
        syncUrlState();
        renderExplorer();
      });
    }

    var resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
    }

    var copyBtn = document.getElementById('copy-view-link');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        syncUrlState();
        copyTextToClipboard(window.location.href, copyBtn, 'Copy Link');
      });
    }

    var destGrid = document.getElementById('dest-grid');
    if (destGrid) {
      destGrid.addEventListener('click', function (e) {
        if (e.target.closest('[data-visual-planner]')) {
          e.stopPropagation();
        }
      });
      destGrid.addEventListener('change', function (e) {
        var cb = e.target.closest('[data-compare-toggle]');
        if (!cb) return;
        var id = cb.getAttribute('data-compare-toggle');
        toggleCompare(id, cb.checked);
      });
    }
  }

  /* ── THE "BLOW IT UP" Playbook Modal ─────────────────────── */

  function renderLiveSeatsPanel(dest) {
    var ls = dest.liveSeats;
    if (!ls) return '';

    var hasLive = Boolean(ls.hasLiveDates);
    var trips = Array.isArray(ls.sampleTrips) ? ls.sampleTrips : [];

    var tripsHtml = trips.map(function (t) {
      var cBadge = cabinBadgeClass(t.cabin);
      return (
        '<div class="live-trip-card">' +
          '<div class="live-trip-head">' +
            '<span class="live-trip-label">' + esc(t.label) + '</span>' +
            '<span class="badge ' + cBadge + '">' + esc(t.cabin || 'Economy') + '</span>' +
          '</div>' +
          '<div class="live-trip-legs">' +
            '<div class="live-leg">' +
              '<span class="live-leg-kicker">Outbound</span>' +
              esc(t.outbound) +
            '</div>' +
            '<div class="live-leg">' +
              '<span class="live-leg-kicker">Return</span>' +
              esc(t.returnFlight) +
            '</div>' +
          '</div>' +
          '<div class="live-trip-stats">' +
            '<span>Program: <strong>' + esc(t.program) + '</strong></span>' +
            '<span>2-Pax Points: <strong>' + esc(t.totalPts2Pax) + '</strong></span>' +
            '<span>2-Pax Taxes: <strong>' + esc(t.totalTaxes2Pax) + '</strong></span>' +
          '</div>' +
          (t.notes ? '<p class="live-trip-notes">' + esc(t.notes) + '</p>' : '') +
        '</div>'
      );
    }).join('');

    return (
      '<section class="live-seats-panel' + (hasLive ? '' : ' is-check-direct') + '" aria-label="Live Seats.aero Pro verified dates">' +
        '<div class="live-seats-header">' +
          '<h3 class="live-seats-title">' +
            '<span class="live-dot ' + (hasLive ? 'is-live' : 'is-check') + '" aria-hidden="true"></span>' +
            (hasLive ? 'Live Seats.aero Pro 2027 Verified Dates' : 'Direct Airline Search Guidance (0 Cached in Seats.aero)') +
          '</h3>' +
          '<span class="live-seats-meta">' + esc(ls.source || 'Seats.aero Pro') + ' &middot; Checked ' + esc(ls.checkedDate || '2026-12-31') + '</span>' +
        '</div>' +
        '<p class="live-seats-callout">' + esc(ls.shortCallout) + '</p>' +
        (tripsHtml ? '<div class="live-trip-list">' + tripsHtml + '</div>' : '') +
      '</section>'
    );
  }

  function renderTripBlueprintPanel(dest) {
    var bp = dest.tripBlueprint;
    if (!bp) return '';

    var rows = [
      { label: 'Ideal Length', value: bp.idealLength },
      { label: 'Best Window', value: bp.bestWindow },
      { label: 'Route Plan', value: bp.routePlan },
      { label: 'Ground Budget (2 Pax)', value: bp.groundBudget2Pax },
      { label: 'Key Deadlines', value: bp.keyDeadlines }
    ].filter(function (r) { return Boolean(r.value); });

    if (rows.length === 0) return '';

    var rowsHtml = rows.map(function (r) {
      return (
        '<div class="blueprint-row">' +
          '<dt class="blueprint-label">' + esc(r.label) + '</dt>' +
          '<dd class="blueprint-val">' + esc(r.value) + '</dd>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="blueprint-panel" aria-label="2027 Trip Blueprint">' +
        '<div class="blueprint-header">' +
          '<h3 class="blueprint-title">2027 Trip Blueprint</h3>' +
          (dest.priorityBadge ? '<span class="priority-pill">' + esc(dest.priorityBadge) + '</span>' : '<span class="blueprint-kicker">Executive Briefing</span>') +
        '</div>' +
        '<dl class="blueprint-list">' + rowsHtml + '</dl>' +
      '</section>'
    );
  }

  function renderDetailModal(destId) {
    var d = state.destMap[destId];
    var sheet = document.getElementById('detail-modal-sheet');
    if (!d || !sheet) return;

    var cash = getLiveCashView(d);
    var vBadgeCls = VERDICT_BADGE_CLASS[d.verdictType] || 'badge-points';
    var fBadgeCls = fxBadgeClass(d.fx);
    var isFav = isDestinationFavorite(d.id);
    var isCompared = state.compareIds.indexOf(d.id) !== -1;
    var plannerUrl = VISUAL_PLANNER_URLS[d.id] || '';

    var econ = d.points.economy;
    var biz = d.points.business;
    var split = d.points.splitOption;

    var monthStripHtml = MONTHS.map(function (m) {
      var info = (d.months && d.months[m]) || { status: 'caution', tip: '' };
      var cls = monthStatusClass(info.status, 'month');
      return (
        '<button type="button" class="month-cell ' + cls + '" data-month-tip="' + esc(info.tip) + '" data-month-name="' + esc(m) + '" data-month-status="' + esc(monthStatusLabel(info.status)) + '">' +
          '<strong>' + esc(m) + '</strong>' +
          '<span>' + esc(monthStatusShort(info.status)) + '</span>' +
        '</button>'
      );
    }).join('');

    var defaultMonth = MONTHS.find(function (m) {
      return d.months && d.months[m] && d.months[m].status === 'peak-value';
    }) || 'May';
    var defaultMonthInfo = (d.months && d.months[defaultMonth]) || { status: 'good', tip: '' };

    var splitBoxHtml = split ? (
      '<div class="info-box">' +
        '<div class="info-box-head">' +
          '<h4>Split-Cabin J/Y Option</h4>' +
          '<span class="badge badge-cash">Split J/Y</span>' +
        '</div>' +
        '<p class="info-box-big">' + esc(fmtNum(split.pts)) + ' pts + ' + esc(fmtUsd(split.taxes)) + '</p>' +
        '<small><strong>' + esc(split.label) + '</strong></small>' +
        '<p>' + esc(split.summary) + '</p>' +
      '</div>'
    ) : '';

    var bizBoxHtml = biz ? (
      '<div class="info-box">' +
        '<div class="info-box-head">' +
          '<h4>Business Points (2 Adults RT)</h4>' +
          '<span class="badge badge-biz">Lie-Flat / J</span>' +
        '</div>' +
        '<p class="info-box-big">' + esc(fmtNum(biz.pts)) + ' pts + ' + esc(fmtUsd(biz.taxes)) + '</p>' +
        '<small>' + esc(biz.program) + ' &middot; <strong>' + esc(biz.cppDisplay) + '</strong></small>' +
        '<p>' + esc(biz.summary) + '</p>' +
        (biz.bonusNote ? '<small>' + esc(biz.bonusNote) + '</small>' : '') +
      '</div>'
    ) : (
      '<div class="info-box">' +
        '<h4>Business Points Note</h4>' +
        '<p>No Business Class award sweet spot recommended here &mdash; prioritize Economy points or raw live cash.</p>' +
      '</div>'
    );

    sheet.innerHTML = (
      '<div class="modal-hero">' +
        '<img src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '" width="1200" height="800">' +
        '<button type="button" class="modal-close" data-close-modal="detail-modal" aria-label="Close destination playbook">&times;</button>' +
        '<div class="modal-hero-content">' +
          '<div class="modal-hero-badges">' +
            '<span class="modal-hero-rank">#' + esc(d.rank) + ' &middot; Tier ' + esc(d.tier) + ' &middot; ' + esc(d.region) + '</span>' +
            '<span class="badge ' + vBadgeCls + '">' + esc(d.verdictLabel) + '</span>' +
            '<span class="badge ' + fBadgeCls + '">' + esc(d.fx.label) + '</span>' +
            '<span class="visa-pill">' + esc(d.visa.badge) + '</span>' +
          '</div>' +
          '<h2 id="detail-modal-title">' + esc(d.name) + '</h2>' +
          '<p class="modal-hero-sub">' +
            '<code>' + esc((d.airports || []).join(' \u00b7 ')) + '</code>' +
            '<span>&middot;</span>' +
            '<span>' + esc(d.routing.badge) + '</span>' +
          '</p>' +
        '</div>' +
        '<div class="hero-credit"><a href="' + esc(d.photo.creditUrl || 'https://unsplash.com/license') + '" target="_blank" rel="noopener noreferrer">Photo: ' + esc(d.photo.credit || 'Unsplash') + '</a></div>' +
      '</div>' +

      '<div class="modal-body">' +
        renderLiveSeatsPanel(d) +
        renderTripBlueprintPanel(d) +

        '<div class="info-box">' +
          '<h4>2027 Pure-Points Verdict &amp; Optimal Timing</h4>' +
          '<p>' + esc(d.verdictSummary) + '</p>' +
          '<small><strong>Sweet-Spot Windows:</strong> ' + esc(d.sweetSpotWindows) + '</small>' +
        '</div>' +

        '<div>' +
          '<div class="modal-section-head">' +
            '<h3>Full Cabin &amp; Live Cash Breakdown (2 Adults RT)</h3>' +
            '<button type="button" class="btn btn-sm" data-send-evaluator="' + esc(d.id) + '">Evaluate Live Fare &rarr;</button>' +
          '</div>' +
          '<div class="modal-grid">' +
            '<div class="info-box">' +
              '<div class="info-box-head">' +
                '<h4>Live Cash Baseline</h4>' +
                '<span class="badge badge-fx-neutral">' + esc(d.liveCash.windowLabel) + '</span>' +
              '</div>' +
              '<p class="info-box-big">' + esc(cash.headline) + '</p>' +
              '<small>' + esc(d.liveCash.display) + '</small>' +
              '<p>' + esc(d.liveCash.carrierNote) + '</p>' +
              '<small>Raw 2-adult all-in baseline (' + esc(fmtUsd(cash.rawLow / 2)) + '/pp &middot; 0% transfer bonuses).</small>' +
            '</div>' +

            '<div class="info-box">' +
              '<div class="info-box-head">' +
                '<h4>Economy Points</h4>' +
                '<span class="badge badge-points">Economy</span>' +
              '</div>' +
              '<p class="info-box-big">' + esc(fmtNum(econ.pts)) + ' pts + ' + esc(fmtUsd(econ.taxes)) + '</p>' +
              '<small>' + esc(econ.program) + ' &middot; <strong>' + esc(econ.cppDisplay) + '</strong></small>' +
              '<p>' + esc(econ.summary) + '</p>' +
              (econ.bonusNote ? '<small>' + esc(econ.bonusNote) + '</small>' : '') +
            '</div>' +

            bizBoxHtml +
            splitBoxHtml +
          '</div>' +
        '</div>' +

        '<div class="info-box">' +
          '<h4>May &ndash; December 2027 Seasonality (Click Any Month)</h4>' +
          '<div class="month-strip" id="modal-month-strip">' + monthStripHtml + '</div>' +
          '<p class="month-tip-readout" id="modal-month-readout"><strong>' + esc(defaultMonth) + ' (' + esc(monthStatusLabel(defaultMonthInfo.status)) + '):</strong> ' + esc(defaultMonthInfo.tip) + '</p>' +
        '</div>' +

        '<div class="modal-grid">' +
          '<div class="info-box">' +
            '<h4>USD FX &amp; Daily Ground Cost</h4>' +
            '<p><strong>' + esc(d.fx.label) + '</strong> (' + esc(d.fx.currency) + ' @ ' + esc(d.fx.rate) + ')</p>' +
            '<p>Estimated daily budget (2 adults, hotel + dining + transit): <strong>' + esc(d.fx.dailyCost2Pax) + '</strong></p>' +
          '</div>' +

          '<div class="info-box">' +
            '<h4>Visa &amp; Entry Rules (2 Adults)</h4>' +
            '<div><span class="visa-pill">' + esc(d.visa.badge) + '</span></div>' +
            '<p>' + esc(d.visa.details) + '</p>' +
            (d.visa.watchouts ? '<small><strong>Watch:</strong> ' + esc(d.visa.watchouts) + '</small>' : '') +
          '</div>' +
        '</div>' +

        '<div class="modal-grid">' +
          '<div class="info-box">' +
            '<h4>Step-by-Step Transfer Paths</h4>' +
            '<ol class="path-list">' + (d.transferPaths || []).map(function (step) {
              return '<li>' + esc(step) + '</li>';
            }).join('') + '</ol>' +
          '</div>' +

          '<div class="info-box">' +
            '<h4>Critical Watch-Outs</h4>' +
            '<ul class="watchout-list">' + (d.watchouts || []).map(function (w) {
              return '<li>' + esc(w) + '</li>';
            }).join('') + '</ul>' +
          '</div>' +
        '</div>' +

        '<div class="info-box">' +
          '<h4>DC Routing &amp; Operating Days</h4>' +
          '<p><strong>Primary Routing:</strong> ' + esc(d.routing.primary) + '</p>' +
          '<small>' + esc(d.operatingDaysNote) + '</small>' +
        '</div>' +

        '<div class="action-links">' +
          (plannerUrl ? '<a class="btn btn-primary" href="' + esc(plannerUrl) + '">Visual Photo Planner &amp; Picks &rarr;</a>' : '') +
          (d.links && d.links.seatsAeroUrl ? '<a class="btn btn-emerald btn-sm" href="' + esc(d.links.seatsAeroUrl) + '" target="_blank" rel="noopener noreferrer">Search on Seats.aero &nearr;</a>' : '') +
          (d.links && d.links.googleFlights ? '<a class="btn btn-primary btn-sm" href="' + esc(d.links.googleFlights) + '" target="_blank" rel="noopener noreferrer">Google Flights &nearr;</a>' : '') +
          (d.links && d.links.awardSearch ? '<a class="btn btn-sm" href="' + esc(d.links.awardSearch) + '" target="_blank" rel="noopener noreferrer">Award Site &nearr;</a>' : '') +
          (d.links && d.links.airlineDirect ? '<a class="btn btn-sm" href="' + esc(d.links.airlineDirect) + '" target="_blank" rel="noopener noreferrer">Airline Site &nearr;</a>' : '') +
          '<button type="button" class="btn btn-sm" data-send-evaluator="' + esc(d.id) + '">Evaluate Live Fare &rarr;</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-modal-compare="' + esc(d.id) + '">' + (isCompared ? 'Pinned in Compare' : '+ Compare') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-modal-fav="' + esc(d.id) + '">' + (isFav ? '&#9733; Favorited' : '&#9734; Favorite') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-copy-dest="' + esc(d.id) + '">Copy Link</button>' +
        '</div>' +
      '</div>'
    );

    bindImageFallback(sheet);

    var strip = document.getElementById('modal-month-strip');
    var readout = document.getElementById('modal-month-readout');
    if (strip && readout) {
      var cells = strip.querySelectorAll('.month-cell');
      for (var i = 0; i < cells.length; i++) {
        if (cells[i].getAttribute('data-month-name') === defaultMonth) {
          cells[i].classList.add('is-selected');
        }
        cells[i].addEventListener('click', function (e) {
          var btn = e.currentTarget;
          for (var j = 0; j < cells.length; j++) cells[j].classList.remove('is-selected');
          btn.classList.add('is-selected');
          readout.innerHTML = '<strong>' + esc(btn.getAttribute('data-month-name')) + ' (' + esc(btn.getAttribute('data-month-status')) + '):</strong> ' + esc(btn.getAttribute('data-month-tip'));
        });
      }
    }
  }

  /* ── Compare Dock & Side-by-Side Modal ───────────────────── */

  function toggleCompare(id, wantPinned) {
    var idx = state.compareIds.indexOf(id);
    if (wantPinned && idx === -1) {
      if (state.compareIds.length >= MAX_COMPARE) return;
      state.compareIds.push(id);
    } else if (!wantPinned && idx !== -1) {
      state.compareIds.splice(idx, 1);
    }
    renderCompareDock();
    renderExplorer();
  }

  function renderCompareDock() {
    var dock = document.getElementById('compare-dock');
    var chips = document.getElementById('compare-chips');
    var countEl = document.getElementById('compare-dock-count');
    var openBtn = document.getElementById('open-compare-btn');
    if (!dock || !chips) return;

    var count = state.compareIds.length;
    dock.hidden = count === 0;
    if (countEl) countEl.textContent = 'Compare (' + count + ' / ' + MAX_COMPARE + ')';
    if (openBtn) {
      openBtn.disabled = count < 2;
      openBtn.textContent = count < 2 ? 'Pin 1 more to compare' : ('Compare Side-by-Side (' + count + ')');
    }

    chips.innerHTML = state.compareIds.map(function (id) {
      var d = state.destMap[id];
      if (!d) return '';
      return (
        '<span class="compare-chip">' +
          '<span>' + esc(d.name) + '</span>' +
          '<button type="button" data-remove-compare="' + esc(id) + '" aria-label="Remove ' + esc(d.name) + ' from comparison">&times;</button>' +
        '</span>'
      );
    }).join('');
  }

  function renderCompareModalContent() {
    var sheet = document.getElementById('compare-modal-sheet');
    if (!sheet) return;
    var dests = state.compareIds.map(function (id) { return state.destMap[id]; }).filter(Boolean);

    if (dests.length === 0) {
      closeModal('compare-modal');
      return;
    }

    var headerCols = dests.map(function (d) {
      return (
        '<th>' +
          '<img src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '" width="320" height="180">' +
          '<div>#' + esc(d.rank) + ' ' + esc(d.name) + '</div>' +
          '<div class="dest-airports">' + esc((d.airports || []).join(' \u00b7 ')) + ' &middot; ' + esc(d.region) + '</div>' +
          '<div class="compare-col-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-open-dest="' + esc(d.id) + '">Playbook</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-remove-compare="' + esc(d.id) + '">Remove</button>' +
          '</div>' +
        '</th>'
      );
    }).join('');

    function row(label, fn) {
      return '<tr><th scope="row">' + esc(label) + '</th>' + dests.map(function (d) {
        return '<td>' + fn(d) + '</td>';
      }).join('') + '</tr>';
    }

    var tableRows = [
      row('Verdict', function (d) {
        var cls = VERDICT_BADGE_CLASS[d.verdictType] || 'badge-points';
        return '<span class="badge ' + cls + '">' + esc(d.verdictLabel) + '</span><p class="compare-cell-note">' + esc(d.verdictSummary) + '</p>';
      }),
      row('Live Seats.aero Pro Dates', function (d) {
        var ls = d.liveSeats || {};
        var hasLive = Boolean(ls.hasLiveDates);
        return (
          '<div class="compare-live-cell">' +
            '<span class="live-dot ' + (hasLive ? 'is-live' : 'is-check') + '" aria-hidden="true"></span>' +
            '<div><strong>' + esc(ls.shortCallout || 'Check airline directly') + '</strong>' +
            '<p class="compare-cell-note">' + esc(ls.source || 'Seats.aero Pro') + ' &middot; ' + esc(ls.checkedDate || '2026-12-31') + '</p></div>' +
          '</div>'
        );
      }),
      row('Live Cash (2 RT)', function (d) {
        var c = getLiveCashView(d);
        return '<strong>' + esc(c.headline) + '</strong><p class="compare-cell-note">' + esc(d.liveCash.display) + '</p>';
      }),
      row('Economy Points (2 RT)', function (d) {
        var e = d.points.economy;
        return '<strong>' + esc(fmtNum(e.pts)) + ' + ' + esc(fmtUsd(e.taxes)) + '</strong>' +
          '<p class="compare-cell-note">' + esc(e.program) + ' &middot; ' + esc(e.cppDisplay) + '</p>';
      }),
      row('Business / Split Points', function (d) {
        if (!d.points.business) return '<small>Economy-best (no J sweet spot)</small>';
        var b = d.points.business;
        var splitHtml = d.points.splitOption
          ? '<p class="compare-cell-note"><strong>Split J/Y:</strong> ' + esc(fmtNum(d.points.splitOption.pts)) + ' + ' + esc(fmtUsd(d.points.splitOption.taxes)) + '</p>'
          : '';
        return '<strong>' + esc(fmtNum(b.pts)) + ' + ' + esc(fmtUsd(b.taxes)) + '</strong>' +
          splitHtml +
          '<p class="compare-cell-note">' + esc(b.program) + ' &middot; ' + esc(b.cppDisplay) + '</p>';
      }),
      row('USD FX vs 2019', function (d) {
        var cls = fxBadgeClass(d.fx);
        return '<span class="badge ' + cls + '">' + esc(d.fx.label) + '</span><p class="compare-cell-note">' + esc(d.fx.currency) + ' @ ' + esc(d.fx.rate) + '</p>';
      }),
      row('Est. Ground Cost (2 Pax)', function (d) {
        return '<strong>' + esc(d.fx.dailyCost2Pax) + '</strong>';
      }),
      row('Best 2027 Windows', function (d) {
        var peakMonths = MONTHS.filter(function (m) {
          return d.months[m] && d.months[m].status === 'peak-value';
        });
        return '<strong>' + esc(d.sweetSpotWindows) + '</strong>' +
          (peakMonths.length ? '<p class="compare-cell-note">Peak: ' + esc(peakMonths.join(', ')) + '</p>' : '');
      }),
      row('DC Routing & Stops', function (d) {
        return '<strong>' + esc(d.routing.badge) + '</strong><p class="compare-cell-note">' + esc(d.routing.primary) + '</p>';
      }),
      row('Visa & Entry', function (d) {
        return '<span class="visa-pill">' + esc(d.visa.badge) + '</span><p class="compare-cell-note">' + esc(d.visa.watchouts || d.visa.details) + '</p>';
      }),
      row('Key Watch-Outs', function (d) {
        var items = (d.watchouts || []).slice(0, 2);
        return '<ul class="watchout-list">' + items.map(function (w) {
          return '<li>' + esc(w) + '</li>';
        }).join('') + '</ul>';
      })
    ].join('');

    sheet.innerHTML = (
      '<button type="button" class="modal-close" data-close-modal="compare-modal" aria-label="Close comparison modal">&times;</button>' +
      '<div class="modal-body">' +
        '<div>' +
          '<p class="section-kicker">Side-by-Side Comparison</p>' +
          '<h2 id="compare-modal-title" class="modal-compare-title">Comparing ' + dests.length + ' Destination' + (dests.length > 1 ? 's' : '') + '</h2>' +
        '</div>' +
        '<div class="compare-table-wrap">' +
          '<table class="compare-table">' +
            '<thead><tr><th>Metric</th>' + headerCols + '</tr></thead>' +
            '<tbody>' + tableRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );

    bindImageFallback(sheet);
  }

  function initCompareControls() {
    var dock = document.getElementById('compare-dock');
    if (dock) {
      dock.addEventListener('click', function (e) {
        var rm = e.target.closest('[data-remove-compare]');
        if (rm) {
          toggleCompare(rm.getAttribute('data-remove-compare'), false);
        }
      });
    }

    var openBtn = document.getElementById('open-compare-btn');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        if (state.compareIds.length < 2) return;
        renderCompareModalContent();
        openModal('compare-modal', openBtn);
      });
    }

    var clearBtn = document.getElementById('clear-compare-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.compareIds = [];
        renderCompareDock();
        renderExplorer();
      });
    }
  }

  /* ── Modal Manager + Keyboard Focus Trap ─────────────────── */

  function getOpenModal() {
    var detail = document.getElementById('detail-modal');
    if (detail && !detail.hidden) return detail;
    var compare = document.getElementById('compare-modal');
    if (compare && !compare.hidden) return compare;
    return null;
  }

  function openModal(modalId, triggerEl, destId) {
    var otherId = modalId === 'detail-modal' ? 'compare-modal' : 'detail-modal';
    var other = document.getElementById(otherId);
    if (other && !other.hidden) {
      other.hidden = true;
    }

    var modal = document.getElementById(modalId);
    if (!modal) return;
    if (triggerEl) state.lastModalTrigger = triggerEl;
    modal.hidden = false;
    document.body.classList.add('modal-open');

    if (modalId === 'detail-modal' && destId) {
      state.openDetailId = destId;
      syncUrlState();
    }

    var sheet = modal.querySelector('.modal-sheet');
    if (sheet) {
      sheet.scrollTop = 0;
      var closeBtn = sheet.querySelector('.modal-close');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
      else sheet.focus({ preventScroll: true });
    }
  }

  function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal || modal.hidden) return;
    modal.hidden = true;

    if (modalId === 'detail-modal') {
      state.openDetailId = null;
      syncUrlState();
    }

    if (!getOpenModal()) {
      document.body.classList.remove('modal-open');
      if (state.lastModalTrigger && typeof state.lastModalTrigger.focus === 'function') {
        state.lastModalTrigger.focus();
      }
      state.lastModalTrigger = null;
    }
  }

  function initModalsAndDelegation() {
    document.addEventListener('click', function (e) {
      if (e.target.closest('.compare-check') || e.target.closest('[data-visual-planner]')) {
        return;
      }

      var closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
        return;
      }

      if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
        return;
      }

      var sendEvalBtn = e.target.closest('[data-send-evaluator]');
      if (sendEvalBtn) {
        sendDestinationToEvaluator(sendEvalBtn.getAttribute('data-send-evaluator'));
        return;
      }

      var copyDestBtn = e.target.closest('[data-copy-dest]');
      if (copyDestBtn) {
        syncUrlState();
        copyTextToClipboard(window.location.href, copyDestBtn, 'Copy Link');
        return;
      }

      var modalFav = e.target.closest('[data-modal-fav]');
      if (modalFav) {
        var fid = modalFav.getAttribute('data-modal-fav');
        toggleFavorite(fid);
        modalFav.innerHTML = isDestinationFavorite(fid) ? '&#9733; Favorited' : '&#9734; Favorite';
        return;
      }

      var rmCompare = e.target.closest('#compare-modal [data-remove-compare]');
      if (rmCompare) {
        toggleCompare(rmCompare.getAttribute('data-remove-compare'), false);
        renderCompareModalContent();
        return;
      }

      var modalCompare = e.target.closest('[data-modal-compare]');
      if (modalCompare) {
        var cid = modalCompare.getAttribute('data-modal-compare');
        var already = state.compareIds.indexOf(cid) !== -1;
        if (!already && state.compareIds.length >= MAX_COMPARE) {
          modalCompare.textContent = 'Max 3 Pinned';
          return;
        }
        toggleCompare(cid, !already);
        modalCompare.textContent = state.compareIds.indexOf(cid) !== -1 ? 'Pinned in Compare' : '+ Compare';
        return;
      }

      var openTrigger = e.target.closest('[data-open-dest]');
      if (openTrigger) {
        var destId = openTrigger.getAttribute('data-open-dest');
        if (!state.destMap[destId]) return;
        renderDetailModal(destId);
        openModal('detail-modal', openTrigger, destId);
      }
    });

    document.addEventListener('keydown', function (e) {
      var activeModal = getOpenModal();
      if (e.key === 'Escape' && activeModal) {
        closeModal(activeModal.id);
        return;
      }

      if (e.key === 'Tab' && activeModal) {
        var sheet = activeModal.querySelector('.modal-sheet');
        if (!sheet) return;
        var focusables = Array.prototype.slice.call(sheet.querySelectorAll(FOCUSABLE_SELECTOR)).filter(function (el) {
          return el.offsetParent !== null;
        });
        if (focusables.length === 0) {
          e.preventDefault();
          sheet.focus();
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !sheet.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !sheet.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        var active = document.activeElement;
        if (active && active.hasAttribute('data-open-dest') && active.tagName !== 'BUTTON' && active.tagName !== 'A') {
          e.preventDefault();
          var id = active.getAttribute('data-open-dest');
          if (!state.destMap[id]) return;
          renderDetailModal(id);
          openModal('detail-modal', active, id);
        }
      }
    });
  }

  /* ── Toolkit Drawer 1: Transfer Partners Truth Table & Intel ── */

  function renderRatioCell(val) {
    var text = String(val == null ? '\u2014' : val).trim();
    if (!text || text === '\u2014' || text === '-') {
      return '<span class="ratio-none">&mdash;</span>';
    }
    var lower = text.toLowerCase();
    var cls = 'ratio-std';
    if (lower.indexOf('new') !== -1) cls = 'ratio-new';
    else if (lower.indexOf('5:4') !== -1 || lower.indexOf('cut') !== -1) cls = 'ratio-cut';
    else if (lower.indexOf('excise') !== -1 || lower.indexOf('via') !== -1) cls = 'ratio-warn';
    return '<span class="ratio-pill ' + cls + '">' + esc(text) + '</span>';
  }

  function renderIntelHub() {
    var truthWrap = document.getElementById('transfer-truth-wrap');
    var bonusGrid = document.getElementById('bonus-grid');
    var devalGrid = document.getElementById('deval-grid');
    var hacksGrid = document.getElementById('hacks-grid');
    var toolsWrap = document.getElementById('tools-wrap');

    var truthList = state.data.transferTruth || [];
    var devalList = state.data.devaluations || [];
    var hackList = state.data.proHacks || [];
    var bonusList = state.data.bonusCalendar || [];
    var toolList = state.data.toolsStack || [];

    var badgeIntel = document.getElementById('badge-intel-count');
    if (badgeIntel) badgeIntel.textContent = truthList.length + ' Partners \u00b7 0% Bonuses';

    var tabLabels = [
      ['tab-truth', 'Transfer Partners (' + truthList.length + ')'],
      ['tab-devals', 'Devaluations (' + devalList.length + ')'],
      ['tab-hacks', 'Pro Hacks (' + hackList.length + ')'],
      ['tab-bonuses', 'Bonus Status (' + bonusList.length + ')'],
      ['tab-tools', 'Search Stack (' + toolList.length + ')']
    ];
    for (var tl = 0; tl < tabLabels.length; tl++) {
      var tabEl = document.getElementById(tabLabels[tl][0]);
      if (tabEl) tabEl.textContent = tabLabels[tl][1];
    }

    if (truthWrap && truthList.length > 0) {
      var rowsHtml = truthList.map(function (row) {
        var slow = String(row.speed || '').toUpperCase().indexOf('NON-INSTANT') !== -1;
        return (
          '<tr>' +
            '<td class="transfer-prog">' + esc(row.program) + '</td>' +
            '<td>' + renderRatioCell(row.chaseRatio) + '</td>' +
            '<td>' + renderRatioCell(row.amexRatio) + '</td>' +
            '<td>' + renderRatioCell(row.cap1Ratio) + '</td>' +
            '<td class="transfer-speed' + (slow ? ' is-slow' : '') + '">' + esc(row.speed) + '</td>' +
            '<td class="transfer-notes">' +
              '<p class="transfer-notes-best"><strong>Best for:</strong> ' + esc(row.bestFor) + '</p>' +
              '<p class="transfer-notes-watch"><strong>Watch-out:</strong> ' + esc(row.watchout) + '</p>' +
            '</td>' +
          '</tr>'
        );
      }).join('');

      truthWrap.innerHTML = (
        '<table class="transfer-table">' +
          '<thead>' +
            '<tr>' +
              '<th>Program</th>' +
              '<th>Chase UR</th>' +
              '<th>Amex MR</th>' +
              '<th>Cap1</th>' +
              '<th>Speed</th>' +
              '<th>Best For &amp; Watch-Out</th>' +
            '</tr>' +
          '</thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>'
      );
    }

    if (bonusGrid && bonusList.length > 0) {
      bonusGrid.innerHTML = bonusList.map(function (b) {
        var banks = (b.banks || []).map(function (bk) {
          return '<span class="badge badge-fx-neutral">' + esc(CURRENCY_LABELS[bk] || bk.toUpperCase()) + '</span>';
        }).join(' ');
        return (
          '<article class="bonus-card">' +
            '<div class="card-meta-row">' +
              '<small>' + esc(b.window) + '</small>' +
              '<span class="badge badge-points">' + esc(b.projectedBonus) + '</span>' +
            '</div>' +
            '<h3>' + esc(b.program) + '</h3>' +
            '<p>' + esc(b.impact) + '</p>' +
            '<div class="card-meta-row">' +
              '<div>' + banks + '</div>' +
              '<small>' + esc(b.confidence) + '</small>' +
            '</div>' +
          '</article>'
        );
      }).join('');
    }

    if (devalGrid && devalList.length > 0) {
      devalGrid.innerHTML = devalList.map(function (dv) {
        var sevCls = dv.severity === 'critical' ? 'badge-fx-trap' : (dv.severity === 'high' ? 'badge-cash' : 'badge-fx-neutral');
        return (
          '<article class="deval-card" data-severity="' + esc(dv.severity) + '">' +
            '<div class="card-meta-row">' +
              '<span class="badge ' + sevCls + '">' + esc(dv.severity.toUpperCase()) + '</span>' +
              '<small>' + esc(dv.effectiveDate) + '</small>' +
            '</div>' +
            '<h3>' + esc(dv.title) + '</h3>' +
            '<p><strong>Impact:</strong> ' + esc(dv.impact) + '</p>' +
            '<p><strong>Workaround:</strong> ' + esc(dv.workaround) + '</p>' +
          '</article>'
        );
      }).join('');
    }

    if (hacksGrid && hackList.length > 0) {
      hacksGrid.innerHTML = hackList.map(function (hk) {
        var chips = (hk.relatedDestIds || []).map(function (id) {
          var d = state.destMap[id];
          if (!d) return '';
          return '<button type="button" class="pill" data-open-dest="' + esc(id) + '">' + esc(d.name) + '</button>';
        }).join('');
        return (
          '<article class="hack-card">' +
            '<div class="card-meta-row">' +
              '<span class="badge badge-cash">' + esc(hk.badge) + '</span>' +
              '<small>' + esc(hk.category) + '</small>' +
            '</div>' +
            '<h3>' + esc(hk.title) + '</h3>' +
            '<p><strong>' + esc(hk.summary) + '</strong></p>' +
            '<p>' + esc(hk.detail) + '</p>' +
            (chips ? '<div class="stopover-related"><div class="stopover-related-chips">' + chips + '</div></div>' : '') +
          '</article>'
        );
      }).join('');
    }

    if (toolsWrap && toolList.length > 0) {
      toolsWrap.innerHTML = TOOL_TIER_META.map(function (tierObj) {
        var items = toolList.filter(function (t) { return t.tier === tierObj.key; });
        if (items.length === 0) return '';
        return (
          '<div class="tools-tier-group">' +
            '<h3 class="tools-tier-heading">' + esc(tierObj.label) + '</h3>' +
            '<div class="tools-grid">' +
              items.map(function (t) {
                return (
                  '<article class="tool-card">' +
                    '<div class="card-meta-row">' +
                      '<h3>' + esc(t.name) + '</h3>' +
                      '<span class="badge badge-fx-neutral">' + esc(t.cost) + '</span>' +
                    '</div>' +
                    '<p><strong>' + esc(t.role) + '</strong></p>' +
                    '<p>' + esc(t.tip) + '</p>' +
                    '<a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">Open ' + esc(t.name) + ' &nearr;</a>' +
                  '</article>'
                );
              }).join('') +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var tabBtns = document.querySelectorAll('.intel-tabs [data-intel-tab]');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function (e) {
        var target = e.currentTarget.getAttribute('data-intel-tab');
        state.activeIntelTab = target;
        for (var j = 0; j < tabBtns.length; j++) {
          var isMatch = tabBtns[j].getAttribute('data-intel-tab') === target;
          tabBtns[j].classList.toggle('is-active', isMatch);
          tabBtns[j].setAttribute('aria-selected', String(isMatch));
        }
        var panels = ['truth', 'devals', 'hacks', 'bonuses', 'tools'];
        for (var k = 0; k < panels.length; k++) {
          var p = document.getElementById('panel-' + panels[k]);
          if (p) p.hidden = panels[k] !== target;
        }
      });
    }
  }

  /* ── Toolkit Drawer 2: Live Points vs. Cash Deal Evaluator ── */

  function renderEvaluatorPresets() {
    var wrap = document.getElementById('eval-presets');
    if (!wrap || !state.data) return;
    var presets = state.data.evaluatorPresets || [];
    var badgeEval = document.getElementById('badge-eval-count');
    if (badgeEval) badgeEval.textContent = presets.length + ' Live Presets';

    wrap.innerHTML = presets.map(function (p) {
      var active = state.evaluator.activePreset === p.id;
      return '<button type="button" class="pill' + (active ? ' is-active' : '') + '" data-eval-preset="' + esc(p.id) + '" aria-pressed="' + String(active) + '">' + esc(p.label) + '</button>';
    }).join('');
  }

  function applyEvaluatorPreset(presetId) {
    var presets = (state.data && state.data.evaluatorPresets) || [];
    var found = presets.find(function (p) { return p.id === presetId; });
    if (!found) return;
    state.evaluator.cash = Number(found.cash) || 0;
    state.evaluator.points = Number(found.points) || 0;
    state.evaluator.taxes = Number(found.taxes) || 0;
    state.evaluator.bonus = Number(found.bonus) || 0;
    state.evaluator.activePreset = found.id;
    syncEvaluatorInputs();
    renderEvaluatorPresets();
    renderEvaluator();
  }

  function syncEvaluatorInputs() {
    var ev = state.evaluator;
    var elCash = document.getElementById('eval-cash');
    var elPts = document.getElementById('eval-points');
    var elTax = document.getElementById('eval-taxes');

    if (elCash && document.activeElement !== elCash) elCash.value = String(ev.cash);
    if (elPts && document.activeElement !== elPts) elPts.value = String(ev.points);
    if (elTax && document.activeElement !== elTax) elTax.value = String(ev.taxes);

    syncPillGroup('#eval-bonus-pills', 'data-eval-bonus', String(ev.bonus));
  }

  function renderEvaluator() {
    var ev = state.evaluator;
    var cash = Math.max(0, Number(ev.cash) || 0);
    var points = Math.max(0, Number(ev.points) || 0);
    var taxes = Math.max(0, Number(ev.taxes) || 0);
    var bonusPct = Math.max(0, Number(ev.bonus) || 0);

    var effectivePts = bonusPct > 0 ? Math.ceil(points / (1 + bonusPct / 100)) : points;
    var ptsSavedByBonus = Math.max(0, points - effectivePts);
    var netSavingsVsCash = cash - taxes;
    var cpp = effectivePts > 0 ? ((cash - taxes) / effectivePts) * 100 : 0;
    var maxPtsAt15 = netSavingsVsCash > 0 ? Math.floor(netSavingsVsCash / 0.015) : 0;
    var diffVs15 = maxPtsAt15 - effectivePts;

    var banner = document.getElementById('eval-verdict-banner');
    var badge = document.getElementById('eval-verdict-badge');
    var rawNote = document.getElementById('eval-raw-cpp');
    var cppMain = document.getElementById('eval-cpp-main');
    var cppCap = document.getElementById('eval-cpp-caption');
    var fill = document.getElementById('eval-gauge-fill');
    var copy = document.getElementById('eval-verdict-copy');

    var verdictClass = 'verdict-neutral';
    var badgeClass = 'badge-fx-neutral';
    var badgeText = 'Enter Cash & Points';
    var copyText = 'Enter a live 2-adult cash fare and award points quote to evaluate pure-points cents per point.';

    if (effectivePts > 0 && cash > 0) {
      if (taxes >= cash) {
        verdictClass = 'verdict-trap';
        badgeClass = 'badge-fx-trap';
        badgeText = 'Avoid Points \u2014 Tax Trap!';
        copyText = 'Award taxes (' + fmtUsd(taxes) + ') equal or exceed your raw live cash fare (' + fmtUsd(cash) + '). Buy cash instead of burning points!';
      } else if (cpp >= 1.8) {
        verdictClass = 'verdict-smash';
        badgeClass = 'badge-points';
        badgeText = '\u2605 Smash Points';
        copyText = 'Elite pure-points redemption at ' + cpp.toFixed(2) + '\u00a2/pt! Saves ' + fmtUsd(netSavingsVsCash) + ' in cash for ' + fmtNum(effectivePts) + ' effective points.';
      } else if (cpp >= 1.3) {
        verdictClass = 'verdict-solid';
        badgeClass = 'badge-biz';
        badgeText = 'Solid Points Value';
        copyText = 'Clean ' + cpp.toFixed(2) + '\u00a2/pt return (saves ' + fmtUsd(netSavingsVsCash) + ' vs live cash). Strong pure-points play to conserve cash.';
      } else {
        verdictClass = 'verdict-cash';
        badgeClass = 'badge-cash';
        badgeText = 'Cash Beats Points';
        copyText = 'Below 1.3\u00a2/pt (' + cpp.toFixed(2) + '\u00a2/pt). Paying ' + fmtUsd(cash) + ' raw cash (' + fmtUsd(cash / 2) + '/pp) beats burning ' + fmtNum(effectivePts) + ' points \u2014 save points for 2\u00a2\u20133.5\u00a2 plays.';
      }
    }

    if (banner) banner.className = 'eval-verdict ' + verdictClass;
    if (badge) {
      badge.className = 'badge ' + badgeClass;
      badge.textContent = badgeText;
    }
    if (rawNote) {
      rawNote.textContent = bonusPct > 0
        ? ('With +' + bonusPct + '% live transfer bonus')
        : '0% transfer bonus baseline';
    }
    if (cppMain) cppMain.textContent = (effectivePts > 0 && cash > 0) ? (cpp.toFixed(2) + '\u00a2/pt') : '\u2014';
    if (cppCap) cppCap.textContent = 'Pure-Points CPP vs. Live Cash';
    if (fill) {
      var pct = (effectivePts > 0 && cash > 0) ? Math.max(0, Math.min(100, (cpp / 4.0) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + '%';
    }
    if (copy) copy.textContent = copyText;

    var elPts = document.getElementById('eval-out-pts');
    var elPtsSub = document.getElementById('eval-out-pts-sub');
    var elTax = document.getElementById('eval-out-taxes');
    var elTaxSub = document.getElementById('eval-out-taxes-sub');
    var elCash = document.getElementById('eval-out-cash');
    var elCashSub = document.getElementById('eval-out-cash-sub');
    var elBreak = document.getElementById('eval-out-breakeven');
    var elBreakSub = document.getElementById('eval-out-breakeven-sub');

    if (elPts) elPts.textContent = fmtNum(effectivePts);
    if (elPtsSub) {
      elPtsSub.textContent = bonusPct > 0
        ? ('+' + bonusPct + '% bonus saves ' + fmtNum(ptsSavedByBonus) + ' pts')
        : '0% bonus applied';
    }
    if (elTax) elTax.textContent = fmtUsd(taxes);
    if (elTaxSub) {
      elTaxSub.textContent = netSavingsVsCash >= 0
        ? ('Saves ' + fmtUsd(netSavingsVsCash) + ' vs live cash')
        : ('Costs ' + fmtUsd(Math.abs(netSavingsVsCash)) + ' MORE than cash!');
    }
    if (elCash) elCash.textContent = fmtUsd(cash);
    if (elCashSub) elCashSub.textContent = fmtUsd(cash / 2) + '/pp all-in raw cash';
    if (elBreak) elBreak.textContent = fmtNum(maxPtsAt15);
    if (elBreakSub) {
      if (effectivePts <= 0 || cash <= 0) {
        elBreakSub.textContent = 'Target cap for 1.5\u00a2/pt';
      } else if (diffVs15 >= 0) {
        elBreakSub.textContent = 'Beats 1.5\u00a2/pt by ' + fmtNum(diffVs15) + ' pts';
      } else {
        elBreakSub.textContent = fmtNum(Math.abs(diffVs15)) + ' pts over 1.5\u00a2 cap';
      }
    }
  }

  function sendDestinationToEvaluator(destId) {
    var d = state.destMap[destId];
    if (!d) return;
    var opt = getActiveOption(d, state.filters.cabin);
    state.evaluator.cash = Number(d.liveCash.lowTotal) || 0;
    state.evaluator.points = Number(opt.pts) || 0;
    state.evaluator.taxes = Number(opt.taxes) || 0;
    state.evaluator.bonus = 0;
    state.evaluator.activePreset = null;

    closeModal('detail-modal');
    syncEvaluatorInputs();
    renderEvaluatorPresets();
    renderEvaluator();

    openToolkitDrawer('drawer-evaluator', true);
  }

  function initEvaluatorControls() {
    var presetsWrap = document.getElementById('eval-presets');
    if (presetsWrap) {
      presetsWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-eval-preset]');
        if (!btn) return;
        applyEvaluatorPreset(btn.getAttribute('data-eval-preset'));
      });
    }

    var fieldMap = [
      ['eval-cash', 'cash', 50000],
      ['eval-points', 'points', 2000000],
      ['eval-taxes', 'taxes', 10000]
    ];
    for (var i = 0; i < fieldMap.length; i++) {
      (function (id, key, maxVal) {
        var input = document.getElementById(id);
        if (!input) return;
        input.addEventListener('input', function () {
          state.evaluator[key] = Math.max(0, Math.min(maxVal, parseInt(input.value, 10) || 0));
          state.evaluator.activePreset = null;
          renderEvaluatorPresets();
          renderEvaluator();
        });
      })(fieldMap[i][0], fieldMap[i][1], fieldMap[i][2]);
    }

    var bonusWrap = document.getElementById('eval-bonus-pills');
    if (bonusWrap) {
      bonusWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-eval-bonus]');
        if (!btn) return;
        state.evaluator.bonus = parseInt(btn.getAttribute('data-eval-bonus'), 10) || 0;
        state.evaluator.activePreset = null;
        syncPillGroup('#eval-bonus-pills', 'data-eval-bonus', String(state.evaluator.bonus));
        renderEvaluatorPresets();
        renderEvaluator();
      });
    }
  }

  /* ── Toolkit Drawer 3: Seasonality Heatmap ───────────────── */

  function selectHeatmapCell(destId, month) {
    var d = state.destMap[destId];
    if (!d) return;
    var info = (d.months && d.months[month]) || { status: 'caution', tip: '' };
    state.heatmapSelection = { destId: destId, month: month };

    var readout = document.getElementById('heatmap-readout');
    if (readout) {
      readout.innerHTML =
        '<div class="heatmap-readout-text">' +
          '<span class="badge ' + monthStatusClass(info.status, 'hm') + '">' + esc(monthStatusLabel(info.status)) + '</span> ' +
          '<strong>' + esc(d.name) + ' &mdash; ' + esc(month) + ' 2027:</strong> ' + esc(info.tip) +
        '</div>' +
        '<div class="heatmap-readout-actions">' +
          '<button type="button" class="btn btn-primary btn-sm" data-open-dest="' + esc(d.id) + '">Open Playbook &rarr;</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-hm-filter-month="' + esc(month) + '">Filter Explorer to ' + esc(month) + '</button>' +
        '</div>';
    }

    var wrap = document.getElementById('heatmap-wrap');
    if (wrap) {
      var prev = wrap.querySelectorAll('.hm-cell-btn.is-selected');
      for (var i = 0; i < prev.length; i++) {
        prev[i].classList.remove('is-selected');
        prev[i].setAttribute('aria-pressed', 'false');
      }
      var target = wrap.querySelector('.hm-cell-btn[data-hm-dest="' + destId + '"][data-hm-month="' + month + '"]');
      if (target) {
        target.classList.add('is-selected');
        target.setAttribute('aria-pressed', 'true');
      }
    }
  }

  function filterExplorerToMonth(month) {
    state.filters.month = month;
    syncPillGroup('#month-pills', 'data-month', month);
    syncUrlState();
    renderExplorer();
    var explorer = document.getElementById('explorer');
    if (explorer) {
      explorer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderHeatmap() {
    var wrap = document.getElementById('heatmap-wrap');
    if (!wrap || !state.data) return;

    var scopeDests = getScopeDestinations();
    var monthHeaders = MONTHS.map(function (m) {
      return (
        '<th>' +
          '<button type="button" data-hm-month-header="' + esc(m) + '" title="Filter Explorer to ' + esc(m) + '">' + esc(m) + '</button>' +
        '</th>'
      );
    }).join('');

    var rows = scopeDests.map(function (d) {
      var cells = MONTHS.map(function (m) {
        var info = (d.months && d.months[m]) || { status: 'caution', tip: '' };
        var cls = monthStatusClass(info.status, 'hm');
        var isSel = state.heatmapSelection.destId === d.id && state.heatmapSelection.month === m;
        return (
          '<td class="hm-cell ' + cls + '">' +
            '<button type="button" class="hm-cell-btn' + (isSel ? ' is-selected' : '') + '" data-hm-dest="' + esc(d.id) + '" data-hm-month="' + esc(m) + '" aria-pressed="' + String(isSel) + '" aria-label="' + esc(d.name + ' in ' + m + ': ' + monthStatusLabel(info.status)) + '" title="' + esc(d.name + ' \u2014 ' + m + ' (' + monthStatusLabel(info.status) + '): ' + info.tip) + '">' +
              esc(monthStatusShort(info.status)) +
            '</button>' +
          '</td>'
        );
      }).join('');

      return (
        '<tr>' +
          '<th scope="row" class="hm-dest">' +
            '<button type="button" data-open-dest="' + esc(d.id) + '" aria-label="Open playbook for ' + esc(d.name) + '">' +
              '#' + esc(d.rank) + ' ' + esc(d.name) +
              (isDestinationFavorite(d.id) ? ' &#9733;' : '') +
            '</button>' +
          '</th>' +
          cells +
        '</tr>'
      );
    }).join('');

    wrap.innerHTML = (
      '<table class="heatmap-table">' +
        '<thead><tr><th>Destination</th>' + monthHeaders + '</tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>'
    );

    if (!wrap.dataset.hmBound) {
      wrap.dataset.hmBound = '1';
      wrap.addEventListener('click', function (e) {
        var mHeader = e.target.closest('[data-hm-month-header]');
        if (mHeader) {
          e.stopPropagation();
          filterExplorerToMonth(mHeader.getAttribute('data-hm-month-header'));
          return;
        }
        var cellBtn = e.target.closest('.hm-cell-btn');
        if (cellBtn) {
          e.stopPropagation();
          selectHeatmapCell(cellBtn.getAttribute('data-hm-dest'), cellBtn.getAttribute('data-hm-month'));
        }
      });

      var readout = document.getElementById('heatmap-readout');
      if (readout) {
        readout.addEventListener('click', function (e) {
          var fm = e.target.closest('[data-hm-filter-month]');
          if (fm) {
            filterExplorerToMonth(fm.getAttribute('data-hm-filter-month'));
          }
        });
      }
    }

    var hasSelInScope = scopeDests.some(function (d) {
      return d.id === state.heatmapSelection.destId;
    });
    if ((!state.heatmapSelection.destId || !hasSelInScope) && scopeDests.length > 0) {
      var firstDest = scopeDests[0];
      var peakM = MONTHS.find(function (m) {
        return firstDest.months && firstDest.months[m] && firstDest.months[m].status === 'peak-value';
      }) || 'May';
      selectHeatmapCell(firstDest.id, peakM);
    }
  }

  /* ── Toolkit Drawer 4: Free & 5k Airline Stopover Hacks ──── */

  function renderStopovers() {
    var grid = document.getElementById('stopover-grid');
    if (!grid || !state.data) return;
    var all = state.data.stopoverHacks || [];
    var badgeStop = document.getElementById('badge-stopover-count');
    if (badgeStop) badgeStop.textContent = all.length + ' Verified Hacks';

    var list = all.filter(function (s) {
      return state.stopoverType === 'all' || s.type === state.stopoverType;
    });

    if (list.length === 0) {
      grid.innerHTML = '<div class="empty-state"><h3>No stopover hacks in this category</h3></div>';
      return;
    }

    grid.innerHTML = list.map(function (hack) {
      var badgeCls = STOPOVER_BADGE_CLASS[hack.type] || 'badge-biz';
      var chips = (hack.relatedDestIds || []).map(function (id) {
        var d = state.destMap[id];
        if (!d) return '';
        return '<button type="button" class="pill" data-open-dest="' + esc(id) + '">' + esc(d.name) + '</button>';
      }).join('');

      return (
        '<article class="stopover-card" data-type="' + esc(hack.type) + '">' +
          '<div class="card-meta-row">' +
            '<small>' + esc(hack.airline) + '</small>' +
            '<span class="badge ' + badgeCls + '">' + esc(hack.typeBadge) + '</span>' +
          '</div>' +
          '<h3>' + esc(hack.title) + '</h3>' +
          '<div class="route-diagram" aria-label="Example route ' + esc(hack.origin) + ' to ' + esc(hack.stopHub) + ' (' + esc(hack.stopLabel) + ') to ' + esc(hack.onward) + '">' +
            '<span class="route-node">' + esc(hack.origin) + '</span>' +
            '<span class="route-line" aria-hidden="true"></span>' +
            '<span class="route-node route-stop">' + esc(hack.stopHub) + ' <em>' + esc(hack.stopLabel) + '</em></span>' +
            '<span class="route-line" aria-hidden="true"></span>' +
            '<span class="route-node">' + esc(hack.onward) + '</span>' +
          '</div>' +
          '<p class="stopover-cost">' + esc(hack.costSummary) + '</p>' +
          '<ul class="stopover-rules">' + (hack.rules || []).map(function (r) {
            return '<li>' + esc(r) + '</li>';
          }).join('') + '</ul>' +
          '<div class="stopover-related">' +
            '<div class="stopover-related-chips">' + chips + '</div>' +
            (hack.url ? '<a class="btn btn-ghost btn-sm" href="' + esc(hack.url) + '" target="_blank" rel="noopener noreferrer">' + esc(hack.linkLabel || 'Program Rules') + ' &nearr;</a>' : '') +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function initStopoverControls() {
    var filterWrap = document.getElementById('stopover-filter-pills');
    if (!filterWrap) return;
    filterWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-stopover-type]');
      if (!btn) return;
      state.stopoverType = btn.getAttribute('data-stopover-type');
      syncPillGroup('#stopover-filter-pills', 'data-stopover-type', state.stopoverType);
      renderStopovers();
    });
  }

  /* ── Toolkit Drawer 5: Action Checklist & Scratchpad ─────── */

  function loadChecklist() {
    var raw = safeStorageGet(STORAGE_CHECKLIST);
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.checklistDone = parsed;
        }
      } catch (e) {}
    }
    var notes = safeStorageGet(STORAGE_NOTES);
    if (typeof notes === 'string') {
      state.notesText = notes;
    }
  }

  function saveChecklist() {
    safeStorageSet(STORAGE_CHECKLIST, JSON.stringify(state.checklistDone));
  }

  function renderChecklist(refocusId) {
    var wrap = document.getElementById('checklist-wrap');
    if (!wrap || !state.data || !state.data.checklist) return;

    var items = state.data.checklist;
    var total = items.length;
    var doneCount = items.filter(function (it) { return Boolean(state.checklistDone[it.id]); }).length;
    var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

    var badgeCheck = document.getElementById('badge-checklist-count');
    if (badgeCheck) {
      badgeCheck.textContent = doneCount + ' / ' + total + ' Done';
      badgeCheck.className = 'badge ' + (doneCount === total && total > 0 ? 'badge-points' : 'badge-fx-neutral');
    }

    var phases = [];
    var phaseMap = Object.create(null);
    items.forEach(function (it) {
      if (!phaseMap[it.phase]) {
        phaseMap[it.phase] = [];
        phases.push(it.phase);
      }
      phaseMap[it.phase].push(it);
    });

    var groupsHtml = phases.map(function (phaseName) {
      var groupItems = phaseMap[phaseName].map(function (it) {
        var checked = Boolean(state.checklistDone[it.id]);
        return (
          '<label class="check-item' + (checked ? ' is-done' : '') + '">' +
            '<input type="checkbox" data-check-id="' + esc(it.id) + '"' + (checked ? ' checked' : '') + '>' +
            '<div>' +
              '<div class="check-item-head">' +
                '<strong>' + esc(it.title) + '</strong>' +
                (it.urgent ? '<span class="badge badge-urgent">Urgent</span>' : '') +
              '</div>' +
              '<p>' + esc(it.detail) + '</p>' +
            '</div>' +
          '</label>'
        );
      }).join('');

      return (
        '<div class="checklist-group">' +
          '<h3>' + esc(phaseName) + '</h3>' +
          groupItems +
        '</div>'
      );
    }).join('');

    var clearLabel = state.checklistClearArmed ? 'Confirm Clear?' : 'Clear Progress';

    wrap.innerHTML = (
      '<div class="checklist-progress">' +
        '<div class="card-meta-row">' +
          '<strong>' + doneCount + ' / ' + total + ' completed (' + pct + '%)</strong>' +
          (doneCount > 0 ? '<button type="button" id="checklist-clear-btn" class="btn btn-ghost btn-sm">' + esc(clearLabel) + '</button>' : '') +
        '</div>' +
        '<div class="progress-bar" role="progressbar" aria-valuenow="' + doneCount + '" aria-valuemin="0" aria-valuemax="' + total + '">' +
          '<div class="progress-fill" style="width: ' + pct + '%"></div>' +
        '</div>' +
      '</div>' +
      groupsHtml +
      '<div class="checklist-notes">' +
        '<div class="checklist-notes-head">' +
          '<label for="checklist-notes">Personal 2027 Trip Planning Notes</label>' +
          '<span id="checklist-notes-status" class="checklist-notes-status">' + (state.notesText ? 'Saved locally in this browser' : 'Auto-saves to browser localStorage') + '</span>' +
        '</div>' +
        '<textarea id="checklist-notes" placeholder="Jot down target flight numbers, award hold deadlines, or hotel shortlists (stays private on this device)...">' + esc(state.notesText) + '</textarea>' +
      '</div>'
    );

    if (!wrap.dataset.bound) {
      wrap.dataset.bound = '1';
      wrap.addEventListener('change', function (e) {
        var cb = e.target.closest('[data-check-id]');
        if (!cb) return;
        var id = cb.getAttribute('data-check-id');
        state.checklistDone[id] = cb.checked;
        state.checklistClearArmed = false;
        saveChecklist();
        renderChecklist(id);
      });

      wrap.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'checklist-notes') {
          state.notesText = e.target.value;
          safeStorageSet(STORAGE_NOTES, state.notesText);
          var st = document.getElementById('checklist-notes-status');
          if (st) st.textContent = 'Saved just now';
        }
      });

      wrap.addEventListener('click', function (e) {
        var clearBtn = e.target.closest('#checklist-clear-btn');
        if (!clearBtn) return;
        if (!state.checklistClearArmed) {
          state.checklistClearArmed = true;
          clearBtn.textContent = 'Confirm Clear?';
          if (state.checklistClearTimer) window.clearTimeout(state.checklistClearTimer);
          state.checklistClearTimer = window.setTimeout(function () {
            state.checklistClearArmed = false;
            var btn = document.getElementById('checklist-clear-btn');
            if (btn) btn.textContent = 'Clear Progress';
          }, 4000);
          return;
        }
        if (state.checklistClearTimer) window.clearTimeout(state.checklistClearTimer);
        state.checklistClearArmed = false;
        state.checklistDone = Object.create(null);
        saveChecklist();
        renderChecklist();
      });
    }

    if (refocusId) {
      var targetCb = wrap.querySelector('[data-check-id="' + refocusId + '"]');
      if (targetCb) targetCb.focus({ preventScroll: true });
    }
  }

  /* ── Error Fallback & Bootstrap ──────────────────────────── */

  function showLoadError(err) {
    var box = document.getElementById('app-error');
    var grid = document.getElementById('dest-grid');
    var msg = err && err.message ? err.message : 'Unable to fetch travel/data.json';
    var html = (
      '<div class="empty-state">' +
        '<h3>Could not load 2027 travel dataset</h3>' +
        '<p>Please reload the page or serve via HTTP (local <code>file://</code> blocks <code>fetch()</code>). Details: ' + esc(msg) + '</p>' +
      '</div>'
    );
    if (box) {
      box.hidden = false;
      box.innerHTML = html;
    }
    if (grid) {
      grid.innerHTML = html;
    }
  }

  function initPrintButton() {
    var btn = document.getElementById('print-guide-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      window.print();
    });
  }

  function bootstrap() {
    initThemeToggle();
    initViewSwitcher();
    initScrollSpy();
    initEvaluatorControls();
    initExplorerControls();
    initStopoverControls();
    initCompareControls();
    initModalsAndDelegation();
    initPrintButton();
    loadChecklist();

    window.addEventListener('hashchange', function () {
      openDrawerForHash(window.location.hash, false);
    });

    fetch('travel/data.json?v=7')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.data = data;
        state.destMap = Object.create(null);
        (data.destinations || []).forEach(function (d) {
          state.destMap[d.id] = d;
        });

        loadFavorites();
        var initialDestId = hydrateStateFromUrl();
        renderHero();

        if (data.evaluatorPresets && data.evaluatorPresets.length > 0) {
          applyEvaluatorPreset(data.evaluatorPresets[0].id);
        } else {
          syncEvaluatorInputs();
          renderEvaluator();
        }

        renderSpotlight();
        renderExplorer();
        renderStopovers();
        renderCompareDock();
        renderHeatmap();
        renderIntelHub();
        renderChecklist();

        if (window.location.hash) {
          openDrawerForHash(window.location.hash, false);
        }

        if (initialDestId && state.destMap[initialDestId]) {
          renderDetailModal(initialDestId);
          openModal('detail-modal', null, initialDestId);
        }
      })
      .catch(function (err) {
        showLoadError(err);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
