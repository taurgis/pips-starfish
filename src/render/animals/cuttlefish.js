/**
 * @file The cuttlefish. It hovers on the fin that ripples all round its body,
 * shoots out two long tentacles as it does to catch a shrimp, and jets
 * backwards by squirting water out, its arms held together in a point. Bands of
 * colour run over its back. The bone inside keeps its shape, so it cannot
 * squeeze as an octopus does: it floats through head first.
 */

import { Color } from 'three';
import { layChain, ribbon, settle, turnWithin } from './lay-spine.js';
import { arch, blink, ease, FLAT, mix, span, stroke } from './motion.js';
import { ball, both, form, lighter, limb, smile } from './parts.js';
import { INK } from '../../shared/colors.js';

const SKIN = '#ee9a6a';
const STRIPE = '#8c4f86';
const FIN = '#ffe0b5';
const HOVER = 1.5;
const AIM = 2.2;
const FIRST = 2.4;
const SECOND = 3.2;
const LONG = 4.6;
const BIG = 1.2;

const ARMS = 8;
const ARM_BONES = 6;
const ARM = 0.72;
const LONG_BONES = 8;
const LONG_ARM = 1.1;
const FIN_BONES = 11;
const FIN_LONG = 1.2;
/** The mantle: where its middle is and how wide, high and long it is. */
const MANTLE = { z: -0.3, wide: 0.44, high: 0.33, long: 0.68 };
const STRIPES = [0.34, 0.11, -0.13, -0.38];

const SIDES = [1, -1];
const fin = (s) => (s > 0 ? 'finR' : 'finL');
const bez = (a, b, c, e, t) => a.map((_, i) => {
  const m = 1 - t;
  return m * m * m * a[i] + 3 * m * m * t * b[i] + 3 * m * t * t * c[i] + t * t * t * e[i];
});
const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

function layCurve(bone, chain, count, curve, size = 1) {
  const points = Array.from({ length: count }, (_, i) => bez(curve[0], curve[1], curve[2], curve[3], i / (count - 1)));
  layChain(bone, chain, points, points.map(() => [1, 0, 0]), size);
}

/** The fin along both sides, a wave running down it. */
function fins(bone, phase, deep) {
  for (const s of SIDES) {
    const points = [];
    const faces = [];
    for (let i = 0; i < FIN_BONES; i++) {
      const k = i / (FIN_BONES - 1);
      const z = 0.26 - k * FIN_LONG;
      const out = Math.sqrt(Math.max(0.05, 1 - ((z - MANTLE.z) / MANTLE.long) ** 2));
      // Not quite in step on the two sides.
      const wave = Math.sin(phase - k * 10 + (s > 0 ? 0 : 1)) * deep;
      points.push([s * MANTLE.wide * out * 0.9, -0.04 + wave, z]);
      faces.push([0, 1, 0]);
    }
    layChain(bone, fin(s), points, faces);
  }
}

/**
 * The eight arms. They hang in front of its face. `together` draws them into one
 * point, `raise` lifts the upper ones, `open` spreads them all.
 */
