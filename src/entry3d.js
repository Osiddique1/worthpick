/* Bundle entry: builds assets/js/worthpick-3d.js (one classic script, works even when
   index.html is opened by double-click). Rebuild with:
   npx esbuild src/entry3d.js --bundle --minify --format=iife --outfile=assets/js/worthpick-3d.js */
import "../assets/js/intro3d.js";
import { startHero3D } from "../assets/js/hero3d.js";

const root = document.documentElement;
let gl = false;
try { gl = !!document.createElement("canvas").getContext("webgl2"); } catch (e) {}
if (gl && !root.classList.contains("lite")) {
  try { startHero3D(); } catch (e) { console.warn("WorthPick hero 3D skipped:", e); }
}
