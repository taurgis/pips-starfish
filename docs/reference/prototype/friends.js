// Who lives behind the porthole, and how each of them gets out in its own way.
// Each gives { group, pose(T, t), long, marks }: T = seconds since it was freed, or null while it still sits behind the glass; t = the clock.
// Places are measured from the middle of the porthole: x right, y up, z to you. pose() works out everything from T, so it can be stopped, skipped or replayed.
import * as THREE from 'three';
import { B, ball, both, box, cyl, eyes, smile, mesh, paintFlat, dark, light, INK } from './models.js';

const cl = (v) => Math.max(0, Math.min(1, v)); const at = (T, a, b) => cl((T - a) / (b - a)); const ease = (k) => k * k * (3 - 2 * k); const mix = (a, b, k) => a + (b - a) * k;
const over = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; // a little too far, then back
const v3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const FLAT = 0.12; // how thin somebody is behind the glass
const part = (geos, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.add(mesh(geos)); g.position.set(x, y, z); return g; };
/** A smooth way through places; gives the place and the way it is heading. */
function route(points) { const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'); const p = new THREE.Vector3(); const q = new THREE.Vector3(); return (k) => { c.getPoint(k, p); c.getTangent(Math.min(0.999, Math.max(0.001, k)), q); return { p: p.toArray(), d: q.toArray() }; }; }

// ---- octopus: grips the rim arm by arm, squeezes through, then swims in pushes ---------------------------
export function octopus({ x, y }) {
  const c = '#b06ff0'; const group = new THREE.Group(); const N = 8; const S = 14; const RING = 8;
  const body = part([B([0, 0.16, 0], [0.5, 0.52, 0.42], c), ...eyes(0.18, 0.12, 0.36, 0.125, 0.02), ...both((s) => ball([0.33 * s, -0.05, 0.3], [0.08, 0.05, 0.04], '#ff9ed0')), smile(0.09, -0.04, 0.42)]); group.add(body);
  // all arms in one shape whose points are set again while it moves
  const n = N * (S + 1) * RING; const pos = new Float32Array(n * 3); const nor = new Float32Array(n * 3); const col = new Float32Array(n * 3); const idx = []; const A = new THREE.Color(c); const T1 = new THREE.Color('#ffc4e8'); const q = new THREE.Color();
  for (let a = 0; a < N; a++) for (let s = 0; s <= S; s++) for (let r = 0; r < RING; r++) { const i = (a * (S + 1) + s) * RING + r; const under = Math.max(0, Math.sin(r / RING * 6.283)); q.copy(A).lerp(T1, Math.min(1, s / S * 0.45 + under * (s % 2 ? 0.75 : 0.35))); col.set([q.r, q.g, q.b], i * 3); if (s < S) { const j = (a * (S + 1) + s) * RING + (r + 1) % RING; idx.push(i, j, i + RING, j, j + RING, i + RING); } }
  const tmp = mesh([paintFlat(new THREE.SphereGeometry(0.1, 3, 2), c)]); const geo = tmp.geometry; geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'color'].includes(k)) geo.deleteAttribute(k); tmp.frustumCulled = false; tmp.traverse((o) => { o.frustumCulled = false; }); group.add(tmp);
  const U = [0, 0, 0]; const W = [0, 0, 0]; const P = [0, 0, 0]; const D = [0, 0, 0];
  /** An arm from a, bent by b and d, to its tip e. */
  function arm(i, a, b, d, e, size, thin) {
    for (let s = 0; s <= S; s++) {
      const t = s / S; const m = 1 - t; for (let k = 0; k < 3; k++) { P[k] = m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * d[k] + t * t * t * e[k]; D[k] = m * m * (b[k] - a[k]) + 2 * m * t * (d[k] - b[k]) + t * t * (e[k] - d[k]); }
      const l = Math.hypot(...D) || 1; const [dx, dy, dz] = D.map((v) => v / l); // across the arm, and out of it
      U[0] = dy; U[1] = -dx; U[2] = 0; const u = Math.hypot(U[0], U[1]); if (u < 1e-3) { U[0] = 1; U[1] = 0; } else { U[0] /= u; U[1] /= u; } W[0] = dy * U[2] - dz * U[1]; W[1] = dz * U[0] - dx * U[2]; W[2] = dx * U[1] - dy * U[0];
      const R = size * 0.135 * (1 - t * 0.62) * (s === S ? 0.35 : 1);
      for (let r = 0; r < RING; r++) { const w = r / RING * 6.283; const cs = Math.cos(w); const sn = Math.sin(w); const o = ((i * (S + 1) + s) * RING + r) * 3; for (let k = 0; k < 3; k++) { const v = U[k] * cs + W[k] * sn; nor[o + k] = v; pos[o + k] = P[k] + v * R * (k === 2 ? thin : 1); } }
    }
  }
  const home = (i, t) => { const a = (i - 3.5) * 0.36; return { b: [Math.sin(a) * 0.55, -0.5, 0.03], d: [Math.sin(a) * 0.84, -0.7 + Math.cos(i * 2) * 0.05, 0.05], e: [Math.sin(a) * 0.98 + Math.sin(t * 1.7 + i) * 0.07, -0.46 + Math.sin(t * 1.3 + i * 2) * 0.09, 0.06] }; };
  const ORDER = [2, 5, 0, 7, 3, 4, 1, 6]; const RIM = [200, 235, 165, 262, 278, 15, 305, 340].map((a) => a * Math.PI / 180); // where each arm takes hold, left ones left
  const grip = [RIM[2], RIM[0], RIM[1], RIM[3], RIM[4], RIM[6], RIM[7], RIM[5]]; const end = [0.5 - x, 0.7 - y, 2]; const way = route([[0, 0, 1.2], [-0.5 - x * 0.4, 1.0 - y * 0.2, 1.9], [-1.0 - x, 2.0 - y, 2.1], [1.0 - x, 1.9 - y, 2.1], end]);
  const OUT = 2.5; const SWIM = 2.3;
  return {
    group, long: OUT + SWIM, marks: [...ORDER.map((_, k) => [0.2 + k * 0.13 + 0.22, 'grip']), [2.05, 'out']],
    pose(T, t) {
      const f = T ?? 0; let place = [0, 0, 0]; let head = 0; const size = mix(1, 1.45, ease(at(f, 1.7, 3.2)));
      // two pulls, and the second one gets through
      const pull = 0.3 * Math.sin(at(f, 1.35, 1.75) * Math.PI) + 1.2 * ease(at(f, 1.75, 2.25)); const through = Math.sin(at(f, 1.55, 2.3) * Math.PI); const thick = mix(FLAT, 1, ease(at(f, 1.35, 2.05)));
      body.scale.set(size * (1 - 0.32 * through), size * (1 + 0.2 * through), size * thick * (1 + 0.25 * through)); place = [0, Math.sin(at(f, 0, 0.5) * Math.PI) * 0.07, 0.03 + pull];
      const k = ease(at(f, OUT, OUT + SWIM)); let push = 0; let dir = [0, 1];
      if (f > OUT) { // swims the way an octopus does: arms shut fast, then a long glide
        const beat = ((f - OUT) / 0.78) % 1; push = beat < 0.28 ? ease(beat / 0.28) : 1 - ease((beat - 0.28) / 0.72); const r = way(cl(k)); place = r.p; const calmDown = 1 - at(f, OUT + SWIM * 0.72, OUT + SWIM); const l = Math.hypot(r.d[0], r.d[1]) || 1; head = -Math.atan2(r.d[0] / l, Math.max(0.35, r.d[1] / l + 0.6)) * calmDown; if (k >= 1) { place = [end[0], end[1] + Math.sin(t * 1.9) * 0.09, end[2]]; } body.scale.y *= 1 + push * 0.12; body.scale.x *= 1 - push * 0.09; dir = [-Math.sin(head), Math.cos(head)]; }
      body.position.set(...place); body.rotation.z = T === null ? Math.sin(t * 1.1) * 0.05 : head + (f > OUT + SWIM ? Math.sin(t * 1.6) * 0.06 : 0);
      for (let i = 0; i < N; i++) {
        const a0 = (i - 3.5) * 0.36; const h = home(i, t); const n1 = ORDER.indexOf(i); const go = ease(at(f, 0.2 + n1 * 0.13, 0.2 + n1 * 0.13 + 0.3)); const g = grip[i]; const c1 = Math.cos(g); const s1 = Math.sin(g);
        const swing = Math.sin(go * Math.PI); const slip = f > 1.35 ? Math.sin(at(f, 1.35, 2.2) * Math.PI) * 0.06 : 0; const tip = [c1 * (1.3 + slip), s1 * (1.3 + slip), 0.24]; const bend = [c1 * 1.12, s1 * 1.12, 0.62 + swing * 0.4]; const base = (s) => [place[0] + dir[1] * Math.sin(a0) * 0.3 * s * (body.scale.x / size) + dir[0] * -0.2 * s, place[1] - dir[0] * Math.sin(a0) * 0.3 * s - dir[1] * 0.2 * s, place[2] + (Math.cos(i * 3.1) * 0.12) * thick];
        let b = v3(h.b, [c1 * 0.6, s1 * 0.6, mix(0.1, 0.5, go)], go); let d = v3(h.d, bend, go); let e = v3(h.e, tip, go); if (go > 0 && go < 1) e = [e[0], e[1], e[2] + swing * 0.5];
        const let2 = ease(at(f, 2.15 + (i % 4) * 0.05, OUT + 0.2)); let thin = mix(FLAT, 1, go);
        if (let2 > 0) { // trail behind it, open and close with every push
          const open = mix(0.95, 0.3, push); const sx = Math.sin(a0) * 1.05; const wob = Math.sin(t * 3 + i * 1.3) * 0.08; const pt = (back, side, z) => [place[0] - dir[0] * back * size + dir[1] * side * size, place[1] - dir[1] * back * size - dir[0] * side * size, place[2] + z]; const zz = Math.cos(i * 3.1) * 0.22; const curl = Math.sin(a0) > 0 ? 1 : -1;
          let e2 = pt(1.0 + push * 0.45, sx * open * 1.15 + wob + curl * 0.12 * (1 - push), zz + 0.1); let d2 = pt(0.95 + push * 0.2, sx * open + wob * 0.5, zz); const b2 = pt(0.5, sx * mix(0.75, 0.45, push), zz);
          if (i === 7 && f > OUT + SWIM * 0.7) { const w = ease(at(f, OUT + SWIM * 0.7, OUT + SWIM)); const wave = Math.sin(t * 7) * 0.28; d2 = v3(d2, pt(-0.1, 1.05, 0.3), w); e2 = v3(e2, pt(-0.75, 1.0 + wave, 0.35), w); } // and waves
          b = v3(b, b2, let2); d = v3(d, d2, let2); e = v3(e, e2, let2); thin = 1;
        }
        arm(i, base(size), b, d, e, size, thin);
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
    },
  };
}

