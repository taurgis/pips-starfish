/**
 * @file The crab. It hooks its claws over the rim one after the other, heaves
 * itself out, drops to the sand and runs sideways, as crabs do: the legs behind
 * push, the legs in front pull, and two neighbours are never on the same beat.
 */

import { cyl } from '../engine/geo.js';
import { arch, clamp, ease, FLAT, mix, span } from './motion.js';
import { ball, both, darker, eyes, form, lighter, smile } from './parts.js';

const RED = '#ff6f61';
const OUT = 1.75;
const LAND = 2.35;
const LONG = 4.6;
const BIG = 1.35;
/** How far under its middle its feet are, at full size. */
const FEET = 1.14;
/** Where it runs to and by when: seconds and x. */
const STOPS = [[LAND, 0.2], [3.1, 1.1], [3.95, -0.7], [4.55, 0.4]];

const SIDES = [1, -1];
const LEGS = [0, 1, 2];
const legName = (s, k) => `leg${s > 0 ? 'R' : 'L'}${k}`;
const clawName = (s) => `claw${s > 0 ? 'R' : 'L'}`;
const jawName = (s, k) => `jaw${s > 0 ? 'R' : 'L'}${k > 0 ? 'o' : 'i'}`;

function moves(at, floor) {
  const [x] = at;
  const ground = floor - at[1] + FEET;

  /** Where it is, sideways, `f` seconds after it was freed, and how hard it runs there. */
  function along(f) {
    let px = mix(0, STOPS[0][1] - x, ease(span(f, OUT, LAND)));
    let run = 0;
    let way = 1;
    for (let i = 1; i < STOPS.length; i++) {
      const [from, start] = STOPS[i - 1];
      if (f <= from) break;
      const [to, end] = STOPS[i];
      const k = ease(span(f, from + 0.08, to));
      px = mix(start, end, k) - x;
      run = f < to ? Math.sin(k * Math.PI) : 0;
      way = end > start ? 1 : -1;
    }
    return { px, run, way };
  }

  /** The legs: `run` 0 to 1, `way` where it goes, `phase` of the gait. */
  function legs(bone, run, way, phase, flail, t, sway) {
    for (const s of SIDES) {
      for (const k of LEGS) {
        const limb = bone[legName(s, k)];
        // Neighbours, and the two of a pair, are half a beat apart.
        const step = Math.sin(phase + (k + (s > 0 ? 0 : 1)) * Math.PI);
        const behind = s !== way;
        // A leg swings up and over, and barely below where it stands.
        limb.rotation.z = (step > 0 ? step : step * 0.2) * run * (behind ? 0.62 : 0.38) * s
          + flail * 0.5 * s * Math.sin(phase * 1.15 + k)
          + Math.sin(t * 2 + k) * 0.05 * sway * (1 - run);
        limb.position.x += s * run * (behind ? 0.07 : -0.05) * Math.max(0, -step);
        limb.position.y += Math.max(0, step) * run * 0.1;
      }
    }
  }

  function claws(bone, pose) {
    SIDES.forEach((s, i) => {
      const { hook = 0, lift = 0, snip = 0, deep = 1, t, sway } = pose;
      const h = Array.isArray(hook) ? hook[i] : hook;
      const pincer = bone[clawName(s)];
      const rest = -0.62 * s + Math.sin(t * 1.4 + i) * 0.06 * sway;
      pincer.rotation.z = mix(rest, -0.8 * s, h) + lift * (s > 0 ? Math.sin(t * 6) * 0.25 * sway + 0.35 : 0.1);
      pincer.scale.setScalar(1 + h * 0.22);
      pincer.position.z += h * 0.42 / deep;
      for (const k of SIDES) bone[jawName(s, k)].rotation.z = k * -(0.05 + Math.max(snip, h * 0.25) * 0.7);
    });
  }

  function place(bone, position, size, squash, thick, turn) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.scale.set(size * (1 + squash * 0.16), size * (1 - squash * 0.22), size * thick);
    bone.all.rotation.z = turn;
  }

  function free(bone, { f, t, sway }) {
    const up = ease(span(f, 1, OUT));
    const size = mix(1, BIG, ease(span(f, 1.2, LAND)));
    const heave = arch(f, 0.85, 1.15) * 0.12;
    const fall = span(f, OUT, LAND);
    const { px, run, way } = along(f);
    const py = f < OUT
      ? mix(0, 0.5, up) + heave
      : mix(0.5, ground, fall * fall) + Math.sin(fall * Math.PI) * 0.35;
    // It gives a little in the legs when it lands.
    const land = f > LAND ? Math.exp(-(f - LAND) * 9) * Math.cos((f - LAND) * 22) * span(f, LAND, LAND + 0.07) : 0;
    const thick = mix(FLAT, 1, ease(span(f, 0.9, 1.5)));
    const climbing = span(f, 0.8, 1) * (1 - span(f, OUT - 0.2, OUT));
    place(
      bone, [px, py + Math.abs(Math.sin(f * 22)) * run * 0.07, 0.03 + up + fall * 1.1], size, land, thick,
      Math.sin(f * 22) * run * 0.06 + Math.sin(f * 14) * 0.08 * climbing,
    );
    const glance = clamp((px - along(f - 0.03).px) * 40 + 0.5) * 2 - 1;
    bone.look.position.x += f > 0 ? glance * run * 0.05 : Math.sin(t * 0.8) * 0.03 * sway;
    bone.look.position.y += Math.sin(t * 2.2) * 0.02 * sway;

    const done = span(f, 4.1, 4.5);
    const hooked = 1 - ease(span(f, 1.45, OUT));
    const snapping = Math.max(0, mix(Math.sin(f * 15), Math.sin(t * 9) * sway, done)) * 0.4;
    claws(bone, {
      hook: [0, 1].map((i) => ease(span(f, 0.12 + i * 0.4, 0.4 + i * 0.4)) * hooked),
      lift: done,
      snip: snapping * span(f, OUT, OUT + 0.15),
      deep: thick,
      t,
      sway,
    });
    legs(bone, run, way, f * 26, arch(f, OUT, LAND), t, sway);
  }

  function sit(bone, { t, sway }) {
    // Settled a little lower than when it runs.
    place(bone, [0, ground - 0.07, 0], BIG, 0, 1, 0);
    bone.look.position.x += Math.sin(t * 0.8) * 0.04 * sway;
    bone.look.position.y += Math.sin(t * 2.2) * 0.02 * sway;
    claws(bone, { snip: Math.max(0, Math.sin(t * 7)) * Math.max(0, Math.sin(t * 0.9)) * 0.5 * sway, t, sway });
    legs(bone, 0, 1, 0, 0, t, sway);
  }

  /** A crab does not swim round: it runs to and fro over the sand. */
  function swim(bone, { t, sway }) {
    const beat = t * 0.8;
    const run = Math.abs(Math.cos(beat)) * sway;
    const way = Math.cos(beat) > 0 ? 1 : -1;
    place(
      bone, [Math.sin(beat) * 1.1 * sway, ground + Math.abs(Math.sin(t * 11)) * run * 0.07, 0], BIG, 0, 1,
      Math.sin(t * 11) * run * 0.05,
    );
    bone.look.position.x += way * run * 0.05;
    claws(bone, { snip: Math.max(0, Math.sin(t * 9)) * 0.25 * sway, t, sway });
    legs(bone, run, way, t * 18, 0, t, sway);
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

function claw(detail, s) {
  const jaws = SIDES.map((k) => ({
    name: jawName(s, k),
    in: clawName(s),
    at: [0, 0.62, 0],
    shapes: [ball(detail, [0.09 * k, 0.16, 0], [0.08, 0.2, 0.09], k > 0 ? RED : lighter(RED, 0.1), { rot: [0, 0, 0.16 * k], size: 'big' })],
  }));
  return [{
    name: clawName(s),
    in: 'all',
    at: [0.5 * s, 0.02, 0.1],
    shapes: [
      cyl({ c: [0, 0.2, 0], r: 0.09, top: 0.075, len: 0.4, sides: detail.sides }, RED, 0),
      form(detail, [0, 0.52, 0], [0.19, 0.2, 0.14], RED),
    ],
  }, ...jaws];
}

function leg(detail, s, k) {
  return {
    name: legName(s, k),
    in: 'all',
    at: [(0.38 - k * 0.05) * s, -0.22 - k * 0.09, 0.08 - k * 0.1],
    shapes: [
      ball(detail, [0.17 * s, -0.05, 0], [0.2, 0.06, 0.06], darker(RED, 0.86)),
      ball(detail, [0.36 * s, -0.2, 0], [0.06, 0.17, 0.05], darker(RED, 0.78), { rot: [0, 0, 0.35 * s] }),
    ],
  };
}

/** Claws click on the way out and on the sand. */
const RUN_CLICKS = [LAND, 2.55, 2.7, 2.85, 3.3, 3.48, 3.66, 4.1, 4.28];

/** @type {import('./rig.js').Kind} */
export const crab = {
  long: LONG,
  back: -0.005,
  sounds: [
    [0.35, 'grip'], [0.75, 'grip'], [1.6, 'out'],
    ...RUN_CLICKS.map((t) => /** @type {[number, 'step']} */ ([t, 'step'])),
  ],
  *shape(detail) {
    const claws = SIDES.flatMap((s) => claw(detail, s));
    yield;
    const limbs = SIDES.flatMap((s) => LEGS.map((k) => leg(detail, s, k)));
    yield;
    const face = eyes(detail, 0.2, 0.52, 0.14, 0.13, 0.01);
    return {
      parts: [
        {
          name: 'all',
          at: [0, 0, 0],
          shapes: [
            form(detail, [0, -0.12, 0], [0.62, 0.42, 0.3], RED),
            ...both((s) => cyl({ c: [0.2 * s, 0.34, 0.12], r: 0.05, top: 0.045, len: 0.34, sides: detail.sides }, darker(RED, 0.85), 0)),
          ],
          details: [
            ...both((s) => ball(detail, [0.36 * s, -0.12, 0.27], [0.08, 0.05, 0.04], '#ffb3a0', { size: 'small' })),
            smile(detail, 0.09, [0, -0.08, 0.31]),
          ],
        },
        { name: 'look', in: 'all', at: [0, 0, 0], shapes: face.shapes, details: face.details },
        ...claws,
        ...limbs,
      ],
    };
  },
  moves,
};
