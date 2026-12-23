/**
 * @file The seahorse. It swims upright, pushed along by the little fin on its
 * back that never stops fluttering, and steers with the small ones by its head.
 * On the way out it winds its tail round the rim, leans out while it holds on,
 * and only then lets go.
 */

import { Color } from 'three';
import { cyl } from '../engine/geo.js';
import { aim, keys, layChain, ribbon, settle, turnWithin } from './lay-spine.js';
import { arch, blink, ease, FLAT, mix, route, span } from './motion.js';
import { ball, form } from './parts.js';
import { INK } from '../../shared/colors.js';

const BODY = '#ffa53d';
const BELLY = '#ffe39c';
const FIN = '#ff6f61';
const OUT = 2.1;
const SWIM = 2;
const LONG = 4.5;
const BIG = 1.25;
const BONES = 17;
const SPINE = 2;
/** Where its neck is, above the middle of the whole animal. */
const NECK = 0.62;
/** The fluttering of the back fin, in radians a second. */
const FLUTTER = 38;

const girth = keys([[0, 0.15], [0.2, 0.27], [0.36, 0.25], [0.55, 0.15], [0.72, 0.095], [1, 0.038]]);
/** Which way the spine goes from the neck down, facing right: belly out, then in, then the tail. */
const lie = keys([[0, -2.2], [0.12, -2], [0.3, -1.08], [0.5, -1.82], [0.64, -1.55], [1, -1.55]]);

/**
 * The spine: the neck, the belly and the curl of the tail. `curl` is how far
 * round the tail is wound, `nod` bends the neck.
 */
function spine(bone, curl, nod) {
  const points = [];
  const faces = [];
  let x = 0;
  let y = NECK;
  for (let i = 0; i < BONES; i++) {
    const s = i / (BONES - 1);
    const heading = lie(s) + nod * (1 - span(s, 0, 0.3)) + curl * span(s, 0.58, 1) ** 1.6;
    points.push([x, y, 0]);
    faces.push([-Math.sin(heading), Math.cos(heading), 0]);
    x += (Math.cos(heading) * SPINE) / (BONES - 1);
    y += (Math.sin(heading) * SPINE) / (BONES - 1);
  }
  layChain(bone, 'spine', points, faces);
  return { points, faces };
}

