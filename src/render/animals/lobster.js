/**
 * @file The lobster, blue as a living one is. It feels its way with its long
 * feelers, walks out forwards on its eight small legs with its claws held out
 * in front, and when something startles it, it does what a real one does: it
 * flaps its tail shut under itself and shoots backwards.
 */

import { cyl } from '../engine/geo.js';
import { arch, blink, ease, FLAT, mix, span } from './motion.js';
import { ball, both, darker, eyes, form, lighter, smile } from './parts.js';

const BLUE = '#4d78d8';
const PALE = '#8fb2f2';
const FEELER = '#ff8a4c';
const OUT = 1.7;
const LAND = 2.25;
const TURN = 2.75;
const WALKED = 3.35;
/** The two flaps of its tail. */
const FLICKS = [3.45, 3.82];
const FLICK = 0.37;
const LONG = 4.6;
const BIG = 1.2;
/** From its middle down to its feet, at size 1. */
const FEET = 0.72;
/** How far it turns aside: to see its length while it walks, and afterwards. */
const SIDEWAYS = -1.25;
const ASKEW = -0.55;

const SIDES = [1, -1];
const LEGS = [0, 1, 2, 3];
const legName = (s, k) => `leg${s > 0 ? 'R' : 'L'}${k}`;
const claw = (s) => `claw${s > 0 ? 'R' : 'L'}`;
const jaw = (s) => `jaw${s > 0 ? 'R' : 'L'}`;
const feeler = (s, k) => `feeler${s > 0 ? 'R' : 'L'}${k}`;

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  /** Where it lands, and from there it walks to the left and shoots back to the right. */
  const land = Math.max(-0.4, Math.min(0.3, x)) - x;

  /**
   * The legs, each a little after the one behind it, the two of a pair in turn.
   * `run` how hard, `phase` of the walk, `tuck` pressed back under a flap.
   */
  function legs(bone, run, phase, tuck, t, sway) {
    for (const s of SIDES) {
      for (const k of LEGS) {
        const leg = bone[legName(s, k)];
        const step = phase + k * 1.6 + (s > 0 ? 0 : Math.PI);
        leg.rotation.y = -Math.sin(step) * 0.5 * s * run - tuck * 0.7 * s;
        leg.rotation.z = (Math.max(0, Math.cos(step)) * 0.45 * run + Math.sin(t * 2.1 + k * 2) * 0.05 * sway) * s;
      }
    }
  }

  /** Claws: `lift` up in the air, `open` their pincers, `forward` stretched out together. */
  function claws(bone, { lift = [0, 0], open = 0, forward = 0, t, sway }) {
    SIDES.forEach((s, i) => {
      const arm = bone[claw(s)];
      const idle = Math.sin(t * 1.3 + i * 2) * 0.07 * sway;
      arm.rotation.set(0.95 - lift[i] * 0.75 + idle, 0, -s * mix(0.62, 0.22, forward) - s * lift[i] * 0.15);
      bone[jaw(s)].rotation.z = -s * (0.08 + open * 0.55);
    });
  }

  /** Its feelers, never still. `back` laid flat along its back. */
  function feelers(bone, { out = 0, back = 0, t, sway }) {
    for (const s of SIDES) {
      for (let k = 0; k < 3; k++) {
        const part = bone[feeler(s, k)];
        const wave = Math.sin(t * 2.3 - k * 1.1 + (s > 0 ? 0 : 1.7)) * (0.1 + k * 0.05) * sway;
        part.rotation.z = -s * (k === 0 ? 0.45 : 0.22) - s * back * 0.25 + wave;
        part.rotation.x = (k === 0 ? 0.15 : 0.05) + out * 0.32 - back * (k === 0 ? 1.3 : 0.3) + wave * 0.6;
      }
    }
  }

  /** `curl`: how far its tail is bent under it, a joint at a time. */
  function tail(bone, curl) {
    for (let k = 0; k < 3; k++) bone[`tail${k}`].rotation.x = -curl;
    bone.fan.rotation.x = -curl * 0.7;
  }

  function place(bone, position, size, thick, turn, pitch, roll = 0) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.rotation.set(pitch, turn, roll);
    bone.all.scale.set(size, size, size * thick);
  }

  /** 0 to 1 and back, for each flap: quickly shut, slowly open. */
  const snap = (f, from) => {
    const k = span(f, from, from + FLICK);
    return k < 0.42 ? ease(k / 0.42) : 1 - ease((k - 0.42) / 0.58);
  };

  function free(bone, { f, t, sway }) {
    const walkOut = ease(span(f, 0.85, OUT));
    const fall = span(f, OUT, LAND);
    const size = mix(1, BIG, ease(span(f, 1.4, LAND)));
    const thick = mix(FLAT, 1, ease(span(f, 0.85, 1.5)));
    const turned = ease(span(f, LAND + 0.05, TURN));
    const askew = ease(span(f, FLICKS[1] + FLICK, LONG - 0.1));
    const walked = ease(span(f, TURN, WALKED));
    const flap = snap(f, FLICKS[0]) + snap(f, FLICKS[1]);
    // Each flap throws it back a good way, and off the sand.
    const thrown = ease(span(f, FLICKS[0], FLICKS[0] + 0.3)) * 0.7 + ease(span(f, FLICKS[1], FLICKS[1] + 0.3)) * 0.7;
    const hop = arch(f, FLICKS[0], FLICKS[0] + FLICK) * 0.55 + arch(f, FLICKS[1], FLICKS[1] + FLICK) * 0.45;
    // It stands nearer to the camera, where the sand shows lower: a little up keeps its feet in view.
    const stand = ground + FEET * BIG + 0.14;
    const settle = f > LAND ? Math.exp(-(f - LAND) * 9) * Math.sin((f - LAND) * 22) * 0.07 : 0;
    const px = mix(0, land, ease(fall)) - walked * 0.7 + thrown;
    const py = f < OUT
      ? walkOut * 0.3 + arch(f, 0.85, OUT) * 0.12
      : mix(0.3, stand, fall * fall) + Math.sin(fall * Math.PI) * 0.3 - settle + hop;
    const walking = span(f, 0.85, 1) * (1 - span(f, OUT - 0.1, OUT)) + span(f, TURN - 0.05, TURN + 0.1) * (1 - span(f, WALKED - 0.1, WALKED));
    const turning = arch(f, LAND, TURN);
    place(
      bone, [px, py + Math.abs(Math.sin(f * 17)) * walking * 0.04, 0.06 + walkOut * 1.2 + ease(fall) * 0.35], size, thick,
      mix(SIDEWAYS * turned, ASKEW, askew), mix(0, 0.28, turned), flap * 0.04,
    );
    const alert = span(f, WALKED, FLICKS[0]) * (1 - span(f, FLICKS[0], FLICKS[0] + 0.2));
    bone.head.position.y += Math.sin(t * 1.8) * 0.015 * sway + alert * 0.06;
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 + alert * 0.25 : blink(t);
    // Behind the glass its tail is tucked below it; it stretches as it comes.
    tail(bone, mix(1.05, 0.05 + Math.sin(t * 1.5) * 0.04 * sway, ease(span(f, 0.9, 1.7))) + flap * 0.7);
    const hooked = 1 - ease(span(f, 1.15, OUT));
    const done = ease(span(f, LONG - 0.55, LONG - 0.2));
    claws(bone, {
      // One claw over the rim, then the other; at the end both wave.
      lift: [0, 1].map((i) => ease(span(f, 0.3 + i * 0.3, 0.55 + i * 0.3)) * hooked
        + done * (0.55 + Math.sin(t * 6 + i * 3) * 0.3 * sway)),
      open: arch(f, 0.3, 0.55) + arch(f, 0.6, 0.85) + done * Math.max(0, Math.sin(t * 9)) * sway,
      forward: Math.min(1, flap + span(f, FLICKS[0], FLICKS[0] + 0.1) * (1 - span(f, FLICKS[1] + 0.25, FLICKS[1] + FLICK))),
      t,
      sway,
    });
    feelers(bone, { out: arch(f, 0, 1.2), back: Math.min(1, flap), t, sway });
    legs(bone, walking + turning * 0.6, f * 17, Math.min(1, flap), t, sway);
  }

  /** Standing on a stone, feeling about. */
  function sit(bone, { t, sway }) {
    place(bone, [0, ground + FEET * BIG + Math.sin(t * 1.4) * 0.012 * sway, 0], BIG, 1, ASKEW, 0.28);
    bone.eyes.scale.y = blink(t);
    tail(bone, 0.08 + Math.sin(t * 1.2) * 0.05 * sway);
    claws(bone, { open: Math.max(0, Math.sin(t * 5)) * Math.max(0, Math.sin(t * 0.8)) * sway, t, sway });
    feelers(bone, { t, sway });
    legs(bone, 0, 0, 0, t, sway);
  }

  /** To and fro over the floor, and now and then a flap of its tail that lifts it. */
  function swim(bone, { t, sway }) {
    const beat = t * 0.55;
    const way = Math.tanh(Math.cos(beat) * 3);
    const cycle = (t % 4.5) / 4.5;
    const flap = (cycle < 0.07 ? ease(cycle / 0.07) : 1 - ease(span(cycle, 0.07, 0.2))) * sway;
    const hop = arch(cycle, 0, 0.2) * 0.35 * sway;
    place(
      bone, [Math.sin(beat) * 0.8 * sway, ground + FEET * BIG + hop, 0], BIG, 1, -SIDEWAYS * way, 0.28,
    );
    bone.eyes.scale.y = blink(t);
    tail(bone, 0.05 + flap * 0.65);
    claws(bone, { open: Math.max(0, Math.sin(t * 7)) * 0.3 * sway, forward: flap, t, sway });
    feelers(bone, { back: flap, t, sway });
    legs(bone, Math.abs(way) * sway, t * 11, flap, t, sway);
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

function clawArm(detail, s) {
  return [
    {
      name: claw(s),
      in: 'all',
      at: [0.26 * s, -0.04, 0.22],
      shapes: [
        cyl({ c: [0, 0.2, 0], r: 0.075, top: 0.065, len: 0.4, sides: detail.sides }, BLUE, 0),
        ball(detail, [0, 0.55, 0], [0.18, 0.23, 0.12], BLUE),
        ball(detail, [-0.08 * s, 0.82, 0], [0.07, 0.19, 0.08], BLUE, { rot: [0, 0, -0.18 * s] }),
      ],
      details: [ball(detail, [0, 0.55, 0.11], [0.08, 0.1, 0.03], PALE, { size: 'small' })],
    },
    {
      name: jaw(s),
      in: claw(s),
      at: [0.08 * s, 0.68, 0],
      shapes: [ball(detail, [0.03 * s, 0.14, 0], [0.065, 0.18, 0.075], lighter(BLUE, 0.15), { rot: [0, 0, 0.16 * s] })],
    },
  ];
}

function walkingLeg(detail, s, k) {
  return {
    name: legName(s, k),
    in: 'all',
    at: [0.22 * s, -0.16, 0.2 - k * 0.15],
    shapes: [
      ball(detail, [0.18 * s, -0.04, 0], [0.19, 0.045, 0.045], darker(BLUE, 0.88), { rot: [0, 0, -0.2 * s], size: 'tiny' }),
      ball(detail, [0.36 * s, -0.23, 0], [0.045, 0.17, 0.045], darker(BLUE, 0.8), { rot: [0, 0, 0.25 * s], size: 'tiny' }),
    ],
  };
}

/** A feeler in three lengths, each on the end of the one before. */
function feelerParts(detail, s) {
  return [0, 1, 2].map((k) => ({
    name: feeler(s, k),
    in: k === 0 ? 'head' : feeler(s, k - 1),
    at: k === 0 ? [0.1 * s, 0.24, 0.1] : [0, 0.34, 0],
    shapes: [cyl({ c: [0, 0.17, 0], r: 0.028 - k * 0.006, top: 0.022 - k * 0.006, len: 0.36, sides: Math.max(4, detail.sides - 4) }, FEELER, 0), ...(k ? [ball(detail, [0, 0, 0], [0.025 - k * 0.004, 0.025, 0.025 - k * 0.004], FEELER, { size: 'tiny' })] : [])],
  }));
}

/** @type {import('./rig.js').Kind} */
export const lobster = {
  long: LONG,
  back: -0.02,
  fit: [0.835, 0, -0.27],
  sounds: [
    [0.45, 'grip'], [0.75, 'grip'], [1.55, 'out'], [LAND, 'bump'],
    [2.85, 'step'], [3.02, 'step'], [3.2, 'step'],
    [FLICKS[0], 'push'], [FLICKS[1], 'push'], [LONG - 0.25, 'step'],
  ],
  *shape(detail) {
    const arms = SIDES.flatMap((s) => clawArm(detail, s));
    yield;
    const limbs = SIDES.flatMap((s) => LEGS.map((k) => walkingLeg(detail, s, k)));
    yield;
    const antennae = SIDES.flatMap((s) => feelerParts(detail, s));
    yield;
    const face = eyes(detail, 0.13, 0, 0, 0.11, 0.01);
    yield;
    const segment = (k) => ({
      name: `tail${k}`,
      in: k === 0 ? 'all' : `tail${k - 1}`,
      at: k === 0 ? [0, 0, -0.27] : [0, 0, -0.23],
      shapes: [ball(detail, [0, 0, -0.12], [0.24 - k * 0.035, 0.19 - k * 0.03, 0.17], k % 2 ? darker(BLUE, 0.9) : BLUE)],
    });
    const tails = [segment(0), segment(1), segment(2)];
    yield;
    return {
      parts: [
        { name: 'all', at: [0, 0, 0] },
        { name: 'body', in: 'all', at: [0, 0, 0], shapes: [form(detail, [0, 0, -0.02], [0.32, 0.27, 0.34], BLUE)] },
        {
          name: 'head',
          in: 'all',
          at: [0, 0.06, 0.2],
          shapes: [
            form(detail, [0, 0.02, 0.08], [0.27, 0.24, 0.22], BLUE),
            ...both((s) => cyl({ c: [0.13 * s, 0.24, 0.14], r: 0.045, top: 0.04, len: 0.16, sides: detail.sides }, darker(BLUE, 0.85), 0)),
          ],
          details: [
            ...both((s) => ball(detail, [0.18 * s, -0.04, 0.27], [0.065, 0.045, 0.03], '#ff9fc4', { size: 'small' })),
            smile(detail, 0.075, [0, -0.01, 0.31]),
          ],
        },
        { name: 'eyes', in: 'head', at: [0, 0.34, 0.17], shapes: face.shapes, details: face.details },
        ...antennae,
        ...arms,
        ...limbs,
        ...tails,
        {
          name: 'fan',
          in: 'tail2',
          at: [0, 0, -0.23],
          shapes: [-1, 0, 1].map((s) => ball(detail, [s * 0.14, 0, -0.14 + Math.abs(s) * 0.03], [0.1, 0.05, 0.18], s ? PALE : BLUE, { rot: [0, -s * 0.55, 0] })),
        },
      ],
    };
  },
  moves,
};
