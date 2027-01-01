(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var ROUTE_MAPS_URL = 'explore/route-maps.json?v=2';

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
