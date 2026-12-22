// Soft-toy models for Pip's Starfish, made with the modelling kit of Pip's Pocket Forts. Boards stand upright: x right, y up, z to you.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { blob, tube } from './lib/animal-geo.js';
import { buildSpeciesModel } from './lib/animal-models.js';
import { RIG_SPECS } from './lib/animal-rig-data.js';
import { createOutlineMaterial } from './lib/materials.js';
import { HW } from './rules.js';

export const INK = '#173f45';
const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const ink = createOutlineMaterial({ thickness: 0.028 });
const inkThin = createOutlineMaterial({ thickness: 0.014 });
const C = (h) => new THREE.Color(h);
export const dark = (h, k = 0.72) => `#${C(h).multiplyScalar(k).getHexString()}`;
export const light = (h, k = 0.3) => `#${C(h).lerp(C('#ffffff'), k).getHexString()}`;
export const soft = (h) => ({ dark: dark(h, 0.76), light: light(h, 0.14) });
export function paintFlat(g, color) {
  const c = C(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export function mesh(geos, { line = ink, cast = true } = {}) {
  const flat = geos.map((g) => { const c = g.index ? g.toNonIndexed() : g; c.deleteAttribute('uv'); return c; });
  const m = new THREE.Mesh(mergeGeometries(flat, false), skin); m.castShadow = cast; m.receiveShadow = true;
  if (line) m.add(new THREE.Mesh(m.geometry, line)); return m;
}
export const thin = { line: inkThin };
export const B = (c, r, color, extra = {}) => blob({ c, r, seg: [18, 13], ...extra }, typeof color === 'string' ? soft(color) : color);
export const ball = (c, r, color, extra = {}) => blob({ c, r, seg: [12, 9], ...extra }, color);
export const box = (w, h, d, r, color, at = [0, 0, 0]) => paintFlat(new RoundedBoxGeometry(w, h, d, 3, r).translate(...at), color);
export const cyl = (r1, r2, h, color, at = [0, 0, 0], n = 28) => paintFlat(new THREE.CylinderGeometry(r1, r2, h, n).translate(...at), color);
/** A coin that looks at you. */
export const coin = (r, h, color, at = [0, 0, 0], n = 32) => paintFlat(new THREE.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2).translate(...at), color);
export const both = (fn) => [fn(1), fn(-1)].flat();
const flat = (shape, color, z = 0, k = 1) => paintFlat(new THREE.ShapeGeometry(shape, 24).scale(k, k, 1).translate(0, 0, z), color);
const thick = (shape, depth, color, { z = 0, bevel = 0.04, seg = 14 } = {}) => paintFlat(new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: seg }).translate(0, 0, z + bevel), color);
/** Eyes that look at you, with a shine. */
export const eyes = (x, y, z, r, gap = 0) => both((s) => [
  ball([x * s, y, z], [r, r * 1.12, r * 0.55], '#ffffff'), ball([(x - gap) * s, y - r * 0.06, z + r * 0.34], [r * 0.64, r * 0.76, r * 0.36], INK), ball([(x - gap) * s + r * 0.24, y + r * 0.34, z + r * 0.64], [r * 0.24, r * 0.24, r * 0.14], '#ffffff'),
]);

