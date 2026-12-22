// A wreck on the shore. The sea comes and goes over it. Knows nothing of the rules.
import * as THREE from 'three';
import * as M from './models.js';
import { FRIENDS } from './friends.js';

const put = (g, m, x, y, z = 0, s = 1) => { m.position.set(x, y, z); m.scale.multiplyScalar(s); g.add(m); return m; };
export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const flatMat = (o) => new THREE.MeshBasicMaterial({ depthWrite: false, ...o });
function backdrop(w, h, z, draw, px = 1024) { const t = canvas(px, Math.round(px * h / w), draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); m.position.z = z; return m; }
const curve = (w, bumps) => (x) => Math.sin(x * bumps[0] + bumps[1]) * bumps[2] + Math.sin(x * bumps[0] * 2.3 + 1) * bumps[2] * 0.3;
const hill = (color, w, h, z, bumps, y, mat) => { const f = curve(w, bumps); const s = new THREE.Shape(); s.moveTo(-w / 2, -h); for (let i = 0; i <= 90; i++) { const x = -w / 2 + w * i / 90; s.lineTo(x, f(x)); } s.lineTo(w / 2, -h); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 4), mat ?? new THREE.MeshBasicMaterial({ color })); m.position.set(0, y, z); return m; };
const hole = (rim, inside, r = 0.2) => { const g = new THREE.Group(); const a = new THREE.Mesh(new THREE.CircleGeometry(r + 0.085, 28), new THREE.MeshBasicMaterial({ color: rim })); const b = new THREE.Mesh(new THREE.CircleGeometry(r, 26), new THREE.MeshBasicMaterial({ color: inside })); a.position.z = 0.012; b.position.z = 0.018; g.add(a, b); return g; };
const ground = (color, y, deep = 5) => { const m = new THREE.Mesh(new THREE.BoxGeometry(60, 6, deep + 14), new THREE.MeshStandardMaterial({ color })); m.position.set(0, y - 3, 7); m.receiveShadow = true; return m; };
export const FULL = 9; export const DRY = -3.7; // how high the sea stands at flood and at ebb

