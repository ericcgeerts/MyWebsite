(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var STORAGE_WALLET = 'travel-wallet-v1';
  var STORAGE_CHECKLIST = 'travel-checklist-v1';
  var STORAGE_FAVORITES = 'travel-favorites-v1';
  var STORAGE_NOTES = 'travel-notes-v2';

  var MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MAX_COMPARE = 3;
  var CLOSE_THRESHOLD = 35000;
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
    { key: 'no-login', label: 'Tier 1 \u2014 Zero-Login Fast Scanners' },
    { key: 'free-login', label: 'Tier 2 \u2014 Free Account Power Tools' },
    { key: 'paid-sniper', label: 'Tier 3 \u2014 Optional 1-Month Sniper Burst' }
  ];

  var state = {
    data: null,
    destMap: Object.create(null),
    wallet: {
      ur: 110000,
      c1: 110000,
      mr: 25000,
      aeroplan: 70000,
      rioReserve: true,
      springEarn: true,
      useVxCredit: false
    },
    filters: {
      search: '',
      strategy: 'all',
      region: 'all',
      month: 'all',
      cabin: 'economy',
      coveredOnly: false,
      sort: 'rank'
    },
    evaluator: {
      cash: 1515,
      points: 52000,
      taxes: 240,
      bonus: 0,
      useVx: true,
      activePreset: null
    },
    combo: {
      activePreset: null,
      tagline: '',
      trip1: { destId: 'spain', mode: 'business', bonus: 20 },
      trip2: { destId: 'banff', mode: 'economy', bonus: 0 }
    },
    stopoverType: 'all',
    heatmapSelection: { destId: null, month: null },
    favorites: Object.create(null),
    compareIds: [],
    checklistDone: Object.create(null),
    checklistClearArmed: false,
    checklistClearTimer: null,
    notesText: '',
    activeIntelTab: 'bonuses',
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

  /* ── URL State Sync ──────────────────────────────────────── */

  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      var params = new URLSearchParams();
      var f = state.filters;
      if (f.cabin && f.cabin !== 'economy') params.set('cabin', f.cabin);
      if (f.strategy && f.strategy !== 'all') params.set('strategy', f.strategy);
      if (f.region && f.region !== 'all') params.set('region', f.region);
      if (f.month && f.month !== 'all') params.set('month', f.month);
      if (f.sort && f.sort !== 'rank') params.set('sort', f.sort);
      if (f.coveredOnly) params.set('covered', '1');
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
      var cabin = params.get('cabin');
      if (cabin === 'economy' || cabin === 'business') {
        state.filters.cabin = cabin;
        syncPillGroup('.cabin-switch', 'data-cabin', cabin);
      }

      var strategy = params.get('strategy');
      var validStrategies = ['all', 'points-win', 'business-steal', 'aeroplan-15', 'cash-flip', 'favorites'];
      if (strategy && validStrategies.indexOf(strategy) !== -1) {
        state.filters.strategy = strategy;
        syncPillGroup('#strategy-pills', 'data-strategy', strategy);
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

      if (params.get('covered') === '1') {
        state.filters.coveredOnly = true;
        var covBtn = document.getElementById('filter-covered');
        if (covBtn) {
          covBtn.classList.add('is-active');
          covBtn.setAttribute('aria-pressed', 'true');
        }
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
      var activeLink = linkById[id];
      if (activeLink && nav.scrollWidth > nav.clientWidth) {
        var targetLeft = activeLink.offsetLeft - (nav.clientWidth / 2) + (activeLink.offsetWidth / 2);
        nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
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
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });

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

  /* ── Wallet & Currency-Aware Affordability Engine ────────── */

  function getDefaultWallet() {
    var dw = (state.data && state.data.defaultWallet) || {};
    var toggles = dw.toggles || {};
    return {
      ur: Number(dw.ur) || 110000,
      c1: Number(dw.c1) || 110000,
      mr: Number(dw.mr) || 25000,
      aeroplan: Number(dw.aeroplan) || 70000,
      rioReserve: toggles.rioReserve ? Boolean(toggles.rioReserve.defaultOn) : true,
      springEarn: toggles.springEarn ? Boolean(toggles.springEarn.defaultOn) : true,
      useVxCredit: false
    };
  }

  function loadWallet() {
    var defaults = getDefaultWallet();
    var raw = safeStorageGet(STORAGE_WALLET);
    if (!raw) {
      state.wallet = defaults;
      return;
    }
    try {
      var parsed = JSON.parse(raw);
      state.wallet = {
        ur: Math.max(0, Number(parsed.ur != null ? parsed.ur : defaults.ur) || 0),
        c1: Math.max(0, Number(parsed.c1 != null ? parsed.c1 : defaults.c1) || 0),
        mr: Math.max(0, Number(parsed.mr != null ? parsed.mr : defaults.mr) || 0),
        aeroplan: Math.max(0, Number(parsed.aeroplan != null ? parsed.aeroplan : defaults.aeroplan) || 0),
        rioReserve: typeof parsed.rioReserve === 'boolean' ? parsed.rioReserve : defaults.rioReserve,
        springEarn: typeof parsed.springEarn === 'boolean' ? parsed.springEarn : defaults.springEarn,
        useVxCredit: typeof parsed.useVxCredit === 'boolean' ? parsed.useVxCredit : defaults.useVxCredit
      };
    } catch (e) {
      state.wallet = defaults;
    }
  }

  function saveWallet() {
    safeStorageSet(STORAGE_WALLET, JSON.stringify(state.wallet));
  }

  function computePools() {
    var dw = (state.data && state.data.defaultWallet) || {};
    var rioCost = Number(dw.rioReserveC1) || 78000;
    var springTotal = Number(dw.springEarnBank) || 72000;
    var springUr = (dw.toggles && dw.toggles.springEarn && Number(dw.toggles.springEarn.deltaUr)) || Math.round(springTotal / 2);
    var springC1 = (dw.toggles && dw.toggles.springEarn && Number(dw.toggles.springEarn.deltaC1)) || (springTotal - springUr);

    var w = state.wallet;
    var baseUr = Math.max(0, Number(w.ur) || 0);
    var baseC1 = Math.max(0, Number(w.c1) || 0);
    var baseMr = Math.max(0, Number(w.mr) || 0);
    var baseAero = Math.max(0, Number(w.aeroplan) || 0);

    var effUr = baseUr + (w.springEarn ? springUr : 0);
    var effC1 = Math.max(0, baseC1 - (w.rioReserve ? rioCost : 0)) + (w.springEarn ? springC1 : 0);
    var effMr = baseMr;
    var bankPool = baseUr + Math.max(0, baseC1 - (w.rioReserve ? rioCost : 0)) + baseMr + (w.springEarn ? springTotal : 0);
    var aeroplanPool = baseAero;
    var combinedPool = bankPool + aeroplanPool;
    var vxCredit = Number(dw.vxCredit) || 300;
    var acCredit = Number(dw.acCredit) || 100;

    return {
      ur: effUr,
      c1: effC1,
      mr: effMr,
      aeroplan: aeroplanPool,
      bankPool: bankPool,
      combinedPool: combinedPool,
      vxCredit: vxCredit,
      acCredit: acCredit,
      rioCost: rioCost,
      c1BelowRio: Boolean(w.rioReserve && baseC1 < rioCost)
    };
  }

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
          cabinLabel: 'Split J/Y (Full J: ' + fmtPtsShort(pts.business.pts) + ')',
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
          cabinLabel: 'Business / First',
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
        cabinLabel: 'Economy-Best (No J Sweet Spot)',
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
      cabinLabel: 'Economy Award',
      isSplit: false,
      isEconFallback: false
    };
  }

  /**
   * Currency-aware affordability check:
   * Sums ONLY eligible balances listed in option.bankSources.
   * Locked Aeroplan ONLY counts when 'aeroplan' is in bankSources.
   */
  function evaluateAffordability(option, pools) {
    var sources = Array.isArray(option.bankSources) && option.bankSources.length
      ? option.bankSources
      : ['ur', 'c1', 'mr'];

    var usesAeroplan = sources.indexOf('aeroplan') !== -1;
    var eligible = 0;
    var sourceNames = [];

    for (var i = 0; i < sources.length; i++) {
      var s = sources[i];
      if (s === 'aeroplan') eligible += pools.aeroplan;
      else if (s === 'ur') eligible += pools.ur;
      else if (s === 'c1') eligible += pools.c1;
      else if (s === 'mr') eligible += pools.mr;
      sourceNames.push(CURRENCY_LABELS[s] || s.toUpperCase());
    }

    var needed = Number(option.pts) || 0;
    var deficit = Math.max(0, needed - eligible);
    var sourceTag = sourceNames.join(' + ');
    var restrictedNote = (!usesAeroplan && sources.length < 3) ? (' ' + sourceTag) : '';

    if (deficit === 0) {
      return {
        status: 'yes',
        cls: 'afford-yes',
        label: 'Covered',
        deficit: 0,
        eligible: eligible,
        tooltip: 'Eligible pool ' + fmtNum(eligible) + ' (' + sourceTag + ') covers ' + fmtNum(needed) + ' pts'
      };
    }
    if (deficit <= CLOSE_THRESHOLD) {
      return {
        status: 'close',
        cls: 'afford-close',
        label: 'Close (+' + fmtPtsShort(deficit) + restrictedNote + ')',
        deficit: deficit,
        eligible: eligible,
        tooltip: 'Eligible pool ' + fmtNum(eligible) + ' (' + sourceTag + ') is ' + fmtNum(deficit) + ' pts short of ' + fmtNum(needed)
      };
    }
    return {
      status: 'no',
      cls: 'afford-no',
      label: 'Needs +' + fmtPtsShort(deficit) + restrictedNote,
      deficit: deficit,
      eligible: eligible,
      tooltip: 'Eligible pool ' + fmtNum(eligible) + ' (' + sourceTag + ') needs ' + fmtNum(deficit) + ' more pts for ' + fmtNum(needed)
    };
  }

  /**
   * Deterministic single-option drawdown helper for Playbook modal transparency.
   * Burns locked Aeroplan first if eligible, then largest eligible bank balances.
   */
  function describeSingleDrawdown(option, pools) {
    var sources = Array.isArray(option.bankSources) && option.bankSources.length
      ? option.bankSources
      : ['ur', 'c1', 'mr'];
    var rem = { ur: pools.ur, c1: pools.c1, mr: pools.mr, aeroplan: pools.aeroplan };
    var need = Number(option.pts) || 0;
    var drawParts = [];

    if (sources.indexOf('aeroplan') !== -1 && rem.aeroplan > 0 && need > 0) {
      var takeAp = Math.min(rem.aeroplan, need);
      rem.aeroplan -= takeAp;
      need -= takeAp;
      drawParts.push(fmtPtsShort(takeAp) + ' Locked AP');
    }

    var bankSources = sources.filter(function (s) { return s !== 'aeroplan'; });
    bankSources.sort(function (a, b) { return (rem[b] || 0) - (rem[a] || 0); });
    for (var i = 0; i < bankSources.length && need > 0; i++) {
      var key = bankSources[i];
      var avail = rem[key] || 0;
      if (avail <= 0) continue;
      var take = Math.min(avail, need);
      rem[key] -= take;
      need -= take;
      drawParts.push(fmtPtsShort(take) + ' ' + CURRENCY_LABELS[key]);
    }

    if (need > 0) {
      var eligTag = sources.map(function (s) { return CURRENCY_LABELS[s] || s; }).join(' + ');
      return 'Short ' + fmtNum(need) + ' pts across eligible sources (' + eligTag + ').';
    }
    return 'Suggested draw: ' + drawParts.join(' + ') + ' \u2192 leaves ' +
      fmtPtsShort(rem.ur) + ' UR \u00b7 ' + fmtPtsShort(rem.c1) + ' C1 \u00b7 ' + fmtPtsShort(rem.mr) + ' MR \u00b7 ' + fmtPtsShort(rem.aeroplan) + ' AP.';
  }

  function getLiveCashView(dest, pools) {
    var low = Number(dest.liveCash.lowTotal) || 0;
    if (state.wallet.useVxCredit) {
      var netLow = Math.max(0, low - pools.vxCredit);
      return {
        headline: fmtUsd(netLow) + ' net',
        note: 'Raw ' + fmtUsd(low) + ' \u2212 $' + pools.vxCredit + ' VX \u00b7 ' + dest.liveCash.windowLabel,
        netLow: netLow,
        rawLow: low
      };
    }
    return {
      headline: fmtUsd(low),
      note: dest.liveCash.display,
      netLow: low,
      rawLow: low
    };
  }

  function syncWalletUI() {
    var w = state.wallet;
    var pools = computePools();

    var inputs = [
      ['input-ur', w.ur],
      ['input-c1', w.c1],
      ['input-mr', w.mr],
      ['input-aeroplan', w.aeroplan]
    ];
    for (var i = 0; i < inputs.length; i++) {
      var el = document.getElementById(inputs[i][0]);
      if (el && document.activeElement !== el) {
        el.value = String(inputs[i][1]);
      }
    }

    var warnEl = document.getElementById('c1-reserve-warn');
    if (warnEl) {
      if (pools.c1BelowRio) {
        warnEl.hidden = false;
        warnEl.textContent = 'C1 balance is below the ' + fmtPtsShort(pools.rioCost) + ' Rio reserve (pre-earn C1 clamped to 0).';
      } else {
        warnEl.hidden = true;
        warnEl.textContent = '';
      }
    }

    var togglePairs = [
      ['toggle-rio-reserve', 'chip-rio-reserve', w.rioReserve],
      ['toggle-spring-earn', 'chip-spring-earn', w.springEarn],
      ['toggle-vx-credit', 'chip-vx-credit', w.useVxCredit]
    ];
    for (var j = 0; j < togglePairs.length; j++) {
      var cb = document.getElementById(togglePairs[j][0]);
      var chip = document.getElementById(togglePairs[j][1]);
      if (cb) cb.checked = togglePairs[j][2];
      if (chip) chip.classList.toggle('is-active', togglePairs[j][2]);
    }

    var elBank = document.getElementById('pool-bank');
    var elBankSub = document.getElementById('pool-bank-breakdown');
    var elAero = document.getElementById('pool-aeroplan');
    var elTotal = document.getElementById('pool-total');
    var elCovCount = document.getElementById('pool-covered-count');
    var elCovLabel = document.getElementById('pool-covered-label');
    var elCovSub = document.getElementById('pool-covered-sub');

    if (elBank) elBank.textContent = fmtNum(pools.bankPool);
    if (elBankSub) {
      elBankSub.textContent = 'UR ' + fmtPtsShort(pools.ur) + ' \u00b7 C1 ' + fmtPtsShort(pools.c1) + ' \u00b7 MR ' + fmtPtsShort(pools.mr);
    }
    if (elAero) elAero.textContent = fmtNum(pools.aeroplan);
    if (elTotal) elTotal.textContent = fmtNum(pools.combinedPool);

    var vxPill = document.getElementById('credit-pill-vx');
    var acPill = document.getElementById('credit-pill-ac');
    if (vxPill) vxPill.textContent = fmtUsd(pools.vxCredit) + ' Venture X Travel Credit (Resets Mar 2027)';
    if (acPill) {
      var halfAc = Math.round(pools.acCredit / 2);
      acPill.textContent = fmtUsd(halfAc) + ' H1 + ' + fmtUsd(halfAc) + ' H2 Chase Aeroplan AC Credits (' + fmtUsd(pools.acCredit) + '/yr)';
    }

    if (state.data && state.data.destinations) {
      var covered = 0;
      var close = 0;
      var dests = state.data.destinations;
      for (var k = 0; k < dests.length; k++) {
        var opt = getActiveOption(dests[k], state.filters.cabin);
        var aff = evaluateAffordability(opt, pools);
        if (aff.status === 'yes') covered++;
        else if (aff.status === 'close') close++;
      }
      if (elCovLabel) {
        elCovLabel.textContent = 'Covered (' + (state.filters.cabin === 'business' ? 'Business / Split' : 'Economy') + ')';
      }
      if (elCovCount) elCovCount.textContent = covered + ' / ' + dests.length;
      if (elCovSub) {
        elCovSub.textContent = close > 0 ? (close + ' more within 35k pts') : 'Currency-aware check active';
      }
    }
  }

  function renderCardPerks() {
    var container = document.getElementById('card-perks-strip');
    if (!container || !state.data || !state.data.defaultWallet) return;
    var perks = state.data.defaultWallet.cardPerks || [];
    container.innerHTML = perks.map(function (p) {
      return '<div class="perk-pill"><strong>' + esc(p.name) + '</strong><span>' + esc(p.tag) + '</span></div>';
    }).join('');
  }

  function applyWalletScenario(scenario) {
    var def = getDefaultWallet();
    if (scenario === 'baseline') {
      state.wallet = def;
    } else if (scenario === 'amex-upside') {
      state.wallet = {
        ur: def.ur,
        c1: def.c1,
        mr: def.mr + 80000,
        aeroplan: def.aeroplan,
        rioReserve: def.rioReserve,
        springEarn: def.springEarn,
        useVxCredit: state.wallet.useVxCredit
      };
    } else if (scenario === 'no-rio') {
      state.wallet.rioReserve = false;
    }
    var btns = document.querySelectorAll('[data-wallet-scenario]');
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute('data-wallet-scenario') === scenario;
      btns[i].classList.toggle('is-active', active);
      btns[i].setAttribute('aria-pressed', String(active));
    }
    saveWallet();
    onWalletChanged();
  }

  function initWalletControls() {
    var inputIds = ['input-ur', 'input-c1', 'input-mr', 'input-aeroplan'];
    for (var i = 0; i < inputIds.length; i++) {
      var el = document.getElementById(inputIds[i]);
      if (!el) continue;
      el.addEventListener('input', function (e) {
        var key = e.target.getAttribute('data-wallet-key');
        var val = Math.max(0, Math.min(5000000, parseInt(e.target.value, 10) || 0));
        state.wallet[key] = val;
        clearActiveScenarioPills();
        saveWallet();
        onWalletChanged();
      });
    }

    var toggleMap = [
      ['toggle-rio-reserve', 'rioReserve'],
      ['toggle-spring-earn', 'springEarn'],
      ['toggle-vx-credit', 'useVxCredit']
    ];
    for (var j = 0; j < toggleMap.length; j++) {
      (function (id, key) {
        var cb = document.getElementById(id);
        if (!cb) return;
        cb.addEventListener('change', function () {
          state.wallet[key] = cb.checked;
          clearActiveScenarioPills();
          saveWallet();
          onWalletChanged();
        });
      })(toggleMap[j][0], toggleMap[j][1]);
    }

    var scenBtns = document.querySelectorAll('[data-wallet-scenario]');
    for (var s = 0; s < scenBtns.length; s++) {
      scenBtns[s].addEventListener('click', function (e) {
        applyWalletScenario(e.currentTarget.getAttribute('data-wallet-scenario'));
      });
    }

    var resetBtn = document.getElementById('wallet-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.wallet = getDefaultWallet();
        clearActiveScenarioPills();
        saveWallet();
        onWalletChanged();
      });
    }
  }

  function clearActiveScenarioPills() {
    var btns = document.querySelectorAll('[data-wallet-scenario]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.remove('is-active');
      btns[i].setAttribute('aria-pressed', 'false');
    }
  }

  function onWalletChanged() {
    syncWalletUI();
    renderSpotlight();
    renderComboPlanner();
    renderExplorer();
    if (!document.getElementById('compare-modal').hidden) {
      renderCompareModalContent();
    }
    if (state.openDetailId && !document.getElementById('detail-modal').hidden) {
      renderDetailModal(state.openDetailId);
    }
  }

  /* ── Hero & Spotlight ────────────────────────────────────── */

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
    var elCount = document.getElementById('hero-stat-count');
    var elKicker = document.getElementById('explorer-kicker');
    var elAllBtn = document.getElementById('strategy-all-btn');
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
    if (elCount) elCount.textContent = String(totalDests);
    if (elKicker) elKicker.textContent = totalDests + ' Global Destinations';
    if (elAllBtn) elAllBtn.textContent = 'All ' + totalDests;
    if (elFooter && meta.routingRule) {
      elFooter.textContent = (meta.title || '2027 Travel Guide') + ' \u00b7 ' + totalDests + ' Destinations \u00b7 Updated ' + (meta.updated || '2026-12-31') + ' \u00b7 ' + meta.routingRule + '.';
    }
  }

  function renderSpotlight() {
    var grid = document.getElementById('spotlight-grid');
    if (!grid || !state.data) return;
    var plays = state.data.topPlays || [];
    var pools = computePools();

    grid.innerHTML = plays.map(function (play) {
      var dest = state.destMap[play.id];
      var affordHtml = '';
      if (dest) {
        if (play.category === 'cash-flip') {
          affordHtml = '<span class="spotlight-afford afford-pill afford-yes">Cash + $300 VX</span>';
        } else {
          var cabin = play.category === 'business-steal' ? 'business' : 'economy';
          var opt = getActiveOption(dest, cabin);
          var aff = evaluateAffordability(opt, pools);
          affordHtml = '<span class="spotlight-afford afford-pill ' + aff.cls + '" title="' + esc(aff.tooltip) + '">' + esc(aff.label) + '</span>';
        }
      }

      return (
        '<article class="spotlight-card" data-category="' + esc(play.category) + '" role="button" tabindex="0" data-open-dest="' + esc(play.id) + '" aria-label="Open playbook for ' + esc(play.title) + '">' +
          '<div class="spotlight-top">' +
            '<span class="spotlight-cat">' + esc(play.categoryLabel) + '</span>' +
            affordHtml +
          '</div>' +
          '<h3>' + esc(play.title) + '</h3>' +
          '<div class="spotlight-headline">' + esc(play.headline) + '</div>' +
          (play.bonusHeadline ? '<div class="spotlight-bonus">' + esc(play.bonusHeadline) + '</div>' : '') +
          '<p>' + esc(play.summary) + '</p>' +
          '<div class="spotlight-meta">' +
            '<span>' + esc(play.window) + '</span>' +
            '<strong>' + esc(play.cpp) + '</strong>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  /* ── Upgrade 1: Live Points vs. Cash / VX Deal Evaluator ─── */

  function renderEvaluatorPresets() {
    var wrap = document.getElementById('eval-presets');
    if (!wrap || !state.data) return;
    var presets = state.data.evaluatorPresets || [];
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
    state.evaluator.useVx = Boolean(found.useVx);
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
    var elVx = document.getElementById('eval-vx-toggle');
    var elVxChip = document.getElementById('eval-vx-chip');

    if (elCash && document.activeElement !== elCash) elCash.value = String(ev.cash);
    if (elPts && document.activeElement !== elPts) elPts.value = String(ev.points);
    if (elTax && document.activeElement !== elTax) elTax.value = String(ev.taxes);
    if (elVx) elVx.checked = ev.useVx;
    if (elVxChip) elVxChip.classList.toggle('is-active', ev.useVx);

    syncPillGroup('#eval-bonus-pills', 'data-eval-bonus', String(ev.bonus));
  }

  function renderEvaluator() {
    var ev = state.evaluator;
    var vxCredit = (state.data && state.data.defaultWallet && Number(state.data.defaultWallet.vxCredit)) || 300;

    var cash = Math.max(0, Number(ev.cash) || 0);
    var points = Math.max(0, Number(ev.points) || 0);
    var taxes = Math.max(0, Number(ev.taxes) || 0);
    var bonusPct = Math.max(0, Number(ev.bonus) || 0);
    var useVx = Boolean(ev.useVx);

    var effectivePts = bonusPct > 0 ? Math.ceil(points / (1 + bonusPct / 100)) : points;
    var ptsSavedByBonus = Math.max(0, points - effectivePts);
    var vxApplied = useVx ? Math.min(vxCredit, cash) : 0;
    var vxNetCash = Math.max(0, cash - vxApplied);
    var vxPortalMiles = Math.round(vxNetCash * 5);
    var eraserMiles = Math.round(vxNetCash * 100);

    var rawCpp = effectivePts > 0 ? ((cash - taxes) / effectivePts) * 100 : 0;
    var activeCash = useVx ? vxNetCash : cash;
    var activeCpp = effectivePts > 0 ? ((activeCash - taxes) / effectivePts) * 100 : 0;
    var netSavingsVsCash = activeCash - taxes;
    var eraserDiff = eraserMiles - effectivePts;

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
    var copyText = 'Enter a live 2-adult cash fare and award points quote to evaluate true cents per point.';

    if (effectivePts > 0 && cash > 0) {
      if (taxes >= activeCash) {
        verdictClass = 'verdict-trap';
        badgeClass = 'badge-fx-trap';
        badgeText = 'Avoid Points \u2014 Tax Trap!';
        copyText = 'Award taxes (' + fmtUsd(taxes) + ') equal or exceed your ' + (useVx ? 'VX net ' : '') + 'cash fare (' + fmtUsd(activeCash) + '). Pay cash via Capital One Travel (+' + fmtNum(vxPortalMiles) + ' C1 miles) instead of burning points!';
      } else if (activeCpp >= 1.8) {
        verdictClass = 'verdict-smash';
        badgeClass = 'badge-points';
        badgeText = '\u2605 Smash Points';
        copyText = 'Elite redemption at ' + activeCpp.toFixed(2) + '\u00a2/pt! Beats ' + (useVx ? 'VX net cash' : 'live cash') + ' by ' + fmtUsd(netSavingsVsCash) + ' and ' +
          (eraserDiff > 0 ? ('saves ' + fmtNum(eraserDiff) + ' miles vs. C1 Purchase Eraser.') : 'maximizes your transferable points.');
      } else if (activeCpp >= 1.3) {
        verdictClass = 'verdict-solid';
        badgeClass = 'badge-biz';
        badgeText = 'Solid Points Value';
        copyText = 'Respectable ' + activeCpp.toFixed(2) + '\u00a2/pt return (saves ' + fmtUsd(netSavingsVsCash) + ' cash). Good redemption to conserve cash, or pay cash if hoarding points for 2.5\u00a2+ Lie-Flat Business.';
      } else {
        verdictClass = 'verdict-cash';
        badgeClass = 'badge-cash';
        badgeText = 'Pay Cash / Use VX Credit';
        copyText = 'Below 1.3\u00a2/pt threshold (' + activeCpp.toFixed(2) + '\u00a2/pt). Pay ' + fmtUsd(vxNetCash) + ' net' + (useVx ? ' after $' + vxApplied + ' VX' : '') + ' (+' + fmtNum(vxPortalMiles) + ' C1 portal miles) and save transferable points for 2\u00a2\u20133.5\u00a2 plays.';
      }
    }

    if (banner) {
      banner.className = 'eval-verdict ' + verdictClass;
    }
    if (badge) {
      badge.className = 'badge ' + badgeClass;
      badge.textContent = badgeText;
    }
    if (rawNote) {
      rawNote.textContent = (effectivePts > 0 && cash > 0) ? ('Raw CPP (no VX): ' + rawCpp.toFixed(2) + '\u00a2/pt') : 'Raw CPP: \u2014';
    }
    if (cppMain) {
      cppMain.textContent = (effectivePts > 0 && cash > 0) ? (activeCpp.toFixed(2) + '\u00a2/pt') : '\u2014';
    }
    if (cppCap) {
      cppCap.textContent = useVx ? 'True CPP vs. VX Net Cash' : 'True CPP vs. Raw Cash';
    }
    if (fill) {
      var pct = (effectivePts > 0 && cash > 0) ? Math.max(0, Math.min(100, (activeCpp / 4.0) * 100)) : 0;
      fill.style.width = pct.toFixed(1) + '%';
    }
    if (copy) copy.textContent = copyText;

    var elPts = document.getElementById('eval-out-pts');
    var elPtsSub = document.getElementById('eval-out-pts-sub');
    var elTax = document.getElementById('eval-out-taxes');
    var elTaxSub = document.getElementById('eval-out-taxes-sub');
    var elVxCash = document.getElementById('eval-out-vx-cash');
    var elVxSub = document.getElementById('eval-out-vx-sub');
    var elEraser = document.getElementById('eval-out-eraser');
    var elEraserSub = document.getElementById('eval-out-eraser-sub');

    if (elPts) elPts.textContent = fmtNum(effectivePts);
    if (elPtsSub) {
      elPtsSub.textContent = bonusPct > 0
        ? ('+' + bonusPct + '% bonus saves ' + fmtNum(ptsSavedByBonus) + ' bank pts')
        : '0% bonus applied';
    }
    if (elTax) elTax.textContent = fmtUsd(taxes);
    if (elTaxSub) {
      elTaxSub.textContent = netSavingsVsCash >= 0
        ? ('Saves ' + fmtUsd(netSavingsVsCash) + ' vs ' + (useVx ? 'VX net' : 'raw') + ' cash')
        : ('Costs ' + fmtUsd(Math.abs(netSavingsVsCash)) + ' MORE than cash!');
    }
    if (elVxCash) elVxCash.textContent = fmtUsd(vxNetCash);
    if (elVxSub) {
      elVxSub.textContent = useVx
        ? (fmtUsd(cash) + ' \u2212 ' + fmtUsd(vxApplied) + ' VX \u00b7 +' + fmtNum(vxPortalMiles) + ' C1 (5x)')
        : ('No VX credit \u00b7 +' + fmtNum(vxPortalMiles) + ' C1 (5x portal)');
    }
    if (elEraser) elEraser.textContent = fmtNum(eraserMiles) + ' C1';
    if (elEraserSub) {
      elEraserSub.textContent = eraserDiff >= 0
        ? ('Points save ' + fmtNum(eraserDiff) + ' vs Eraser')
        : ('Eraser beats points by ' + fmtNum(Math.abs(eraserDiff)) + ' C1');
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
    state.evaluator.useVx = true;
    state.evaluator.activePreset = null;

    closeModal('detail-modal');
    syncEvaluatorInputs();
    renderEvaluatorPresets();
    renderEvaluator();

    var sec = document.getElementById('evaluator');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

    var vxToggle = document.getElementById('eval-vx-toggle');
    var vxChip = document.getElementById('eval-vx-chip');
    if (vxToggle) {
      vxToggle.addEventListener('change', function () {
        state.evaluator.useVx = vxToggle.checked;
        state.evaluator.activePreset = null;
        if (vxChip) vxChip.classList.toggle('is-active', vxToggle.checked);
        renderEvaluatorPresets();
        renderEvaluator();
      });
    }
  }

  /* ── Upgrade 2: Interactive 2-Trip 2027 Combo Planner ────── */

  function populateComboSelects() {
    if (!state.data || !state.data.destinations) return;
    var optionsHtml = state.data.destinations.map(function (d) {
      return '<option value="' + esc(d.id) + '">#' + esc(d.rank) + ' ' + esc(d.name) + ' (' + esc(d.airports.join('/')) + ')</option>';
    }).join('');
    var s1 = document.getElementById('combo-dest-1');
    var s2 = document.getElementById('combo-dest-2');
    if (s1) s1.innerHTML = optionsHtml;
    if (s2) s2.innerHTML = optionsHtml;
  }

  function renderComboPresets() {
    var wrap = document.getElementById('combo-presets');
    var tagEl = document.getElementById('combo-preset-tagline');
    if (!wrap || !state.data) return;
    var presets = state.data.comboPresets || [];
    wrap.innerHTML = presets.map(function (p) {
      var active = state.combo.activePreset === p.id;
      return '<button type="button" class="pill' + (active ? ' is-active' : '') + '" data-combo-preset="' + esc(p.id) + '" aria-pressed="' + String(active) + '">' + esc(p.label) + '</button>';
    }).join('');
    if (tagEl) {
      if (state.combo.tagline) {
        tagEl.hidden = false;
        tagEl.textContent = state.combo.tagline;
      } else {
        tagEl.hidden = true;
        tagEl.textContent = '';
      }
    }
  }

  function applyComboPreset(presetId) {
    var presets = (state.data && state.data.comboPresets) || [];
    var found = presets.find(function (p) { return p.id === presetId; });
    if (!found) return;
    state.combo.activePreset = found.id;
    state.combo.tagline = found.tagline || '';
    state.combo.trip1 = {
      destId: found.trip1.destId,
      mode: found.trip1.mode,
      bonus: Number(found.trip1.bonus) || 0
    };
    state.combo.trip2 = {
      destId: found.trip2.destId,
      mode: found.trip2.mode,
      bonus: Number(found.trip2.bonus) || 0
    };
    renderComboPresets();
    renderComboPlanner();
  }

  function buildComboTripSpec(tripCfg, slotNum) {
    var d = state.destMap[tripCfg.destId] || (state.data && state.data.destinations && state.data.destinations[0]);
    if (!d) return null;

    var mode = tripCfg.mode;
    if (mode === 'business' && !d.points.business) {
      mode = 'economy';
      tripCfg.mode = 'economy';
    }

    var acCashCarrier = (d.verdictType === 'aeroplan-15') || /\bair canada\b|\bac\b/i.test((d.liveCash && d.liveCash.carrierNote) || '');

    if (mode === 'cash') {
      return {
        slot: slotNum,
        dest: d,
        mode: 'cash',
        bonus: 0,
        basePts: 0,
        rawCash: Number(d.liveCash.lowTotal) || 0,
        taxes: 0,
        sources: [],
        bankSources: [],
        usesAeroplan: false,
        acEligible: acCashCarrier,
        acAlreadyNetted: false,
        label: 'Cash + VX (' + d.liveCash.windowLabel + ')'
      };
    }

    var opt = getActiveOption(d, mode === 'business' ? 'business' : 'economy');
    var sources = Array.isArray(opt.bankSources) ? opt.bankSources.slice() : ['ur', 'c1', 'mr'];
    var usesAp = sources.indexOf('aeroplan') !== -1;
    var acNetted = /after\s+\$?50|ac credit/i.test((opt.summary || '') + ' ' + (opt.bonusNote || ''));

    return {
      slot: slotNum,
      dest: d,
      mode: mode,
      bonus: Number(tripCfg.bonus) || 0,
      basePts: Number(opt.pts) || 0,
      rawCash: 0,
      taxes: Number(opt.taxes) || 0,
      sources: sources,
      bankSources: sources.filter(function (s) { return s !== 'aeroplan'; }),
      usesAeroplan: usesAp,
      acEligible: usesAp,
      acAlreadyNetted: acNetted,
      label: opt.cabinLabel + ' \u00b7 ' + opt.program
    };
  }

  function renderComboPlanner() {
    if (!state.data || !state.data.destinations) return;
    var pools = computePools();
    var spec1 = buildComboTripSpec(state.combo.trip1, 1);
    var spec2 = buildComboTripSpec(state.combo.trip2, 2);
    if (!spec1 || !spec2) return;

    var specs = [spec1, spec2];
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var num = sp.slot;
      var sel = document.getElementById('combo-dest-' + num);
      var win = document.getElementById('combo-1-window'.replace('1', String(num)));
      var bon = document.getElementById('combo-bonus-' + num);
      var modeGroup = document.getElementById('combo-mode-' + num);

      if (sel) sel.value = sp.dest.id;
      if (win) win.textContent = sp.dest.sweetSpotWindows;
      if (bon) {
        bon.value = String(sp.bonus);
        bon.disabled = sp.mode === 'cash';
      }
      if (modeGroup) {
        var mBtns = modeGroup.querySelectorAll('[data-mode]');
        for (var m = 0; m < mBtns.length; m++) {
          var mVal = mBtns[m].getAttribute('data-mode');
          var isBizDisabled = mVal === 'business' && !sp.dest.points.business;
          mBtns[m].disabled = isBizDisabled;
          var active = mVal === sp.mode;
          mBtns[m].classList.toggle('is-active', active);
          mBtns[m].setAttribute('aria-pressed', String(active));
        }
      }
    }

    // Smart Most-Restricted-First Currency Allocation
    var rem = { ur: pools.ur, c1: pools.c1, mr: pools.mr, aeroplan: pools.aeroplan };
    var used = { ur: 0, c1: 0, mr: 0, aeroplan: 0 };
    var tripResults = Object.create(null);
    var deficits = [];

    // Identify any exclusively required single-bank currency for the other trip
    var ordered = specs.slice().sort(function (a, b) {
      var aLen = a.mode === 'cash' ? 99 : a.bankSources.length;
      var bLen = b.mode === 'cash' ? 99 : b.bankSources.length;
      return (aLen - bLen) || (a.slot - b.slot);
    });

    for (var t = 0; t < ordered.length; t++) {
      var trip = ordered[t];
      var other = ordered[t === 0 ? 1 : 0];
      var otherExclusive = (other && other.mode !== 'cash' && other.bankSources.length === 1) ? other.bankSources[0] : null;

      var draw = { ur: 0, c1: 0, mr: 0, aeroplan: 0 };
      var shortPts = 0;
      var bankRequired = 0;

      if (trip.mode !== 'cash') {
        var lockedUsed = 0;
        if (trip.usesAeroplan && rem.aeroplan > 0) {
          lockedUsed = Math.min(rem.aeroplan, trip.basePts);
          rem.aeroplan -= lockedUsed;
          used.aeroplan += lockedUsed;
          draw.aeroplan = lockedUsed;
        }

        // Transfer bonus applies strictly to bank-transferred points, NEVER locked Aeroplan
        var progRem = Math.max(0, trip.basePts - lockedUsed);
        bankRequired = trip.bonus > 0 ? Math.ceil(progRem / (1 + trip.bonus / 100)) : progRem;
        var needBank = bankRequired;

        var candidates = trip.bankSources.slice();
        candidates.sort(function (a, b) {
          var aReserved = a === otherExclusive ? 1 : 0;
          var bReserved = b === otherExclusive ? 1 : 0;
          if (aReserved !== bReserved) return aReserved - bReserved;
          return (rem[b] || 0) - (rem[a] || 0);
        });

        for (var c = 0; c < candidates.length && needBank > 0; c++) {
          var bk = candidates[c];
          var avail = rem[bk] || 0;
          if (avail <= 0) continue;
          var take = Math.min(avail, needBank);
          rem[bk] -= take;
          used[bk] += take;
          draw[bk] += take;
          needBank -= take;
        }

        if (needBank > 0) {
          shortPts = needBank;
          var tag = trip.bankSources.map(function (k) { return CURRENCY_LABELS[k]; }).join('/');
          deficits.push({
            slot: trip.slot,
            name: trip.dest.name,
            pts: shortPts,
            tag: tag
          });
        }
      }

      tripResults[trip.slot] = {
        spec: trip,
        draw: draw,
        bankRequired: bankRequired,
        shortPts: shortPts
      };
    }

    // Auto-Applied Credits (Strict Anti-Double-Counting)
    var cashTripTotal = (spec1.mode === 'cash' ? spec1.rawCash : 0) + (spec2.mode === 'cash' ? spec2.rawCash : 0);
    var vxApplied = Math.min(pools.vxCredit, cashTripTotal);
    var halfAc = Math.round(pools.acCredit / 2);

    var acH1Applied = (spec1.acEligible && !spec1.acAlreadyNetted)
      ? Math.min(halfAc, spec1.mode === 'cash' ? spec1.rawCash : spec1.taxes)
      : 0;
    var acH2Applied = (spec2.acEligible && !spec2.acAlreadyNetted)
      ? Math.min(halfAc, spec2.mode === 'cash' ? spec2.rawCash : spec2.taxes)
      : 0;

    var rawOutlay = (spec1.mode === 'cash' ? spec1.rawCash : spec1.taxes) +
      (spec2.mode === 'cash' ? spec2.rawCash : spec2.taxes);
    var netCashOutlay = Math.max(0, rawOutlay - vxApplied - acH1Applied - acH2Applied);

    // Render per-trip summary boxes
    for (var s = 1; s <= 2; s++) {
      var res = tripResults[s];
      var sumEl = document.getElementById('combo-summary-' + s);
      if (!sumEl) continue;
      var tr = res.spec;
      if (tr.mode === 'cash') {
        sumEl.innerHTML =
          '<div><strong>' + esc(fmtUsd(tr.rawCash)) + ' raw cash</strong> &middot; ' + esc(tr.label) + '</div>' +
          '<div>0 points burned &mdash; preserves transferable stash' + (tr.acEligible ? ' (AC credit eligible)' : '') + '.</div>';
      } else {
        var drawChips = [];
        if (res.draw.aeroplan > 0) drawChips.push(fmtPtsShort(res.draw.aeroplan) + ' Locked AP');
        if (res.draw.ur > 0) drawChips.push(fmtPtsShort(res.draw.ur) + ' UR');
        if (res.draw.c1 > 0) drawChips.push(fmtPtsShort(res.draw.c1) + ' C1');
        if (res.draw.mr > 0) drawChips.push(fmtPtsShort(res.draw.mr) + ' MR');
        var totalUsedTrip = res.draw.aeroplan + res.draw.ur + res.draw.c1 + res.draw.mr;
        var bonusStr = tr.bonus > 0 ? (' (w/ +' + tr.bonus + '% bank bonus)') : '';
        var drawText = drawChips.length ? ('Draws: ' + drawChips.join(' + ')) : 'Insufficient eligible points';
        var shortText = res.shortPts > 0 ? (' <span class="badge badge-fx-trap">Short ' + fmtPtsShort(res.shortPts) + '</span>') : '';
        sumEl.innerHTML =
          '<div><strong>' + esc(fmtNum(totalUsedTrip + res.shortPts)) + ' pts' + esc(bonusStr) + ' + ' + esc(fmtUsd(tr.taxes)) + '</strong>' + shortText + '</div>' +
          '<div>' + esc(tr.label) + '</div>' +
          '<div>' + esc(drawText) + (tr.acAlreadyNetted ? ' \u00b7 AC $50 already netted in taxes' : '') + '</div>';
      }
    }

    // Status bar
    var totalDeficit = deficits.reduce(function (acc, d) { return acc + d.pts; }, 0);
    var statusBar = document.getElementById('combo-status-bar');
    if (statusBar) {
      if (totalDeficit === 0) {
        statusBar.className = 'combo-status-bar status-yes';
        statusBar.innerHTML = '<strong>\u2713 Fully Covered by Your Live 2027 Wallet!</strong><span>Both ' + esc(spec1.dest.name) + ' &amp; ' + esc(spec2.dest.name) + ' fit with ' + esc(fmtNum(rem.ur + rem.c1 + rem.mr + rem.aeroplan)) + ' pts left over.</span>';
      } else if (totalDeficit <= CLOSE_THRESHOLD) {
        statusBar.className = 'combo-status-bar status-close';
        statusBar.innerHTML = '<strong>Close \u2014 Short ' + esc(fmtNum(totalDeficit)) + ' pts</strong><span>' + esc(deficits.map(function (d) { return 'Trip ' + d.slot + ' (' + d.name + '): +' + fmtPtsShort(d.pts) + ' ' + d.tag; }).join(' \u00b7 ')) + '</span>';
      } else {
        statusBar.className = 'combo-status-bar status-no';
        statusBar.innerHTML = '<strong>Over Budget by ' + esc(fmtNum(totalDeficit)) + ' pts</strong><span>' + esc(deficits.map(function (d) { return 'Trip ' + d.slot + ' (' + d.name + '): +' + fmtPtsShort(d.pts) + ' ' + d.tag; }).join(' \u00b7 ')) + '</span>';
      }
    }

    var totalBankUsed = used.ur + used.c1 + used.mr;
    var totalRem = rem.ur + rem.c1 + rem.mr + rem.aeroplan;

    var elBank = document.getElementById('combo-out-bank');
    var elBankSub = document.getElementById('combo-out-bank-sub');
    var elAp = document.getElementById('combo-out-ap');
    var elApSub = document.getElementById('combo-out-ap-sub');
    var elCash = document.getElementById('combo-out-cash');
    var elCashSub = document.getElementById('combo-out-cash-sub');
    var elRem = document.getElementById('combo-out-rem');
    var elRemSub = document.getElementById('combo-out-rem-sub');
    var elLedger = document.getElementById('combo-ledger');

    if (elBank) elBank.textContent = fmtNum(totalBankUsed);
    if (elBankSub) elBankSub.textContent = 'UR ' + fmtPtsShort(used.ur) + ' \u00b7 C1 ' + fmtPtsShort(used.c1) + ' \u00b7 MR ' + fmtPtsShort(used.mr);
    if (elAp) elAp.textContent = fmtNum(used.aeroplan);
    if (elApSub) elApSub.textContent = 'of ' + fmtNum(pools.aeroplan) + ' locked Aeroplan';
    if (elCash) elCash.textContent = fmtUsd(netCashOutlay);

    var creditNotes = [];
    if (vxApplied > 0) creditNotes.push('\u2212' + fmtUsd(vxApplied) + ' VX Credit');
    else creditNotes.push('$' + pools.vxCredit + ' VX Credit preserved for hotels!');
    if (acH1Applied > 0) creditNotes.push('\u2212' + fmtUsd(acH1Applied) + ' H1 AC Credit');
    if (acH2Applied > 0) creditNotes.push('\u2212' + fmtUsd(acH2Applied) + ' H2 AC Credit');
    if (spec1.acAlreadyNetted || spec2.acAlreadyNetted) creditNotes.push('AC $50 already netted in listed award taxes');

    if (elCashSub) elCashSub.textContent = creditNotes.join(' \u00b7 ');
    if (elRem) elRem.textContent = fmtNum(totalRem);
    if (elRemSub) elRemSub.textContent = 'UR ' + fmtPtsShort(rem.ur) + ' \u00b7 C1 ' + fmtPtsShort(rem.c1) + ' \u00b7 MR ' + fmtPtsShort(rem.mr) + ' \u00b7 AP ' + fmtPtsShort(rem.aeroplan);
    if (elLedger) {
      elLedger.innerHTML =
        '<span><strong>Credit Audit:</strong> Raw fares/taxes ' + esc(fmtUsd(rawOutlay)) + ' &rarr; Net ' + esc(fmtUsd(netCashOutlay)) + '</span>' +
        '<span>&middot;</span>' +
        '<span>Locked Aeroplan burned before bank transfers; single-bank trips allocated first.</span>';
    }
  }

  function initComboControls() {
    var presetsWrap = document.getElementById('combo-presets');
    if (presetsWrap) {
      presetsWrap.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-combo-preset]');
        if (!btn) return;
        applyComboPreset(btn.getAttribute('data-combo-preset'));
      });
    }

    for (var s = 1; s <= 2; s++) {
      (function (slot) {
        var key = 'trip' + slot;
        var sel = document.getElementById('combo-dest-' + slot);
        if (sel) {
          sel.addEventListener('change', function () {
            state.combo[key].destId = sel.value;
            state.combo.activePreset = null;
            state.combo.tagline = '';
            renderComboPresets();
            renderComboPlanner();
          });
        }

        var modeGroup = document.getElementById('combo-mode-' + slot);
        if (modeGroup) {
          modeGroup.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-mode]');
            if (!btn || btn.disabled) return;
            state.combo[key].mode = btn.getAttribute('data-mode');
            if (state.combo[key].mode === 'cash') state.combo[key].bonus = 0;
            state.combo.activePreset = null;
            state.combo.tagline = '';
            renderComboPresets();
            renderComboPlanner();
          });
        }

        var bon = document.getElementById('combo-bonus-' + slot);
        if (bon) {
          bon.addEventListener('change', function () {
            state.combo[key].bonus = parseInt(bon.value, 10) || 0;
            state.combo.activePreset = null;
            state.combo.tagline = '';
            renderComboPresets();
            renderComboPlanner();
          });
        }
      })(s);
    }
  }

  /* ── Explorer Filtering, Sorting & Rendering ─────────────── */

  function populateRegions() {
    var select = document.getElementById('region-select');
    if (!select || !state.data) return;
    var seen = Object.create(null);
    var regions = [];
    state.data.destinations.forEach(function (d) {
      if (d.region && !seen[d.region]) {
        seen[d.region] = true;
        regions.push(d.region);
      }
    });
    select.innerHTML = '<option value="all">All Regions</option>' + regions.map(function (r) {
      return '<option value="' + esc(r) + '">' + esc(r) + '</option>';
    }).join('');
  }

  function hasActiveFilters() {
    var f = state.filters;
    return Boolean(
      f.search.trim() !== '' ||
      f.strategy !== 'all' ||
      f.region !== 'all' ||
      f.month !== 'all' ||
      f.coveredOnly ||
      f.sort !== 'rank'
    );
  }

  function getFilteredDestinations(pools) {
    var f = state.filters;
    var q = f.search.trim().toLowerCase();

    var list = state.data.destinations.filter(function (d) {
      if (f.strategy === 'favorites') {
        if (!isDestinationFavorite(d.id)) return false;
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
          (d.airports || []).join(' '),
          d.verdictLabel,
          d.verdictSummary,
          d.sweetSpotWindows,
          d.routing && d.routing.primary,
          d.points && d.points.economy && d.points.economy.program,
          d.points && d.points.business && d.points.business.program
        ].join(' ').toLowerCase();
        if (haystack.indexOf(q) === -1) return false;
      }

      if (f.coveredOnly) {
        var opt = getActiveOption(d, f.cabin);
        var aff = evaluateAffordability(opt, pools);
        if (aff.status !== 'yes') return false;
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

  function fxBadgeClass(fx) {
    if (fx.isTrap || Number(fx.vs2019Pct) < 0) return 'badge-fx-trap';
    if (Number(fx.vs2019Pct) >= 10) return 'badge-fx-good';
    return 'badge-fx-neutral';
  }

  function renderDestinationCard(d, pools) {
    var cabin = state.filters.cabin;
    var opt = getActiveOption(d, cabin);
    var aff = evaluateAffordability(opt, pools);
    var cash = getLiveCashView(d, pools);
    var vBadgeCls = VERDICT_BADGE_CLASS[d.verdictType] || 'badge-points';
    var fBadgeCls = fxBadgeClass(d.fx);
    var isFav = isDestinationFavorite(d.id);
    var isCompared = state.compareIds.indexOf(d.id) !== -1;
    var compareDisabled = !isCompared && state.compareIds.length >= MAX_COMPARE;

    var fxShort = d.fx.vs2019Pct === 0
      ? esc(d.fx.currency)
      : 'USD ' + fmtFx(d.fx.vs2019Pct);

    var monthHighlight = '';
    if (state.filters.month !== 'all' && d.months && d.months[state.filters.month]) {
      var mObj = d.months[state.filters.month];
      monthHighlight = ' <span class="badge ' + monthStatusClass(mObj.status, 'hm') + '">' + esc(state.filters.month) + ': ' + esc(monthStatusLabel(mObj.status)) + '</span>';
    }

    var darkHorseTag = d.isDarkHorse ? '<span class="badge badge-route">Dark Horse</span>' : '';

    return (
      '<article class="dest-card" data-dest-id="' + esc(d.id) + '">' +
        '<div class="dest-photo-wrap">' +
          '<img class="dest-photo is-loading" loading="lazy" decoding="async" width="1200" height="800" src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '">' +
          '<button type="button" class="photo-hit-target" data-open-dest="' + esc(d.id) + '" aria-label="View playbook for ' + esc(d.name) + '"></button>' +
          '<div class="photo-overlay-top">' +
            '<div><span class="badge ' + vBadgeCls + '">' + esc(d.verdictLabel) + '</span></div>' +
            '<div>' +
              '<span class="badge ' + fBadgeCls + '" title="' + esc(d.fx.label) + '">' + esc(fxShort) + '</span>' +
              '<button type="button" class="badge-fav' + (isFav ? ' is-active' : '') + '" data-fav-toggle="' + esc(d.id) + '" aria-pressed="' + String(isFav) + '" aria-label="' + (isFav ? 'Remove ' : 'Add ') + esc(d.name) + ' favorite" title="' + (isFav ? 'Remove favorite' : 'Star favorite') + '">&#9733;</button>' +
            '</div>' +
          '</div>' +
          '<div class="photo-overlay-bottom">' +
            '<div><span class="badge badge-route">' + esc(d.routing.badge) + '</span></div>' +
            '<div>' + darkHorseTag + '</div>' +
          '</div>' +
        '</div>' +

        '<div class="dest-body">' +
          '<div class="dest-header">' +
            '<h3 class="dest-title">#' + esc(d.rank) + ' ' + esc(d.name) + '</h3>' +
            '<div class="dest-sub"><span>' + esc(d.region) + '</span><span>&middot;</span><code>' + esc((d.airports || []).join(' / ')) + '</code><span>&middot;</span><span>Tier ' + esc(d.tier) + '</span></div>' +
          '</div>' +

          '<div class="dest-window"><span><strong>Best:</strong> ' + esc(d.sweetSpotWindows) + '</span>' + monthHighlight + '</div>' +

          '<div class="price-split">' +
            '<div class="price-col">' +
              '<span class="price-label">' + (state.wallet.useVxCredit ? 'Cash Net (w/ VX)' : 'Live Dec 31 Cash') + '</span>' +
              '<strong class="price-val">' + esc(cash.headline) + '</strong>' +
              '<span class="price-note" title="' + esc(d.liveCash.carrierNote) + '">' + esc(cash.note) + '</span>' +
            '</div>' +
            '<div class="price-col">' +
              '<span class="price-label">' + esc(opt.cabinLabel) + '</span>' +
              '<strong class="price-val">' + esc(fmtPtsShort(opt.pts)) + ' +' + esc(fmtUsd(opt.taxes)) + '</strong>' +
              '<span class="price-note" title="' + esc(opt.program) + '">' + esc(opt.program) + '</span>' +
            '</div>' +
          '</div>' +

          '<div class="dest-metrics">' +
            '<span class="afford-pill ' + aff.cls + '" title="' + esc(aff.tooltip) + '">' + esc(aff.label) + '</span>' +
            '<span class="badge badge-fx-neutral" title="Estimated cents per point">' + esc(opt.cppDisplay || (Number(opt.cpp).toFixed(2) + '\u00a2/pt')) + '</span>' +
            '<span class="visa-pill" title="' + esc(d.visa.details) + '">' + esc(d.visa.badge) + '</span>' +
          '</div>' +
        '</div>' +

        '<div class="dest-footer">' +
          '<button type="button" class="btn btn-primary btn-sm" data-open-dest="' + esc(d.id) + '">View Playbook</button>' +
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

    var pools = computePools();
    var filtered = getFilteredDestinations(pools);
    var total = state.data.destinations.length;

    if (countEl) {
      var parts = ['Showing ' + filtered.length + ' of ' + total + ' destinations'];
      if (state.filters.month !== 'all') parts.push('Good/Peak in ' + state.filters.month);
      if (state.filters.coveredOnly) parts.push('Covered by wallet');
      countEl.textContent = parts.join(' \u00b7 ');
    }
    if (resetBtn) {
      resetBtn.hidden = !hasActiveFilters();
    }

    if (filtered.length === 0) {
      grid.innerHTML = (
        '<div class="empty-state">' +
          '<h3>No destinations match these filters</h3>' +
          '<p>Try clearing your search query, switching cabin class, or turning off Covered Only.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="empty-reset-btn">Reset All Filters</button>' +
        '</div>'
      );
      var emptyBtn = document.getElementById('empty-reset-btn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', resetFilters);
      }
      return;
    }

    grid.innerHTML = filtered.map(function (d) {
      return renderDestinationCard(d, pools);
    }).join('');
    bindImageFallback(grid);
  }

  function resetFilters() {
    state.filters.search = '';
    state.filters.strategy = 'all';
    state.filters.region = 'all';
    state.filters.month = 'all';
    state.filters.coveredOnly = false;
    state.filters.sort = 'rank';

    var searchInput = document.getElementById('search-input');
    var searchClear = document.getElementById('search-clear');
    var regionSelect = document.getElementById('region-select');
    var sortSelect = document.getElementById('sort-select');
    var covBtn = document.getElementById('filter-covered');

    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.hidden = true;
    if (regionSelect) regionSelect.value = 'all';
    if (sortSelect) sortSelect.value = 'rank';
    if (covBtn) {
      covBtn.classList.remove('is-active');
      covBtn.setAttribute('aria-pressed', 'false');
    }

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
        syncWalletUI();
        renderExplorer();
      });
    }

    var covBtn = document.getElementById('filter-covered');
    if (covBtn) {
      covBtn.addEventListener('click', function () {
        state.filters.coveredOnly = !state.filters.coveredOnly;
        covBtn.classList.toggle('is-active', state.filters.coveredOnly);
        covBtn.setAttribute('aria-pressed', String(state.filters.coveredOnly));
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
      destGrid.addEventListener('change', function (e) {
        var cb = e.target.closest('[data-compare-toggle]');
        if (!cb) return;
        var id = cb.getAttribute('data-compare-toggle');
        toggleCompare(id, cb.checked);
      });
    }
  }

  /* ── Upgrade 3: Free & 5k Airline Stopover Hacks ─────────── */

  function renderStopovers() {
    var grid = document.getElementById('stopover-grid');
    if (!grid || !state.data) return;
    var list = (state.data.stopoverHacks || []).filter(function (s) {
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
    var pools = computePools();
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
          '<div class="dest-sub"><code>' + esc(d.airports.join(' / ')) + '</code> &middot; ' + esc(d.region) + '</div>' +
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
      row(state.wallet.useVxCredit ? 'Live Cash (w/ $300 VX)' : 'Live Dec 31 Cash (2 RT)', function (d) {
        var c = getLiveCashView(d, pools);
        return '<strong>' + esc(c.headline) + '</strong><p class="compare-cell-note">' + esc(d.liveCash.display) + '</p>';
      }),
      row('Economy Points (2 RT)', function (d) {
        var e = d.points.economy;
        var aff = evaluateAffordability(e, pools);
        return '<strong>' + esc(fmtNum(e.pts)) + ' + ' + esc(fmtUsd(e.taxes)) + '</strong>' +
          '<div class="compare-cell-badges"><span class="afford-pill ' + aff.cls + '">' + esc(aff.label) + '</span></div>' +
          '<p class="compare-cell-note">' + esc(e.program) + ' &middot; ' + esc(e.cppDisplay) + '</p>';
      }),
      row('Business / Split Points', function (d) {
        if (!d.points.business) return '<small>Economy-best (no J sweet spot)</small>';
        var b = d.points.business;
        var aff = evaluateAffordability(b, pools);
        var splitHtml = d.points.splitOption
          ? '<p class="compare-cell-note"><strong>Split J/Y:</strong> ' + esc(fmtNum(d.points.splitOption.pts)) + ' + ' + esc(fmtUsd(d.points.splitOption.taxes)) + '</p>'
          : '';
        return '<strong>' + esc(fmtNum(b.pts)) + ' + ' + esc(fmtUsd(b.taxes)) + '</strong>' +
          '<div class="compare-cell-badges"><span class="afford-pill ' + aff.cls + '">' + esc(aff.label) + '</span></div>' +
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
          '<h2 id="compare-modal-title">Comparing ' + dests.length + ' Destination' + (dests.length > 1 ? 's' : '') + '</h2>' +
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

  /* ── Deep-Dive Destination Playbook Modal ────────────────── */

  function renderDetailModal(destId) {
    var d = state.destMap[destId];
    var sheet = document.getElementById('detail-modal-sheet');
    if (!d || !sheet) return;

    var pools = computePools();
    var cash = getLiveCashView(d, pools);
    var vBadgeCls = VERDICT_BADGE_CLASS[d.verdictType] || 'badge-points';
    var fBadgeCls = fxBadgeClass(d.fx);

    var econ = d.points.economy;
    var econAff = evaluateAffordability(econ, pools);
    var econDraw = describeSingleDrawdown(econ, pools);

    var biz = d.points.business;
    var bizAff = biz ? evaluateAffordability(biz, pools) : null;
    var bizDraw = biz ? describeSingleDrawdown(biz, pools) : '';

    var split = d.points.splitOption;
    var splitOptObj = (split && biz) ? { pts: split.pts, bankSources: biz.bankSources } : null;
    var splitAff = splitOptObj ? evaluateAffordability(splitOptObj, pools) : null;
    var splitDraw = splitOptObj ? describeSingleDrawdown(splitOptObj, pools) : '';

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
          '<h4>' + esc(split.label) + '</h4>' +
          '<span class="afford-pill ' + splitAff.cls + '" title="' + esc(splitAff.tooltip) + '">' + esc(splitAff.label) + '</span>' +
        '</div>' +
        '<p class="info-box-big">' + esc(fmtNum(split.pts)) + ' pts + ' + esc(fmtUsd(split.taxes)) + '</p>' +
        '<p>' + esc(split.summary) + '</p>' +
        '<div class="drawdown-note">' + esc(splitDraw) + '</div>' +
      '</div>'
    ) : '';

    var bizBoxHtml = biz ? (
      '<div class="info-box">' +
        '<div class="info-box-head">' +
          '<h4>Business / First Award</h4>' +
          '<span class="afford-pill ' + bizAff.cls + '" title="' + esc(bizAff.tooltip) + '">' + esc(bizAff.label) + '</span>' +
        '</div>' +
        '<p class="info-box-big">' + esc(fmtNum(biz.pts)) + ' pts + ' + esc(fmtUsd(biz.taxes)) + '</p>' +
        '<small>' + esc(biz.program) + ' &middot; <strong>' + esc(biz.cppDisplay) + '</strong></small>' +
        '<p>' + esc(biz.summary) + '</p>' +
        (biz.bonusNote ? '<small>' + esc(biz.bonusNote) + '</small>' : '') +
        '<div class="drawdown-note">' + esc(bizDraw) + '</div>' +
      '</div>'
    ) : (
      '<div class="info-box">' +
        '<h4>Business Class Note</h4>' +
        '<p>No Business Class award sweet spot recommended here &mdash; prioritize Economy points or Cash + $300 VX.</p>' +
      '</div>'
    );

    var isCompared = state.compareIds.indexOf(d.id) !== -1;

    sheet.innerHTML = (
      '<div class="modal-hero">' +
        '<img src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '" width="1200" height="800">' +
        '<button type="button" class="modal-close" data-close-modal="detail-modal" aria-label="Close destination playbook">&times;</button>' +
        '<div class="modal-hero-content">' +
          '<div class="modal-hero-badges">' +
            '<span class="badge ' + vBadgeCls + '">' + esc(d.verdictLabel) + '</span>' +
            '<span class="badge ' + fBadgeCls + '">' + esc(d.fx.label) + '</span>' +
          '</div>' +
          '<h2 id="detail-modal-title">#' + esc(d.rank) + ' ' + esc(d.name) + '</h2>' +
          '<p class="modal-hero-sub">' + esc(d.country) + ' &middot; ' + esc(d.region) + ' &middot; <code>' + esc(d.airports.join(' / ')) + '</code> &middot; ' + esc(d.routing.badge) + '</p>' +
        '</div>' +
        '<div class="hero-credit"><a href="' + esc(d.photo.creditUrl || 'https://unsplash.com/license') + '" target="_blank" rel="noopener noreferrer">Photo: ' + esc(d.photo.credit || 'Unsplash') + '</a></div>' +
      '</div>' +

      '<div class="modal-body">' +
        '<div class="info-box">' +
          '<h4>2027 Verdict &amp; Optimal Timing</h4>' +
          '<p>' + esc(d.verdictSummary) + '</p>' +
          '<small><strong>Sweet-Spot Windows:</strong> ' + esc(d.sweetSpotWindows) + ' &mdash; ' + esc(d.operatingDaysNote) + '</small>' +
        '</div>' +

        '<div class="modal-grid">' +
          '<div class="info-box">' +
            '<div class="info-box-head">' +
              '<h4>Live Dec 31 Cash (2 Adults RT)</h4>' +
              '<span class="badge badge-fx-neutral">' + esc(d.liveCash.windowLabel) + '</span>' +
            '</div>' +
            '<p class="info-box-big">' + esc(cash.headline) + '</p>' +
            '<small>' + esc(d.liveCash.display) + '</small>' +
            '<p>' + esc(d.liveCash.carrierNote) + '</p>' +
            '<small>' +
              (state.wallet.useVxCredit
                ? 'Reflects &minus;$' + pools.vxCredit + ' Venture X credit (raw baseline ' + esc(fmtUsd(d.liveCash.lowTotal)) + ').'
                : 'With $' + pools.vxCredit + ' Venture X credit: <strong>' + esc(fmtUsd(Math.max(0, d.liveCash.lowTotal - pools.vxCredit))) + ' net</strong>.') +
            '</small>' +
          '</div>' +

          '<div class="info-box">' +
            '<div class="info-box-head">' +
              '<h4>Economy Award (2 Adults RT)</h4>' +
              '<span class="afford-pill ' + econAff.cls + '" title="' + esc(econAff.tooltip) + '">' + esc(econAff.label) + '</span>' +
            '</div>' +
            '<p class="info-box-big">' + esc(fmtNum(econ.pts)) + ' pts + ' + esc(fmtUsd(econ.taxes)) + '</p>' +
            '<small>' + esc(econ.program) + ' &middot; <strong>' + esc(econ.cppDisplay) + '</strong></small>' +
            '<p>' + esc(econ.summary) + '</p>' +
            (econ.bonusNote ? '<small>' + esc(econ.bonusNote) + '</small>' : '') +
            '<div class="drawdown-note">' + esc(econDraw) + '</div>' +
          '</div>' +

          splitBoxHtml +
          bizBoxHtml +
        '</div>' +

        '<div class="info-box">' +
          '<h4>May &ndash; December 2027 Month-by-Month Outlook (Click any month)</h4>' +
          '<div class="month-strip" id="modal-month-strip">' + monthStripHtml + '</div>' +
          '<p class="month-tip-readout" id="modal-month-readout"><strong>' + esc(defaultMonth) + ' (' + esc(monthStatusLabel(defaultMonthInfo.status)) + '):</strong> ' + esc(defaultMonthInfo.tip) + '</p>' +
        '</div>' +

        '<div class="modal-grid">' +
          '<div class="info-box">' +
            '<h4>Step-by-Step Transfer &amp; Booking Paths</h4>' +
            '<ol class="path-list">' + (d.transferPaths || []).map(function (step) {
              return '<li>' + esc(step) + '</li>';
            }).join('') + '</ol>' +
          '</div>' +

          '<div class="info-box">' +
            '<h4>2027 Watch-Outs &amp; Landmines</h4>' +
            '<ul class="watchout-list">' + (d.watchouts || []).map(function (w) {
              return '<li>' + esc(w) + '</li>';
            }).join('') + '</ul>' +
          '</div>' +
        '</div>' +

        '<div class="modal-grid">' +
          '<div class="info-box">' +
            '<h4>USD FX Power &amp; Daily Ground Cost</h4>' +
            '<p><strong>' + esc(d.fx.label) + '</strong> (' + esc(d.fx.currency) + ' @ ' + esc(d.fx.rate) + ')</p>' +
            '<p>Estimated daily budget (2 adults, hotel + dining + transit): <strong>' + esc(d.fx.dailyCost2Pax) + '</strong></p>' +
            '<small>Primary Routing: ' + esc(d.routing.primary) + '</small>' +
          '</div>' +

          '<div class="info-box">' +
            '<h4>Visa &amp; Entry Rules (2 Adults)</h4>' +
            '<div><span class="visa-pill">' + esc(d.visa.badge) + '</span></div>' +
            '<p>' + esc(d.visa.details) + '</p>' +
            (d.visa.watchouts ? '<small><strong>Watch:</strong> ' + esc(d.visa.watchouts) + '</small>' : '') +
          '</div>' +
        '</div>' +

        '<div class="action-links">' +
          (d.links && d.links.googleFlights ? '<a class="btn btn-primary btn-sm" href="' + esc(d.links.googleFlights) + '" target="_blank" rel="noopener noreferrer">Check Google Flights &nearr;</a>' : '') +
          (d.links && d.links.awardSearch ? '<a class="btn btn-sm" href="' + esc(d.links.awardSearch) + '" target="_blank" rel="noopener noreferrer">Search Award Space &nearr;</a>' : '') +
          (d.links && d.links.airlineDirect ? '<a class="btn btn-sm" href="' + esc(d.links.airlineDirect) + '" target="_blank" rel="noopener noreferrer">Airline Direct &nearr;</a>' : '') +
          '<button type="button" class="btn btn-sm" data-send-evaluator="' + esc(d.id) + '">Evaluate Live Fare &rarr;</button>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-modal-compare="' + esc(d.id) + '">' + (isCompared ? 'Pinned in Compare' : '+ Pin to Compare') + '</button>' +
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
      var favBtn = e.target.closest('[data-fav-toggle]');
      if (favBtn) {
        e.stopPropagation();
        toggleFavorite(favBtn.getAttribute('data-fav-toggle'));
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
        modalCompare.textContent = state.compareIds.indexOf(cid) !== -1 ? 'Pinned in Compare' : '+ Pin to Compare';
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

      // Focus trap inside open modal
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

  /* ── Seasonality Heatmap + Touch-Friendly Cell Inspector ─── */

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

    var monthHeaders = MONTHS.map(function (m) {
      return (
        '<th>' +
          '<button type="button" data-hm-month-header="' + esc(m) + '" title="Filter Explorer to ' + esc(m) + '">' + esc(m) + '</button>' +
        '</th>'
      );
    }).join('');

    var rows = state.data.destinations.map(function (d) {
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

    // Pre-populate Cell Inspector with #1 destination's top peak month if none selected yet
    if (!state.heatmapSelection.destId && state.data.destinations.length > 0) {
      var firstDest = state.data.destinations[0];
      var peakM = MONTHS.find(function (m) {
        return firstDest.months && firstDest.months[m] && firstDest.months[m].status === 'peak-value';
      }) || 'May';
      selectHeatmapCell(firstDest.id, peakM);
    }
  }

  /* ── 2027 Intelligence Hub (4 Tabs incl. Pro Hacks) ──────── */

  function renderIntelHub() {
    var bonusGrid = document.getElementById('bonus-grid');
    var devalGrid = document.getElementById('deval-grid');
    var hacksGrid = document.getElementById('hacks-grid');
    var toolsWrap = document.getElementById('tools-wrap');

    if (bonusGrid && state.data.bonusCalendar) {
      bonusGrid.innerHTML = state.data.bonusCalendar.map(function (b) {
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

    if (devalGrid && state.data.devaluations) {
      devalGrid.innerHTML = state.data.devaluations.map(function (dv) {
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

    if (hacksGrid && state.data.proHacks) {
      hacksGrid.innerHTML = state.data.proHacks.map(function (hk) {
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

    if (toolsWrap && state.data.toolsStack) {
      toolsWrap.innerHTML = TOOL_TIER_META.map(function (tierObj) {
        var items = state.data.toolsStack.filter(function (t) { return t.tier === tierObj.key; });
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
        var panels = ['bonuses', 'devals', 'hacks', 'tools'];
        for (var k = 0; k < panels.length; k++) {
          var p = document.getElementById('panel-' + panels[k]);
          if (p) p.hidden = panels[k] !== target;
        }
      });
    }
  }

  /* ── Persistent Action Checklist + Scratchpad Notes ──────── */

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
        '<textarea id="checklist-notes" placeholder="Jot down target flight numbers, award hold deadlines, transfer bonus dates, or hotel shortlists (stays private on this device)...">' + esc(state.notesText) + '</textarea>' +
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
    initScrollSpy();
    initWalletControls();
    initEvaluatorControls();
    initComboControls();
    initExplorerControls();
    initStopoverControls();
    initCompareControls();
    initModalsAndDelegation();
    initPrintButton();
    loadChecklist();

    fetch('travel/data.json?v=3')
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

        loadWallet();
        loadFavorites();
        renderHero();
        renderCardPerks();
        populateRegions();
        populateComboSelects();

        var initialDestId = hydrateStateFromUrl();

        // Seed Evaluator from first preset
        if (data.evaluatorPresets && data.evaluatorPresets.length > 0) {
          applyEvaluatorPreset(data.evaluatorPresets[0].id);
        } else {
          syncEvaluatorInputs();
          renderEvaluator();
        }

        // Seed Combo Planner from first preset
        if (data.comboPresets && data.comboPresets.length > 0) {
          applyComboPreset(data.comboPresets[0].id);
        } else {
          renderComboPlanner();
        }

        syncWalletUI();
        renderSpotlight();
        renderExplorer();
        renderStopovers();
        renderCompareDock();
        renderHeatmap();
        renderIntelHub();
        renderChecklist();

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
