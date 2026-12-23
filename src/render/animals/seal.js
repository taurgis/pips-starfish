/**
 * @file The seal. As a real one does at a hole in the ice, it takes hold of the
 * rim with its front flippers, breathes out and heaves itself through like an
 * inchworm: back arched, then stretched. In the water it swims with its hind
 * flippers, which sweep from side to side, its belly to who looks so that the
 * sweep is seen. On a stone it lies with head and tail up.
 */

import { blob, soft, tube } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';
import { Color } from 'three';
import { aside, layBody, path, pin } from './long-body.js';
import { arch, away, blink, clamp, ease, mix, span } from './motion.js';
import { ball, both, eyes, form, lighter, limb } from './parts.js';

const GREY = '#97a9bd';
const DARK = '#6f8099';
const PALE = '#e3ecf2';
const BONES = 10;
const OUT = 1.9;
const LONG = 4.6;
const BIG = 1.15;

/** Thin at the tail, thickest before the middle, a neck under the head. */
const radius = (k) => 0.09 + 0.37 * Math.sin(Math.PI * Math.min(1, k * 0.82)) ** 0.8;

const SIDES = [1, -1];
const fore = (s) => `fore${s > 0 ? 'R' : 'L'}`;
const hind = (s) => `hind${s > 0 ? 'R' : 'L'}`;

