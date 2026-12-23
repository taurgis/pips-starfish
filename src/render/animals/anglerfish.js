/**
 * @file The anglerfish, a chubby and friendly one. Like a real one it is in no
 * hurry: it hangs still or drifts, rows a little with its small fins, and wags
 * the little light on the rod above its nose. To catch up with that light it
 * gives a few quick beats of its tail.
 */

import { Vector3 } from 'three';
import { INK } from '../../shared/colors.js';
import { ring } from '../engine/geo.js';
import { arch, blink, ease, FLAT, lag, mix, route, span } from './motion.js';
import { ball, both, eyes, form, lighter, limb } from './parts.js';
import { layChain } from './ribbon.js';

const SKIN = '#8b6cc6';
const BELLY = '#c3a9e8';
const FIN = '#6f53ab';
const GLOW = '#fff36b';
const OUT = 2;
const DARTS = 4;
const LONG = 4.6;
const BIG = 1.2;
const BONES = 9;
/** From its middle down to its belly, at size 1. */
const BELLY_DOWN = 0.545;
/** Where the rod starts, and where the light hangs at rest. */
const ROOT = [0, 0.46, 0.24];
const TIP = [0, 0.74, 0.68];

const SIDES = [1, -1];
const fin = (s) => `fin${s > 0 ? 'R' : 'L'}`;
const spare = new Vector3();