/** Its head, the fin on its back and the fins by its head, on the spine as it lies now. */
function dress(bone, { points, faces }, { nod, beat, sway, wink }) {
  bone.head.position.set(points[0][0] + 0.02, points[0][1] + 0.16, 0);
  bone.head.rotation.set(0, 0, nod);
  bone.eyes.scale.y = wink;
  for (let k = 0; k < 3; k++) {
    const i = 4 + k;
    const [px, py] = points[i];
    const [fx, fy] = faces[i];
    const back = girth(i / (BONES - 1)) * 0.75;
    // A wave runs down the fin: each blade a little after the one above.
    const wave = Math.sin(beat - k * 1.5) * 0.75 * sway;
    aim(bone[`fin${k}`], [px - fx * back, py - fy * back, 0], [-fy, fx, 0], [fx, fy, 0]);
    bone[`fin${k}`].rotateY(wave);
  }
  for (const s of [1, -1]) {
    const fin = bone[s > 0 ? 'earR' : 'earL'];
    fin.position.set(points[0][0] - 0.08, points[0][1] + 0.04, 0.2 * s);
    fin.rotation.set(0, Math.sin(beat * 0.8) * 0.5 * s * sway, 0.3);
  }
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  /** Which side it has most room on: it sets off that way, and turns there. */
  const to = x > 0.2 ? -1 : 1;
  const end = [-0.15 * to - x, 0.35 - y, 2];
  const way = route([
    [0, 0, 1], [0.55 * to - x * 0.5, 0.55 - y * 0.4, 1.7], [1.2 * to - x, 0.95 - y, 2],
    [0.45 * to - x, 1.25 - y, 2.1], [-0.9 * to - x, 0.85 - y, 2.1], end,
  ]);
  const along = (f) => ease(span(f, OUT, OUT + SWIM));

  function free(bone, { f, t, sway }) {
    const size = mix(0.95, BIG, ease(span(f, 1.7, 3)));
    const thick = mix(FLAT, 1, ease(span(f, 0.35, 1)));
    // It winds its tail tight round the rim, and unwinds a little to let go.
    const holds = ease(span(f, 0.8, 1.2)) * (1 - ease(span(f, 1.85, 2.15)));
    const settled = ease(span(f, LONG - 0.55, LONG));
    const stretch = arch(f, LONG - 0.7, LONG);
    const curl = 4.5 + 1.3 * holds - 0.7 * arch(f, 1.9, 2.5) - 1.6 * stretch
      + Math.sin(t * 0.9) * 0.4 * sway;
    const nod = arch(f, 0, 0.4) * 0.25 - arch(f, 1.2, 1.9) * 0.2 + Math.sin(t * 1.3) * 0.07 * sway;
    const busy = f > 0 && f < LONG;
    const shape = spine(bone, curl, nod);
    dress(bone, shape, { nod, beat: t * FLUTTER * sway, sway, wink: busy ? 1 : blink(t) });

    let place = [0, arch(f, 0, 0.4) * 0.1 + Math.sin(t * 1.7) * 0.03 * sway * (1 - span(f, 0, 0.3)),
      0.03 + 0.85 * ease(span(f, 0.35, 1.15))];
    // Holding on with its tail, it leans out and rocks, like in a current.
    const lean = arch(f, 1.15, 2.15);
    let roll = Math.sin((f - 1.15) * 7) * 0.17 * lean;
    place[2] += 0.3 * lean;
    let yaw = -0.45 * ease(span(f, 0.5, 1.2));
    if (f > OUT) {
      const joined = ease(span(f, OUT, OUT + 0.5));
      const there = way(along(f)).p;
      // It goes in little hops.
      there[1] += Math.sin((f - OUT) * Math.PI * 4) * 0.07 * (1 - settled)
        + Math.sin(t * 1.8) * 0.08 * sway * settled;
      place = place.map((v, i) => mix(v, there[i], joined));
      // It turns by way of the front, so that it never shows its back.
      const turn = ease(span(f, OUT + 0.65, OUT + 1.4));
      const turned = -Math.PI * (to > 0 ? turn : 1 - turn);
      yaw = mix(mix(yaw, turned, joined), -0.55, settled);
      roll = -0.14 * (1 - settled) * joined * to * (1 - 2 * turn);
    }
    turnWithin(bone.root, 0.3 * lean, yaw, roll);
    settle(bone.root, place, size, thick);
  }

  /** Its tail wound round something on a stone, swaying like a weed. */
  function sit(bone, { t, sway }) {
    const curl = 4.8 + Math.sin(t * 0.7) * 0.3 * sway;
    const nod = Math.sin(t * 0.9) * 0.14 * sway;
    const shape = spine(bone, curl, nod);
    dress(bone, shape, { nod, beat: t * FLUTTER * 0.6 * sway, sway, wink: blink(t) });
    const lowest = Math.min(...shape.points.map((p, i) => p[1] - girth(i / (BONES - 1))));
    turnWithin(bone.root, 0, -0.5 + Math.sin(t * 0.4) * 0.3 * sway, Math.sin(t * 1.1) * 0.06 * sway);
    settle(bone.root, [0, ground - lowest * BIG + 0.03, 0], BIG);
  }

  /** Upright, round the pool in small hops, turning at each end. */
  function swim(bone, { t, sway }) {
    const round = (t * 0.45) % (Math.PI * 2);
    const curl = 4.5 + Math.sin(t * 0.9) * 0.5 * sway;
    const nod = Math.sin(t * 1.4) * 0.08 * sway;
    const shape = spine(bone, curl, nod);
    dress(bone, shape, { nod, beat: t * FLUTTER * sway, sway, wink: blink(t) });
    // Cosine above 0: it goes right.
    const left = ease(span(-Math.cos(round), -0.4, 0.4));
    turnWithin(bone.root, 0, -Math.PI * left, -Math.cos(round) * 0.12 * sway);
    settle(bone.root, [
      Math.sin(round) * 1.3 * sway,
      Math.sin(round * 2) * 0.25 * sway + Math.sin(t * 5) * 0.05 * sway,
      Math.cos(round) * 0.2,
    ], BIG);
  }

  /** Passing by upright, the small fin on its back fluttering. */
  function pass(bone, { t, sway, dir }) {
    const curl = 4.5 + Math.sin(t * 0.9) * 0.5 * sway;
    const nod = Math.sin(t * 1.4) * 0.08 * sway;
    const shape = spine(bone, curl, nod);
    dress(bone, shape, { nod, beat: t * FLUTTER * sway, sway, wink: blink(t) });
    turnWithin(bone.root, 0, dir > 0 ? 0 : -Math.PI, -dir * 0.14);
    settle(bone.root, [0, Math.sin(t * 2.6) * 0.09 * sway, 0], BIG);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** A blade of the fin on its back, reaching backwards (-z of the spine). */
function blade(detail) {
  return [
    ball(detail, [0, 0, -0.12], [0.028, 0.075, 0.15], FIN),
    ball(detail, [0, 0, -0.25], [0.034, 0.05, 0.035], '#ffd08a', { size: 'tiny' }),
  ];
}

function head(detail) {
  return {
    shapes: [
      form(detail, [0.02, 0.03, 0], [0.31, 0.28, 0.25], BODY),
      cyl({ c: [0.4, -0.08, 0], r: 0.085, top: 0.11, len: 0.34, sides: detail.sides, rot: [0, 0, -Math.PI / 2 - 0.22] }, BODY, 0),
      ball(detail, [0.58, -0.12, 0], [0.07, 0.115, 0.11], BELLY),
      // The little crown.
      ball(detail, [-0.1, 0.3, 0], [0.07, 0.13, 0.07], FIN, { rot: [0, 0, 0.35] }),
      ball(detail, [-0.22, 0.22, 0], [0.06, 0.11, 0.06], FIN, { rot: [0, 0, 0.9] }),
      ball(detail, [0.04, 0.31, 0], [0.05, 0.09, 0.05], FIN, { rot: [0, 0, -0.15] }),
    ],
    details: [1, -1].map((s) => ball(detail, [0.19, -0.1, 0.215 * s], [0.075, 0.045, 0.025], '#ff8f9c', { size: 'small' })),
  };
}

/** One eye on each side of the head, so that it looks at you from either. */
function eyes(detail) {
  return {
    shapes: [1, -1].map((s) => ball(detail, [0, 0, 0.2 * s], [0.125, 0.14, 0.085], '#ffffff')),
    details: [1, -1].flatMap((s) => [
      ball(detail, [0.03, -0.01, 0.27 * s], [0.07, 0.085, 0.04], INK),
      ball(detail, [0.055, 0.035, 0.305 * s], [0.027, 0.027, 0.016], '#ffffff', { size: 'tiny' }),
    ]),
  };
}

/** @type {import('./rig.js').Kind} */
export const seahorse = {
  long: LONG,
  back: -0.04,
  fit: [0.85, -0.01, -0.11],
  sounds: [[0.15, 'flap'], [1.15, 'grip'], [OUT - 0.05, 'out'], [OUT + 0.3, 'flap'], [OUT + 1.4, 'flap']],
  *shape(detail) {
    const body = new Color(BODY);
    const belly = new Color(BELLY);
    const chain = {
      name: 'spine',
      bones: BONES,
      length: SPINE,
      shapes: [ribbon({
        length: SPINE,
        rings: [20, 28, 36][detail.level],
        sides: [6, 8, 12][detail.level],
        half: (s) => girth(s) * 0.85,
        thick: girth,
        colour: (s, angle, out) => {
          // Bony rings round it, and a pale belly in front.
          const ringed = Math.sin(s * 52) > 0.55 ? 0.86 : 1;
          const front = Math.sin(angle) > 0.45 && s < 0.6;
          out.copy(front ? belly : body).multiplyScalar(ringed);
        },
      })],
      // Knobs down its back.
      details: Array.from({ length: [4, 6, 9][detail.level] }, (_, k) => {
        const s = 0.06 + (k / [4, 6, 9][detail.level]) * 0.8;
        const r = girth(s);
        return ball(detail, [0, s * SPINE, -r * 0.98], [r * 0.2, r * 0.22, r * 0.24], FIN, { size: 'tiny' });
      }),
    };
    yield;
    const face = head(detail);
    yield;
    const look = eyes(detail);
    const blades = [0, 1, 2].map((k) => ({ name: `fin${k}`, at: [0, 0, 0], shapes: blade(detail) }));
    yield;
    return {
      parts: [
        { name: 'head', at: [0, 0, 0], shapes: face.shapes, details: face.details },
        { name: 'eyes', in: 'head', at: [0.12, 0.08, 0], shapes: look.shapes, details: look.details },
        ...blades,
        ...[['earR', 1], ['earL', -1]].map(([name, s]) => ({
          name: /** @type {string} */ (name),
          at: [0, 0, 0],
          shapes: [ball(detail, [-0.08, 0.02, 0.02 * /** @type {number} */ (s)], [0.12, 0.09, 0.028], FIN)],
        })),
      ],
      chains: [chain],
    };
  },
  moves,
};