export function sea(level) {
  const g = new THREE.Group(); const rnd = dice(5);
  // the air: what you see when the sea has gone
  const sky = backdrop(80, 50, -14, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0.15, '#ffd9a8'); q.addColorStop(0.45, '#fff0cf'); q.addColorStop(0.7, '#d8f3ee'); x.fillStyle = q; x.fillRect(0, 0, w, h); }); sky.position.y = 2; g.add(sky);
  const moon = new THREE.Group(); moon.position.set(3.4, 5.6, -13.4); moon.add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), flatMat({ color: '#fffdf0' })), ...[[0.4, 0.4, 0.26], [-0.5, -0.1, 0.34], [0.25, -0.65, 0.2]].map(([x, y, r]) => { const c = new THREE.Mesh(new THREE.CircleGeometry(r, 20), flatMat({ color: '#f1e4c4' })); c.position.set(x, y, 0.01); return c; })); g.add(moon);
  g.add(hill('#f0c79a', 80, 14, -12.6, [0.3, 1, 0.7], 0.1), hill('#e8d49c', 80, 14, -11, [0.35, 1, 0.9], -2.2), hill('#eedcaa', 80, 14, -9, [0.5, 3, 0.5], -3.5));
  const low = new THREE.Group(); g.add(low); low.position.y = -4.25; low.add(ground('#f3dca2', 0, 9));
  for (let i = 0; i < 16; i++) { const r = 0.08 + rnd() * 0.16; put(low, M.mesh([M.ball([0, r * 0.4, 0], [r, r * 0.7, r], ['#d9b98a', '#cfe3df', '#e9a58f'][i % 3])], { ...M.thin, cast: false }), -9 + rnd() * 18, 0, 1.2 + rnd() * 3); }
  // the wreck
  const hull = new THREE.Group(); g.add(hull); const list = []; const W = 5.2; const H = 7.1; const wood = ['#7d6aa6', '#7462a0', '#8571ac', '#6f5e9a'];
  const rows = 8; for (let i = 0; i < rows; i++) { const y = -H / 2 + 0.05 + (i + 0.5) * H / rows; const w = W + 0.9 - Math.abs(i - 5) * 0.12; list.push(M.box(w, H / rows - 0.03, 0.3, 0.07, wood[i % 4], [Math.sin(i * 2.4) * 0.09, y, -0.16])); }
  list.push(M.box(W + 1.7, 0.42, 0.62, 0.14, '#f0c078', [0, H / 2 + 0.2, -0.12]), ...M.both((s) => M.box(0.42, H + 0.3, 0.5, 0.12, '#5b4c86', [(W / 2 + 0.22) * s, 0.1, -0.2])));
  hull.add(M.mesh(list));
  const nails = []; for (let i = 0; i < rows; i++) for (const s of [1, -1]) nails.push(M.ball([(W / 2 + 0.22) * s, -H / 2 + 0.5 + i * H / rows, 0.06], [0.07, 0.07, 0.04], '#c9b7ea')); hull.add(M.mesh(nails, M.thin));
  // the porthole with someone behind it
  const port = new THREE.Group(); hull.add(port); port.position.set(level.port[0], level.port[1], 0); port.scale.set(level.port[2], level.port[2], 1);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ color: '#173a63' })); glass.position.z = 0.006; port.add(glass);
  const rim = M.mesh([M.paintFlat(new THREE.TorusGeometry(1.06, 0.13, 10, 56), '#f0c078'), ...Array.from({ length: 8 }, (_, k) => M.ball([Math.cos(k * 0.785 + 0.39) * 1.06, Math.sin(k * 0.785 + 0.39) * 1.06, 0.12], [0.06, 0.06, 0.04], '#a87a34'))]); rim.scale.z = 0.45; port.add(rim);
  const friend = FRIENDS[level.friend]({ x: level.port[0], y: level.port[1], floor: -4.25 }); port.add(friend.group); friend.pose(null, 0);
  for (const [x, y] of level.holes) { const h = hole('#ffe3a6', '#2c2348'); h.position.set(x, y, 0.02); hull.add(h); }
  // around it
  for (const [x, z, s, c, k] of [[-3.3, 0.9, 1.0, '#ff7fa8', 1], [2.9, 1.5, 1.05, '#ffa552', 2], [5.4, -0.5, 1.6, '#c58bff', 3], [-5.6, -0.8, 1.7, '#ffb52e', 4], [8.2, 0, 1.5, '#ff7fa8', 5], [-8.6, 0.2, 1.5, '#5fd0c0', 6]]) put(low, M.coral(c, s, k), x, 0, z);
  const weeds = []; for (const [x, z, h] of [[-3.35, 0.2, 3.4], [-3.75, 0.5, 2.3], [3.45, 0.2, 3.0], [3.8, 0.4, 2.0], [-4.9, 0.8, 2.6], [4.7, 0.3, 3.4], [6.8, 0, 4], [-7, -0.4, 3.8], [-6.7, 0.4, 2.4], [7.2, 0.6, 2.5]]) { const m = M.mesh([M.weed(h, rnd() > 0.5 ? '#2fa583' : '#3fb86a')]); put(low, m, x, 0, z); weeds.push(m); }
  // the sea itself: a wall of water far back, a pale sheet behind the wreck and a thin one in front; they rise and fall together
  const water = new THREE.Group(); g.add(water); const D = 40;
  const deep = backdrop(80, D, -12.4, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#8ff0ee'); q.addColorStop(0.2, '#4cc6dc'); q.addColorStop(0.42, '#2391bf'); x.fillStyle = q; x.fillRect(0, 0, w, h); }); deep.position.y = -D / 2; water.add(deep);
  const sheet = (color, o, z, bumps) => { const m = hill(color, 80, D, z, bumps, 0, flatMat({ color, transparent: true, opacity: o })); water.add(m); return m; };
  const waves = [sheet('#2fb0cf', 0.62, -8.4, [0.9, 2, 0.13]), sheet('#7be3ee', 0.07, 3.3, [1.5, 1, 0.09])];
  const foam = [[-8.3, [0.9, 2, 0.13]], [3.32, [1.5, 1, 0.09]]].map(([z, b], k) => { const f = curve(80, b); const pts = []; for (let i = 0; i <= 160; i++) pts.push(new THREE.Vector3(-40 + i * 0.5, f(-40 + i * 0.5), 0)); const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.055, 6, false), flatMat({ color: '#ffffff', transparent: true, opacity: 0.9 })); m.position.z = z; m.userData.b = k; water.add(m); return m; });
  const rays = []; for (let i = 0; i < 6; i++) { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(2.2, -16); s.lineTo(-1.2, -16); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), flatMat({ color: '#ffffff', transparent: true, opacity: 0.1 })); m.position.set(-9 + i * 3.6, 0, -8 + i * 0.1); m.rotation.z = -0.22; water.add(m); rays.push(m); }
  const shoal = ['#ffd23e', '#ff8a5c', '#7fe3ee', '#ff9ed0', '#ffd23e'].map((c, i) => { const f = M.fish(c); f.scale.setScalar(0.9 + (i % 3) * 0.25); water.add(f); return { f, y: -4.6 - i * 1.9, z: i % 2 ? -3 : -5, v: 0.4 + i * 0.09, o: i * 5.7, d: i % 2 ? 1 : -1 }; });
  // a current: pale stripes that run with the water
  const streaks = []; if (level.flow !== undefined) for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 1.1 + rnd() * 0.9, 4, 8).rotateZ(Math.PI / 2), flatMat({ color: '#ffffff', transparent: true, opacity: 0.55 })); g.add(m); streaks.push({ m, y: -3.6 + i * 0.9, v: 2.6 + rnd() * 1.6, o: rnd() * 12, z: i % 3 ? 1.9 : -0.9 }); }
  const lean = level.flow === undefined ? 0 : Math.cos(level.flow) > 0 ? -0.75 : 0.75; let y = FULL;
  const set = (v) => { y = v; water.position.y = v; };
  return {
    group: g, low, board: hull, friend, port, set, height: () => y,
    tick(t, calm) {
      const wet = Math.max(0, Math.min(1, (y - DRY) / 5)); weeds.forEach((w, i) => { w.scale.y = 0.42 + wet * 0.58; w.rotation.z = lean * wet + (1 - wet) * (i % 2 ? 0.5 : -0.5) + (calm ? 0 : Math.sin(t * 0.9 + i) * 0.09); });
      if (calm) { shoal.forEach((s, i) => s.f.position.set(-6 + i * 3, s.y, s.z)); streaks.forEach((s, i) => { s.m.position.set(-4 + i, s.y, s.z); }); return; }
      waves.forEach((w, i) => { w.position.x = Math.sin(t * 0.6 + i) * 1.2; }); foam.forEach((f) => { f.position.x = waves[f.userData.b].position.x; });
      rays.forEach((r, i) => { r.material.opacity = 0.09 + Math.sin(t * 0.5 + i * 1.7) * 0.045; }); const d0 = Math.cos(level.flow ?? 0) > 0 ? 1 : -1;
      for (const s of streaks) { const x = ((t * s.v + s.o) % 13) - 6.5; s.m.position.set(x * d0, s.y + Math.sin(t + s.o) * 0.12, s.z); s.m.material.opacity = 0.6 * Math.min(1, (6.5 - Math.abs(x)) / 2); }
      for (const s of shoal) { const x = ((t * s.v + s.o) % 26) - 13; s.f.position.set(x * s.d, s.y + Math.sin(t * 1.3 + s.o) * 0.2, s.z); s.f.rotation.y = s.d > 0 ? 0 : Math.PI; }
    },
  };
}
