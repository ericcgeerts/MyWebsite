(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var ROUTE_MAPS_URL = 'explore/route-maps.json?v=2';
  var MAGAZINE_URLS = {
    japan: 'explore/japan-days.json?v=2',
    hawaii: 'explore/hawaii-days.json?v=1'
  };

  var MAG_ESRI_TILES = {
    lightBase: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    lightRef: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    darkBase: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    darkRef: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 16,
    attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
  };

  var MAG_DEFAULT_CATEGORIES = {
    sight: { label: 'Sight', light: '#1D5482', dark: '#7FB3E6' },
    food: { label: 'Food', light: '#B8532A', dark: '#EE9A74' },
    hotel: { label: 'Hotel', light: '#1F6A52', dark: '#7CC5A8' },
    shopping: { label: 'Shopping', light: '#73468E', dark: '#C79BE2' },
    nightlife: { label: 'Nightlife', light: '#A63429', dark: '#EB8B81' },
    transit: { label: 'Transit', light: '#5E5A52', dark: '#B5AEA1' }
  };

  var JP_DEFAULT_CITIES = [
    {
      id: 'tokyo',
      name: 'Tokyo',
      pillLabel: 'Tokyo (Days 1–3, 10–11)',
      filterLabel: 'Tokyo',
      days: [1, 2, 3, 10, 11],
      lat: 35.6619,
      lng: 139.702,
      zoom: 12
    },
    {
      id: 'hakone',
      name: 'Hakone',
      pillLabel: 'Hakone (Days 4–5)',
      filterLabel: 'Hakone',
      days: [4, 5],
      lat: 35.2323,
      lng: 139.1069,
      zoom: 12
    },
    {
      id: 'kyoto',
      name: 'Kyoto & Nara',
      pillLabel: 'Kyoto & Nara (Days 5–7)',
      filterLabel: 'Kyoto',
      days: [5, 6, 7],
      lat: 35.0037,
      lng: 135.7681,
      zoom: 12
    },
    {
      id: 'osaka',
      name: 'Osaka & Kobe',
      pillLabel: 'Osaka & Kobe (Days 7–10)',
      filterLabel: 'Osaka',
      days: [7, 8, 9, 10],
      lat: 34.6713,
      lng: 135.5015,
      zoom: 12
    }
  ];

  var JP_OVERVIEW_LEGS = [
    { from: 'tokyo', to: 'hakone', label: 'Odakyu Romancecar · 85 min', isReturn: false },
    { from: 'hakone', to: 'kyoto', label: 'Hikari Shinkansen from Odawara · 2h', isReturn: false },
    { from: 'kyoto', to: 'osaka', label: 'JR Special Rapid · 30 min', isReturn: false },
    { from: 'osaka', to: 'tokyo', label: 'Nozomi Shinkansen Return · 2h 30m', isReturn: true }
  ];

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  var ICON_CHEVRON = '<svg class="drawer-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  var ICON_ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>';

  var DEST_CONFIG = {
    japan: {
      slug: 'japan',
      label: 'Japan',
      jsonUrl: 'explore/japan.json?v=10',
      optionsUrl: 'japan.html',
      travelId: 'japan'
    },
    hawaii: {
      slug: 'hawaii',
      label: 'Hawaii',
      jsonUrl: 'explore/hawaii.json?v=7',
      optionsUrl: 'hawaii.html',
      travelId: 'hawaii'
    },
    korea: {
      slug: 'korea',
      label: 'South Korea',
      jsonUrl: 'explore/korea.json?v=4',
      optionsUrl: 'korea.html',
      travelId: 'south-korea'
    },
    europe: {
      slug: 'europe',
      label: 'Europe',
      jsonUrl: 'explore/europe.json?v=3',
      optionsUrl: 'europe.html',
      travelId: 'netherlands'
    },
    alaska: {
      slug: 'alaska',
      label: 'Alaska',
      jsonUrl: 'explore/alaska.json?v=3',
      optionsUrl: 'alaska.html',
      travelId: 'alaska'
    }
  };

  var ALIAS_MAP = {
    'south-korea': 'korea',
    netherlands: 'europe',
    france: 'europe'
  };

  var cache = Object.create(null);
  var magazineCache = Object.create(null);
  var routeMapsCache = null;
  var routeMapsPromise = null;
  var activeSlug = 'japan';
  var lightboxTrigger = null;

  /* Active Leaflet Route Map state (cleaned up on destination switch) */
  var activeMapState = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveSlug(raw) {
    var key = String(raw || '').trim().toLowerCase();
    if (ALIAS_MAP[key]) key = ALIAS_MAP[key];
    return DEST_CONFIG[key] ? key : 'japan';
  }

  function fetchRouteMaps() {
    if (routeMapsCache) return Promise.resolve(routeMapsCache);
    if (routeMapsPromise) return routeMapsPromise;
    routeMapsPromise = fetch(ROUTE_MAPS_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        routeMapsCache = json || null;
        return routeMapsCache;
      })
      .catch(function () {
        routeMapsPromise = null;
        return null;
      });
    return routeMapsPromise;
  }

  /* ── Theme Toggle (Synced with travel-theme) ─────────────── */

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
      try {
        localStorage.setItem(STORAGE_THEME, next);
      } catch (e) {}
      updateThemeButton();
    });
  }

  /* ── Lightbox Zoom Modal ─────────────────────────────────── */

  function ensureLightbox() {
    var existing = document.getElementById('itin-lightbox');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'itin-lightbox';
    el.className = 'itin-lightbox';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'itin-lightbox-title');
    el.hidden = true;
    el.innerHTML = (
      '<div class="itin-lightbox-dialog">' +
        '<button type="button" class="itin-lightbox-close" aria-label="Close photo">&times;</button>' +
        '<div class="itin-lightbox-media"><img id="itin-lightbox-img" src="" alt=""></div>' +
        '<div class="itin-lightbox-caption">' +
          '<h3 id="itin-lightbox-title" class="itin-lightbox-title"></h3>' +
          '<span id="itin-lightbox-meta" class="itin-lightbox-meta"></span>' +
        '</div>' +
      '</div>'
    );

    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('.itin-lightbox-close')) {
        closeLightbox();
      }
    });

    document.body.appendChild(el);
    return el;
  }

  function openLightbox(src, alt, title, meta, triggerEl) {
    var box = ensureLightbox();
    var img = document.getElementById('itin-lightbox-img');
    var titleEl = document.getElementById('itin-lightbox-title');
    var metaEl = document.getElementById('itin-lightbox-meta');
    if (img) {
      img.src = src;
      img.alt = alt || title || 'Day photo';
    }
    if (titleEl) titleEl.textContent = title || '';
    if (metaEl) metaEl.textContent = meta || '';

    lightboxTrigger = triggerEl || null;
    box.hidden = false;
    document.body.style.overflow = 'hidden';

    var closeBtn = box.querySelector('.itin-lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var box = document.getElementById('itin-lightbox');
    if (!box || box.hidden) return;
    box.hidden = true;
    document.body.style.overflow = '';
    if (lightboxTrigger && typeof lightboxTrigger.focus === 'function') {
      lightboxTrigger.focus();
    }
    lightboxTrigger = null;
  }

  /* ── Formatting Helpers ──────────────────────────────────── */

  function formatOverviewNote(note) {
    var raw = String(note || '').trim();
    if (!raw) return '';

    var splitPattern = /(?=\b(?:Rail Fix:|Honest Audited 2-Adult Budget|Budget(?:\s+Note)?:|Transit(?:\s+Note)?:|Logistics:|Hotel Shortlist:|Essential Rules:|Public-Safe))/g;
    var parts = raw.split(splitPattern).map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length === 0) parts = [raw];

    return parts.map(function (seg) {
      var colonIdx = seg.indexOf(':');
      if (colonIdx > 0 && colonIdx <= 48) {
        var lead = seg.slice(0, colonIdx + 1);
        var rest = seg.slice(colonIdx + 1);
        return '<p class="overview-seg"><strong>' + esc(lead) + '</strong>' + esc(rest) + '</p>';
      }
      return '<p class="overview-seg">' + esc(seg) + '</p>';
    }).join('');
  }

  function normalizeBulletLabel(rawLabel) {
    var s = String(rawLabel || '').trim();
    if (!s) return '';
    if (/^sit-down\s+dinner/i.test(s) || /^early\s+dinner/i.test(s) || /^dinner/i.test(s)) return 'Dinner';
    if (/^sit-down\s+lunch/i.test(s) || /^lunch/i.test(s)) return 'Lunch';
    if (/^morning|^early\s+morning|^late\s+morning|^dawn/i.test(s)) return 'Morning';
    if (/^afternoon|^early\s+afternoon|^late\s+afternoon|^midday/i.test(s)) return 'Afternoon';
    if (/^evening|^sunset|^night|^after\s+dusk|^golden\s+hour|^optional\s+nightcap/i.test(s)) return 'Evening';
    if (/^tip|^note|^logistics|^critical|^playbook/i.test(s)) return 'Tip';
    return s.length <= 16 ? s : '';
  }

  function splitDetailToBullets(detail) {
    var text = String(detail || '').trim();
    if (!text) return [];

    /* Protect common abbreviations from false sentence splits */
    var safe = text
      .replace(/\b(St|Dr|Mr|Mrs|Ms|vs|approx|incl|excl|min|hrs|hr|Univ)\./gi, '$1\u0000')
      .replace(/\b([ap])\.m\./gi, '$1\u0000m\u0000')
      .replace(/\be\.g\./gi, 'e\u0000g\u0000');

    var sentences = safe
      .split(/(?<=[.!?])\s+(?=[A-Z0-9"'\u02bb(])/)
      .map(function (s) { return s.replace(/\u0000/g, '.').trim(); })
      .filter(Boolean);

    if (sentences.length <= 1) {
      return [{ label: '', text: text }];
    }

    /* Group into 3-4 clean bullets when there are more than 4 sentences */
    var grouped = [];
    if (sentences.length <= 4) {
      grouped = sentences;
    } else {
      var targetCount = 4;
      var perGroup = Math.ceil(sentences.length / targetCount);
      for (var i = 0; i < sentences.length; i += perGroup) {
        grouped.push(sentences.slice(i, i + perGroup).join(' '));
      }
    }

    return grouped.map(function (chunk) {
      var m = chunk.match(/^([A-Za-z0-9\s/&'#-]{2,42}?)(?:\s*\([^)]{2,44}\))?:\s+([\s\S]+)$/);
      if (m) {
        var norm = normalizeBulletLabel(m[1]);
        if (norm) {
          return { label: norm, text: m[2].trim() };
        }
      }
      return { label: '', text: chunk };
    });
  }

  function renderBullets(step) {
    var bullets = Array.isArray(step.bullets) && step.bullets.length > 0
      ? step.bullets
      : splitDetailToBullets(step.detail);

    if (!bullets.length) return '';

    return (
      '<ul class="day-bullets">' +
        bullets.map(function (b) {
          var label = b && b.label ? String(b.label).trim() : '';
          var body = b && b.text ? String(b.text).trim() : '';
          if (!body) return '';
          var isTip = /^(tip|note|logistics)$/i.test(label);
          if (label) {
            return (
              '<li class="day-bullet' + (isTip ? ' is-tip' : '') + '">' +
                '<span class="bullet-label">' + esc(label) + '</span>' +
                '<span class="bullet-text">' + esc(body) + '</span>' +
              '</li>'
            );
          }
          return (
            '<li class="day-bullet is-unlabeled">' +
              '<span class="bullet-dot" aria-hidden="true"></span>' +
              '<span class="bullet-text">' + esc(body) + '</span>' +
            '</li>'
          );
        }).join('') +
      '</ul>'
    );
  }

  function renderDayCard(step) {
    var hasPhoto = Boolean(step && step.photo);
    var dayLabel = step.day || '';
    var titleText = step.title || '';
    var baseText = step.base || '';
    var photoAlt = step.photoAlt || (titleText ? (dayLabel + ' — ' + titleText) : 'Itinerary day photo');
    var captionMeta = baseText ? (dayLabel + ' \u00b7 ' + baseText) : dayLabel;

    var photoHtml = '';
    if (hasPhoto) {
      photoHtml = (
        '<div class="day-photo-wrap">' +
          '<button type="button" class="day-photo-btn"' +
            ' data-lightbox-src="' + esc(step.photo) + '"' +
            ' data-lightbox-alt="' + esc(photoAlt) + '"' +
            ' data-lightbox-title="' + esc(titleText) + '"' +
            ' data-lightbox-meta="' + esc(captionMeta) + '"' +
            ' aria-label="Zoom photo for ' + esc(dayLabel + ' ' + titleText) + '">' +
            '<img src="' + esc(step.photo) + '" alt="' + esc(photoAlt) + '" width="600" height="400" loading="lazy">' +
            '<span class="day-photo-scrim" aria-hidden="true"></span>' +
            (baseText ? '<span class="day-base-pill">' + esc(baseText) + '</span>' : '') +
            '<span class="day-photo-zoom" aria-hidden="true">' + ICON_ZOOM + '</span>' +
          '</button>' +
        '</div>'
      );
    }

    var bodyHtml = (
      '<div class="day-body">' +
        '<div class="day-card-head">' +
          '<span class="day-pill">' + esc(dayLabel) + '</span>' +
          (!hasPhoto && baseText ? '<span class="day-base-inline">' + esc(baseText) + '</span>' : '') +
          '<h3 class="day-title">' + esc(titleText) + '</h3>' +
        '</div>' +
        renderBullets(step) +
      '</div>'
    );

    return (
      '<li class="day-card' + (hasPhoto ? ' has-photo' : '') + '">' +
        photoHtml +
        bodyHtml +
      '</li>'
    );
  }

  function syncActiveTab(slug) {
    var tabs = document.querySelectorAll('#itin-tabs .dest-tab');
    for (var i = 0; i < tabs.length; i++) {
      var isMatch = tabs[i].getAttribute('data-dest') === slug;
      tabs[i].classList.toggle('is-active', isMatch);
      if (isMatch) {
        tabs[i].setAttribute('aria-current', 'page');
      } else {
        tabs[i].removeAttribute('aria-current');
      }
    }
  }

  /* ── Interactive Leaflet Route Map ───────────────────────── */

  function destroyRouteMap() {
    if (!activeMapState) return;
    if (activeMapState.observer) {
      try { activeMapState.observer.disconnect(); } catch (e) {}
    }
    if (activeMapState.mediaQuery && activeMapState.mediaListener) {
      try {
        if (typeof activeMapState.mediaQuery.removeEventListener === 'function') {
          activeMapState.mediaQuery.removeEventListener('change', activeMapState.mediaListener);
        } else if (typeof activeMapState.mediaQuery.removeListener === 'function') {
          activeMapState.mediaQuery.removeListener(activeMapState.mediaListener);
        }
      } catch (e) {}
    }
    if (activeMapState.map) {
      try { activeMapState.map.remove(); } catch (e) {}
    }
    activeMapState = null;
  }

  function googleMapsUrl(lat, lng) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(lat) + ',' + String(lng));
  }

  function buildArcPoints(fromLatLng, toLatLng, curveFactor) {
    var lat1 = fromLatLng[0];
    var lng1 = fromLatLng[1];
    var lat2 = toLatLng[0];
    var lng2 = toLatLng[1];
    if (!curveFactor) return [fromLatLng, toLatLng];

    var midLat = (lat1 + lat2) / 2;
    var midLng = (lng1 + lng2) / 2;
    var dLat = lat2 - lat1;
    var dLng = lng2 - lng1;
    var ctrlLat = midLat - dLng * curveFactor;
    var ctrlLng = midLng + dLat * curveFactor;

    var steps = 20;
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var inv = 1 - t;
      var lat = inv * inv * lat1 + 2 * inv * t * ctrlLat + t * t * lat2;
      var lng = inv * inv * lng1 + 2 * inv * t * ctrlLng + t * t * lng2;
      pts.push([lat, lng]);
    }
    return pts;
  }

  function getSegmentStyle(seg, isFinalized, theme) {
    var isDark = theme === 'dark';
    var primaryColor = isFinalized
      ? (isDark ? '#7CC5A8' : '#1F6A52')
      : (isDark ? '#7FB3E6' : '#1D5482');
    var accentAmber = isDark ? '#E2B066' : '#9A5B13';
    var returnSlate = isDark ? '#9E978B' : '#5E5A52';

    if (seg.isReturn) {
      return {
        color: returnSlate,
        weight: 2.5,
        opacity: isDark ? 0.78 : 0.72,
        dashArray: '6 7'
      };
    }
    if (seg.mode === 'flight' || seg.isDayTrip || seg.dashed) {
      return {
        color: accentAmber,
        weight: seg.isDayTrip ? 2.4 : 2.8,
        opacity: isDark ? 0.90 : 0.84,
        dashArray: '6 7'
      };
    }
    return {
      color: primaryColor,
      weight: 3.3,
      opacity: isDark ? 0.92 : 0.88,
      dashArray: null
    };
  }

  function buildStopPopupHtml(stop) {
    var isBase = stop.kind === 'base';
    var kickerParts = [];
    if (isBase && stop.order != null) {
      kickerParts.push('Stop ' + stop.order);
    } else {
      kickerParts.push('Day Trip');
    }
    if (stop.nights) kickerParts.push(stop.nights);
    if (stop.days) kickerParts.push(stop.days);

    return (
      '<div class="rmp-body">' +
        '<div class="rmp-kicker ' + (isBase ? 'is-base' : 'is-daytrip') + '">' + esc(kickerParts.join(' \u00b7 ')) + '</div>' +
        '<h4 class="rmp-title">' + esc(stop.name) + '</h4>' +
        (stop.highlights ? '<p class="rmp-highlights">' + esc(stop.highlights) + '</p>' : '') +
        '<a class="rmp-gmaps" href="' + esc(googleMapsUrl(stop.lat, stop.lng)) + '" target="_blank" rel="noopener noreferrer">Open in Google Maps &nearr;</a>' +
      '</div>'
    );
  }

  function renderRouteMapSection(routeData, isFinalized) {
    if (!routeData || !Array.isArray(routeData.stops) || routeData.stops.length === 0) return '';

    var bases = routeData.stops.filter(function (s) { return s.kind === 'base'; });
    var daytrips = routeData.stops.filter(function (s) { return s.kind !== 'base'; });

    bases.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    var countLabel = bases.length + (bases.length === 1 ? ' Base' : ' Bases') +
      (daytrips.length > 0 ? ' \u00b7 ' + daytrips.length + (daytrips.length === 1 ? ' Excursion' : ' Excursions') : '');

    var chipsHtml = (
      '<button type="button" class="map-chip is-reset is-active" data-map-stop="full-route">Full Route</button>' +
      bases.map(function (stop) {
        return (
          '<button type="button" class="map-chip is-base" data-map-stop="' + esc(stop.id) + '">' +
            '<span class="map-chip-num">' + esc(stop.order) + '</span>' +
            '<span>' + esc(stop.shortName || stop.name) + '</span>' +
          '</button>'
        );
      }).join('') +
      daytrips.map(function (stop) {
        return (
          '<button type="button" class="map-chip is-daytrip" data-map-stop="' + esc(stop.id) + '">' +
            '<span class="map-chip-star" aria-hidden="true">&#9733;</span>' +
            '<span>' + esc(stop.shortName || stop.name) + '</span>' +
          '</button>'
        );
      }).join('')
    );

    var fallbackItemsHtml = bases.concat(daytrips).map(function (stop) {
      var isBase = stop.kind === 'base';
      var badge = isBase ? ('Base ' + stop.order) : 'Day Trip';
      var meta = [stop.nights, stop.days].filter(Boolean).join(' \u00b7 ');
      return (
        '<li class="route-fallback-item">' +
          '<div class="route-fallback-head">' +
            '<span class="route-fallback-badge ' + (isBase ? 'is-base' : 'is-daytrip') + '">' + esc(badge) + '</span>' +
            (meta ? '<span class="route-fallback-note">' + esc(meta) + '</span>' : '') +
          '</div>' +
          '<p class="route-fallback-name">' + esc(stop.name) + '</p>' +
          (stop.highlights ? '<p class="route-fallback-desc">' + esc(stop.highlights) + '</p>' : '') +
          '<a class="rmp-gmaps" href="' + esc(googleMapsUrl(stop.lat, stop.lng)) + '" target="_blank" rel="noopener noreferrer">Open in Google Maps &nearr;</a>' +
        '</li>'
      );
    }).join('');

    return (
      '<section class="itin-section' + (isFinalized ? ' is-finalized-map' : '') + '" id="route-map-section" aria-labelledby="route-map-heading">' +
        '<div class="itin-section-head">' +
          '<div>' +
            '<p class="itin-kicker">Route Map</p>' +
            '<h2 class="itin-section-title" id="route-map-heading">' + esc(routeData.title || 'Interactive Route Map') + '</h2>' +
          '</div>' +
          '<span class="itin-meta-pill">' + esc(countLabel) + '</span>' +
        '</div>' +
        '<div class="route-map-card">' +
          '<div class="route-map-meta">' +
            (routeData.routeSummary ? '<p class="route-map-summary">' + esc(routeData.routeSummary) + '</p>' : '') +
            '<div class="route-map-legend" aria-label="Map legend">' +
              '<span class="route-legend-item"><span class="legend-dot is-base" aria-hidden="true"></span>Base</span>' +
              '<span class="route-legend-item"><span class="legend-dot is-daytrip" aria-hidden="true"></span>Day Trip</span>' +
              '<span class="route-legend-item"><span class="legend-line is-solid" aria-hidden="true"></span>Rail / Drive</span>' +
              '<span class="route-legend-item"><span class="legend-line is-dashed" aria-hidden="true"></span>Flight / Return</span>' +
            '</div>' +
          '</div>' +
          '<div class="map-stop-chips" id="route-map-chips" role="toolbar" aria-label="Jump to route stop">' +
            chipsHtml +
          '</div>' +
          '<div id="route-map" class="route-map-canvas" role="region" aria-label="' + esc(routeData.title || 'Interactive route map') + '"></div>' +
          '<div id="route-map-fallback" class="route-map-fallback" hidden>' +
            '<p class="route-fallback-note">Interactive map tiles could not load. Every route stop and Google Maps link is listed below:</p>' +
            '<ol class="route-fallback-list">' + fallbackItemsHtml + '</ol>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function initRouteMap(routeData, meta, isFinalized) {
    destroyRouteMap();
    if (!routeData || !Array.isArray(routeData.stops) || routeData.stops.length === 0) return;

    var mapEl = document.getElementById('route-map');
    var chipsEl = document.getElementById('route-map-chips');
    var fallbackEl = document.getElementById('route-map-fallback');
    if (!mapEl) return;

    /* Graceful fallback if Leaflet failed to load */
    if (!window.L || typeof window.L.map !== 'function') {
      mapEl.hidden = true;
      if (chipsEl) chipsEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    var L = window.L;
    var tilesMeta = (meta && meta.tiles) || {};
    var lightTileUrl = tilesMeta.light || 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    var lightRefUrl = tilesMeta.lightReference != null
      ? tilesMeta.lightReference
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
    var darkTileUrl = tilesMeta.dark || 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    var darkRefUrl = tilesMeta.darkReference != null
      ? tilesMeta.darkReference
      : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
    var tileSubdomains = tilesMeta.subdomains || '';
    var tileMaxZoom = tilesMeta.maxZoom || 16;
    var tileAttribution = tilesMeta.attribution || 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors';

    var currentTheme = getActiveTheme();
    var center = Array.isArray(routeData.defaultCenter) ? routeData.defaultCenter : [routeData.stops[0].lat, routeData.stops[0].lng];
    var defaultZoom = typeof routeData.defaultZoom === 'number' ? routeData.defaultZoom : 6;
    var boundsPadding = Array.isArray(routeData.boundsPadding) ? routeData.boundsPadding : [36, 36];

    var map = L.map(mapEl, {
      center: center,
      zoom: defaultZoom,
      maxZoom: tileMaxZoom,
      scrollWheelZoom: false,
      zoomControl: true
    });

    var baseLayerOpts = {
      maxZoom: tileMaxZoom,
      attribution: tileAttribution,
      zIndex: 1
    };
    if (tileSubdomains) baseLayerOpts.subdomains = tileSubdomains;

    var tileLayer = L.tileLayer(currentTheme === 'dark' ? darkTileUrl : lightTileUrl, baseLayerOpts).addTo(map);

    var refLayerOpts = {
      maxZoom: tileMaxZoom,
      attribution: '',
      zIndex: 2
    };
    if (tileSubdomains) refLayerOpts.subdomains = tileSubdomains;

    var initialRefUrl = currentTheme === 'dark' ? darkRefUrl : lightRefUrl;
    var refTileLayer = initialRefUrl ? L.tileLayer(initialRefUrl, refLayerOpts).addTo(map) : null;

    var stopById = Object.create(null);
    var markersById = Object.create(null);
    var latLngs = [];

    routeData.stops.forEach(function (stop) {
      stopById[stop.id] = stop;
      latLngs.push([stop.lat, stop.lng]);
    });

    /* Draw route polylines first so markers sit crisply on top */
    var segmentEntries = [];
    var segments = Array.isArray(routeData.segments) ? routeData.segments : [];
    segments.forEach(function (seg) {
      var fromStop = stopById[seg.from];
      var toStop = stopById[seg.to];
      if (!fromStop || !toStop) return;

      var curveFactor = 0;
      if (seg.isReturn) {
        curveFactor = 0.18;
      } else if (seg.mode === 'flight') {
        curveFactor = 0.14;
      } else if (seg.isDayTrip) {
        curveFactor = 0.10;
      }

      var pts = buildArcPoints([fromStop.lat, fromStop.lng], [toStop.lat, toStop.lng], curveFactor);
      var style = getSegmentStyle(seg, isFinalized, currentTheme);
      var line = L.polyline(pts, style).addTo(map);

      if (seg.label) {
        line.bindTooltip(esc(seg.label), {
          sticky: true,
          direction: 'top',
          offset: [0, -6],
          className: 'route-map-tooltip',
          opacity: 0.96
        });
      }

      line.on('mouseover', function () {
        var base = getSegmentStyle(seg, isFinalized, getActiveTheme());
        line.setStyle({ weight: base.weight + 1.4, opacity: 1 });
      });
      line.on('mouseout', function () {
        line.setStyle(getSegmentStyle(seg, isFinalized, getActiveTheme()));
      });

      segmentEntries.push({ seg: seg, line: line });
    });

    function setActiveChip(stopId) {
      if (!chipsEl) return;
      var chips = chipsEl.querySelectorAll('[data-map-stop]');
      for (var i = 0; i < chips.length; i++) {
        var isMatch = chips[i].getAttribute('data-map-stop') === stopId;
        chips[i].classList.toggle('is-active', isMatch);
      }
      Object.keys(markersById).forEach(function (id) {
        var el = markersById[id].getElement();
        if (el) el.classList.toggle('is-selected', id === stopId);
      });
    }

    /* Draw day-trip markers first, then base markers on top (higher zIndexOffset) */
    var orderedStops = routeData.stops.slice().sort(function (a, b) {
      var aBase = a.kind === 'base' ? 1 : 0;
      var bBase = b.kind === 'base' ? 1 : 0;
      if (aBase !== bBase) return aBase - bBase;
      return (a.order || 0) - (b.order || 0);
    });

    orderedStops.forEach(function (stop) {
      var isBase = stop.kind === 'base';
      var icon = isBase
        ? L.divIcon({
            className: 'route-marker-wrapper',
            html: '<div class="route-marker-base">' + esc(stop.order) + '</div>',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            popupAnchor: [0, -16]
          })
        : L.divIcon({
            className: 'route-marker-wrapper',
            html: '<div class="route-marker-daytrip"><span aria-hidden="true">&#9733;</span></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
            popupAnchor: [0, -12]
          });

      var marker = L.marker([stop.lat, stop.lng], {
        icon: icon,
        zIndexOffset: isBase ? 300 : 120,
        title: stop.name
      }).addTo(map);

      marker.bindPopup(buildStopPopupHtml(stop), {
        className: 'route-map-popup',
        maxWidth: 272,
        minWidth: 210
      });

      marker.on('click', function () {
        setActiveChip(stop.id);
      });

      markersById[stop.id] = marker;
    });

    var bounds = L.latLngBounds(latLngs);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: boundsPadding, maxZoom: 11 });
    }

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (chipsEl) {
      chipsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-map-stop]');
        if (!btn) return;
        var targetId = btn.getAttribute('data-map-stop');
        if (targetId === 'full-route') {
          map.closePopup();
          setActiveChip('full-route');
          if (bounds.isValid()) {
            map.fitBounds(bounds, {
              padding: boundsPadding,
              maxZoom: 11,
              animate: !prefersReducedMotion
            });
          }
          return;
        }

        var stop = stopById[targetId];
        var marker = markersById[targetId];
        if (!stop || !marker) return;

        setActiveChip(targetId);
        var focusZoom = stop.kind === 'daytrip' ? 11 : Math.min(11, Math.max(defaultZoom + 3, 10));
        if (prefersReducedMotion) {
          map.setView([stop.lat, stop.lng], focusZoom, { animate: false });
          marker.openPopup();
        } else {
          map.flyTo([stop.lat, stop.lng], focusZoom, { duration: 0.7 });
          marker.openPopup();
        }
      });
    }

    /* Seamless Light/Dark tile & polyline switching */
    function applyMapTheme() {
      var nextTheme = getActiveTheme();
      if (nextTheme === currentTheme) return;
      currentTheme = nextTheme;
      tileLayer.setUrl(currentTheme === 'dark' ? darkTileUrl : lightTileUrl);
      var nextRefUrl = currentTheme === 'dark' ? darkRefUrl : lightRefUrl;
      if (nextRefUrl) {
        if (refTileLayer) {
          refTileLayer.setUrl(nextRefUrl);
        } else {
          refTileLayer = L.tileLayer(nextRefUrl, refLayerOpts).addTo(map);
        }
      } else if (refTileLayer) {
        map.removeLayer(refTileLayer);
        refTileLayer = null;
      }
      segmentEntries.forEach(function (entry) {
        entry.line.setStyle(getSegmentStyle(entry.seg, isFinalized, currentTheme));
      });
    }

    var observer = null;
    if (typeof window.MutationObserver === 'function') {
      observer = new MutationObserver(function () {
        applyMapTheme();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

    var mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var mediaListener = function () { applyMapTheme(); };
    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', mediaListener);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(mediaListener);
      }
    }

    /* Ensure tile sizing settles cleanly after layout paint */
    window.requestAnimationFrame(function () {
      if (activeMapState && activeMapState.map === map) {
        map.invalidateSize(false);
      }
    });

    activeMapState = {
      map: map,
      observer: observer,
      mediaQuery: mediaQuery,
      mediaListener: mediaListener
    };
  }

  /* ── Render Itinerary Page ───────────────────────────────── */

  function renderItinerary(slug, data, routeMaps) {
    var root = document.getElementById('itinerary-root');
    if (!root) return;

    destroyRouteMap();

    var cfg = DEST_CONFIG[slug];
    var flow = data.sampleFlow || {};
    var isFinal = Boolean(flow.isFinalized);
    var days = Array.isArray(flow.days) ? flow.days : [];
    var summaryBullets = Array.isArray(flow.summaryBullets) ? flow.summaryBullets : [];
    var locked = Array.isArray(data.lockedDecisions) ? data.lockedDecisions : [];
    var foodHits = Array.isArray(data.foodHits) ? data.foodHits : [];
    var traps = Array.isArray(data.trapsToSkip) ? data.trapsToSkip : [];
    var heroPhoto = data.heroPhoto || {};

    var destTitle = data.title || cfg.label;
    var flightsUrl = 'travel.html?dest=' + encodeURIComponent(cfg.travelId);

    document.title = destTitle + ' Itinerary \u00b7 2027 Travel Guide';

    var footerMeta = document.getElementById('footer-meta');
    if (footerMeta) {
      footerMeta.textContent = destTitle + ' \u00b7 ' + (isFinal ? 'Finalized Custom Itinerary' : 'Draft Sample Itinerary') + ' \u00b7 ' + days.length + ' Days.';
    }

    var statusHtml = isFinal
      ? '<span class="status-badge is-finalized">&check; Finalized Custom Itinerary</span>'
      : '<span class="status-badge is-draft">Draft Sample Itinerary</span>';

    /* 1. Compact Hero */
    var heroHtml = (
      '<section class="itin-hero" aria-labelledby="itin-title">' +
        (heroPhoto.src
          ? '<div class="itin-hero-media"><img src="' + esc(heroPhoto.src) + '" alt="' + esc(heroPhoto.alt || destTitle) + '" width="1600" height="900" fetchpriority="high"></div>'
          : '') +
        '<div class="itin-hero-scrim" aria-hidden="true"></div>' +
        '<div class="itin-hero-inner">' +
          '<div class="itin-hero-top">' +
            statusHtml +
            (data.eyebrow ? '<span class="itin-hero-eyebrow">' + esc(data.eyebrow) + '</span>' : '') +
          '</div>' +
          '<h1 class="itin-hero-title" id="itin-title">' + esc(destTitle) + ' Itinerary</h1>' +
          '<div class="itin-hero-actions">' +
            '<a class="btn btn-primary" href="' + esc(cfg.optionsUrl) + '">Explore Options &amp; Photos &rarr;</a>' +
            '<a class="btn btn-hero-secondary" href="' + esc(flightsUrl) + '">Flights &amp; Points &rarr;</a>' +
            ((slug === 'japan' || slug === 'hawaii')
              ? '<a class="btn btn-hero-secondary" href="skincare.html#' + esc(slug) + '">Skincare &amp; Head Spas &rarr;</a>' +
                (slug === 'japan' ? '<a class="btn btn-hero-secondary" href="shopping.html">Shopping Guide &rarr;</a>' : '') +
                '<a class="btn btn-hero-secondary" href="budget.html">Real Budget &rarr;</a>'
              : '') +
          '</div>' +
        '</div>' +
        (heroPhoto.credit ? '<div class="itin-hero-credit">Photo: ' + esc(heroPhoto.credit) + '</div>' : '') +
      '</section>'
    );

    /* 2. Locked-In Choices (when present) */
    var lockedHtml = '';
    if (locked.length > 0) {
      lockedHtml = (
        '<section class="itin-section" aria-labelledby="locked-heading">' +
          '<div class="itin-section-head">' +
            '<div>' +
              '<p class="itin-kicker">Confirmed Decisions</p>' +
              '<h2 class="itin-section-title" id="locked-heading">Locked-In Choices</h2>' +
            '</div>' +
            '<span class="itin-meta-pill">' + locked.length + ' Locked</span>' +
          '</div>' +
          '<dl class="locked-grid">' +
            locked.map(function (item) {
              return (
                '<div class="locked-item">' +
                  '<dt>' + esc(item.label) + '</dt>' +
                  '<dd>' + esc(item.value) + '</dd>' +
                '</div>'
              );
            }).join('') +
          '</dl>' +
        '</section>'
      );
    }

    /* 3. Overview & Realistic Budget (2x2 Grid when summaryBullets exist) */
    var overviewBodyHtml = '';
    if (summaryBullets.length > 0) {
      overviewBodyHtml = (
        '<dl class="overview-grid">' +
          summaryBullets.map(function (item) {
            return (
              '<div class="overview-tile">' +
                '<dt>' + esc(item.label) + '</dt>' +
                '<dd>' + esc(item.text) + '</dd>' +
              '</div>'
            );
          }).join('') +
        '</dl>'
      );
    } else if (flow.note) {
      overviewBodyHtml = '<div class="overview-segments">' + formatOverviewNote(flow.note) + '</div>';
    }

    var overviewHtml = '';
    if (flow.title || overviewBodyHtml) {
      overviewHtml = (
        '<section class="itin-section" aria-labelledby="overview-heading">' +
          '<div class="itin-section-head">' +
            '<div>' +
              '<p class="itin-kicker">Route &amp; Budget Summary</p>' +
              '<h2 class="itin-section-title" id="overview-heading">Overview &amp; Realistic Budget</h2>' +
            '</div>' +
          '</div>' +
          '<div class="overview-card">' +
            (flow.title ? '<h3 class="overview-title">' + esc(flow.title) + '</h3>' : '') +
            overviewBodyHtml +
          '</div>' +
        '</section>'
      );
    }

    /* 4. Interactive Editorial Route Map (between Overview and Day-by-Day) */
    var routeData = routeMaps && routeMaps[slug] ? routeMaps[slug] : null;
    var routeMapHtml = renderRouteMapSection(routeData, isFinal);

    /* 5. Visual Day-by-Day Schedule */
    var scheduleHtml = '';
    if (days.length > 0) {
      scheduleHtml = (
        '<section class="itin-section' + (isFinal ? ' is-finalized-flow' : '') + '" aria-labelledby="schedule-heading">' +
          '<div class="itin-section-head">' +
            '<div>' +
              '<p class="itin-kicker">Step by Step</p>' +
              '<h2 class="itin-section-title" id="schedule-heading">Day-by-Day Schedule</h2>' +
            '</div>' +
            '<span class="itin-meta-pill">' + days.length + ' Days</span>' +
          '</div>' +
          '<ol class="day-list">' +
            days.map(renderDayCard).join('') +
          '</ol>' +
        '</section>'
      );
    }

    /* 5. Collapsed Drawers: Curated Food Hits & Traps to Skip */
    var foodDrawerHtml = '';
    if (foodHits.length > 0) {
      foodDrawerHtml = (
        '<details class="itin-drawer">' +
          '<summary>' +
            '<span class="drawer-summary-left">' +
              '<span class="drawer-title">Curated Food Hits</span>' +
              '<span class="drawer-count">' + foodHits.length + ' Picks</span>' +
            '</span>' +
            ICON_CHEVRON +
          '</summary>' +
          '<div class="drawer-body">' +
            foodHits.map(function (f) {
              return (
                '<article class="drawer-card">' +
                  '<h3 class="drawer-card-title">' + esc(f.dish) + '</h3>' +
                  (f.where ? '<p class="drawer-card-meta">' + esc(f.where) + '</p>' : '') +
                  (f.note ? '<p class="drawer-card-note">' + esc(f.note) + '</p>' : '') +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</details>'
      );
    }

    var trapsDrawerHtml = '';
    if (traps.length > 0) {
      trapsDrawerHtml = (
        '<details class="itin-drawer">' +
          '<summary>' +
            '<span class="drawer-summary-left">' +
              '<span class="drawer-title">Traps to Skip &amp; Smarter Swaps</span>' +
              '<span class="drawer-count">' + traps.length + ' Watch-Outs</span>' +
            '</span>' +
            ICON_CHEVRON +
          '</summary>' +
          '<div class="drawer-body">' +
            traps.map(function (t) {
              return (
                '<article class="drawer-card">' +
                  '<h3 class="drawer-card-trap">Skip: ' + esc(t.trap) + '</h3>' +
                  (t.swap ? '<p class="drawer-card-swap">Instead: ' + esc(t.swap) + '</p>' : '') +
                  (t.why ? '<p class="drawer-card-note">' + esc(t.why) + '</p>' : '') +
                '</article>'
              );
            }).join('') +
          '</div>' +
        '</details>'
      );
    }

    var drawersHtml = (foodDrawerHtml || trapsDrawerHtml)
      ? '<section class="drawers-stack" aria-label="Food hits and traps to skip">' + foodDrawerHtml + trapsDrawerHtml + '</section>'
      : '';

    root.innerHTML = (
      heroHtml +
      '<div class="itin-shell">' +
        lockedHtml +
        overviewHtml +
        routeMapHtml +
        scheduleHtml +
        drawersHtml +
      '</div>'
    );

    if (routeData) {
      initRouteMap(routeData, routeMaps && routeMaps.meta, isFinal);
    }
  }

  function renderError(slug, err) {
    destroyRouteMap();
    var root = document.getElementById('itinerary-root');
    if (!root) return;
    var cfg = DEST_CONFIG[slug] || DEST_CONFIG.japan;
    var msg = err && err.message ? err.message : 'Unable to fetch itinerary JSON.';
    root.innerHTML = (
      '<div class="itin-shell">' +
        '<div class="itin-status-card">' +
          '<h2>Could not load ' + esc(cfg.label) + ' itinerary</h2>' +
          '<p>' + esc(msg) + '</p>' +
          '<a class="btn btn-primary" href="travel.html">&larr; Back to Travel Guide</a>' +
        '</div>' +
      '</div>'
    );
  }

  /* ==========================================================================
     EDITORIAL MAGAZINE EXPERIENCE (itinerary.html?dest=japan | dest=hawaii)
     Clean Editorial Hero + Expanded Interactive Region/Per-Day Map + Day Grid
     ========================================================================== */

  function magSafeUrl(url) {
    var raw = String(url || '').trim();
    return /^https?:\/\//i.test(raw) ? raw : '';
  }

  function magResolvePhotoSrc(rawPhoto, fallback) {
    if (!rawPhoto) return fallback || '';
    if (typeof rawPhoto === 'string') return rawPhoto;
    if (typeof rawPhoto === 'object' && rawPhoto.src) return rawPhoto.src;
    return fallback || '';
  }

  function pickColor(val) {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (typeof val === 'object' && typeof val.color === 'string') return val.color;
    return '';
  }

  function pickInk(val, fallback) {
    if (val && typeof val === 'object' && typeof val.ink === 'string') return val.ink;
    return fallback;
  }

  function magCategoryMeta(catKey, dataCategories) {
    var key = String(catKey || 'sight').trim().toLowerCase();
    var def = MAG_DEFAULT_CATEGORIES[key] || MAG_DEFAULT_CATEGORIES.sight;
    var custom = dataCategories && dataCategories[key] ? dataCategories[key] : null;
    var isDark = getActiveTheme() === 'dark';
    var lightColor = pickColor(custom && custom.lightColor) || pickColor(custom && custom.light) || pickColor(custom && custom.color) || def.light;
    var darkColor = pickColor(custom && custom.darkColor) || pickColor(custom && custom.dark) || pickColor(custom && custom.color) || def.dark;
    var lightInk = pickInk(custom && custom.light, '#FFFDF9');
    var darkInk = pickInk(custom && custom.dark, '#131210');
    return {
      key: MAG_DEFAULT_CATEGORIES[key] ? key : 'sight',
      label: (custom && custom.label) || def.label,
      color: isDark ? darkColor : lightColor,
      ink: isDark ? darkInk : lightInk
    };
  }

  function jpGeoCityForLatLng(lat, lng) {
    if (typeof lat !== 'number' || typeof lng !== 'number' || !isFinite(lat) || !isFinite(lng)) {
      return '';
    }
    if (lng >= 139.35) return 'tokyo';
    if (lng >= 138.8 && lng < 139.35 && lat >= 35.05 && lat <= 35.45) return 'hakone';
    if (lng >= 135.65 && lng <= 136.05 && lat >= 34.55 && lat <= 35.25) return 'kyoto';
    if (lng >= 134.45 && lng < 135.65 && lat >= 34.45 && lat <= 35.05) return 'osaka';
    return '';
  }

  function isPointInBounds(lat, lng, bounds) {
    if (!Array.isArray(bounds) || bounds.length !== 2) return false;
    var sw = bounds[0];
    var ne = bounds[1];
    if (!Array.isArray(sw) || !Array.isArray(ne) || sw.length < 2 || ne.length < 2) return false;
    var minLat = Math.min(sw[0], ne[0]);
    var maxLat = Math.max(sw[0], ne[0]);
    var minLng = Math.min(sw[1], ne[1]);
    var maxLng = Math.max(sw[1], ne[1]);
    return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
  }

  function magNormalizeCities(slug, data) {
    var rawCities = (data.overview && Array.isArray(data.overview.clusters) && data.overview.clusters.length > 0)
      ? data.overview.clusters
      : (Array.isArray(data.cities) && data.cities.length > 0
          ? data.cities
          : (data.overview && Array.isArray(data.overview.cities) ? data.overview.cities : []));
    var boundsMap = (data.cityBounds && typeof data.cityBounds === 'object') ? data.cityBounds : {};

    if (rawCities.length > 0) {
      return rawCities
        .filter(function (src) { return src && src.id; })
        .map(function (src) {
          var id = String(src.id).trim().toLowerCase();
          var center = Array.isArray(src.center) && src.center.length >= 2 ? src.center : null;
          var lat = typeof src.lat === 'number' ? src.lat : (center ? center[0] : null);
          var lng = typeof src.lng === 'number' ? src.lng : (center ? center[1] : null);
          var days = Array.isArray(src.days) ? src.days.map(Number).filter(isFinite) : [];
          var name = src.name || src.shortName || id;
          var shortName = src.shortName || name;
          var pillLabel = src.pillLabel || (src.daysLabel ? (name + ' (' + src.daysLabel + ')') : name);
          var filterLabel = src.filterLabel || shortName;
          var bounds = src.bounds || boundsMap[id] || null;
          return {
            id: id,
            name: name,
            shortName: shortName,
            pillLabel: pillLabel,
            filterLabel: filterLabel,
            subtitle: src.subtitle || '',
            days: days,
            lat: lat,
            lng: lng,
            zoom: typeof src.zoom === 'number' ? src.zoom : 12,
            bounds: bounds
          };
        });
    }

    if (slug === 'japan') {
      return JP_DEFAULT_CITIES.map(function (def) {
        return {
          id: def.id,
          name: def.name,
          shortName: def.filterLabel || def.name,
          pillLabel: def.pillLabel,
          filterLabel: def.filterLabel,
          subtitle: '',
          days: def.days.slice(),
          lat: def.lat,
          lng: def.lng,
          zoom: def.zoom,
          bounds: boundsMap[def.id] || null
        };
      });
    }

    return [];
  }

  function resolveStopCityId(slug, stop, dayObj, dayNum, cities, cityById, hasCoords) {
    var explicitStop = String(stop.cityId || stop.clusterId || stop.regionId || '').trim().toLowerCase();
    if (explicitStop && cityById[explicitStop]) return explicitStop;

    if (slug === 'japan' && hasCoords) {
      var jpCity = jpGeoCityForLatLng(stop.lat, stop.lng);
      if (jpCity && cityById[jpCity]) return jpCity;
    }

    if (hasCoords && cities.length > 0) {
      var boundMatches = cities.filter(function (c) {
        return c.bounds && isPointInBounds(stop.lat, stop.lng, c.bounds);
      });
      if (boundMatches.length === 1) return boundMatches[0].id;
      if (boundMatches.length > 1) {
        var dayPreferred = boundMatches.filter(function (c) { return c.days.indexOf(dayNum) !== -1; });
        var pool = dayPreferred.length > 0 ? dayPreferred : boundMatches;
        var bestBound = pool[0];
        var bestBoundDist = Infinity;
        pool.forEach(function (c) {
          if (typeof c.lat !== 'number' || typeof c.lng !== 'number') return;
          var d = Math.pow(stop.lat - c.lat, 2) + Math.pow(stop.lng - c.lng, 2);
          if (d < bestBoundDist) {
            bestBoundDist = d;
            bestBound = c;
          }
        });
        return bestBound.id;
      }
    }

    var explicitDay = String(dayObj.cityId || dayObj.clusterId || dayObj.regionId || '').trim().toLowerCase();
    if (explicitDay && cityById[explicitDay]) return explicitDay;

    if (hasCoords && cities.length > 0) {
      var nearest = null;
      var nearestDist = Infinity;
      cities.forEach(function (c) {
        if (typeof c.lat !== 'number' || typeof c.lng !== 'number') return;
        var d = Math.pow(stop.lat - c.lat, 2) + Math.pow(stop.lng - c.lng, 2);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = c;
        }
      });
      if (nearest) return nearest.id;
    }

    for (var i = 0; i < cities.length; i++) {
      if (cities[i].days.indexOf(dayNum) !== -1) return cities[i].id;
    }
    return cities.length > 0 ? cities[0].id : '';
  }

  function magCollectAllStops(slug, data, cities) {
    var days = Array.isArray(data.days) ? data.days : [];
    var cityById = Object.create(null);
    cities.forEach(function (c) { cityById[c.id] = c; });

    var all = [];
    days.forEach(function (dayObj) {
      var dayNum = Number(dayObj.day);
      var stops = Array.isArray(dayObj.stops) ? dayObj.stops : [];
      stops.forEach(function (stop, idx) {
        if (!stop) return;
        var hasCoords = typeof stop.lat === 'number' && typeof stop.lng === 'number' && isFinite(stop.lat) && isFinite(stop.lng);
        var resolvedCity = resolveStopCityId(slug, stop, dayObj, dayNum, cities, cityById, hasCoords);
        all.push({
          stop: stop,
          dayObj: dayObj,
          dayNum: dayNum,
          order: stop.order || (idx + 1),
          cityId: resolvedCity,
          hasCoords: hasCoords
        });
      });
    });
    return all;
  }

  function magExtractStopLinks(stop) {
    var links = Array.isArray(stop.links) ? stop.links : [];
    var official = null;
    var maps = null;

    links.forEach(function (lnk) {
      if (!lnk || !lnk.url) return;
      var href = magSafeUrl(lnk.url);
      if (!href) return;
      var label = String(lnk.label || '').trim();
      var isMap = /google\.\w+\/maps|maps\.app\.goo\.gl/i.test(href) || /google\s*maps/i.test(label);
      if (isMap) {
        if (!maps) maps = { label: label || 'Google Maps', url: href };
      } else {
        if (!official) official = { label: label || 'Official Website', url: href };
      }
    });

    if (!maps && typeof stop.lat === 'number' && typeof stop.lng === 'number') {
      maps = { label: 'Google Maps', url: googleMapsUrl(stop.lat, stop.lng) };
    }

    return { official: official, maps: maps };
  }

  function magBuildStopPopupHtml(slug, entry, categories) {
    var stop = entry.stop;
    var dayObj = entry.dayObj;
    var catMeta = magCategoryMeta(stop.category, categories);
    var linkPair = magExtractStopLinks(stop);
    var photoSrc = magResolvePhotoSrc(stop.photo, magResolvePhotoSrc(dayObj.heroPhoto, ''));
    var dayBadge = (dayObj.dayLabel || ('Day ' + entry.dayNum)) + (dayObj.date ? ' \u00b7 ' + dayObj.date : '');
    var dayHref = 'day.html?dest=' + encodeURIComponent(slug) + '&day=' + encodeURIComponent(String(entry.dayNum)) + (stop.id ? '#stop-' + encodeURIComponent(stop.id) : '');

    var thumbHtml = photoSrc
      ? (
        '<div class="jp-pop-thumb">' +
          '<img src="' + esc(photoSrc) + '" alt="' + esc(stop.photoAlt || stop.title) + '" loading="lazy">' +
          '<span class="jp-pop-day-badge">' + esc(dayBadge) + '</span>' +
        '</div>'
      )
      : '';

    var metaText = [stop.time, stop.neighborhood].filter(Boolean).join(' \u00b7 ');
    var linksHtml = (
      '<div class="jp-pop-links">' +
        (linkPair.official
          ? '<a class="jp-pop-ext" href="' + esc(linkPair.official.url) + '" target="_blank" rel="noopener noreferrer">' + esc(linkPair.official.label) + ' &nearr;</a>'
          : '') +
        (linkPair.maps
          ? '<a class="jp-pop-ext" href="' + esc(linkPair.maps.url) + '" target="_blank" rel="noopener noreferrer">Google Maps &nearr;</a>'
          : '') +
      '</div>'
    );

    return (
      '<div class="jp-pop-card">' +
        thumbHtml +
        '<div class="jp-pop-body">' +
          '<div class="jp-pop-meta">' +
            '<span class="jp-pop-cat"><span class="jp-cat-dot" style="--chip-dot:' + esc(catMeta.color) + '"></span>' + esc(catMeta.label) + '</span>' +
            (!photoSrc ? '<span>' + esc(dayBadge) + '</span>' : '') +
            (metaText ? '<span>' + esc(metaText) + '</span>' : '') +
          '</div>' +
          '<h4 class="jp-pop-title">' + esc(stop.title) + '</h4>' +
          linksHtml +
          '<a class="jp-pop-day-cta" href="' + esc(dayHref) + '">Open Day ' + esc(entry.dayNum) + ' Page &rarr;</a>' +
        '</div>' +
      '</div>'
    );
  }

  function initExplorerMap(slug, data, cities, allStops) {
    destroyRouteMap();

    var mapEl = document.getElementById('jp-explorer-map');
    var controlsEl = document.getElementById('jp-map-controls');
    var statusEl = document.getElementById('jp-map-statusbar');
    var fallbackEl = document.getElementById('jp-map-fallback');
    if (!mapEl) return;

    if (!window.L || typeof window.L.map !== 'function') {
      mapEl.hidden = true;
      if (controlsEl) controlsEl.hidden = true;
      if (statusEl) statusEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    var L = window.L;
    var cfg = DEST_CONFIG[slug] || DEST_CONFIG.japan;
    var days = Array.isArray(data.days) ? data.days : [];
    var categories = data.categories || {};
    var currentTheme = getActiveTheme();
    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var cityById = Object.create(null);
    cities.forEach(function (c) { cityById[c.id] = c; });

    var dayByNum = Object.create(null);
    days.forEach(function (d) { dayByNum[Number(d.day)] = d; });

    var stopsByCity = Object.create(null);
    cities.forEach(function (c) { stopsByCity[c.id] = []; });
    allStops.forEach(function (entry) {
      if (!entry.hasCoords) return;
      if (stopsByCity[entry.cityId]) {
        stopsByCity[entry.cityId].push(entry);
      }
    });

    var firstCityCenter = cities.length > 0 && typeof cities[0].lat === 'number' && typeof cities[0].lng === 'number'
      ? [cities[0].lat, cities[0].lng]
      : (allStops.length > 0 && allStops[0].hasCoords ? [allStops[0].stop.lat, allStops[0].stop.lng] : [0, 0]);
    var overviewCenter = (data.overview && Array.isArray(data.overview.center) && data.overview.center.length >= 2)
      ? data.overview.center
      : firstCityCenter;
    var overviewZoom = (data.overview && typeof data.overview.zoom === 'number') ? data.overview.zoom : 7;
    var overviewBounds = (data.overview && Array.isArray(data.overview.bounds) && data.overview.bounds.length === 2)
      ? data.overview.bounds
      : ((data.cityBounds && data.cityBounds.overview) || null);
    var overviewPolylines = (data.overview && Array.isArray(data.overview.polylines) && data.overview.polylines.length > 0)
      ? data.overview.polylines
      : (slug === 'japan' ? JP_OVERVIEW_LEGS : []);

    var map = L.map(mapEl, {
      center: overviewCenter,
      zoom: overviewZoom,
      maxZoom: MAG_ESRI_TILES.maxZoom,
      scrollWheelZoom: false,
      zoomControl: true
    });

    var baseLayer = L.tileLayer(
      currentTheme === 'dark' ? MAG_ESRI_TILES.darkBase : MAG_ESRI_TILES.lightBase,
      { maxZoom: MAG_ESRI_TILES.maxZoom, attribution: MAG_ESRI_TILES.attribution, zIndex: 1 }
    ).addTo(map);

    var refLayer = L.tileLayer(
      currentTheme === 'dark' ? MAG_ESRI_TILES.darkRef : MAG_ESRI_TILES.lightRef,
      { maxZoom: MAG_ESRI_TILES.maxZoom, attribution: '', zIndex: 2 }
    ).addTo(map);

    var activeLayerGroup = L.layerGroup().addTo(map);

    /* View state: mode = 'overview' | 'city' | 'day' */
    var viewState = {
      mode: 'overview',
      cityId: null,
      dayNum: null,
      catFilter: 'all'
    };

    function syncFilterPills() {
      if (!controlsEl) return;
      var scopeBtns = controlsEl.querySelectorAll('[data-map-scope]');
      for (var i = 0; i < scopeBtns.length; i++) {
        var val = scopeBtns[i].getAttribute('data-map-scope');
        var active = (viewState.mode === 'overview' && val === 'overview') ||
          (viewState.mode === 'city' && val === viewState.cityId);
        scopeBtns[i].classList.toggle('is-active', active);
        scopeBtns[i].setAttribute('aria-pressed', active ? 'true' : 'false');
      }

      var dayBtns = controlsEl.querySelectorAll('[data-map-day]');
      for (var j = 0; j < dayBtns.length; j++) {
        var dVal = parseInt(dayBtns[j].getAttribute('data-map-day'), 10);
        var dActive = viewState.mode === 'day' && dVal === viewState.dayNum;
        dayBtns[j].classList.toggle('is-active', dActive);
        dayBtns[j].setAttribute('aria-pressed', dActive ? 'true' : 'false');
      }
    }

    function renderStatusBar(contextInfo) {
      if (!statusEl) return;

      if (viewState.mode === 'overview') {
        var routeNames = cities.map(function (c) { return c.name; }).join(' \u2192 ');
        if (slug === 'japan' && cities.length > 0 && cities[0].id === 'tokyo') {
          routeNames = routeNames + ' \u2192 Tokyo';
        }
        var markerNoun = slug === 'japan' ? 'city' : 'region';
        statusEl.innerHTML = (
          '<div class="jp-map-status-left">' +
            '<p class="jp-map-status-title">All ' + esc(cfg.label) + ' Route Overview</p>' +
            '<span class="jp-map-status-sub">' + esc(routeNames) + ' &middot; Click any ' + markerNoun + ' marker to zoom into all planned stops</span>' +
          '</div>'
        );
        return;
      }

      if (viewState.mode === 'city') {
        var city = cityById[viewState.cityId];
        var cityStops = stopsByCity[viewState.cityId] || [];
        var counts = Object.create(null);
        cityStops.forEach(function (entry) {
          var key = magCategoryMeta(entry.stop.category, categories).key;
          counts[key] = (counts[key] || 0) + 1;
        });

        var catOrder = ['sight', 'food', 'hotel', 'shopping', 'nightlife', 'transit'];
        var catChips = (
          '<button type="button" class="jp-cat-chip' + (viewState.catFilter === 'all' ? ' is-active' : '') + '" data-map-cat="all">All (' + cityStops.length + ')</button>' +
          catOrder.filter(function (k) { return counts[k] > 0; }).map(function (k) {
            var meta = magCategoryMeta(k, categories);
            return (
              '<button type="button" class="jp-cat-chip' + (viewState.catFilter === k ? ' is-active' : '') + '" data-map-cat="' + esc(k) + '">' +
                '<span class="jp-cat-dot" style="--chip-dot:' + esc(meta.color) + '"></span>' +
                '<span>' + esc(meta.label) + ' (' + counts[k] + ')</span>' +
              '</button>'
            );
          }).join('')
        );

        statusEl.innerHTML = (
          '<div class="jp-map-status-left">' +
            '<p class="jp-map-status-title">' + esc(city ? city.name : '') + ' &middot; ' + cityStops.length + ' Planned Stops</p>' +
            '<div class="jp-cat-filter-row" role="toolbar" aria-label="Filter region pins by category">' + catChips + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-sm" data-map-scope="overview">&larr; All ' + esc(cfg.label) + '</button>'
        );
        return;
      }

      if (viewState.mode === 'day') {
        var dObj = dayByNum[viewState.dayNum];
        var stopCount = contextInfo && typeof contextInfo.count === 'number' ? contextInfo.count : 0;
        var label = dObj
          ? ((dObj.dayLabel || ('Day ' + viewState.dayNum)) + (dObj.date ? ' \u00b7 ' + dObj.date : '') + ' \u2014 ' + (dObj.title || ''))
          : ('Day ' + viewState.dayNum);
        statusEl.innerHTML = (
          '<div class="jp-map-status-left">' +
            '<p class="jp-map-status-title">' + esc(label) + '</p>' +
            '<span class="jp-map-status-sub">' + stopCount + (stopCount === 1 ? ' stop mapped' : ' numbered stops mapped') + '</span>' +
          '</div>' +
          '<a class="btn btn-primary btn-sm" href="day.html?dest=' + esc(slug) + '&amp;day=' + encodeURIComponent(String(viewState.dayNum)) + '">Open Full Day ' + esc(viewState.dayNum) + ' Page &rarr;</a>'
        );
      }
    }

    function fitMapBounds(bounds, maxZoom, animate) {
      if (!bounds || !bounds.isValid()) return;
      map.fitBounds(bounds, {
        padding: [48, 48],
        maxZoom: maxZoom,
        animate: animate && !prefersReducedMotion
      });
    }

    function renderOverviewMode(animate) {
      activeLayerGroup.clearLayers();
      var isDark = getActiveTheme() === 'dark';
      var linePrimary = isDark ? '#7CC5A8' : '#1F6A52';
      var lineAccent = isDark ? '#E2B066' : '#9A5B13';
      var lineReturn = isDark ? '#9E978B' : '#5E5A52';

      overviewPolylines.forEach(function (leg) {
        if (!leg) return;
        var isReturn = Boolean(leg.isReturn);
        var isFlightOrDayTrip = leg.mode === 'flight' || Boolean(leg.isDayTrip) || (Boolean(leg.dashed) && !isReturn);
        var pts = null;

        if (Array.isArray(leg.points) && leg.points.length >= 2) {
          if (leg.points.length === 2 && (leg.curveFactor || leg.mode === 'flight' || isReturn)) {
            var cf = typeof leg.curveFactor === 'number' ? leg.curveFactor : (isReturn ? 0.18 : 0.15);
            pts = buildArcPoints(leg.points[0], leg.points[1], cf);
          } else {
            pts = leg.points;
          }
        } else {
          var fromC = cityById[String(leg.from || '').toLowerCase()];
          var toC = cityById[String(leg.to || '').toLowerCase()];
          if (!fromC || !toC || typeof fromC.lat !== 'number' || typeof toC.lat !== 'number') return;
          var arcFactor = typeof leg.curveFactor === 'number'
            ? leg.curveFactor
            : (isReturn ? 0.19 : (leg.mode === 'flight' ? 0.15 : 0.06));
          pts = buildArcPoints([fromC.lat, fromC.lng], [toC.lat, toC.lng], arcFactor);
        }

        if (!pts || pts.length < 2) return;

        var line = L.polyline(pts, {
          color: isReturn ? lineReturn : (isFlightOrDayTrip ? lineAccent : linePrimary),
          weight: isReturn ? 2.6 : (isFlightOrDayTrip ? 2.8 : 3.4),
          opacity: isReturn ? 0.78 : (isFlightOrDayTrip ? 0.88 : 0.9),
          dashArray: (isReturn || isFlightOrDayTrip || leg.dashed) ? '7 7' : null
        }).addTo(activeLayerGroup);

        var tipText = leg.label || leg.shortLabel || '';
        if (tipText) {
          line.bindTooltip(esc(tipText), {
            sticky: true,
            direction: 'top',
            offset: [0, -6],
            className: 'route-map-tooltip',
            opacity: 0.96
          });
        }
      });

      var anchorPts = [];
      cities.forEach(function (city) {
        if (typeof city.lat !== 'number' || typeof city.lng !== 'number') return;
        var count = (stopsByCity[city.id] || []).length;
        anchorPts.push([city.lat, city.lng]);

        var icon = L.divIcon({
          className: 'jp-city-marker-wrap',
          html: (
            '<div class="jp-city-anchor">' +
              '<span class="jp-city-anchor-dot">' + esc(count) + '</span>' +
              '<span class="jp-city-anchor-name">' + esc(city.name) + '</span>' +
            '</div>'
          ),
          iconSize: [0, 0],
          iconAnchor: [0, 0]
        });

        var marker = L.marker([city.lat, city.lng], {
          icon: icon,
          zIndexOffset: 300,
          title: 'Zoom into ' + city.name + ' (' + count + ' planned stops)'
        }).addTo(activeLayerGroup);

        marker.on('click', function () {
          setMapView('city', city.id, null, 'all', true);
        });
      });

      if (overviewBounds && Array.isArray(overviewBounds) && overviewBounds.length === 2) {
        fitMapBounds(L.latLngBounds(overviewBounds), 9, animate);
      } else if (anchorPts.length) {
        fitMapBounds(L.latLngBounds(anchorPts), 9, animate);
      }
      renderStatusBar();
    }

    function renderCityMode(cityId, catFilter, animate) {
      activeLayerGroup.clearLayers();
      var city = cityById[cityId];
      var cityStops = stopsByCity[cityId] || [];
      var filtered = catFilter === 'all'
        ? cityStops
        : cityStops.filter(function (entry) {
            return magCategoryMeta(entry.stop.category, categories).key === catFilter;
          });

      var latLngs = [];
      filtered.forEach(function (entry, idx) {
        var catMeta = magCategoryMeta(entry.stop.category, categories);
        latLngs.push([entry.stop.lat, entry.stop.lng]);

        var icon = L.divIcon({
          className: 'jp-pin-wrap',
          html: '<div class="jp-cat-pin" style="--pin-color:' + esc(catMeta.color) + ';color:' + esc(catMeta.ink) + '">D' + esc(entry.dayNum) + '</div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -14]
        });

        var marker = L.marker([entry.stop.lat, entry.stop.lng], {
          icon: icon,
          zIndexOffset: 200 + idx,
          title: 'Day ' + entry.dayNum + ' · ' + entry.stop.title
        }).addTo(activeLayerGroup);

        marker.bindPopup(magBuildStopPopupHtml(slug, entry, categories), {
          className: 'jp-map-popup',
          maxWidth: 276,
          minWidth: 248
        });
      });

      if (latLngs.length === 1) {
        map.setView(latLngs[0], 14, { animate: animate && !prefersReducedMotion });
      } else if (latLngs.length > 1) {
        fitMapBounds(L.latLngBounds(latLngs), 14, animate);
      } else if (city && city.bounds && Array.isArray(city.bounds)) {
        fitMapBounds(L.latLngBounds(city.bounds), 13, animate);
      } else if (city && typeof city.lat === 'number' && typeof city.lng === 'number') {
        map.setView([city.lat, city.lng], city.zoom || 12, { animate: animate && !prefersReducedMotion });
      }

      renderStatusBar();
    }

    function renderDayMode(dayNum, animate) {
      activeLayerGroup.clearLayers();
      var dayStops = allStops.filter(function (entry) {
        return entry.dayNum === Number(dayNum) && entry.hasCoords;
      });

      var isDark = getActiveTheme() === 'dark';
      var latLngs = dayStops.map(function (e) { return [e.stop.lat, e.stop.lng]; });

      if (latLngs.length > 1) {
        L.polyline(latLngs, {
          color: isDark ? '#7FB3E6' : '#1D5482',
          weight: 3.2,
          opacity: isDark ? 0.92 : 0.86,
          dashArray: '7 7'
        }).addTo(activeLayerGroup);
      }

      dayStops.forEach(function (entry, idx) {
        var catMeta = magCategoryMeta(entry.stop.category, categories);
        var orderNum = entry.order || (idx + 1);
        var icon = L.divIcon({
          className: 'jp-pin-wrap',
          html: '<div class="jp-num-pin" style="--pin-color:' + esc(catMeta.color) + ';color:' + esc(catMeta.ink) + '">' + esc(orderNum) + '</div>',
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -17]
        });

        var marker = L.marker([entry.stop.lat, entry.stop.lng], {
          icon: icon,
          zIndexOffset: 240 + idx,
          title: orderNum + '. ' + entry.stop.title
        }).addTo(activeLayerGroup);

        marker.bindPopup(magBuildStopPopupHtml(slug, entry, categories), {
          className: 'jp-map-popup',
          maxWidth: 276,
          minWidth: 248
        });
      });

      if (latLngs.length === 1) {
        map.setView(latLngs[0], 14, { animate: animate && !prefersReducedMotion });
      } else if (latLngs.length > 1) {
        fitMapBounds(L.latLngBounds(latLngs), 15, animate);
      }

      renderStatusBar({ count: dayStops.length });
    }

    function setMapView(mode, cityId, dayNum, catFilter, animate) {
      viewState.mode = mode;
      viewState.cityId = cityId || null;
      viewState.dayNum = dayNum ? Number(dayNum) : null;
      viewState.catFilter = catFilter || 'all';
      syncFilterPills();

      if (mode === 'overview') {
        renderOverviewMode(animate);
      } else if (mode === 'city') {
        renderCityMode(viewState.cityId, viewState.catFilter, animate);
      } else if (mode === 'day') {
        renderDayMode(viewState.dayNum, animate);
      }
    }

    if (controlsEl) {
      controlsEl.addEventListener('click', function (e) {
        var scopeBtn = e.target.closest('[data-map-scope]');
        if (scopeBtn) {
          var scope = scopeBtn.getAttribute('data-map-scope');
          if (scope === 'overview') {
            setMapView('overview', null, null, 'all', true);
          } else {
            setMapView('city', scope, null, 'all', true);
          }
          return;
        }

        var dayBtn = e.target.closest('[data-map-day]');
        if (dayBtn) {
          var dNum = parseInt(dayBtn.getAttribute('data-map-day'), 10);
          setMapView('day', null, dNum, 'all', true);
        }
      });
    }

    if (statusEl) {
      statusEl.addEventListener('click', function (e) {
        var resetBtn = e.target.closest('[data-map-scope="overview"]');
        if (resetBtn) {
          setMapView('overview', null, null, 'all', true);
          return;
        }
        var catBtn = e.target.closest('[data-map-cat]');
        if (catBtn && viewState.mode === 'city') {
          var nextCat = catBtn.getAttribute('data-map-cat');
          setMapView('city', viewState.cityId, null, nextCat, false);
        }
      });
    }

    function applyMapTheme() {
      var nextTheme = getActiveTheme();
      if (nextTheme === currentTheme) return;
      currentTheme = nextTheme;
      baseLayer.setUrl(currentTheme === 'dark' ? MAG_ESRI_TILES.darkBase : MAG_ESRI_TILES.lightBase);
      refLayer.setUrl(currentTheme === 'dark' ? MAG_ESRI_TILES.darkRef : MAG_ESRI_TILES.lightRef);
      setMapView(viewState.mode, viewState.cityId, viewState.dayNum, viewState.catFilter, false);
    }

    var observer = null;
    if (typeof window.MutationObserver === 'function') {
      observer = new MutationObserver(applyMapTheme);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

    var mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    var mediaListener = function () { applyMapTheme(); };
    if (mediaQuery) {
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', mediaListener);
      } else if (typeof mediaQuery.addListener === 'function') {
        mediaQuery.addListener(mediaListener);
      }
    }

    /* Initial overview render */
    setMapView('overview', null, null, 'all', false);

    window.requestAnimationFrame(function () {
      if (activeMapState && activeMapState.map === map) {
        map.invalidateSize(false);
      }
    });

    activeMapState = {
      map: map,
      observer: observer,
      mediaQuery: mediaQuery,
      mediaListener: mediaListener
    };
  }

  function renderMagazine(slug, data) {
    var root = document.getElementById('itinerary-root');
    if (!root) return;

    destroyRouteMap();

    var cfg = DEST_CONFIG[slug] || DEST_CONFIG.japan;
    var days = Array.isArray(data.days) ? data.days : [];
    var cities = magNormalizeCities(slug, data);
    var allStops = magCollectAllStops(slug, data, cities);

    var heroSrc = magResolvePhotoSrc(data.heroPhoto, 'explore/media/' + slug + '/hero.jpg');
    var heroAlt = data.heroAlt || (data.heroPhoto && data.heroPhoto.alt) || (cfg.label + ' 2027 visual itinerary');
    var heroTitle = data.title || (cfg.label + ' \u00b7 2027');
    var heroSubtitle = data.subtitle || (cities.map(function (c) { return c.name; }).join(', ') + ' \u2014 ' + days.length + ' visual days with interactive maps and verified links.');
    var routeKicker = data.kicker || data.eyebrow || (
      days.length + ' Days \u00b7 ' + (
        slug === 'japan'
          ? 'Tokyo \u2192 Hakone \u2192 Kyoto \u2192 Osaka \u2192 Tokyo'
          : cities.map(function (c) { return c.name; }).join(' \u2192 ')
      )
    );

    document.title = (data.title ? (data.title + ' Itinerary') : (cfg.label + ' Itinerary')) + ' | Travel Guide';

    var footerMeta = document.getElementById('footer-meta');
    if (footerMeta) {
      footerMeta.textContent = heroTitle + ' \u00b7 ' + days.length + ' Curated Days \u00b7 ' + allStops.length + ' Mapped Stops';
    }

    var heroPillsHtml = (
      '<a class="jp-hero-pill" href="' + esc(cfg.optionsUrl) + '">Explore ' + esc(cfg.label) + ' Options &amp; Photos &rarr;</a>' +
      (slug === 'japan'
        ? '<a class="jp-hero-pill" href="shopping.html">Shopping Guide &rarr;</a>'
        : '<a class="jp-hero-pill" href="travel.html?dest=' + esc(cfg.travelId) + '">Flights &amp; Points &rarr;</a>') +
      '<a class="jp-hero-pill" href="budget.html">2027 Budget &rarr;</a>' +
      '<a class="jp-hero-pill" href="skincare.html#' + esc(slug) + '">Skincare &rarr;</a>'
    );

    /* 1. Clean Editorial Hero (NO Overview strip, NO Budget box, NO Locked-In Choices!) */
    var heroHtml = (
      '<section class="jp-hero" aria-labelledby="jp-hero-title">' +
        (heroSrc ? '<div class="jp-hero-media"><img src="' + esc(heroSrc) + '" alt="' + esc(heroAlt) + '" width="1600" height="900" fetchpriority="high"></div>' : '') +
        '<div class="jp-hero-scrim" aria-hidden="true"></div>' +
        '<div class="jp-hero-inner">' +
          '<p class="jp-hero-kicker">' + esc(routeKicker) + '</p>' +
          '<h1 class="jp-hero-title" id="jp-hero-title">' + esc(heroTitle) + '</h1>' +
          '<p class="jp-hero-subtitle">' + esc(heroSubtitle) + '</p>' +
          '<div class="jp-hero-pills">' +
            heroPillsHtml +
          '</div>' +
        '</div>' +
      '</section>'
    );

    /* 2. Expanded Interactive Region + Per-Day Map */
    var scopePillsHtml = (
      '<button type="button" class="jp-scope-pill is-active" data-map-scope="overview" aria-pressed="true">All ' + esc(cfg.label) + ' (Overview)</button>' +
      cities.map(function (c) {
        return '<button type="button" class="jp-scope-pill" data-map-scope="' + esc(c.id) + '" aria-pressed="false">' + esc(c.pillLabel) + '</button>';
      }).join('')
    );

    var dayPillsHtml = days.map(function (d) {
      var n = Number(d.day);
      return '<button type="button" class="jp-day-pill" data-map-day="' + n + '" aria-pressed="false">' + esc(d.dayLabel || ('Day ' + n)) + '</button>';
    }).join('');

    var mapFallbackHtml = days.map(function (d) {
      return (
        '<li class="route-fallback-item">' +
          '<p class="route-fallback-name">' + esc((d.dayLabel || ('Day ' + d.day)) + ' \u00b7 ' + (d.title || '')) + '</p>' +
          '<a class="rmp-gmaps" href="day.html?dest=' + esc(slug) + '&amp;day=' + encodeURIComponent(String(d.day)) + '">Open Full Day Page &rarr;</a>' +
        '</li>'
      );
    }).join('');

    var mapHeadingText = slug === 'japan' ? 'City &amp; Day-by-Day Route Map' : 'Island &amp; Day-by-Day Route Map';
    var regionCountText = cities.length + (cities.length === 1 ? ' Region' : ' Regions');

    var mapSectionHtml = (
      '<section class="jp-section" id="jp-map-section" aria-labelledby="jp-map-heading">' +
        '<div class="jp-section-head">' +
          '<div>' +
            '<p class="jp-section-kicker">Interactive Explorer</p>' +
            '<h2 class="jp-section-title" id="jp-map-heading">' + mapHeadingText + '</h2>' +
          '</div>' +
          '<span class="itin-meta-pill">' + allStops.length + ' Mapped Stops &middot; ' + regionCountText + '</span>' +
        '</div>' +
        '<div class="jp-map-frame">' +
          '<div class="jp-map-controls" id="jp-map-controls">' +
            '<div class="jp-map-row" role="toolbar" aria-label="Filter map by region">' +
              '<span class="jp-map-row-label">Region</span>' +
              '<div class="jp-pill-scroll">' + scopePillsHtml + '</div>' +
            '</div>' +
            '<div class="jp-map-row" role="toolbar" aria-label="Filter map by day">' +
              '<span class="jp-map-row-label">By Day</span>' +
              '<div class="jp-pill-scroll">' + dayPillsHtml + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="jp-map-statusbar" id="jp-map-statusbar"></div>' +
          '<div id="jp-explorer-map" class="jp-map-canvas" role="region" aria-label="Interactive ' + esc(cfg.label) + ' region and per-day map"></div>' +
          '<div id="jp-map-fallback" class="route-map-fallback" hidden style="padding:18px 20px;">' +
            '<p class="route-fallback-note">Interactive map tiles could not load. Open any day below:</p>' +
            '<ol class="route-fallback-list">' + mapFallbackHtml + '</ol>' +
          '</div>' +
        '</div>' +
      '</section>'
    );

    /* 3. Gorgeous Magazine Day Card Grid */
    var gridFiltersHtml = (
      '<button type="button" class="jp-grid-filter-btn is-active" data-grid-city="all" aria-pressed="true">All ' + days.length + ' Days</button>' +
      cities.map(function (c) {
        return '<button type="button" class="jp-grid-filter-btn" data-grid-city="' + esc(c.id) + '" aria-pressed="false">' + esc(c.filterLabel) + '</button>';
      }).join('')
    );

    var dayCardsHtml = days.map(function (d) {
      var n = Number(d.day);
      var cardPhoto = magResolvePhotoSrc(d.heroPhoto, heroSrc);
      var cardAlt = d.heroAlt || d.title || ('Day ' + n);
      var stops = Array.isArray(d.stops) ? d.stops : [];
      var previewTags = stops.slice(0, 4).map(function (s) {
        return '<span class="jp-stop-tag">' + esc(s.title) + '</span>';
      }).join('');

      var dayCityKey = String(d.cityId || d.clusterId || d.regionId || '').trim().toLowerCase();
      var matchedCities = cities
        .filter(function (c) {
          return c.days.indexOf(n) !== -1 || dayCityKey === c.id;
        })
        .map(function (c) { return c.id; });

      var dayDateLabel = [d.dayLabel || ('Day ' + n), d.date].filter(Boolean).join(' \u00b7 ');

      return (
        '<li class="jp-day-card-item" data-card-cities="' + esc(matchedCities.join(',')) + '">' +
          '<a class="jp-day-card" href="day.html?dest=' + esc(slug) + '&amp;day=' + encodeURIComponent(String(n)) + '">' +
            '<div class="jp-day-card-media">' +
              (cardPhoto ? '<img src="' + esc(cardPhoto) + '" alt="' + esc(cardAlt) + '" width="800" height="500" loading="lazy">' : '') +
              '<span class="jp-day-card-scrim" aria-hidden="true"></span>' +
              '<div class="jp-day-card-badges">' +
                '<span class="jp-card-date-pill">' + esc(dayDateLabel) + '</span>' +
                (d.base ? '<span class="jp-card-base-pill">' + esc(d.base) + '</span>' : '') +
              '</div>' +
            '</div>' +
            '<div class="jp-day-card-body">' +
              '<h3 class="jp-day-card-title">' + esc(d.title) + '</h3>' +
              (d.tagline ? '<p class="jp-day-card-tagline">' + esc(d.tagline) + '</p>' : '') +
              (previewTags ? '<div class="jp-day-card-tags">' + previewTags + '</div>' : '') +
              '<div class="jp-day-card-footer">' +
                '<span class="jp-day-card-count">' + stops.length + (stops.length === 1 ? ' curated stop' : ' curated stops') + '</span>' +
                '<span class="jp-day-card-cta">Open Day ' + esc(n) + ' &rarr;</span>' +
              '</div>' +
            '</div>' +
          '</a>' +
        '</li>'
      );
    }).join('');

    var gridSectionHtml = (
      '<section class="jp-section" id="jp-days-section" aria-labelledby="jp-days-heading">' +
        '<div class="jp-section-head">' +
          '<div>' +
            '<p class="jp-section-kicker">Day by Day</p>' +
            '<h2 class="jp-section-title" id="jp-days-heading">Every Day, Its Own Editorial Guide</h2>' +
          '</div>' +
          '<div class="jp-grid-filters" id="jp-grid-filters" role="toolbar" aria-label="Filter days by region">' +
            gridFiltersHtml +
          '</div>' +
        '</div>' +
        '<ol class="jp-day-grid" id="jp-day-grid">' +
          dayCardsHtml +
        '</ol>' +
      '</section>'
    );

    root.innerHTML = (
      heroHtml +
      '<div class="jp-shell">' +
        mapSectionHtml +
        gridSectionHtml +
      '</div>'
    );

    /* Bind grid region filter pills */
    var gridFiltersEl = document.getElementById('jp-grid-filters');
    var dayGridEl = document.getElementById('jp-day-grid');
    if (gridFiltersEl && dayGridEl) {
      gridFiltersEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-grid-city]');
        if (!btn) return;
        var targetCity = btn.getAttribute('data-grid-city');
        var allBtns = gridFiltersEl.querySelectorAll('[data-grid-city]');
        for (var i = 0; i < allBtns.length; i++) {
          var isAct = allBtns[i] === btn;
          allBtns[i].classList.toggle('is-active', isAct);
          allBtns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
        }
        var items = dayGridEl.querySelectorAll('.jp-day-card-item');
        for (var j = 0; j < items.length; j++) {
          if (targetCity === 'all') {
            items[j].hidden = false;
          } else {
            var list = String(items[j].getAttribute('data-card-cities') || '').split(',');
            items[j].hidden = list.indexOf(targetCity) === -1;
          }
        }
      });
    }

    initExplorerMap(slug, data, cities, allStops);
  }

  function loadDestination(slug, pushHistory) {
    var resolved = resolveSlug(slug);
    activeSlug = resolved;
    syncActiveTab(resolved);

    if (pushHistory && window.history && typeof window.history.pushState === 'function') {
      try {
        var nextUrl = 'itinerary.html?dest=' + encodeURIComponent(resolved);
        window.history.pushState({ dest: resolved }, '', nextUrl);
      } catch (e) {}
    }

    /* Dedicated Magazine Experience for Japan & Hawaii */
    if (MAGAZINE_URLS[resolved]) {
      if (magazineCache[resolved]) {
        renderMagazine(resolved, magazineCache[resolved]);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      var magCfg = DEST_CONFIG[resolved] || DEST_CONFIG.japan;
      var magRoot = document.getElementById('itinerary-root');
      if (magRoot) {
        destroyRouteMap();
        magRoot.innerHTML = (
          '<div class="itin-shell">' +
            '<div class="itin-status-card">' +
              '<h2>Loading ' + esc(magCfg.label) + ' Visual Guide&hellip;</h2>' +
              '<p>Preparing the interactive region &amp; per-day route map and editorial day guides.</p>' +
            '</div>' +
          '</div>'
        );
      }

      fetch(MAGAZINE_URLS[resolved])
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (json) {
          magazineCache[resolved] = json;
          if (activeSlug !== resolved) return;
          renderMagazine(resolved, json);
          window.scrollTo({ top: 0, behavior: 'auto' });
        })
        .catch(function (err) {
          if (activeSlug !== resolved) return;
          renderError(resolved, err);
        });
      return;
    }

    if (cache[resolved]) {
      fetchRouteMaps().then(function (maps) {
        if (activeSlug !== resolved) return;
        renderItinerary(resolved, cache[resolved], maps);
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
      return;
    }

    var cfg = DEST_CONFIG[resolved];
    var root = document.getElementById('itinerary-root');
    if (root) {
      destroyRouteMap();
      root.innerHTML = (
        '<div class="itin-shell">' +
          '<div class="itin-status-card">' +
            '<h2>Loading ' + esc(cfg.label) + ' Itinerary&hellip;</h2>' +
            '<p>Fetching locked-in choices, realistic budget notes, and day-by-day schedule.</p>' +
          '</div>' +
        '</div>'
      );
    }

    Promise.all([
      fetch(cfg.jsonUrl).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }),
      fetchRouteMaps()
    ])
      .then(function (results) {
        var data = results[0];
        var maps = results[1];
        cache[resolved] = data;
        if (activeSlug !== resolved) return;
        renderItinerary(resolved, data, maps);
        window.scrollTo({ top: 0, behavior: 'auto' });
      })
      .catch(function (err) {
        if (activeSlug !== resolved) return;
        renderError(resolved, err);
      });
  }

  function initNavigation() {
    var tabs = document.getElementById('itin-tabs');
    if (tabs) {
      tabs.addEventListener('click', function (e) {
        var link = e.target.closest('a[data-dest]');
        if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        var targetSlug = link.getAttribute('data-dest');
        if (targetSlug === activeSlug) return;
        loadDestination(targetSlug, true);
      });
    }

    var root = document.getElementById('itinerary-root');
    if (root) {
      root.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-lightbox-src]');
        if (!btn) return;
        openLightbox(
          btn.getAttribute('data-lightbox-src'),
          btn.getAttribute('data-lightbox-alt'),
          btn.getAttribute('data-lightbox-title'),
          btn.getAttribute('data-lightbox-meta'),
          btn
        );
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
      }
    });

    window.addEventListener('popstate', function () {
      closeLightbox();
      var params = new URLSearchParams(window.location.search);
      loadDestination(params.get('dest') || 'japan', false);
    });

    var printBtn = document.getElementById('print-itin-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  function bootstrap() {
    initThemeToggle();
    initNavigation();
    var params = new URLSearchParams(window.location.search);
    loadDestination(params.get('dest') || 'japan', false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
