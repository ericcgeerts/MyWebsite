(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var STORAGE_WALLET = 'travel-wallet-v1';
  var STORAGE_CHECKLIST = 'travel-checklist-v1';
  var STORAGE_FAVORITES = 'travel-favorites-v1';
  var MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MAX_COMPARE = 3;
  var CLOSE_THRESHOLD = 35000;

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
    favorites: Object.create(null),
    compareIds: [],
    checklistDone: Object.create(null),
    activeIntelTab: 'bonuses',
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
        img.addEventListener('error', function () {
          if (img.dataset.fallbackUsed === '1') return;
          img.dataset.fallbackUsed = '1';
          var fb = img.getAttribute('data-fallback');
          if (fb && img.src !== fb) {
            img.src = fb;
          }
        });
      })(imgs[i]);
    }
  }

  /* ── Theme Toggle ────────────────────────────────────────── */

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

    return {
      ur: effUr,
      c1: effC1,
      mr: effMr,
      aeroplan: aeroplanPool,
      bankPool: bankPool,
      combinedPool: combinedPool,
      vxCredit: vxCredit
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

  function initWalletControls() {
    var inputIds = ['input-ur', 'input-c1', 'input-mr', 'input-aeroplan'];
    for (var i = 0; i < inputIds.length; i++) {
      var el = document.getElementById(inputIds[i]);
      if (!el) continue;
      el.addEventListener('input', function (e) {
        var key = e.target.getAttribute('data-wallet-key');
        var val = Math.max(0, Math.min(5000000, parseInt(e.target.value, 10) || 0));
        state.wallet[key] = val;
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
          saveWallet();
          onWalletChanged();
        });
      })(toggleMap[j][0], toggleMap[j][1]);
    }

    var resetBtn = document.getElementById('wallet-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.wallet = getDefaultWallet();
        saveWallet();
        onWalletChanged();
      });
    }
  }

  function onWalletChanged() {
    syncWalletUI();
    renderExplorer();
    if (!document.getElementById('compare-modal').hidden) {
      renderCompareModalContent();
    }
  }

  /* ── Hero & Spotlight ────────────────────────────────────── */

  function renderHero() {
    var meta = state.data.meta || {};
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
    if (elUpdated && meta.updated) {
      elUpdated.textContent = meta.updated;
    }
    if (elFooter && meta.routingRule) {
      elFooter.textContent = (meta.title || '2027 Travel Guide') + ' \u00b7 Updated ' + (meta.updated || '2026-12-31') + ' \u00b7 ' + meta.routingRule + '.';
    }
  }

  function renderSpotlight() {
    var grid = document.getElementById('spotlight-grid');
    if (!grid || !state.data) return;
    var plays = state.data.topPlays || [];

    grid.innerHTML = plays.map(function (play) {
      return (
        '<article class="spotlight-card" data-category="' + esc(play.category) + '" role="button" tabindex="0" data-open-dest="' + esc(play.id) + '" aria-label="Open playbook for ' + esc(play.title) + '">' +
          '<div class="spotlight-cat">' + esc(play.categoryLabel) + '</div>' +
          '<h3>' + esc(play.title) + '</h3>' +
          '<div class="spotlight-headline">' + esc(play.headline) + '</div>' +
          '<p>' + esc(play.summary) + '</p>' +
          '<div class="spotlight-meta">' +
            '<span>' + esc(play.window) + '</span>' +
            '<strong>' + esc(play.cpp) + '</strong>' +
          '</div>' +
        '</article>'
      );
    }).join('');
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
        '<div class="dest-photo-wrap" data-open-dest="' + esc(d.id) + '" role="button" tabindex="0" aria-label="View playbook for ' + esc(d.name) + '">' +
          '<img class="dest-photo" loading="lazy" decoding="async" width="1200" height="800" src="' + esc(d.photo.src) + '" data-fallback="' + esc(d.photo.fallbackUrl || '') + '" alt="' + esc(d.photo.alt) + '">' +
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
        renderExplorer();
      });
    }

    var sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.filters.sort = sortSelect.value;
        renderExplorer();
      });
    }

    var regionSelect = document.getElementById('region-select');
    if (regionSelect) {
      regionSelect.addEventListener('change', function () {
        state.filters.region = regionSelect.value;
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
        renderExplorer();
      });
    }

    var resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetFilters);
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
    if (openBtn) openBtn.disabled = count < 1;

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
        if (state.compareIds.length === 0) return;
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

    var biz = d.points.business;
    var bizAff = biz ? evaluateAffordability(biz, pools) : null;

    var split = d.points.splitOption;
    var splitAff = (split && biz)
      ? evaluateAffordability({ pts: split.pts, bankSources: biz.bankSources }, pools)
      : null;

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
          '<button type="button" class="btn btn-ghost btn-sm" data-modal-compare="' + esc(d.id) + '">' + (isCompared ? 'Pinned in Compare' : '+ Pin to Compare') + '</button>' +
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

  /* ── Modal Manager ───────────────────────────────────────── */

  function openModal(modalId, triggerEl) {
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

    var sheet = modal.querySelector('.modal-sheet');
    if (sheet) {
      sheet.scrollTop = 0;
      sheet.focus({ preventScroll: true });
    }
  }

  function closeModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal || modal.hidden) return;
    modal.hidden = true;

    var detailOpen = !document.getElementById('detail-modal').hidden;
    var compareOpen = !document.getElementById('compare-modal').hidden;
    if (!detailOpen && !compareOpen) {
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
        renderDetailModal(destId);
        openModal('detail-modal', openTrigger);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!document.getElementById('detail-modal').hidden) closeModal('detail-modal');
        else if (!document.getElementById('compare-modal').hidden) closeModal('compare-modal');
        return;
      }

      if (e.key === 'Enter' || e.key === ' ') {
        var active = document.activeElement;
        if (active && active.hasAttribute('data-open-dest') && active.tagName !== 'BUTTON' && active.tagName !== 'A') {
          e.preventDefault();
          renderDetailModal(active.getAttribute('data-open-dest'));
          openModal('detail-modal', active);
        }
      }
    });
  }

  /* ── Seasonality Heatmap ─────────────────────────────────── */

  function renderHeatmap() {
    var wrap = document.getElementById('heatmap-wrap');
    if (!wrap || !state.data) return;

    var monthHeaders = MONTHS.map(function (m) {
      return (
        '<th>' +
          '<button type="button" data-hm-month="' + esc(m) + '" title="Filter Explorer to ' + esc(m) + '">' + esc(m) + '</button>' +
        '</th>'
      );
    }).join('');

    var rows = state.data.destinations.map(function (d) {
      var cells = MONTHS.map(function (m) {
        var info = (d.months && d.months[m]) || { status: 'caution', tip: '' };
        var cls = monthStatusClass(info.status, 'hm');
        return (
          '<td class="hm-cell ' + cls + '" title="' + esc(d.name + ' \u2014 ' + m + ' (' + monthStatusLabel(info.status) + '): ' + info.tip) + '">' +
            esc(monthStatusShort(info.status)) +
          '</td>'
        );
      }).join('');

      return (
        '<tr data-open-dest="' + esc(d.id) + '" tabindex="0" role="button" aria-label="Open playbook for ' + esc(d.name) + '">' +
          '<th scope="row" class="hm-dest">' +
            '#' + esc(d.rank) + ' ' + esc(d.name) +
            (isDestinationFavorite(d.id) ? ' &#9733;' : '') +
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
        var mBtn = e.target.closest('[data-hm-month]');
        if (!mBtn) return;
        e.stopPropagation();
        var month = mBtn.getAttribute('data-hm-month');
        state.filters.month = month;
        syncPillGroup('#month-pills', 'data-month', month);
        renderExplorer();
        var explorer = document.getElementById('explorer');
        if (explorer) {
          explorer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  /* ── 2027 Intelligence Hub ───────────────────────────────── */

  function renderIntelHub() {
    var bonusGrid = document.getElementById('bonus-grid');
    var devalGrid = document.getElementById('deval-grid');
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
        var panels = ['bonuses', 'devals', 'tools'];
        for (var k = 0; k < panels.length; k++) {
          var p = document.getElementById('panel-' + panels[k]);
          if (p) p.hidden = panels[k] !== target;
        }
      });
    }
  }

  /* ── Persistent Action Checklist ─────────────────────────── */

  function loadChecklist() {
    var raw = safeStorageGet(STORAGE_CHECKLIST);
    if (!raw) return;
    try {
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.checklistDone = parsed;
      }
    } catch (e) {}
  }

  function saveChecklist() {
    safeStorageSet(STORAGE_CHECKLIST, JSON.stringify(state.checklistDone));
  }

  function renderChecklist() {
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

    wrap.innerHTML = (
      '<div class="checklist-progress">' +
        '<div class="card-meta-row">' +
          '<strong>' + doneCount + ' / ' + total + ' completed (' + pct + '%)</strong>' +
          (doneCount > 0 ? '<button type="button" id="checklist-clear-btn" class="btn btn-ghost btn-sm">Clear Progress</button>' : '') +
        '</div>' +
        '<div class="progress-bar" role="progressbar" aria-valuenow="' + doneCount + '" aria-valuemin="0" aria-valuemax="' + total + '">' +
          '<div class="progress-fill" style="width: ' + pct + '%"></div>' +
        '</div>' +
      '</div>' +
      groupsHtml
    );

    wrap.onchange = function (e) {
      var cb = e.target.closest('[data-check-id]');
      if (!cb) return;
      var id = cb.getAttribute('data-check-id');
      state.checklistDone[id] = cb.checked;
      saveChecklist();
      renderChecklist();
    };

    var clearBtn = document.getElementById('checklist-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.checklistDone = Object.create(null);
        saveChecklist();
        renderChecklist();
      });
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
    initWalletControls();
    initExplorerControls();
    initCompareControls();
    initModalsAndDelegation();
    initPrintButton();
    loadChecklist();

    fetch('travel/data.json?v=1')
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
        renderSpotlight();
        renderCardPerks();
        populateRegions();
        syncWalletUI();
        renderExplorer();
        renderCompareDock();
        renderHeatmap();
        renderIntelHub();
        renderChecklist();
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
