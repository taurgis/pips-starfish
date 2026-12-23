/**
 * @file The octopus. Like a real one it sends its arms through first, one of
 * them feeling its way, holds on with its suckers and pulls its soft body after
 * them; then it swims head first in pushes, its mantle filling with water and
 * squeezing it out, the arms trailing.
 */

import { armChain, ARMS, layArm } from './octopus-arms.js';
import { arch, blink, ease, FLAT, lag, mix, route, span, stroke } from './motion.js';
import { ball, both, eyes, form, smile } from './parts.js';

const PURPLE = '#b06ff0';
const OUT = 2.5;
const SWIM = 2.1;
const BEAT = 0.7;
const LONG = OUT + SWIM;
const BIG = 1.4;

/** The order in which the arms take hold, and where on the rim: left ones left. */
const ORDER = [2, 5, 0, 7, 3, 4, 1, 6];
const RIM = [200, 235, 165, 262, 278, 15, 305, 340].map((degrees) => (degrees * Math.PI) / 180);
const GRIP = [RIM[2], RIM[0], RIM[1], RIM[3], RIM[4], RIM[6], RIM[7], RIM[5]];
const START = ORDER.map((_, k) => 0.2 + k * 0.13);
/** The first arm feels its way, slower than the others. */
const REACH = ORDER.map((_, k) => (k === 0 ? 0.45 : 0.3));

const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const fan = (i) => (i - 3.5) * 0.36;

/** How an arm hangs at rest, behind the glass. */
function rest(i, t, sway) {
  const a = fan(i);
  return {
    b: [Math.sin(a) * 0.55, -0.5, 0.03],
    c: [Math.sin(a) * 0.72, -0.72 + Math.cos(i * 2) * 0.05, 0.05],
    e: [Math.sin(a) * 0.8 + Math.sin(t * 1.7 + i) * 0.07 * sway, -0.5 + Math.sin(t * 1.3 + i * 2) * 0.09 * sway, 0.06],
  };
}

/** Where arm `i` leaves the body: under the head, seen along the way it swims. */
function root(i, place, dir, size, wide, thick) {
  const side = Math.sin(fan(i)) * 0.3;
  return [
    place[0] + dir[1] * side * wide - dir[0] * 0.2 * size,
    place[1] - dir[0] * side * size - dir[1] * 0.2 * size,
    place[2] + Math.cos(i * 3.1) * 0.12 * thick,
  ];
}

/** An arm that trails behind a swimming octopus; `push` 1 is all arms shut. */
function trail(i, place, dir, size, push, t, sway) {
  const open = mix(0.88, 0.3, push);
  const sx = Math.sin(fan(i)) * 0.98;
  const wob = Math.sin(t * 3 + i * 1.3) * 0.08 * sway;
  const z = Math.cos(i * 3.1) * 0.22;
  const curl = sx > 0 ? 1 : -1;
  const point = (back, side, depth) => [
    place[0] - dir[0] * back * size + dir[1] * side * size,
    place[1] - dir[1] * back * size - dir[0] * side * size,
    place[2] + depth,
  ];
  return {
    point,
    b: point(0.5, sx * mix(0.75, 0.45, push), z),
    c: point(0.95 + push * 0.2, sx * open + wob * 0.5, z),
    e: point(1 + push * 0.45, sx * open * 1.15 + wob + curl * 0.12 * (1 - push), z + 0.1),
  };
}

