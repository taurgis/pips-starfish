// The rules of Pip's Starfish. No pictures here: a program can play every level with this file.
// level: { holes: [[x,y]], pins: [hole], planks: [{ a, b, holes, kind: 'wood'|'iron', air? }], tide?: [low, high], at?: 0|1, water?: y, flow?: angle, asleep?: [pin], guard?: { hole, plank } }
export const HW = 0.34; // half the width of a plank
export const PR = 0.2; // how thick a starfish's foot is
const EPS = 0.09; const DOWN = -Math.PI / 2;
const rot = ([x, y], a) => { const c = Math.cos(a); const s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
export const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
export const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < EPS;
function toSeg(p, a, b) {
  const dx = b[0] - a[0]; const dy = b[1] - a[1]; const l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
export const mid = (pl) => [(pl.a[0] + pl.b[0]) / 2, (pl.a[1] + pl.b[1]) / 2];
/** Where a point of the plank is now. A pose is [angle, x, y] with x,y the place of the plank's a-end. */
export const where = (pl, pose, p) => { const r = rot([p[0] - pl.a[0], p[1] - pl.a[1]], pose[0]); return [r[0] + pose[1], r[1] + pose[2]]; };
const about = (pose, P, d) => { const r = rot([pose[1] - P[0], pose[2] - P[1]], d); return [pose[0] + d, r[0] + P[0], r[1] + P[1]]; };

/** How high the water stands. Without a tide everything is under water. */
export const water = (lv, s) => (lv.tide ? lv.tide[s.tide] : lv.water ?? 99);
/** Does this plank float when it hangs from P? Wood does, and iron with a bubble, but only under water. */
export const floats = (lv, s, i, P) => (lv.planks[i].kind === 'wood' || s.air[i]) && P[1] < water(lv, s);
/** Which way a loose plank wants to point. */
export const want = (lv, s, i, P) => (floats(lv, s, i, P) ? lv.flow ?? -DOWN : DOWN);

export function start(lv) {
  const s = { pins: lv.pins.slice(), planks: lv.planks.map((p) => [0, ...p.a]), air: lv.planks.map((p) => !!p.air), tide: lv.at ?? (lv.tide ? 1 : 0), asleep: (lv.asleep ?? []).slice() };
  return settle(lv, s).state;
}
/** Which holes with a starfish go through this plank. */
export function held(lv, s, i) {
  const pl = lv.planks[i]; const pose = s.planks[i]; if (!pose) return [];
  const holes = pl.holes.map((h) => where(pl, pose, h));
  return s.pins.filter((h) => holes.some((q) => same(q, lv.holes[h])));
}
const memo = new WeakMap(); const store = (lv) => memo.get(lv) ?? memo.set(lv, { swing: new Map(), cover: new Map() }).get(lv);
const say = (pose) => `${Math.round(pose[0] * 1e3)},${Math.round(pose[1] * 1e3)},${Math.round(pose[2] * 1e3)}`;
/** One plank with one starfish turns about it until it hangs or floats still, or rests against a starfish. */
function swing(lv, s, i) {
  const m = store(lv).swing; const k = `${i}|${say(s.planks[i])}|${s.pins.slice().sort((a, b) => a - b)}|${s.air[i] ? 1 : 0}${s.tide}`;
  return m.get(k) ?? m.set(k, turn(lv, s, i)).get(k);
}
function turn(lv, s, i) {
  const pl = lv.planks[i]; const pose = s.planks[i]; const on = held(lv, s, i);
  if (!on.length) return { pose: null };
  if (on.length > 1) return { pose };
  const P = lv.holes[on[0]]; const c = where(pl, pose, mid(pl)); const r = [c[0] - P[0], c[1] - P[1]];
  if (Math.hypot(...r) < 0.05) return { pose };
  let left = wrap(want(lv, s, i, P) - Math.atan2(r[1], r[0])); if (Math.abs(left) < 1e-3) return { pose };
  if (Math.abs(Math.abs(left) - Math.PI) < 1e-3) left = Math.PI; // standing on its head: always the same side
  const others = s.pins.filter((h) => h !== on[0]);
  const L = (q) => Math.hypot(q[0] - P[0], q[1] - P[1]); const far = Math.max(L(where(pl, pose, pl.a)), L(where(pl, pose, pl.b))) + HW + PR;
  const near = others.filter((h) => L(lv.holes[h]) < far);
  const gap = (po) => near.map((h) => toSeg(lv.holes[h], [po[1], po[2]], where(pl, po, pl.b)));
  const dir = Math.sign(left); let done = 0; let was = gap(pose); const total = Math.abs(left); const STEP = 0.03;
  const hits = (g) => g.findIndex((x, k) => x < HW + PR - 1e-4 && x < was[k] - 1e-6);
  while (done < total) {
    const d = Math.min(STEP, total - done); const g = gap(about(pose, P, dir * (done + d)));
    if (hits(g) >= 0) {
      let lo = 0; let hi = d; let k = hits(g);
      for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; const h = hits(gap(about(pose, P, dir * (done + m)))); if (h >= 0) { hi = m; k = h; } else lo = m; }
      return { pose: about(pose, P, dir * (done + lo)), bump: near[k] };
    }
    done += d; was = g;
  }
  return { pose: about(pose, P, left) };
}
export function settle(lv, s) {
  const r = s.planks.map((p, i) => (p ? swing(lv, s, i) : { pose: null }));
  const woken = s.asleep.filter((p) => r.some((x) => x.bump === s.pins[p]));
  return { state: { ...s, planks: r.map((x) => x.pose), asleep: woken.length ? s.asleep.filter((p) => !woken.includes(p)) : s.asleep }, freed: s.planks.flatMap((p, i) => (p && !r[i].pose ? [i] : [])), woken };
}
/** Can a starfish go in here? Not when a plank lies over it, unless a hole of that plank is right there. */
export function open(lv, s, h) {
  if (s.pins.includes(h)) return false;
  const q = lv.holes[h]; const m = store(lv).cover;
  return lv.planks.every((pl, i) => {
    const po = s.planks[i]; if (!po) return true;
    const k = `${i}|${h}|${say(po)}`; return m.get(k) ?? m.set(k, clear(pl, po, q)).get(k);
  });
}
function clear(pl, po, q) {
    if (toSeg(q, [po[1], po[2]], where(pl, po, pl.b)) >= HW + PR - 0.005) return true;
    return pl.holes.some((x) => same(where(pl, po, x), q));
}
export const won = (s) => s.planks.every((p) => !p);
/** A move is { pin, hole }, { tide: true } or { pop: plank }. */
export function act(lv, s, m) {
  if (m.tide) return settle(lv, { ...s, tide: 1 - s.tide });
  if (m.pop !== undefined) return settle(lv, { ...s, air: s.air.map((a, i) => a && i !== m.pop) });
  const pins = s.pins.slice(); pins[m.pin] = m.hole; return settle(lv, { ...s, pins });
}
export function* moves(lv, s) {
  const free = lv.holes.map((_, h) => h).filter((h) => open(lv, s, h));
  // The guard stays in her hole while a plank other than hers is there.
  const waits = lv.guard && s.planks.some((pl, i) => pl && i !== lv.guard.plank);
  for (let p = 0; p < s.pins.length; p++) if (!s.asleep.includes(p) && !(waits && s.pins[p] === lv.guard.hole)) for (const h of free) yield { pin: p, hole: h };
  if (lv.tide) yield { tide: true };
  for (let i = 0; i < s.air.length; i++) if (s.air[i] && s.planks[i]) yield { pop: i };
}
export const key = (s) => `${s.pins.map((h, p) => (s.asleep.includes(p) ? `z${h}` : h)).sort().join()}|${s.planks.map((p, i) => (p ? p.map((v, k) => Math.round((k ? v : wrap(v)) * 40) || 0) + (s.air[i] ? 'o' : '') : '-')).join(';')}|${s.tide}`;
/** Shortest way to the end, or null when there is none. `{ full }` looks at everything, to count the dead ends. `ban` leaves out a sort of move. */
export function solve(lv, from = start(lv), { full = false, cap = 60000, ban = null } = {}) {
  const seen = new Map([[key(from), { s: from, prev: null, m: null, n: 0, back: [], out: [] }]]); const queue = [...seen.values()]; let goal = null;
  for (let q = 0; q < queue.length; q++) {
    const at = queue[q];
    if (won(at.s)) { goal ||= at; if (!full) break; continue; }
    if (queue.length > cap) return full ? null : { cap: true };
    for (const m of moves(lv, at.s)) {
      if (ban && m[ban] !== undefined) continue;
      const { state } = act(lv, at.s, m); const k = key(state); let node = seen.get(k);
      if (!node) { node = { s: state, prev: at, m, n: at.n + 1, back: [], out: [] }; seen.set(k, node); queue.push(node); }
      if (full) { node.back.push(at); at.out.push([m, node]); }
    }
  }
  if (!goal) return null;
  const path = []; for (let x = goal; x.prev; x = x.prev) path.unshift(x.m);
  if (!full) return { path };
  const alive = new Set(queue.filter((x) => won(x.s))); for (const x of alive) for (const y of x.back) alive.add(y);
  return { path, states: queue.length, dead: queue.length - alive.size, nodes: queue, alive };
}