// ---- crab: hooks its claws over the rim, climbs out and runs sideways ------------------------------------
export function crab({ x, y, floor }) {
  const c = '#ff6f61'; const group = new THREE.Group(); const all = new THREE.Group(); group.add(all);
  const shell = part([B([0, -0.12, 0], [0.62, 0.42, 0.3], c), ...both((s) => cyl(0.045, 0.05, 0.34, dark(c, 0.85), [0.2 * s, 0.34, 0.12], 10)), ...both((s) => ball([0.36 * s, -0.12, 0.25], [0.08, 0.05, 0.04], '#ffb3a0')), smile(0.09, -0.08, 0.3)]); const look = part(eyes(0.2, 0.52, 0.14, 0.13, 0.01)); all.add(shell, look);
  const claws = [1, -1].map((s) => { const o = new THREE.Group(); o.position.set(0.5 * s, 0.02, 0.1); o.add(mesh([cyl(0.075, 0.09, 0.4, c, [0, 0.2, 0], 12), B([0, 0.52, 0], [0.19, 0.2, 0.14], c)])); const f = [1, -1].map((k) => { const p = part([ball([0.09 * k, 0.16, 0], [0.08, 0.2, 0.09], k > 0 ? c : light(c, 0.1), { rot: [0, 0, 0.16 * k] })], 0, 0.62, 0); o.add(p); return p; }); all.add(o); return { o, f, s }; });
  const legs = [1, -1].flatMap((s) => [0, 1, 2].map((k) => { const o = part([ball([0.17 * s, -0.05, 0], [0.2, 0.06, 0.06], dark(c, 0.86)), ball([0.36 * s, -0.2, 0], [0.06, 0.17, 0.05], dark(c, 0.78), { rot: [0, 0, 0.35 * s] })], (0.38 - k * 0.05) * s, -0.22 - k * 0.09, 0.08 - k * 0.1); all.add(o); return { o, s, k }; }));
  const ground = floor - y + 0.78; const OUT = 1.75; const LAND = 2.35; const stops = [[LAND, 0.3], [3.15, 1.75], [4.1, -0.55], [4.7, 0.55]];
  return {
    group, long: 4.7, marks: [[0.35, 'grip'], [0.75, 'grip'], [1.6, 'out'], [LAND, 'land']],
    pose(T, t) {
      const f = T ?? 0; const up = ease(at(f, 1.0, OUT)); const size = mix(1, 1.35, ease(at(f, 1.2, LAND))); const heave = Math.sin(at(f, 0.85, 1.15) * Math.PI) * 0.12; const fall = at(f, OUT, LAND); let px = mix(0, stops[0][1] - x, ease(fall)); let run = 0;
      for (let i = 1; i < stops.length; i++) if (f > stops[i - 1][0]) { const k = ease(at(f, stops[i - 1][0] + 0.08, stops[i][0])); px = mix(stops[i - 1][1], stops[i][1], k) - x; run = f < stops[i][0] ? Math.sin(k * Math.PI) : 0; }
      const py = f < OUT ? mix(0, 0.5, up) + heave : mix(0.5, ground, fall * fall) + Math.sin(fall * Math.PI) * 0.35; const land = f > LAND ? Math.exp(-(f - LAND) * 9) * Math.cos((f - LAND) * 22) : 0;
      all.position.set(px, py + Math.abs(Math.sin(f * 22)) * run * 0.07, 0.03 + up * 1.0 + fall * 1.1); const thick = mix(FLAT, 1, ease(at(f, 0.9, 1.5))); all.scale.set(size * (1 + land * 0.16), size * (1 - land * 0.22), size * thick); all.rotation.z = T === null ? 0 : Math.sin(f * 22) * run * 0.06 + (f < OUT ? Math.sin(f * 14) * 0.08 * at(f, 0.8, 1) : 0);
      look.position.x = T === null ? Math.sin(t * 0.8) * 0.03 : run * Math.sign(px - (look.userData.x ?? px)) * 0.05; look.userData.x = px; look.position.y = Math.sin(t * 2.2) * 0.02;
      const done = at(f, 4.2, 4.6);
      claws.forEach(({ o, f: jaws, s }, i) => { const hook = ease(at(f, 0.12 + i * 0.4, 0.4 + i * 0.4)) * (1 - ease(at(f, 1.45, OUT))); const rest = -0.62 * s + Math.sin(t * 1.4 + i) * 0.06; o.rotation.z = mix(rest, -0.95 * s, hook) + done * (s > 0 ? Math.sin(t * 6) * 0.25 + 0.35 : 0.1); o.scale.setScalar(1 + hook * 0.32); o.position.z = 0.1 + hook * 0.42 / thick; const snip = f > OUT ? Math.max(0, Math.sin(f < 4.4 ? f * 15 : t * 9)) * 0.4 : hook * 0.25; jaws.forEach((p, k) => { p.rotation.z = (k ? 1 : -1) * (0.05 + snip * 0.7); }); });
      legs.forEach(({ o, s, k }) => { const step = Math.sin(f * 26 + k * 2.1 + (s > 0 ? 0 : 3.1)); o.rotation.z = (fall > 0 && fall < 1 ? 0.5 * s * Math.sin(f * 30 + k) : step * run * 0.55 * s) + (T === null ? Math.sin(t * 2 + k) * 0.05 : 0); o.position.y = -0.22 - k * 0.09 + Math.max(0, step) * run * 0.1; });
    },
  };
}