/** The mantle and face. `thick` is how round, `slim` how far squeezed. */
function body(bone, place, turn, size, slim, long, thick) {
  bone.body.position.set(place[0], place[1], place[2]);
  bone.body.rotation.z = turn;
  bone.body.scale.set(size * slim, size * long, size * thick);
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - at[1];
  const end = [0.5 - x, 0.7 - y, 2];
  const way = route([[0, 0, 1.2], [-0.35 - x * 0.5, 1 - y * 0.2, 1.9], [-0.55 - x, 1.85 - y, 2.1], [0.9 - x, 1.8 - y, 2.1], end]);

  /** How far it leans sideways into the way it goes `f` seconds after it was freed. */
  function lean(f) {
    if (f <= OUT) return 0;
    const { d } = way(ease(span(f, OUT, LONG)));
    return d[0] / (Math.hypot(d[0], d[1]) || 1);
  }

  /** Behind the glass, getting through the porthole and swimming off. */
  function free(bone, { f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, 1.7, 3.2)));
    // Two pulls on its arms, and the second one gets it through.
    const pull = 0.3 * arch(f, 1.35, 1.75) + 1.2 * ease(span(f, 1.75, 2.25));
    const through = arch(f, 1.55, 2.3);
    const thick = mix(FLAT, 1, ease(span(f, 1.35, 2.05)));
    let place = [0, arch(f, 0, 0.5) * 0.07, 0.03 + pull];
    let turn = Math.sin(t * 1.1) * 0.05 * sway * (1 - span(f, 0, 0.3));
    let push = 0;
    let fill = 0;
    let dir = [0, 1];
    const settled = ease(span(f, LONG - 0.6, LONG));
    if (f > OUT) {
      const beat = ((f - OUT) / BEAT) % 1;
      const calming = 1 - span(f, OUT + SWIM * 0.72, LONG);
      push = stroke(beat, 0.28) * calming;
      // The mantle fills before each push.
      fill = arch(beat, 0.68, 1) * calming;
      const k = ease(span(f, OUT, LONG));
      const there = way(k);
      const joined = ease(span(f, OUT, OUT + 0.3));
      place = mix3([0, 0, 1.23], there.p, joined);
      // It leans into the way it goes, and never tips over.
      const head = -lag(lean, f, 0.45) * 0.95 * calming * joined;
      turn = head + Math.sin(t * 1.6) * 0.06 * sway * settled;
      if (k >= 1) place = [end[0], end[1], end[2]];
      place[1] += Math.sin(t * 1.9) * 0.09 * sway * settled;
      dir = [-Math.sin(head), Math.cos(head)];
    }
    const slim = (1 - 0.32 * through) * (1 - push * 0.09 + fill * 0.08);
    const long = (1 + 0.2 * through) * (1 + push * 0.12);
    const deep = thick * (1 + 0.25 * through);
    // Its head gets round as it comes, and so it comes forward: never back through the glass.
    place[2] = Math.max(place[2], 0.42 * size * deep - 0.08);
    body(bone, place, turn, size, slim, long, deep);
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);

    for (let i = 0; i < ARMS; i++) {
      const n = ORDER.indexOf(i);
      const go = ease(span(f, START[n], START[n] + REACH[n]));
      const cos = Math.cos(GRIP[i]);
      const sin = Math.sin(GRIP[i]);
      const swing = Math.sin(go * Math.PI);
      const slip = arch(f, 1.35, 2.2) * 0.06;
      const h = rest(i, t, sway);
      const a = root(i, place, dir, size, size * slim, thick);
      let b = mix3(h.b, [cos * 0.6, sin * 0.6, mix(0.1, 0.5, go)], go);
      // The first arm bends like a U while it feels for the rim.
      const probe = n === 0 ? swing * 0.45 : 0;
      let c = mix3(h.c, [cos * 1.12 - sin * probe, sin * 1.12 + cos * probe, 0.62 + swing * 0.4], go);
      let e = mix3(h.e, [cos * (1.3 + slip), sin * (1.3 + slip), 0.24], go);
      e[2] += swing * 0.5;
      let thin = mix(FLAT, 1, go);
      // Letting go, to trail behind it.
      const loose = ease(span(f, 2.15 + (i % 4) * 0.05, OUT + 0.2));
      if (loose > 0) {
        const behind = trail(i, place, dir, size, push, t, sway);
        let { c: c2, e: e2 } = behind;
        if (i === 7) { // the last one waves
          const w = ease(span(f, OUT + SWIM * 0.7, LONG));
          const wave = Math.sin(t * 7) * 0.28 * sway;
          c2 = mix3(c2, behind.point(-0.1, 1.05, 0.3), w);
          e2 = mix3(e2, behind.point(-0.75, 1 + wave, 0.35), w);
        }
        b = mix3(b, behind.b, loose);
        c = mix3(c, c2, loose);
        e = mix3(e, e2, loose);
        thin = 1;
      }
      layArm(bone, i, [a, b, c, e], size, thin);
    }
  }

  /** On a stone, the arms spread around it, one of them lifting now and then. */
  function sit(bone, { t, sway }) {
    const place = [0, ground + 0.62 + Math.sin(t * 1.6) * 0.025 * sway, 0];
    body(bone, place, Math.sin(t * 0.8) * 0.05 * sway, BIG, 1 + Math.sin(t * 1.6) * 0.02 * sway, 1, 1);
    bone.eyes.scale.y = blink(t);
    for (let i = 0; i < ARMS; i++) {
      const side = Math.sin(fan(i)) * BIG;
      const depth = Math.cos(i * 3.1) * 0.3;
      const lift = Math.max(0, Math.sin(t * 0.9 + i * 2.4)) ** 4 * 0.4 * sway;
      layArm(bone, i, [
        [side * 0.25, place[1] - 0.3, depth * 0.3],
        [side * 0.6, ground + 0.34, depth * 0.6 + 0.2],
        [side * 0.95, ground + 0.02, depth + 0.3],
        [side * 1.2 + Math.sin(t * 1.3 + i) * 0.05 * sway, ground + 0.14 + lift, depth + 0.35],
      ], BIG, 1);
    }
  }

  /** Pushing itself along head first, its body turned by `head`, the arms trailing. */
  function jet(bone, place, head, { t, sway }) {
    const push = stroke(t / 0.9, 0.28) * sway;
    const fill = arch((t / 0.9) % 1, 0.68, 1) * sway;
    body(bone, place, head, BIG, 1 - push * 0.09 + fill * 0.08, 1 + push * 0.12, 1);
    bone.eyes.scale.y = blink(t);
    const dir = [-Math.sin(head), Math.cos(head)];
    for (let i = 0; i < ARMS; i++) {
      const behind = trail(i, place, dir, BIG, push, t, sway);
      layArm(bone, i, [root(i, place, dir, BIG, BIG, 1), behind.b, behind.c, behind.e], BIG, 1);
    }
  }

  /** Passing by, mantle first. */
  function pass(bone, moment) {
    jet(bone, [0, 0, 0], -moment.dir * 1.2, moment);
  }

  /** A slow round of the pool, in pushes. */
  function swim(bone, moment) {
    const { t, sway } = moment;
    const round = (t * 0.55) % (Math.PI * 2);
    const place = [Math.sin(round) * 0.7 * sway, Math.sin(round * 2) * 0.3 * sway, Math.cos(round) * 0.3];
    jet(bone, place, -Math.cos(round) * 0.7 * sway, moment);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** @type {import('./rig.js').Kind} */
export const octopus = {
  long: LONG,
  back: -0.02,
  fit: [0.94, 0, 0.24],
  sounds: [
    ...ORDER.map((_, k) => /** @type {[number, 'grip']} */ ([START[k] + 0.25, 'grip'])),
    [2.05, 'out'], [OUT, 'push'], [OUT + BEAT, 'push'], [OUT + BEAT * 2, 'push'],
  ],
  *shape(detail) {
    const chains = [];
    for (let i = 0; i < ARMS; i++) {
      chains.push(armChain(i, detail, PURPLE));
      if (i % 2) yield;
    }
    const face = eyes(detail, 0.18, 0, 0.36, 0.125, 0.02);
    return {
      parts: [
        {
          name: 'body',
          at: [0, 0, 0],
          shapes: [form(detail, [0, 0.16, 0], [0.5, 0.52, 0.42], PURPLE)],
          details: [
            ...both((s) => ball(detail, [0.33 * s, -0.05, 0.3], [0.08, 0.05, 0.04], '#ff9ed0', { size: 'small' })),
            smile(detail, 0.09, [0, -0.04, 0.42]),
          ],
        },
        { name: 'eyes', in: 'body', at: [0, 0.12, 0], shapes: face.shapes, details: face.details },
      ],
      chains,
    };
  },
  moves,
};