export const smile = (r, y, z) => paintFlat(new THREE.TorusGeometry(r, 0.022, 6, 16, Math.PI).rotateZ(Math.PI).translate(0, y, z), INK);
// ---- animals from Pocket Forts, seen from the front ---------------------------------------------
const FUR = {
  fox: { fur: '#ec7c32', furDark: '#b34f16', cream: '#fff6de', blush: '#ffbfb0', detail: '#7fc468' },
  rabbit: { fur: '#d9d0ea', furDark: '#9c8ec0', cream: '#fff8e8', blush: '#ffaec2', detail: '#ff8a3d' },
  squirrel: { fur: '#c9743c', furDark: '#8c4620', cream: '#ffe9cc', blush: '#ffb9a0', detail: '#8a5a2b' },
  owl: { fur: '#a98a6d', furDark: '#745840', cream: '#fff0d6', blush: '#ffc9a8', detail: '#ffb52e' },
};
/** Stands on y = 0 and is `tall` units high. */
export function animal(species, accent, tall, { hat = false } = {}) {
  const spec = RIG_SPECS[species];
  const built = buildSpeciesModel(species, spec, new Map(spec.parts.map((p, i) => [p.name, i])), FUR[species], 'high');
  const join = (entries) => mergeGeometries(entries.flatMap((e) => e.geos).map((g) => { const c = g.index ? g.toNonIndexed() : g.clone(); c.deleteAttribute('uv'); return c; }), false);
  const g = new THREE.Group(); const body = new THREE.Mesh(join(built.body), skin);
  const wear = (hat || species !== 'fox' ? built.accent : built.accent.map((e) => ({ ...e, geos: e.geos.slice(0, -2) }))).filter((e) => e.geos.length);
  const extra = wear.length ? [new THREE.Mesh(paintFlat(join(wear), accent), skin)] : [];
  for (const m of [body, ...extra]) { m.castShadow = true; m.add(new THREE.Mesh(m.geometry, inkThin)); g.add(m); }
  const b = new THREE.Box3().setFromObject(g); const k = tall / (b.max.y - b.min.y); g.scale.setScalar(k); g.position.y = -b.min.y * k;
  const o = new THREE.Group(); o.add(g); return o;
}
export const pip = (tall = 2) => animal('fox', '#19b8d0', tall);

