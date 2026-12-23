/**
 * @file The crab. It hooks its claws over the rim one after the other, heaves
 * itself out, drops to the sand and runs sideways, as crabs do: the legs behind
 * push, the legs in front pull, and two neighbours are never on the same beat.
 *
 * It is built as a real one: a shell wider than it is long, broadest in front and
 * with teeth along that edge, its eyes on short stalks, four pairs of legs that
 * bend at the knee and end in a point, and two arms with an elbow. Of a claw only
 * one finger moves, and one claw is a little larger than the other.
 */

import { Color } from 'three';
import { blob } from '../engine/geo.js';
import { arch, blink, clamp, ease, FLAT, mix, span } from './motion.js';
import { ball, both, darker, eyes, lighter, limb, smile } from './parts.js';

const RED = '#ff6f61';
const CREAM = '#ffd9bd';
const OUT = 1.75;
const LAND = 2.35;
const LONG = 4.6;
const BIG = 1.35;
/** How far under its middle its feet are, at full size, and at size 1. */
const FEET = 0.97;
const SOLE = FEET / BIG;
/** Where it runs to and by when: seconds and x. */
const STOPS = [[LAND, 0.2], [3.1, 1.1], [3.95, -0.7], [4.55, 0.4]];

const SIDES = [1, -1];
const name = (part, s) => `${part}${s > 0 ? 'R' : 'L'}`;
/** Its legs, the front pair first: where each leaves the shell, its knee and its foot, of the right side. */
const LEGS = [
  { root: [0.48, -0.13, 0.12], knee: [0.83, -0.05], foot: 0.99 },
  { root: [0.46, -0.21, 0.03], knee: [0.77, -0.19], foot: 0.86 },
  { root: [0.4, -0.28, -0.06], knee: [0.65, -0.31], foot: 0.69 },
  { root: [0.32, -0.33, -0.14], knee: [0.5, -0.4], foot: 0.5 },
];
const UPPER = 0.32;

