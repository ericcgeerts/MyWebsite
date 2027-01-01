(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  var ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  var ICON_ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>';
  var ICON_NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>';

  var state = {
    slug: '',
    jsonUrl: '',
    data: null,
    picks: Object.create(null),
    notes: Object.create(null),
    mustDos: Object.create(null),
    activeCategory: 'all',
    modalContext: null,
    lastTrigger: null,
    resetArmed: false,
    resetTimer: null,
    copyTimer: null
  };

  /* ── Helpers ─────────────────────────────────────────────────────────── */

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeArray(val) {
    return Array.isArray(val) ? val : [];
  }

  function safeGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function safeRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }

  function storageKey() {
    return 'trip-picks-' + (state.slug || 'planner');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function cssEsc(val) {
    if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
      return CSS.escape(String(val));
    }
    return String(val).replace(/["\\]/g, '\\$&');
  }

  /* ── Theme Toggle (Synced with localStorage['travel-theme']) ────────── */

  function getActiveTheme() {
    var explicit = document.documentElement.dataset.theme;
    if (explicit === 'light' || explicit === 'dark') return explicit;
    var saved = safeGet(STORAGE_THEME);
    if (saved === 'light' || saved === 'dark') return saved;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.innerHTML = theme === 'dark' ? ICON_SUN : ICON_MOON;
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  function initTheme() {
    applyTheme(getActiveTheme());
    var btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
        safeSet(STORAGE_THEME, next);
        applyTheme(next);
      });
    }
  }

  /* ── Persistence (localStorage['trip-picks-' + slug]) ───────────────── */

  function loadSavedState() {
    state.picks = Object.create(null);
    state.notes = Object.create(null);
    state.mustDos = Object.create(null);

    var raw = safeGet(storageKey());
    if (!raw) return;

    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;

      var questions = safeArray(state.data && state.data.questions);
      var validQ = Object.create(null);
      questions.forEach(function (q) {
        if (!q || !q.id) return;
        var optSet = Object.create(null);
        safeArray(q.options).forEach(function (o) {
          if (o && o.id) optSet[o.id] = true;
        });
        validQ[q.id] = { multi: Boolean(q.multiSelect), opts: optSet };
      });

      if (parsed.picks && typeof parsed.picks === 'object') {
        Object.keys(parsed.picks).forEach(function (qid) {
          if (!validQ[qid]) return;
          var arr = safeArray(parsed.picks[qid]).filter(function (oid) {
            return validQ[qid].opts[oid];
          });
          if (!validQ[qid].multi && arr.length > 1) {
            arr = [arr[0]];
          }
          if (arr.length) {
            state.picks[qid] = arr;
          }
        });
      }

      if (parsed.notes && typeof parsed.notes === 'object') {
        Object.keys(parsed.notes).forEach(function (qid) {
          if (validQ[qid] && typeof parsed.notes[qid] === 'string' && parsed.notes[qid].trim()) {
            state.notes[qid] = parsed.notes[qid];
          }
        });
      }

      var validMustDos = Object.create(null);
      safeArray(state.data && state.data.mustDos).forEach(function (m) {
        if (m && m.id) validMustDos[m.id] = true;
      });
      safeArray(parsed.mustDos).forEach(function (mid) {
        if (validMustDos[mid]) state.mustDos[mid] = true;
      });
    } catch (e) {}
  }

  function saveState() {
    var payload = {
      slug: state.slug,
      picks: state.picks,
      notes: state.notes,
      mustDos: Object.keys(state.mustDos).filter(function (id) { return state.mustDos[id]; }),
      updatedAt: new Date().toISOString()
    };
    safeSet(storageKey(), JSON.stringify(payload));
  }

  /* ── Selection Logic ────────────────────────────────────────────────── */

  function isOptionSelected(questionId, optionId) {
    var arr = state.picks[questionId];
    return Array.isArray(arr) && arr.indexOf(optionId) !== -1;
  }

  function toggleOption(questionId, optionId) {
    var questions = safeArray(state.data && state.data.questions);
    var q = null;
    for (var i = 0; i < questions.length; i++) {
      if (questions[i] && questions[i].id === questionId) {
        q = questions[i];
        break;
      }
    }
    if (!q) return;

    var current = safeArray(state.picks[questionId]).slice();
    var idx = current.indexOf(optionId);

    if (q.multiSelect) {
      if (idx === -1) {
        current.push(optionId);
      } else {
        current.splice(idx, 1);
      }
    } else {
      if (idx !== -1) {
        current = [];
      } else {
        current = [optionId];
      }
    }

    if (current.length) {
      state.picks[questionId] = current;
    } else {
      delete state.picks[questionId];
    }

    saveState();
    syncQuestionUI(questionId);
    updateDockAndProgress();
  }

  function toggleMustDo(mustDoId) {
    if (state.mustDos[mustDoId]) {
      delete state.mustDos[mustDoId];
    } else {
      state.mustDos[mustDoId] = true;
    }
    saveState();
    syncMustDoUI(mustDoId);
    updateDockAndProgress();
  }

  function countSelections() {
    var questions = safeArray(state.data && state.data.questions);
    var totalQuestions = questions.length;
    var answeredQuestions = 0;
    questions.forEach(function (q) {
      if (q && q.id && safeArray(state.picks[q.id]).length > 0) {
        answeredQuestions++;
      }
    });
    var starredCount = Object.keys(state.mustDos).filter(function (id) {
      return state.mustDos[id];
    }).length;
    var notesCount = Object.keys(state.notes).filter(function (qid) {
      return typeof state.notes[qid] === 'string' && state.notes[qid].trim().length > 0;
    }).length;

    return {
      answered: answeredQuestions,
      total: totalQuestions,
      starred: starredCount,
      notes: notesCount,
      hasAny: answeredQuestions > 0 || starredCount > 0 || notesCount > 0
    };
  }

  /* ── Rendering ──────────────────────────────────────────────────────── */

  function renderHero(d) {
    var hero = d.heroPhoto || {};
    var heroSrc = typeof hero === 'string' ? hero : (hero.src || '');
    var heroAlt = typeof hero === 'object' && hero.alt ? hero.alt : (d.title || 'Destination photo');
    var creditHtml = '';
    if (typeof hero === 'object' && hero.credit) {
      if (typeof hero.credit === 'string') {
        creditHtml = '<div class="hero-credit">' + esc(hero.credit) + '</div>';
      } else if (hero.credit.text) {
        creditHtml = hero.credit.url
          ? '<div class="hero-credit"><a href="' + esc(hero.credit.url) + '" target="_blank" rel="noopener noreferrer">' + esc(hero.credit.text) + '</a></div>'
          : '<div class="hero-credit">' + esc(hero.credit.text) + '</div>';
      }
    }

    var links = d.links || {};
    var stats = safeArray(d.stats);
    var isFinalized = Boolean(d.sampleFlow && d.sampleFlow.isFinalized === true && safeArray(d.sampleFlow.days).length);
    var slug = state.slug || (d && d.slug) || '';

    var actionsHtml = '<div class="hero-actions">';
    if (isFinalized) {
      actionsHtml += '<a class="hero-btn hero-btn-primary" href="#sample-flow">View Finalized Itinerary &darr;</a>';
    }
    if (links.travelGuideDest) {
      actionsHtml += '<a class="hero-btn ' + (isFinalized ? 'hero-btn-glass' : 'hero-btn-primary') + '" href="' + esc(links.travelGuideDest) + '">Flight &amp; Points Playbook &rarr;</a>';
    }
    if (slug === 'japan' || slug === 'hawaii') {
      actionsHtml += '<a class="hero-btn hero-btn-glass" href="skincare.html#' + esc(slug) + '">Skincare &amp; Head Spas &rarr;</a>';
    }
    if (links.googleFlights) {
      actionsHtml += '<a class="hero-btn hero-btn-glass" href="' + esc(links.googleFlights) + '" target="_blank" rel="noopener noreferrer">Check Google Flights &#8599;</a>';
    }
    if (safeArray(d.questions).length) {
      actionsHtml += '<a class="hero-btn hero-btn-glass" href="#decisions">' + (isFinalized ? 'Reference Decisions &darr;' : 'Start Picking &darr;') + '</a>';
    }
    actionsHtml += '</div>';

    var statsHtml = '';
    if (stats.length) {
      statsHtml = '<div class="hero-stats">' + stats.map(function (st) {
        return '<div class="hero-stat">' +
          '<strong class="stat-val">' + esc(st && st.value) + '</strong>' +
          '<span class="stat-label">' + esc(st && st.label) + '</span>' +
          '</div>';
      }).join('') + '</div>';
    }

    return '<section class="hero" aria-label="' + esc(d.title || 'Destination overview') + '">' +
      '<div class="hero-media">' +
        (heroSrc ? '<img src="' + esc(heroSrc) + '" alt="' + esc(heroAlt) + '" fetchpriority="high" data-fallback-img="true">' : '') +
      '</div>' +
      '<div class="hero-scrim" aria-hidden="true"></div>' +
      '<div class="hero-inner">' +
        (d.eyebrow ? '<p class="hero-eyebrow">' + esc(d.eyebrow) + '</p>' : '') +
        '<h1 class="hero-title">' + esc(d.title || 'Trip Planner') + '</h1>' +
        (d.subtitle ? '<p class="hero-subtitle">' + esc(d.subtitle) + '</p>' : '') +
        actionsHtml +
        statsHtml +
      '</div>' +
      creditHtml +
    '</section>';
  }

  function renderCalloutAndJump(d) {
    var callout = d.callout;
    var hasCallout = callout && (callout.title || callout.body);
    var hasQuestions = safeArray(d.questions).length > 0;
    var hasMustDos = safeArray(d.mustDos).length > 0;
    var hasIntel = safeArray(d.foodHits).length > 0 || safeArray(d.trapsToSkip).length > 0;
    var hasFlow = d.sampleFlow && safeArray(d.sampleFlow.days).length > 0;
    var isFinalized = Boolean(hasFlow && d.sampleFlow.isFinalized === true);

    var html = '<section class="callout-section"><div class="container">';
    if (hasCallout) {
      html += '<aside class="insight-callout" aria-label="2027 Key Insight">' +
        '<div class="insight-callout-head">' +
          (callout.badge ? '<span class="badge badge-amber">' + esc(callout.badge) + '</span>' : '') +
          (callout.title ? '<h2 class="insight-callout-title">' + esc(callout.title) + '</h2>' : '') +
        '</div>' +
        (callout.body ? '<p class="insight-callout-body">' + esc(callout.body) + '</p>' : '') +
      '</aside>';
    }

    html += '<nav class="jump-bar" aria-label="Page sections">' +
      '<div class="jump-links">' +
        (isFinalized ? '<a class="jump-link" href="#sample-flow">&#10003; Finalized Itinerary</a>' : '') +
        (hasQuestions ? '<a class="jump-link" href="#decisions">Decisions</a>' : '') +
        (hasMustDos ? '<a class="jump-link" href="#must-dos">Must-Dos &amp; Gems</a>' : '') +
        (hasIntel ? '<a class="jump-link" href="#food-traps">Food &amp; Traps</a>' : '') +
        (hasFlow && !isFinalized ? '<a class="jump-link" href="#sample-flow">Sample Flow</a>' : '') +
      '</div>' +
      '<div class="jump-progress" id="jump-progress"></div>' +
    '</nav>';

    html += '</div></section>';
    return html;
  }

  function renderLockedDecisions(d) {
    var locked = safeArray(d && d.lockedDecisions).filter(function (item) {
      return item && (item.label || item.value);
    });
    if (!locked.length) return '';

    var isFinalized = Boolean(d && d.sampleFlow && d.sampleFlow.isFinalized === true);

    return '<aside class="locked-panel" aria-label="Already Locked In Trip Decisions">' +
      '<div class="locked-panel-head">' +
        '<div class="locked-panel-title-group">' +
          '<span class="locked-panel-badge">&#10003; Already Locked In</span>' +
          '<h3 class="locked-panel-title">Your Confirmed Trip Foundations</h3>' +
        '</div>' +
        '<p class="locked-panel-sub">' + (isFinalized ? 'All core choices locked in &mdash; powering your finalized 10-night custom itinerary below.' : 'Already set &mdash; the open decisions below build directly on these.') + '</p>' +
      '</div>' +
      '<div class="locked-grid">' +
        locked.map(function (item) {
          return '<div class="locked-item">' +
            '<span class="locked-check" aria-hidden="true">' + ICON_CHECK + '</span>' +
            '<div class="locked-item-text">' +
              (item.label ? '<span class="locked-label">' + esc(item.label) + '</span>' : '') +
              (item.value ? '<span class="locked-value">' + esc(item.value) + '</span>' : '') +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</aside>';
  }

  function renderOptionCard(q, opt, optIndex) {
    var selected = isOptionSelected(q.id, opt.id);
    var highlights = safeArray(opt.highlights).filter(Boolean);
    var photoAlt = opt.photoAlt || opt.title || 'Option photo';

    var highlightsHtml = '';
    if (highlights.length) {
      highlightsHtml = '<div class="option-section-pros">' +
        '<span class="option-micro-label option-micro-pros">Why People Love It</span>' +
        '<ul class="option-highlights">' +
          highlights.map(function (h) {
            return '<li>' + esc(h) + '</li>';
          }).join('') +
        '</ul>' +
      '</div>';
    }

    var watchoutHtml = '';
    if (opt.watchout) {
      watchoutHtml = '<div class="option-watchout">' +
        '<span class="option-micro-label option-micro-amber">Honest Trade-Off</span>' +
        '<p class="option-watchout-text">' + esc(opt.watchout) + '</p>' +
      '</div>';
    }

    var logisticsHtml = '';
    if (opt.costNote) {
      logisticsHtml = '<div class="option-logistics">' +
        '<span class="option-micro-label option-micro-neutral">Cost &amp; Logistics</span>' +
        '<p class="option-cost">' + esc(opt.costNote) + '</p>' +
      '</div>';
    }

    return '<article class="option-card' + (selected ? ' is-selected' : '') + '" ' +
      'role="button" tabindex="0" aria-pressed="' + (selected ? 'true' : 'false') + '" ' +
      'data-action="toggle-option" data-qid="' + esc(q.id) + '" data-oid="' + esc(opt.id) + '">' +
      '<div class="option-media">' +
        (opt.photo ? '<img src="' + esc(opt.photo) + '" alt="' + esc(photoAlt) + '" loading="lazy" data-fallback-img="true">' : '') +
        '<div class="option-media-scrim" aria-hidden="true"></div>' +
        (opt.badge ? '<span class="photo-badge">' + esc(opt.badge) + '</span>' : '') +
        '<button type="button" class="card-zoom-btn" data-action="open-option-modal" data-qid="' + esc(q.id) + '" data-oid="' + esc(opt.id) + '" data-idx="' + optIndex + '" aria-label="Expand photo and details for ' + esc(opt.title || 'option') + '">' +
          ICON_ZOOM + '<span>Expand</span>' +
        '</button>' +
        '<span class="select-indicator" aria-hidden="true">' + ICON_CHECK + '<span class="select-indicator-text">Selected</span></span>' +
      '</div>' +
      '<div class="option-body">' +
        '<div class="option-head">' +
          '<h3 class="option-title">' + esc(opt.title || 'Option') + '</h3>' +
          (opt.tagline ? '<p class="option-tagline">' + esc(opt.tagline) + '</p>' : '') +
        '</div>' +
        highlightsHtml +
        watchoutHtml +
        '<div class="option-footer">' +
          logisticsHtml +
          '<div class="option-action-row">' +
            '<span class="option-pick-hint">' + (selected ? 'Tap card to unselect' : 'Tap card to pick') + '</span>' +
            '<span class="option-pick-label">' + (selected ? '&#10003; Picked' : (q.multiSelect ? '+ Pick Option' : 'Choose Option')) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderQuestions(d) {
    var questions = safeArray(d.questions);
    var lockedHtml = renderLockedDecisions(d);
    if (!questions.length && !lockedHtml) return '';

    var html = '<section id="decisions" class="section section-tight-top">' +
      '<div class="container">' +
        lockedHtml +
        (questions.length
          ? '<div class="section-head">' +
              '<p class="section-kicker">Interactive Visual Decisions</p>' +
              '<h2 class="section-title">Compare Every Option Side-by-Side &amp; Tap Your Favorites</h2>' +
              '<p class="section-desc">Key pros, honest trade-offs, and logistics are visible right on each card &mdash; click <strong>Expand</strong> anytime for full-size photos. Picks save automatically; hit <strong>Copy Our Answers</strong> below when ready.</p>' +
            '</div>' +
            '<div class="questions-stack">'
          : '');

    questions.forEach(function (q, idx) {
      if (!q || !q.id) return;
      var opts = safeArray(q.options);
      var gridClass = 'options-grid';
      if (opts.length === 2 || opts.length === 4) {
        gridClass = 'options-grid cols-2';
      } else if (opts.length === 3 || opts.length === 6) {
        gridClass = 'options-grid cols-3';
      }
      var pickedArr = safeArray(state.picks[q.id]);
      var noteVal = state.notes[q.id] || '';
      var modeLabel = q.multiSelect ? 'Pick 1 or More' : 'Pick 1';
      var statusText = pickedArr.length
        ? (q.multiSelect ? ('&#10003; ' + pickedArr.length + ' Picked') : '&#10003; Picked')
        : 'Not picked yet';

      html += '<div class="question-block" id="q-' + esc(q.id) + '" data-question-id="' + esc(q.id) + '">' +
        '<div class="question-header">' +
          '<div>' +
            '<div class="question-meta-row">' +
              '<span class="question-num">' + pad2(idx + 1) + '</span>' +
              (q.kicker ? '<span class="question-kicker">' + esc(q.kicker) + '</span>' : '') +
              '<span class="badge ' + (q.multiSelect ? 'badge-cobalt' : 'badge-neutral') + '">' + modeLabel + '</span>' +
            '</div>' +
            '<h3 class="question-title">' + esc(q.title || 'Decision ' + (idx + 1)) + '</h3>' +
            (q.subtitle ? '<p class="question-subtitle">' + esc(q.subtitle) + '</p>' : '') +
          '</div>' +
          '<span class="question-status-pill' + (pickedArr.length ? ' is-answered' : '') + '" data-q-status="' + esc(q.id) + '">' + statusText + '</span>' +
        '</div>' +
        '<div class="' + gridClass + '">' +
          opts.map(function (opt, oIdx) {
            return renderOptionCard(q, opt, oIdx);
          }).join('') +
        '</div>' +
        '<label class="question-note-wrap">' +
          '<span class="question-note-icon" aria-hidden="true">' + ICON_NOTE + '</span>' +
          '<span class="sr-only">Notes for ' + esc(q.title || 'this question') + '</span>' +
          '<input type="text" class="question-note-input" data-note-qid="' + esc(q.id) + '" value="' + esc(noteVal) + '" placeholder="Any notes or custom twist for this pick..." autocomplete="off">' +
          '<span class="question-note-saved' + (noteVal.trim() ? ' is-visible' : '') + '" data-note-saved="' + esc(q.id) + '">Saved</span>' +
        '</label>' +
      '</div>';
    });

    html += (questions.length ? '</div>' : '') + '</div></section>';
    return html;
  }

  function renderMustDoCards(mustDos) {
    var filtered = state.activeCategory === 'all'
      ? mustDos
      : mustDos.filter(function (m) {
          return m && m.category === state.activeCategory;
        });

    return filtered.map(function (m) {
      var starred = Boolean(state.mustDos[m.id]);
      var alt = m.photoAlt || m.title || 'Experience photo';

      return '<article class="mustdo-card' + (starred ? ' is-starred' : '') + '" data-mustdo-id="' + esc(m.id) + '">' +
        '<button type="button" class="mustdo-media-trigger" data-action="open-mustdo-modal" data-mid="' + esc(m.id) + '" aria-label="Expand details and insider tip for ' + esc(m.title || 'experience') + '">' +
          (m.photo ? '<img src="' + esc(m.photo) + '" alt="' + esc(alt) + '" loading="lazy" data-fallback-img="true">' : '') +
          '<div class="option-media-scrim" aria-hidden="true"></div>' +
          (m.category ? '<span class="photo-badge">' + esc(m.category) + '</span>' : '') +
          (m.verdict ? '<span class="mustdo-verdict-pill">' + esc(m.verdict) + '</span>' : '') +
          '<span class="card-zoom-btn" aria-hidden="true">' + ICON_ZOOM + '<span>Tip</span></span>' +
        '</button>' +
        '<div class="mustdo-body">' +
          (m.location ? '<div class="mustdo-loc">' + esc(m.location) + '</div>' : '') +
          '<button type="button" class="mustdo-title-btn" data-action="open-mustdo-modal" data-mid="' + esc(m.id) + '">' + esc(m.title || 'Highlight') + '</button>' +
          (m.summary ? '<p class="mustdo-summary">' + esc(m.summary) + '</p>' : '') +
          (m.redditTip ? '<div class="mustdo-tip-preview"><p class="mustdo-tip-text"><strong>Insider Tip:</strong> ' + esc(m.redditTip) + '</p></div>' : '') +
          '<div class="mustdo-footer">' +
            '<button type="button" class="star-btn' + (starred ? ' is-starred' : '') + '" data-action="toggle-mustdo" data-mid="' + esc(m.id) + '" aria-pressed="' + (starred ? 'true' : 'false') + '">' +
              (starred ? '&#9733; Must-Do' : '&#9734; Must-Do') +
            '</button>' +
            '<button type="button" class="mustdo-cost-btn" data-action="open-mustdo-modal" data-mid="' + esc(m.id) + '">' +
              esc(m.cost ? m.cost + ' · Details' : 'Read Details →') +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  function renderMustDosSection(d) {
    var mustDos = safeArray(d.mustDos);
    if (!mustDos.length) return '';

    var cats = [];
    mustDos.forEach(function (m) {
      if (m && m.category && cats.indexOf(m.category) === -1) {
        cats.push(m.category);
      }
    });

    var filterHtml = '';
    if (cats.length > 1) {
      filterHtml = '<div class="category-filters" role="group" aria-label="Filter experiences by category">' +
        '<button type="button" class="filter-pill' + (state.activeCategory === 'all' ? ' is-active' : '') + '" data-cat="all" aria-pressed="' + (state.activeCategory === 'all' ? 'true' : 'false') + '">All (' + mustDos.length + ')</button>' +
        cats.map(function (c) {
          var active = state.activeCategory === c;
          return '<button type="button" class="filter-pill' + (active ? ' is-active' : '') + '" data-cat="' + esc(c) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' + esc(c) + '</button>';
        }).join('') +
      '</div>';
    }

    return '<section id="must-dos" class="section section-band">' +
      '<div class="container">' +
        '<div class="section-head section-head-inline">' +
          '<div>' +
            '<p class="section-kicker">Coolest Things &amp; Hidden Gems</p>' +
            '<h2 class="section-title">Star Your Must-Dos &amp; Inspect Insider Tips</h2>' +
            '<p class="section-desc">Tap <strong>&#9733; Must-Do</strong> to include any experience in your copied picks, or click any photo to read the full Reddit tip and cost.</p>' +
          '</div>' +
          filterHtml +
        '</div>' +
        '<div class="mustdo-grid" id="mustdo-grid">' +
          renderMustDoCards(mustDos) +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function renderFoodAndTraps(d) {
    var foods = safeArray(d.foodHits);
    var traps = safeArray(d.trapsToSkip);
    if (!foods.length && !traps.length) return '';

    var html = '<section id="food-traps" class="section"><div class="container">';
    if (foods.length && traps.length) {
      html += '<div class="intel-split">';
    }

    if (foods.length) {
      html += '<div>' +
        '<div class="intel-col-head">' +
          '<p class="section-kicker">Eat Well</p>' +
          '<h3>Curated Food Hits</h3>' +
        '</div>' +
        '<div class="food-grid">' +
          foods.map(function (f) {
            return '<article class="food-card">' +
              '<div class="food-top">' +
                '<h4 class="food-dish">' + esc(f && f.dish) + '</h4>' +
                (f && f.where ? '<span class="food-where">' + esc(f.where) + '</span>' : '') +
              '</div>' +
              (f && f.note ? '<p class="food-note">' + esc(f.note) + '</p>' : '') +
            '</article>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    if (traps.length) {
      html += '<div>' +
        '<div class="intel-col-head">' +
          '<p class="section-kicker">Honest Reality Check</p>' +
          '<h3>Overrated Traps to Skip</h3>' +
        '</div>' +
        '<div class="traps-list">' +
          traps.map(function (t) {
            return '<article class="trap-card">' +
              '<div class="trap-line">' +
                '<span class="trap-label trap-label-skip">Skip</span>' +
                '<span class="trap-text-skip">' + esc(t && t.trap) + '</span>' +
              '</div>' +
              (t && t.swap ? '<div class="trap-line">' +
                '<span class="trap-label trap-label-swap">Swap</span>' +
                '<span class="trap-text-swap">' + esc(t.swap) + '</span>' +
              '</div>' : '') +
              (t && t.why ? '<p class="trap-why">' + esc(t.why) + '</p>' : '') +
            '</article>';
          }).join('') +
        '</div>' +
      '</div>';
    }

    if (foods.length && traps.length) {
      html += '</div>';
    }
    html += '</div></section>';
    return html;
  }

  function renderSampleFlow(d) {
    var flow = d.sampleFlow;
    var days = flow ? safeArray(flow.days) : [];
    if (!days.length) return '';

    var isFinalized = flow.isFinalized === true;
    var kickerHtml = isFinalized
      ? '<span class="locked-panel-badge" style="width:fit-content;margin-bottom:4px;">&#10003; Finalized Itinerary</span>'
      : '<span class="section-kicker">Sample Pace Preview</span>';
    var subText = isFinalized
      ? 'Date-flexible 10-night day-by-day plan with all locked-in hotels, activities &amp; curated sit-down dining.'
      : 'Expand to preview how a clean itinerary flows &mdash; your picks above will customize this.';
    var countLabel = isFinalized ? (days.length + ' Days') : (days.length + ' Steps');

    return '<section id="sample-flow" class="section section-band">' +
      '<div class="container">' +
        '<details class="flow-drawer"' + (isFinalized ? ' open' : '') + '>' +
          '<summary class="flow-summary">' +
            '<div class="flow-summary-left">' +
              kickerHtml +
              '<span class="flow-summary-title">' + esc(flow.title || 'Sample Day-by-Day Flow') + '</span>' +
              '<span class="flow-summary-sub">' + subText + '</span>' +
            '</div>' +
            '<span class="flow-toggle-meta">' + countLabel + '</span>' +
          '</summary>' +
          '<div class="flow-body">' +
            (flow.note ? '<div class="flow-note">' + esc(flow.note) + '</div>' : '') +
            '<div class="flow-timeline">' +
              days.map(function (day) {
                return '<div class="flow-day">' +
                  '<div class="flow-day-head">' +
                    (day && day.day ? '<span class="flow-day-badge">' + esc(day.day) + '</span>' : '') +
                    (day && day.title ? '<h4 class="flow-day-title">' + esc(day.title) + '</h4>' : '') +
                  '</div>' +
                  (day && day.detail ? '<p class="flow-day-detail">' + esc(day.detail) + '</p>' : '') +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</details>' +
      '</div>' +
    '</section>';
  }

  function renderPlanner() {
    var root = document.getElementById('planner-root');
    if (!root || !state.data) return;

    var d = state.data;
    if (d.title) {
      document.title = d.title + ' · 2027 Visual Trip Planner';
    }

    root.innerHTML =
      renderHero(d) +
      renderCalloutAndJump(d) +
      renderQuestions(d) +
      renderMustDosSection(d) +
      renderFoodAndTraps(d) +
      renderSampleFlow(d);

    attachImageFallbacks(root);
    updateDockAndProgress();
  }

  function attachImageFallbacks(container) {
    var imgs = container.querySelectorAll('img[data-fallback-img]');
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].addEventListener('error', function () {
        this.style.opacity = '0';
      });
    }
  }

  /* ── Targeted UI Sync (Fast, No Full Re-Render) ─────────────────────── */

  function syncQuestionUI(questionId) {
    var block = document.querySelector('[data-question-id="' + cssEsc(questionId) + '"]');
    if (!block) return;

    var questions = safeArray(state.data && state.data.questions);
    var q = null;
    for (var i = 0; i < questions.length; i++) {
      if (questions[i] && questions[i].id === questionId) {
        q = questions[i];
        break;
      }
    }
    if (!q) return;

    var pickedArr = safeArray(state.picks[questionId]);
    var statusEl = block.querySelector('[data-q-status]');
    if (statusEl) {
      statusEl.classList.toggle('is-answered', pickedArr.length > 0);
      statusEl.innerHTML = pickedArr.length
        ? (q.multiSelect ? ('&#10003; ' + pickedArr.length + ' Picked') : '&#10003; Picked')
        : 'Not picked yet';
    }

    var cards = block.querySelectorAll('.option-card');
    for (var c = 0; c < cards.length; c++) {
      var oid = cards[c].getAttribute('data-oid');
      var sel = isOptionSelected(questionId, oid);
      cards[c].classList.toggle('is-selected', sel);
      cards[c].setAttribute('aria-pressed', sel ? 'true' : 'false');
      var pickLbl = cards[c].querySelector('.option-pick-label');
      if (pickLbl) {
        pickLbl.innerHTML = sel ? '&#10003; Picked' : (q.multiSelect ? '+ Pick Option' : 'Choose Option');
      }
      var pickHint = cards[c].querySelector('.option-pick-hint');
      if (pickHint) {
        pickHint.textContent = sel ? 'Tap card to unselect' : 'Tap card to pick';
      }
    }
  }

  function syncMustDoUI(mustDoId) {
    var card = document.querySelector('[data-mustdo-id="' + cssEsc(mustDoId) + '"]');
    if (!card) return;
    var starred = Boolean(state.mustDos[mustDoId]);
    card.classList.toggle('is-starred', starred);
    var btn = card.querySelector('.star-btn');
    if (btn) {
      btn.classList.toggle('is-starred', starred);
      btn.setAttribute('aria-pressed', starred ? 'true' : 'false');
      btn.innerHTML = starred ? '&#9733; Must-Do' : '&#9734; Must-Do';
    }
  }

  function updateDockAndProgress() {
    var counts = countSelections();

    var jumpProgress = document.getElementById('jump-progress');
    if (jumpProgress) {
      jumpProgress.innerHTML =
        '<strong>' + counts.answered + ' / ' + counts.total + '</strong> Decisions Picked' +
        ' &middot; <strong>' + counts.starred + '</strong> Must-Dos Starred';
    }

    var dockCounts = document.getElementById('dock-counts');
    if (dockCounts) {
      dockCounts.innerHTML =
        '<strong>' + counts.answered + ' / ' + counts.total + '</strong> Decisions Picked' +
        ' &middot; <strong>' + counts.starred + '</strong> Must-Dos Starred';
    }

    updateDockVisibility(counts.hasAny);
  }

  function updateDockVisibility(hasAnyOverride) {
    var dock = document.getElementById('picks-dock');
    if (!dock || !state.data) return;
    var hasAny = typeof hasAnyOverride === 'boolean' ? hasAnyOverride : countSelections().hasAny;
    var scrolled = window.scrollY > 240;
    dock.classList.toggle('is-visible', hasAny || scrolled);
  }

  /* ── Photo + Details Lightbox Modal (#photo-modal) ──────────────────── */

  function openOptionModal(questionId, optionId, triggerEl) {
    var questions = safeArray(state.data && state.data.questions);
    var q = null;
    for (var i = 0; i < questions.length; i++) {
      if (questions[i] && questions[i].id === questionId) {
        q = questions[i];
        break;
      }
    }
    if (!q) return;

    var opts = safeArray(q.options);
    var idx = -1;
    for (var j = 0; j < opts.length; j++) {
      if (opts[j] && opts[j].id === optionId) {
        idx = j;
        break;
      }
    }
    if (idx === -1) return;

    state.lastTrigger = triggerEl || document.activeElement;
    state.modalContext = { type: 'option', qid: questionId, idx: idx };
    renderPhotoModal();
    showModal('photo-modal');
  }

  function openMustDoModal(mustDoId, triggerEl) {
    var list = safeArray(state.data && state.data.mustDos);
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === mustDoId) {
        idx = i;
        break;
      }
    }
    if (idx === -1) return;

    state.lastTrigger = triggerEl || document.activeElement;
    state.modalContext = { type: 'mustdo', idx: idx };
    renderPhotoModal();
    showModal('photo-modal');
  }

  function renderPhotoModal() {
    var ctx = state.modalContext;
    var panel = document.getElementById('photo-modal-panel');
    if (!ctx || !panel || !state.data) return;

    if (ctx.type === 'option') {
      var questions = safeArray(state.data.questions);
      var q = null;
      for (var i = 0; i < questions.length; i++) {
        if (questions[i] && questions[i].id === ctx.qid) {
          q = questions[i];
          break;
        }
      }
      if (!q) return;
      var opts = safeArray(q.options);
      var opt = opts[ctx.idx];
      if (!opt) return;

      var selected = isOptionSelected(q.id, opt.id);
      var highlights = safeArray(opt.highlights);
      var photoAlt = opt.photoAlt || opt.title || 'Option photo';

      panel.innerHTML =
        (opt.photo
          ? '<div class="modal-photo-stage">' +
              '<img src="' + esc(opt.photo) + '" alt="' + esc(photoAlt) + '" data-fallback-img="true">' +
              '<button type="button" class="modal-close-float" data-close-modal="photo-modal" aria-label="Close modal">&times;</button>' +
            '</div>'
          : '<div class="modal-header-simple"><h3>' + esc(opt.title) + '</h3><button type="button" class="modal-close-btn" data-close-modal="photo-modal" aria-label="Close modal">&times;</button></div>') +
        '<div class="modal-body">' +
          '<div class="modal-badges">' +
            (q.kicker ? '<span class="badge badge-cobalt">' + esc(q.kicker) + '</span>' : '') +
            (opt.badge ? '<span class="badge badge-neutral">' + esc(opt.badge) + '</span>' : '') +
            (selected ? '<span class="badge badge-emerald">&#10003; Selected</span>' : '') +
          '</div>' +
          '<h3 id="photo-modal-title" class="modal-title">' + esc(opt.title) + '</h3>' +
          (opt.tagline ? '<p class="modal-lead">' + esc(opt.tagline) + '</p>' : '') +
          (highlights.length
            ? '<div><span class="option-micro-label option-micro-pros">Why People Love It</span><ul class="modal-highlights">' + highlights.map(function (h) {
                return '<li>' + esc(h) + '</li>';
              }).join('') + '</ul></div>'
            : '') +
          (opt.watchout
            ? '<div class="modal-callout modal-callout-amber"><span class="modal-callout-label">Honest Trade-Off</span>' + esc(opt.watchout) + '</div>'
            : '') +
          (opt.costNote
            ? '<div class="modal-callout modal-callout-neutral"><span class="modal-callout-label">Cost &amp; Logistics</span>' + esc(opt.costNote) + '</div>'
            : '') +
        '</div>' +
        '<div class="modal-footer">' +
          '<div class="modal-nav-group">' +
            (opts.length > 1
              ? '<button type="button" class="btn" data-modal-step="-1">&larr; Prev</button>' +
                '<button type="button" class="btn" data-modal-step="1">Next &rarr;</button>'
              : '') +
          '</div>' +
          '<button type="button" class="btn ' + (selected ? 'btn-emerald' : '') + '" data-modal-select-option="true">' +
            (selected ? '&#10003; Selected (Tap to Remove)' : (q.multiSelect ? '+ Add This Pick' : 'Choose This Option')) +
          '</button>' +
        '</div>';

      attachImageFallbacks(panel);
      return;
    }

    if (ctx.type === 'mustdo') {
      var list = safeArray(state.data.mustDos);
      var item = list[ctx.idx];
      if (!item) return;

      var starred = Boolean(state.mustDos[item.id]);
      var alt = item.photoAlt || item.title || 'Experience photo';

      panel.innerHTML =
        (item.photo
          ? '<div class="modal-photo-stage">' +
              '<img src="' + esc(item.photo) + '" alt="' + esc(alt) + '" data-fallback-img="true">' +
              '<button type="button" class="modal-close-float" data-close-modal="photo-modal" aria-label="Close modal">&times;</button>' +
            '</div>'
          : '<div class="modal-header-simple"><h3>' + esc(item.title) + '</h3><button type="button" class="modal-close-btn" data-close-modal="photo-modal" aria-label="Close modal">&times;</button></div>') +
        '<div class="modal-body">' +
          '<div class="modal-badges">' +
            (item.category ? '<span class="badge badge-cobalt">' + esc(item.category) + '</span>' : '') +
            (item.verdict ? '<span class="badge badge-emerald">' + esc(item.verdict) + '</span>' : '') +
            (item.location ? '<span class="badge badge-neutral">' + esc(item.location) + '</span>' : '') +
          '</div>' +
          '<h3 id="photo-modal-title" class="modal-title">' + esc(item.title) + '</h3>' +
          (item.summary ? '<p class="modal-lead">' + esc(item.summary) + '</p>' : '') +
          (item.redditTip
            ? '<div class="modal-callout modal-callout-cobalt"><span class="modal-callout-label">Insider Tip</span>' + esc(item.redditTip) + '</div>'
            : '') +
          (item.cost
            ? '<div class="modal-callout modal-callout-neutral"><span class="modal-callout-label">Typical Cost</span>' + esc(item.cost) + '</div>'
            : '') +
        '</div>' +
        '<div class="modal-footer">' +
          '<div class="modal-nav-group">' +
            (list.length > 1
              ? '<button type="button" class="btn" data-modal-step="-1">&larr; Prev</button>' +
                '<button type="button" class="btn" data-modal-step="1">Next &rarr;</button>'
              : '') +
          '</div>' +
          '<button type="button" class="btn ' + (starred ? 'btn-amber' : '') + '" data-modal-toggle-mustdo="true">' +
            (starred ? '&#9733; Starred Must-Do (Tap to Remove)' : '&#9734; Star as Must-Do') +
          '</button>' +
        '</div>';

      attachImageFallbacks(panel);
    }
  }

  function stepPhotoModal(delta) {
    var ctx = state.modalContext;
    if (!ctx || !state.data) return;

    if (ctx.type === 'option') {
      var questions = safeArray(state.data.questions);
      for (var i = 0; i < questions.length; i++) {
        if (questions[i] && questions[i].id === ctx.qid) {
          var len = safeArray(questions[i].options).length;
          if (len > 1) {
            ctx.idx = (ctx.idx + delta + len) % len;
            renderPhotoModal();
          }
          break;
        }
      }
    } else if (ctx.type === 'mustdo') {
      var mLen = safeArray(state.data.mustDos).length;
      if (mLen > 1) {
        ctx.idx = (ctx.idx + delta + mLen) % mLen;
        renderPhotoModal();
      }
    }
  }

  function showModal(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.classList.add('modal-open');
    var closeBtn = el.querySelector('[data-close-modal="' + id + '"]');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal(id) {
    var el = document.getElementById(id);
    if (!el || el.hidden) return;
    el.hidden = true;
    var photoModal = document.getElementById('photo-modal');
    var copyModal = document.getElementById('copy-modal');
    if ((!photoModal || photoModal.hidden) && (!copyModal || copyModal.hidden)) {
      document.body.classList.remove('modal-open');
    }
    if (id === 'photo-modal') {
      state.modalContext = null;
    }
    if (state.lastTrigger && typeof state.lastTrigger.focus === 'function') {
      state.lastTrigger.focus();
      state.lastTrigger = null;
    }
  }

  /* ── Markdown Summary Generator & Clipboard Copy ────────────────────── */

  function buildAnswersMarkdown() {
    var d = state.data || {};
    var lines = [];
    lines.push('### ' + (d.title || state.slug.toUpperCase()) + ' — Our Trip Picks');
    lines.push('');

    var locked = safeArray(d.lockedDecisions).filter(function (item) {
      return item && (item.label || item.value);
    });
    if (locked.length) {
      lines.push('**Already Locked In**');
      locked.forEach(function (item) {
        if (item.label && item.value) {
          lines.push('- **' + item.label + ':** ' + item.value);
        } else {
          lines.push('- ' + (item.label || item.value));
        }
      });
      lines.push('');
    }

    var questions = safeArray(d.questions);
    questions.forEach(function (q, idx) {
      if (!q || !q.id) return;
      var opts = safeArray(q.options);
      var optMap = Object.create(null);
      opts.forEach(function (o) {
        if (o && o.id) optMap[o.id] = o;
      });

      var pickedIds = safeArray(state.picks[q.id]);
      var pickedTitles = pickedIds
        .map(function (oid) { return optMap[oid] ? optMap[oid].title : oid; })
        .filter(Boolean);

      lines.push('**' + (idx + 1) + '. ' + (q.title || q.id) + '**');
      if (pickedTitles.length) {
        if (pickedTitles.length === 1) {
          lines.push('- Picked: ' + pickedTitles[0]);
        } else {
          pickedTitles.forEach(function (t) {
            lines.push('- Picked: ' + t);
          });
        }
      } else {
        lines.push('- Picked: _(not picked yet)_');
      }

      var note = state.notes[q.id];
      if (typeof note === 'string' && note.trim()) {
        lines.push('- Note: ' + note.trim());
      }
      lines.push('');
    });

    var mustDos = safeArray(d.mustDos);
    var starredItems = mustDos.filter(function (m) {
      return m && m.id && state.mustDos[m.id];
    });

    lines.push('**Starred Must-Dos (' + starredItems.length + ')**');
    if (starredItems.length) {
      starredItems.forEach(function (m) {
        var meta = [];
        if (m.location) meta.push(m.location);
        if (m.cost) meta.push(m.cost);
        lines.push('- ★ ' + m.title + (meta.length ? ' (' + meta.join(' · ') + ')' : ''));
      });
    } else {
      lines.push('- _(none starred yet)_');
    }

    return lines.join('\n').trim();
  }

  function flashCopySuccess() {
    var btn = document.getElementById('dock-copy-btn');
    if (!btn) return;
    if (state.copyTimer) clearTimeout(state.copyTimer);
    btn.classList.add('is-copied');
    btn.textContent = '✓ Copied! Paste back in chat';
    state.copyTimer = setTimeout(function () {
      btn.classList.remove('is-copied');
      btn.textContent = 'Copy Our Answers';
    }, 3200);
  }

  function openCopyFallbackModal(markdown) {
    var ta = document.getElementById('copy-fallback-textarea');
    if (ta) {
      ta.value = markdown;
    }
    state.lastTrigger = document.activeElement;
    showModal('copy-modal');
    if (ta) {
      ta.focus();
      ta.select();
    }
  }

  function copyAnswers() {
    var markdown = buildAnswersMarkdown();

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(markdown).then(function () {
        flashCopySuccess();
      }).catch(function () {
        tryLegacyCopy(markdown);
      });
    } else {
      tryLegacyCopy(markdown);
    }
  }

  function tryLegacyCopy(markdown) {
    try {
      var temp = document.createElement('textarea');
      temp.value = markdown;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(temp);
      if (ok) {
        flashCopySuccess();
        return;
      }
    } catch (e) {}
    openCopyFallbackModal(markdown);
  }

  /* ── Reset Picks (2-Step Safe Confirm) ──────────────────────────────── */

  function handleResetClick() {
    var btn = document.getElementById('dock-reset-btn');
    if (!btn) return;

    if (!state.resetArmed) {
      state.resetArmed = true;
      btn.classList.add('is-armed');
      btn.textContent = 'Confirm Reset?';
      state.resetTimer = setTimeout(function () {
        state.resetArmed = false;
        btn.classList.remove('is-armed');
        btn.textContent = 'Reset';
      }, 4000);
      return;
    }

    if (state.resetTimer) clearTimeout(state.resetTimer);
    state.resetArmed = false;
    btn.classList.remove('is-armed');
    btn.textContent = 'Reset';

    state.picks = Object.create(null);
    state.notes = Object.create(null);
    state.mustDos = Object.create(null);
    safeRemove(storageKey());

    safeArray(state.data && state.data.questions).forEach(function (q) {
      if (!q || !q.id) return;
      syncQuestionUI(q.id);
      var input = document.querySelector('[data-note-qid="' + cssEsc(q.id) + '"]');
      if (input) input.value = '';
      var savedBadge = document.querySelector('[data-note-saved="' + cssEsc(q.id) + '"]');
      if (savedBadge) savedBadge.classList.remove('is-visible');
    });

    safeArray(state.data && state.data.mustDos).forEach(function (m) {
      if (m && m.id) syncMustDoUI(m.id);
    });

    updateDockAndProgress();
  }

  /* ── Global Event Wiring ────────────────────────────────────────────── */

  function bindEvents() {
    var root = document.getElementById('planner-root');
    if (root) {
      root.addEventListener('click', function (e) {
        var zoomBtn = e.target.closest('[data-action="open-option-modal"]');
        if (zoomBtn) {
          e.stopPropagation();
          openOptionModal(zoomBtn.getAttribute('data-qid'), zoomBtn.getAttribute('data-oid'), zoomBtn);
          return;
        }

        var optCard = e.target.closest('[data-action="toggle-option"]');
        if (optCard) {
          toggleOption(optCard.getAttribute('data-qid'), optCard.getAttribute('data-oid'));
          return;
        }

        var starBtn = e.target.closest('[data-action="toggle-mustdo"]');
        if (starBtn) {
          e.stopPropagation();
          toggleMustDo(starBtn.getAttribute('data-mid'));
          return;
        }

        var mustDoTrigger = e.target.closest('[data-action="open-mustdo-modal"]');
        if (mustDoTrigger) {
          openMustDoModal(mustDoTrigger.getAttribute('data-mid'), mustDoTrigger);
          return;
        }

        var catBtn = e.target.closest('.filter-pill[data-cat]');
        if (catBtn) {
          var nextCat = catBtn.getAttribute('data-cat');
          state.activeCategory = nextCat;
          var pills = root.querySelectorAll('.filter-pill[data-cat]');
          for (var i = 0; i < pills.length; i++) {
            var active = pills[i].getAttribute('data-cat') === nextCat;
            pills[i].classList.toggle('is-active', active);
            pills[i].setAttribute('aria-pressed', active ? 'true' : 'false');
          }
          var grid = document.getElementById('mustdo-grid');
          if (grid && state.data) {
            grid.innerHTML = renderMustDoCards(safeArray(state.data.mustDos));
            attachImageFallbacks(grid);
          }
        }
      });

      root.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var optCard = e.target.closest('[data-action="toggle-option"]');
        if (!optCard || e.target !== optCard) return;
        e.preventDefault();
        toggleOption(optCard.getAttribute('data-qid'), optCard.getAttribute('data-oid'));
      });

      root.addEventListener('input', function (e) {
        var noteInput = e.target.closest('[data-note-qid]');
        if (!noteInput) return;
        var qid = noteInput.getAttribute('data-note-qid');
        var val = noteInput.value;
        if (val.trim()) {
          state.notes[qid] = val;
        } else {
          delete state.notes[qid];
        }
        saveState();
        var savedBadge = root.querySelector('[data-note-saved="' + cssEsc(qid) + '"]');
        if (savedBadge) {
          savedBadge.classList.toggle('is-visible', Boolean(val.trim()));
        }
        updateDockAndProgress();
      });
    }

    var photoModal = document.getElementById('photo-modal');
    if (photoModal) {
      photoModal.addEventListener('click', function (e) {
        if (e.target && e.target.getAttribute('data-close-modal') === 'photo-modal') {
          closeModal('photo-modal');
          return;
        }
        var stepBtn = e.target.closest('[data-modal-step]');
        if (stepBtn) {
          stepPhotoModal(parseInt(stepBtn.getAttribute('data-modal-step'), 10) || 1);
          return;
        }
        if (e.target.closest('[data-modal-select-option]')) {
          var ctx = state.modalContext;
          if (ctx && ctx.type === 'option') {
            var questions = safeArray(state.data && state.data.questions);
            for (var i = 0; i < questions.length; i++) {
              if (questions[i] && questions[i].id === ctx.qid) {
                var opt = safeArray(questions[i].options)[ctx.idx];
                if (opt) {
                  toggleOption(ctx.qid, opt.id);
                  renderPhotoModal();
                }
                break;
              }
            }
          }
          return;
        }
        if (e.target.closest('[data-modal-toggle-mustdo]')) {
          var mCtx = state.modalContext;
          if (mCtx && mCtx.type === 'mustdo') {
            var mItem = safeArray(state.data && state.data.mustDos)[mCtx.idx];
            if (mItem) {
              toggleMustDo(mItem.id);
              renderPhotoModal();
            }
          }
        }
      });
    }

    var copyModal = document.getElementById('copy-modal');
    if (copyModal) {
      copyModal.addEventListener('click', function (e) {
        if (e.target && e.target.getAttribute('data-close-modal') === 'copy-modal') {
          closeModal('copy-modal');
          return;
        }
        if (e.target.closest('#copy-modal-select-btn')) {
          var ta = document.getElementById('copy-fallback-textarea');
          if (ta) {
            ta.focus();
            ta.select();
            try {
              document.execCommand('copy');
              flashCopySuccess();
            } catch (err) {}
          }
        }
      });
    }

    var copyBtn = document.getElementById('dock-copy-btn');
    if (copyBtn) copyBtn.addEventListener('click', copyAnswers);

    var resetBtn = document.getElementById('dock-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', handleResetClick);

    document.addEventListener('keydown', function (e) {
      var pModal = document.getElementById('photo-modal');
      var cModal = document.getElementById('copy-modal');
      if (e.key === 'Escape') {
        if (cModal && !cModal.hidden) {
          closeModal('copy-modal');
        } else if (pModal && !pModal.hidden) {
          closeModal('photo-modal');
        }
        return;
      }
      if (pModal && !pModal.hidden) {
        if (e.key === 'ArrowLeft') {
          stepPhotoModal(-1);
        } else if (e.key === 'ArrowRight') {
          stepPhotoModal(1);
        }
      }
    });

    window.addEventListener('scroll', function () {
      updateDockVisibility();
    }, { passive: true });
  }

  /* ── Bootstrap ──────────────────────────────────────────────────────── */

  function renderError(message) {
    var root = document.getElementById('planner-root');
    if (!root) return;
    root.innerHTML =
      '<div class="planner-status">' +
        '<div class="planner-status-card">' +
          '<h2>Planner Data Unavailable</h2>' +
          '<p>' + esc(message) + '</p>' +
        '</div>' +
      '</div>';
  }

  function init() {
    initTheme();
    bindEvents();

    var body = document.body;
    state.slug = (body && body.getAttribute('data-planner-slug')) || '';
    state.jsonUrl = (body && body.getAttribute('data-json-url')) || '';

    if (!state.jsonUrl) {
      renderError('Missing planner data configuration on this page.');
      return;
    }

    fetch(state.jsonUrl)
      .then(function (res) {
        if (!res.ok) {
          throw new Error('Could not load destination planner data (HTTP ' + res.status + ').');
        }
        return res.json();
      })
      .then(function (json) {
        if (!json || typeof json !== 'object') {
          throw new Error('Planner data format was invalid.');
        }
        state.data = json;
        if (!state.slug && json.slug) {
          state.slug = String(json.slug);
        }
        loadSavedState();
        renderPlanner();
      })
      .catch(function (err) {
        renderError((err && err.message) || 'Could not load destination planner data.');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
