/* Comments page. Comments use giscus (GitHub Discussions): free, no ads, no tracking.
   To switch them on: 1) make the website's GitHub repository public, 2) enable Discussions,
   3) install the giscus app (github.com/apps/giscus), 4) copy the four values from giscus.app here. */
window.WP_GISCUS = { repo: "", repoId: "", category: "", categoryId: "" };
document.addEventListener("DOMContentLoaded", function () {
  var c = window.WP_GISCUS, box = document.querySelector("[data-comments]");
  if (!box || !c.repo || !c.repoId || !c.categoryId) return;
  var empty = document.querySelector("[data-comments-empty]"); if (empty) empty.remove();
  var s = document.createElement("script");
  s.src = "https://giscus.app/client.js"; s.async = true; s.crossOrigin = "anonymous";
  var dark = document.documentElement.getAttribute("data-theme") === "dark";
  var attrs = { repo: c.repo, "repo-id": c.repoId, category: c.category, "category-id": c.categoryId, mapping: "pathname",
    "reactions-enabled": "1", "emit-metadata": "0", "input-position": "top", theme: dark ? "dark_dimmed" : "light", lang: "en", loading: "lazy" };
  Object.keys(attrs).forEach(function (k) { s.setAttribute("data-" + k, attrs[k]); });
  box.appendChild(s);
});
