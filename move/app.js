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

  // Shortlist category filter pills
  var pills = Array.prototype.slice.call(document.querySelectorAll('[data-filter-group="shortlist"]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.pick-card[data-track]'));

  function applyFilter(value) {
    pills.forEach(function (btn) {
      var active = btn.dataset.filter === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    cards.forEach(function (card) {
      var show = value === 'all' || card.dataset.track === value || (value === 'rush-pass' && card.dataset.rush === 'pass');
      card.hidden = !show;
    });
  }

  pills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFilter(btn.dataset.filter);
    });
  });

  // Matrix row filter pills
  var matrixPills = Array.prototype.slice.call(document.querySelectorAll('[data-filter-group="matrix"]'));
  var matrixRows = Array.prototype.slice.call(document.querySelectorAll('#matrix-body tr[data-track]'));

  matrixPills.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.dataset.filter;
      matrixPills.forEach(function (b) {
        var active = b.dataset.filter === val;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      matrixRows.forEach(function (row) {
        var show = val === 'all' || row.dataset.track === val || (val === 'rush-pass' && row.dataset.rush === 'pass');
        row.hidden = !show;
      });
    });
  });
})();
