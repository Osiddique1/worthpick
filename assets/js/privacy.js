/* WorthPick privacy layer: consent, "Privacy choices" panel and click-to-load embeds.
   Today WorthPick uses NO analytics and NO cookies, so no banner appears.
   To add statistics later, fill CONFIG.analytics:
     { type: "cookieless", src: "https://..." }   privacy-friendly tool: loads after the page, no banner
     { type: "consent", src: "https://www.googletagmanager.com/gtag/js?id=G-XXXX", id: "G-XXXX" }
                                                   Google Analytics: banner appears, loads ONLY after "Accept"
   Then add the tool's address to the Content-Security-Policy (script-src / connect-src) on every page,
   and name the tool in privacy.html and cookies.html. */
(function () {
  "use strict";
  var CONFIG = { analytics: null };
  var KEY = "wp-consent", SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;
  var fr = (document.documentElement.lang || "en").slice(0, 2) === "fr";
  var T = fr ? {
    title: "Choix de confidentialité", intro: "WorthPick ne dépose aucun cookie et n'utilise aucune publicité. Voici ce que vous pouvez choisir.",
    need: "Nécessaire", needTxt: "Thème, favoris, comparaison, score du jeu. Reste sur votre appareil. Toujours actif.",
    stats: "Statistiques", statsOff: "Non utilisées sur WorthPick.", statsTxt: "Mesure d'audience anonyme pour améliorer le site.",
    video: "Vidéos intégrées", videoTxt: "Chargées seulement quand vous cliquez dessus.",
    accept: "Tout accepter", reject: "Tout refuser", save: "Enregistrer", close: "Fermer", saved: "Choix enregistrés.",
    banner: "Nous aimerions mesurer l'audience pour améliorer WorthPick. Rien n'est chargé sans votre accord.", choices: "Choisir",
    play: "Lire la vidéo", playNote: "La plateforme vidéo peut déposer des cookies après ce clic."
  } : {
    title: "Privacy choices", intro: "WorthPick sets no cookies and shows no ads. Here is what you can choose.",
    need: "Necessary", needTxt: "Theme, saved picks, compare list, game score. Stays on your device. Always on.",
    stats: "Statistics", statsOff: "Not used on WorthPick.", statsTxt: "Anonymous visit counts to improve the site.",
    video: "Embedded videos", videoTxt: "Loaded only when you click on them.",
    accept: "Accept all", reject: "Reject all", save: "Save choices", close: "Close", saved: "Choices saved.",
    banner: "We would like to count visits to improve WorthPick. Nothing loads unless you agree.", choices: "Choose",
    play: "Play video", playNote: "The video platform may set cookies after this click."
  };

  function read() { try { var c = JSON.parse(localStorage.getItem(KEY)); if (c && Date.now() - c.t < SIX_MONTHS) return c; } catch (e) {} return null; }
  function write(stats) { try { localStorage.setItem(KEY, JSON.stringify({ stats: !!stats, t: Date.now() })); } catch (e) {} }
  function toast(m) { if (window.WP && window.WP.toast) window.WP.toast(m); }

  var loaded = false;
  function loadAnalytics() {
    var a = CONFIG.analytics; if (!a || loaded) return; loaded = true;
    var s = document.createElement("script"); s.src = a.src; s.async = true; s.referrerPolicy = "strict-origin-when-cross-origin";
    document.head.appendChild(s);
    if (a.type === "consent" && a.id) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", a.id, { anonymize_ip: true });
    }
  }
  function afterLoad(fn) { if (document.readyState === "complete") setTimeout(fn, 0); else window.addEventListener("load", function () { setTimeout(fn, 0); }); }

  var a = CONFIG.analytics, c = read();
  if (a && a.type === "cookieless") afterLoad(loadAnalytics);
  if (a && a.type === "consent") { if (c && c.stats) afterLoad(loadAnalytics); else if (!c) afterLoad(banner); }

  /* Banner (only when a consent-based tool is configured): Reject is as easy as Accept */
  function banner() {
    var b = document.createElement("div"); b.className = "consent"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", T.title);
    b.innerHTML = '<p>' + T.banner + ' <a href="cookies.html">Cookies</a></p><div class="consent__actions">' +
      '<button type="button" class="btn btn--secondary btn--sm" data-c="reject">' + T.reject + '</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-c="choices">' + T.choices + '</button>' +
      '<button type="button" class="btn btn--secondary btn--sm" data-c="accept">' + T.accept + '</button></div>';
    document.body.appendChild(b);
    b.addEventListener("click", function (e) {
      var k = e.target.getAttribute && e.target.getAttribute("data-c"); if (!k) return;
      if (k === "accept") { write(true); loadAnalytics(); } if (k === "reject") write(false);
      if (k === "choices") panel();
      b.remove();
    });
  }

  /* "Privacy choices" panel, opened from the footer or the cookie page */
  function panel() {
    var cur = read(), on = !!(cur && cur.stats), has = !!CONFIG.analytics && CONFIG.analytics.type === "consent";
    var d = document.createElement("div"); d.className = "choices";
    d.innerHTML = '<div class="choices__scrim" data-x></div><div class="choices__box" role="dialog" aria-modal="true" aria-labelledby="choices-title">' +
      '<h2 id="choices-title">' + T.title + '</h2><p class="choices__intro">' + T.intro + '</p>' +
      '<div class="choices__row"><div><strong>' + T.need + '</strong><p>' + T.needTxt + '</p></div><span class="choices__on">✓</span></div>' +
      '<label class="choices__row"><div><strong>' + T.stats + '</strong><p>' + (has ? T.statsTxt : T.statsOff) + '</p></div><span class="switch"><input type="checkbox" data-stats' + (on ? " checked" : "") + (has ? "" : " disabled") + '><span class="switch__ui" aria-hidden="true"></span></span></label>' +
      '<div class="choices__row"><div><strong>' + T.video + '</strong><p>' + T.videoTxt + '</p></div><span class="choices__on">✓</span></div>' +
      '<div class="choices__actions"><button type="button" class="btn btn--secondary btn--sm" data-r>' + T.reject + '</button><button type="button" class="btn btn--secondary btn--sm" data-s>' + T.save + '</button><button type="button" class="btn btn--secondary btn--sm" data-a>' + T.accept + '</button></div>' +
      '<button type="button" class="icon-btn choices__x" data-x aria-label="' + T.close + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
    document.body.appendChild(d);
    var prev = document.activeElement;
    var first = d.querySelector("[data-r]"); if (first) first.focus();
    function done(stats, msg) { if (stats != null) { write(stats); if (stats) loadAnalytics(); toast(msg || T.saved); } d.remove(); if (prev && prev.focus) prev.focus(); }
    d.addEventListener("click", function (e) {
      if (e.target.closest("[data-x]")) done(null);
      if (e.target.closest("[data-r]")) done(false);
      if (e.target.closest("[data-a]")) done(has ? true : false);
      if (e.target.closest("[data-s]")) { var cb = d.querySelector("[data-stats]"); done(!!(cb && cb.checked && has)); }
    });
    d.addEventListener("keydown", function (e) {
      if (e.key === "Escape") done(null);
      if (e.key === "Tab") { /* keep focus inside the panel */
        var f = d.querySelectorAll("button, input:not([disabled])"); var l = f[f.length - 1], s = f[0];
        if (e.shiftKey && document.activeElement === s) { e.preventDefault(); l.focus(); } else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); s.focus(); }
      }
    });
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("[data-privacy-choices]")) { e.preventDefault(); panel(); } });

  /* Click-to-load embeds:  <div class="embed" data-embed="https://www.youtube-nocookie.com/embed/VIDEO_ID" data-title="Video title"></div>
     Nothing is requested from the video site until the visitor clicks. */
  function embeds() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-embed]"), function (el) {
      if (el.querySelector("button, iframe")) return;
      var title = el.getAttribute("data-title") || "Video";
      el.innerHTML = '<button type="button" class="embed__play"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg><span>' + T.play + ': ' + title.replace(/[<>&"]/g, "") + '</span><small>' + T.playNote + '</small></button>';
      el.querySelector("button").addEventListener("click", function () {
        var f = document.createElement("iframe");
        f.src = el.getAttribute("data-embed"); f.title = title; f.loading = "lazy"; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true;
        f.referrerPolicy = "strict-origin-when-cross-origin"; f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation allow-popups");
        el.innerHTML = ""; el.appendChild(f);
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", embeds); else embeds();
  window.WP_privacy = { open: panel };
})();
