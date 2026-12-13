/* Shared 3D helpers for the WorthPick scenes.
   - Spring2: a damped spring, so motion keeps momentum and settles softly (more "fluid"
     than a straight lerp; this is the spring approach Emil Kowalski recommends for
     decorative mouse-tracking).
   - makeDust: slow-drifting specks of light for depth.
   - makeShadow: a soft contact shadow under an object. */
import * as THREE from "./vendor/three.module.min.js";

export class Spring2 {
  constructor(stiffness = 120, damping = 14) { this.k = stiffness; this.d = damping; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; }
  step(tx, ty, dt) {
    dt = Math.min(dt, 1 / 30);
    const ax = (tx - this.x) * this.k - this.vx * this.d;
    const ay = (ty - this.y) * this.k - this.vy * this.d;
    this.vx += ax * dt; this.vy += ay * dt; this.x += this.vx * dt; this.y += this.vy * dt;
    return this;
  }
}

export class Spring1 {
  constructor(stiffness = 90, damping = 16, value = 0) { this.k = stiffness; this.d = damping; this.x = value; this.v = 0; }
  step(t, dt) { dt = Math.min(dt, 1 / 30); const a = (t - this.x) * this.k - this.v * this.d; this.v += a * dt; this.x += this.v * dt; return this.x; }
}

function dot(color) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, color); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export function makeDust(count, spread, colors, additive = true) {
  const pos = new Float32Array(count * 3), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread.x; pos[i * 3 + 1] = (Math.random() - 0.5) * spread.y; pos[i * 3 + 2] = (Math.random() - 0.5) * spread.z - 1;
    seed[i] = Math.random() * 100;
  }
  const groups = new THREE.Group();
  colors.forEach((col, ci) => {
    const g = new THREE.BufferGeometry();
    const n = Math.floor(count / colors.length), p = pos.slice(ci * n * 3, (ci + 1) * n * 3);
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const m = new THREE.PointsMaterial({ size: 0.09, map: dot(col), transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: additive ? 0.9 : 0.6 });
    const pts = new THREE.Points(g, m); pts.userData.base = p.slice(); pts.userData.seed = seed.slice(ci * n, (ci + 1) * n);
    groups.add(pts);
  });
  groups.userData.tick = (t) => {
    groups.children.forEach((pts) => {
      const a = pts.geometry.attributes.position, b = pts.userData.base, s = pts.userData.seed;
      for (let i = 0; i < a.count; i++) {
        a.array[i * 3] = b[i * 3] + Math.sin(t * 0.2 + s[i]) * 0.25;
        a.array[i * 3 + 1] = b[i * 3 + 1] + Math.cos(t * 0.15 + s[i] * 1.3) * 0.3;
      }
      a.needsUpdate = true;
    });
  };
  return groups;
}

export function makeShadow(width, opacity) {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, `rgba(10,11,13,${opacity})`); r.addColorStop(1, "rgba(10,11,13,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2 + 0.25;
  return m;
}
