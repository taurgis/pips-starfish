// The rules of the playable version with the tried-out ideas added. No pictures here.
// level: { holes, pins:[hole], planks:[{ kind:'wood'|'iron'|'buoy', shape?:'bar'|'hook'|'wheel', a, b, c?, holes, air? }],
//  tide?:bool, at?, flow?:angle, drift?:bool, asleep?:[pin], baby?:[pin], pair?:[pin,pin], crab?:hole, block?:hole, urchin?:[[x,y]], anemone?:[hole], mussel?:[hole], free?:[plank], keep?:[plank] }
export const HW = 0.34, PR = 0.2, NEAR = 2.3; const EPS = 0.09, UP = Math.PI / 2, DOWN = -UP;
const hyp = Math.hypot; const rot = ([x, y], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
export const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); return a < 0 ? a + Math.PI : a - Math.PI; };
export const same = (a, b) => hyp(a[0] - b[0], a[1] - b[1]) < EPS;
export function toSeg(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return hyp(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
export const WHEEL = 1.0;
/** The body as lines with a thickness: a bar is one, a hook two, a wheel is one fat point. */
export const segs = (pl) => pl._s ??= pl.shape === 'hook' ? [[pl.a, pl.c, HW], [pl.c, pl.b, HW]] : pl.shape === 'wheel' ? [[pl.a, pl.a, WHEEL + HW]] : [[pl.a, pl.b, HW]];
export const mid = (pl) => { if (pl._m) return pl._m; if (pl.shape === 'wheel') return pl._m = pl.a; let W = 0, x = 0, y = 0; for (const [p, q] of segs(pl)) { const w = hyp(p[0] - q[0], p[1] - q[1]); W += w; x += w * (p[0] + q[0]) / 2; y += w * (p[1] + q[1]) / 2; } return pl._m = [x / W, y / W]; };
export const where = (pl, pose, p) => { const r = rot([p[0] - pl.a[0], p[1] - pl.a[1]], pose[0]); return [r[0] + pose[1], r[1] + pose[2]]; };
const about = (pose, P, d) => { const r = rot([pose[1] - P[0], pose[2] - P[1]], d); return [pose[0] + d, r[0] + P[0], r[1] + P[1]]; };
const wet = (lv, s) => !lv.tide || lv.drift || s.tide === 1;
export function start(lv) { const s = { pins: lv.pins.slice(), planks: lv.planks.map((p) => [0, ...p.a]), air: lv.planks.map((p) => !!p.air), tide: lv.at ?? 1, asleep: (lv.asleep ?? []).slice(), crab: lv.crab ?? lv.block ?? -1, shut: (lv.mussel ?? []).slice(), rung: !lv.bell }; return settle(lv, s).state; }
const pegs = (lv, s) => (lv.crab !== undefined ? [...s.pins, s.crab] : s.pins);
export function held(lv, s, i) { const pl = lv.planks[i], pose = s.planks[i]; if (!pose) return []; const H = pl.holes.map((h) => where(pl, pose, h)); return pegs(lv, s).filter((h) => H.some((q) => same(q, lv.holes[h]))); }
const memo = new WeakMap(); const store = (lv) => { let m = memo.get(lv); if (!m) memo.set(lv, m = { swing: new Map(), cover: new Map() }); return m; };
const say = (p) => `${Math.round(p[0] * 1e3)},${Math.round(p[1] * 1e3)},${Math.round(p[2] * 1e3)}`;
function swing(lv, s, i) { const m = store(lv).swing; const k = `${i}|${say(s.planks[i])}|${pegs(lv, s).slice().sort((a, b) => a - b)}|${s.air[i] ? 1 : 0}${s.tide}|${s.shut}`; let v = m.get(k); if (!v) m.set(k, v = turn(lv, s, i)); return v; }
/** Angle the piece still has to turn. */
export function togo(lv, s, i, pose, P) { const pl = lv.planks[i]; const under = wet(lv, s); const flood = lv.drift ? (s.tide ? 0 : Math.PI) : lv.flow ?? UP;
  if (pl.kind === 'buoy' && under) { const r = rot([pl.a[0] - pl.b[0], pl.a[1] - pl.b[1]], pose[0]); return wrap(flood - Math.atan2(r[1], r[0])); }
  const c = where(pl, pose, mid(pl)), r = [c[0] - P[0], c[1] - P[1]]; if (hyp(...r) < 0.05) return 0; return wrap(((pl.kind === 'wood' || s.air[i]) && under ? flood : DOWN) - Math.atan2(r[1], r[0])); }
function turn(lv, s, i) {
  const pl = lv.planks[i], pose = s.planks[i], on = held(lv, s, i); if (!on.length) return { pose: null }; if (on.length > 1) return { pose };
  const P = lv.holes[on[0]]; let left = togo(lv, s, i, pose, P); if (Math.abs(left) < 1e-3) return { pose }; if (Math.abs(Math.abs(left) - Math.PI) < 1e-3) left = Math.PI;
  const S = segs(pl); const L = (q) => hyp(q[0] - P[0], q[1] - P[1]); let far = 0; for (const [p, q, w] of S) far = Math.max(far, L(where(pl, pose, p)) + w + PR, L(where(pl, pose, q)) + w + PR);
  const near = [...pegs(lv, s).filter((h) => h !== on[0]).map((h) => [lv.holes[h], h]), ...s.shut.map((h) => [lv.holes[h], h]), ...(lv.urchin ?? []).map((q) => [q, -1]), ...(lv.bell ? [[lv.bell, -2]] : [])].filter(([q]) => L(q) < far);
  const gap = (po) => near.map(([h]) => { let g = 9; for (const [p, q, w] of S) g = Math.min(g, toSeg(h, where(pl, po, p), where(pl, po, q)) - w); return g; });
  const dir = Math.sign(left), total = Math.abs(left), STEP = 0.03; let done = 0, was = gap(pose); const hits = (g) => g.findIndex((x, k) => x < PR - 1e-4 && x < was[k] - 1e-6);
  while (done < total) { const d = Math.min(STEP, total - done), g = gap(about(pose, P, dir * (done + d)));
    if (hits(g) >= 0) { let lo = 0, hi = d, k = hits(g); for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2, h = hits(gap(about(pose, P, dir * (done + m)))); if (h >= 0) { hi = m; k = h; } else lo = m; } return { pose: about(pose, P, dir * (done + lo)), bump: near[k][1] }; }
    done += d; was = g; }
  return { pose: about(pose, P, left) }; }
export function settle(lv, s) { const s0 = s; let freed = []; for (let guard = 0; guard < 6; guard++) {
    const r = s.planks.map((p, i) => (p ? swing(lv, s, i) : { pose: null })); freed = freed.concat(s.planks.flatMap((p, i) => (p && !r[i].pose ? [i] : [])));
    const asleep = s.asleep.filter((p) => !r.some((x) => x.bump === s.pins[p])); const shut = s.shut.filter((h) => !r.some((x) => x.bump === h)); const again = shut.length < s.shut.length;
    s = { ...s, planks: r.map((x) => x.pose), asleep, shut, rung: s.rung || r.some((x) => x.bump === -2) }; if (!again) break; }
  return { state: s, freed, woken: s0.asleep.filter((p) => !s.asleep.includes(p)), rang: s.rung && !s0.rung, opened: s0.shut.filter((h) => !s.shut.includes(h)) }; }
function covered(lv, s, h) { const q = lv.holes[h], m = store(lv).cover; for (let i = 0; i < lv.planks.length; i++) { const po = s.planks[i]; if (!po) continue; const k = `${i}|${h}|${say(po)}`; let v = m.get(k); if (v === undefined) { const pl = lv.planks[i]; let g = 9; for (const [a, b, w] of segs(pl)) g = Math.min(g, toSeg(q, where(pl, po, a), where(pl, po, b)) - w); v = !(g >= PR - 0.005 || pl.holes.some((x) => same(where(pl, po, x), q))); m.set(k, v); } if (v) return true; } return false; }
export const dry = (lv, s) => lv.tide && !lv.drift && s.tide === 0;
export function open(lv, s, h) { if (s.pins.includes(h) || s.crab === h || s.shut.includes(h)) return false; if (lv.anemone?.includes(h) && dry(lv, s)) return false; return !covered(lv, s, h); }
export const won = (lv, s) => s.rung && (lv.free ? lv.free.every((i) => !s.planks[i]) : s.planks.every((p, i) => (lv.keep?.includes(i) ? p : !p)));
export const lost = (lv, s) => !!lv.keep && lv.keep.some((i) => !s.planks[i]);
export function act(lv, s, m) { if (m.tide) return settle(lv, { ...s, tide: 1 - s.tide }); if (m.pop !== undefined) return settle(lv, { ...s, air: s.air.map((a, i) => a && i !== m.pop) });
  const pins = s.pins.slice(), from = pins[m.pin]; pins[m.pin] = m.hole; if (lv.crab !== undefined) return settle(lv, { ...s, pins, crab: from }); const r = settle(lv, { ...s, pins }); if (lv.block !== undefined && !covered(lv, r.state, from)) { r.state.crab = from; r.walked = true; } return r; }
export function moves(lv, s) { const out = []; const free = lv.holes.map((_, h) => h).filter((h) => open(lv, s, h)); const D = (a, b) => hyp(lv.holes[a][0] - lv.holes[b][0], lv.holes[a][1] - lv.holes[b][1]);
  for (let p = 0; p < s.pins.length; p++) { if (s.asleep.includes(p)) continue; if (lv.anemone?.includes(s.pins[p]) && dry(lv, s)) continue; for (const h of free) { if (lv.baby?.includes(p) && D(s.pins[p], h) > NEAR) continue; if (lv.small?.includes(h) && !lv.tiny.includes(p)) continue; if (lv.pair?.includes(p)) { const o = lv.pair[0] === p ? lv.pair[1] : lv.pair[0]; if (D(s.pins[o], h) > NEAR) continue; } out.push({ pin: p, hole: h }); } }
  if (lv.tide) out.push({ tide: true }); s.air.forEach((a, i) => { if (a && s.planks[i]) out.push({ pop: i }); }); return out; }
const special = (lv, p) => (lv.tiny?.includes(p) ? 't' : lv.baby?.includes(p) ? 'b' : lv.pair?.includes(p) ? 'p' : '');
export const key = (lv, s) => `${s.pins.map((h, p) => (s.asleep.includes(p) ? 'z' : '') + special(lv, p) + h).sort().join()}|${s.planks.map((p, i) => (p ? `${Math.round(wrap(p[0]) * 40) || 0},${Math.round(p[1] * 40) || 0},${Math.round(p[2] * 40) || 0}${s.air[i] ? 'o' : ''}` : '-')).join(';')}|${s.tide}|${s.crab}|${s.shut}|${s.rung ? 1 : 0}`;
export const water = (lv, s) => (wet(lv, s) ? 99 : -99);
/** Does this piece go up when it comes loose? */
export const rises = (lv, s, i) => wet(lv, s) && (lv.planks[i].kind !== 'iron' || s.air[i]);
export const solve = (lv, from) => { const r = search(lv, { from: from ?? start(lv), cap: 60000 }); return r?.cap ? null : r; };
export function search(lv, { full = false, cap = 9000, ban = null, from = start(lv) } = {}) {
  const seen = new Map([[key(lv, from), { s: from, prev: null, m: null, n: 0, back: [], out: [] }]]), queue = [...seen.values()]; let goal = null;
  for (let q = 0; q < queue.length; q++) { const at = queue[q]; if (won(lv, at.s)) { goal ||= at; if (!full) break; continue; } if (lost(lv, at.s)) continue; if (queue.length > cap) return { cap: true };
    for (const m of moves(lv, at.s)) { if (ban && m[ban] !== undefined) continue; const { state, freed } = act(lv, at.s, m), k = key(lv, state); let node = seen.get(k); if (!node) { node = { s: state, prev: at, m, n: at.n + 1, back: [], out: [] }; seen.set(k, node); queue.push(node); } if (full && node !== at) { node.back.push(at); at.out.push([m, node, freed.length]); } } }
  if (!goal) return null; const path = []; for (let x = goal; x.prev; x = x.prev) path.unshift(x.m); if (!full) return { path, n: path.length };
  const alive = new Set(queue.filter((x) => won(lv, x.s))); for (const x of alive) for (const y of x.back) alive.add(y); return { path, n: path.length, states: queue.length, dead: queue.length - alive.size, nodes: queue, alive }; }
