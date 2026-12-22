// Random boards with chosen ideas. Grid of 5 by 6, like the playable version.
import { segs, WHEEL, HW, PR, toSeg } from './rules.mjs';
export const rng = (seed) => { let s = seed * 7919 + 13; for (let i = 0; i < 5; i++) s = (s * 48271) % 2147483647; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; };
export const grid = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) grid.push([x - 2, y - 2.5]);
export const on = (p) => grid.findIndex((q) => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) < 0.01);
const DIRS = [[1, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, -1]];
/** o: { ideas:Set, n: pieces, extra: free holes, wood: share } */
export function make(R, o) {
  const has = (x) => o.ideas.has(x), pick = (a) => a[Math.floor(R() * a.length)]; const planks = []; let guard = 0; const shapes = has('hook') || has('wheel');
  while (planks.length < o.n && guard++ < 300) {
    const a = pick(grid); let pl; const want = has('hook') && !planks.some((p) => p.shape === 'hook') ? 'hook' : has('wheel') && !planks.some((p) => p.shape === 'wheel') ? 'wheel' : 'bar';
    if (want === 'wheel') { const holes = [a, [a[0] + 1, a[1]], [a[0] - 1, a[1]], [a[0], a[1] + 1], [a[0], a[1] - 1]]; if (holes.some((h) => on(h) < 0)) continue; pl = { shape: 'wheel', a, b: a, holes }; }
    else if (want === 'hook') { const h = pick([1, 2]) * pick([1, -1]), v = pick([1, 2]) * pick([1, -1]); if (Math.abs(h) + Math.abs(v) < 3) continue; const c = a, p = [a[0] + h, a[1]], q = [a[0], a[1] + v]; if (on(p) < 0 || on(q) < 0) continue; const holes = [c]; for (let k = 1; k <= Math.abs(h); k++) holes.push([a[0] + Math.sign(h) * k, a[1]]); for (let k = 1; k <= Math.abs(v); k++) holes.push([a[0], a[1] + Math.sign(v) * k]); pl = { shape: 'hook', a: p, c, b: q, holes }; }
    else { const d = pick(DIRS), n = pick(d[0] && d[1] ? [2, 3] : [2, 3, 3, 4]); const holes = Array.from({ length: n }, (_, k) => [a[0] + d[0] * k, a[1] + d[1] * k]); if (holes.some((h) => on(h) < 0)) continue; pl = { a, b: holes.at(-1), holes }; if (R() < 0.5) [pl.a, pl.b] = [pl.b, pl.a]; }
    if (planks.some((p) => p.holes.filter((h) => pl.holes.some((q) => q[0] === h[0] && q[1] === h[1])).length > 1)) continue;
    pl.kind = R() < (o.wood ?? 0.55) ? 'wood' : 'iron'; planks.push(pl); }
  if (planks.length < o.n) return null; const deep = !has('tide') && !has('drift');
  if (has('buoy')) { const bars = planks.filter((p) => !p.shape && p.holes.length > 1); if (!bars.length) return null; pick(bars).kind = 'buoy'; }
  const wood = planks.filter((p) => p.kind !== 'iron').length; if (o.n > 1 && (!wood || (wood === o.n && deep && !has('buoy')))) return null;
  if (has('bubble')) { const irons = planks.filter((p) => p.kind === 'iron'); if (!irons.length) return null; pick(irons).air = true; }
  const use = new Set(); for (const p of planks) { const mine = p.holes.map(on), need = Math.max(0, 2 - mine.filter((h) => use.has(h)).length); for (const h of mine.filter((h) => !use.has(h)).sort(() => R() - 0.5).slice(0, need)) use.add(h); }
  // a hole under a piece without a hole there is closed; a starfish may not stick through wood
  const clash = (h) => planks.some((p) => !p.holes.some((q) => q[0] === h[0] && q[1] === h[1]) && segs(p).some(([a, b, w]) => toSeg(h, a, b) - w < PR)); const pins = [...use]; if (pins.some((h) => clash(grid[h]))) return null;
  const bare = (h) => !planks.some((p) => segs(p).some(([a, b, w]) => toSeg(h, a, b) - w < PR + 0.02));
  const rest = grid.map((_, i) => i).filter((i) => !use.has(i)).sort(() => R() - 0.5); const list = [...pins, ...rest.slice(0, o.extra)]; let nextRest = rest.slice(o.extra);
  const lv = { holes: list.map((i) => grid[i]), pins: pins.map((_, i) => i), planks }; const P = pins.length, F = list.length;
  if (has('tide') || has('drift')) { lv.tide = true; if (R() < 0.4) lv.at = 0; } if (has('drift')) lv.drift = true; if (has('flow')) lv.flow = R() < 0.5 ? 0 : Math.PI;
  if (has('sleeper')) lv.asleep = [Math.floor(R() * P)]; if (has('baby')) lv.baby = [Math.floor(R() * P)]; if (has('pair')) { const c = []; for (let i = 0; i < P; i++) for (let j = i + 1; j < P; j++) if (Math.hypot(list && grid[pins[i]][0] - grid[pins[j]][0], grid[pins[i]][1] - grid[pins[j]][1]) <= 2.3) c.push([i, j]); if (!c.length) return null; lv.pair = pick(c); }
  if (has('anemone')) lv.anemone = [R() < 0.35 ? Math.floor(R() * P) : P + Math.floor(R() * (F - P))];
  const spare = () => { for (const h of nextRest) if (bare(grid[h])) { nextRest = nextRest.filter((x) => x !== h); lv.holes.push(grid[h]); return lv.holes.length - 1; } return -1; };
  if (has('crab')) { lv.crab = spare(); if (lv.crab < 0) return null; } if (has('block')) { lv.block = spare(); if (lv.block < 0) return null; } if (has('mussel')) { const h = spare(); if (h < 0) return null; lv.mussel = [h]; }
  if (has('urchin')) { lv.urchin = []; for (const h of nextRest) if (!clash(grid[h]) && lv.urchin.length < 1 + (R() < 0.4)) lv.urchin.push(grid[h]); if (!lv.urchin.length) return null; }
  if (has('bell')) { const c = nextRest.filter((h) => bare(grid[h])); if (!c.length) return null; lv.bell = grid[pick(c)]; }
  if (has('small')) { lv.small = [P + Math.floor(R() * (F - P))]; lv.tiny = [...new Set(Array.from({ length: 1 + Math.floor(R() * 3) }, () => Math.floor(R() * P)))]; }
  if (has('rescue')) lv.free = [Math.floor(R() * o.n)]; if (has('keep')) lv.keep = [Math.floor(R() * o.n)];
  const touch = (p, q) => p.holes.some((h) => q.holes.some((k) => Math.hypot(h[0] - k[0], h[1] - k[1]) < 0.75)); let cross = 0; planks.forEach((p, i) => { for (let j = 0; j < i; j++) if (touch(p, planks[j])) cross++; }); if (cross > o.n - 1 || cross < (o.n > 2 ? 1 : 0)) return null;
  const pts = planks.flatMap((p) => (p.shape === 'wheel' ? p.holes : p.holes)); const span = (k) => Math.max(...pts.map((h) => h[k])) - Math.min(...pts.map((h) => h[k])); if (span(0) < (o.n > 2 ? 3 : 2) || span(1) < 2) return null; return lv; }
