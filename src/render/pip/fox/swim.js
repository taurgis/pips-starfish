/**
 * @file Cheering under water: he sinks onto the sand, pushes off, swims a small round before the
 * child and comes down on his front paws. He paddles as a dog does (docs/research/fox-motion.md): a leg
 * sweeps down and back stretched out and comes forward tucked in, and a hind paw goes nearly with the
 * front paw of the other side, a little after it. His back is level, his head up, his tail floats
 * behind him, and his paws row under his chest, never before his face. No Three.js here.
 */

import { ease } from './ease.js';
import { crouched, diving, pushing, sitting, standing, TAIL_FLY } from './poses.js';
import { mix, paw, spine, tail } from './sheet.js';

/** @typedef {import('./sheet.js').Sheet} Sheet */

/** `long`: seconds from his seat to his seat again; `every`: when he goes once more; `still`: the
 *  moment that shows it best, for calm motion; `sunk`: how far under where he floats the sand is. */
export const SWIM = Object.freeze({ long: 3.1, every: 5.6, still: 1.86, sunk: 0.071 });

/** Rounds of his legs in a second. */
const ROWS = 1.3;
/** How much later a hind paw goes than the front paw of the other side, in radians of a round. */
const AFTER = 0.7;
/** How far he swims to each side of where he sits, how far to the child and how high. */
const ROUND = Object.freeze({ side: 0.08, near: 0.1, up: 0.17 });
/** How far he is turned to the side at the start of his round and at the end. */
const ASIDE = 0.98;
const SIT = sitting();

const { cos, max, PI, sin } = Math;
/** 0 before `a`, 1 after `b`. */
const from = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => ease((t - a) / (b - a));

/** Where he heads for: to his right, round past the child to his left, and to the child again. */
const heading = (/** @type {number} */ t) => ASIDE * (-from(t, 0.3, 0.95) + 2 * from(t, 0.95, 2.25) - from(t, 2.2, 2.95));

/** Afloat, stretched out, his legs at `round` (1 is once about). */
function rowing(/** @type {number} */ round) {
  const s = standing();
  const wave = (/** @type {number} */ late) => sin(4 * PI * (round - late)) * 0.007;
  spine(s, [[0.268 + wave(0), -0.175], [0.3 + wave(0.05), -0.08], [0.318 + wave(0.1), 0.02], [0.378 + wave(0.13), 0.068], [0.54 + wave(0.16) * 0.5, 0.125]]);
  Object.assign(s, { ear: 0.12, hp: -0.04, elbow: 0.2, knee: 0.1, mouth: 0.75, tr: 1 });
  for (const [side, x, late] of /** @type {const} */ ([['L', 1, 0], ['R', -1, 0.5]])) {
    const a = 2 * PI * (round + late);
    // Back it pushes flat against the water, and forward it comes folded.
    const folded = max(0, -sin(a));
    paw(s, `f${side}`, 0.066 * x, 0.15 + 0.055 * folded - 0.025 * max(0, sin(a)), 0.085 + 0.1 * cos(a), 0.1 + 1.15 * folded, 0.1 + 0.9 * folded);
    const b = a + PI - AFTER;
    const drawn = max(0, -sin(b));
    paw(s, `h${side}`, 0.07 * x, 0.06 + 0.06 * drawn, -0.265 + 0.085 * cos(b), 0.35 - 0.75 * drawn, 1.15 - 0.5 * drawn);
  }
  tail(s, TAIL_FLY);
  return s;
}

/** His body `t` seconds into it, where that is from his seat, and how he leans into his round. */
export function swimming(/** @type {number} */ t) {
  const off = from(t, 0.42, 0.66);
  const down = from(t, 2.3, 2.72);
  let s = mix(SIT, crouched(), from(t, 0, 0.26));
  if (off > 0) s = mix(s, pushing(), off);
  if (t > 0.6) s = mix(s, rowing(ROWS * (t - 0.6)), from(t, 0.6, 1));
  if (down > 0) s = mix(s, diving(), down);
  if (t > 2.66) s = mix(s, crouched(), 0.6 * from(t, 2.66, 2.84));
  if (t > 2.8) s = mix(s, SIT, from(t, 2.8, SWIM.long));

  const turn = heading(t);
  const swing = (heading(t + 0.04) - heading(t - 0.04)) / 0.08;
  const swims = from(t, 0.6, 1) * (1 - down);
  // His tail comes after his turn, and his head leaves it to look at the child.
  for (let i = 1; i < 6; i++) s[`t${i}x`] -= swing * 0.0045 * i * i * swims;
  const bank = -0.17 * swing * swims;
  return Object.assign(s, {
    // As large as he sits, or his bubble would shrink.
    size: SIT.size, turn, bank, hw: -0.74 * turn, hr: s.hr - 0.75 * bank,
    gx: -ROUND.side * sin(PI * from(t, 0.55, 2.5)),
    gy: -SWIM.sunk * from(t, 0.02, 0.24) + (SWIM.sunk + ROUND.up) * from(t, 0.44, 1.25)
      - (SWIM.sunk + ROUND.up) * from(t, 1.95, 2.72) + SWIM.sunk * from(t, 2.75, SWIM.long),
    gz: ROUND.near * sin(PI * from(t, 0.6, 2.7)),
  });
}
