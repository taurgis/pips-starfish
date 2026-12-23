/**
 * @file The pufferfish. It is far too round for the porthole: it bumps twice,
 * squirts the water out that made it round, slips through and swims on its
 * small fins before it fills up again. Its spines lie flat while it is thin.
 */

import { cyl, ring } from '../engine/geo.js';
import { arch, blink, clamp, ease, FLAT, lag, mix, over, route, span } from './motion.js';
import { ball, both, eyes, form, lighter } from './parts.js';

const YELLOW = '#ffc93d';
const ORANGE = '#ff9d3c';
const OUT = 1.75;
const SWIM = 2.2;
const REFILL = OUT + SWIM;
const LONG = REFILL + 0.55;

const SIDES = [1, -1];
const SPINES = 16;
const pectoral = (s) => `fin${s > 0 ? 'R' : 'L'}`;

const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

/** Body, mouth, spines and where the fins sit, all for how full it is. */
function inflate(bone, full, gape = 0) {
  bone.body.scale.setScalar(full);
  bone.mouth.position.set(0, -0.08 * full, 0.52 * full);
  bone.mouth.scale.setScalar(full * (1 + gape));
  const erect = clamp((full - 0.6) / 0.6);
  const narrow = full < 0.9 ? 0.92 : 1;
  for (let k = 0; k < SPINES; k++) {
    const angle = (k / SPINES) * Math.PI * 2;
    const spine = bone[`spine${k}`];
    spine.position.set(-Math.sin(angle) * 0.57 * full * narrow, Math.cos(angle) * 0.54 * full * narrow, 0);
    spine.rotation.z = angle;
    spine.scale.set(full, full * mix(0.2, 1, erect), full);
  }
  bone.tail.position.z = -0.42 * full;
  bone.dorsal.position.set(0, 0.54 * full, -0.14 * full);
  bone.anal.position.set(0, -0.53 * full, -0.14 * full);
  for (const s of SIDES) bone[pectoral(s)].position.x = 0.54 * s * full;
}