/** A place on its body, seen from the board. */
function on(bone, [x, y, z]) {
  const { position, scale, quaternion } = bone.all;
  return spare.set(x, y, z).multiply(scale).applyQuaternion(quaternion).add(position).toArray();
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const end = [0.35 - x, 0.6 - y, 2];
  const way = route([[0, 0, 1.45], [0.7 - x * 0.7, 0.2 - y * 0.4, 1.8], [0.9 - x, 1.2 - y, 2], [-0.7 - x, 1.45 - y, 2], [-1 - x, 0.45 - y, 2], end]);
  const along = (f) => mix(span(f, OUT, DARTS), ease(span(f, OUT, DARTS)), 0.7);

  /** How far it turns aside to where it drifts. */
  function aside(f) {
    if (f <= OUT || f >= DARTS) return 0;
    const { d } = way(along(f));
    return d[0] / (Math.hypot(d[0], d[1], d[2]) || 1);
  }

  function place(bone, position, size, thick, turn, roll, wide = 1) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.rotation.set(0, turn, roll);
    bone.all.scale.set(size * wide, size, size * thick);
  }

  /** `beat` of the tail and `row` of the small fins, both as a phase. */
  function fins(bone, { beat, hard, row, spread = 0.3, sway }) {
    bone.tail.rotation.y = Math.sin(beat) * hard;
    for (const s of SIDES) bone[fin(s)].rotation.set(Math.sin(row * 0.5) * 0.15 * sway, Math.sin(row) * 0.55 * s * sway, -spread * s);
  }

  /**
   * The rod and its light. `reach` how far it is stuck out ahead (and a little
   * aside, or seen from the front it would not move), `wag` to the sides, `lift`
   * thrown up.
   */
  function lure(bone, { reach = 0, wag = 0, lift = 0, t, sway, thick }) {
    const tip = [
      TIP[0] + wag * 0.3 + reach * 0.62,
      TIP[1] + lift * 0.3 - reach * 0.34 + Math.abs(wag) * -0.06 + Math.sin(t * 2.1) * 0.035 * sway,
      TIP[2] + reach * 0.5,
    ];
    const a = on(bone, ROOT);
    const b = on(bone, [wag * 0.05 + reach * 0.25, 1.08 + lift * 0.2, 0.3 + reach * 0.2]);
    const c = on(bone, tip);
    for (const p of [a, b, c]) p[2] = Math.max(p[2], 0);
    layChain(bone, 'rod', BONES, (s) => {
      const m = 1 - s;
      return [0, 1, 2].map((i) => m * m * a[i] + 2 * m * s * b[i] + s * s * c[i]);
    }, () => [bone.all.scale.y, thick]);
    bone.bulb.position.set(c[0], c[1], c[2] + 0.01);
    bone.bulb.scale.set(bone.all.scale.y, bone.all.scale.y, bone.all.scale.y * thick);
    bone.shine.rotation.z = t * 0.9 * sway;
    bone.shine.scale.setScalar(1 + (0.5 + 0.5 * Math.sin(t * 3.7)) * 0.3 * sway);
  }

  /** Its eyes follow the light. */
  function gaze(bone, wag, lift) {
    bone.eyes.position.x += wag * 0.045;
    bone.eyes.position.y += lift * 0.035;
  }

  function free(bone, { f, t, sway }) {
    const reach = ease(span(f, 0.15, 0.6)) * (1 - ease(span(f, OUT - 0.3, OUT + 0.3)));
    const follow = ease(span(f, 0.9, OUT));
    const size = mix(1, BIG, ease(span(f, 1.7, 3)));
    const thick = mix(FLAT, 1, ease(span(f, 0.8, 1.7)));
    // A snug fit: it wriggles hard, twice, and then it is through.
    const wriggle = span(f, 1, 1.15) * (1 - span(f, OUT - 0.1, OUT + 0.1));
    const squeeze = arch(f, 1.2, 1.65) * 0.5 + arch(f, 1.65, 2.05);
    const dart = arch(f, DARTS, DARTS + 0.45);
    const settled = ease(span(f, DARTS, LONG));
    let position = [0, -0.1 + follow * 0.1, 0.03 + follow * 1.42 - arch(f, 1.55, 1.75) * 0.14];
    if (f > OUT) {
      const there = way(along(f)).p;
      const joined = ease(span(f, OUT, OUT + 0.4));
      position = [mix(position[0], there[0], joined), mix(position[1], there[1], joined), mix(position[2], there[2], joined)];
    }
    position[1] += Math.sin(t * 1.1) * 0.07 * sway * settled + dart * 0.3;
    // It comes forward as it gets round: its tail never goes back through the glass.
    position[2] = Math.max(position[2], size * thick - 0.08);
    const turn = lag(aside, f, 0.5) * 1.15 + Math.sin(f * 24) * 0.3 * wriggle + Math.sin(t * 0.6) * 0.16 * sway * settled;
    place(
      bone, position, size, thick, turn, Math.sin(f * 24 + 1.5) * 0.12 * wriggle + Math.sin(t * 0.9) * 0.05 * sway,
      1 - squeeze * 0.12,
    );
    const drift = span(f, OUT, OUT + 0.3) * (1 - span(f, DARTS - 0.2, DARTS));
    const quick = span(f, 0.9, 1.1) * (1 - span(f, OUT, OUT + 0.2)) + arch(f, DARTS - 0.1, DARTS + 0.5);
    fins(bone, {
      beat: t * 2.2 + Math.min(f, OUT) * 14 + span(f, OUT, LONG) * 16,
      hard: (0.14 + drift * 0.18) * sway + Math.min(1, quick) * 0.6,
      row: t * 5 + Math.min(f, LONG) * 4,
      spread: 0.3 + wriggle * 0.4,
      sway,
    });
    // It waves the light: once to say hello, and twice when it has arrived.
    const hello = span(f, 0.35, 0.5) * (1 - span(f, 0.9, 1.05));
    const again = span(f, DARTS + 0.1, DARTS + 0.3) * (1 - span(f, LONG - 0.15, LONG + 0.2));
    const wag = Math.sin(f * 13) * (hello + again * 0.8) + Math.sin(t * 1.6) * 0.3 * sway * (1 - hello - again * 0.8);
    lure(bone, { reach, wag, lift: dart, t, sway, thick });
    gaze(bone, wag + reach, dart - reach);
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);
    bone.jaw.position.y -= (0.5 + 0.5 * Math.sin(t * 1.7)) * 0.025 * sway + dart * 0.07;
  }

  /** It rests on its stone, propped on its fins, and fishes. */
  function sit(bone, { t, sway }) {
    place(bone, [0, ground + BELLY_DOWN * BIG + Math.sin(t * 1.2) * 0.012 * sway, 0], BIG, 1, -0.45 + Math.sin(t * 0.4) * 0.12 * sway, 0);
    const wag = Math.sin(t * 1.9) * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.7))) * sway;
    fins(bone, { beat: t * 1.6, hard: 0.1 * sway, row: 0, spread: 0.85, sway });
    lure(bone, { wag, t, sway, thick: 1 });
    gaze(bone, wag, 0);
    bone.eyes.scale.y = blink(t);
    bone.jaw.position.y -= (0.5 + 0.5 * Math.sin(t * 1.4)) * 0.025 * sway;
  }

  /** A slow drift round the pool, its light ahead of it. */
  function swim(bone, { t, sway }) {
    const a = t * 0.3;
    const position = [Math.sin(a) * 1.3 * sway, Math.sin(a * 2.3) * 0.3 * sway, Math.cos(a) * 0.25];
    place(bone, position, BIG, 1, Math.cos(a) * 1.1 * sway, Math.sin(t * 1.3) * 0.05 * sway);
    const wag = Math.sin(t * 1.5) * 0.6 * sway;
    fins(bone, { beat: t * 3.4, hard: 0.3 * sway, row: t * 5, sway });
    lure(bone, { reach: 0.2, wag, t, sway, thick: 1 });
    gaze(bone, wag, 0);
    bone.eyes.scale.y = blink(t);
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** @type {import('./rig.js').Kind} */
export const anglerfish = {
  long: LONG,
  back: -0.056,
  fit: [0.95, 0, -0.06],
  sounds: [[0.45, 'grip'], [1.25, 'bump'], [1.65, 'bump'], [OUT, 'out'], [2.6, 'flap'], [DARTS, 'push']],
  *shape(detail) {
    const face = eyes(detail, 0.21, 0, 0, 0.15, 0.025);
    const round = [ball(detail, [0, 0, -0.14], [0.05, 0.18, 0.17], SKIN), ball(detail, [0, 0, -0.34], [0.045, 0.27, 0.17], FIN)];
    const paddle = (s) => ({
      name: fin(s),
      in: 'all',
      at: [0.56 * s, -0.14, 0.02],
      shapes: [ball(detail, [0.13 * s, -0.02, 0], [0.17, 0.12, 0.05], FIN, { rot: [0, 0, -0.3 * s] })],
    });
    yield;
    const rod = limb({ length: 1, rings: [10, 14, 18][detail.level], sides: [4, 5, 7][detail.level], radius: (s) => 0.042 * (1 - 0.45 * s), colour: (s, angle, out) => out.set(FIN) });
    yield;
    const sparks = Array.from({ length: 6 }, (_, k) => {
      const angle = (k / 6) * Math.PI * 2;
      return ball(detail, [Math.cos(angle) * 0.22, Math.sin(angle) * 0.22, 0], [0.032, 0.028, 0.02], '#fffbc2', { size: 'tiny' });
    });
    return {
      parts: [
        {
          name: 'all',
          at: [0, 0, 0],
          shapes: [form(detail, [0, 0, 0], [0.62, 0.55, 0.5], SKIN)],
          details: [
            form(detail, [0, -0.19, 0.17], [0.46, 0.32, 0.37], BELLY),
            ...both((s) => ball(detail, [0.42 * s, -0.07, 0.39], [0.08, 0.052, 0.035], '#ff9ac6', { size: 'small' })),
            ...[[0.34, 0.36, 0.25], [-0.44, 0.2, 0.25], [-0.27, 0.43, 0.2]].map((c) => ball(detail, c, [0.055, 0.045, 0.04], lighter(SKIN, 0.25), { size: 'tiny' })),
            // A wide smile above a lip that sticks out, and not a tooth in sight.
            ring({ c: [0, -0.08, 0.575], radius: 0.2, tube: 0.026, rot: [0.3, 0, Math.PI], seg: [detail.ring[0], detail.ring[1] + 3], arc: Math.PI }, INK, 0),
          ],
        },
        { name: 'jaw', in: 'all', at: [0, -0.34, 0.37], shapes: [ball(detail, [0, 0, 0], [0.27, 0.085, 0.14], lighter(SKIN, 0.2))] },
        { name: 'eyes', in: 'all', at: [0, 0.14, 0.45], shapes: face.shapes, details: face.details },
        { name: 'tail', in: 'all', at: [0, 0, -0.45], shapes: round },
        ...SIDES.map(paddle),
        { name: 'dorsal', in: 'all', at: [0, 0.5, -0.18], shapes: [ball(detail, [0, 0.07, -0.03], [0.04, 0.13, 0.16], FIN)] },
        { name: 'bulb', at: [0, 0, 0], shapes: [ball(detail, [0, 0, 0], [0.14, 0.14, 0.11], GLOW, { size: 'mid' })], details: [ball(detail, [0.04, 0.05, 0.095], [0.045, 0.045, 0.028], '#ffffff', { size: 'tiny' })] },
        { name: 'shine', in: 'bulb', at: [0, 0, 0], details: sparks },
      ],
      chains: [{ name: 'rod', bones: BONES, length: 1, shapes: [rod] }],
    };
  },
  moves,
};