function moves(at, floor) {
  const [x] = at;
  // Its feet are round at the tip, and dip a little as it runs.
  const ground = floor - at[1] + FEET + 0.025;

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

  /**
   * The legs: `run` 0 to 1, `way` where it goes, `phase` of the gait. `tuck`: how far they are
   * drawn in under it, as there is no room for them behind the glass.
   */
  function legs(bone, { run = 0, way = 1, phase = 0, flail = 0, tuck = 0, t, sway }) {
    for (const s of SIDES) {
      LEGS.forEach((_, k) => {
        const leg = bone[name(`leg${k}`, s)];
        const shin = bone[name(`shin${k}`, s)];
        // Neighbours, and the two of a pair, are half a beat apart.
        const step = Math.sin(phase + (k + (s > 0 ? 0 : 1)) * Math.PI);
        const behind = s !== way;
        const up = Math.max(0, step);
        // A leg swings up and over, and barely below where it stands.
        leg.rotation.z = s * ((step > 0 ? step : step * 0.1) * run * (behind ? 0.5 : 0.34)
          + flail * 0.36 * Math.sin(phase * 1.15 + k)
          + Math.sin(t * 2 + k) * 0.04 * sway * (1 - run) * (1 - tuck)
          - tuck * (0.5 - k * 0.1));
        // The knee bends as it lifts. Behind it stretches to push, in front it folds to pull.
        shin.rotation.z = s * (-up * run * 0.55 + Math.max(0, -step) * run * (behind ? 0.22 : -0.16)
          - flail * 0.3 * Math.cos(phase * 1.15 + k) - tuck * (0.25 - k * 0.1));
        leg.position.x += s * run * (behind ? 0.05 : -0.04) * Math.max(0, -step);
        leg.position.y += up * run * 0.08;
      });
    }
  }

  /** `hook`: over the rim, for each claw. `lift`: up, one of them waving. `snip`: how far open. */
  function claws(bone, { hook = [0, 0], lift = 0, snip = 0, deep = 1, tuck = 0, t, sway }) {
    SIDES.forEach((s, i) => {
      const h = hook[i];
      const arm = bone[name('arm', s)];
      const idle = Math.sin(t * 1.4 + i) * 0.06 * sway;
      const wave = s > 0 ? Math.sin(t * 6) * 0.3 * sway : Math.sin(t * 6 + 2) * 0.08 * sway;
      // Bent at the elbow, the claws beside its eyes; stretched to reach the rim.
      arm.rotation.z = s * mix(mix(mix(-1.12, -0.7, lift), -0.95, h), -1.22, tuck);
      arm.position.z += (h * 0.42) / deep;
      bone[name('hand', s)].rotation.z = s * (mix(mix(mix(1.2, 0.62, lift), 0.22, h), 1.42, tuck) + idle) + wave * lift;
      bone[name('hand', s)].scale.setScalar(1 + h * 0.14);
      bone[name('finger', s)].rotation.z = s * (0.06 + Math.max(snip, h * 0.3) * 0.95);
    });
  }

  function place(bone, position, size, squash, thick, turn) {
    // Squashed or stretched, its feet stay where they are.
    bone.all.position.set(position[0], position[1] - FEET * squash * 0.22, position[2]);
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
      bone, [px, py + Math.abs(Math.sin(f * 22)) * run * 0.08, 0.03 + up + fall * 1.1], size, land, thick,
      Math.sin(f * 22) * run * 0.04 + Math.sin(f * 14) * 0.08 * climbing,
    );
    const glance = clamp((px - along(f - 0.03).px) * 40 + 0.5) * 2 - 1;
    bone.look.position.x += f > 0 ? glance * run * 0.05 : Math.sin(t * 0.8) * 0.03 * sway;
    bone.look.position.y += Math.sin(t * 2.2) * 0.02 * sway;
    bone.look.scale.y = f > 0 && f < LONG ? 1 : blink(t);

    const done = span(f, 4.1, 4.5);
    const hooked = 1 - ease(span(f, 1.45, OUT));
    // Behind the glass it holds everything close to its shell.
    const tuck = 1 - ease(span(f, 0.12, 0.45));
    const snapping = Math.max(0, mix(Math.sin(f * 15), Math.sin(t * 9) * sway, done)) * 0.4;
    claws(bone, {
      hook: [0, 1].map((i) => ease(span(f, 0.18 + i * 0.38, 0.46 + i * 0.38)) * hooked),
      lift: done,
      snip: snapping * span(f, OUT, OUT + 0.15),
      deep: thick,
      tuck,
      t,
      sway,
    });
    legs(bone, { run, way, phase: f * 26, flail: arch(f, OUT, LAND), tuck, t, sway });
  }

  function sit(bone, { t, sway }) {
    // Settled a little lower than when it runs.
    place(bone, [0, ground - 0.03, 0], BIG, 0, 1, 0);
    bone.look.position.x += Math.sin(t * 0.8) * 0.04 * sway;
    bone.look.scale.y = blink(t);
    bone.look.position.y += Math.sin(t * 2.2) * 0.02 * sway;
    claws(bone, { snip: Math.max(0, Math.sin(t * 7)) * Math.max(0, Math.sin(t * 0.9)) * 0.5 * sway, t, sway });
    legs(bone, { t, sway });
  }

  /** A crab does not swim round: it runs to and fro over the sand. */
  function swim(bone, { t, sway }) {
    const beat = t * 0.8;
    const run = Math.abs(Math.cos(beat)) * sway;
    const way = Math.cos(beat) > 0 ? 1 : -1;
    place(
      bone, [Math.sin(beat) * 1.1 * sway, ground + Math.abs(Math.sin(t * 11)) * run * 0.07, 0], BIG, 0, 1,
      Math.sin(t * 11) * run * 0.04,
    );
    bone.look.position.x += way * run * 0.05;
    bone.look.scale.y = blink(t);
    claws(bone, { snip: Math.max(0, Math.sin(t * 9)) * 0.25 * sway, t, sway });
    legs(bone, { run, way, phase: t * 18, t, sway });
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** Darker below and lighter on top, with the cream of its underside where `under` says so. */
const shell = (under) => ({ dark: darker(RED, 0.74), light: lighter(RED, 0.1), masks: [{ color: CREAM, w: under }] });

/** A round limb from `r0` to `r1` along +y, darker towards its end. */
function rod(detail, length, r0, r1, from, to) {
  const a = new Color(from);
  const b = new Color(to);
  return limb({
    length,
    rings: [2, 3, 5][detail.level],
    sides: [5, 7, 9][detail.level],
    // A little thicker past its root, as the muscle is.
    radius: (k) => mix(r0, r1, k) * (1 + 0.22 * Math.sin(Math.PI * Math.min(1, k * 1.25))),
    colour: (k, angle, out) => out.copy(a).lerp(b, k),
  });
}

/** One finger of a claw, from its root to a pale tip, bent towards the other: `way` 1 to the right. */
function finger(detail, c, r, way) {
  return blob({
    c: [c[0], c[1] + r[1] * 0.8, 0],
    r,
    seg: detail.mid,
    shape: (v, u) => {
      v.x = v.x * (1 - 0.42 * Math.max(0, u.y)) + way * (u.y * u.y - 0.35) * 0.085;
    },
  }, { dark: darker(RED, 0.86), light: lighter(RED, 0.12), masks: [{ color: CREAM, w: (x, y) => clamp((y - c[1] - r[1] * 1.05) / (r[1] * 0.5)) }] }, 0);
}

/** An arm, its hand and the finger that moves. The right claw is the larger one. */
function claw(detail, s) {
  const k = s > 0 ? 1.1 : 0.98;
  return [
    {
      name: name('arm', s),
      in: 'all',
      at: [0.47 * s, 0.03, 0.13],
      shapes: [rod(detail, UPPER, 0.07, 0.085, darker(RED, 0.82), RED)],
    },
    {
      name: name('hand', s),
      in: name('arm', s),
      at: [0, UPPER, 0],
      shapes: [
        // The palm swells on the outside.
        blob({
          c: [0.02 * s, 0.2 * k, 0],
          r: [0.175 * k, 0.215 * k, 0.135 * k],
          seg: detail.big,
          shape: (v, u) => { v.x *= 1 + 0.16 * u.y * (u.x * s > 0 ? 1 : 0.4); },
        }, shell((x, y, z, nx, ny, nz) => clamp((nz - 0.55) * 1.6) * 0.32), 0),
        finger(detail, [0.09 * s, 0.33 * k], [0.082 * k, 0.21 * k, 0.085 * k], -s),
      ],
    },
    {
      name: name('finger', s),
      in: name('hand', s),
      at: [-0.085 * s, 0.33 * k, 0.01],
      shapes: [finger(detail, [0, 0], [0.07 * k, 0.2 * k, 0.08 * k], s)],
    },
  ];
}

/** One leg: the upper part to the knee, and the shin down to its pointed foot. */
function leg(detail, s, k) {
  const { root, knee, foot } = LEGS[k];
  const part = (dx, dy, make) => {
    const long = Math.hypot(dx, dy);
    return make(long).rotateZ(Math.atan2(-dx, dy));
  };
  const shade = 0.88 - k * 0.05;
  return [
    {
      name: name(`leg${k}`, s),
      in: 'all',
      at: [root[0] * s, root[1], root[2]],
      shapes: [part((knee[0] - root[0]) * s, knee[1] - root[1], (long) => rod(detail, long, 0.085, 0.07, darker(RED, shade), darker(RED, shade)))],
    },
    {
      name: name(`shin${k}`, s),
      in: name(`leg${k}`, s),
      at: [(knee[0] - root[0]) * s, knee[1] - root[1], 0],
      shapes: [part((foot - knee[0]) * s, -SOLE - knee[1] + 0.02, (long) => rod(detail, long, 0.07, 0.016, darker(RED, shade), darker(RED, shade * 0.72)))],
    },
  ];
}

/** Its shell from the front: broad at the top, narrower below, with a pale underside. */
function carapace(detail) {
  return blob({
    c: [0, -0.1, 0],
    r: [0.63, 0.43, 0.33],
    seg: detail.big,
    shape: (v, u) => {
      v.x *= 1 + 0.13 * u.y;
      // The front edge is nearly straight, and the belly round.
      if (u.y > 0) v.y *= 1 - 0.12 * (1 - u.x * u.x);
    },
  }, shell((x, y, z, nx, ny, nz) => clamp((-0.2 - y) * 5) * clamp((nz - 0.1) * 2.5) * 0.85), 0);
}

/** The teeth along the front edge of its shell, on both sides. */
const teeth = (detail) => both((s) => [[0.44, 0.17], [0.54, 0.09], [0.61, -0.01]].map(([x, y], i) => ball(
  detail, [x * s, y, 0.05], [0.05, 0.075, 0.05], darker(RED, 0.92), { rot: [0, 0, (-0.75 - i * 0.28) * s], size: 'small' },
)));

/** Pale dots on its shell, as the starfish have them. */
const dots = (detail) => [[-0.36, 0.08], [-0.45, -0.03], [0.36, 0.08], [0.45, -0.03], [0, 0.17], [-0.1, 0.13], [0.1, 0.13]]
  .map(([x, y], i) => ball(detail, [x, y, 0.33 * Math.sqrt(Math.max(0, 1 - (x / 0.66) ** 2 - ((y + 0.1) / 0.41) ** 2)) - 0.002],
    i < 5 && i !== 4 ? [0.036, 0.03, 0.016] : [0.026, 0.022, 0.014], lighter(RED, 0.5), { size: 'tiny' }));

/** Claws click on the way out and on the sand. */
const RUN_CLICKS = [LAND, 2.55, 2.7, 2.85, 3.3, 3.48, 3.66, 4.1, 4.28];

/** @type {import('./rig.js').Kind} */
export const crab = {
  long: LONG,
  back: -0.005,
  fit: [0.835, -0.015, -0.08],
  sounds: [
    [0.35, 'grip'], [0.75, 'grip'], [1.6, 'out'],
    ...RUN_CLICKS.map((t) => /** @type {[number, 'step']} */ ([t, 'step'])),
  ],
  *shape(detail) {
    const claws = SIDES.flatMap((s) => claw(detail, s));
    yield;
    const limbs = SIDES.flatMap((s) => LEGS.flatMap((_, k) => leg(detail, s, k)));
    yield;
    const face = eyes(detail, 0.18, 0, 0.17, 0.14, 0.014);
    return {
      parts: [
        {
          name: 'all',
          at: [0, 0, 0],
          shapes: [
            carapace(detail),
            ...teeth(detail),
            ...both((s) => rod(detail, 0.26, 0.065, 0.075, darker(RED, 0.88), RED).translate(0.18 * s, 0.14, 0.12)),
          ],
          details: [
            ...both((s) => ball(detail, [0.34 * s, -0.12, 0.283], [0.075, 0.048, 0.03], '#ff9d8a', { size: 'small' })),
            smile(detail, 0.085, [0, -0.06, 0.335]),
            ...dots(detail),
          ],
        },
        { name: 'look', in: 'all', at: [0, 0.46, 0], shapes: face.shapes, details: face.details },
        ...claws,
        ...limbs,
      ],
    };
  },
  moves,
};