/** Curled up behind the glass, tail first; the head is at the last of these. */
const CURL = [[0.78, -0.3], [0.42, -0.7], [-0.15, -0.66], [-0.34, -0.24], [-0.02, 0.14]];

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  // Away from the nearer side of the picture.
  const dir = away(x);
  const far = (wx, wy, z = 1.9) => [wx * dir - x, Math.max(wy - y, floor - y + 0.8), z];
  // Out to one side, then a long round: downwards from a high porthole, upwards from a low one.
  const round = y > 0.2
    ? [far(1.55, y - 0.5), far(1.1, -0.4), far(-0.2, -0.75), far(-1.0, 0.1), far(-0.75, 1.6)]
    : [far(1.55, y + 0.75), far(1.05, 1.75), far(-0.2, 2.05), far(-1.35, 1.1), far(-0.9, -0.3), far(0.1, 0), far(0.2, 1.3)];
  const way = path([
    ...CURL.map(([a, b]) => [a * dir, b, 0.03]),
    [0.42 * dir, 0.42, 0.35], [1.05 * dir, 0.4, 1.1], ...round,
  ]);
  const start = way.to(4);
  const through = way.to(6);
  const body = start;
  const pool = path([0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = (-i / 8) * Math.PI * 2;
    return [Math.cos(a) * 1.35, Math.sin(a) * 0.8, Math.cos(a) * 0.15];
  }), true);
  /** A straight way to either side, for passing by. */
  const straight = [1, -1].map((side) => path([[-4 * side, 0, 0], [-1.3 * side, 0, 0], [1.3 * side, 0, 0], [4 * side, 0, 0]]));
  // Banana pose: the belly on the stone, head and tail up.
  const rest = path([[-1.15, ground + 1.15, 0], [-0.7, ground + 0.62, 0], [-0.05, ground + 0.55, 0], [0.5, ground + 0.65, 0], [0.7, ground + 1.2, 0]]);

  /** Its flippers, its head and its face, on a body laid along `spine`. */
  function dress(bone, spine, size, o) {
    const { sweep = 0, reach = 0, flat = 0, wave = 0, lying = false, tilt, gaze = 0, snug = 0, loose = false, t, sway, shut = 1 } = o;
    layBody(bone, 'spine', BONES, spine, { size, radius, loose });
    const tail = spine(0);
    for (const s of SIDES) {
      pin(bone[hind(s)], tail, { side: 0.04 * s, size, half: 0.08, loose, turn: s * (0.42 - flat * 0.15 - Math.abs(snug) * 0.14) + sweep + snug * 0.95 });
      const chest = spine(0.7);
      let turn = s * mix(mix(0.62, 2.5, reach), 0.28, flat) + Math.sin(t * 2 + s) * 0.08 * sway;
      // Curled up behind the glass, the one on the outside lies along its body.
      turn *= 1 - Math.abs(snug) * (s === -Math.sign(snug) ? 0.9 : 0.2);
      // Lying on its side of a stone, both flippers are under it, and one lifts to scratch.
      if (lying) turn = 2.75 + s * 0.08;
      if (s > 0) turn = mix(turn, (lying ? 4.1 : 2.3) + Math.sin(t * 9) * 0.35 * sway, wave);
      const side = radius(0.7) * (lying ? 0.35 : s * 0.82);
      pin(bone[fore(s)], chest, { side, front: lying ? s * 0.3 : 0.2 + reach * 0.15, size, half: 0.25, loose, turn });
    }
    const neck = spine(1);
    const head = { p: [...neck.p], a: tilt ?? Math.sin(neck.a) * 0.9 };
    head.p[0] -= Math.sin(neck.a) * 0.14 * size;
    head.p[1] += Math.cos(neck.a) * 0.14 * size;
    pin(bone.head, head, { front: 0.08, size, half: 0.45, loose, turn: gaze });
    // The head's own parts move with it, as it sits on the root.
    const stuck = (node, dx, dy, dz) => pin(node, head, { side: dx, ahead: dy, front: 0.08 + dz, size, half: 0.45, loose, turn: gaze });
    stuck(bone.eyes, 0, 0.08, 0);
    bone.eyes.scale.y *= shut;
    stuck(bone.muzzle, 0, -0.13, 0);
    bone.muzzle.scale.x *= 1 + Math.max(0, Math.sin(t * 7)) * 0.07 * sway;
  }

  /** Behind the glass, hauling itself through and swimming off. */
  function free(bone, { what, f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, 1.5, 2.8)));
    const nose = what === 'wait' ? 0 : arch(f, 0.05, 0.55);
    // Three heaves of an inchworm.
    const heaves = [0, 1, 2].map((i) => span(f, 1.0 + i * 0.3, 1.3 + i * 0.3));
    const bunch = heaves.reduce((sum, k) => sum + Math.sin(k * Math.PI), 0);
    const crawled = heaves.reduce((sum, k) => sum + ease(clamp((k - 0.35) / 0.65)), 0) / 3;
    const swum = span(f, OUT, LONG - 0.15);
    const glide = mix(swum, ease(swum), 0.6);
    const d = mix(mix(start, through, crawled), way.total, glide) + nose * 0.06;
    const length = body * (1 - 0.2 * bunch);
    const settled = ease(span(f, LONG - 0.7, LONG));
    const swimming = ease(span(f, OUT, OUT + 0.3)) * (1 - settled * 0.7);
    const phase = f * 9.5 + t * 1.2;
    const bob = Math.sin(t * 1.7) * 0.08 * sway * settled;
    const spine = (k) => {
      const spot = way.at(d - (1 - k) * length);
      const arched = Math.sin(k * Math.PI) * bunch * 0.3 * -dir;
      const wiggle = Math.sin(phase - (1 - k) * 3) * (1 - k) ** 1.5 * (0.26 * swimming * sway + 0.07 * settled * sway);
      const moved = aside(spot, arched + wiggle);
      moved.p[1] += bob;
      return moved;
    };
    const reach = ease(span(f, 0.45, 0.8)) * (1 - ease(span(f, 1.75, 2.15)));
    dress(bone, spine, size, {
      sweep: Math.sin(phase - 3.6) * (0.55 * swimming + 0.16 * settled) * sway,
      reach,
      flat: swimming * (1 - settled),
      wave: ease(span(f, LONG - 0.5, LONG)),
      gaze: Math.sin(span(f, 0.1, 0.9) * Math.PI * 2) * 0.22,
      snug: dir * (1 - ease(span(f, 0.15, 0.6))),
      t,
      sway,
      shut: f > 0 && f < LONG ? 1 - 0.7 * arch(f, 0.85, 1.15) : blink(t),
    });
  }

  /** Hauled out on a stone, lifting its head and its tail, scratching now and then. */
  function sit(bone, { t, sway }) {
    const lift = Math.sin(t * 0.8) * 0.1 * sway;
    const spine = (k) => {
      const spot = rest.at(k * rest.total);
      spot.p[1] += lift * (Math.abs(k - 0.5) * 2) ** 3 + Math.sin(t * 1.5) * 0.015 * sway * Math.sin(k * Math.PI);
      return spot;
    };
    const scratch = Math.max(0, Math.sin(t * 0.7 + 2)) ** 6 * sway;
    dress(bone, spine, BIG, {
      loose: true,
      sweep: Math.sin(t * 3) * 0.12 * sway, flat: 0.4, lying: true, wave: scratch * 0.7, tilt: -0.15, gaze: Math.sin(t * 0.6) * 0.2 * sway, t, sway, shut: blink(t),
    });
  }

  /** Lazy rounds of the pool, sweeping. */
  function swim(bone, { t, sway }) {
    const d = t * 1.5;
    const long = body * BIG * 0.9;
    const phase = t * 6.5;
    const spine = (k) => aside(pool.at(d - (1 - k) * long), Math.sin(phase - (1 - k) * 3) * (1 - k) ** 1.5 * 0.26 * sway);
    dress(bone, spine, BIG, { loose: true, sweep: Math.sin(phase - 3.6) * 0.55 * sway, flat: 0.8, t, sway, shut: blink(t) });
  }

  /** Passing by, sweeping with its hind flippers. */
  function pass(bone, { t, sway, dir }) {
    const long = body * BIG * 0.9;
    const phase = t * 6.5;
    const line = straight[dir > 0 ? 0 : 1];
    const nose = (line.total + long) / 2;
    const spine = (k) => aside(line.at(nose - (1 - k) * long), Math.sin(phase - (1 - k) * 3) * (1 - k) ** 1.5 * 0.26 * sway);
    dress(bone, spine, BIG, { loose: true, sweep: Math.sin(phase - 3.6) * 0.55 * sway, flat: 0.8, t, sway, shut: blink(t) });
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** Its body, one tube along its bones: darker at the sides, pale on the belly, a few spots. */
function trunk(detail) {
  const grey = new Color(GREY);
  const dark = new Color(DARK);
  const pale = new Color(PALE);
  return {
    name: 'spine',
    bones: BONES,
    length: 1,
    shapes: [limb({
      length: 1,
      rings: [9, 12, 17][detail.level],
      sides: [7, 9, 12][detail.level],
      radius,
      colour: (s, angle, out) => {
        const belly = clamp((Math.sin(angle) - 0.35) / 0.4) * clamp(s * 3 - 0.5);
        out.copy(grey).lerp(dark, clamp(-Math.sin(angle) + Math.abs(Math.cos(angle)) - 0.6)).lerp(pale, belly);
      },
    })],
    details: [[0.3, 0.62], [0.5, 0.82], [0.66, 0.58], [0.42, 2.6], [0.74, 2.4]].map(([s, angle]) => {
      const r = radius(s);
      return ball(detail, [Math.cos(angle) * r * 0.97, s, Math.sin(angle) * r * 0.97], [0.06, 0.04, 0.025], DARK, { size: 'tiny' });
    }),
  };
}

/** A webbed foot with three toes, pointing back from its root. */
function hindFlipper(detail, s) {
  return {
    shapes: [blob({
      c: [0.03 * s, -0.22, 0],
      r: [0.17, 0.3, 0.06],
      seg: detail.mid,
      shape: (v, u) => {
        const out = Math.max(0, -u.y);
        v.x *= 0.35 + 0.65 * out;
        v.y -= 0.05 * out * Math.abs(Math.cos(u.x * 5));
      },
    }, soft(DARK), 0)],
  };
}

function foreFlipper(detail, s) {
  return {
    shapes: [ball(detail, [0.03 * s, -0.27, 0], [0.14, 0.3, 0.07], DARK, { size: 'big' })],
    details: [-0.06, 0, 0.06].map((dx) => ball(detail, [dx + 0.03 * s, -0.52, 0.035], [0.015, 0.05, 0.012], INK, { size: 'tiny' })),
  };
}

/** @type {import('./rig.js').Kind} */
export const seal = {
  long: LONG,
  back: -0.045,
  fit: [0.89, -0.07, 0.34],
  mirrors: true,
  sounds: [
    [0.55, 'grip'], [0.75, 'grip'], [0.95, 'puff'], [1.15, 'push'], [1.45, 'push'], [1.75, 'push'],
    [OUT, 'out'], [2.45, 'push'], [3.1, 'push'], [3.75, 'push'],
  ],
  *shape(detail) {
    const chains = [trunk(detail)];
    yield;
    const face = eyes(detail, 0.16, 0, 0.33, 0.115, 0.01);
    const whisker = (s, k) => tube({
      path: [[0.09 * s, -0.02 - k * 0.045, 0.14], [0.27 * s, -0.03 - k * 0.07, 0.15], [0.41 * s, -0.08 - k * 0.1, 0.12]],
      steps: 4,
      sides: 3,
      radius: () => 0.009,
      color: (s2, a, out) => out.set(INK),
    });
    yield;
    return {
      parts: [
        ...SIDES.map((s) => ({ name: hind(s), at: [0, 0, 0], ...hindFlipper(detail, s) })),
        ...SIDES.map((s) => ({ name: fore(s), at: [0, 0, 0], ...foreFlipper(detail, s) })),
        { name: 'head', at: [0, 0, 0], shapes: [form(detail, [0, 0, 0], [0.42, 0.39, 0.34], GREY)] },
        { name: 'eyes', at: [0, 0, 0], shapes: face.shapes, details: face.details },
        {
          name: 'muzzle',
          at: [0, 0, 0],
          shapes: both((s) => ball(detail, [0.09 * s, -0.02, 0.33], [0.13, 0.11, 0.11], lighter(GREY, 0.55))),
          details: [
            ball(detail, [0, 0.06, 0.44], [0.07, 0.05, 0.04], INK, { size: 'small' }),
            ball(detail, [0, -0.13, 0.36], [0.06, 0.035, 0.05], '#ff9d9d', { size: 'small' }),
            ...SIDES.flatMap((s) => [whisker(s, 0), whisker(s, 1)]),
          ],
        },
      ],
      chains,
    };
  },
  moves,
};
