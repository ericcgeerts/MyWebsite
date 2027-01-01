/* ==========================================================================
   2027 Real Budget Explorer — Live Calculation & Interactive UI Engine
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'budget-2027-state-v4';
  var THEME_KEY = 'travel-theme';

  var SUN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  var CHEVRON_SVG = '<svg class="drawer-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="7 5 13 10 7 15"/></svg>';

  var DATA = null;
  var state = {
    tier: 'target',
    toggles: {},
    mobileView: 'both'
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtUSD(n) {
    var val = Math.round(Number(n) || 0);
    return '$' + val.toLocaleString('en-US');
  }

  function initTheme() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;

    function getTheme() {
      var cur = document.documentElement.dataset.theme;
      if (cur === 'dark' || cur === 'light') return cur;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function applyIcon(theme) {
      btn.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }

    applyIcon(getTheme());

    btn.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      applyIcon(next);
    });
  }

  function buildTierDefaults(tierId) {
    var map = {};
    ['japan', 'hawaii'].forEach(function (tripKey) {
      var trip = DATA.trips[tripKey];
      trip.toggles.forEach(function (t) {
        map[t.id] = Boolean(t.defaults && t.defaults[tierId]);
      });
    });
    return map;
  }

  function loadState() {
    var fallback = {
      tier: 'target',
      toggles: buildTierDefaults('target'),
      mobileView: 'both'
    };

    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      var validTiers = { value: true, target: true, splurge: true };
      var tier = validTiers[parsed.tier] ? parsed.tier : 'target';
      var defaults = buildTierDefaults(tier);
      var mergedToggles = {};
      Object.keys(defaults).forEach(function (id) {
        if (parsed.toggles && typeof parsed.toggles[id] === 'boolean') {
          mergedToggles[id] = parsed.toggles[id];
        } else {
          mergedToggles[id] = defaults[id];
        }
      });
      var validViews = { both: true, japan: true, hawaii: true };
      return {
        tier: tier,
        toggles: mergedToggles,
        mobileView: validViews[parsed.mobileView] ? parsed.mobileView : 'both'
      };
    } catch (e) {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function computeTrip(tripKey) {
    var trip = DATA.trips[tripKey];
    var tierData = trip.tiers[state.tier];
    var lodging = tierData.lodgingBase;
    var food = tierData.food;
    var activities = tierData.activitiesBase;
    var transit = tierData.transit;
    var addons = 0;
    var toggleSum = 0;
    var activeToggleNotes = { lodging: [], food: [], activities: [], transit: [], addons: [] };

    trip.toggles.forEach(function (t) {
      if (t.infoOnly) return;
      if (state.toggles[t.id]) {
        toggleSum += t.amount;
        if (t.category === 'lodging') {
          lodging += t.amount;
          activeToggleNotes.lodging.push(t.label + ' (+' + fmtUSD(t.amount) + ')');
        } else if (t.category === 'food') {
          food += t.amount;
          activeToggleNotes.food.push(t.label + ' (+' + fmtUSD(t.amount) + ')');
        } else if (t.category === 'activities') {
          activities += t.amount;
          activeToggleNotes.activities.push(t.label + ' (+' + fmtUSD(t.amount) + ')');
        } else if (t.category === 'transit') {
          transit += t.amount;
          activeToggleNotes.transit.push(t.label + ' (+' + fmtUSD(t.amount) + ')');
        } else {
          addons += t.amount;
          activeToggleNotes.addons.push(t.label + ' (' + fmtUSD(t.amount) + ')');
        }
      }
    });

    var flights = tierData.flights;
    var misc = tierData.misc;
    var flightsMisc = flights + misc;
    var total = lodging + food + activities + transit + flightsMisc + addons;
    var perPerson = Math.round(total / DATA.meta.travelers);
    var perNight = Math.round(total / trip.nights);

    return {
      lodging: lodging,
      food: food,
      activities: activities,
      transit: transit,
      flights: flights,
      misc: misc,
      flightsMisc: flightsMisc,
      addons: addons,
      toggleSum: toggleSum,
      total: total,
      perPerson: perPerson,
      perNight: perNight,
      activeToggleNotes: activeToggleNotes
    };
  }

  function getDeltaSummary(jpCalc, hiCalc) {
    var diff = hiCalc.total - jpCalc.total;
    var ptsSaved = Math.round((DATA.trips.japan.pointsMid - DATA.trips.hawaii.pointsMid) / 1000);
    if (diff > 0) {
      return {
        isHawaiiCheaper: false,
        html: '<span class="delta-dot" aria-hidden="true"></span><span><strong>Japan saves ' + fmtUSD(diff) + '</strong> in cash &middot; Hawaii saves <strong>~' + ptsSaved + 'k points</strong>!</span>'
      };
    }
    if (diff < 0) {
      return {
        isHawaiiCheaper: true,
        html: '<span class="delta-dot" aria-hidden="true"></span><span><strong>Hawaii saves ' + fmtUSD(Math.abs(diff)) + '</strong> in cash &middot; plus <strong>~' + ptsSaved + 'k points</strong>!</span>'
      };
    }
    return {
      isHawaiiCheaper: false,
      html: '<span class="delta-dot" aria-hidden="true"></span><span><strong>Exact cash tie</strong> &middot; Hawaii saves <strong>~' + ptsSaved + 'k points</strong>!</span>'
    };
  }

  function getTierLabel(tierId) {
    for (var i = 0; i < DATA.meta.tiers.length; i++) {
      if (DATA.meta.tiers[i].id === tierId) return DATA.meta.tiers[i].label;
    }
    return 'Realistic Target';
  }

  function renderStackedBarHtml(calc) {
    var segs = DATA.categoryMeta.map(function (cat) {
      var val = calc[cat.key] || 0;
      var pct = calc.total > 0 ? (val / calc.total) * 100 : 0;
      if (val <= 0) return '';
      return '<div class="bar-seg" style="width:' + pct.toFixed(2) + '%;background:var(' + cat.colorVar + ')" title="' + esc(cat.label + ': ' + fmtUSD(val) + ' (' + Math.round(pct) + '%)') + '"></div>';
    }).join('');

    var legend = DATA.categoryMeta.map(function (cat) {
      var val = calc[cat.key] || 0;
      var pct = calc.total > 0 ? Math.round((val / calc.total) * 100) : 0;
      return (
        '<div class="legend-item">' +
          '<span class="legend-left">' +
            '<span class="legend-swatch" style="background:var(' + cat.colorVar + ')"></span>' +
            '<span class="legend-name">' + esc(cat.label) + '</span>' +
          '</span>' +
          '<span class="legend-val">' + fmtUSD(val) + ' <span style="font-weight:400;color:var(--faint)">(' + pct + '%)</span></span>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="stacked-bar" role="img" aria-label="Category spending breakdown">' + segs + '</div>' +
      '<div class="bar-legend">' + legend + '</div>'
    );
  }

  function renderTripCardHtml(tripKey, calc) {
    var trip = DATA.trips[tripKey];
    var isHawaii = tripKey === 'hawaii';
    return (
      '<article class="trip-card' + (isHawaii ? ' is-hawaii' : '') + '" data-trip-card="' + tripKey + '">' +
        '<div class="trip-card-head">' +
          '<div>' +
            '<p class="trip-kicker">' + trip.nights + ' Nights &middot; ' + esc(trip.dates) + '</p>' +
            '<h2 class="trip-name">' + esc(trip.name) + '</h2>' +
            '<p class="trip-route">' + esc(trip.route) + '</p>' +
          '</div>' +
          '<a class="trip-link" href="' + esc(trip.itineraryHref) + '">Itinerary &rarr;</a>' +
        '</div>' +
        '<div class="trip-totals-row">' +
          '<div class="cash-main">' +
            '<span class="cash-total" data-bind="total">' + fmtUSD(calc.total) + '</span>' +
            '<span class="cash-label">2 adults</span>' +
          '</div>' +
          '<div class="cash-sub-metrics">' +
            '<span><strong data-bind="pp">' + fmtUSD(calc.perPerson) + '</strong> / person</span>' +
            '<span>&middot;</span>' +
            '<span><strong data-bind="pn">' + fmtUSD(calc.perNight) + '</strong> / night</span>' +
          '</div>' +
        '</div>' +
        '<div class="points-strip">' +
          '<div class="points-box">' +
            '<span class="points-box-label">Points Required (2 RT)</span>' +
            '<span class="points-box-val">' + esc(trip.pointsRange) + '</span>' +
          '</div>' +
          '<div class="points-box">' +
            '<span class="points-box-label">Cash Airfare Saved</span>' +
            '<span class="points-box-val">' + esc(trip.cashAirfareSaved) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="bar-section" data-bind="bar">' +
          renderStackedBarHtml(calc) +
        '</div>' +
      '</article>'
    );
  }

  function renderToggleColumnHtml(tripKey, calc) {
    var trip = DATA.trips[tripKey];
    var isHawaii = tripKey === 'hawaii';
    var rows = trip.toggles.map(function (t) {
      if (t.infoOnly) {
        return (
          '<div class="toggle-row is-info">' +
            '<span class="info-check-icon" aria-hidden="true">&#10003;</span>' +
            '<div class="toggle-body">' +
              '<div class="toggle-top">' +
                '<span class="toggle-name">' + esc(t.label) + '</span>' +
                '<span class="toggle-price">' + esc(t.amountLabel) + '</span>' +
              '</div>' +
              '<p class="toggle-note">' + esc(t.note) + '</p>' +
            '</div>' +
          '</div>'
        );
      }

      var checked = Boolean(state.toggles[t.id]);
      return (
        '<label class="toggle-row' + (checked ? ' is-checked' : '') + '" data-toggle-row="' + esc(t.id) + '">' +
          '<input type="checkbox" class="toggle-checkbox" data-toggle-id="' + esc(t.id) + '"' + (checked ? ' checked' : '') + '>' +
          '<span class="toggle-body">' +
            '<span class="toggle-top">' +
              '<span class="toggle-name">' + esc(t.label) + '</span>' +
              '<span class="toggle-price">' + esc(t.amountLabel) + '</span>' +
            '</span>' +
            '<span class="toggle-note">' + esc(t.note) + (t.linkHref ? ' <a class="trip-link toggle-inline-link" href="' + esc(t.linkHref) + '">' + esc(t.linkLabel || 'Open guide →') + '</a>' : '') + '</span>' +
          '</span>' +
        '</label>'
      );
    }).join('');

    return (
      '<div class="toggle-col' + (isHawaii ? ' is-hawaii' : '') + '">' +
        '<div class="toggle-col-head">' +
          '<h3 class="toggle-col-title">' + esc(trip.name) + ' Toggles</h3>' +
          '<span class="toggle-col-sum" data-toggle-sum="' + tripKey + '">Active: ' + fmtUSD(calc.toggleSum) + '</span>' +
        '</div>' +
        '<div class="toggle-list">' + rows + '</div>' +
      '</div>'
    );
  }

  function renderHotelsDrawerBody(tripKey, calc) {
    var trip = DATA.trips[tripKey];
    var tierLabel = getTierLabel(state.tier);
    var legsHtml = trip.hotelQuotes.map(function (leg) {
      var legHasActiveToggle = leg.options.some(function (o) {
        return o.toggleId && Boolean(state.toggles[o.toggleId]);
      });
      var optsHtml = leg.options.map(function (opt) {
        var isToggleActive = opt.toggleId && Boolean(state.toggles[opt.toggleId]);
        var isTierActive = !legHasActiveToggle && !opt.toggleId && opt.activeTiers.indexOf(state.tier) !== -1;
        var isActive = isToggleActive || isTierActive;
        var pillText = isToggleActive
          ? 'Active Upgrade'
          : (isTierActive ? 'Active in ' + tierLabel : '');
        return (
          '<div class="hotel-option' + (isActive ? ' is-active-pick' : '') + '">' +
            '<div class="hotel-option-top">' +
              '<span class="hotel-option-name">' + esc(opt.name) + '</span>' +
              '<span class="hotel-option-stay">' + esc(opt.stay) + '</span>' +
            '</div>' +
            '<div class="hotel-option-meta">' +
              '<span>' + esc(opt.nightly) + ' &middot; ' + esc(opt.otaNote) + '</span>' +
              (pillText ? '<span class="active-tier-pill">' + esc(pillText) + '</span>' : '') +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="hotel-leg">' +
          '<h4 class="hotel-leg-title">' + esc(leg.leg) + '</h4>' +
          '<div class="hotel-options">' + optsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    var summaryBanner = '<div class="drawer-toggle-note"><strong>' + esc(tierLabel) + ' Lodging Base:</strong> ' + esc(trip.tiers[state.tier].lodgingSummary);
    if (calc.activeToggleNotes.lodging.length > 0) {
      summaryBanner += '<br><strong>Active Hotel Upgrades:</strong> ' + esc(calc.activeToggleNotes.lodging.join(' · '));
    }
    summaryBanner += '</div>';

    return summaryBanner + legsHtml;
  }

  function renderStandardDrawerBody(tripKey, ledgerKey, calc) {
    var trip = DATA.trips[tripKey];
    var ledger = trip.ledgers[ledgerKey];
    var itemsHtml = ledger.items.map(function (item) {
      var val = item.cost ? item.cost[state.tier] : null;
      var costText = val === null ? 'Info' : (val === 0 ? '$0' : fmtUSD(val));
      var costClass = val === null || val === 0 ? 'line-cost is-muted' : 'line-cost';
      var tagHtml = item.tag ? '<span class="audit-tag">' + esc(item.tag) + '</span>' : '';
      return (
        '<div class="line-row">' +
          '<div class="line-row-top">' +
            '<span class="line-name">' + esc(item.name) + tagHtml + '</span>' +
            '<span class="' + costClass + '">' + costText + '</span>' +
          '</div>' +
          '<div class="line-unit">' + esc(item.unit) + '</div>' +
          '<p class="line-note">' + esc(item.note) + '</p>' +
        '</div>'
      );
    }).join('');

    var extraNote = '';
    if (ledgerKey === 'food' && calc.activeToggleNotes.food.length > 0) {
      extraNote = '<div class="drawer-toggle-note"><strong>Active Dining Upgrades Included:</strong> ' + esc(calc.activeToggleNotes.food.join(' · ')) + '</div>';
    } else if (ledgerKey === 'activities' && calc.activeToggleNotes.activities.length > 0) {
      extraNote = '<div class="drawer-toggle-note"><strong>Active Activity Toggles Included:</strong> ' + esc(calc.activeToggleNotes.activities.join(' · ')) + '</div>';
    } else if (ledgerKey === 'transit' && calc.activeToggleNotes.transit.length > 0) {
      extraNote = '<div class="drawer-toggle-note"><strong>Active Transit Toggles Included:</strong> ' + esc(calc.activeToggleNotes.transit.join(' · ')) + '</div>';
    } else if (ledgerKey === 'misc' && calc.activeToggleNotes.addons.length > 0) {
      extraNote = '<div class="drawer-toggle-note"><strong>Active Shopping &amp; Beauty Toggles Included Above:</strong> ' + esc(calc.activeToggleNotes.addons.join(' · ')) + ' (Total Add-Ons: ' + fmtUSD(calc.addons) + ')</div>';
    }

    return '<div class="line-list">' + itemsHtml + '</div>' + extraNote;
  }

  function getDrawerDefs(tripKey, calc) {
    var trip = DATA.trips[tripKey];
    var tierData = trip.tiers[state.tier];
    var isJapan = tripKey === 'japan';
    return [
      {
        key: 'hotels',
        title: 'Hotels (Live May 2027 Google Hotels Quotes)',
        sub: isJapan
          ? trip.nights + ' nights · All verified options per city (on-site municipal tax in Misc)'
          : trip.nights + ' nights · All-in incl. 18.712% Act 96 tax & mandatory resort fees',
        total: calc.lodging,
        bodyHtml: renderHotelsDrawerBody(tripKey, calc)
      },
      {
        key: 'flights',
        title: isJapan ? 'Flights & Award Taxes' : 'Flights & Inter-Island Hop',
        sub: trip.ledgers.flights.summary,
        total: calc.flights,
        bodyHtml: renderStandardDrawerBody(tripKey, 'flights', calc)
      },
      {
        key: 'transit',
        title: isJapan ? 'Transit, Shinkansen & Rail' : 'Rental Cars, Gas, Parking & Ubers',
        sub: trip.ledgers.transit.summary,
        total: calc.transit,
        bodyHtml: renderStandardDrawerBody(tripKey, 'transit', calc)
      },
      {
        key: 'food',
        title: 'Food, Nightly Sit-Down Dinners & Drinks',
        sub: tierData.foodNote,
        total: calc.food,
        bodyHtml: renderStandardDrawerBody(tripKey, 'food', calc)
      },
      {
        key: 'activities',
        title: isJapan ? 'Theme Parks, Sports & Activities' : 'Tours, Luau & Parks',
        sub: trip.ledgers.activities.summary,
        total: calc.activities,
        bodyHtml: renderStandardDrawerBody(tripKey, 'activities', calc)
      },
      {
        key: 'misc',
        title: isJapan ? 'Skincare, Wellness, Logistics & Municipal Taxes' : 'Skincare, Wellness, Insurance & Misc',
        sub: trip.ledgers.misc.summary,
        total: calc.misc + calc.addons,
        bodyHtml: renderStandardDrawerBody(tripKey, 'misc', calc)
      }
    ];
  }

  function renderLedgerColumnHtml(tripKey, calc, openMap) {
    var trip = DATA.trips[tripKey];
    var isHawaii = tripKey === 'hawaii';
    var hiddenMobile = (state.mobileView === 'japan' && isHawaii) || (state.mobileView === 'hawaii' && !isHawaii);
    var drawers = getDrawerDefs(tripKey, calc).map(function (d) {
      var drawerId = tripKey + '-' + d.key;
      var isOpen = openMap && openMap[drawerId] ? ' open' : '';
      return (
        '<details class="cat-drawer" data-drawer-id="' + drawerId + '"' + isOpen + '>' +
          '<summary class="cat-drawer-summary">' +
            '<span class="drawer-left">' +
              CHEVRON_SVG +
              '<span>' +
                '<span class="drawer-title">' + esc(d.title) + '</span>' +
                '<span class="drawer-sub">' + esc(d.sub) + '</span>' +
              '</span>' +
            '</span>' +
            '<span class="drawer-total" data-drawer-total="' + drawerId + '">' + fmtUSD(d.total) + '</span>' +
          '</summary>' +
          '<div class="drawer-body" data-drawer-body="' + drawerId + '">' + d.bodyHtml + '</div>' +
        '</details>'
      );
    }).join('');

    return (
      '<div class="ledger-col' + (isHawaii ? ' is-hawaii' : '') + (hiddenMobile ? ' is-hidden-mobile' : '') + '" data-ledger-col="' + tripKey + '">' +
        '<div class="ledger-col-header">' +
          '<h3 class="ledger-col-name">' + esc(trip.name) + ' Ledger (' + trip.nights + ' Nights)</h3>' +
          '<span class="ledger-col-meta">Click any row to inspect</span>' +
        '</div>' +
        drawers +
      '</div>'
    );
  }

  function renderWhyCalloutHtml() {
    var cards = DATA.whyHawaiiCostsMore.map(function (w) {
      return (
        '<div class="why-card">' +
          '<span class="why-stat">' + esc(w.stat) + '</span>' +
          '<h3 class="why-title">' + esc(w.title) + '</h3>' +
          '<p class="why-detail">' + esc(w.detail) + '</p>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="section-block" aria-labelledby="why-heading">' +
        '<div class="why-callout">' +
          '<div class="section-head" style="margin-bottom:0">' +
            '<div>' +
              '<h2 class="section-title" id="why-heading">Why Hawaii Costs More in Cash</h2>' +
              '<p class="section-desc">Four structural taxes, tips &amp; transport gaps that separate the two trips at the register.</p>' +
            '</div>' +
          '</div>' +
          '<div class="why-grid">' + cards + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function getOpenDrawersMap() {
    var map = {};
    var nodes = document.querySelectorAll('.cat-drawer[data-drawer-id]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].open) map[nodes[i].getAttribute('data-drawer-id')] = true;
    }
    return map;
  }

  function updateDynamicUI() {
    var jpCalc = computeTrip('japan');
    var hiCalc = computeTrip('hawaii');

    // Update Delta Pill
    var deltaEl = document.getElementById('live-delta-pill');
    if (deltaEl) {
      var delta = getDeltaSummary(jpCalc, hiCalc);
      deltaEl.className = 'delta-pill' + (delta.isHawaiiCheaper ? ' is-hawaii-cheaper' : '');
      deltaEl.innerHTML = delta.html;
    }

    // Update Tier Switcher buttons & caption
    var tierBtns = document.querySelectorAll('.tier-btn[data-tier]');
    for (var i = 0; i < tierBtns.length; i++) {
      var tId = tierBtns[i].getAttribute('data-tier');
      var active = tId === state.tier;
      tierBtns[i].classList.toggle('is-active', active);
      tierBtns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    var capEl = document.getElementById('tier-caption');
    if (capEl) {
      for (var k = 0; k < DATA.meta.tiers.length; k++) {
        if (DATA.meta.tiers[k].id === state.tier) {
          capEl.textContent = DATA.meta.tiers[k].label + ' — ' + DATA.meta.tiers[k].tagline + '.';
          break;
        }
      }
    }

    // Update Hero Cards in-place
    [['japan', jpCalc], ['hawaii', hiCalc]].forEach(function (pair) {
      var key = pair[0];
      var calc = pair[1];
      var card = document.querySelector('[data-trip-card="' + key + '"]');
      if (card) {
        card.querySelector('[data-bind="total"]').textContent = fmtUSD(calc.total);
        card.querySelector('[data-bind="pp"]').textContent = fmtUSD(calc.perPerson);
        card.querySelector('[data-bind="pn"]').textContent = fmtUSD(calc.perNight);
        card.querySelector('[data-bind="bar"]').innerHTML = renderStackedBarHtml(calc);
      }

      var sumEl = document.querySelector('[data-toggle-sum="' + key + '"]');
      if (sumEl) sumEl.textContent = 'Active: ' + fmtUSD(calc.toggleSum);

      // Update checkboxes & row classes
      DATA.trips[key].toggles.forEach(function (t) {
        if (t.infoOnly) return;
        var checked = Boolean(state.toggles[t.id]);
        var cb = document.querySelector('input[data-toggle-id="' + t.id + '"]');
        var row = document.querySelector('[data-toggle-row="' + t.id + '"]');
        if (cb && cb.checked !== checked) cb.checked = checked;
        if (row) row.classList.toggle('is-checked', checked);
      });

      // Update Drawers in-place (preserving open state!)
      getDrawerDefs(key, calc).forEach(function (d) {
        var drawerId = key + '-' + d.key;
        var totEl = document.querySelector('[data-drawer-total="' + drawerId + '"]');
        var bodyEl = document.querySelector('[data-drawer-body="' + drawerId + '"]');
        var drawerEl = document.querySelector('[data-drawer-id="' + drawerId + '"]');
        if (totEl) totEl.textContent = fmtUSD(d.total);
        if (bodyEl) bodyEl.innerHTML = d.bodyHtml;
        if (drawerEl) {
          var subEl = drawerEl.querySelector('.drawer-sub');
          if (subEl) subEl.textContent = d.sub;
        }
      });
    });

    // Mobile ledger filter visibility
    var jpCol = document.querySelector('[data-ledger-col="japan"]');
    var hiCol = document.querySelector('[data-ledger-col="hawaii"]');
    if (jpCol) jpCol.classList.toggle('is-hidden-mobile', state.mobileView === 'hawaii');
    if (hiCol) hiCol.classList.toggle('is-hidden-mobile', state.mobileView === 'japan');

    var viewBtns = document.querySelectorAll('.view-filter-btn[data-view]');
    for (var v = 0; v < viewBtns.length; v++) {
      var vId = viewBtns[v].getAttribute('data-view');
      viewBtns[v].classList.toggle('is-active', vId === state.mobileView);
    }
  }

  function renderInitial() {
    var root = document.getElementById('budget-root');
    if (!root) return;

    var jpCalc = computeTrip('japan');
    var hiCalc = computeTrip('hawaii');
    var delta = getDeltaSummary(jpCalc, hiCalc);

    var tierBtnsHtml = DATA.meta.tiers.map(function (t) {
      var isAct = t.id === state.tier;
      return '<button type="button" class="tier-btn' + (isAct ? ' is-active' : '') + '" data-tier="' + esc(t.id) + '" aria-pressed="' + (isAct ? 'true' : 'false') + '">' + esc(t.label) + '</button>';
    }).join('');

    var activeTierObj = DATA.meta.tiers[1];
    for (var i = 0; i < DATA.meta.tiers.length; i++) {
      if (DATA.meta.tiers[i].id === state.tier) activeTierObj = DATA.meta.tiers[i];
    }

    root.innerHTML =
      '<section aria-label="Tier switcher and live comparison">' +
        '<div class="controls-bar">' +
          '<div class="tier-switcher" role="group" aria-label="Budget tier">' + tierBtnsHtml + '</div>' +
          '<div class="controls-right">' +
            '<div id="live-delta-pill" class="delta-pill' + (delta.isHawaiiCheaper ? ' is-hawaii-cheaper' : '') + '" aria-live="polite">' + delta.html + '</div>' +
            '<button type="button" id="reset-budget-btn" class="btn btn-ghost btn-sm" title="Reset toggles to active tier defaults">Reset tier defaults</button>' +
          '</div>' +
        '</div>' +
        '<p class="tier-caption" id="tier-caption">' + esc(activeTierObj.label) + ' &mdash; ' + esc(activeTierObj.tagline) + '.</p>' +
        '<div class="compare-grid">' +
          renderTripCardHtml('japan', jpCalc) +
          renderTripCardHtml('hawaii', hiCalc) +
        '</div>' +
      '</section>' +

      '<section class="section-block" aria-labelledby="toggles-heading">' +
        '<div class="section-head">' +
          '<div>' +
            '<h2 class="section-title" id="toggles-heading">Optional Splurges &amp; Add-On Toggles</h2>' +
            '<p class="section-desc">Check or uncheck any item to recalculate both 2-adult totals, bars, and ledgers live (saved automatically).</p>' +
          '</div>' +
        '</div>' +
        '<div class="toggles-grid">' +
          renderToggleColumnHtml('japan', jpCalc) +
          renderToggleColumnHtml('hawaii', hiCalc) +
        '</div>' +
      '</section>' +

      renderWhyCalloutHtml() +

      '<section class="section-block" aria-labelledby="ledgers-heading">' +
        '<div class="section-head">' +
          '<div>' +
            '<h2 class="section-title" id="ledgers-heading">Line-by-Line Audited Ledgers</h2>' +
            '<p class="section-desc">Every hotel option, rail fare, rental car quote, dinner tab, park permit, and 2027 tax rule — open only what you want to inspect.</p>' +
          '</div>' +
          '<div class="ledger-toolbar">' +
            '<div class="view-filter" role="group" aria-label="Filter destination ledger">' +
              '<button type="button" class="view-filter-btn' + (state.mobileView === 'both' ? ' is-active' : '') + '" data-view="both">Both</button>' +
              '<button type="button" class="view-filter-btn' + (state.mobileView === 'japan' ? ' is-active' : '') + '" data-view="japan">Japan</button>' +
              '<button type="button" class="view-filter-btn' + (state.mobileView === 'hawaii' ? ' is-active' : '') + '" data-view="hawaii">Hawaii</button>' +
            '</div>' +
            '<button type="button" id="toggle-all-drawers" class="btn btn-sm">Expand All</button>' +
          '</div>' +
        '</div>' +
        '<div class="ledgers-grid">' +
          renderLedgerColumnHtml('japan', jpCalc, { 'japan-hotels': false }) +
          renderLedgerColumnHtml('hawaii', hiCalc, { 'hawaii-hotels': false }) +
        '</div>' +
      '</section>';

    bindEvents();
  }

  function bindEvents() {
    var root = document.getElementById('budget-root');
    if (!root) return;

    // Tier buttons
    root.addEventListener('click', function (e) {
      if (e.target.closest('a.toggle-inline-link')) {
        e.stopPropagation();
        return;
      }
      var tierBtn = e.target.closest('.tier-btn[data-tier]');
      if (tierBtn) {
        var nextTier = tierBtn.getAttribute('data-tier');
        if (nextTier && nextTier !== state.tier) {
          state.tier = nextTier;
          state.toggles = buildTierDefaults(nextTier);
          saveState();
          updateDynamicUI();
        }
        return;
      }

      var resetBtn = e.target.closest('#reset-budget-btn');
      if (resetBtn) {
        state.toggles = buildTierDefaults(state.tier);
        saveState();
        updateDynamicUI();
        return;
      }

      var viewBtn = e.target.closest('.view-filter-btn[data-view]');
      if (viewBtn) {
        state.mobileView = viewBtn.getAttribute('data-view');
        saveState();
        updateDynamicUI();
        return;
      }

      var expandBtn = e.target.closest('#toggle-all-drawers');
      if (expandBtn) {
        var drawers = root.querySelectorAll('.cat-drawer');
        var allOpen = true;
        for (var i = 0; i < drawers.length; i++) {
          if (!drawers[i].open) { allOpen = false; break; }
        }
        for (var j = 0; j < drawers.length; j++) {
          drawers[j].open = !allOpen;
        }
        expandBtn.textContent = allOpen ? 'Expand All' : 'Collapse All';
        return;
      }
    });

    // Checkboxes
    root.addEventListener('change', function (e) {
      var cb = e.target.closest('input[data-toggle-id]');
      if (!cb) return;
      var id = cb.getAttribute('data-toggle-id');
      state.toggles[id] = Boolean(cb.checked);
      saveState();
      updateDynamicUI();
    });

    // Print button
    var printBtn = document.getElementById('print-budget-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        var drawers = document.querySelectorAll('.cat-drawer');
        var prev = getOpenDrawersMap();
        for (var i = 0; i < drawers.length; i++) drawers[i].open = true;
        window.print();
        for (var j = 0; j < drawers.length; j++) {
          var id = drawers[j].getAttribute('data-drawer-id');
          drawers[j].open = Boolean(prev[id]);
        }
      });
    }
  }

  function boot() {
    initTheme();
    fetch('explore/budget-data.json?v=5')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        DATA = json;
        state = loadState();
        renderInitial();
      })
      .catch(function (err) {
        var root = document.getElementById('budget-root');
        if (root) {
          root.innerHTML =
            '<div class="status-card">' +
              '<h2>Unable to load budget data</h2>' +
              '<p>Please refresh or open via a local/HTTPS server (' + esc(err && err.message ? err.message : 'Fetch error') + ').</p>' +
            '</div>';
        }
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
