(function () {
  var root = document.documentElement;
  var toggleBtn = document.getElementById('theme-toggle');

  function currentTheme() {
    if (root.dataset.theme === 'dark' || root.dataset.theme === 'light') {
      return root.dataset.theme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function renderThemeIcon() {
    if (!toggleBtn) return;
    var dark = currentTheme() === 'dark';
    toggleBtn.textContent = dark ? '☀' : '☾';
    toggleBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  if (toggleBtn) {
    renderThemeIcon();
    toggleBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('move-theme', next); } catch (e) {}
      renderThemeIcon();
    });
  }

  // Primary Scenario Mode Tabs: "commute" (Google Downtown <=30m) vs "remote" (No Commute Constraint)
  var modeTabs = Array.prototype.slice.call(document.querySelectorAll('[data-mode-tab]'));
  var modePanels = Array.prototype.slice.call(document.querySelectorAll('[data-mode-panel]'));
  var heroSubtitle = document.getElementById('hero-subtitle');
  var heroStatCommuteVal = document.getElementById('stat-commute-val');
  var heroStatCommuteLabel = document.getElementById('stat-commute-label');
  var currentMode = 'commute';

  function setMode(mode) {
    currentMode = mode === 'remote' ? 'remote' : 'commute';
    modeTabs.forEach(function (tab) {
      var active = tab.dataset.modeTab === currentMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    modePanels.forEach(function (panel) {
      panel.hidden = panel.dataset.modePanel !== currentMode;
    });
    if (heroSubtitle) {
      heroSubtitle.innerHTML = currentMode === 'remote'
        ? 'Google office commute constraint <strong>removed</strong> &mdash; ranked purely for Siena Park&ndash;style mixed-use buildings, Arlington-like walkability (groceries + restaurants), safety, married-couple peer group, and quiet 2BR WFH value. All costs shown relative to our NoVA baseline.'
        : 'Comparing Windsor Communities&rsquo; <em>Stay With Us</em> transfer path against non-Windsor 2-bedroom apartments with active move-in specials. Filtered for safety, Arlington-style walkability, quiet WFH space, and &le;30-minute rush-hour commutes to Downtown West 2nd Street. All costs shown relative to our NoVA baseline.';
    }
    if (heroStatCommuteVal && heroStatCommuteLabel) {
      if (currentMode === 'remote') {
        heroStatCommuteVal.textContent = 'No Commute Cap';
        heroStatCommuteLabel.textContent = 'Ranked purely for Siena Park + Arlington feel';
      } else {
        heroStatCommuteVal.textContent = '≤30 min Rush Hour';
        heroStatCommuteLabel.textContent = 'To Downtown 2nd St (15 min ideal)';
      }
    }
    try {
      var url = new URL(window.location.href);
      if (currentMode === 'remote') url.searchParams.set('mode', 'remote');
      else url.searchParams.delete('mode');
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
  }

  modeTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setMode(tab.dataset.modeTab);
    });
  });

  // Check URL param ?mode=remote on load
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'remote') setMode('remote');
  } catch (e) {}

  // Shortlist category filter pills (per-panel scoping)
  function bindFilters(groupName, containerSelector, itemSelector) {
    var pills = Array.prototype.slice.call(document.querySelectorAll('[data-filter-group="' + groupName + '"]'));
    var container = document.querySelector(containerSelector);
    if (!pills.length || !container) return;
    var items = Array.prototype.slice.call(container.querySelectorAll(itemSelector));

    pills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = btn.dataset.filter;
        pills.forEach(function (b) {
          var active = b.dataset.filter === val;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        items.forEach(function (item) {
          var show = val === 'all'
            || item.dataset.track === val
            || (val === 'rush-pass' && item.dataset.rush === 'pass')
            || (val === 'grocery-walk' && item.dataset.grocery === 'walk');
          item.hidden = !show;
        });
      });
    });
  }

  bindFilters('shortlist-commute', '#grid-commute', '.pick-card[data-track]');
  bindFilters('shortlist-remote', '#grid-remote', '.pick-card[data-track]');
  bindFilters('matrix', '#matrix-body', 'tr[data-track]');
})();
