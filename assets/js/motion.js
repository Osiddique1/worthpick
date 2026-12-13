/* WorthPick motion layer. Adds the effects from the reference videos on top of a page
   that already works without them. Nothing runs when the visitor asks for reduced motion
   or on slow devices (the "lite" class set by theme.js). */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wipe = document.querySelector(".wipe");
  if (reduce || root.classList.contains("lite")) { if (wipe) wipe.remove(); return; }

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- 1. Page change: liquid ink wipe from the click point ---------- */
  function at(x, y) { wipe.style.setProperty("--x", x + "px"); wipe.style.setProperty("--y", y + "px"); }
  function reveal(x, y) {
    if (x != null) at(x, y);
    wipe.className = "wipe is-reveal";
    setTimeout(function () { wipe.className = "wipe"; }, 820);
  }
  function cover(x, y, then) { at(x, y); wipe.className = "wipe is-cover"; setTimeout(then, 720); }
  window.WP_reveal = reveal;
  if (wipe) {
    /* Arriving from another WorthPick page: open from where the visitor clicked. */
    var from = null; try { from = JSON.parse(sessionStorage.getItem("wp-wipe")); sessionStorage.removeItem("wp-wipe"); } catch (e) {}
    if (from) at(from.x * window.innerWidth, from.y * window.innerHeight);
    setTimeout(function () { if (wipe.classList.contains("is-reveal")) wipe.className = "wipe"; }, 900);

    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
      if (a.hasAttribute("data-soon") || a.hasAttribute("data-donate") || a.hasAttribute("data-social") || a.hasAttribute("data-offer") || a.hasAttribute("data-res")) return;
      var href = a.getAttribute("href") || "";
      if (/^(mailto:|tel:|https?:)/.test(href)) return;
      var x = e.clientX || window.innerWidth / 2, y = e.clientY || window.innerHeight / 2;
      if (href.charAt(0) === "#") {
        var target = href.length > 1 && document.querySelector(href); if (!target) return;
        e.preventDefault();
        cover(x, y, function () {
          root.style.scrollBehavior = "auto"; target.scrollIntoView(); root.style.scrollBehavior = "";
          history.replaceState(null, "", href); reveal(x, y);
        });
      } else if (/\.html($|[?#])/.test(href)) {
        e.preventDefault();
        try { sessionStorage.setItem("wp-wipe", JSON.stringify({ x: x / window.innerWidth, y: y / window.innerHeight })); } catch (err) {}
        cover(x, y, function () { window.location.href = href; });
      }
    });
    /* Coming back with the browser's Back button must never leave the page covered. */
    window.addEventListener("pageshow", function (ev) { if (ev.persisted) wipe.className = "wipe"; });
  }

  /* ---------- 2. Hero: cursor light and layered depth (desktop only) ---------- */
  var hero = document.querySelector(".hero");
  var layers = $$("[data-depth]");
  if (hero && fine) {
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", (e.clientX - r.left) + "px");
      hero.style.setProperty("--my", (e.clientY - r.top) + "px");
      hero.classList.add("is-lit");
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!running) { running = true; requestAnimationFrame(tick); }
    });
    hero.addEventListener("pointerleave", function () { hero.classList.remove("is-lit"); tx = 0; ty = 0; });
    function tick() {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach(function (el) {
        var d = parseFloat(el.getAttribute("data-depth"));
        el.style.transform = "translate3d(" + (cx * d) + "px," + (cy * d) + "px,0)";
      });
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(tick); else running = false;
    }
  }

  /* ---------- 3. Scroll reveal, staggered ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  function watch(list) {
    list.forEach(function (el, i) {
      if (el.classList.contains("reveal")) return;
      el.classList.add("reveal"); el.style.setProperty("--d", (i % 4) * 70 + "ms"); io.observe(el);
    });
  }
  watch($$(".section__head, .trust h2, .support__card"));
  watch($$(".cats > li")); watch($$(".trust__list > li")); watch($$(".guides > li"));
  var grid = document.querySelector("[data-grid]");
  function watchCards() {
    watch($$(".card:not(.card--skeleton)", grid));
    $$(".card", grid).forEach(function (c) {
      if (c.querySelector(".card__quick") || c.classList.contains("card--skeleton")) return;
      var q = document.createElement("span"); q.className = "card__quick"; q.textContent = "Quick look";
      var m = c.querySelector(".card__media"); if (m) m.appendChild(q);
    });
  }
  if (grid) { watchCards(); new MutationObserver(watchCards).observe(grid, { childList: true }); }

  /* ---------- 4. Header: sliding liquid pill, denser glass on scroll ---------- */
  var nav = document.querySelector(".nav");
  if (nav && fine) {
    var pill = document.createElement("span"); pill.className = "nav__pill"; nav.appendChild(pill);
    $$("a", nav).forEach(function (a) {
      a.addEventListener("pointerenter", function () {
        pill.style.transform = "translate(" + a.offsetLeft + "px," + (a.offsetTop + (a.offsetHeight - 40) / 2) + "px) scaleX(" + (a.offsetWidth / 100) + ")";
      });
    });
  }
  var header = document.querySelector(".header");
  var toTop = document.createElement("button");
  toTop.className = "to-top"; toTop.type = "button";
  toTop.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 14 6-6 6 6"/></svg><span class="sr-only">Back to top</span>';
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  document.body.appendChild(toTop);
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);
      toTop.classList.toggle("is-in", y > window.innerHeight);
      ticking = false;
    });
  }, { passive: true });

  /* ---------- 5. Liquid fill follows the pointer on primary buttons ---------- */
  document.addEventListener("pointerover", function (e) {
    var b = e.target.closest && e.target.closest(".btn--primary"); if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty("--bx", (e.clientX - r.left) + "px");
    b.style.setProperty("--by", (e.clientY - r.top) + "px");
  });

  /* ---------- 6. Card tilt (desktop only) ---------- */
  if (fine && grid) {
    grid.addEventListener("pointermove", function (e) {
      var c = e.target.closest(".card"); if (!c) return;
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = "perspective(900px) rotateX(" + (-y * 3) + "deg) rotateY(" + (x * 3) + "deg) translateY(-4px)";
    });
    grid.addEventListener("pointerout", function (e) {
      var c = e.target.closest(".card");
      if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
    });
  }
})();
