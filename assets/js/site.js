/* WorthPick home page behaviour. Plain JavaScript, no libraries, no tracking.
   Sections: helpers, theme, menus, categories and grid, saved picks, search, pop-up. */
(function () {
  "use strict";

  var PICKS = window.WP_PICKS || [];
  /* Amazon picks carry no price on purpose (Amazon prices change and must never be typed by hand). */
  PICKS.forEach(function (p) { if (p.priceMin == null) { p.noPrice = true; p.priceMin = 0; p.priceMax = 0; } });
  window.WP = window.WP || {};
  window.WP.priceText = function (p) {
    if (p.noPrice) return "Price shown on Amazon";
    return p.priceMin === p.priceMax ? money.format(p.priceMin) : money.format(p.priceMin) + "–" + money.format(p.priceMax);
  };
  /* Shelves with no picks yet stay hidden until the first pick is added. */
  var CATS = (window.WP_CATEGORIES || []).filter(function (c) { return PICKS.some(function (p) { return p.cat === c.id; }); });
  var PAGE_SIZE = 8;

  /* ---------- Helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key));
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, me = this; clearTimeout(t); t = setTimeout(function () { fn.apply(me, a); }, ms); }; }
  var money = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: 2 });
  var dateFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  var toastTimer;
  function toast(msg) {
    var t = $("[data-toast]"); if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  var ICONS = {
    watch: '<circle cx="12" cy="12" r="5.5"/><path d="M9 6.8 9.6 3h4.8l.6 3.8M9 17.2l.6 3.8h4.8l.6-3.8M12 9.5V12l1.5 1"/>',
    shirt: '<path d="M8.5 4 4 6.5l1.5 4L7 10v10h10V10l1.5.5 1.5-4L15.5 4a3.5 3.5 0 0 1-7 0Z"/>',
    chair: '<path d="M7 3h10v8H7zM5 11h14v3H5zM7 14v7M17 14v7"/>',
    lamp: '<path d="M8 3h8l3 7H5zM12 10v8M8 21h8"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 1 5-1.5l-2.5 2.5 1.5 1.5 2.5-2.5a4 4 0 0 1-5.6 4.6L8.5 18a2 2 0 0 1-2.9-2.9l6.9-6.9a4 4 0 0 1 2-1.7Z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/>',
    tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 6v12M6 12h12"/>',
    share: '<path d="M12 4v11M8 8l4-4 4 4M5 13v6h14v-6"/>',
    minus: '<path d="M6 12h12"/>',
    search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
    out: '<path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4"/>'
  };
  function icon(name, cls) { return '<svg aria-hidden="true" viewBox="0 0 24 24"' + (cls ? ' class="' + cls + '"' : "") + ">" + (ICONS[name] || "") + "</svg>"; }
  function catOf(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return { name: id, icon: "tool" }; }

  /* ---------- Theme toggle ---------- */
  $$("[data-theme-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      var root = document.documentElement;
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("wp-theme", next); } catch (e) {}
    });
  });

  /* ---------- Drawer (phone menu) ---------- */
  var drawer = $("#drawer"), menuBtn = $("[data-open-drawer]");
  function openDrawer() {
    drawer.hidden = false; menuBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () { drawer.classList.add("is-open"); });
    var first = $("[data-close-drawer]", drawer); if (first) first.focus();
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () { drawer.hidden = true; }, 260);
    menuBtn.focus({ preventScroll: true });
  }
  if (menuBtn) menuBtn.addEventListener("click", openDrawer);
  $$("[data-close-drawer]").forEach(function (el) { el.addEventListener("click", closeDrawer); });

  /* ---------- Language menu ---------- */
  var langBtn = $("[data-lang-btn]"), langList = $("#lang-list");
  function closeLang() { if (langList && !langList.hidden) { langList.hidden = true; langBtn.setAttribute("aria-expanded", "false"); } }
  if (langBtn) langBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = langList.hidden; langList.hidden = !open; langBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", function (e) { if (langList && !langList.contains(e.target)) closeLang(); });

  /* Pages that are not built yet tell the visitor instead of opening a broken link. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-soon]");
    if (a) { e.preventDefault(); toast("This page is coming soon."); }
  });

  /* ---------- Categories, filters, sorting, pagination ---------- */
  var state = { cat: "all", sort: "picked", shown: PAGE_SIZE };
  var catsEl = $("[data-cats]"), chipsEl = $("[data-filters]"), grid = $("[data-grid]");
  var moreBtn = $("[data-more]"), emptyEl = $("[data-empty]");

  if (catsEl) catsEl.innerHTML = CATS.map(function (c) {
    var n = PICKS.filter(function (p) { return p.cat === c.id; }).length;
    return '<li><button class="cat" type="button" data-cat="' + c.id + '" aria-pressed="false">' +
      '<span class="cat__icon">' + icon(c.icon) + "</span>" +
      '<span><span class="cat__name">' + esc(c.name) + '</span><br><span class="cat__count">' + n + (n === 1 ? " pick" : " picks") + "</span></span></button></li>";
  }).join("");

  if (chipsEl) chipsEl.innerHTML = [{ id: "all", name: "All" }].concat(CATS).map(function (c) {
    return '<button class="chip" type="button" data-chip="' + c.id + '" aria-pressed="' + (c.id === "all") + '">' + esc(c.name) + "</button>";
  }).join("");

  function setCat(id) {
    state.cat = id; state.shown = PAGE_SIZE;
    $$("[data-chip]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-chip") === id)); });
    $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-cat") === id)); });
    render();
  }
  document.addEventListener("click", function (e) {
    var chip = e.target.closest && e.target.closest("[data-chip]");
    if (chip) setCat(chip.getAttribute("data-chip"));
    var cat = e.target.closest && e.target.closest("[data-cat]");
    if (cat) {
      /* Categories now have their own page: open "Our picks" already filtered. */
      if (!grid) { window.location.href = "picks.html?cat=" + encodeURIComponent(cat.getAttribute("data-cat")); return; }
      setCat(cat.getAttribute("data-cat")); $("#picks").scrollIntoView();
    }
  });
  var sortEl = $("[data-sort]");
  if (sortEl) sortEl.addEventListener("change", function () { state.sort = sortEl.value; render(); });
  if (moreBtn) moreBtn.addEventListener("click", function () { state.shown += PAGE_SIZE; render(); });

  function list() {
    var need = state.need && window.WP_NEEDS && window.WP_NEEDS[state.need];
    var l = PICKS.filter(function (p) {
      return (state.cat === "all" || p.cat === state.cat) &&
        ((state.min == null && state.max == null) || (!p.noPrice && (state.min == null || p.priceMin >= state.min) && (state.max == null || p.priceMin < state.max))) &&
        (!need || need.ids.indexOf(p.id) !== -1) &&
        (!state.rating || p.rating >= state.rating) &&
        (!state.sellers || !state.sellers.length || state.sellers.indexOf(p.seller) !== -1) &&
        (!state.deals || !!p.deal) && (!state.halal || !!p.halal) &&
        (!state.longReturns || /(60|100)/.test(p.returns)) &&
        (!state.q || state.qIds.indexOf(p.id) !== -1);
    });
    var s = state.sort;
    if (s === "rating") l = l.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); });
    if (s === "price-asc") l = l.slice().sort(function (a, b) { return a.priceMin - b.priceMin; });
    if (s === "price-desc") l = l.slice().sort(function (a, b) { return b.priceMin - a.priceMin; });
    return l;
  }

  var saved = store("wp-saved") || [];
  function isSaved(id) { return saved.indexOf(id) !== -1; }

  /* Only https links and images from our own folder are ever written into the page. */
  function safeUrl(u) { return /^https:\/\/[^\s"'<>]+$/.test(u || "") ? u : "#"; }
  var AMZ_IMG = /^https:\/\/(ws-eu\.amazon-adsystem\.com|m\.media-amazon\.com|images-eu\.ssl-images-amazon\.com)\/[^\s"'<>]+$/;
  function media(p, c) {
    if (p.amazonImage && AMZ_IMG.test(p.amazonImage))
      return '<img src="' + esc(p.amazonImage) + '" alt="' + esc(p.name) + '" width="400" height="300" loading="lazy" decoding="async" class="amz-img" referrerpolicy="no-referrer">';
    if (p.image && /^\/?assets\/img\/[\w\/.-]+\.(webp|avif|jpg|jpeg|png|svg)$/i.test(p.image))
      return '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" width="400" height="300" loading="lazy" decoding="async">';
    return icon(c.icon);
  }
  window.WP = window.WP || {}; window.WP.safeUrl = safeUrl; window.WP.media = media;
  function card(p) {
    var c = catOf(p.cat);
    var checked = dateFmt.format(new Date(p.checked + "T12:00:00"));
    return '<article class="card" data-pick="' + p.id + '" tabindex="0" aria-label="' + esc(p.name) + ', open details">' +
      '<div class="card__media">' + media(p, c) +
        (p.deal ? '<span class="card__deal">' + esc(p.deal) + "</span>" : "") +
        '<button class="icon-btn card__save" type="button" data-save="' + p.id + '" aria-pressed="' + isSaved(p.id) + '">' + icon("heart") + '<span class="sr-only">Save ' + esc(p.name) + "</span></button>" +
        (p.sample ? '<span class="card__sample">Sample</span>' : "") +
        '<button class="card__cmp" type="button" data-compare="' + p.id + '" aria-pressed="false">' + icon("plus") + '<span>Compare</span></button>' +
      "</div>" +
      '<div class="card__body">' +
        '<p class="card__seller">' + esc(p.seller) + "</p>" +
        '<h3 class="card__title">' + esc(p.name) + "</h3>" +
        '<p class="card__rating">' + icon("star") + "<span>" + (p.rating != null ? p.rating.toFixed(1) + " · " + p.reviews.toLocaleString("en-GB") + " reviews on the " + esc(p.ratingSource) : "No store rating shown yet") + "</span></p>" +
        '<p class="card__why">' + esc(p.why) + "</p>" +
        '<p class="card__meta"><span>' + esc(p.returns) + "</span>" +
          (p.halal ? '<span class="card__halal">' + icon("tick") + esc(p.halal) + "</span>" : "") + "</p>" +
        '<p class="card__price">' + WP.priceText(p) + (p.noPrice ? "" : " <small>may change</small>") + "</p>" +
        '<span class="card__checked">' + icon("tick") + '<span class="lbl">Checked on </span><time datetime="' + p.checked + '">' + checked + "</time></span>" +
        '<a class="btn btn--primary" href="' + esc(safeUrl(p.url)) + '" rel="sponsored noopener" target="_blank" data-offer aria-label="See the offer for ' + esc(p.name) + ' (opens the store in a new tab)">See the offer' + icon("out") + "</a>" +
      "</div></article>";
  }

  function skeletons(n) {
    var s = ""; for (var i = 0; i < n; i++) s += '<div class="card card--skeleton" aria-hidden="true"><div class="card__media"></div><div class="card__body"><div class="skel skel--line"></div><div class="skel skel--line"></div><div class="skel skel--line skel--short"></div></div></div>';
    return s;
  }

  function render() {
    var l = list();
    var rc = $("[data-results-count]"); if (rc) rc.textContent = l.length;
    var ft = $("[data-f-total]"); if (ft) ft.textContent = l.length;
    if (window.WP_afterRender) window.WP_afterRender(l);
    grid.innerHTML = l.slice(0, state.shown).map(card).join("");
    emptyEl.hidden = l.length !== 0;
    moreBtn.hidden = l.length <= state.shown;
  }
  /* ---------- Home page lists (top picks, deals, hidden gems, shelves) ---------- */
  function homeList(kind) {
    if (kind === "featured") return PICKS.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); }).slice(0, 8);
    if (kind === "deals") return PICKS.filter(function (p) { return p.deal; }).slice(0, 4);
    if (kind === "recent") { var r = []; try { r = JSON.parse(localStorage.getItem("wp-recent")) || []; } catch (e) {} return r.map(function (id) { return PICKS.filter(function (p) { return p.id === id; })[0]; }).filter(Boolean).slice(0, 4); }
    if (kind === "gems") return PICKS.filter(function (p) { return p.cat === "useful" || p.cat === "home"; }).slice(0, 4);
    return [];
  }
  $$("[data-home-list]").forEach(function (box) {
    var kind = box.getAttribute("data-home-list");
    var items = homeList(kind);
    box.innerHTML = items.map(card).join("");
    var wrap = box.closest("[data-hide-empty]"); if (wrap) wrap.hidden = !items.length;
  });
  var bento = $("[data-home-bento]");
  if (bento) bento.innerHTML = CATS.map(function (c, i) {
    var n = PICKS.filter(function (p) { return p.cat === c.id; }).length;
    var from = PICKS.filter(function (p) { return p.cat === c.id && !p.noPrice; }).reduce(function (m, p) { return Math.min(m, p.priceMin); }, 1e9);
    return '<button class="bento__tile bento__tile--' + i + '" type="button" data-cat="' + c.id + '">' +
      '<span class="bento__icon">' + icon(c.icon) + '</span>' +
      '<span class="bento__name">' + esc(c.name) + '</span>' +
      '<span class="bento__meta">' + n + (n === 1 ? " pick" : " picks") + (from < 1e9 ? " · from " + money.format(from) : "") + '</span>' +
      '<span class="bento__go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8"/></svg></span></button>';
  }).join("");
  $$("[data-rail-prev],[data-rail-next]").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.getAttribute("data-rail-prev") || b.getAttribute("data-rail-next");
      var rail = $('[data-rail="' + name + '"]'); if (!rail) return;
      rail.scrollBy({ left: (b.hasAttribute("data-rail-next") ? 1 : -1) * rail.clientWidth * 0.8, behavior: "smooth" });
    });
  });

  /* ---------- Categories page: shelves, stats, budgets, moments ---------- */
  var INFO = window.WP_CATEGORY_INFO || {}, NEEDS = window.WP_NEEDS || {};
  function inCat(id) { return PICKS.filter(function (p) { return p.cat === id; }); }
  var shelves = $("[data-shelves]");
  if (shelves) shelves.innerHTML = CATS.map(function (c, i) {
    var l = inCat(c.id), info = INFO[c.id] || {};
    var lp = l.filter(function (p) { return !p.noPrice; }); if (!lp.length) lp = [{ priceMin: 0, priceMax: 0 }]; var lo = Math.min.apply(null, lp.map(function (p) { return p.priceMin; })), hi = Math.max.apply(null, lp.map(function (p) { return p.priceMax; }));
    var rated = l.filter(function (p) { return p.rating != null; }); var avg = rated.reduce(function (a, p) { return a + p.rating; }, 0) / (rated.length || 1);
    var top = l.slice().sort(function (a, b) { return (b.rating || 0) - (a.rating || 0); })[0];
    return '<article class="shelf shelf--' + (i % 3) + '">' +
      '<div class="shelf__art" aria-hidden="true"><span class="shelf__ring"></span><span class="shelf__icon">' + icon(c.icon) + '</span><span class="shelf__num">0' + (i + 1) + '</span></div>' +
      '<div class="shelf__body">' +
        '<h2 class="shelf__name">' + esc(c.name) + '</h2>' +
        '<p class="shelf__line">' + esc(info.line || "") + '</p>' +
        '<div class="shelf__tags">' + (info.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join("") + '</div>' +
        '<dl class="shelf__facts"><div><dt>Picks</dt><dd>' + l.length + '</dd></div><div><dt>Price</dt><dd>' + money.format(lo) + '–' + money.format(hi) + '</dd></div><div><dt>Avg rating</dt><dd>★ ' + avg.toFixed(1) + '</dd></div></dl>' +
        (top ? '<button class="shelf__top" type="button" data-pick-open="' + top.id + '"><span>Top pick</span><strong>' + esc(top.name) + '</strong></button>' : '') +
        '<a class="btn btn--primary shelf__cta" href="picks.html?cat=' + c.id + '">Explore ' + esc(c.name.toLowerCase()) + '</a>' +
      '</div></article>';
  }).join("");
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest(".shelf__top[data-pick-open]");
    if (o && window.WP && window.WP.openPick) window.WP.openPick(o.getAttribute("data-pick-open"), o);
  });
  var stats = $("[data-cat-stats]");
  if (stats) {
    var newest = PICKS.reduce(function (m, p) { return p.checked > m ? p.checked : m; }, "");
    stats.innerHTML = '<span><strong>' + CATS.length + '</strong> shelves</span><span><strong>' + PICKS.length + '</strong> picks</span><span><strong>' + PICKS.filter(function (p) { return p.deal; }).length + '</strong> deals now</span><span>Last check <strong>' + dateFmt.format(new Date(newest + "T12:00:00")) + '</strong></span>';
  }
  $$("[data-budget]").forEach(function (el) {
    var r = el.getAttribute("data-budget").split("-").map(Number);
    var n = PICKS.filter(function (p) { return !p.noPrice && p.priceMin >= r[0] && p.priceMin < r[1]; }).length;
    el.textContent = n + (n === 1 ? " pick" : " picks");
  });
  var moments = $("[data-moments]");
  if (moments) moments.innerHTML = Object.keys(NEEDS).map(function (k) {
    var n = NEEDS[k], first = PICKS.filter(function (p) { return n.ids.indexOf(p.id) !== -1; });
    return '<a class="moment" href="picks.html?need=' + k + '"><span class="moment__icons">' + first.slice(0, 3).map(function (p) { return '<span>' + icon(catOf(p.cat).icon) + '</span>'; }).join("") + '</span>' +
      '<strong>' + esc(n.name) + '</strong><small>' + n.ids.length + ' picks</small></a>';
  }).join("");

  /* ---------- Our picks: price and moment filters from the address (?max=50, ?need=office) ---------- */
  var qs = location.search;
  var qMin = (qs.match(/[?&]min=(\d+)/) || [])[1], qMax = (qs.match(/[?&]max=(\d+)/) || [])[1], qNeed = (qs.match(/[?&]need=([a-z]+)/) || [])[1];
  /* ?q=lamp (from Google's site search box): show matching picks */
  var qText = (qs.match(/[?&]q=([^&]+)/) || [])[1];
  if (qText) { try { qText = decodeURIComponent(qText.replace(/\+/g, " ")).slice(0, 80); } catch (e) { qText = ""; } }
  if (qText) { state.q = qText; state.qIds = search(qText).map(function (p) { return p.id; }); }
  if (qMin) state.min = +qMin; if (qMax) state.max = +qMax; if (qNeed && NEEDS[qNeed]) state.need = qNeed;
  var activeBar = $("[data-active-filter]");
  function showActive() {
    if (!activeBar) return;
    var label = state.q ? "“" + state.q + "”" : state.need ? NEEDS[state.need].name : (state.min != null && state.max != null) ? money.format(state.min) + " to " + money.format(state.max) : state.max != null ? "Under " + money.format(state.max) : state.min != null ? money.format(state.min) + " and up" : "";
    activeBar.hidden = !label;
    if (label) activeBar.innerHTML = '<span>Showing: <strong>' + esc(label) + '</strong></span><button type="button" class="chip" data-clear-filter>Clear ✕</button>';
  }
  if (activeBar) activeBar.addEventListener("click", function (e) {
    if (!e.target.closest("[data-clear-filter]")) return;
    state.min = state.max = null; state.need = null; state.q = null; history.replaceState(null, "", location.pathname); showActive(); render();
  });
  showActive();

  /* ---------- Filters panel (Our picks) ---------- */
  var panelF = $("[data-filters-panel]");
  if (panelF && grid) {
    var fMin = $("[data-f-min]"), fMax = $("[data-f-max]"), fill = $("[data-price-fill]");
    var CAP = 400;
    function priceUI() {
      var a = +fMin.value, b = +fMax.value;
      if (a > b - 10) { if (document.activeElement === fMin) fMin.value = a = b - 10; else fMax.value = b = a + 10; }
      fill.style.left = (a / CAP * 100) + "%"; fill.style.right = (100 - b / CAP * 100) + "%";
      $("[data-f-min-out]").textContent = money.format(a);
      $("[data-f-max-out]").textContent = b >= CAP ? money.format(CAP) + "+" : money.format(b);
      $$("[data-f-price]").forEach(function (c) { var r = c.getAttribute("data-f-price").split("-").map(Number); c.setAttribute("aria-pressed", String(r[0] === a && r[1] === b)); });
    }
    function readPrice() { var a = +fMin.value, b = +fMax.value; state.min = a > 0 ? a : null; state.max = b < CAP ? b : null; }
    var applyPrice = debounce(function () { readPrice(); state.shown = PAGE_SIZE; render(); showActive(); }, 120);
    [fMin, fMax].forEach(function (r) { r.addEventListener("input", function () { priceUI(); applyPrice(); }); });
    $$("[data-f-price]").forEach(function (c) { c.addEventListener("click", function () {
      var r = c.getAttribute("data-f-price").split("-").map(Number); fMin.value = r[0]; fMax.value = r[1]; priceUI(); readPrice(); render(); showActive();
    }); });
    panelF.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "f-rating") state.rating = +t.value || null;
      if (t.hasAttribute("data-f-seller")) state.sellers = $$("[data-f-seller]").filter(function (x) { return x.checked; }).map(function (x) { return x.value; });
      if (t.hasAttribute("data-f-deals")) state.deals = t.checked;
      if (t.hasAttribute("data-f-halal")) state.halal = t.checked;
      if (t.hasAttribute("data-f-returns")) state.longReturns = t.checked;
      state.shown = PAGE_SIZE; render();
    });
    function clearAll() {
      state.min = state.max = state.rating = null; state.q = null; state.sellers = []; state.deals = state.halal = state.longReturns = false; state.need = null;
      fMin.value = 0; fMax.value = CAP; priceUI();
      $$("input[type=checkbox]", panelF).forEach(function (x) { x.checked = false; });
      var any = $('input[name="f-rating"][value="0"]', panelF); if (any) any.checked = true;
      setCat("all"); history.replaceState(null, "", location.pathname); showActive();
    }
    $$("[data-f-clear]").forEach(function (b) { b.addEventListener("click", clearAll); });
    /* Counts next to each option (from the current category) */
    window.WP_afterRender = function () {
      var base = PICKS.filter(function (p) { return state.cat === "all" || p.cat === state.cat; });
      var c = { r45: base.filter(function (p) { return p.rating >= 4.5; }).length, r47: base.filter(function (p) { return p.rating >= 4.7; }).length,
        official: base.filter(function (p) { return p.seller === "Official brand store"; }).length, authorized: base.filter(function (p) { return p.seller === "Authorized retailer"; }).length,
        deals: base.filter(function (p) { return p.deal; }).length, returns: base.filter(function (p) { return /(60|100)/.test(p.returns); }).length, halal: base.filter(function (p) { return p.halal; }).length };
      $$("[data-f-count]").forEach(function (el) { el.textContent = c[el.getAttribute("data-f-count")]; });
      var n = (state.min != null || state.max != null ? 1 : 0) + (state.rating ? 1 : 0) + (state.sellers && state.sellers.length ? 1 : 0) + (state.deals ? 1 : 0) + (state.halal ? 1 : 0) + (state.longReturns ? 1 : 0);
      var badge = $("[data-f-active]"); if (badge) { badge.hidden = !n; badge.textContent = n; }
    };
    /* Phone: the panel opens as a sheet */
    var openBtn = $("[data-f-open]");
    function sheet(open) { panelF.classList.toggle("is-open", open); document.documentElement.classList.toggle("sv-open", open); if (openBtn) openBtn.setAttribute("aria-expanded", String(open)); }
    if (openBtn) openBtn.addEventListener("click", function () { sheet(true); });
    $$("[data-f-close]", panelF).forEach(function (b) { b.addEventListener("click", function () { sheet(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panelF.classList.contains("is-open")) sheet(false); });
    /* Start from ?min / ?max in the address */
    if (qMin) fMin.value = qMin; if (qMax) fMax.value = qMax; priceUI();
  }

  /* Arriving from Categories or search with ?cat=watches: start on that shelf. */
  var startCat = (location.search.match(/[?&]cat=([a-z]+)/) || [])[1];
  if (grid) {
    grid.innerHTML = skeletons(PAGE_SIZE);
    requestAnimationFrame(function () { if (startCat && CATS.some(function (c) { return c.id === startCat; })) setCat(startCat); else render(); });
  }

  /* Sample offers have no real link yet. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-offer]");
    if (a && a.getAttribute("href") === "#") { e.preventDefault(); toast("Sample pick: the real store link is added after the check."); }
  });

  /* ---------- Saved picks (stays in this browser only) ---------- */
  var countEl = $("[data-saved-count]");
  function updateCount() { if (!countEl) return; countEl.textContent = saved.length; countEl.hidden = saved.length === 0; }
  updateCount();
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-save]");
    if (!b) return;
    var id = b.getAttribute("data-save");
    if (isSaved(id)) saved.splice(saved.indexOf(id), 1); else saved.push(id);
    store("wp-saved", saved);
    $$('[data-save="' + id + '"]').forEach(function (x) { x.setAttribute("aria-pressed", String(isSaved(id))); });
    updateCount();
    document.dispatchEvent(new CustomEvent("wp:saved"));
    toast(isSaved(id) ? "Saved. Your saved picks stay in this browser only." : "Removed from saved picks.");
  });
  var savedLink = $("[data-open-saved]");
  if (savedLink) savedLink.addEventListener("click", function (e) {
    e.preventDefault();
    if (window.WP && window.WP.openSaved) window.WP.openSaved();
  });

  /* ---------- Search: 300 ms debounce, skeleton rows, keyboard navigation ---------- */
  var form = $("[data-search-form]"), input = $("[data-search-input]"), results = $("[data-search-results]");
  var active = -1, cache = {};
  var INDEX = PICKS.map(function (p) { return { p: p, text: norm(p.name + " " + catOf(p.cat).name + " " + p.keywords) }; });

  function search(q) {
    var key = norm(q).trim();
    if (cache[key]) return cache[key]; /* no repeated work for the same query */
    var words = key.split(/\s+/).filter(Boolean);
    var out = INDEX.filter(function (x) { return words.every(function (w) { return x.text.indexOf(w) !== -1; }); })
      .map(function (x) { return x.p; });
    cache[key] = out; return out;
  }
  function showSkeleton() {
    results.hidden = false;
    results.innerHTML = '<div class="skel-row"><div class="skel skel--thumb"></div><div><div class="skel skel--line"></div><div class="skel skel--line"></div></div></div>'.repeat(3);
  }
  function showResults(q) {
    var found = search(q); active = -1;
    if (!found.length) { results.innerHTML = '<p class="res-empty">No picks for “' + esc(q) + '” yet.</p>'; return; }
    var groups = {};
    found.slice(0, 8).forEach(function (p) { (groups[p.cat] = groups[p.cat] || []).push(p); });
    results.innerHTML = Object.keys(groups).map(function (cid) {
      var c = catOf(cid);
      return '<p class="res-group">' + esc(c.name) + "</p>" + groups[cid].map(function (p) {
        return '<a class="res" role="option" aria-selected="false" href="#picks" data-res="' + p.id + '" data-res-cat="' + p.cat + '">' +
          '<span class="res__thumb">' + icon(c.icon) + "</span>" +
          '<span><span class="res__name">' + esc(p.name) + '</span><br><span class="res__meta">' + esc(p.seller) + " · " + (p.rating != null ? p.rating.toFixed(1) : "–") + "</span></span>" +
          '<span class="res__price">' + (p.noPrice ? "Amazon" : money.format(p.priceMin)) + "</span></a>";
      }).join("");
    }).join("");
  }
  var runSearch = debounce(function (q) { if (q.trim()) showResults(q); }, 300);

  if (input) {
    input.addEventListener("input", function () {
      var q = input.value;
      if (!q.trim()) { results.hidden = true; results.innerHTML = ""; return; }
      showSkeleton(); runSearch(q);
    });
    input.addEventListener("keydown", function (e) {
      var items = $$("[data-res]", results);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (!items.length) return;
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach(function (it, i) { it.setAttribute("aria-selected", String(i === active)); });
        items[active].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && active >= 0 && items[active]) {
        e.preventDefault(); items[active].click();
      } else if (e.key === "Escape") {
        results.hidden = true; input.blur();
      }
    });
    input.addEventListener("focus", function () { if (input.value.trim() && results.innerHTML) results.hidden = false; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var first = $("[data-res]", results); if (first) first.click();
    });
    results.addEventListener("click", function (e) {
      var r = e.target.closest("[data-res]"); if (!r) return;
      e.preventDefault(); results.hidden = true;
      if (!grid) { window.location.href = "picks.html?cat=" + encodeURIComponent(r.getAttribute("data-res-cat")); return; }
      setCat(r.getAttribute("data-res-cat"));
      $("#picks").scrollIntoView();
    });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) results.hidden = true; });
  }
  $$("[data-focus-search]").forEach(function (b) {
    b.addEventListener("click", function () { if (window.WP && window.WP.openSearch) window.WP.openSearch(); });
  });
  document.addEventListener("keydown", function (e) {
    var tag = (document.activeElement && document.activeElement.tagName) || "";
    if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") { e.preventDefault(); if (input) input.focus(); else if (window.WP && window.WP.openSearch) window.WP.openSearch(); }
    if (e.key === "Escape") { closeDrawer(); closeLang(); hidePopup(); }
  });

  /* ---------- Donation ---------- */
  document.addEventListener("click", function (e) {
    var d = e.target.closest && e.target.closest("[data-donate]");
    if (d) { e.preventDefault(); toast("The donation page opens once the payment provider is set up."); }
  });

  /* ---------- Pop-up: after 60% scroll or 40 s, once per visit ---------- */
  var popup = $("[data-popup]"), popupShown = false;
  function alreadySeen() { try { return sessionStorage.getItem("wp-popup") === "1"; } catch (e) { return popupShown; } }
  function showPopup() {
    if (popupShown || alreadySeen() || !popup) return;
    popupShown = true;
    try { sessionStorage.setItem("wp-popup", "1"); } catch (e) {}
    popup.hidden = false; document.body.classList.add("popup-open");
    requestAnimationFrame(function () { popup.classList.add("is-in"); });
  }
  function hidePopup() {
    if (!popup || popup.hidden) return;
    popup.classList.remove("is-in"); document.body.classList.remove("popup-open");
    setTimeout(function () { popup.hidden = true; }, 260);
  }
  $$("[data-popup-close]").forEach(function (b) { b.addEventListener("click", hidePopup); });
  if (!alreadySeen()) {
    var popTimer = setTimeout(showPopup, 40000);
    var onScroll = function () {
      var h = document.documentElement;
      if ((h.scrollTop + h.clientHeight) / h.scrollHeight >= 0.6) {
        showPopup(); clearTimeout(popTimer); window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Safety net for the 3D intro: if it cannot start (old browser, blocked script), remove it. */
  var introEl = document.getElementById("intro");
  function dropIntro() { document.documentElement.classList.remove("has-intro"); if (introEl && introEl.parentNode) introEl.remove(); }
  if (introEl) {
    $$("[data-intro-enter]", introEl).forEach(function (b) { b.addEventListener("click", function () { if (!window.WP_INTRO) dropIntro(); }); });
    /* The 3D file never started (often a wrong file type from the local server): leave after 2.5 s. */
    setTimeout(function () { if (!window.WP_INTRO) dropIntro(); }, 2500);
    /* It started but could not draw a frame: leave after 6 s. */
    setTimeout(function () { if (!introEl.classList.contains("is-ready")) dropIntro(); }, 6000);
  }

  /* ---------- Social media links: put the real profile addresses here once the accounts exist ---------- */
  var SOCIAL = { instagram: "https://www.instagram.com/theworthpick.official/", tiktok: "https://www.tiktok.com/@theworthpick.official", youtube: "https://www.youtube.com/@theworthpick.official", pinterest: "" };
  var SOCIAL_NAMES = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", pinterest: "Pinterest" };
  $$("[data-social]").forEach(function (a) {
    var url = SOCIAL[a.getAttribute("data-social")];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener me"; }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-social]");
    if (a && a.getAttribute("href") === "#") { e.preventDefault(); toast("Our " + SOCIAL_NAMES[a.getAttribute("data-social")] + " page is coming soon."); }
  });
  var rail = $(".social-rail");
  function showRail() { if (rail && !document.documentElement.classList.contains("has-intro")) rail.classList.add("is-in"); }
  setTimeout(showRail, 900);
  var footerEl = $(".footer");
  if (rail && footerEl && "IntersectionObserver" in window) new IntersectionObserver(function (en) { rail.classList.toggle("is-hidden", en[0].isIntersecting); }).observe(footerEl);
  new MutationObserver(function () { setTimeout(showRail, 700); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  /* ---------- Help & ideas: support, suggestions, comments ---------- */
  var help = $("[data-help]"), helpBtn = $("[data-help-btn]"), helpPanel = $("#help-panel");
  function setHelp(open) {
    if (!help) return;
    if (open) { helpPanel.hidden = false; requestAnimationFrame(function () { help.classList.add("is-open"); }); }
    else { help.classList.remove("is-open"); setTimeout(function () { if (!help.classList.contains("is-open")) helpPanel.hidden = true; }, 220); }
    helpBtn.setAttribute("aria-expanded", String(open));
  }
  if (helpBtn) helpBtn.addEventListener("click", function (e) { e.stopPropagation(); setHelp(!help.classList.contains("is-open")); });
  document.addEventListener("click", function (e) { if (help && help.classList.contains("is-open") && !help.contains(e.target)) setHelp(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setHelp(false); });

  /* ---------- Follow the device's light/dark setting live, unless the visitor picked one ---------- */
  var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
  if (mq && mq.addEventListener) mq.addEventListener("change", function (e) {
    var saved = null; try { saved = localStorage.getItem("wp-theme"); } catch (err) {}
    if (!saved) document.documentElement.setAttribute("data-theme", e.matches ? "dark" : "light");
  });

  /* ---------- Spotlight navigation: the light stays on the page or section you are in ---------- */
  var spotNavs = $$("[data-spot-nav]");
  var KEYS = ["home", "categories", "picks", "comments"];
  var current = document.body.getAttribute("data-page") || "";
  function light(nav, key) {
    var i = KEYS.indexOf(key);
    nav.classList.toggle("has-beam", i >= 0);
    if (i >= 0) nav.style.setProperty("--i", i);
    $$(".spot__item", nav).forEach(function (a) { a.classList.toggle("is-lit", a.getAttribute("data-spot") === key); });
  }
  function setCurrent(key) {
    current = key;
    spotNavs.forEach(function (nav) {
      light(nav, key);
      $$(".spot__item", nav).forEach(function (a) {
        if (a.getAttribute("data-spot") === key) a.setAttribute("aria-current", key === "comments" ? "page" : "location");
        else a.removeAttribute("aria-current");
      });
    });
  }
  spotNavs.forEach(function (nav) {
    $$(".spot__item", nav).forEach(function (a) {
      a.addEventListener("pointerenter", function () { light(nav, a.getAttribute("data-spot")); });
      a.addEventListener("focus", function () { light(nav, a.getAttribute("data-spot")); });
    });
    nav.addEventListener("pointerleave", function () { light(nav, current); });
    nav.addEventListener("focusout", function (e) { if (!nav.contains(e.relatedTarget)) light(nav, current); });
  });
  setCurrent(current);
  /* On the home page the light follows the section on screen as you scroll. */
  if (document.body.getAttribute("data-page") === "home" && "IntersectionObserver" in window) {
    var spySections = ["categories", "picks"].map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var key = "home";
      spySections.forEach(function (sec) { if (visible[sec.id]) key = sec.id; });
      if (window.scrollY < 200) key = "home";
      if (key !== current) setCurrent(key);
    }, { rootMargin: "-45% 0px -45% 0px" });
    spySections.forEach(function (sec) { spy.observe(sec); });
    window.addEventListener("scroll", function () { if (window.scrollY < 200 && current !== "home") setCurrent("home"); }, { passive: true });
  }

  /* Shared helpers for detail.js (product view, search overlay, saved list). */
  window.WP = window.WP || {};
  window.WP.picks = PICKS; window.WP.cats = CATS; window.WP.catOf = catOf; window.WP.icon = icon; window.WP.esc = esc;
  window.WP.money = money; window.WP.dateFmt = dateFmt; window.WP.isSaved = isSaved; window.WP.saved = function () { return saved.slice(); };
  window.WP.search = search; window.WP.toast = toast;
  window.WP.unsave = function (id) { if (isSaved(id)) { saved.splice(saved.indexOf(id), 1); store("wp-saved", saved); updateCount(); $$('[data-save="' + id + '"]').forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); document.dispatchEvent(new CustomEvent("wp:saved")); } };

  var y = $("[data-year]"); if (y) y.textContent = new Date().getFullYear();
})();
