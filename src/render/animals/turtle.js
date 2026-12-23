/**
 * @file The sea turtle. It puts its head out and looks round first, pushes
 * itself over the rim with its front flippers and flies through the water as a
 * real one does: both front flippers together, turning as they beat, the small
 * ones behind for steering.
 */

import { blob, soft } from '../engine/geo.js';
import { arch, blink, ease, FLAT, mix, route, span, stroke } from './motion.js';
import { ball, both, eyes, form, smile } from './parts.js';

const SKIN = '#86d08a';
const SHELL = '#3f9f86';
const OUT = 2.2;
const SWIM = 2.4;
const LONG = OUT + SWIM;
const BEAT = 0.95;
const BIG = 1.2;
/** From its middle down to its tail, at size 1. */
const TAIL = 1.04;

const SIDES = [1, -1];
const front = (s) => `front${s > 0 ? 'R' : 'L'}`;
const back = (s) => `back${s > 0 ? 'R' : 'L'}`;

/**
 * Which way its head points along the way it swims, without ever jumping from
 * one side of the circle to the other.
 */
function headings(way) {
  const steps = 64;
  const table = [];
  let last = 0;
  for (let i = 0; i <= steps; i++) {
    const { d } = way(i / steps);
    let angle = Math.atan2(-d[0], d[1]);
    while (angle - last > Math.PI) angle -= Math.PI * 2;
    while (angle - last < -Math.PI) angle += Math.PI * 2;
    table.push(angle);
    last = angle;
  }
  return (k) => {
    const i = Math.max(0, Math.min(steps - 1, Math.floor(k * steps)));
    return mix(table[i], table[i + 1], Math.max(0, Math.min(1, k * steps - i)));
  };
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const end = [0.2 - x, 0.25 - y, 2];
  const way = route([
    [0, 0.25, 1.1], [0.35 - x * 0.5, 0.6 - y * 0.4, 1.8], [0.75 - x, 0.75 - y, 2.1],
    [-0.1 - x, 0.9 - y, 2.2], [-0.8 - x, 0.3 - y, 2.2], [-0.45 - x, -0.5 - y, 2.1], end,
  ]);
  const heading = headings(way);
  const full = Math.PI * 2;
  const upright = Math.round(heading(1) / full) * full;
  const along = (f) => mix(span(f, OUT, LONG), ease(span(f, OUT, LONG)), 0.7);
  /** The turn of its body: it trails a little behind the way it goes. */
  function turn(f) {
    let sum = 0;
    for (let i = 0; i < 5; i++) {
      const then = f - i * 0.06;
      if (then <= OUT) continue;
      const angle = mix(heading(along(then)), upright, ease(span(then, OUT + SWIM * 0.72, LONG)));
      sum += angle * ease(span(then, OUT, OUT + 0.3));
    }
    return sum / 5;
  }

  /** Front and back flippers at their places on the beat. */
  function flippers(bone, { rows, sweep = 0, pitch = 0, hold = [0, 0], deep = 1, wave = 0, rear, steer = 0, t, sway }) {
    SIDES.forEach((s, i) => {
      const fin = bone[front(s)];
      const h = hold[i];
      let rz = mix(rows, 0.1, h);
      let ry = -sweep;
      if (s > 0 && wave > 0) {
        rz = mix(rz, 0.95 + Math.sin(t * 6) * 0.35 * sway, wave);
        ry *= 1 - wave;
      }
      fin.rotation.set(pitch * (1 - h), ry * s, rz * s);
      fin.scale.setScalar(1 + h * 0.25);
      fin.position.z += h * 0.36 / deep;
      bone[back(s)].rotation.set(0, steer, rear * s);
    });
  }

  function place(bone, position, size, narrow, thick, spin, roll) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.rotation.set(0, roll, spin);
    bone.all.scale.set(size * narrow, size, size * thick);
  }

  function free(bone, { f, t, sway }) {
    const peek = ease(span(f, 0.1, 0.5));
    const out = ease(span(f, 1.45, OUT));
    const size = mix(1, BIG, ease(span(f, 1.6, 3)));
    const thick = mix(FLAT, 1, ease(span(f, 1.3, 1.9)));
    const swimming = span(f, OUT, OUT + 0.25);
    const settled = ease(span(f, OUT + SWIM * 0.72, LONG));
    const beat = f > OUT ? (f - OUT) / BEAT : 0;
    let position = [0, out * 0.25 + arch(f, 1.2, 1.5) * 0.1, 0.03 + out * 1.07];
    if (f > OUT) {
      position = way(along(f)).p;
      position[1] += Math.sin(t * 1.4) * 0.09 * sway * settled;
    }
    const spin = turn(f) + Math.sin(t * 0.7) * 0.04 * sway * (1 - span(f, 0, 0.3));
    place(
      bone, position, size, 1 - 0.14 * arch(f, 1.45, 2.2), thick, spin,
      f > OUT ? Math.sin(beat * Math.PI) * 0.22 * (1 - settled) : 0,
    );

    // It looks left and right before it comes.
    const gaze = Math.sin(span(f, 0.5, 1.2) * Math.PI * 2) * 0.32;
    const forward = peek * (1 - out);
    bone.head.position.x += gaze * 0.6;
    bone.head.position.y += forward * 0.22 + Math.sin(t * 0.9) * 0.03 * sway * (1 - out);
    bone.head.position.z += (forward * 0.62 * 0.9) / thick;
    bone.head.rotation.z = -gaze * 0.7;
    bone.head.scale.set(1 + forward * 0.12, 1 + forward * 0.12, mix(1, 1 / thick, forward));
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);

    // Behind the glass the flippers stir; swimming, down fast and up slowly.
    const stir = Math.sin(t * 2.2) * sway;
    const down = stroke(beat, 0.4);
    flippers(bone, {
      // Behind the glass they lie along its shell, for there is no room to spread them.
      rows: mix(mix(-0.98, -0.45, peek) + stir * 0.1, 0.65 - down * 1.45, swimming),
      sweep: (0.35 + (0.5 - down) * 1.1) * swimming * (1 - settled * 0.6),
      pitch: Math.sin(beat * Math.PI * 2) * 0.5 * swimming,
      hold: [0, 1].map((i) => ease(span(f, 1 + i * 0.16, 1.25 + i * 0.16)) * (1 - ease(span(f, 1.85, OUT)))),
      deep: thick,
      wave: span(f, OUT + SWIM * 0.85, LONG),
      rear: -0.75 + Math.sin(beat * Math.PI * 2 + 1.6) * 0.18 * swimming + stir * 0.04 * (1 - swimming),
      steer: Math.max(-0.5, Math.min(0.5, heading(along(f + 0.1)) - heading(along(f)))) * swimming * (1 - settled),
      t,
      sway,
    });
  }

  /** Resting on its belly on a stone, looking about. */
  function sit(bone, { t, sway }) {
    const breath = Math.sin(t * 1.3) * sway;
    place(bone, [0, ground + TAIL * BIG, 0], BIG, 1 + breath * 0.012, 1, 0, 0);
    const gaze = Math.sin(t * 0.6) * 0.22 * sway;
    bone.head.position.x += gaze * 0.5;
    bone.head.position.y += 0.08 + breath * 0.03;
    bone.head.rotation.z = -gaze * 0.7;
    bone.eyes.scale.y = blink(t);
    flippers(bone, { rows: -0.55 + breath * 0.05, rear: -0.75, t, sway });
  }

  /** A slow round of the pool. */
  function swim(bone, { t, sway }) {
    const round = (t * 0.6) % (Math.PI * 2);
    const beat = t / 1.3;
    const down = stroke(beat, 0.4);
    const position = [Math.sin(round) * 0.75 * sway, Math.cos(round) * 0.3 * sway, 0];
    // It leans into the way it goes, and stays the right way up.
    place(bone, position, BIG, 1, 1, -Math.cos(round) * 0.7 * sway, Math.sin(beat * Math.PI) * 0.15 * sway);
    bone.eyes.scale.y = blink(t);
    row(bone, beat, down, t, sway);
  }

  /** A stroke of both front flippers together, the small ones steering. */
  function row(bone, beat, down, t, sway) {
    flippers(bone, {
      rows: 0.5 - down * 1.15,
      sweep: 0.35 + (0.5 - down) * 0.9,
      pitch: Math.sin(beat * Math.PI * 2) * 0.45,
      rear: -0.75 + Math.sin(beat * Math.PI * 2 + 1.6) * 0.15,
      steer: -0.25,
      t,
      sway,
    });
  }

  /** Passing by, its head first and a little up, rolling with each stroke. */
  function pass(bone, { t, sway, dir }) {
    const beat = t / 1.3;
    place(bone, [0, 0, 0], BIG, 1, 1, -dir * 1.15, Math.sin(beat * Math.PI * 2) * 0.16 * sway * dir);
    bone.eyes.scale.y = blink(t);
    row(bone, beat, stroke(beat, 0.4), t, sway);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** A long paddle that narrows and sweeps back towards its tip. */
function flipper(detail, s, wide, long) {
  const paddle = blob({
    c: [long * 0.5 * s, 0, 0],
    r: [long * 0.56, wide, 0.075],
    seg: detail.big,
    shape: (v, u) => {
      const out = Math.max(0, u.x * s);
      v.y = v.y * (1 - 0.45 * out * out) - wide * 0.7 * out * out;
    },
  }, soft(SKIN), 0);
  return {
    shapes: [paddle],
    details: [0.3, 0.52, 0.74].map((k) => ball(detail, [long * k * s, wide * 0.08 - k * k * 0.04, 0.065], [0.05, 0.045, 0.02], '#5fb47a', { size: 'tiny' })),
  };
}

/** @type {import('./rig.js').Kind} */
export const turtle = {
  long: LONG,
  back: -0.006,
  fit: [0.86, 0, 0.21],
  sounds: [[1.05, 'push'], [1.22, 'push'], [2, 'out'], [OUT, 'flap'], [OUT + BEAT, 'flap'], [OUT + BEAT * 2, 'flap']],
  *shape(detail) {
    const fins = [
      ...SIDES.map((s) => ({ name: front(s), in: 'all', at: [0.46 * s, -0.02, 0.02], ...flipper(detail, s, 0.16, 0.78) })),
      ...SIDES.map((s) => ({ name: back(s), in: 'all', at: [0.42 * s, -0.66, -0.02], ...flipper(detail, s, 0.12, 0.42) })),
    ];
    yield;
    const face = eyes(detail, 0.17, 0, 0.36, 0.12, 0.02);
    const plates = [[0, -0.34], [0.36, -0.2], [-0.36, -0.2], [0.24, -0.58], [-0.24, -0.58], [0, -0.04]];
    return {
      parts: [
        {
          name: 'all',
          at: [0, 0, 0],
          shapes: [
            form(detail, [0, -0.28, -0.05], [0.68, 0.56, 0.26], SHELL),
            ...plates.map(([a, b]) => ball(detail, [a, b, 0.19 - Math.abs(a) * 0.12], [0.13, 0.12, 0.04], '#6cc7a4')),
            ball(detail, [0, -0.88, -0.05], [0.07, 0.13, 0.05], SKIN),
          ],
        },
        {
          name: 'head',
          in: 'all',
          at: [0, 0.06, 0.02],
          shapes: [
            form(detail, [0, 0.3, 0.1], [0.42, 0.4, 0.32], SKIN),
            ball(detail, [0, -0.02, 0], [0.2, 0.26, 0.16], SKIN),
          ],
          details: [
            ...both((s) => ball(detail, [0.28 * s, 0.18, 0.35], [0.07, 0.045, 0.03], '#ffb0b8', { size: 'small' })),
            smile(detail, 0.09, [0, 0.2, 0.43]),
          ],
        },
        { name: 'eyes', in: 'head', at: [0, 0.36, 0], shapes: face.shapes, details: face.details },
        ...fins,
      ],
    };
  },
  moves,
};
