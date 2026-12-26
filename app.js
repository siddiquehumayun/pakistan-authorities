(function () {
  "use strict";

  var DATA = Array.isArray(window.AUTHORITIES) ? window.AUTHORITIES.slice() : [];
  var KP_GROUP = { KP: true, "Gilgit-Baltistan": true, AJK: true };
  var JURISDICTION_PILLS = [
    { id: "all", label: "All" },
    { id: "Federal", label: "Federal" },
    { id: "Punjab", label: "Punjab" },
    { id: "Balochistan", label: "Balochistan" },
    { id: "Sindh", label: "Sindh" },
    { id: "kp", label: "KP & Territories" }
  ];
  var JURISDICTION_CHART = [
    "Federal",
    "Punjab",
    "Balochistan",
    "Sindh",
    "KP",
    "Gilgit-Baltistan",
    "AJK"
  ];
  var SECTORS = [
    "Regulatory",
    "Development & Urban",
    "Infrastructure & Utilities",
    "Revenue & Trade",
    "Food & Agriculture",
    "Health & Education",
    "Security & Disaster",
    "Social & Heritage"
  ];
  var WAVE_ACRONYMS = ["PDA", "PLPA", "PVARA", "NAFSA", "DSA", "PIDAMA", "CSCA", "DIPRA", "FGREMA"];

  var state = {
    query: "",
    jurisdiction: "all",
    sector: "all",
    recentOnly: false,
    view: window.matchMedia("(max-width: 719px)").matches ? "cards" : "table",
    chartJurisdiction: "",
    chartSector: ""
  };

  var els = {
    search: document.getElementById("search"),
    pills: document.getElementById("jurisdiction-pills"),
    sector: document.getElementById("sector-filter"),
    recent: document.getElementById("recent-toggle"),
    reset: document.getElementById("reset-filters"),
    viewTable: document.getElementById("view-table"),
    viewCards: document.getElementById("view-cards"),
    tableView: document.getElementById("table-view"),
    cardView: document.getElementById("card-view"),
    tableBody: document.getElementById("table-body"),
    empty: document.getElementById("empty-state"),
    summary: document.getElementById("results-summary"),
    theme: document.getElementById("theme-toggle"),
    chartJ: document.getElementById("chart-jurisdiction"),
    chartS: document.getElementById("chart-sector"),
    wave: document.getElementById("wave-grid")
  };

  function groupOf(entry) {
    return KP_GROUP[entry.jurisdiction] ? "kp" : entry.jurisdiction;
  }

  function matchesQuery(entry, query) {
    if (!query) return true;
    var hay = [
      entry.acronym,
      entry.name,
      entry.jurisdiction,
      entry.sector,
      entry.mandate,
      groupOf(entry) === "kp" ? "KP & Territories" : ""
    ]
      .join(" ")
      .toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function matchesJurisdiction(entry, jurisdiction) {
    if (jurisdiction === "all") return true;
    if (jurisdiction === "kp") return Boolean(KP_GROUP[entry.jurisdiction]);
    return entry.jurisdiction === jurisdiction;
  }

  function pillIsActive(pillId) {
    if (pillId === "kp") {
      return state.jurisdiction === "kp" || Boolean(KP_GROUP[state.jurisdiction]);
    }
    return state.jurisdiction === pillId;
  }

  function filtered(options) {
    var ignoreJurisdiction = options && options.ignoreJurisdiction;
    var ignoreSector = options && options.ignoreSector;
    var query = state.query.trim().toLowerCase();
    return DATA.filter(function (entry) {
      if (!matchesQuery(entry, query)) return false;
      if (!ignoreJurisdiction && !matchesJurisdiction(entry, state.jurisdiction)) return false;
      if (!ignoreSector && state.sector !== "all" && entry.sector !== state.sector) return false;
      if (state.recentOnly && !entry.recent) return false;
      return true;
    });
  }

  function isFiltered() {
    return Boolean(
      state.query.trim() ||
        state.jurisdiction !== "all" ||
        state.sector !== "all" ||
        state.recentOnly
    );
  }

  function countBy(list, keyFn) {
    var map = {};
    list.forEach(function (entry) {
      var key = keyFn(entry);
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }

  function renderKpis() {
    var federal = DATA.filter(function (e) { return e.jurisdiction === "Federal"; }).length;
    var recent = DATA.filter(function (e) { return e.recent; }).length;
    document.getElementById("kpi-total").textContent = String(DATA.length);
    document.getElementById("kpi-federal").textContent = String(federal);
    document.getElementById("kpi-provincial").textContent = String(DATA.length - federal);
    document.getElementById("kpi-recent").textContent = String(recent);
  }

  function renderChart(container, rows, activeKey, onSelect) {
    var max = rows.reduce(function (m, row) { return Math.max(m, row.count); }, 1);
    container.innerHTML = "";
    rows.forEach(function (row) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chart-row" + (activeKey === row.key ? " is-active" : "");
      btn.setAttribute("role", "listitem");
      btn.setAttribute("aria-pressed", activeKey === row.key ? "true" : "false");
      btn.innerHTML =
        '<span class="chart-label"></span>' +
        '<span class="chart-track"><span class="chart-fill"></span></span>' +
        '<span class="chart-count"></span>';
      btn.querySelector(".chart-label").textContent = row.label;
      btn.querySelector(".chart-count").textContent = String(row.count);
      btn.querySelector(".chart-fill").style.width = Math.round((row.count / max) * 100) + "%";
      btn.addEventListener("click", function () {
        onSelect(row.key);
      });
      container.appendChild(btn);
    });
  }

  function renderCharts() {
    var jCounts = countBy(DATA, function (e) { return e.jurisdiction; });
    var sCounts = countBy(DATA, function (e) { return e.sector; });
    renderChart(
      els.chartJ,
      JURISDICTION_CHART.map(function (key) {
        return { key: key, label: key === "KP" ? "Khyber Pakhtunkhwa" : key, count: jCounts[key] || 0 };
      }),
      state.chartJurisdiction,
      function (key) {
        if (state.chartJurisdiction === key) {
          state.chartJurisdiction = "";
          state.jurisdiction = "all";
        } else {
          state.chartJurisdiction = key;
          state.jurisdiction = key;
        }
        render();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    );
    renderChart(
      els.chartS,
      SECTORS.map(function (key) {
        return { key: key, label: key, count: sCounts[key] || 0 };
      }),
      state.chartSector,
      function (key) {
        if (state.chartSector === key) {
          state.chartSector = "";
          state.sector = "all";
        } else {
          state.chartSector = key;
          state.sector = key;
        }
        render();
        document.getElementById("directory").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    );
  }

  function renderPills() {
    var pool = filtered({ ignoreJurisdiction: true });
    var counts = countBy(pool, groupOf);
    els.pills.innerHTML = "";
    JURISDICTION_PILLS.forEach(function (pill) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill";
      btn.setAttribute("aria-pressed", pillIsActive(pill.id) ? "true" : "false");
      var count = pill.id === "all" ? pool.length : counts[pill.id] || 0;
      btn.innerHTML = pill.label + ' <span class="count">' + count + "</span>";
      btn.addEventListener("click", function () {
        state.jurisdiction = pill.id;
        state.chartJurisdiction = "";
        render();
      });
      els.pills.appendChild(btn);
    });
  }

  function recentBadge(entry) {
    return entry.recent ? '<span class="badge badge-recent">2023–2026</span>' : "";
  }

  function renderTable(rows) {
    els.tableBody.innerHTML = rows
      .map(function (entry) {
        return (
          "<tr>" +
          '<td><span class="badge">' + escapeHtml(entry.acronym) + "</span> " + recentBadge(entry) + "</td>" +
          "<td>" + escapeHtml(entry.name) + "</td>" +
          "<td>" + escapeHtml(entry.jurisdiction) + "</td>" +
          "<td>" + escapeHtml(entry.sector) + "</td>" +
          '<td class="mandate">' + escapeHtml(entry.mandate) + "</td>" +
          "</tr>"
        );
      })
      .join("");
  }

  function renderCards(rows) {
    els.cardView.innerHTML = rows
      .map(function (entry) {
        return (
          '<article class="authority-card">' +
          '<div class="card-meta"><span class="badge">' +
          escapeHtml(entry.acronym) +
          "</span>" +
          recentBadge(entry) +
          "<span>" +
          escapeHtml(entry.jurisdiction) +
          " · " +
          escapeHtml(entry.sector) +
          "</span></div>" +
          "<h3>" +
          escapeHtml(entry.name) +
          "</h3>" +
          '<p class="card-mandate">' +
          escapeHtml(entry.mandate) +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderWave() {
    var byAcronym = {};
    DATA.forEach(function (entry) {
      byAcronym[entry.acronym] = entry;
    });
    els.wave.innerHTML = WAVE_ACRONYMS.map(function (acronym) {
      var entry = byAcronym[acronym];
      if (!entry) return "";
      return (
        '<article class="wave-card">' +
        '<div class="wave-meta"><span class="badge badge-gold">' +
        escapeHtml(entry.acronym) +
        "</span><span>" +
        escapeHtml(entry.sector) +
        "</span></div>" +
        "<h3>" +
        escapeHtml(entry.name) +
        "</h3>" +
        "<p>" +
        escapeHtml(entry.mandate) +
        "</p>" +
        "</article>"
      );
    }).join("");
  }

  function renderView() {
    var cards = state.view === "cards";
    els.tableView.hidden = cards;
    els.cardView.hidden = !cards;
    els.viewTable.setAttribute("aria-pressed", cards ? "false" : "true");
    els.viewCards.setAttribute("aria-pressed", cards ? "true" : "false");
  }

  function render() {
    var rows = filtered();
    renderPills();
    renderCharts();
    renderTable(rows);
    renderCards(rows);
    renderView();
    els.sector.value = state.sector;
    els.recent.checked = state.recentOnly;
    els.reset.hidden = !isFiltered();
    els.empty.hidden = rows.length !== 0;
    els.tableView.hidden = state.view === "cards" || rows.length === 0;
    els.cardView.hidden = state.view !== "cards" || rows.length === 0;
    els.summary.textContent =
      rows.length +
      " of " +
      DATA.length +
      " verified authorities" +
      (isFiltered() ? " match the current filters." : " in the register.");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var dark = theme === "dark";
    els.theme.setAttribute("aria-pressed", dark ? "true" : "false");
    els.theme.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    try {
      localStorage.setItem("pk-auth-theme", theme);
    } catch (e) {}
  }

  function resetFilters() {
    state.query = "";
    state.jurisdiction = "all";
    state.sector = "all";
    state.recentOnly = false;
    state.chartJurisdiction = "";
    state.chartSector = "";
    els.search.value = "";
    render();
  }

  els.search.addEventListener("input", function () {
    state.query = els.search.value;
    render();
  });
  els.sector.addEventListener("change", function () {
    state.sector = els.sector.value;
    state.chartSector = state.sector === "all" ? "" : state.sector;
    render();
  });
  els.recent.addEventListener("change", function () {
    state.recentOnly = els.recent.checked;
    render();
  });
  els.reset.addEventListener("click", resetFilters);
  els.viewTable.addEventListener("click", function () {
    state.view = "table";
    render();
  });
  els.viewCards.addEventListener("click", function () {
    state.view = "cards";
    render();
  });
  els.theme.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  applyTheme(document.documentElement.getAttribute("data-theme") || "light");
  renderKpis();
  renderWave();
  render();
})();
