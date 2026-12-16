/* WorthPick: product view with a "dive in" animation, search overlay and saved list.
   - Click a pick card: the card grows into a full product view (the page behind sinks
     back and blurs), then the details rise in. Closing shrinks it back into the card.
   - Header search button: opens a search panel on every page.
   - Header heart: opens the list of saved picks.
   Uses the helpers that site.js puts on window.WP. Sample details come from picks.js. */
(function () {
  "use strict";
  var WP = window.WP; if (!WP) return;
  var DETAILS = window.WP_DETAILS || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
  function $(s, r) { return (r || document).querySelector(s); }
  function byId(id) { for (var i = 0; i < WP.picks.length; i++) if (WP.picks[i].id === id) return WP.picks[i]; return null; }
  var esc = WP.esc, icon = WP.icon;

  /* ---------- Product view ---------- */
  var pv = document.createElement("div");
  pv.className = "pv"; pv.hidden = true;
  pv.innerHTML = '<div class="pv__scrim" data-pv-close></div><div class="pv__panel" role="dialog" aria-modal="true" aria-labelledby="pv-title"></div>';
  document.body.appendChild(pv);
  var panel = $(".pv__panel", pv), scrim = $(".pv__scrim", pv);
  var origin = null, openId = null, lastFocus = null;

  function stars(r) { var s = ""; for (var i = 1; i <= 5; i++) s += '<span class="pv__star' + (r >= i - 0.25 ? " is-on" : "") + '">★</span>'; return s; }

  function content(p) {
    var c = WP.catOf(p.cat), d = DETAILS[p.id] || {};
    var checked = WP.dateFmt.format(new Date(p.checked + "T12:00:00"));
    var specs = d.specs ? Object.keys(d.specs).map(function (k) { return "<div><dt>" + esc(k) + "</dt><dd>" + esc(d.specs[k]) + "</dd></div>"; }).join("") : "";
    var related = WP.picks.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 3);
    return '' +
      '<button class="pv__close icon-btn" type="button" data-pv-close aria-label="Close">' + icon("x") + '</button>' +
      '<div class="pv__media">' +
        '<div class="pv__orbit pv__orbit--a"></div><div class="pv__orbit pv__orbit--b"></div>' +
        '<div class="pv__glow"></div>' +
        '<div class="pv__product">' + (WP.media ? WP.media(p, c) : icon(c.icon)) + '</div>' +
        (p.deal ? '<span class="pv__deal">' + esc(p.deal) + '</span>' : '') +
        (p.sample ? '<span class="pv__sample">Sample product: details are placeholders</span>' : '') +
      '</div>' +
      '<div class="pv__info">' +
        '<p class="pv__seller pv-in">' + esc(p.seller) + ' · ' + esc(c.name) + '</p>' +
        '<h2 class="pv__title pv-in" id="pv-title">' + esc(p.name) + '</h2>' +
        '<p class="pv__rating pv-in"><span class="pv__stars" aria-hidden="true">' + stars(p.rating || 0) + '</span>' + (p.rating != null ? p.rating.toFixed(1) + ' · ' + p.reviews.toLocaleString("en-GB") + ' reviews on the ' + esc(p.ratingSource) : 'No store rating shown yet') + '</p>' +
        '<p class="pv__price pv-in">' + (p.priceMin === p.priceMax ? WP.money.format(p.priceMin) : WP.money.format(p.priceMin) + '–' + WP.money.format(p.priceMax)) + ' <small>may change</small></p>' +
        '<span class="card__checked pv-in">' + icon("tick") + 'Checked on <time datetime="' + p.checked + '">' + checked + '</time></span>' +
        (d.about ? '<p class="pv__about pv-in">' + esc(d.about) + '</p>' : '') +
        '<p class="pv__why pv-in"><strong>Why we picked it:</strong> ' + esc(p.why) + '</p>' +
        (d.pros ? '<div class="pv__pc pv-in"><div><h3>Good</h3><ul>' + d.pros.map(function (x) { return '<li class="is-pro">' + icon("tick") + esc(x) + '</li>'; }).join("") + '</ul></div>' +
          '<div><h3>Keep in mind</h3><ul>' + (d.cons || []).map(function (x) { return '<li class="is-con">' + icon("minus") + esc(x) + '</li>'; }).join("") + '</ul></div></div>' : '') +
        (specs ? '<dl class="pv__specs pv-in">' + specs + '</dl>' : '') +
        '<p class="pv__meta pv-in">' + esc(p.returns) + (p.halal ? ' · <span class="card__halal">' + icon("tick") + esc(p.halal) + '</span>' : '') + '</p>' +
        '<div class="pv__actions pv-in">' +
          '<a class="btn btn--primary" href="' + esc(WP.safeUrl ? WP.safeUrl(p.url) : "#") + '" rel="sponsored noopener" target="_blank" data-offer>See the offer<span class="sr-only"> (opens the store in a new tab)</span>' + icon("out") + '</a>' +
          '<button class="btn btn--secondary pv__save" type="button" data-save="' + p.id + '" aria-pressed="' + WP.isSaved(p.id) + '">' + icon("heart") + '<span>Save</span></button>' +
        '</div>' +
        '<p class="pv__note pv-in">Affiliate link: we may earn a small commission at no extra cost to you.</p>' +
        (related.length ? '<div class="pv__related pv-in"><h3>More ' + esc(c.name.toLowerCase()) + '</h3><div>' + related.map(function (r) {
          return '<button type="button" class="pv__rel" data-pick-open="' + r.id + '">' + icon(c.icon) + '<span>' + esc(r.name) + '<small>' + WP.money.format(r.priceMin) + '</small></span></button>';
        }).join("") + '</div></div>' : '') +
      '</div>';
  }

  function rectOf(el) {
    if (el && el.getBoundingClientRect) { var r = el.getBoundingClientRect(); if (r.width) return r; }
    var w = 220, h = 220; return { left: (innerWidth - w) / 2, top: (innerHeight - h) / 2, width: w, height: h };
  }

  function openPick(id, fromEl) {
    var p = byId(id); if (!p) return;
    closeOverlays();
    if (!pv.hidden && openId) { panel.innerHTML = content(p); openId = id; panel.scrollTop = 0; stagger(); history.replaceState({ pv: id }, "", "#pick-" + id); return; }
    lastFocus = document.activeElement;
    origin = fromEl || null; openId = id;
    panel.innerHTML = content(p);
    pv.hidden = false;
    document.documentElement.classList.add("pv-open");
    var to = panel.getBoundingClientRect(), from = rectOf(origin);
    if (!reduce && panel.animate) {
      var sx = from.width / to.width, sy = from.height / to.height;
      panel.animate([
        { transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + sx + "," + sy + ")", borderRadius: "16px", opacity: 0.6 },
        { transform: "none", borderRadius: getComputedStyle(panel).borderRadius, opacity: 1 }
      ], { duration: 620, easing: EASE });
      scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
      var prod = $(".pv__product", panel);
      if (prod) prod.animate([{ transform: "scale(.4) translateZ(0)", filter: "blur(6px)", opacity: 0 }, { transform: "scale(1.08)", filter: "blur(0)", opacity: 1, offset: .7 }, { transform: "scale(1)" }], { duration: 900, easing: EASE });
      if (origin) origin.style.visibility = "hidden";
    }
    stagger();
    try { history.pushState({ pv: id }, "", "#pick-" + id); } catch (e) {}
    setTimeout(function () { var c = $(".pv__close", panel); if (c) c.focus({ preventScroll: true }); }, 50);
  }

  function stagger() {
    var items = panel.querySelectorAll(".pv-in");
    for (var i = 0; i < items.length; i++) {
      if (reduce || !items[i].animate) continue;
      items[i].animate([{ opacity: 0, transform: "translateY(14px)", filter: "blur(4px)" }, { opacity: 1, transform: "none", filter: "blur(0)" }],
        { duration: 520, delay: 180 + i * 45, easing: EASE, fill: "backwards" });
    }
  }

  function closePick(fromHistory) {
    if (pv.hidden) return;
    var done = function () {
      pv.hidden = true; panel.innerHTML = ""; document.documentElement.classList.remove("pv-open");
      if (origin) origin.style.visibility = ""; origin = null; openId = null;
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    };
    if (!fromHistory && location.hash.indexOf("#pick-") === 0) { try { history.back(); } catch (e) {} }
    document.documentElement.classList.remove("pv-open");
    if (reduce || !panel.animate) return done();
    var to = panel.getBoundingClientRect(), from = rectOf(origin && document.body.contains(origin) ? origin : null);
    var sx = from.width / to.width, sy = from.height / to.height;
    if (origin) origin.style.visibility = "hidden";
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: "ease-out", fill: "forwards" });
    var a = panel.animate([
      { transform: "none", opacity: 1 },
      { transform: "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) scale(" + sx + "," + sy + ")", opacity: origin ? 1 : 0 }
    ], { duration: 460, easing: EASE, fill: "forwards" });
    a.onfinish = function () { a.cancel(); scrim.getAnimations().forEach(function (x) { x.cancel(); }); done(); };
  }

  pv.addEventListener("click", function (e) {
    if (e.target.closest("[data-pv-close]")) { closePick(); return; }
    var r = e.target.closest("[data-pick-open]"); if (r) WP.openPick(r.getAttribute("data-pick-open"));
  });
  window.addEventListener("popstate", function () { if (!pv.hidden && location.hash.indexOf("#pick-") !== 0) closePick(true); });

  /* Cards open the view (but not their heart or offer buttons). */
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-save], [data-offer], .pv")) return;
    var card = e.target.closest("[data-pick]");
    if (card) WP.openPick(card.getAttribute("data-pick"), card);
  });
  document.addEventListener("keydown", function (e) {
    var card = e.target.closest && e.target.closest("[data-pick]");
    if (card && (e.key === "Enter" || e.key === " ") && e.target === card) { e.preventDefault(); WP.openPick(card.getAttribute("data-pick"), card); }
    if (e.key === "Escape") { if (!pv.hidden) closePick(); closeOverlays(); }
  });

  /* ---------- Search panel (every page) ---------- */
  var sp = document.createElement("div");
  sp.className = "sp"; sp.hidden = true;
  sp.innerHTML = '<div class="sp__scrim" data-sp-close></div><div class="sp__box" role="dialog" aria-modal="true" aria-label="Search the picks">' +
    '<div class="sp__field">' + icon("search") + '<input type="search" placeholder="Search watches, lamps, running shoes, montre, часы…" autocomplete="off" spellcheck="false" aria-label="Search the picks"><kbd>Esc</kbd></div>' +
    '<div class="sp__results" role="listbox"></div></div>';
  document.body.appendChild(sp);
  var sInput = $("input", sp), sRes = $(".sp__results", sp), sTimer = null, sActive = -1;
  function renderSearch(q) {
    sActive = -1;
    var list = q.trim() ? WP.search(q) : WP.picks.slice(0, 5);
    var head = q.trim() ? (list.length ? list.length + " result" + (list.length > 1 ? "s" : "") : "") : "Popular picks";
    if (!list.length) { sRes.innerHTML = '<p class="sp__empty">No picks for “' + esc(q) + '” yet. <a href="comments.html">Suggest it</a></p>'; return; }
    sRes.innerHTML = '<p class="sp__head">' + head + '</p>' + list.slice(0, 8).map(function (p) {
      var c = WP.catOf(p.cat);
      return '<button type="button" class="sp__item" role="option" data-pick-open="' + p.id + '"><span class="sp__thumb">' + icon(c.icon) + '</span><span class="sp__text"><strong>' + esc(p.name) + '</strong><small>' + esc(c.name) + ' · ' + esc(p.seller) + ' · ★ ' + (p.rating != null ? p.rating.toFixed(1) : "–") + '</small></span><span class="sp__price">' + WP.money.format(p.priceMin) + '</span></button>';
    }).join("");
  }
  function openSearch() {
    closeOverlays(); sp.hidden = false; document.documentElement.classList.add("sp-open");
    sInput.value = ""; renderSearch("");
    if (!reduce && $(".sp__box", sp).animate) $(".sp__box", sp).animate([{ opacity: 0, transform: "translateY(-12px) scale(.98)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: EASE });
    setTimeout(function () { sInput.focus(); }, 30);
  }
  function closeSearch() { if (sp.hidden) return; sp.hidden = true; document.documentElement.classList.remove("sp-open"); }
  sInput.addEventListener("input", function () {
    clearTimeout(sTimer);
    sRes.innerHTML = '<div class="skel-row"><div class="skel skel--thumb"></div><div><div class="skel skel--line"></div><div class="skel skel--line"></div></div></div>'.repeat(3);
    sTimer = setTimeout(function () { renderSearch(sInput.value); }, 300);
  });
  sInput.addEventListener("keydown", function (e) {
    var items = sRes.querySelectorAll(".sp__item");
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
      e.preventDefault(); sActive = (sActive + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      for (var i = 0; i < items.length; i++) items[i].setAttribute("aria-selected", String(i === sActive));
      items[sActive].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") { var it = items[sActive >= 0 ? sActive : 0]; if (it) { e.preventDefault(); it.click(); } }
  });
  sp.addEventListener("click", function (e) {
    if (e.target.closest("[data-sp-close]")) { closeSearch(); return; }
    var it = e.target.closest("[data-pick-open]");
    if (it) { closeSearch(); WP.openPick(it.getAttribute("data-pick-open")); }
  });

  /* ---------- Saved list (slides in from the right) ---------- */
  var sv = document.createElement("div");
  sv.className = "sv"; sv.hidden = true;
  sv.innerHTML = '<div class="sv__scrim" data-sv-close></div><aside class="sv__panel" role="dialog" aria-modal="true" aria-labelledby="sv-title">' +
    '<div class="sv__top"><h2 id="sv-title">Saved picks</h2><button class="icon-btn" type="button" data-sv-close aria-label="Close">' + icon("x") + '</button></div>' +
    '<p class="sv__hint">Saved in this browser only. We never see this list.</p><div class="sv__list"></div></aside>';
  document.body.appendChild(sv);
  var svList = $(".sv__list", sv);
  function renderSaved() {
    var ids = WP.saved();
    if (!ids.length) { svList.innerHTML = '<div class="sv__empty">' + icon("heart") + '<p><strong>No saved picks yet</strong></p><p>Tap the heart on any pick to keep it here.</p><a class="btn btn--primary" href="picks.html">Browse our picks</a></div>'; return; }
    svList.innerHTML = ids.map(byId).filter(Boolean).map(function (p) {
      var c = WP.catOf(p.cat);
      return '<div class="sv__item"><button type="button" class="sv__open" data-pick-open="' + p.id + '"><span class="sp__thumb">' + icon(c.icon) + '</span><span class="sp__text"><strong>' + esc(p.name) + '</strong><small>' + (p.priceMin === p.priceMax ? WP.money.format(p.priceMin) : WP.money.format(p.priceMin) + '–' + WP.money.format(p.priceMax)) + ' · ★ ' + (p.rating != null ? p.rating.toFixed(1) : "–") + '</small></span></button>' +
        '<button type="button" class="icon-btn sv__remove" data-unsave="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">' + icon("x") + '</button></div>';
    }).join("") + '<a class="btn btn--secondary sv__all" href="picks.html">See all picks</a>';
  }
  function openSaved() {
    closeOverlays(); renderSaved(); sv.hidden = false; document.documentElement.classList.add("sv-open");
    var pnl = $(".sv__panel", sv);
    if (!reduce && pnl.animate) pnl.animate([{ transform: "translateX(100%)" }, { transform: "none" }], { duration: 420, easing: EASE });
    setTimeout(function () { var b = $("[data-sv-close].icon-btn", sv); if (b) b.focus(); }, 30);
  }
  function closeSaved() {
    if (sv.hidden) return;
    var pnl = $(".sv__panel", sv);
    var done = function () { sv.hidden = true; document.documentElement.classList.remove("sv-open"); };
    if (reduce || !pnl.animate) return done();
    var a = pnl.animate([{ transform: "none" }, { transform: "translateX(100%)" }], { duration: 300, easing: EASE, fill: "forwards" });
    a.onfinish = function () { a.cancel(); done(); };
  }
  sv.addEventListener("click", function (e) {
    if (e.target.closest("[data-sv-close]")) { closeSaved(); return; }
    var rm = e.target.closest("[data-unsave]");
    if (rm) {
      var row = rm.closest(".sv__item"), id = rm.getAttribute("data-unsave");
      if (!reduce && row.animate) { var a = row.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateX(24px)" }], { duration: 220, easing: EASE, fill: "forwards" }); a.onfinish = function () { WP.unsave(id); }; }
      else WP.unsave(id);
      return;
    }
    var it = e.target.closest("[data-pick-open]");
    if (it) { closeSaved(); WP.openPick(it.getAttribute("data-pick-open")); }
  });
  document.addEventListener("wp:saved", function () { if (!sv.hidden) renderSaved(); });

  function closeOverlays() { closeSearch(); closeSaved(); }

  WP.openPick = openPick; WP.openSearch = openSearch; WP.openSaved = openSaved;

  /* Arriving with picks.html#pick-ikea-markus (shared link): open that pick. */
  var m = location.hash.match(/^#pick-([\w-]+)/);
  if (m) setTimeout(function () { history.replaceState(null, "", location.pathname + location.search); WP.openPick(m[1]); }, 400);
})();

/* ---------- Recently viewed, share, compare (added in the final-touches pass) ---------- */
(function () {
  "use strict";
  var WP = window.WP; if (!WP || !WP.openPick) return;
  var DETAILS = window.WP_DETAILS || {};
  function byId(id) { for (var i = 0; i < WP.picks.length; i++) if (WP.picks[i].id === id) return WP.picks[i]; return null; }
  var esc = WP.esc, icon = WP.icon;

  /* Remember the last 8 opened picks (in this browser only) and add a Share button to the view. */
  var open0 = WP.openPick;
  WP.openPick = function (id, el) {
    open0(id, el);
    try { var r = JSON.parse(localStorage.getItem("wp-recent")) || []; r = [id].concat(r.filter(function (x) { return x !== id; })).slice(0, 8); localStorage.setItem("wp-recent", JSON.stringify(r)); } catch (e) {}
    var acts = document.querySelector(".pv__actions");
    if (acts && !acts.querySelector(".pv__share")) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--secondary pv__share"; b.setAttribute("aria-label", "Share this pick");
      b.innerHTML = icon("share"); acts.appendChild(b);
      b.addEventListener("click", function () {
        var p = byId(id), url = location.href.split("#")[0].replace(/[^/]*$/, "") + "picks.html#pick-" + id;
        if (navigator.share) navigator.share({ title: p.name + " | WorthPick", url: url }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { WP.toast("Link copied. Share it anywhere."); });
        else WP.toast(url);
      });
    }
  };
  /* Cards and other openers call WP.openPick, so they get this too. */

  /* Compare up to 3 picks side by side. */
  var chosen = []; try { chosen = JSON.parse(sessionStorage.getItem("wp-compare")) || []; } catch (e) {}
  var tray = document.createElement("div"); tray.className = "cmp-tray"; tray.hidden = true;
  var modal = document.createElement("div"); modal.className = "cmp"; modal.hidden = true;
  document.body.appendChild(modal);
  document.body.appendChild(tray);
  function save() { try { sessionStorage.setItem("wp-compare", JSON.stringify(chosen)); } catch (e) {} }
  function syncButtons() { document.querySelectorAll("[data-compare]").forEach(function (b) { var v = String(chosen.indexOf(b.getAttribute("data-compare")) !== -1); if (b.getAttribute("aria-pressed") !== v) b.setAttribute("aria-pressed", v); }); }
  function sync() {
    syncButtons();
    tray.hidden = !chosen.length;
    tray.innerHTML = '<div class="cmp-tray__items">' + chosen.map(function (id) { var p = byId(id); return p ? '<span class="cmp-tray__item">' + icon(WP.catOf(p.cat).icon) + '<span>' + esc(p.name) + '</span><button type="button" data-cmp-remove="' + id + '" aria-label="Remove ' + esc(p.name) + '">' + icon("x") + '</button></span>' : ''; }).join("") +
      (chosen.length < 3 ? '<span class="cmp-tray__slot">+ add ' + (3 - chosen.length) + ' more</span>' : '') + '</div>' +
      '<button type="button" class="btn btn--primary btn--sm" data-cmp-open' + (chosen.length < 2 ? ' disabled' : '') + '>Compare ' + chosen.length + '</button>';
  }
  new MutationObserver(function (recs) {
    for (var i = 0; i < recs.length; i++) { var t = recs[i].target; if (!tray.contains(t) && !modal.contains(t) && t !== document.body) { syncButtons(); return; } }
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-compare]");
    if (b) {
      e.stopPropagation();
      var id = b.getAttribute("data-compare"), i = chosen.indexOf(id);
      if (i !== -1) chosen.splice(i, 1);
      else if (chosen.length >= 3) { WP.toast("You can compare 3 picks at a time."); return; }
      else chosen.push(id);
      save(); sync(); return;
    }
    var rm = e.target.closest && e.target.closest("[data-cmp-remove]");
    if (rm) { chosen.splice(chosen.indexOf(rm.getAttribute("data-cmp-remove")), 1); save(); sync(); return; }
    if (e.target.closest && e.target.closest("[data-cmp-open]")) openCompare();
    if (e.target.closest && e.target.closest("[data-cmp-close]")) closeCompare();
  }, true);

  function openCompare() {
    var ps = chosen.map(byId).filter(Boolean); if (ps.length < 2) return;
    var best = function (f, hi) { var v = ps.map(f); var m = hi ? Math.max.apply(null, v) : Math.min.apply(null, v); return function (p) { return f(p) === m; }; };
    var cheap = best(function (p) { return p.priceMin; }, false), top = best(function (p) { return p.rating || 0; }, true), most = best(function (p) { return p.reviews || 0; }, true);
    var keys = []; ps.forEach(function (p) { Object.keys((DETAILS[p.id] || {}).specs || {}).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); }); });
    var row = function (label, f) { return '<tr><th scope="row">' + label + '</th>' + ps.map(function (p) { return '<td>' + f(p) + '</td>'; }).join("") + '</tr>'; };
    modal.innerHTML = '<div class="cmp__scrim" data-cmp-close></div><div class="cmp__box" role="dialog" aria-modal="true" aria-label="Compare picks">' +
      '<div class="cmp__top"><h2>Compare picks</h2><button class="icon-btn" type="button" data-cmp-close aria-label="Close">' + icon("x") + '</button></div>' +
      '<div class="cmp__scroll"><table class="cmp__table"><thead><tr><th></th>' + ps.map(function (p) { return '<th scope="col"><span class="cmp__icon">' + icon(WP.catOf(p.cat).icon) + '</span>' + esc(p.name) + '</th>'; }).join("") + '</tr></thead><tbody>' +
      row("Price", function (p) { return (p.priceMin === p.priceMax ? WP.money.format(p.priceMin) : WP.money.format(p.priceMin) + '–' + WP.money.format(p.priceMax)) + (cheap(p) ? ' <em class="cmp__win">Lowest</em>' : ''); }) +
      row("Rating", function (p) { return '★ ' + (p.rating != null ? p.rating.toFixed(1) : "–") + (top(p) ? ' <em class="cmp__win">Best rated</em>' : ''); }) +
      row("Reviews", function (p) { return (p.reviews != null ? p.reviews.toLocaleString("en-GB") : "–") + (most(p) ? ' <em class="cmp__win">Most</em>' : ''); }) +
      row("Seller", function (p) { return esc(p.seller); }) +
      row("Returns", function (p) { return esc(p.returns); }) +
      keys.map(function (k) { return row(esc(k), function (p) { var s = (DETAILS[p.id] || {}).specs || {}; return s[k] ? esc(s[k]) : '<span class="cmp__na">—</span>'; }); }).join("") +
      row("", function (p) { return '<button class="btn btn--secondary btn--sm" type="button" data-cmp-view="' + p.id + '">Details</button>'; }) +
      '</tbody></table></div></div>';
    modal.hidden = false; document.documentElement.classList.add("sp-open");
    var box = modal.querySelector(".cmp__box"); if (box.animate) box.animate([{ opacity: 0, transform: "translateY(24px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    modal.querySelectorAll("[data-cmp-view]").forEach(function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-cmp-view"); closeCompare(); WP.openPick(id); }); });
  }
  function closeCompare() { modal.hidden = true; document.documentElement.classList.remove("sp-open"); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeCompare(); });
  sync();
})();
