/* WorthPick 3D welcome screen (real-time 3D, like a Spline scene, built with Three.js).
   Scene: a glossy Molten Orange magnifier with a glass lens follows the visitor's cursor,
   while products float around it (watch, tag with a tick, dumbbell, box, spheres).
   "Enter the shop", a scroll or a tap flies the camera through the lens into the site.
   Everything is self-hosted: no Spline or CDN request, so the privacy promise holds. */
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { Spring2, makeDust } from "./fx3d.js";

const root = document.documentElement;
const intro = document.getElementById("intro");

if (intro && root.classList.contains("has-intro")) {
  try { start(); }
  catch (err) {
    /* No 3D possible on this device: go straight to the shop. */
    console.warn("WorthPick intro skipped:", err);
    root.classList.remove("has-intro"); intro.remove();
  }
}

function start() {
  window.WP_INTRO = true;
  const canvas = intro.querySelector(".intro__canvas");
  const phone = window.innerWidth < 768;

  /* ---------- Renderer, camera, light ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  /* Start in the visitor's own mode: light or dark (set by theme.js from their device setting). */
  const light = root.getAttribute("data-theme") === "light";
  const bg = light ? 0xf4f5f7 : 0x131417;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, 9, 22);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(phone ? 50 : 38, window.innerWidth / window.innerHeight, 0.1, 100);
  const camHome = new THREE.Vector3(0, 0.2, phone ? 11 : 10);
  camera.position.copy(camHome);

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff5a1f, 40, 14); rim.position.set(-4, -1, -2); scene.add(rim);
  const fill = new THREE.PointLight(0x8fa2ff, 10, 14); fill.position.set(5, -3, 3); scene.add(fill);

  /* ---------- Materials (brand palette) ---------- */
  const orange = new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xeef0f2, roughness: 0.3, metalness: 0.6, clearcoat: 0.6 });
  const gunmetal = new THREE.MeshPhysicalMaterial({ color: 0x2a2d33, roughness: 0.35, metalness: 0.8 });
  const white = new THREE.MeshStandardMaterial({ color: light ? 0x2a2d33 : 0xffffff, roughness: 0.4, metalness: light ? 0.5 : 0 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfe8ff, roughness: 0, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.16, envMapIntensity: 0.8, depthWrite: false });

  /* ---------- Hero object: the magnifier from the logo ---------- */
  const lensGroup = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.2, 48, 128), orange);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.14, 96), glass);
  lens.rotation.x = Math.PI / 2;
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 1.5, 12, 32), orange);
  handle.position.set(1.62, -1.62, 0); handle.rotation.z = Math.PI / 4;
  lensGroup.add(ring, lens, handle);

  /* The tick behind the glass: the "checked" promise, magnified by the lens */
  const tick = new THREE.Group();
  const t1 = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.2, 0.2, 4, 0.09), white);
  t1.position.set(-0.28, -0.12, 0); t1.rotation.z = -Math.PI / 4;
  const t2 = new THREE.Mesh(new RoundedBoxGeometry(1.05, 0.2, 0.2, 4, 0.09), white);
  t2.position.set(0.18, 0.08, 0); t2.rotation.z = Math.PI / 4;
  tick.add(t1, t2); tick.position.z = -0.35; tick.scale.setScalar(1.15); lensGroup.add(tick);

  const hero = new THREE.Group(); hero.add(lensGroup);
  hero.scale.setScalar(phone ? 0.8 : 0.82);
  const heroY = phone ? 0.9 : 0.75;
  scene.add(hero);

  /* ---------- Floating products ---------- */
  const floaters = [];
  function addFloater(obj, pos, speed, spin) {
    obj.position.copy(pos);
    obj.userData = { base: pos.clone(), speed, spin, phase: Math.random() * Math.PI * 2 };
    scene.add(obj); floaters.push(obj);
  }
  // Watch
  const watch = new THREE.Group();
  watch.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 24, 64), silver));
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 48), gunmetal); face.rotation.x = Math.PI / 2; watch.add(face);
  const strapA = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.5, 0.08, 3, 0.04), gunmetal); strapA.position.y = 0.68; watch.add(strapA);
  const strapB = strapA.clone(); strapB.position.y = -0.68; watch.add(strapB);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.02), orange); hand.position.set(0, 0.1, 0.05); watch.add(hand);
  addFloater(watch, new THREE.Vector3(-3.6, 1.4, -0.6), 0.9, 0.4);
  // Price tag with a hole
  const tagShape = new THREE.Shape();
  tagShape.moveTo(-0.6, -0.36); tagShape.lineTo(0.3, -0.36); tagShape.lineTo(0.62, 0); tagShape.lineTo(0.3, 0.36); tagShape.lineTo(-0.6, 0.36); tagShape.lineTo(-0.6, -0.36);
  const hole = new THREE.Path(); hole.absarc(0.3, 0, 0.08, 0, Math.PI * 2, true); tagShape.holes.push(hole);
  const tag = new THREE.Mesh(new THREE.ExtrudeGeometry(tagShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 }), orange);
  addFloater(tag, new THREE.Vector3(3.5, 1.7, -1), 1.1, 0.5);
  // Dumbbell
  const db = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 16), silver); bar.rotation.z = Math.PI / 2; db.add(bar);
  [-0.5, 0.5].forEach((x) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 32), gunmetal); p.rotation.z = Math.PI / 2; p.position.x = x; db.add(p); });
  addFloater(db, new THREE.Vector3(3.2, -1.8, 0.2), 0.8, 0.6);
  // Gift box
  const box = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.7, 0.7, 4, 0.1), silver);
  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.12, 0.72), orange); box.add(ribbon);
  addFloater(box, new THREE.Vector3(-3.3, -1.7, 0.4), 1.0, 0.5);
  // Small spheres for depth
  [[-1.8, 2.6, -3, gunmetal, 0.28], [2.2, 2.9, -4, silver, 0.2], [-5.6, -0.2, -4, orange, 0.24], [5.8, 0.3, -3.5, gunmetal, 0.32], [2.6, 3.3, -3, silver, 0.16]]
    .forEach(([x, y, z, m, r]) => addFloater(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), m), new THREE.Vector3(x, y, z), 0.6 + Math.random() * 0.6, 0));
  if (phone) floaters.forEach((f) => { f.userData.base.x *= 0.55; f.userData.base.y *= 1.35; f.scale.setScalar(0.75); if (f.userData.base.y < -1.5) f.visible = false; });

  /* Soft floor glow under the magnifier */
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,90,31,0.35)"); grd.addColorStop(1, "rgba(255,90,31,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
  glow.position.set(0, -0.3, -2.5); scene.add(glow);
  const dust = makeDust(phone ? 120 : 220, new THREE.Vector3(16, 10, 8), (light ? ["rgba(255,90,31,0.9)", "rgba(42,45,51,0.7)"] : ["rgba(255,90,31,0.95)", "rgba(200,205,215,0.8)", "rgba(143,162,255,0.6)"]), !light); scene.add(dust);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.01, 8, 220), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.45 }));
  orbit.rotation.x = Math.PI / 2.4; hero.add(orbit);
  const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.006, 8, 220), new THREE.MeshBasicMaterial({ color: light ? 0x2a2d33 : 0xc8cdd7, transparent: true, opacity: 0.25 }));
  orbit2.rotation.x = Math.PI / 2.1; orbit2.rotation.y = 0.4; hero.add(orbit2);
  const spring = new Spring2(60, 10);
  const camStart = camHome.clone().add(new THREE.Vector3(0, 1.2, 9)); camera.position.copy(camStart);

  /* ---------- Pointer: the magnifier looks toward the cursor ---------- */
  const pointer = new THREE.Vector2(0, 0), smooth = new THREE.Vector2(0, 0);
  function onMove(x, y) { pointer.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1); }
  window.addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY), { passive: true });
  window.addEventListener("deviceorientation", (e) => { if (e.gamma != null) pointer.set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (45 - e.beta) / 30))); }, { passive: true });

  /* ---------- Loop ---------- */
  const clock = new THREE.Clock();
  let entering = false, enterT = 0, enterStart = 0, alive = true, first = true;
  function frame() {
    if (!alive) return;
    const dt = clock.getDelta(); const t = clock.elapsedTime;
    spring.step(pointer.x, pointer.y, dt); smooth.set(spring.x, spring.y);
    dust.userData.tick(t); dust.rotation.y = smooth.x * 0.1; orbit.rotation.z = t * 0.2; orbit2.rotation.z = -t * 0.12;
    const intro01 = Math.min(1, t / 2.2), ie = 1 - Math.pow(1 - intro01, 3);

    if (!entering) {
      lensGroup.rotation.y = smooth.x * 0.7 + Math.sin(t * 0.6) * 0.08;
      lensGroup.rotation.x = -smooth.y * 0.5 + Math.cos(t * 0.5) * 0.05;
      hero.position.y = heroY + Math.sin(t * 1.1) * 0.12;
      camera.position.x = camHome.x + smooth.x * 0.6;
      camera.position.y = camStart.y + (camHome.y - camStart.y) * ie + smooth.y * 0.4;
      camera.position.z = camStart.z + (camHome.z - camStart.z) * ie;
      lensGroup.rotation.y += (1 - ie) * 2.5;
    } else {
      /* Fly through the lens */
      if (!enterStart) enterStart = performance.now();
      enterT = Math.min(1, (performance.now() - enterStart) / 1000);
      const k = enterT * enterT * (3 - 2 * enterT);
      lensGroup.rotation.x *= 0.85; lensGroup.rotation.y *= 0.85;
      camera.position.lerpVectors(camHome, new THREE.Vector3(0, heroY, 0.6), k);
      floaters.forEach((f) => f.position.multiplyScalar(1 + k * 0.04));
      if (enterT >= 1) finish();
    }
    camera.lookAt(0, entering ? heroY : hero.position.y * 0.45, 0);

    floaters.forEach((f) => {
      const u = f.userData;
      if (!entering) {
        f.position.x = u.base.x + Math.cos(t * u.speed * 0.5 + u.phase) * 0.15 - smooth.x * 0.25 * (1 - u.base.z * 0.1);
        f.position.y = u.base.y + Math.sin(t * u.speed + u.phase) * 0.22 - smooth.y * 0.2;
      }
      f.rotation.y += u.spin * 0.01; f.rotation.x = Math.sin(t * 0.4 + u.phase) * 0.3;
    });
    renderer.render(scene, camera);
    if (first) { first = false; intro.classList.add("is-ready"); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  });

  /* ---------- Enter the site ---------- */
  function enter() {
    if (entering) return; entering = true;
    try { sessionStorage.setItem("wp-intro", "1"); } catch (e) {}
  }
  function finish() {
    if (!alive) return; alive = false;
    try { sessionStorage.setItem("wp-intro", "1"); } catch (e) {}
    if (window.WP_reveal) window.WP_reveal(window.innerWidth / 2, window.innerHeight / 2);
    intro.classList.add("is-leaving");
    root.classList.remove("has-intro");
    setTimeout(() => {
      renderer.dispose(); pmrem.dispose();
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      intro.remove();
      const main = document.getElementById("main"); if (main) main.focus({ preventScroll: true });
    }, 520);
  }
  intro.querySelectorAll("[data-intro-enter]").forEach((b) => b.addEventListener("click", (e) => {
    e.stopPropagation();
    if (b.classList.contains("intro__skip")) { enterT = 1; entering = true; try { sessionStorage.setItem("wp-intro", "1"); } catch (_) {} finish(); }
    else enter();
  }));
  intro.addEventListener("click", enter);
  intro.addEventListener("wheel", (e) => { if (e.deltaY > 0) enter(); }, { passive: true });
  let touchY = null;
  intro.addEventListener("touchstart", (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  intro.addEventListener("touchmove", (e) => { if (touchY !== null && touchY - e.touches[0].clientY > 30) enter(); }, { passive: true });
  window.addEventListener("keydown", (e) => {
    if (!alive) return;
    if (e.key === "Escape") { enterT = 1; entering = true; finish(); }
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") enter();
  });
}