// ---- planks -----------------------------------------------------------------------------------------
const pill = (len, r, wave = 0) => {
  const s = new THREE.Shape();
  if (!wave) { s.absarc(len, 0, r, -Math.PI / 2, Math.PI / 2, false); s.absarc(0, 0, r, Math.PI / 2, Math.PI * 1.5, false); s.closePath(); return s; }
  const pts = []; const n = Math.round((len * 2 + Math.PI * 2 * r) / 0.2); const total = len * 2 + Math.PI * 2 * r; // a wavy edge, like a biscuit
  for (let i = 0; i < n * 6; i++) {
    let d = i / (n * 6) * total; let p; let q;
    if (d < len) { p = [d, -r]; q = [0, -1]; } else if ((d -= len) < Math.PI * r) { const a = -Math.PI / 2 + d / r; q = [Math.cos(a), Math.sin(a)]; p = [len + q[0] * r, q[1] * r]; } else if ((d -= Math.PI * r) < len) { p = [len - d, r]; q = [0, 1]; } else { d -= len; const a = Math.PI / 2 + d / r; q = [Math.cos(a), Math.sin(a)]; p = [q[0] * r, q[1] * r]; }
    const w = Math.abs(Math.sin(i / 6 * Math.PI)) * wave - wave * 0.6; pts.push(new THREE.Vector2(p[0] + q[0] * w, p[1] + q[1] * w));
  }
  s.setFromPoints(pts); return s;
};
const drill = (shape, holes, r) => { for (const x of holes) { const h = new THREE.Path(); h.absarc(x, 0, r, 0, Math.PI * 2, true); shape.holes.push(h); } return shape; };
export const THICK = 0.17; const HOLE = 0.17;
/** A plank from its a-end (0,0) along x. `kind`: wood or iron. */
export function plank(len, holes, kind) {
  const g = new THREE.Group(); const r = HW; const list = []; const T = THICK;
  const free = (x, w) => holes.every((h) => Math.abs(h - x) > w);
  if (kind === 'iron') {
    const c = '#8e9fb8'; list.push(thick(drill(pill(len, r - 0.01), holes, HOLE), T, c, { bevel: 0.05 }), flat(drill(pill(len, r - 0.1), holes, HOLE + 0.03), '#b4c2d6', T + 0.004));
    for (let i = 0; i < holes.length - 1; i++) { const x = (holes[i] + holes[i + 1]) / 2; list.push(...both((s) => ball([x, 0.13 * s, T], [0.055, 0.055, 0.035], '#66778f'))); }
    for (const x of holes) list.push(paintFlat(new THREE.TorusGeometry(HOLE + 0.03, 0.03, 8, 26).translate(x, 0, T), '#66778f'));
  } else {
    const c = '#e8b877';
    list.push(thick(drill(pill(len, r - 0.01), holes, HOLE), T, c, { bevel: 0.05 }));
    const strip = (x0, x1, y, col) => { if (x1 - x0 > 0.12) list.push(paintFlat(new RoundedBoxGeometry(x1 - x0, 0.026, 0.012, 1, 0.005).translate((x0 + x1) / 2, y, T + 0.002), col)); };
    for (const [y, a, b] of [[0.17, -0.12, len * 0.62], [-0.18, len * 0.3, len + 0.14]]) strip(a, b, y, dark(c, 0.76));
    for (let i = 0; i < holes.length - 1; i++) { const a = holes[i] + 0.29; const b = holes[i + 1] - 0.29; strip(a, b - 0.1, 0.05, dark(c, 0.8)); strip(a + 0.12, b, -0.05, light(c, 0.35)); }
    { // weed grows on it, and it always wants up
      for (const [x, s] of [[len + 0.24, 1], [-0.22, -1]]) if (free(x, 0.2)) list.push(ball([x, 0.2 * s, T], [0.11, 0.07, 0.05], '#4fb488'), ball([x - 0.1 * s, 0.25 * s, T], [0.07, 0.06, 0.05], '#6fd0a0'));
    }
  }
  g.add(mesh(list)); return g;
}
// ---- starfish ---------------------------------------------------------------------------------------
const STARS = ['#ff8a4c', '#ff7fa8', '#ffc93d', '#b58cf2', '#ff6f61', '#7fd6a2', '#ff9ed0'];
export function starfish(n, asleep = false) {
  const c = asleep ? '#8490e6' : STARS[n % STARS.length];
  const arm = (a) => 0.72 + 0.5 * (0.5 + 0.5 * Math.cos(a * 5)) ** 1.2;
  const g = new THREE.Group(); const dots = [];
  for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + k * Math.PI * 0.4; for (const [d, r] of [[0.33, 0.034], [0.41, 0.025]]) dots.push(ball([Math.cos(a) * d, Math.sin(a) * d, 0.12 - (d - 0.3) * 0.5], [r, r, 0.024], light(c, 0.6))); }
  g.add(mesh([
    blob({ c: [0, 0, 0], r: [0.42, 0.42, 0.2], seg: [60, 18], shape: (v) => { const a = Math.atan2(v.y, v.x) - Math.PI / 2; const d = Math.hypot(v.x, v.y) / 0.42; const k = 1 + (arm(a) - 1) * Math.min(1, d * 1.2); v.x *= k; v.y *= k; v.z = v.z > 0 ? v.z * (1 - d * 0.2) : v.z * 0.3; } }, (x, y, z, nx, ny, nz, out) => out.set(c).lerp(C(dark(c, 0.72)), Math.max(0, 0.5 - nz * 0.5 - ny * 0.2)).lerp(C('#ffffff'), Math.max(0, ny * 0.14))),
    ...(asleep ? both((s) => paintFlat(new THREE.TorusGeometry(0.06, 0.018, 6, 14, Math.PI).rotateZ(Math.PI).translate(0.11 * s, 0.07, 0.2), INK)) : eyes(0.1, 0.05, 0.17, 0.075, 0.01)), ...both((s) => ball([0.18 * s, -0.045, 0.165], [0.04, 0.026, 0.02], '#ff9d8a')),
    paintFlat(new THREE.TorusGeometry(0.045, 0.014, 6, 14, Math.PI).rotateZ(Math.PI).translate(0, -0.03, 0.2), INK), ...dots, coin(0.11, 0.7, dark(c, 0.7), [0, 0, -0.36], 14),
  ])); return g;
}
/** A big glass bubble that holds up a piece of iron. */
export function bigBubble(r = 0.5) {
  const g = new THREE.Group(); const m = (o, k = {}) => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: o, depthWrite: false, ...k });
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, 26, 18), m(0.42, { color: '#d9faff' })); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 40), m(1)); const s1 = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.045, 8, 16, 0.9), m(1)); s1.rotation.z = 1.9; s1.position.z = r * 0.5;
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.05, 14), m(0.9)); dot.position.set(r * 0.42, -r * 0.42, r * 0.6); g.add(b, rim, s1, dot); return g;
}

