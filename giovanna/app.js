(function () {
  "use strict";

  // Hook layer config: live serverless snapshot endpoint (Lambda Function URL + DynamoDB),
  // with static /giovanna/data.json fallback.
  var CONFIG = Object.assign(
    {
      apiUrl: "https://gcxevog2ahjgfpzbaguqrfcs3a0svoho.lambda-url.us-east-1.on.aws/",
      fallbackUrl: "/giovanna/data.json",
    },
    window.GIOVANNA_BUDGET_CONFIG || {}
  );

  var THEME_KEY = "giovanna-budget-theme";

  var SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var CHEVRON_ICON =
    '<svg class="cat-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  var openCategories = new Set();

  function formatShortDate(dateStr) {
    if (!dateStr) return "";
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return dateStr;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function fmtMoney(amount) {
    var abs = Math.abs(Number(amount) || 0);
    var hasCents = Math.abs(abs - Math.round(abs)) > 0.004;
    var formatted = abs.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: hasCents ? 2 : 0,
      maximumFractionDigits: hasCents ? 2 : 0,
    });
    return amount < -0.004 ? "-" + formatted : formatted;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getMonthPace(monthStr) {
    var now = new Date();
    var parts = String(monthStr || "").split("-");
    var year = Number(parts[0]) || now.getFullYear();
    var monthIndex = (Number(parts[1]) || now.getMonth() + 1) - 1;
    var daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    var sameMonth = now.getFullYear() === year && now.getMonth() === monthIndex;
    var dayOfMonth = sameMonth
      ? now.getDate()
      : now > new Date(year, monthIndex, daysInMonth)
      ? daysInMonth
      : 1;

    var pct = Math.max(0, Math.min(100, (dayOfMonth / daysInMonth) * 100));
    return {
      day: dayOfMonth,
      daysInMonth: daysInMonth,
      pct: pct,
      sameMonth: sameMonth,
    };
  }

  function formatUpdated(isoStr) {
    if (!isoStr) return "Snapshot";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function getStatus(spent, budget, pacePct) {
    var pct = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0;
    if (spent > budget + 0.004) {
      return { label: "Over", badgeClass: "status-over", barClass: "is-over" };
    }
    if (spent === 0) {
      return { label: "Fresh", badgeClass: "status-ok", barClass: "" };
    }
    if (pct >= 85 || (pacePct >= 15 && pct > pacePct + 18)) {
      return { label: "Watch Pace", badgeClass: "status-watch", barClass: "is-watch" };
    }
    return { label: "On Track", badgeClass: "status-ok", barClass: "" };
  }

  function renderDashboard(data) {
    var root = document.getElementById("budget-root");
    var monthBadge = document.getElementById("topbar-month");
    var updatedEl = document.getElementById("updated-meta");
    var paceEl = document.getElementById("pace-meta");
    var heroTitle = document.getElementById("hero-title");

    var categories = Array.isArray(data.categories) ? data.categories : [];
    var groups = Array.isArray(data.groups) ? data.groups : [];
    var pace = getMonthPace(data.month);

    if (monthBadge) monthBadge.textContent = data.monthLabel || data.month || "";
    if (heroTitle) heroTitle.textContent = (data.monthLabel || "Monthly") + " Budget";
    if (updatedEl) updatedEl.textContent = "Synced " + formatUpdated(data.updatedAt);
    if (paceEl) {
      paceEl.textContent =
        "Day " + pace.day + " of " + pace.daysInMonth + " (" + Math.round(pace.pct) + "% through month)";
    }

    var totalBudget = 0;
    var totalSpent = 0;
    var gioCat = null;
    var groceriesCat = null;

    categories.forEach(function (c) {
      totalBudget += Number(c.budget) || 0;
      totalSpent += Number(c.spent) || 0;
      if (c.group === "personal" && !gioCat) gioCat = c;
      if (c.monarchName === "Groceries") groceriesCat = c;
    });

    var totalLeft = totalBudget - totalSpent;
    var gioLeft = gioCat ? gioCat.budget - gioCat.spent : 0;
    var grocLeft = groceriesCat ? groceriesCat.budget - groceriesCat.spent : 0;

    var html = [];

    // Summary Strip
    html.push('<section class="summary-grid" aria-label="Key remaining balances">');

    if (gioCat) {
      html.push(
        '<div class="summary-card is-featured">' +
          '<span class="summary-label">' + escapeHtml(gioCat.label) + " Left</span>" +
          '<strong class="summary-value' + (gioLeft < 0 ? " is-over" : "") + '">' +
            fmtMoney(gioLeft) +
          "</strong>" +
          '<span class="summary-sub">' +
            fmtMoney(gioCat.spent) + " spent of " + fmtMoney(gioCat.budget) +
          "</span>" +
        "</div>"
      );
    }

    if (groceriesCat) {
      html.push(
        '<div class="summary-card">' +
          '<span class="summary-label">Groceries Left</span>' +
          '<strong class="summary-value' + (grocLeft < 0 ? " is-over" : "") + '">' +
            fmtMoney(grocLeft) +
          "</strong>" +
          '<span class="summary-sub">' +
            fmtMoney(groceriesCat.spent) + " spent of " + fmtMoney(groceriesCat.budget) +
          "</span>" +
        "</div>"
      );
    }

    html.push(
      '<div class="summary-card">' +
        '<span class="summary-label">All Tracked Left</span>' +
        '<strong class="summary-value' + (totalLeft < 0 ? " is-over" : "") + '">' +
          fmtMoney(totalLeft) +
        "</strong>" +
        '<span class="summary-sub">' +
          fmtMoney(totalSpent) + " spent of " + fmtMoney(totalBudget) +
        "</span>" +
      "</div>"
    );

    html.push("</section>");

    var allTxns = Array.isArray(data.recentTransactions) ? data.recentTransactions : [];

    // Grouped Category Cards
    groups.forEach(function (group) {
      var groupCats = categories.filter(function (c) {
        return c.group === group.id;
      });
      if (!groupCats.length) return;

      var gBudget = groupCats.reduce(function (s, c) { return s + (Number(c.budget) || 0); }, 0);
      var gSpent = groupCats.reduce(function (s, c) { return s + (Number(c.spent) || 0); }, 0);
      var gLeft = gBudget - gSpent;

      html.push('<section class="budget-group" aria-label="' + escapeHtml(group.label) + '">');
      html.push(
        '<div class="group-header">' +
          '<h2 class="group-title">' + escapeHtml(group.label) + "</h2>" +
          '<span class="group-total"><strong>' + fmtMoney(gLeft) + "</strong> left of " + fmtMoney(gBudget) + "</span>" +
        "</div>"
      );
      html.push('<div class="cards-stack">');

      groupCats.forEach(function (cat) {
        var budget = Number(cat.budget) || 0;
        var spent = Number(cat.spent) || 0;
        var left = budget - spent;
        var pctRaw = budget > 0 ? (spent / budget) * 100 : spent > 0 ? 100 : 0;
        var pctBar = Math.max(0, Math.min(100, pctRaw));
        var st = getStatus(spent, budget, pace.pct);
        var isOver = left < -0.004;

        var catKey = String(cat.id || cat.label);
        var drawerId = "drawer-" + catKey.replace(/[^a-zA-Z0-9_-]/g, "");
        var isOpen = openCategories.has(catKey);
        var catTxns = allTxns.filter(function (tx) {
          if (tx.categoryId && cat.id) return String(tx.categoryId) === String(cat.id);
          return tx.category === cat.label || tx.category === cat.monarchName;
        });
        var txnCountLabel =
          catTxns.length === 1 ? "1 transaction" : catTxns.length + " transactions";

        var drawerInner;
        if (catTxns.length > 0) {
          drawerInner =
            '<ul class="cat-txn-list">' +
            catTxns
              .map(function (tx) {
                var amt = Number(tx.amount) || 0;
                var isCredit = amt < -0.004;
                var amtStr = isCredit ? "+" + fmtMoney(Math.abs(amt)) : fmtMoney(amt);
                return (
                  '<li class="cat-txn-row">' +
                    '<div class="cat-txn-main">' +
                      '<div class="cat-txn-merchant">' + escapeHtml(tx.merchant || "Purchase") + "</div>" +
                      '<div class="cat-txn-meta">' +
                        "<span>" + escapeHtml(formatShortDate(tx.date)) + "</span>" +
                        (tx.pending ? '<span class="pending-pill">Pending</span>' : "") +
                      "</div>" +
                    "</div>" +
                    '<div class="cat-txn-amount' + (isCredit ? " is-credit" : "") + '">' + amtStr + "</div>" +
                  "</li>"
                );
              })
              .join("") +
            "</ul>";
        } else {
          drawerInner = '<p class="cat-txn-empty">No transactions recorded in this category yet this month.</p>';
        }

        html.push(
          '<article class="cat-card' +
            (cat.group === "personal" ? " is-personal" : "") +
            (isOpen ? " is-open" : "") +
          '">' +
            '<button type="button" class="cat-trigger" data-cat-key="' + escapeHtml(catKey) + '" aria-expanded="' + (isOpen ? "true" : "false") + '" aria-controls="' + escapeHtml(drawerId) + '">' +
              '<div class="cat-top">' +
                '<div class="cat-info">' +
                  '<div class="cat-name-row">' +
                    '<h3 class="cat-name">' + escapeHtml(cat.label) + "</h3>" +
                    '<span class="status-badge ' + st.badgeClass + '">' + st.label + "</span>" +
                  "</div>" +
                  (cat.note ? '<p class="cat-note">' + escapeHtml(cat.note) + "</p>" : "") +
                "</div>" +
                '<div class="cat-numbers">' +
                  '<span class="cat-left' + (isOver ? " is-over" : "") + '">' +
                    (isOver ? fmtMoney(Math.abs(left)) : fmtMoney(left)) +
                  "</span>" +
                  '<span class="cat-left-label">' + (isOver ? "over budget" : "left") + "</span>" +
                "</div>" +
              "</div>" +
              '<div class="meter-wrap" role="progressbar" aria-label="' + escapeHtml(cat.label) + ' spending" aria-valuenow="' + Math.round(pctRaw) + '" aria-valuemin="0" aria-valuemax="100">' +
                '<div class="meter-fill ' + st.barClass + '" style="width:' + pctBar.toFixed(1) + '%"></div>' +
                '<div class="pace-tick" style="left:' + pace.pct.toFixed(1) + '%" title="Month pace: ' + Math.round(pace.pct) + '%"></div>' +
              "</div>" +
              '<div class="cat-foot">' +
                '<span class="cat-foot-left">' +
                  "<span>" + fmtMoney(spent) + " spent</span>" +
                  '<span aria-hidden="true">&middot;</span>' +
                  '<span class="cat-txn-pill' + (catTxns.length === 0 ? " is-empty" : "") + '">' +
                    txnCountLabel + CHEVRON_ICON +
                  "</span>" +
                "</span>" +
                "<span>" + Math.round(pctRaw) + "% of " + fmtMoney(budget) + "</span>" +
              "</div>" +
            "</button>" +
            '<div id="' + escapeHtml(drawerId) + '" class="cat-drawer"' + (isOpen ? "" : " hidden") + ">" +
              drawerInner +
            "</div>" +
          "</article>"
        );
      });

      html.push("</div></section>");
    });

    // Optional Recent Activity (latest 8 across all tracked categories)
    if (allTxns.length > 0) {
      var shown = allTxns.slice(0, 8);
      html.push('<section class="budget-group" aria-label="Recent activity">');
      html.push(
        '<div class="group-header">' +
          '<h2 class="group-title">Recent Activity</h2>' +
          '<span class="group-total">' +
            (allTxns.length > shown.length ? "Latest " + shown.length + " of " + allTxns.length : allTxns.length + " this month") +
          "</span>" +
        "</div>"
      );
      html.push('<div class="activity-list">');
      shown.forEach(function (tx) {
        var amt = Number(tx.amount) || 0;
        var isCredit = amt < -0.004;
        var amtStr = isCredit ? "+" + fmtMoney(Math.abs(amt)) : fmtMoney(amt);
        html.push(
          '<div class="activity-row">' +
            '<div class="activity-main">' +
              '<div class="activity-merchant">' + escapeHtml(tx.merchant || "Purchase") + "</div>" +
              '<div class="activity-meta">' +
                escapeHtml(tx.category || "") +
                (tx.date ? " &middot; " + escapeHtml(formatShortDate(tx.date)) : "") +
                (tx.pending ? " &middot; Pending" : "") +
              "</div>" +
            "</div>" +
            '<div class="activity-amount' + (isCredit ? " is-credit" : "") + '">' + amtStr + "</div>" +
          "</div>"
        );
      });
      html.push("</div></section>");
    }

    root.innerHTML = html.join("");

    // Bind click-to-expand on category cards
    root.querySelectorAll(".cat-trigger").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-cat-key");
        var drawer = document.getElementById(btn.getAttribute("aria-controls"));
        var card = btn.closest(".cat-card");
        if (!drawer || !card) return;
        var willOpen = drawer.hasAttribute("hidden");
        if (willOpen) {
          drawer.removeAttribute("hidden");
          card.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          openCategories.add(key);
        } else {
          drawer.setAttribute("hidden", "");
          card.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
          openCategories.delete(key);
        }
      });
    });
  }

  function loadBudget(isManualRefresh) {
    var refreshBtn = document.getElementById("refresh-btn");
    if (refreshBtn && isManualRefresh) refreshBtn.classList.add("is-spinning");

    var primaryUrl = CONFIG.apiUrl || CONFIG.fallbackUrl;
    var sep = primaryUrl.indexOf("?") === -1 ? "?" : "&";
    var url = primaryUrl + (isManualRefresh ? sep + "t=" + Date.now() : "");

    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .catch(function (err) {
        if (CONFIG.apiUrl && primaryUrl !== CONFIG.fallbackUrl) {
          return fetch(CONFIG.fallbackUrl, { cache: "no-store" }).then(function (r) {
            if (!r.ok) throw err;
            return r.json();
          });
        }
        throw err;
      })
      .then(function (data) {
        renderDashboard(data);
      })
      .catch(function () {
        var root = document.getElementById("budget-root");
        if (root) {
          root.innerHTML =
            '<div class="state-card">Could not load the latest budget snapshot. Tap Refresh to try again.</div>';
        }
      })
      .finally(function () {
        if (refreshBtn) {
          setTimeout(function () {
            refreshBtn.classList.remove("is-spinning");
          }, 250);
        }
      });
  }

  function initTheme() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;

    function applyIcon() {
      var isDark = document.documentElement.dataset.theme === "dark";
      btn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
      btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    }

    applyIcon();

    btn.addEventListener("click", function () {
      var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {}
      applyIcon();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    var refreshBtn = document.getElementById("refresh-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        loadBudget(true);
      });
    }
    loadBudget(false);
  });
})();