function arms(bone, { together = 0, raise = 0, open = 0, rest = 0, t, sway }) {
  for (let i = 0; i < ARMS; i++) {
    const s = i < ARMS / 2 ? -1 : 1;
    const k = i % (ARMS / 2);
    const side = s * (0.05 + k * 0.055);
    const high = -0.1 - (k % 2) * 0.05;
    const wob = Math.sin(t * 2.1 + i * 1.7) * 0.05 * sway;
    const a = [side, high, 0.58];
    let b = [side * 1.4, high - 0.04, 0.84];
    let c = [side * 1.9 + wob, high - 0.16 + wob, 1.02];
    let e = [side * 2.1 + wob * 1.5, high - 0.33 + Math.sin(t * 1.3 + i) * 0.04 * sway, 1.1 + k * 0.03];
    // Two arms held up and apart, as it does when something catches its eye.
    if (k === 1) {
      b = mix3(b, [s * 0.34, -0.1, 0.8], raise);
      c = mix3(c, [s * 0.6, 0.12, 0.86], raise);
      e = mix3(e, [s * 0.54 + wob, 0.52, 0.8], raise);
    }
    const fan = (i + 0.5) / ARMS * Math.PI * 2;
    b = mix3(b, [Math.cos(fan) * 0.26, high + Math.sin(fan) * 0.24, 0.8], open);
    c = mix3(c, [Math.cos(fan) * 0.55, -0.05 + Math.sin(fan) * 0.5 + wob, 0.93], open);
    e = mix3(e, [Math.cos(fan + 0.2) * 0.72, -0.05 + Math.sin(fan + 0.2) * 0.66 + wob, 0.95], open);
    b = mix3(b, [side * 0.7, high, 0.9], together);
    c = mix3(c, [side * 0.35, -0.1, 1.12], together);
    e = mix3(e, [side * 0.1, -0.1, 1.34], together);
    // Resting, they lie spread on the stone.
    c = mix3(c, [side * 2.6, -0.4, 0.92], rest);
    e = mix3(e, [side * 3.4, -0.43, 1.05], rest);
    layCurve(bone, `arm${i}-`, ARM_BONES, [a, b, c, e]);
  }
}

/** The two long ones, tucked away until `snap` shoots them out. */
function tentacles(bone, snap) {
  SIDES.forEach((s, i) => {
    const reach = 0.3 + snap * 1.25;
    layCurve(bone, `long${i}-`, LONG_BONES, [
      [s * 0.06, -0.12, 0.5],
      [s * (0.1 + 0.08 * snap), -0.12, 0.5 + reach * 0.4],
      [s * (0.1 + 0.06 * snap), -0.08, 0.5 + reach * 0.75],
      [s * 0.04, -0.08, 0.5 + reach],
    ], mix(0.6, 1, snap));
  });
}