// ---- things around ------------------------------------------------------------------------------------
export function daisy(color = '#ffffff', tall = 0.4) {
  const petals = Array.from({ length: 8 }, (_, k) => blob({ c: [Math.cos(k * 0.785) * 0.14, tall + Math.sin(k * 0.785) * 0.14, 0], r: [0.1, 0.055, 0.03], seg: [8, 5], rot: [0, 0, k * 0.785] }, color));
  return mesh([...petals, ball([0, tall, 0.03], [0.085, 0.085, 0.045], '#ffc53d'), cyl(0.022, 0.026, tall, '#4d9a3f', [0, tall / 2, -0.02], 7), ball([0.09, tall * 0.4, 0], [0.1, 0.035, 0.03], '#5fb14b', { rot: [0, 0, 0.5] })], { ...thin, cast: false });
}
export function bush(r, color = '#5db554', dots = null) {
  return mesh([B([0, r * 0.75, 0], [r * 0.9, r * 0.82, r * 0.6], color), B([-r * 0.7, r * 0.45, r * 0.15], [r * 0.6, r * 0.52, r * 0.5], color), B([r * 0.7, r * 0.42, r * 0.1], [r * 0.62, r * 0.5, r * 0.5], color), ...(dots ? [[0.2, 1.1, 0.5], [-0.45, 0.85, 0.5], [0.65, 0.6, 0.55], [-0.85, 0.5, 0.6], [0.05, 0.6, 0.62]].map(([x, y, z]) => ball([x * r, y * r, z * r], [0.09, 0.09, 0.06], dots)) : [])]);
}
export function coral(color, s = 1, seed = 1) {
  const list = []; for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.42 + Math.sin(seed * 9 + k) * 0.12; const h = 1.1 - Math.abs(k - 2) * 0.2 + Math.sin(seed * 5 + k * 3) * 0.15; const x = Math.sin(a) * h; const y = Math.cos(a) * h;
    list.push(tube({ path: [[0, 0, 0], [x * 0.35, y * 0.5, 0.04], [x, y, 0]], steps: 8, ring: 8, radius: (t) => 0.13 - t * 0.03, color: (t, th, o) => o.set(color).lerp(C('#ffffff'), t * 0.35) }), ball([x, y, 0], [0.115, 0.115, 0.115], light(color, 0.38))); }
  const m = mesh(list); m.scale.setScalar(s); return m;
}
export function weed(h, color = '#2fa583') {
  return tube({ path: [[0, 0, 0], [0.14, h * 0.3, 0], [-0.12, h * 0.6, 0], [0.1, h, 0]], steps: 14, ring: 7, radius: (t) => 0.12 * (1 - t * 0.75), color: (t, th, o) => o.set(color).lerp(C('#c6f58a'), t * 0.5) });
}
export function fish(color) {
  const g = mesh([B([0, 0, 0], [0.34, 0.24, 0.12], color), ball([0.17, 0.05, 0.1], [0.055, 0.06, 0.03], '#ffffff'), ball([0.185, 0.045, 0.125], [0.03, 0.036, 0.02], INK), ball([-0.4, 0.1, 0], [0.14, 0.09, 0.04], light(color, 0.3), { rot: [0, 0, -0.6] }), ball([-0.4, -0.1, 0], [0.14, 0.09, 0.04], light(color, 0.3), { rot: [0, 0, 0.6] }), ball([-0.02, 0, 0.09], [0.05, 0.2, 0.05], '#ffffff')], { ...thin, cast: false }); return g;
}
/** A rounded branch between two points. */
export function limbTo(a, b, r0, r1, color) { return tube({ path: [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, (a[2] + b[2]) / 2], b], steps: 8, ring: 12, radius: (t) => r0 + (r1 - r0) * t, color: (t, th, o) => o.set(color) }); }