/** Its small fins, never still; the two on the midline beat against each other. */
function paddle(bone, phase, { tail = 0.15, wave = 0, t = 0, sway = 1 }) {
  for (const s of SIDES) {
    const fin = bone[pectoral(s)];
    fin.rotation.y = Math.sin(phase) * 0.65 * s * sway;
    fin.rotation.z = (0.25 + (s > 0 ? wave * (0.5 + Math.sin(t * 9) * 0.35 * sway) : 0)) * s;
  }
  bone.dorsal.rotation.y = Math.sin(phase * 0.9) * 0.6 * sway;
  bone.anal.rotation.y = -Math.sin(phase * 0.9) * 0.6 * sway;
  bone.tail.rotation.y = Math.sin(phase * 0.45) * tail * sway;
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const end = [0.4 - x, 0.6 - y, 2];
  const way = route([
    [0, 0, 0.5], [0.6 - x * 0.5, 0.45 - y * 0.4, 1.6], [1.3 - x, 1.2 - y, 1.9],
    [-x, 1.75 - y, 2], [-1.3 - x, 1.1 - y, 2.1], [-0.6 - x, 0.15 - y, 2.1], end,
  ]);

  function place(bone, position, side, roll, wide, high, thick) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.rotation.set(0, side, roll);
    bone.all.scale.set(wide, high, thick);
  }

  /** How far it turns sideways to where it is going. */
  function aside(f) {
    if (f <= OUT) return 0;
    const { d } = way(ease(span(f, OUT, REFILL)));
    return d[0] / (Math.hypot(d[0], d[1], d[2]) || 1);
  }

  function free(bone, { what, f, t, sway }) {
    const grow = over(span(f, 0, 0.28));
    const empty = ease(span(f, 1.05, OUT - 0.05));
    const again = f > REFILL ? over(span(f, REFILL, REFILL + 0.35)) : 0;
    const refilled = clamp(again);
    const breathing = 1 + Math.sin(t * 1.5) * 0.03 * sway * (1 - span(f, 0, 0.2));
    const full = what === 'wait' ? breathing : mix(mix(1 + 0.42 * grow, 0.56, empty) * breathing, 1.45, again);
    const thick = mix(FLAT, 1, ease(span(f, 0.05, OUT - 0.1)));
    // Two bumps against the rim, and it shakes itself.
    const bump = f < 1.05 ? Math.abs(Math.sin(span(f, 0.28, 1.05) * Math.PI * 2)) : 0;
    const jig = Math.sin(f * 40) * 0.05 * span(f, 0.28, 0.4) * (1 - span(f, 0.95, 1.05));
    const squirt = arch(f, 1.05, OUT);
    // As it rounds out it comes forward, with its tail: never back through the glass.
    let position = [0, 0, 0.03 + bump * 0.12 + thick * (0.42 * full + 0.45)];
    let side = 0;
    const gone = ease(span(f, OUT, OUT + 0.3));
    if (f > OUT) {
      const there = way(ease(span(f, OUT, REFILL)));
      const settled = ease(span(f, REFILL - 0.3, REFILL + 0.3));
      position = mix3(position, there.p, gone);
      position[0] += Math.sin(t * 1.3) * 0.08 * sway * settled;
      position[1] += Math.sin(t * 2.1) * 0.1 * sway * settled;
      side = lag(aside, f) * 1.15 * (1 - span(f, OUT + SWIM * 0.8, REFILL)) * gone;
    }
    const idle = Math.sin(t * 2.6) * 0.1 * sway * refilled
      + Math.sin(t * 0.9) * 0.05 * sway * (1 - span(f, 0, 0.3));
    place(bone, position, side, jig + idle, 1 + bump * 0.05 - Math.sin(f * 50) * 0.035 * squirt, 1 - bump * 0.07, thick);
    inflate(bone, full, squirt * 0.9);
    // It works its fins harder while it swims.
    const phase = t * 17 + 9 * Math.max(0, Math.min(SWIM, f - OUT));
    paddle(bone, phase, { tail: mix(0.15, 0.45, gone), wave: refilled, t, sway });
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);
  }

  /** It rests just above the sand, breathing. */
  function sit(bone, { t, sway }) {
    const breath = Math.sin(t * 1.5) * 0.03 * sway;
    place(bone, [0, ground + 0.82 + Math.sin(t * 1.1) * 0.02 * sway, 0], Math.sin(t * 0.5) * 0.25 * sway, 0, 1, 1, 1);
    inflate(bone, 1 + breath);
    paddle(bone, t * 8, { t, sway });
    bone.eyes.scale.y = blink(t);
  }

  /** It hovers round the pool, steering with its tail. */
  function swim(bone, { t, sway }) {
    const round = (t * 0.45) % (Math.PI * 2);
    const position = [Math.sin(round) * 1.1 * sway, Math.sin(round * 3) * 0.2 * sway, Math.cos(round) * 0.25];
    place(bone, position, Math.cos(round) * 0.9 * sway, Math.sin(t * 2) * 0.05 * sway, 1, 1, 1);
    inflate(bone, 1);
    paddle(bone, t * 20, { tail: 0.45, t, sway });
    bone.eyes.scale.y = blink(t);
  }

  /** Passing by at its leisure, rowing with all its small fins. */
  function pass(bone, { t, sway, dir }) {
    place(bone, [0, 0, 0], dir * 1.05, Math.sin(t * 2) * 0.07 * sway, 1, 1, 1);
    inflate(bone, 1);
    paddle(bone, t * 20, { tail: 0.45, t, sway });
    bone.eyes.scale.y = blink(t);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** @type {import('./rig.js').Kind} */
export const puffer = {
  long: LONG,
  back: 0.027,
  fit: [0.95, 0, -0.03],
  sounds: [[0.41, 'bump'], [0.79, 'bump'], [1.1, 'puff'], [OUT, 'out'], [REFILL + 0.1, 'bump']],
  *shape(detail) {
    const face = eyes(detail, 0.25, 0, 0.45, 0.15, 0.03);
    const finShape = (s) => [
      ball(detail, [0.15 * s, 0, 0], [0.18, 0.13, 0.05], ORANGE),
      ball(detail, [0.23 * s, 0.03, 0.02], [0.05, 0.02, 0.05], lighter(ORANGE, 0.4), { size: 'small' }),
    ];
    const child = (name, at, shapes, details) => ({ name, in: 'all', at, shapes, details });
    const spines = Array.from({ length: SPINES }, (_, k) => child(`spine${k}`, [0, 0, 0], [
      cyl({ c: [0, 0.11, 0], r: 0.055, top: 0.004, len: 0.24, sides: Math.max(4, detail.sides - 4) }, ORANGE, 0),
    ]));
    yield;
    return {
      parts: [
        { name: 'all', at: [0, 0, 0] },
        child('body', [0, 0, 0], [form(detail, [0, 0, 0], [0.62, 0.58, 0.5], YELLOW)], [
          form(detail, [0, -0.2, 0.17], [0.46, 0.34, 0.36], '#fff3cf'),
          ...both((s) => ball(detail, [0.4 * s, -0.08, 0.41], [0.08, 0.05, 0.04], '#ff9d8a', { size: 'small' })),
        ]),
        { name: 'eyes', in: 'body', at: [0, 0.14, 0], shapes: face.shapes, details: face.details },
        child('mouth', [0, -0.08, 0.52], [ring({ c: [0, 0, 0], radius: 0.06, tube: 0.028, seg: detail.ring }, '#ef7d4b', 0)]),
        ...spines,
        ...SIDES.map((s) => child(pectoral(s), [0.54 * s, -0.02, 0.05], finShape(s))),
        child('dorsal', [0, 0.54, -0.14], [ball(detail, [0, 0.07, -0.02], [0.04, 0.13, 0.14], ORANGE)]),
        child('anal', [0, -0.53, -0.14], [ball(detail, [0, -0.06, -0.02], [0.04, 0.11, 0.12], ORANGE)]),
        child('tail', [0, 0, -0.42], [
          ball(detail, [0, 0, -0.16], [0.05, 0.12, 0.14], YELLOW),
          ball(detail, [0, 0.1, -0.34], [0.04, 0.15, 0.13], ORANGE, { rot: [0.5, 0, 0] }),
          ball(detail, [0, -0.1, -0.34], [0.04, 0.15, 0.13], ORANGE, { rot: [-0.5, 0, 0] }),
        ]),
      ],
    };
  },
  moves,
};
