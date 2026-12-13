/* WorthPick live 3D model in the home page hero (always visible, not only in the intro).
   A glossy orange magnifier with a glass lens and a tick, plus one product per shelf (watch, shirt, chair, lamp, bottle, dumbbell) and a price tag
   orbiting it. It follows the mouse (or phone tilt), turns as you scroll, and pauses
   when off screen to save battery. If 3D is not possible, the flat drawing stays. */
import * as THREE from "./vendor/three.module.min.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";
import { RoundedBoxGeometry } from "./vendor/RoundedBoxGeometry.js";
import { Spring2, Spring1, makeDust, makeShadow } from "./fx3d.js";

export function startHero3D() {
  const art = document.querySelector(".hero__art");
  if (!art) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "hero__canvas";
  canvas.setAttribute("aria-hidden", "true");
  art.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.set(0, 0.1, 10.5);
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(0xff5a1f, 25, 12); rim.position.set(-3, -2, -1); scene.add(rim);

  const orange = new THREE.MeshPhysicalMaterial({ color: 0xff5a1f, roughness: 0.22, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.12 });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xdde0e4, roughness: 0.28, metalness: 0.7, clearcoat: 0.6 });
  const gunmetal = new THREE.MeshPhysicalMaterial({ color: 0x2a2d33, roughness: 0.35, metalness: 0.8 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0x2a2d33, roughness: 0.3, metalness: 0.6, clearcoat: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 0.5, ior: 1.5, clearcoat: 1, transparent: true, opacity: 1, attenuationColor: 0xffe2d6, attenuationDistance: 3 });

  /* Magnifier */
  const mag = new THREE.Group();
  mag.add(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.19, 48, 128), orange));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.12, 96), glass); lens.rotation.x = Math.PI / 2; mag.add(lens);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 1.3, 12, 32), orange);
  handle.position.set(1.42, -1.42, 0); handle.rotation.z = Math.PI / 4; mag.add(handle);
  const tick = new THREE.Group();
  const t1 = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.19, 0.19, 4, 0.08), white); t1.position.set(-0.26, -0.11, 0); t1.rotation.z = -Math.PI / 4;
  const t2 = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.19, 0.19, 4, 0.08), white); t2.position.set(0.17, 0.08, 0); t2.rotation.z = Math.PI / 4;
  tick.add(t1, t2); tick.position.z = -0.3; mag.add(tick);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.035, 16, 128), silver); mag.add(inner);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 32), silver);
  collar.position.set(0.98, -0.98, 0); collar.rotation.z = Math.PI / 4; mag.add(collar);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), silver);
  cap.position.set(1.95, -1.95, 0); mag.add(cap);
  mag.position.set(-0.35, 0.45, 0); mag.scale.setScalar(0.9);
  scene.add(mag);

  /* Watch orbiting */
  const watch = new THREE.Group();
  watch.add(new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.08, 24, 64), silver));
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 48), gunmetal); face.rotation.x = Math.PI / 2; watch.add(face);
  const sa = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.46, 0.07, 3, 0.03), gunmetal); sa.position.y = 0.64; watch.add(sa);
  const sb = sa.clone(); sb.position.y = -0.64; watch.add(sb);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.02), orange); hand.position.set(0, 0.1, 0.04); watch.add(hand);
  scene.add(watch);

  /* Price tag orbiting */
  const s = new THREE.Shape();
  s.moveTo(-0.55, -0.32); s.lineTo(0.28, -0.32); s.lineTo(0.56, 0); s.lineTo(0.28, 0.32); s.lineTo(-0.55, 0.32); s.lineTo(-0.55, -0.32);
  const h = new THREE.Path(); h.absarc(0.28, 0, 0.07, 0, Math.PI * 2, true); s.holes.push(h);
  const tag = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4 }), orange);
  scene.add(tag);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 32), gunmetal); scene.add(ball);

  /* More products on the loop: one per shelf, each one a link to its picks */
  const shirtShape = new THREE.Shape();
  [[-0.2,0.5],[-0.55,0.32],[-0.42,0.06],[-0.3,0.12],[-0.3,-0.5],[0.3,-0.5],[0.3,0.12],[0.42,0.06],[0.55,0.32],[0.2,0.5],[0.12,0.42],[0,0.4],[-0.12,0.42]].forEach(([x, y], i) => i ? shirtShape.lineTo(x, y) : shirtShape.moveTo(x, y));
  const shirt = new THREE.Mesh(new THREE.ExtrudeGeometry(shirtShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }), silver);
  scene.add(shirt);
  const chair = new THREE.Group();
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.1, 0.56, 3, 0.03), orange); chair.add(seat);
  const back = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.62, 0.08, 3, 0.03), orange); back.position.set(0, 0.36, -0.24); chair.add(back);
  [[-0.26, -0.22], [0.26, -0.22], [-0.26, 0.22], [0.26, 0.22]].forEach(([x, z]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 12), gunmetal); l.position.set(x, -0.3, z); chair.add(l); });
  scene.add(chair);
  const lamp = new THREE.Group();
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.38, 0.36, 32, 1, true), orange); shade.position.y = 0.42; shade.material = orange.clone(); shade.material.side = THREE.DoubleSide; lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })); bulb.position.y = 0.32; lamp.add(bulb);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 12), silver); stem.position.y = 0; lamp.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 32), gunmetal); foot.position.y = -0.3; lamp.add(foot);
  scene.add(lamp);
  const bottle = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.8, 32), silver); bottle.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.14, 32), silver); neck.position.y = 0.47; bottle.add(neck);
  const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 32), orange); capB.position.y = 0.62; bottle.add(capB);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.12, 32), gunmetal); band.position.y = -0.1; bottle.add(band);
  scene.add(bottle);
  const bell = new THREE.Group();
  const barB = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 16), silver); barB.rotation.z = Math.PI / 2; bell.add(barB);
  [-0.42, 0.42].forEach((x) => { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 32), gunmetal); pl.rotation.z = Math.PI / 2; pl.position.x = x; bell.add(pl); });
  scene.add(bell);
  /* The loop: angle offset, height and link for every object */
  const orbitItems = [
    { obj: watch, a: 0, y: 1.7, s: 0.85, label: "Watches →", href: "picks.html?cat=watches" },
    { obj: shirt, a: 1, y: -1.45, s: 0.9, label: "Clothing →", href: "picks.html?cat=clothing" },
    { obj: chair, a: 2, y: 1.6, s: 0.8, label: "Furniture →", href: "picks.html?cat=furniture" },
    { obj: lamp, a: 3, y: -1.5, s: 0.9, label: "Home →", href: "picks.html?cat=home" },
    { obj: bottle, a: 4, y: 1.65, s: 0.8, label: "Useful finds →", href: "picks.html?cat=useful" },
    { obj: bell, a: 5, y: -1.45, s: 0.8, label: "Fitness →", href: "picks.html?cat=fitness" },
    { obj: tag, a: 6, y: 1.55, s: 0.85, label: "Deals →", href: "picks.html" },
  ];
  orbitItems.forEach((l) => { l.spring = new Spring1(160, 12, 1); l.spin = Math.random() * 6; });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.008, 8, 200), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.35 }));
  ring.rotation.x = Math.PI / 2.3; scene.add(ring);
  const dust = makeDust(90, new THREE.Vector3(7, 5, 3), ["rgba(255,90,31,0.9)", "rgba(160,170,185,0.8)"], document.documentElement.getAttribute("data-theme") === "dark"); scene.add(dust);
  const shadow = makeShadow(3.2, 0.35); shadow.position.set(-0.2, -2.1, 0); scene.add(shadow);
  /* ---------- Interaction: drag to spin (with inertia), click to "check", objects are links ---------- */
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); let hover = null, spin = 0;
  canvas.style.pointerEvents = "auto"; canvas.style.touchAction = "pan-y";
  const tip = document.createElement("span"); tip.className = "hero__tip"; tip.hidden = true; art.appendChild(tip);
  const hint = document.createElement("span"); hint.className = "hero__hint"; hint.textContent = "Drag to spin · Click to check"; art.appendChild(hint);
  const targets = [
    { obj: mag, label: "Click to check", href: null },
    ...orbitItems.map((l) => ({ obj: l.obj, label: l.label, href: l.href })),
  ];
  let drag = null, rotY = 0, rotX = 0, velY = 0, velX = 0, moved = 0;
  function pick(e) {
    const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    for (const t of targets) if (ray.intersectObject(t.obj, true).length) return t;
    return null;
  }
  function used() { hint.classList.add("is-gone"); }
  canvas.addEventListener("pointerdown", (e) => {
    const t = pick(e); if (!t) return;
    drag = { x: e.clientX, y: e.clientY, t }; moved = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      velY = dx * 0.012; velX = dy * 0.008; rotY += velY; rotX = Math.max(-0.8, Math.min(0.8, rotX + velX)); if (moved > 6) used();
      tip.hidden = true; return;
    }
    hover = pick(e);
    canvas.style.cursor = hover ? (hover.href ? "pointer" : "grab") : "";
    if (hover) { tip.textContent = hover.label; tip.hidden = false; tip.style.transform = "translate(" + (e.clientX - r.left + 14) + "px," + (e.clientY - r.top + 14) + "px)"; }
    else tip.hidden = true;
  });
  canvas.addEventListener("pointerup", (e) => {
    canvas.style.cursor = hover ? "grab" : "";
    if (drag && moved < 6) {
      if (drag.t.href) { window.location.href = drag.t.href; }
      else { spin += Math.PI * 2; burst(); used(); document.dispatchEvent(new CustomEvent("wp:checked")); }
    }
    drag = null;
  });
  canvas.addEventListener("pointerleave", () => { hover = null; tip.hidden = true; });

  /* A burst of little orange sparks when the magnifier is clicked */
  const sparks = []; const sparkGeo = new THREE.SphereGeometry(0.05, 10, 10);
  const sparkMats = [orange, silver, new THREE.MeshBasicMaterial({ color: 0xffb08a })];
  function burst() {
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(sparkGeo, sparkMats[i % 3]);
      m.position.copy(mag.position);
      const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.5) * 1.6, sp = 2.2 + Math.random() * 2.2;
      m.userData = { v: new THREE.Vector3(Math.cos(a) * sp, Math.sin(e) * sp + 1.2, Math.sin(a) * sp * 0.6), life: 1 };
      scene.add(m); sparks.push(m);
    }
    tickPop.v += 9;
  }
  const tickPop = new Spring1(220, 10, 1);
  const sp = new Spring2(70, 11), sScale = new Spring1(120, 11, 0), sSpin = new Spring1(30, 9), sScroll = new Spring1(40, 12);
  const sWatch = new Spring1(160, 12, 1), sTag = new Spring1(160, 12, 1), sIn = new Spring1(40, 9, 0);

  function size() {
    const w = art.clientWidth, hgt = art.clientHeight;
    renderer.setSize(w, hgt, false); camera.aspect = w / hgt; camera.updateProjectionMatrix();
  }
  size(); window.addEventListener("resize", size);

  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2();
  window.addEventListener("pointermove", (e) => pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1), { passive: true });
  window.addEventListener("deviceorientation", (e) => { if (e.gamma != null) pointer.set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (45 - e.beta) / 30))); }, { passive: true });

  let visible = true;
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) loop(); }, { threshold: 0 }).observe(art);

  const clock = new THREE.Clock(); let running = false, ready = false;
  function loop() {
    if (running) return; running = true;
    requestAnimationFrame(function frame() {
      if (!visible) { running = false; return; }
      const dt = clock.getDelta(); const t = reduce ? 0 : clock.elapsedTime;
      sp.step(pointer.x, pointer.y, dt);
      const scroll = sScroll.step(Math.min(window.scrollY / 700, 1), dt);
      const enter = sIn.step(1, dt);
      const sc = sScale.step(hover && hover.obj === mag ? 1.0 : 0.9, dt); mag.scale.setScalar(Math.max(0, sc));
      if (!drag) { rotY += velY; velY *= 0.94; velX *= 0.9; rotX *= 0.96; }
      tick.scale.setScalar(1.15 * tickPop.step(1, dt));

      for (let i = sparks.length - 1; i >= 0; i--) {
        const m = sparks[i], u = m.userData; u.v.y -= 6 * dt; m.position.addScaledVector(u.v, dt); u.life -= dt * 0.9;
        m.scale.setScalar(Math.max(0, u.life)); if (u.life <= 0) { scene.remove(m); sparks.splice(i, 1); }
      }
      const extra = sSpin.step(spin, dt);
      mag.rotation.y = sp.x * 0.7 + Math.sin(t * 0.5) * 0.15 + scroll * 1.6 + extra + rotY + (1 - enter) * 3;
      mag.rotation.x = -sp.y * 0.45 + Math.cos(t * 0.4) * 0.06 + scroll * 0.3 + rotX;
      mag.rotation.z = -sp.x * 0.08;
      mag.position.y = 0.45 + Math.sin(t * 1.1) * 0.1 - scroll * 0.4 + (1 - enter) * 3;
      shadow.scale.setScalar(1 - Math.sin(t * 1.1) * 0.06); shadow.material.opacity = 0.9 - scroll * 0.4;
      const far = 1 + (1 - enter) * 2.5;
      /* Carousel loop: objects ride a tilted ring above and below the lens, never through it */
      const nL = orbitItems.length;
      orbitItems.forEach((l, i) => {
        const ang = t * 0.32 + (i / nL) * Math.PI * 2;
        const r = 2.75 * far;
        l.obj.position.set(Math.cos(ang) * r, l.y + Math.sin(t * 0.9 + i) * 0.12, Math.sin(ang) * 1.3 - 0.6);
        const hot = hover && hover.obj === l.obj;
        l.obj.scale.setScalar(l.s * l.spring.step(hot ? 1.3 : 1, dt) * (0.75 + 0.25 * (Math.sin(ang) + 1) / 2));
        l.obj.rotation.y = l.spin + t * 0.6 + (hot ? 0 : 0); l.obj.rotation.x = 0.25 + Math.sin(t * 0.7 + i) * 0.1;
      });
      ball.position.set(Math.cos(t * 0.6 + 2) * 2.1 * far, 0.2 + Math.sin(t) * 0.25, Math.sin(t * 0.6 + 2) * 0.9 - 1.9);
      ring.rotation.z = t * 0.15; ring.rotation.x = Math.PI / 2.3 + sp.y * 0.15;
      dust.userData.tick(t); dust.rotation.y = sp.x * 0.15;
      camera.position.x = sp.x * 0.35; camera.position.y = 0.1 + sp.y * 0.25; camera.lookAt(0, 0, 0);
      key.position.set(3 + sp.x * 3, 5 + sp.y * 2, 6);
      renderer.render(scene, camera);
      if (!ready) { ready = true; art.classList.add("is-3d"); }
      if (reduce) { running = false; return; }
      requestAnimationFrame(frame);
    });
  }
  loop();
}
