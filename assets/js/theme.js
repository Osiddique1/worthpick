/* Runs before the page paints, so there is no flash of the wrong theme.
   Order: the visitor's saved choice, then the system setting. */
(function () {
  var t = null;
  try { t = localStorage.getItem("wp-theme"); } catch (e) {}
  if (t !== "light" && t !== "dark") {
    t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-theme", t);
  /* Slow or older devices get the "lite" version: no glass blur, no entrance animation. */
  var c = navigator.connection || {};
  if (c.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) {
    document.documentElement.classList.add("lite");
  }
  /* 3D intro: once per visit, only with WebGL, normal-speed devices and motion allowed.
     Add ?intro to the address to see it again. */
  var root = document.documentElement, show = false;
  try {
    var force = /[?&]intro\b/.test(location.search);
    var seen = sessionStorage.getItem("wp-intro") === "1";
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var gl = !!document.createElement("canvas").getContext("webgl2");
    show = gl && (force || (!seen && !reduce && !root.classList.contains("lite")));
  } catch (e) {}
  if (show) root.classList.add("has-intro");
})();