/** Bands of colour that run over its back, from nose to tail. */
function colour(bone, t, strength) {
  STRIPES.forEach((_, i) => {
    const wave = Math.max(0, Math.sin(t * 6 - i * 1.4));
    bone[`stripe${i}`].scale.setScalar(mix(0.86, 1, Math.min(1, strength * (0.35 + wave))));
  });
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  /** Which way it has most room. */
  const to = x > 0.2 ? -1 : 1;
  const places = [
    [0, 0.05, 1.35],
    [1.12 * to - x, 0.65 - y, 2],
    [-1.05 * to - x, 1.35 - y, 2.1],
    [-0.15 * to - x, 0.75 - y, 2],
  ];
  /** A squirt: off at once, then gliding to a stop. */
  const jet = (f, from) => 1 - (1 - span(f, from, from + 0.7)) ** 3;

  function free(bone, { f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, 1.3, 2.4)));
    // Long from nose to tail, it is pressed flatter than the others behind the glass.
    const thick = mix(FLAT * 0.75, 1, ease(span(f, 0.4, 1.2)));
    const busy = f > 0 && f < LONG;
    const settled = ease(span(f, LONG - 0.8, LONG - 0.1));
    const gathered = ease(span(f, AIM, FIRST)) * (1 - ease(span(f, SECOND + 0.45, LONG - 0.5)));
    const swell = arch(f, AIM, FIRST + 0.15) + arch(f, SECOND - 0.25, SECOND + 0.15);
    // Head first through the porthole, sideways to aim where there is room, then about and
    // backwards, with its head behind.
    let yaw = 1.2 * to * ease(span(f, HOVER, HOVER + 0.3));
    yaw = mix(yaw, -1.2 * to, ease(span(f, AIM - 0.15, FIRST + 0.15)));
    yaw = mix(yaw, 1.2 * to, ease(span(f, SECOND - 0.35, SECOND)));
    yaw = mix(yaw, 0.35 * to, settled);
    yaw += Math.sin(t * 0.8) * 0.08 * sway;

    fins(bone, t * 9 * sway + f * 5, mix(0.045, 0.1, ease(span(f, 0.2, 0.9))) * (1 - gathered * 0.65) * sway);
    arms(bone, {
      raise: ease(span(f, 0.05, 0.45)) * (1 - ease(span(f, HOVER - 0.1, HOVER + 0.3))),
      together: gathered,
      open: arch(f, LONG - 0.95, LONG + 0.05) * 0.85 + settled * 0.12,
      t,
      sway,
    });
    tentacles(bone, ease(span(f, 1.8, 1.92)) * (1 - ease(span(f, 1.95, 2.1))));
    colour(bone, busy ? f : t, busy ? 1 : Math.max(0, Math.sin(t * 0.55)) ** 6 * sway + (f > 0 ? 0.3 : 0));
    bone.mantle.scale.set(1 + swell * 0.14, 1 + swell * 0.14, 1 - swell * 0.05);
    bone.eyes.scale.y = busy ? 1 : blink(t);

    const out = ease(span(f, 0.55, HOVER));
    let place = [Math.sin(f * 3) * 0.04 * arch(f, 0.5, HOVER), arch(f, 0, 0.55) * 0.12 + 0.05 * out, 0.03 + 1.32 * out];
    place = mix3(place, places[1], jet(f, FIRST));
    place = mix3(place, places[2], jet(f, SECOND));
    place = mix3(place, places[3], ease(span(f, SECOND + 0.65, LONG)));
    place[1] += Math.sin(t * 1.8) * 0.07 * sway;
    place[2] = Math.max(place[2], 1.02 * size * thick - 0.09);
    turnWithin(bone.root, mix(0.3, 0.2, out), yaw, -0.1 * Math.sin(yaw));
    settle(bone.root, place, size, thick);
  }

  /** Settled on a stone, its fin still stirring and its colours coming and going. */
  function sit(bone, { t, sway }) {
    fins(bone, t * 4 * sway, 0.04 * sway);
    arms(bone, { rest: 1, raise: Math.max(0, Math.sin(t * 0.7)) ** 8 * sway, t, sway });
    tentacles(bone, 0);
    colour(bone, t, Math.max(0, Math.sin(t * 0.8)) ** 3 * sway);
    bone.mantle.scale.setScalar(1 + Math.sin(t * 1.5) * 0.02 * sway);
    bone.eyes.scale.y = blink(t);
    turnWithin(bone.root, 0.1, -0.65 + Math.sin(t * 0.3) * 0.2 * sway, 0);
    settle(bone.root, [0, ground + 0.57 * BIG, 0], BIG);
  }

  /** Hovering to and fro, backwards, with a squirt now and then. */
  function swim(bone, { t, sway }) {
    const round = (t * 0.5) % (Math.PI * 2);
    const squirt = stroke(t / 1.6, 0.25) * sway;
    fins(bone, t * 9 * sway, 0.09 * sway);
    arms(bone, { together: squirt * 0.8, t, sway });
    tentacles(bone, 0);
    colour(bone, t, 0.4 + Math.max(0, Math.sin(t * 0.6)) * 0.6 * sway);
    bone.mantle.scale.set(1 + squirt * 0.08, 1 + squirt * 0.08, 1);
    bone.eyes.scale.y = blink(t);
    const yaw = -Math.cos(round) * 1.2 * sway + 0.2;
    turnWithin(bone.root, 0.22, yaw, -0.1 * Math.sin(yaw));
    settle(bone.root, [
      Math.sin(round) * 1.1 * sway,
      Math.sin(round * 2) * 0.22 * sway + Math.sin(t * 2.2) * 0.05 * sway,
      Math.cos(round) * 0.2,
    ], BIG);
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** Big eyes on the sides of its head, with the pupil in the shape of a W: two dips and a peak. */
function face(detail) {
  return {
    shapes: both((s) => ball(detail, [0.24 * s, 0, 0.02], [0.155, 0.165, 0.09], '#ffffff')),
    details: both((s) => [
      ...[-0.04, 0.04].map((dx) => ball(detail, [0.24 * s + dx, -0.025, 0.098], [0.052, 0.072, 0.028], INK, { size: 'small' })),
      ball(detail, [0.24 * s, -0.035, 0.108], [0.05, 0.035, 0.022], INK, { size: 'small' }),
      ball(detail, [0.27 * s, 0.015, 0.128], [0.026, 0.026, 0.014], '#ffffff', { size: 'tiny' }),
    ]),
  };
}

function armChains(detail) {
  const skin = new Color(SKIN);
  const pale = new Color(lighter(SKIN, 0.45));
  return Array.from({ length: ARMS }, (_, i) => ({
    name: `arm${i}-`,
    bones: ARM_BONES,
    length: ARM,
    shapes: [limb({
      length: ARM,
      rings: [5, 7, 10][detail.level],
      sides: [4, 5, 8][detail.level],
      radius: (s) => 0.085 * (1 - s * 0.72),
      colour: (s, angle, out) => out.copy(skin).lerp(pale, s * 0.8),
    })],
  }));
}

function longChains(detail) {
  return SIDES.map((_, i) => ({
    name: `long${i}-`,
    bones: LONG_BONES,
    length: LONG_ARM,
    shapes: [ribbon({
      length: LONG_ARM,
      rings: [8, 10, 14][detail.level],
      sides: [4, 5, 7][detail.level],
      // Thin, with a flat club at the end.
      half: (s) => 0.03 + 0.07 * Math.max(0, Math.sin(Math.PI * Math.max(0, (s - 0.72) / 0.28))) ** 0.7,
      thick: () => 0.028,
      colour: (s, angle, out) => out.set(s > 0.72 ? FIN : SKIN),
    })],
  }));
}

function finChains(detail) {
  const pale = new Color(FIN);
  const skin = new Color(SKIN);
  return SIDES.map((side) => ({
    name: fin(side),
    bones: FIN_BONES,
    length: FIN_LONG,
    shapes: [ribbon({
      length: FIN_LONG,
      rings: [10, 16, 24][detail.level],
      sides: [4, 6, 8][detail.level],
      centre: (s) => side * (0.03 + 0.13 * Math.sin(Math.PI * s) ** 0.5),
      half: (s) => 0.04 + 0.13 * Math.sin(Math.PI * s) ** 0.5,
      thick: () => 0.016,
      // Pale at the edge, the body's colour where it grows out.
      colour: (s, angle, out) => out.copy(Math.cos(angle) * side > -0.2 ? pale : skin),
    })],
  }));
}

/** @type {import('./rig.js').Kind} */
export const cuttlefish = {
  long: LONG,
  back: -0.07,
  fit: [1, 0, 0.26],
  sounds: [[0.1, 'flap'], [1, 'flap'], [1.9, 'grip'], [AIM + 0.05, 'out'], [FIRST, 'push'], [SECOND, 'push']],
  *shape(detail) {
    const chains = finChains(detail);
    yield;
    chains.push(...armChains(detail));
    yield;
    chains.push(...longChains(detail));
    yield;
    const look = face(detail);
    yield;
    const stripes = STRIPES.map((z, i) => {
      // A band just round the mantle where it is that far along.
      const round = Math.sqrt(1 - (z / MANTLE.long) ** 2) * 1.08;
      return {
        name: `stripe${i}`,
        in: 'mantle',
        at: [0, 0, z],
        details: [ball(detail, [0, 0, 0], [MANTLE.wide * round, MANTLE.high * round, 0.075], STRIPE, { size: 'mid' })],
      };
    });
    return {
      parts: [
        {
          name: 'mantle',
          at: [0, 0, MANTLE.z],
          shapes: [form(detail, [0, 0, 0], [MANTLE.wide, MANTLE.high, MANTLE.long], SKIN)],
        },
        ...stripes,
        {
          name: 'head',
          at: [0, 0, 0.37],
          shapes: [form(detail, [0, 0, 0], [0.34, 0.29, 0.3], SKIN)],
          details: [
            ...both((s) => ball(detail, [0.14 * s, -0.11, 0.24], [0.07, 0.04, 0.04], '#ff7f8f', { size: 'small' })),
            smile(detail, 0.065, [0, -0.07, 0.3]),
          ],
        },
        { name: 'eyes', in: 'head', at: [0, 0.09, 0.14], shapes: look.shapes, details: look.details },
      ],
      chains,
    };
  },
  moves,
};