// ---- turtle: looks round the corner first, then rows away on its flippers ---------------------------------
export function turtle({ x, y }) {
  const c = '#86d08a'; const sh = '#3f9f86'; const group = new THREE.Group(); const all = new THREE.Group(); group.add(all);
  all.add(part([B([0, -0.28, -0.05], [0.68, 0.56, 0.26], sh), ...[[0, -0.34], [0.36, -0.2], [-0.36, -0.2], [0.24, -0.58], [-0.24, -0.58], [0, -0.04]].map(([a, b]) => ball([a, b, 0.19 - Math.abs(a) * 0.12], [0.13, 0.12, 0.04], '#6cc7a4')), ball([0, -0.88, -0.05], [0.07, 0.13, 0.05], c)]));
  const head = part([B([0, 0.3, 0.1], [0.42, 0.4, 0.32], c), ball([0, -0.02, 0], [0.2, 0.26, 0.16], c), ...eyes(0.17, 0.36, 0.36, 0.12, 0.02), ...both((s) => ball([0.28 * s, 0.18, 0.34], [0.07, 0.045, 0.03], '#ffb0b8')), smile(0.09, 0.2, 0.42)], 0, 0.06, 0.02); all.add(head);
  const fin = (s, w, l) => [B([l * 0.5 * s, 0, 0], [l * 0.56, w, 0.075], c), ...[0.3, 0.55, 0.78].map((k) => ball([l * k * s, w * 0.2, 0.06], [0.05, 0.045, 0.02], '#5fb47a'))];
  const front = [1, -1].map((s) => { const o = part(fin(s, 0.16, 0.78), 0.46 * s, -0.02, 0.02); all.add(o); return { o, s }; }); const back = [1, -1].map((s) => { const o = part(fin(s, 0.12, 0.42), 0.42 * s, -0.66, -0.02); all.add(o); return { o, s }; });
  const OUT = 2.2; const SWIM = 2.9; const end = [0.4 - x, 0.6 - y, 2]; const way = route([[0, 0.25, 1.1], [0.7 - x * 0.5, 1.3 - y * 0.3, 1.8], [1.5 - x, 2.4 - y, 2.1], [-0.6 - x, 2.7 - y, 2.2], [-1.7 - x, 0.9 - y, 2.2], [-0.8 - x, -0.4 - y, 2.1], end]); let turn = 0; let seen = null;
  return {
    group, long: OUT + SWIM, marks: [[0.2, 'grip'], [1.25, 'grip'], [2.0, 'out']],
    pose(T, t) {
      const f = T ?? 0; const peek = ease(at(f, 0.1, 0.5)); const free = ease(at(f, 1.45, OUT)); const size = mix(1, 1.4, ease(at(f, 1.6, 3))); const thick = mix(FLAT, 1, ease(at(f, 1.3, 1.9))); const glide = at(f, OUT, OUT + SWIM); let p = [0, free * 0.25 + Math.sin(at(f, 1.2, 1.5) * Math.PI) * 0.1, 0.03 + free * 1.07]; let z = 0;
      const beat = f > OUT ? (f - OUT) / 0.95 : t * 0.35; const row = Math.sin(beat * 6.283); // down fast, up slowly
      if (f > OUT) { const k = mix(glide, ease(glide), 0.7); const r = way(k); p = r.p; const w = Math.atan2(-r.d[0], r.d[1]); const settle2 = ease(at(f, OUT + SWIM * 0.72, OUT + SWIM)); z = w * (1 - settle2); if (seen === null || Math.abs(f - seen) > 0.2 || f < seen) turn = z; let dz = z - turn; while (dz > Math.PI) dz -= 6.283; while (dz < -Math.PI) dz += 6.283; turn += dz * 0.16; if (settle2 >= 1) { turn *= 0.9; p = [end[0], end[1] + Math.sin(t * 1.4) * 0.09, end[2]]; } } else turn = 0; seen = f;
      all.position.set(...p); all.rotation.set(0, f > OUT ? Math.sin(beat * 3.14) * 0.22 : 0, turn + (T === null ? Math.sin(t * 0.7) * 0.04 : 0)); all.scale.set(size * (1 - 0.14 * Math.sin(at(f, 1.45, 2.2) * Math.PI)), size, size * thick);
      const gaze = Math.sin(at(f, 0.5, 1.2) * 6.283) * 0.32; head.position.set(gaze * 0.6, 0.06 + peek * 0.22 * (1 - free) + (T === null ? Math.sin(t * 0.9) * 0.03 : 0), 0.02 + (peek * (1 - free) * 0.62) / thick * 0.9); head.rotation.z = -gaze * 0.7; head.scale.set(1 + peek * (1 - free) * 0.12, 1 + peek * (1 - free) * 0.12, mix(1, 1 / thick, peek * (1 - free)));
      front.forEach(({ o, s }, i) => { const hold = ease(at(f, 1.0 + i * 0.16, 1.25 + i * 0.16)) * (1 - ease(at(f, 1.85, OUT))); const wave = at(f, OUT + SWIM * 0.85, OUT + SWIM); o.rotation.z = (f > OUT ? mix(-0.35, row * 0.75 - 0.1, 1) : mix(-0.45 + row * 0.12, 0.1, hold)) * s; o.rotation.y = f > OUT ? -s * (0.35 + row * 0.55) : 0; o.scale.setScalar(1 + hold * 0.25); o.position.z = 0.02 + hold * 0.36 / thick; if (wave && s > 0) { o.rotation.z = mix(o.rotation.z, 0.95 + Math.sin(t * 6) * 0.35, wave); o.rotation.y *= 1 - wave; } });
      back.forEach(({ o, s }) => { o.rotation.z = (-0.75 + (f > OUT ? Math.sin(beat * 6.283 + 1.6) * 0.3 : row * 0.08)) * s; });
    },
  };
}

