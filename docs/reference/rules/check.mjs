// node docs/reference/rules/check.mjs : plays the first ten levels and the four examples.
import * as R from './rules.mjs';
import { child } from './child.mjs';
import { EXAMPLES, FIRST } from './levels.mjs';

/** From the form of src/contracts.js to the older form that rules.mjs reads. */
export function old(level) {
  const planks = level.pieces.map((p) => ({ kind: p.kind, a: p.holes[0], b: p.holes[p.holes.length - 1], holes: p.holes, air: p.air }));
  return {
    holes: level.holes, pins: level.stars, planks,
    ...(level.moon ? { tide: [-9, 9], at: level.sea === 'ebb' ? 0 : 1 } : {}),
    ...(level.current ? { flow: level.current === 'right' ? 0 : Math.PI } : {}),
    ...(level.asleep ? { asleep: level.asleep } : {}),
    ...(level.guard ? { guard: { hole: level.guard.hole, plank: level.guard.piece } } : {}),
  };
}
const move = (state, m) => (m.moon ? { tide: true } : m.pop !== undefined ? m : { pin: state.pins.indexOf(m.from), hole: m.to });

/** A free hole that looks open through a piece's own hole and is closed: a child cannot read that. */
function almost(level, state) {
  return level.holes.some((q, h) => !state.pins.includes(h) && !R.open(level, state, h) && level.planks.some((pl, i) => state.planks[i]
    && pl.holes.some((x) => { const w = R.where(pl, state.planks[i], x); const d = Math.hypot(w[0] - q[0], w[1] - q[1]); return d > 0.09 && d < 0.4; })));
}

let bad = 0;
const must = (ok, name, text) => { if (!ok) { bad += 1; console.log('NOT', name, text); } };
for (const level of [...FIRST, ...EXAMPLES]) {
  const name = level.id ?? level.example;
  const lv = old(level);
  let state = R.start(lv);
  must(state.planks.every((p) => p && Math.abs(p[0]) < 1e-3), name, 'hangs still at the start');
  must(state.asleep.length === (level.asleep?.length ?? 0), name, 'nobody wakes by herself');
  for (const m of level.plan) {
    if (m.to !== undefined) must(state.pins.includes(m.from) && R.open(lv, state, m.to), name, 'its plan only uses open holes');
    state = R.act(lv, state, move(state, m)).state;
  }
  must(R.won(state), name, 'its plan wins');
  const all = R.solve(lv, undefined, { full: true });
  must(all.path.length === level.plan.length, name, 'its plan is a shortest way');
  // Level 6 has a few such positions, none within one move of the way. The guard's own move comes
  // last and leads nowhere new, so it does not stretch the way.
  const doubtful = all.nodes.filter((n) => almost(lv, n.s));
  const way = all.path.length - (level.guard ? 1 : 0);
  must(doubtful.length < all.states / 100 && doubtful.every((n) => n.n > way + 1), name, 'no hole that is almost open');
  if (level.moon) must(!R.solve(lv, undefined, { ban: 'tide' }), name, 'needs the moon');
  if (level.pieces.some((p) => p.air)) must(!R.solve(lv, undefined, { ban: 'pop' }), name, 'needs the bubble to pop');
  if (level.current) must(!R.solve({ ...lv, flow: undefined }), name, 'needs the current');
  console.log(name, '| moves', all.path.length, '| simulated child', child(all).moves, '| positions', all.states, '| hopeless', all.dead);
}
console.log(bad ? `${bad} problems` : 'all good');
process.exitCode = bad ? 1 : 0;
