/* "Spot the original": a 60-second mini game on play.html.
   Each round shows two offers for the same product. One has the signs of a trustworthy
   seller, the other the classic warning signs of a copy. Store names are invented. */
(function () {
  "use strict";
  var root = document.querySelector("[data-game]"); if (!root) return;
  function $(s) { return root.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  var W = window.WP || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* good = the original offer; bad = the risky copy; why = what gave it away */
  var BANK = [
    { product: "Automatic field watch", icon: "watch",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€199", rating: "4.7 ★ · 1,240 reviews", returns: "30-day returns", ship: "Ships from France" },
      bad:  { seller: "WatchDealz_88", site: "unknown marketplace seller", price: "€39", rating: "5.0 ★ · 12 reviews", returns: "No returns", ship: "Ships in 3 to 6 weeks" },
      why: "An automatic watch at 80% off, perfect stars from 12 reviews and no returns: classic copy signs." },
    { product: "Merino wool sweater", icon: "shirt",
      good: { seller: "Authorized retailer", site: "listed on the brand's stockist page", price: "€85", rating: "4.5 ★ · 2,310 reviews", returns: "60-day returns", ship: "Ships from the EU" },
      bad:  { seller: "Fashion-Outlet-Mega", site: "site created 2 weeks ago", price: "€19", rating: "No rating source", returns: "Store credit only", ship: "Ships from overseas" },
      why: "A brand-new website, no rating source and store credit only. Real merino at €19 is very unlikely." },
    { product: "Cast-iron skillet", icon: "lamp",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€45", rating: "4.8 ★ · 4,410 reviews", returns: "30-day returns", ship: "Free delivery over €50" },
      bad:  { seller: "Kitchen_Superstore", site: "copies the brand's logo", price: "€12", rating: "4.9 ★ · 'Great!!!' x 40", returns: "Contact seller", ship: "Tracking not available" },
      why: "Copied logo, repeated one-word reviews and no tracking. The official store has thousands of detailed reviews." },
    { product: "Adjustable dumbbells", icon: "dumbbell",
      good: { seller: "Authorized retailer", site: "known sports retailer", price: "€329", rating: "4.5 ★ · 1,430 reviews", returns: "30-day returns", ship: "2-year warranty" },
      bad:  { seller: "GymBargains247", site: "payment by bank transfer only", price: "€89", rating: "Reviews turned off", returns: "Final sale", ship: "No warranty" },
      why: "Bank transfer only, reviews hidden and no warranty: you would have no protection if it never arrives." },
    { product: "Running shoes", icon: "shirt",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€129", rating: "4.4 ★ · 2,780 reviews", returns: "60-day returns", ship: "Free returns" },
      bad:  { seller: "SneakerCity Outlet", site: "brand name misspelled in the address", price: "€35", rating: "4.9 ★ · 8 reviews", returns: "No returns", ship: "Ships from a private address" },
      why: "A misspelled web address is one of the clearest fake-store signs." },
    { product: "LED desk lamp", icon: "lamp",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€52", rating: "4.6 ★ · 1,890 reviews", returns: "30-day returns", ship: "CE marked" },
      bad:  { seller: "BrightHome Direct", site: "no legal notice or address", price: "€9", rating: "5.0 ★ · 3 reviews", returns: "No returns", ship: "No CE marking" },
      why: "No legal notice, no CE marking: in the EU, a real seller must show who they are and sell safe electronics." },
    { product: "Insulated steel bottle", icon: "tool",
      good: { seller: "Authorized retailer", site: "listed on the brand's stockist page", price: "€29", rating: "4.6 ★ · 5,200 reviews", returns: "30-day returns", ship: "Ships in 2 days" },
      bad:  { seller: "Bottle-King", site: "only accepts gift cards", price: "€6", rating: "No reviews", returns: "None", ship: "Ships in 30 days" },
      why: "Gift cards as payment is a red flag: they cannot be refunded or traced." },
    { product: "Solid oak wall shelf", icon: "chair",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€74", rating: "4.8 ★ · 540 reviews", returns: "30-day returns", ship: "Brackets included" },
      bad:  { seller: "WoodWorld Deals", site: "photos copied from another store", price: "€14", rating: "4.9 ★ · 'Love it' x 60", returns: "No returns", ship: "Material: 'oak style'" },
      why: "'Oak style' usually means a printed sticker, not solid wood. Copied photos and copy-paste reviews confirm it." },
    { product: "Ergonomic office chair", icon: "chair",
      good: { seller: "Authorized retailer", site: "known office furniture shop", price: "€279", rating: "4.5 ★ · 3,120 reviews", returns: "100-night trial", ship: "5-year warranty" },
      bad:  { seller: "Ergo-Pro-Chairs", site: "countdown timer: 'only 2 left!'", price: "€59", rating: "5.0 ★ · 15 reviews", returns: "No returns", ship: "No warranty" },
      why: "Fake urgency timers push you to buy before you check. A real 5-year warranty is a much better sign." },
    { product: "Slim cardholder", icon: "tool",
      good: { seller: "Official brand store", site: "the brand's own website", price: "€34", rating: "4.5 ★ · 3,400 reviews", returns: "30-day returns", ship: "Ships from Spain" },
      bad:  { seller: "WalletMania", site: "social media ad only", price: "€7", rating: "Screenshots of reviews", returns: "No returns", ship: "Ships in 4 weeks" },
      why: "Reviews shown only as screenshots cannot be checked. Real stores show reviews you can verify." }
  ];

  var ICONS = {
    watch: '<circle cx="12" cy="12" r="5.5"/><path d="M9 6.8 9.6 3h4.8l.6 3.8M9 17.2l.6 3.8h4.8l.6-3.8M12 9.5V12l1.5 1"/>',
    shirt: '<path d="M8.5 4 4 6.5l1.5 4L7 10v10h10V10l1.5.5 1.5-4L15.5 4a3.5 3.5 0 0 1-7 0Z"/>',
    chair: '<path d="M7 3h10v8H7zM5 11h14v3H5zM7 14v7M17 14v7"/>',
    lamp: '<path d="M8 3h8l3 7H5zM12 10v8M8 21h8"/>',
    tool: '<path d="M14.5 6.5a4 4 0 0 1 5-1.5l-2.5 2.5 1.5 1.5 2.5-2.5a4 4 0 0 1-5.6 4.6L8.5 18a2 2 0 0 1-2.9-2.9l6.9-6.9a4 4 0 0 1 2-1.7Z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'
  };
  function icon(n) { return '<svg aria-hidden="true" viewBox="0 0 24 24">' + (ICONS[n] || "") + "</svg>"; }

  var score, streak, right, total, timeLeft, timer, deck, current, locked, best = 0;
  try { best = +localStorage.getItem("wp-game-best") || 0; } catch (e) {}
  function showBest() { var b = $("[data-game-best]"); if (b) b.textContent = best ? "Your best: " + best + " points" : ""; }
  showBest();

  function screen(name) { $$("[data-game-screen]").forEach(function (s) { s.hidden = s.getAttribute("data-game-screen") !== name; }); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function start() {
    score = 0; streak = 0; right = 0; total = 0; timeLeft = 60; locked = false;
    deck = shuffle(BANK.slice());
    screen("play"); hud(); next();
    clearInterval(timer);
    timer = setInterval(function () { timeLeft -= 1; hud(); if (timeLeft <= 0) end(); }, 1000);
  }
  function hud() {
    $("[data-game-score]").textContent = score;
    var st = $("[data-game-streak]"); st.textContent = streak >= 3 ? "Streak " + streak + " · ×2" : "Streak " + streak; st.classList.toggle("is-hot", streak >= 3);
    $("[data-game-time]").textContent = Math.max(0, timeLeft);
    $("[data-game-bar]").style.transform = "scaleX(" + Math.max(0, timeLeft) / 60 + ")";
  }
  function offerHtml(o, i) {
    return '<button class="offer" type="button" data-offer-pick="' + i + '">' +
      '<span class="offer__top"><span class="offer__icon">' + icon(current.icon) + '</span><span><strong>' + o.seller + '</strong><small>' + o.site + '</small></span></span>' +
      '<span class="offer__price">' + o.price + '</span>' +
      '<span class="offer__rows"><span>' + o.rating + '</span><span>' + o.returns + '</span><span>' + o.ship + '</span></span>' +
      '<span class="offer__verdict" aria-hidden="true"></span></button>';
  }
  var order;
  function next() {
    if (!deck.length) deck = shuffle(BANK.slice());
    current = deck.pop(); locked = false;
    order = Math.random() < 0.5 ? ["good", "bad"] : ["bad", "good"];
    $("[data-game-product]").textContent = current.product;
    var box = $("[data-game-offers]");
    box.innerHTML = order.map(function (k, i) { return offerHtml(current[k], i); }).join("");
    $("[data-game-why]").hidden = true;
    if (!reduce) $$(".offer").forEach(function (el, i) { el.animate([{ opacity: 0, transform: "translateY(16px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: i * 70, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "backwards" }); });
  }
  function choose(i) {
    if (locked) return; locked = true; total += 1;
    var ok = order[i] === "good";
    var btns = $$(".offer");
    btns.forEach(function (b, j) { b.classList.add(order[j] === "good" ? "is-good" : "is-bad"); b.disabled = true; });
    btns[i].classList.add("is-picked");
    if (ok) { right += 1; streak += 1; var pts = streak >= 3 ? 20 : 10; score += pts; floatText(btns[i], "+" + pts); }
    else { streak = 0; if (!reduce) btns[i].animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 300 }); }
    hud();
    var why = $("[data-game-why]");
    why.innerHTML = '<strong>' + (ok ? "Right!" : "Not this time.") + '</strong> ' + current.why + ' <button class="btn btn--primary btn--sm" type="button" data-game-next>Next</button>';
    why.hidden = false; why.className = "game__why " + (ok ? "is-ok" : "is-no");
    var nb = why.querySelector("[data-game-next]"); if (nb) nb.focus({ preventScroll: true });
  }
  function floatText(el, txt) {
    var f = document.createElement("span"); f.className = "game__float"; f.textContent = txt; el.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
  }
  function end() {
    clearInterval(timer); screen("end");
    var newBest = score > best; if (newBest) { best = score; try { localStorage.setItem("wp-game-best", String(best)); } catch (e) {} }
    $("[data-game-final]").textContent = score;
    var rank = score >= 140 ? "Master checker" : score >= 90 ? "Original hunter" : score >= 40 ? "Sharp shopper" : "Rookie spotter";
    $("[data-game-rank]").textContent = rank + (newBest ? " · New best score!" : "");
    $("[data-game-summary]").textContent = "You spotted " + right + " of " + total + " originals. Every pick on WorthPick has already passed these checks.";
    showBest(); confetti();
  }
  function confetti() {
    var c = $("[data-game-confetti]"); if (!c || reduce) return;
    var ctx = c.getContext("2d"), w = c.width = c.offsetWidth, h = c.height = c.offsetHeight;
    var cols = ["#FF5A1F", "#16181C", "#EEF0F2", "#C2410C", "#8B9098"];
    var bits = []; for (var i = 0; i < 140; i++) bits.push({ x: w / 2, y: h * 0.3, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 12 - 3, r: Math.random() * 6 + 3, a: Math.random() * 6, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, w, h);
      bits.forEach(function (b) { b.vy += 0.35; b.x += b.vx; b.y += b.vy; b.a += 0.1; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2); ctx.restore(); });
      if (t - t0 < 3500) requestAnimationFrame(frame); else ctx.clearRect(0, 0, w, h);
    })(t0);
  }

  root.addEventListener("click", function (e) {
    if (e.target.closest("[data-game-start]")) { start(); return; }
    var o = e.target.closest("[data-offer-pick]"); if (o) { choose(+o.getAttribute("data-offer-pick")); return; }
    if (e.target.closest("[data-game-next]")) { next(); return; }
    if (e.target.closest("[data-game-share]")) {
      var txt = "I scored " + score + " points spotting originals on WorthPick. Can you beat me?";
      var url = location.href.split("#")[0];
      if (navigator.share) navigator.share({ title: "Spot the original", text: txt, url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt + " " + url).then(function () { if (W.toast) W.toast("Copied. Paste it to challenge a friend."); });
    }
  });
  document.addEventListener("keydown", function (e) {
    if (root.querySelector('[data-game-screen="play"]').hidden) return;
    if (e.key === "1" || e.key === "ArrowLeft") choose(0);
    if (e.key === "2" || e.key === "ArrowRight") choose(1);
  });
})();