// ---- pufferfish: far too round for the hole, so it lets its air out first ----------------------------------
export function puffer({ x, y }) {
  const c = '#ffc93d'; const o1 = '#ff9d3c'; const group = new THREE.Group(); const all = new THREE.Group(); group.add(all);
  const spikes = part(Array.from({ length: 16 }, (_, k) => { const a = k / 16 * 6.283; return paintFlat(new THREE.ConeGeometry(0.06, 0.24, 8).translate(0, 0.62, 0).rotateZ(a), o1); })); const body = part([B([0, 0, 0], [0.62, 0.58, 0.5], c), B([0, -0.2, 0.17], [0.46, 0.34, 0.36], '#fff3cf'), ...eyes(0.25, 0.14, 0.43, 0.15, 0.03), ...both((s) => ball([0.4 * s, -0.08, 0.39], [0.08, 0.05, 0.04], '#ff9d8a'))]);
  const mouth = part([paintFlat(new THREE.TorusGeometry(0.06, 0.028, 8, 16), '#ef7d4b')], 0, -0.08, 0.52); all.add(spikes, body, mouth);
  const fins = [1, -1].map((s) => { const o = part([ball([0.15 * s, 0, 0], [0.18, 0.13, 0.05], o1), ball([0.23 * s, 0.03, 0.02], [0.05, 0.02, 0.05], light(o1, 0.4))], 0.54 * s, -0.02, 0.05); all.add(o); return { o, s }; }); const tail = part([ball([0, 0, -0.16], [0.05, 0.12, 0.14], c), ball([0, 0.1, -0.34], [0.04, 0.15, 0.13], o1, { rot: [0.5, 0, 0] }), ball([0, -0.1, -0.34], [0.04, 0.15, 0.13], o1, { rot: [-0.5, 0, 0] })], 0, 0, -0.42); all.add(tail);
  const OUT = 1.85; const SWIM = 2.2; const end = [0.4 - x, 0.6 - y, 2]; const way = route([[0, 0, 0.5], [0.8 - x * 0.5, 0.5 - y * 0.4, 1.6], [1.9 - x, 1.9 - y, 1.9], [0 - x, 2.8 - y, 2], [-1.8 - x, 1.5 - y, 2.1], [-0.7 - x, 0.1 - y, 2.1], end]);
  return {
    group, long: OUT + SWIM + 0.7, marks: [[0.3, 'bump'], [0.75, 'bump'], [1.1, 'air'], [OUT, 'out'], [OUT + SWIM + 0.12, 'puff']],
    pose(T, t) {
      const f = T ?? 0; const grow = over(at(f, 0, 0.28)); const empty = ease(at(f, 1.05, 1.7)); const again = f > OUT + SWIM ? over(at(f, OUT + SWIM, OUT + SWIM + 0.35)) : 0; let puffed = T === null ? 1 + Math.sin(t * 1.5) * 0.03 : mix(1 + 0.42 * grow, 0.56, empty); puffed = mix(puffed, 1.45, again); const thick = T === null ? FLAT : mix(FLAT, 1, ease(at(f, 0.05, 1.7)));
      const bump = Math.abs(Math.sin(at(f, 0.28, 1.05) * Math.PI * 2)) * (f < 1.05 ? 1 : 0); let p = [0, 0, 0.03 + bump * 0.12]; let side = 0; const r = f > OUT ? way(ease(at(f, OUT, OUT + SWIM))) : null;
      if (r) { p = r.p; const l = Math.hypot(r.d[0], r.d[1], r.d[2]) || 1; side = (r.d[0] / l) * 1.15 * (1 - at(f, OUT + SWIM * 0.8, OUT + SWIM)); if (f > OUT + SWIM) p = [end[0] + Math.sin(t * 1.3) * 0.08, end[1] + Math.sin(t * 2.1) * 0.1, end[2]]; }
      all.position.set(...p); const jig = f < 1.05 && T !== null ? Math.sin(f * 40) * 0.05 * at(f, 0.28, 0.4) : 0; all.rotation.set(0, side, jig + (again ? Math.sin(t * 2.6) * 0.1 : T === null ? Math.sin(t * 0.9) * 0.05 : 0)); all.scale.set(1 + bump * 0.05 - empty * 0.04 * Math.sin(f * 50) * (f < 1.7 ? 1 : 0), 1 - bump * 0.07, thick); body.scale.setScalar(puffed); mouth.scale.setScalar(puffed * (1 + (empty > 0 && f < 1.75 ? 0.9 : 0))); mouth.position.set(0, -0.08 * puffed, 0.52 * puffed);
      const flat = puffed < 0.9 ? 0.86 : 1.04; spikes.scale.set(puffed * flat, puffed * flat, puffed); const quick = f > OUT && !again ? 46 : 17;
      fins.forEach(({ o, s }) => { o.position.x = 0.54 * s * puffed; o.rotation.y = Math.sin((T === null ? t * 0.5 : f) * quick) * 0.65 * s; o.rotation.z = (0.25 + (again && s > 0 ? 0.5 + Math.sin(t * 9) * 0.35 : 0)) * s; }); tail.position.z = -0.42 * puffed; tail.rotation.y = Math.sin(f * 38) * (f > OUT ? 0.6 : 0.15);
    },
  };
}
export const FRIENDS = { octopus, crab, turtle, puffer };
