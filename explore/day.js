(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';

  var DEST_CONFIG = {
    japan: {
      slug: 'japan',
      label: 'Japan',
      daysUrl: 'explore/japan-days.json?v=3',
      optionsUrl: 'japan.html',
      fallbackQuery: 'Japan',
      showShopping: true
    },
    hawaii: {
      slug: 'hawaii',
      label: 'Hawaii',
      daysUrl: 'explore/hawaii-days.json?v=1',
      optionsUrl: 'hawaii.html',
      fallbackQuery: 'Hawaii',
      showShopping: false
    }
  };

  var ESRI_TILES = {
    lightBase: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    lightRef: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    darkBase: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    darkRef: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    maxZoom: 16,
    attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
  };

  var DEFAULT_CATEGORIES = {
    sight: { label: 'Sight', light: '#1D5482', dark: '#7FB3E6' },
    food: { label: 'Food', light: '#B8532A', dark: '#EE9A74' },
    hotel: { label: 'Hotel', light: '#1F6A52', dark: '#7CC5A8' },
    shopping: { label: 'Shopping', light: '#73468E', dark: '#C79BE2' },
    nightlife: { label: 'Nightlife', light: '#A63429', dark: '#EB8B81' },
    transit: { label: 'Transit', light: '#5E5A52', dark: '#B5AEA1' }
  };

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  var ICON_CHEVRON = '<svg class="drawer-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>';
  var ICON_ZOOM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>';

  var dataset = null;
  var activeDest = 'japan';
  var activeDayNum = 1;
  var activeMapState = null;
  var lightboxTrigger = null;

  function parseRequestedDest() {
    var params = new URLSearchParams(window.location.search);
    var raw = String(params.get('dest') || 'japan').trim().toLowerCase();
    return DEST_CONFIG[raw] ? raw : 'japan';
  }

  function destCfg() {
    return DEST_CONFIG[activeDest] || DEST_CONFIG.japan;
  }

  function overviewHref() {
    return 'itinerary.html?dest=' + encodeURIComponent(activeDest);
  }

  function dayPageHref(dayNum) {
    return 'day.html?dest=' + encodeURIComponent(activeDest) + '&day=' + encodeURIComponent(String(dayNum));
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    var num = Number(n) || 0;
    return num < 10 ? '0' + num : String(num);
  }

  function safeUrl(url) {
    var raw = String(url || '').trim();
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw;
    return '';
  }

  function googleMapsUrl(lat, lng, queryLabel) {
    if (typeof lat === 'number' && typeof lng === 'number' && isFinite(lat) && isFinite(lng)) {
      return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(lat) + ',' + String(lng));
    }
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(String(queryLabel || destCfg().fallbackQuery));
  }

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

  function resolveHeroSrc(rawPhoto, fallbackSrc) {
    if (!rawPhoto) return fallbackSrc || '';
    if (typeof rawPhoto === 'string') return rawPhoto;
    if (typeof rawPhoto === 'object' && rawPhoto.src) return rawPhoto.src;
    return fallbackSrc || '';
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

  function resolveCategoryMeta(catKey, dataCategories) {
    var key = String(catKey || 'sight').trim().toLowerCase();
    var def = DEFAULT_CATEGORIES[key] || DEFAULT_CATEGORIES.sight;
    var custom = dataCategories && dataCategories[key] ? dataCategories[key] : null;
    var isDark = getActiveTheme() === 'dark';
    var lightColor = pickColor(custom && custom.lightColor) || pickColor(custom && custom.light) || pickColor(custom && custom.color) || def.light;
    var darkColor = pickColor(custom && custom.darkColor) || pickColor(custom && custom.dark) || pickColor(custom && custom.color) || def.dark;
    var lightInk = pickInk(custom && custom.light, '#FFFDF9');
    var darkInk = pickInk(custom && custom.dark, '#131210');
    return {
      key: DEFAULT_CATEGORIES[key] ? key : 'sight',
      label: (custom && custom.label) || def.label,
      color: isDark ? darkColor : lightColor,
      ink: isDark ? darkInk : lightInk,
      light: lightColor,
      dark: darkColor
    };
  }

  function parseRequestedDay(days) {
    var params = new URLSearchParams(window.location.search);
    var raw = parseInt(params.get('day'), 10);
    if (!isFinite(raw) || raw < 1) return 1;
    var match = days.some(function (d) { return Number(d.day) === raw; });
    return match ? raw : 1;
  }

  function findDayByNumber(days, num) {
    for (var i = 0; i < days.length; i++) {
      if (Number(days[i].day) === Number(num)) return days[i];
    }
    return days[0] || null;
  }

  function syncChromeLinks(daysCount) {
    var cfg = destCfg();
    var backHref = overviewHref();
    var backLabel = daysCount > 0 ? ('\u2190 All ' + daysCount + ' Days') : ('\u2190 All ' + cfg.label + ' Days');

    var topBack = document.getElementById('topbar-back-link');
    if (topBack) {
      topBack.href = backHref;
      topBack.textContent = backLabel;
    }

    var footerBack = document.getElementById('footer-back-link');
    if (footerBack) {
      footerBack.href = backHref;
      footerBack.textContent = backLabel;
    }

    var topOptions = document.getElementById('topbar-options-link');
    if (topOptions) {
      topOptions.href = cfg.optionsUrl;
      topOptions.textContent = cfg.label + ' Options';
    }

    var footerOptions = document.getElementById('footer-options-link');
    if (footerOptions) {
      footerOptions.href = cfg.optionsUrl;
      footerOptions.textContent = cfg.label + ' Options';
    }

    var topShop = document.getElementById('topbar-shopping-link');
    if (topShop) {
      if (cfg.showShopping) {
        topShop.href = 'shopping.html';
        topShop.textContent = 'Shopping';
      } else {
        topShop.href = 'skincare.html#' + encodeURIComponent(cfg.slug);
        topShop.textContent = 'Skincare';
      }
    }

    var footerShop = document.getElementById('footer-shopping-link');
    if (footerShop) {
      if (cfg.showShopping) {
        footerShop.href = 'shopping.html';
        footerShop.textContent = 'Shopping';
      } else {
        footerShop.href = 'skincare.html#' + encodeURIComponent(cfg.slug);
        footerShop.textContent = 'Skincare';
      }
    }
  }

  function syncTopbarPills(days, currentDayNum) {
    syncChromeLinks(days ? days.length : 0);

    var nav = document.getElementById('day-jump-nav');
    if (!nav) return;

    if (days && days.length > 0) {
      nav.innerHTML = days.map(function (d) {
        var n = Number(d.day);
        var isActive = n === Number(currentDayNum);
        var titleAttr = (d.dayLabel || ('Day ' + n)) + (d.date ? ' \u00b7 ' + d.date : '') + (d.title ? ' \u2014 ' + d.title : '');
        return (
          '<a class="day-jump-pill' + (isActive ? ' is-active' : '') + '"' +
            ' data-day="' + n + '"' +
            ' href="' + esc(dayPageHref(n)) + '"' +
            ' title="' + esc(titleAttr) + '"' +
            (isActive ? ' aria-current="page"' : '') + '>' +
            'D' + n +
          '</a>'
        );
      }).join('');

      var activeEl = nav.querySelector('.day-jump-pill.is-active');
      if (activeEl && typeof activeEl.scrollIntoView === 'function') {
        try {
          activeEl.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
        } catch (e) {}
      }
    }
  }

  /* ── Lightbox Modal ──────────────────────────────────────── */

  function ensureLightbox() {
    var existing = document.getElementById('day-lightbox');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'day-lightbox';
    el.className = 'day-lightbox';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'day-lightbox-title');
    el.hidden = true;
    el.innerHTML = (
      '<div class="day-lightbox-dialog">' +
        '<button type="button" class="day-lightbox-close" aria-label="Close photo">&times;</button>' +
        '<div class="day-lightbox-media"><img id="day-lightbox-img" src="" alt=""></div>' +
        '<div class="day-lightbox-caption">' +
          '<h3 id="day-lightbox-title" class="day-lightbox-title"></h3>' +
          '<span id="day-lightbox-meta" class="day-lightbox-meta"></span>' +
        '</div>' +
      '</div>'
    );

    el.addEventListener('click', function (e) {
      if (e.target === el || e.target.closest('.day-lightbox-close')) {
        closeLightbox();
      }
    });

    document.body.appendChild(el);
    return el;
  }

  function openLightbox(src, alt, title, meta, triggerEl) {
    var box = ensureLightbox();
    var img = document.getElementById('day-lightbox-img');
    var titleEl = document.getElementById('day-lightbox-title');
    var metaEl = document.getElementById('day-lightbox-meta');
    if (img) {
      img.src = src;
      img.alt = alt || title || (destCfg().label + ' stop photo');
    }
    if (titleEl) titleEl.textContent = title || '';
    if (metaEl) metaEl.textContent = meta || '';

    lightboxTrigger = triggerEl || null;
    box.hidden = false;
    document.body.style.overflow = 'hidden';

    var closeBtn = box.querySelector('.day-lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    var box = document.getElementById('day-lightbox');
    if (!box || box.hidden) return;
    box.hidden = true;
    document.body.style.overflow = '';
    if (lightboxTrigger && typeof lightboxTrigger.focus === 'function') {
      lightboxTrigger.focus();
    }
    lightboxTrigger = null;
  }

  function isLightboxOpen() {
    var box = document.getElementById('day-lightbox');
    return Boolean(box && !box.hidden);
  }

  /* ── Stop Scroll & Highlight ─────────────────────────────── */

  function scrollToStop(stopId) {
    if (!stopId) return;
    var el = document.getElementById('stop-' + stopId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.remove('is-highlighted');
    void el.offsetWidth;
    el.classList.add('is-highlighted');
    window.setTimeout(function () {
      el.classList.remove('is-highlighted');
    }, 2000);
  }

  /* ── Per-Day Interactive Route Map ───────────────────────── */

  function destroyMap() {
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

  function buildStopLinks(stop) {
    var list = Array.isArray(stop.links) ? stop.links.slice() : [];
    var cleaned = [];
    var hasMaps = false;

    list.forEach(function (lnk) {
      if (!lnk || !lnk.url) return;
      var href = safeUrl(lnk.url);
      if (!href) return;
      var label = String(lnk.label || 'Website').trim();
      var isMap = /google\.\w+\/maps|maps\.app\.goo\.gl/i.test(href) || /google\s*maps/i.test(label);
      if (isMap) hasMaps = true;
      cleaned.push({ label: label, url: href, isMap: isMap });
    });

    if (!hasMaps && (typeof stop.lat === 'number' || stop.title)) {
      cleaned.push({
        label: 'Google Maps',
        url: googleMapsUrl(stop.lat, stop.lng, stop.title + (stop.neighborhood ? ' ' + stop.neighborhood : '')),
        isMap: true
      });
    }

    return cleaned;
  }

  function stopDomId(stop, idx) {
    var orderNum = (stop && stop.order) || (idx + 1);
    return (stop && stop.id) ? String(stop.id) : ('s' + orderNum);
  }

  function buildDayMapPopup(stop, idx, catMeta) {
    var sid = stopDomId(stop, idx);
    var links = buildStopLinks(stop);
    var mapLink = links.filter(function (l) { return l.isMap; })[0];
    var mapHref = mapLink ? mapLink.url : googleMapsUrl(stop.lat, stop.lng, stop.title);
    var thumbHtml = stop.photo
      ? '<div class="dmp-thumb"><img src="' + esc(stop.photo) + '" alt="' + esc(stop.photoAlt || stop.title) + '" loading="lazy"></div>'
      : '';
    var metaParts = ['Stop ' + pad2(stop.order || (idx + 1))];
    if (stop.time) metaParts.push(stop.time);
    if (catMeta && catMeta.label) metaParts.push(catMeta.label);

    return (
      '<div class="dmp-card">' +
        thumbHtml +
        '<div class="dmp-body">' +
          '<div class="dmp-meta">' + esc(metaParts.join(' \u00b7 ')) + '</div>' +
          '<h4 class="dmp-title">' + esc(stop.title) + '</h4>' +
          '<div class="dmp-actions">' +
            '<button type="button" class="dmp-scroll-btn" data-scroll-stop="' + esc(sid) + '">Jump to details &darr;</button>' +
            '<a class="dmp-gmaps" href="' + esc(mapHref) + '" target="_blank" rel="noopener noreferrer">Google Maps &nearr;</a>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function initDayRouteMap(dayObj, categories) {
    destroyMap();
    var mapEl = document.getElementById('day-route-map');
    var chipsEl = document.getElementById('day-map-chips');
    var fallbackEl = document.getElementById('day-map-fallback');
    if (!mapEl) return;

    var stops = (Array.isArray(dayObj.stops) ? dayObj.stops : []).filter(function (s) {
      return typeof s.lat === 'number' && typeof s.lng === 'number' && isFinite(s.lat) && isFinite(s.lng);
    });
    if (!stops.length) {
      mapEl.hidden = true;
      return;
    }

    if (!window.L || typeof window.L.map !== 'function') {
      mapEl.hidden = true;
      if (chipsEl) chipsEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
      return;
    }

    var L = window.L;
    var currentTheme = getActiveTheme();

    var map = L.map(mapEl, {
      center: [stops[0].lat, stops[0].lng],
      zoom: 13,
      maxZoom: ESRI_TILES.maxZoom,
      scrollWheelZoom: false,
      zoomControl: true
    });

    var baseLayer = L.tileLayer(
      currentTheme === 'dark' ? ESRI_TILES.darkBase : ESRI_TILES.lightBase,
      { maxZoom: ESRI_TILES.maxZoom, attribution: ESRI_TILES.attribution, zIndex: 1 }
    ).addTo(map);

    var refLayer = L.tileLayer(
      currentTheme === 'dark' ? ESRI_TILES.darkRef : ESRI_TILES.lightRef,
      { maxZoom: ESRI_TILES.maxZoom, attribution: '', zIndex: 2 }
    ).addTo(map);

    var latLngs = stops.map(function (s) { return [s.lat, s.lng]; });

    function routeLineStyle(theme) {
      return {
        color: theme === 'dark' ? '#7CC5A8' : '#1F6A52',
        weight: 3,
        opacity: theme === 'dark' ? 0.9 : 0.85,
        dashArray: '7 7'
      };
    }

    var polyline = latLngs.length > 1
      ? L.polyline(latLngs, routeLineStyle(currentTheme)).addTo(map)
      : null;

    var markersById = Object.create(null);

    function setActiveChip(targetId) {
      if (chipsEl) {
        var btns = chipsEl.querySelectorAll('[data-day-pin]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].classList.toggle('is-active', btns[i].getAttribute('data-day-pin') === targetId);
        }
      }
      Object.keys(markersById).forEach(function (id) {
        var el = markersById[id].marker.getElement();
        if (el) el.classList.toggle('is-selected', id === targetId);
      });
    }

    function createPinIcon(num, color, ink) {
      return L.divIcon({
        className: 'day-pin-wrap',
        html: '<div class="day-pin-circle" style="--pin-bg:' + esc(color) + ';color:' + esc(ink || '#FFFDF9') + '">' + esc(num) + '</div>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -17]
      });
    }

    stops.forEach(function (stop, idx) {
      var sid = stopDomId(stop, idx);
      var orderNum = stop.order || (idx + 1);
      var catMeta = resolveCategoryMeta(stop.category, categories);
      var marker = L.marker([stop.lat, stop.lng], {
        icon: createPinIcon(orderNum, catMeta.color, catMeta.ink),
        zIndexOffset: 200 + idx,
        title: orderNum + '. ' + stop.title
      }).addTo(map);

      marker.bindPopup(buildDayMapPopup(stop, idx, catMeta), {
        className: 'day-map-popup',
        maxWidth: 260,
        minWidth: 232
      });

      marker.on('click', function () {
        setActiveChip(sid);
      });

      markersById[sid] = { marker: marker, stop: stop, orderNum: orderNum };
    });

    var bounds = L.latLngBounds(latLngs);
    if (stops.length === 1) {
      map.setView(latLngs[0], 14);
    } else if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }

    var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (chipsEl) {
      chipsEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-day-pin]');
        if (!btn) return;
        var targetId = btn.getAttribute('data-day-pin');
        if (targetId === 'all') {
          map.closePopup();
          setActiveChip('all');
          if (stops.length === 1) {
            map.setView(latLngs[0], 14, { animate: !prefersReducedMotion });
          } else if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15, animate: !prefersReducedMotion });
          }
          return;
        }
        var entry = markersById[targetId];
        if (!entry) return;
        setActiveChip(targetId);
        var zoomTarget = Math.min(15, Math.max(map.getZoom(), 14));
        if (prefersReducedMotion) {
          map.setView([entry.stop.lat, entry.stop.lng], zoomTarget, { animate: false });
        } else {
          map.flyTo([entry.stop.lat, entry.stop.lng], zoomTarget, { duration: 0.6 });
        }
        entry.marker.openPopup();
      });
    }

    /* Delegate popup "Jump to details" button click */
    mapEl.addEventListener('click', function (e) {
      var jumpBtn = e.target.closest('[data-scroll-stop]');
      if (!jumpBtn) return;
      scrollToStop(jumpBtn.getAttribute('data-scroll-stop'));
    });

    /* Sync map tiles & pins on theme toggle */
    function applyMapTheme() {
      var nextTheme = getActiveTheme();
      if (nextTheme === currentTheme) return;
      currentTheme = nextTheme;
      baseLayer.setUrl(currentTheme === 'dark' ? ESRI_TILES.darkBase : ESRI_TILES.lightBase);
      refLayer.setUrl(currentTheme === 'dark' ? ESRI_TILES.darkRef : ESRI_TILES.lightRef);
      if (polyline) polyline.setStyle(routeLineStyle(currentTheme));
      Object.keys(markersById).forEach(function (id) {
        var entry = markersById[id];
        var cm = resolveCategoryMeta(entry.stop.category, categories);
        entry.marker.setIcon(createPinIcon(entry.orderNum, cm.color, cm.ink));
      });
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

  /* ── Render Sections ─────────────────────────────────────── */

  function renderStopBullet(bullet) {
    if (!bullet) return '';
    if (typeof bullet === 'object') {
      var lbl = bullet.label ? '<strong>' + esc(bullet.label) + ':</strong> ' : '';
      return '<li class="stop-bullet">' + lbl + esc(bullet.text || '') + '</li>';
    }
    var raw = String(bullet).trim();
    if (!raw) return '';
    var colonIdx = raw.indexOf(':');
    if (colonIdx > 0 && colonIdx <= 32) {
      return '<li class="stop-bullet"><strong>' + esc(raw.slice(0, colonIdx + 1)) + '</strong>' + esc(raw.slice(colonIdx + 1)) + '</li>';
    }
    return '<li class="stop-bullet">' + esc(raw) + '</li>';
  }

  function renderStopCard(stop, idx, categories) {
    var orderNum = stop.order || (idx + 1);
    var catMeta = resolveCategoryMeta(stop.category, categories);
    var links = buildStopLinks(stop);
    var bullets = Array.isArray(stop.bullets) ? stop.bullets : [];
    var isReversed = idx % 2 === 1;
    var photoSrc = resolveHeroSrc(stop.photo, '');
    var photoAlt = stop.photoAlt || stop.title || ('Stop ' + orderNum);
    var lightboxMeta = [
      'Stop ' + pad2(orderNum),
      stop.time || '',
      stop.neighborhood || ''
    ].filter(Boolean).join(' \u00b7 ');

    var primaryAssigned = false;
    var linksHtml = links.map(function (lnk) {
      var cls = 'stop-link-btn';
      if (lnk.isMap) {
        cls += ' is-maps';
      } else if (!primaryAssigned) {
        cls += ' is-primary';
        primaryAssigned = true;
      }
      return (
        '<a class="' + cls + '" href="' + esc(lnk.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span>' + esc(lnk.label) + '</span>' +
          '<span class="stop-link-arrow" aria-hidden="true">&nearr;</span>' +
        '</a>'
      );
    }).join('');

    var mediaHtml = photoSrc
      ? (
        '<div class="stop-media-col">' +
          '<button type="button" class="stop-photo-btn"' +
            ' data-lightbox-src="' + esc(photoSrc) + '"' +
            ' data-lightbox-alt="' + esc(photoAlt) + '"' +
            ' data-lightbox-title="' + esc(stop.title) + '"' +
            ' data-lightbox-meta="' + esc(lightboxMeta) + '"' +
            ' aria-label="Zoom photo of ' + esc(stop.title) + '">' +
            '<img src="' + esc(photoSrc) + '" alt="' + esc(photoAlt) + '" width="800" height="500" loading="lazy">' +
            '<span class="stop-photo-scrim" aria-hidden="true"></span>' +
            '<span class="stop-photo-num">' + esc(pad2(orderNum)) + '</span>' +
            '<span class="stop-photo-zoom" aria-hidden="true">' + ICON_ZOOM + '</span>' +
          '</button>' +
        '</div>'
      )
      : '';

    return (
      '<li class="stop-item">' +
        '<article id="stop-' + esc(stop.id || ('s' + orderNum)) + '" class="stop-card cat-' + esc(catMeta.key) + (isReversed && photoSrc ? ' is-reversed' : '') + '">' +
          mediaHtml +
          '<div class="stop-content-col">' +
            '<div class="stop-meta-row">' +
              '<span class="stop-order-badge">' + esc(pad2(orderNum)) + '</span>' +
              (stop.time ? '<span class="stop-time-pill">' + esc(stop.time) + '</span>' : '') +
              '<span class="stop-cat-pill"><span class="stop-cat-dot" aria-hidden="true"></span>' + esc(catMeta.label) + '</span>' +
              (stop.neighborhood ? '<span class="stop-neighborhood">&middot; ' + esc(stop.neighborhood) + '</span>' : '') +
            '</div>' +
            '<h3 class="stop-title">' + esc(stop.title) + '</h3>' +
            (stop.summary ? '<p class="stop-summary">' + esc(stop.summary) + '</p>' : '') +
            (bullets.length > 0 ? '<ul class="stop-bullets">' + bullets.map(renderStopBullet).join('') + '</ul>' : '') +
            (linksHtml ? '<div class="stop-links">' + linksHtml + '</div>' : '') +
          '</div>' +
        '</article>' +
      '</li>'
    );
  }

  function renderPagerCard(targetDay, direction, fallbackHero, totalDays) {
    var cfg = destCfg();
    var allDaysLabel = 'All ' + totalDays + ' Days';
    if (!targetDay) {
      var isPrev = direction === 'prev';
      return (
        '<a class="day-pager-card ' + (isPrev ? 'is-prev' : 'is-next') + '" href="' + esc(overviewHref()) + '">' +
          '<div class="day-pager-thumb">' +
            (fallbackHero ? '<img src="' + esc(fallbackHero) + '" alt="' + esc(allDaysLabel + ' ' + cfg.label + ' Overview') + '" loading="lazy">' : '') +
          '</div>' +
          '<div class="day-pager-text">' +
            '<span class="day-pager-dir">' + (isPrev ? '&larr; Trip Overview' : 'Back to Overview &rarr;') + '</span>' +
            '<h3 class="day-pager-title">' + esc(allDaysLabel) + ' &amp; Interactive Map</h3>' +
            '<span class="day-pager-meta">Explore ' + (activeDest === 'japan' ? 'cities' : 'regions') + ', full route &amp; all days</span>' +
          '</div>' +
        '</a>'
      );
    }

    var isNext = direction === 'next';
    var thumb = resolveHeroSrc(targetDay.heroPhoto, fallbackHero);
    var kicker = isNext
      ? ('Next &middot; ' + esc(targetDay.dayLabel || ('Day ' + targetDay.day)) + ' &rarr;')
      : ('&larr; Previous &middot; ' + esc(targetDay.dayLabel || ('Day ' + targetDay.day)));

    return (
      '<a class="day-pager-card ' + (isNext ? 'is-next' : 'is-prev') + '" data-day-nav="' + Number(targetDay.day) + '" href="' + esc(dayPageHref(targetDay.day)) + '">' +
        (isNext ? '' : '<div class="day-pager-thumb">' + (thumb ? '<img src="' + esc(thumb) + '" alt="' + esc(targetDay.heroAlt || targetDay.title) + '" loading="lazy">' : '') + '</div>') +
        '<div class="day-pager-text">' +
          '<span class="day-pager-dir">' + kicker + '</span>' +
          '<h3 class="day-pager-title">' + esc(targetDay.title) + '</h3>' +
          '<span class="day-pager-meta">' + esc([targetDay.date, targetDay.base].filter(Boolean).join(' \u00b7 ')) + '</span>' +
        '</div>' +
        (isNext ? '<div class="day-pager-thumb">' + (thumb ? '<img src="' + esc(thumb) + '" alt="' + esc(targetDay.heroAlt || targetDay.title) + '" loading="lazy">' : '') + '</div>' : '') +
      '</a>'
    );
  }

  function renderDayPage(data, dayNum) {
    var root = document.getElementById('day-root');
    if (!root) return;

    destroyMap();

    var cfg = destCfg();
    var days = Array.isArray(data.days) ? data.days : [];
    var dayObj = findDayByNumber(days, dayNum);
    if (!dayObj) {
      renderError('No schedule found for this day.');
      return;
    }

    activeDayNum = Number(dayObj.day);
    syncTopbarPills(days, activeDayNum);

    var dayIndex = days.indexOf(dayObj);
    var prevDay = dayIndex > 0 ? days[dayIndex - 1] : null;
    var nextDay = dayIndex >= 0 && dayIndex < days.length - 1 ? days[dayIndex + 1] : null;

    var stops = Array.isArray(dayObj.stops) ? dayObj.stops : [];
    var categories = data.categories || {};
    var fallbackHero = resolveHeroSrc(data.heroPhoto, '');
    var heroSrc = resolveHeroSrc(dayObj.heroPhoto, fallbackHero);
    var heroAlt = dayObj.heroAlt || dayObj.title || (cfg.label + ' ' + (dayObj.dayLabel || ('Day ' + activeDayNum)));
    var dayLabel = dayObj.dayLabel || ('Day ' + activeDayNum);
    var kickerText = [dayLabel, dayObj.date, dayObj.base].filter(Boolean).join(' \u00b7 ');
    var allDaysLabel = 'All ' + days.length + ' Days';

    document.title = dayLabel + ' \u00b7 ' + (dayObj.title || cfg.label) + ' | ' + cfg.label + ' 2027 Travel Guide';

    var footerMeta = document.getElementById('footer-meta');
    if (footerMeta) {
      footerMeta.textContent = cfg.label + ' \u00b7 ' + kickerText + ' \u00b7 ' + stops.length + (stops.length === 1 ? ' Stop' : ' Stops');
    }

    /* 1. Cinematic Day Hero */
    var prevBtnHtml = prevDay
      ? '<a class="btn btn-hero-glass" data-day-nav="' + Number(prevDay.day) + '" href="' + esc(dayPageHref(prevDay.day)) + '">&larr; ' + esc(prevDay.dayLabel || ('Day ' + prevDay.day)) + '</a>'
      : '<a class="btn btn-hero-glass" href="' + esc(overviewHref()) + '">&larr; ' + esc(allDaysLabel) + '</a>';

    var nextBtnHtml = nextDay
      ? '<a class="btn btn-primary" data-day-nav="' + Number(nextDay.day) + '" href="' + esc(dayPageHref(nextDay.day)) + '">' + esc(nextDay.dayLabel || ('Day ' + nextDay.day)) + ' &rarr;</a>'
      : '<a class="btn btn-primary" href="' + esc(overviewHref()) + '">' + esc(allDaysLabel) + ' &rarr;</a>';

    var heroHtml = (
      '<section class="day-hero" aria-labelledby="day-hero-title">' +
        (heroSrc ? '<div class="day-hero-media"><img src="' + esc(heroSrc) + '" alt="' + esc(heroAlt) + '" width="1600" height="900" fetchpriority="high"></div>' : '') +
        '<div class="day-hero-scrim" aria-hidden="true"></div>' +
        (heroSrc
          ? '<button type="button" class="day-hero-zoom"' +
              ' data-lightbox-src="' + esc(heroSrc) + '"' +
              ' data-lightbox-alt="' + esc(heroAlt) + '"' +
              ' data-lightbox-title="' + esc(dayObj.title) + '"' +
              ' data-lightbox-meta="' + esc(kickerText) + '"' +
              ' aria-label="View full hero photo">' +
              ICON_ZOOM + '<span>View Photo</span>' +
            '</button>'
          : '') +
        '<div class="day-hero-inner">' +
          '<div class="day-hero-kicker-row">' +
            '<span class="day-hero-kicker">' + esc(kickerText) + '</span>' +
            '<span class="day-hero-stopcount">' + stops.length + (stops.length === 1 ? ' Planned Stop' : ' Planned Stops') + '</span>' +
          '</div>' +
          '<h1 class="day-hero-title" id="day-hero-title">' + esc(dayObj.title) + '</h1>' +
          (dayObj.tagline ? '<p class="day-hero-tagline">' + esc(dayObj.tagline) + '</p>' : '') +
          '<div class="day-hero-nav">' +
            prevBtnHtml +
            nextBtnHtml +
            (stops.length > 0 ? '<a class="btn btn-hero-glass" href="#day-map-section">Route Map &darr;</a>' : '') +
          '</div>' +
        '</div>' +
      '</section>'
    );

    /* 2. Per-Day Interactive Route Map */
    var mappableStops = stops.filter(function (s) {
      return typeof s.lat === 'number' && typeof s.lng === 'number' && isFinite(s.lat) && isFinite(s.lng);
    });

    var mapSectionHtml = '';
    if (mappableStops.length > 0) {
      var chipsHtml = (
        '<button type="button" class="day-map-chip is-reset is-active" data-day-pin="all">Full Day Route</button>' +
        mappableStops.map(function (s, i) {
          var sid = stopDomId(s, i);
          var orderNum = s.order || (i + 1);
          var cm = resolveCategoryMeta(s.category, categories);
          return (
            '<button type="button" class="day-map-chip cat-' + esc(cm.key) + '" data-day-pin="' + esc(sid) + '">' +
              '<span class="day-map-chip-num">' + esc(orderNum) + '</span>' +
              '<span>' + esc(s.title) + '</span>' +
            '</button>'
          );
        }).join('')
      );

      var fallbackHtml = mappableStops.map(function (s, i) {
        var orderNum = s.order || (i + 1);
        return (
          '<li class="day-map-fallback-item">' +
            '<strong>' + esc(pad2(orderNum)) + ' &middot; ' + esc(s.title) + '</strong>' +
            '<span>' + esc([s.time, s.neighborhood].filter(Boolean).join(' \u00b7 ')) + '</span>' +
            '<a class="dmp-gmaps" href="' + esc(googleMapsUrl(s.lat, s.lng, s.title)) + '" target="_blank" rel="noopener noreferrer">Open in Google Maps &nearr;</a>' +
          '</li>'
        );
      }).join('');

      mapSectionHtml = (
        '<section class="day-section" id="day-map-section" aria-labelledby="day-map-heading">' +
          '<div class="day-section-head">' +
            '<div>' +
              '<p class="day-kicker">Today&rsquo;s Route</p>' +
              '<h2 class="day-section-title" id="day-map-heading">' + esc(dayLabel) + ' Interactive Map</h2>' +
            '</div>' +
            '<span class="day-meta-pill">Click any pin to jump to stop details</span>' +
          '</div>' +
          '<div class="day-map-card">' +
            '<div class="day-map-chips" id="day-map-chips" role="toolbar" aria-label="Focus stop on map">' +
              chipsHtml +
            '</div>' +
            '<div id="day-route-map" class="day-map-canvas" role="region" aria-label="' + esc(dayLabel) + ' stop route map"></div>' +
            '<div id="day-map-fallback" class="day-map-fallback" hidden>' +
              '<p class="day-map-fallback-note">Map tiles could not load. Every stop link is available below:</p>' +
              '<ol class="day-map-fallback-list">' + fallbackHtml + '</ol>' +
            '</div>' +
          '</div>' +
        '</section>'
      );
    }

    /* 3. Multi-Photo Editorial Stop Timeline */
    var timelineHtml = (
      '<section class="day-section" id="day-stops-section" aria-labelledby="day-stops-heading">' +
        '<div class="day-section-head">' +
          '<div>' +
            '<p class="day-kicker">Hour by Hour</p>' +
            '<h2 class="day-section-title" id="day-stops-heading">Today&rsquo;s Stops</h2>' +
          '</div>' +
          '<span class="day-meta-pill">' + stops.length + (stops.length === 1 ? ' Curated Stop' : ' Curated Stops') + '</span>' +
        '</div>' +
        '<ol class="stop-timeline">' +
          stops.map(function (s, i) { return renderStopCard(s, i, categories); }).join('') +
        '</ol>' +
      '</section>'
    );

    /* 4. Bottom Practical Footer Strip: Day Tips & Flex Backup + Prev/Next Day Cards */
    var tips = Array.isArray(dayObj.tips) ? dayObj.tips.filter(Boolean) : [];
    var flexNote = String(dayObj.flexNote || '').trim();
    var tipsHtml = '';
    if (tips.length > 0 || flexNote) {
      var singleCol = !(tips.length > 0 && flexNote);
      tipsHtml = (
        '<details class="tips-drawer" open>' +
          '<summary>' +
            '<span class="tips-summary-left">' +
              '<span class="tips-summary-title">Day Tips &amp; Flex Backup</span>' +
              '<span class="tips-summary-badge">Practical Notes</span>' +
            '</span>' +
            ICON_CHEVRON +
          '</summary>' +
          '<div class="tips-drawer-body' + (singleCol ? ' is-single' : '') + '">' +
            (tips.length > 0
              ? '<div>' +
                  '<h3 class="tips-col-label">Good to Know Today</h3>' +
                  '<ul class="tips-list">' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
                '</div>'
              : '') +
            (flexNote
              ? '<div>' +
                  '<h3 class="tips-col-label is-flex">Flex &amp; Backup Option</h3>' +
                  '<div class="flex-note-box"><p>' + esc(flexNote) + '</p></div>' +
                '</div>'
              : '') +
          '</div>' +
        '</details>'
      );
    }

    var pagerHtml = (
      '<nav class="day-pager-grid" aria-label="Adjacent trip days">' +
        renderPagerCard(prevDay, 'prev', fallbackHero, days.length) +
        renderPagerCard(nextDay, 'next', fallbackHero, days.length) +
      '</nav>'
    );

    root.innerHTML = (
      heroHtml +
      '<div class="day-shell">' +
        mapSectionHtml +
        timelineHtml +
        tipsHtml +
        pagerHtml +
      '</div>'
    );

    if (mappableStops.length > 0) {
      initDayRouteMap(dayObj, categories);
    }

    /* Deep-link scroll if URL has #stop-... */
    if (window.location.hash && window.location.hash.indexOf('#stop-') === 0) {
      var stopId = window.location.hash.slice('#stop-'.length);
      window.setTimeout(function () { scrollToStop(stopId); }, 180);
    }
  }

  function renderError(message) {
    destroyMap();
    var cfg = destCfg();
    syncChromeLinks(0);
    var root = document.getElementById('day-root');
    if (!root) return;
    root.innerHTML = (
      '<div class="day-shell">' +
        '<div class="day-status-card">' +
          '<h2>Could not load ' + esc(cfg.label) + ' day guide</h2>' +
          '<p>' + esc(message || ('Unable to fetch ' + cfg.daysUrl + '.')) + '</p>' +
          '<a class="btn btn-primary" href="' + esc(overviewHref()) + '">&larr; Back to ' + esc(cfg.label) + ' Overview</a>' +
        '</div>' +
      '</div>'
    );
  }

  function navigateToDay(dayNum, pushHistory) {
    if (!dataset) return;
    var days = Array.isArray(dataset.days) ? dataset.days : [];
    var target = findDayByNumber(days, dayNum);
    if (!target) return;

    var resolvedNum = Number(target.day);
    if (pushHistory && window.history && typeof window.history.pushState === 'function') {
      try {
        window.history.pushState(
          { dest: activeDest, day: resolvedNum },
          '',
          dayPageHref(resolvedNum)
        );
      } catch (e) {}
    }

    closeLightbox();
    renderDayPage(dataset, resolvedNum);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function initEvents() {
    var topNav = document.getElementById('day-jump-nav');
    if (topNav) {
      topNav.addEventListener('click', function (e) {
        var link = e.target.closest('a[data-day]');
        if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (!dataset) return;
        e.preventDefault();
        var num = parseInt(link.getAttribute('data-day'), 10);
        if (num === activeDayNum) return;
        navigateToDay(num, true);
      });
    }

    var root = document.getElementById('day-root');
    if (root) {
      root.addEventListener('click', function (e) {
        var zoomBtn = e.target.closest('[data-lightbox-src]');
        if (zoomBtn) {
          openLightbox(
            zoomBtn.getAttribute('data-lightbox-src'),
            zoomBtn.getAttribute('data-lightbox-alt'),
            zoomBtn.getAttribute('data-lightbox-title'),
            zoomBtn.getAttribute('data-lightbox-meta'),
            zoomBtn
          );
          return;
        }

        var dayNav = e.target.closest('a[data-day-nav]');
        if (dayNav && dataset && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
          e.preventDefault();
          var targetDay = parseInt(dayNav.getAttribute('data-day-nav'), 10);
          navigateToDay(targetDay, true);
        }
      });
    }

    /* Keyboard shortcuts: Esc closes lightbox; Left/Right arrows switch days */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
        return;
      }
      if (isLightboxOpen() || !dataset) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      var days = Array.isArray(dataset.days) ? dataset.days : [];
      if (e.key === 'ArrowLeft' && activeDayNum > 1) {
        navigateToDay(activeDayNum - 1, true);
      } else if (e.key === 'ArrowRight' && activeDayNum < days.length) {
        navigateToDay(activeDayNum + 1, true);
      }
    });

    window.addEventListener('popstate', function () {
      var nextDest = parseRequestedDest();
      if (nextDest !== activeDest) {
        activeDest = nextDest;
        loadDestData();
        return;
      }
      if (!dataset) return;
      var days = Array.isArray(dataset.days) ? dataset.days : [];
      navigateToDay(parseRequestedDay(days), false);
    });

    var printBtn = document.getElementById('print-day-btn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  function loadDestData() {
    var cfg = destCfg();
    var reqDest = activeDest;
    syncChromeLinks(0);

    fetch(cfg.daysUrl)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (activeDest !== reqDest) return;
        dataset = json;
        var days = Array.isArray(json.days) ? json.days : [];
        var requested = parseRequestedDay(days);
        renderDayPage(json, requested);
      })
      .catch(function (err) {
        if (activeDest !== reqDest) return;
        renderError(err && err.message ? err.message : ('Unable to fetch ' + cfg.label + ' day data.'));
      });
  }

  function bootstrap() {
    activeDest = parseRequestedDest();
    initThemeToggle();
    initEvents();
    loadDestData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
