// A make-believe child: takes a piece off when it can, else tries something it has not tried here, and steps back when Pip says it is stuck.
import { won } from './rules.mjs';
export function child(full, runs = 60, seed = 7) {
  let r = seed; const R = () => { r = (r * 48271) % 2147483647; return r / 2147483647; }; let moves = 0; let stuck = 0; let gaveUp = 0;
  const left = (n) => n.s.planks.filter(Boolean).length;
  for (let k = 0; k < runs; k++) {
    let at = full.nodes[0]; const tried = new Map(); let m = 0;
    for (; m < 150 && !won(at.s); m++) {
      const seen = tried.get(at) ?? tried.set(at, new Set()).get(at);
      let list = at.out.filter(([, n]) => n !== at && !seen.has(n)); if (!list.length) list = at.out.filter(([, n]) => n !== at && full.alive.has(n)); if (!list.length) break;
      const good = list.filter(([, n]) => left(n) < left(at)); const from = good.length && R() < 0.85 ? good : list;
      const next = from[Math.floor(R() * from.length)][1]; seen.add(next);
      if (!full.alive.has(next)) { stuck++; continue; } at = next;
    }
    moves += m; if (!won(at.s)) gaveUp++;
  }
  return { moves: +(moves / runs).toFixed(1), stuck: +(stuck / runs).toFixed(1), gaveUp };
}
