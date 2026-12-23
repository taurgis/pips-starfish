/**
 * @file The sea otter. Its long loose body follows its head through the
 * porthole. It breathes air, so it swims up first, its whole back half beating
 * up and down, takes a breath, and then rolls over and floats on its back,
 * paddling with its big webbed hind feet and tapping the shell on its chest.
 */

import { Color } from 'three';
import { cyl } from '../engine/geo.js';
import { aim, keys, layChain, ribbon, settle, turnWithin } from './lay-spine.js';
import { arch, blink, ease, FLAT, mix, route, span } from './motion.js';
import { ball, both, eyes, form, smile } from './parts.js';
import { INK } from '../../shared/colors.js';

const FUR = '#9c6440';
const BELLY = '#c8915f';
const FACE = '#e8c99c';
const MUZZLE = '#fbe9c8';
const PAW = '#6e432d';
const CLIMB = 1.95;
const BREATH = 2.9;
const BACKWARDS = 3.3;
const LONG = 4.6;
const BIG = 1.15;
const BONES = 15;
const BODY = 2.1;
/** The part of the spine that is in the middle of the animal. */
const MIDDLE = 5;
const UP = -Math.PI / 2;
const BACK_UP = Math.PI / 2;

const SIDES = [1, -1];
const girth = keys([[0, 0.25], [0.15, 0.33], [0.45, 0.36], [0.6, 0.31], [0.72, 0.17], [0.86, 0.11], [1, 0.045]]);
const name = (part, s) => `${part}${s > 0 ? 'R' : 'L'}`;

/**
 * The spine from the neck to the tip of the tail. `heading(s)` is the way it
 * goes across the picture. `roll` turns its belly: 0 towards us, a quarter turn
 * to the left of the heading, seen from the neck. `beat(s)` bends it towards
 * its belly and back.
 */
function spine(bone, { heading, roll, beat = () => 0 }) {
  const points = [];
  const faces = [];
  const headings = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < BONES; i++) {
    const s = i / (BONES - 1);
    const h = heading(s);
    const belly = [-Math.sin(h) * Math.sin(roll), Math.cos(h) * Math.sin(roll), Math.cos(roll)];
    const bend = beat(s);
    points.push([x + belly[0] * bend, y + belly[1] * bend, belly[2] * bend]);
    faces.push(belly);
    headings.push(h);
    x += (Math.cos(h) * BODY) / (BONES - 1);
    y += (Math.sin(h) * BODY) / (BONES - 1);
  }
  const [cx, cy] = points[MIDDLE];
  for (const p of points) {
    p[0] -= cx;
    p[1] -= cy;
  }
  layChain(bone, 'body', points, faces);
  return { points, faces, headings };
}

/** A place on the body: at bone `i`, `side` of the spine and `out` from the belly. */
function on({ points, faces, headings }, i, side, out) {
  const way = [Math.cos(headings[i]), Math.sin(headings[i]), 0];
  const face = faces[i];
  const across = [
    way[1] * face[2] - way[2] * face[1],
    way[2] * face[0] - way[0] * face[2],
    way[0] * face[1] - way[1] * face[0],
  ];
  return { p: points[i].map((v, k) => v + across[k] * side + face[k] * out), way, face };
}

/**
 * Head, paws, feet and shell on the spine as it lies now. `reach` swings a paw
 * from along the body (0) out from the belly and on towards the head (about 3),
 * `spread` sets them apart.
 */
function dress(bone, shape, { nod = 0, yaw = 0, tilt = 0, reach, spread = 0, kick, shell = 0, wink, whisk }) {
  const neck = on(shape, 0, 0, 0.03);
  bone.head.position.set(neck.p[0] - neck.way[0] * 0.2, neck.p[1] - neck.way[1] * 0.2, neck.p[2]);
  bone.head.rotation.set(nod, yaw, tilt);
  bone.eyes.scale.y = wink;
  bone.whiskers.scale.set(1, 1 + whisk * 0.3, 1);
  bone.whiskers.rotation.z = whisk * 0.08;
  SIDES.forEach((s, i) => {
    const shoulder = on(shape, 2, 0.21 * s, 0.22);
    aim(bone[name('paw', s)], shoulder.p, shoulder.way, shoulder.face);
    bone[name('paw', s)].rotateZ(-spread * s);
    bone[name('paw', s)].rotateX(reach[i]);
    const hip = on(shape, 9, 0.2 * s, 0.1);
    aim(bone[name('foot', s)], hip.p, hip.way, hip.face);
    bone[name('foot', s)].rotateZ(-0.3 * s);
    bone[name('foot', s)].rotateX(kick[i]);
  });
  // The shell comes out of the pouch under its arm.
  const chest = on(shape, 3, mix(0.15, 0, shell), mix(0.05, 0.42, shell));
  aim(bone.shell, chest.p, chest.way, chest.face);
  bone.shell.scale.setScalar(mix(0.3, 1, shell));
}

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const top = [0.15 - x, 1.75 - y, 2.05];
  const end = [0.05 - x, 0.8 - y, 2];
  const up = route([[0, 0, 1.15], [0.45 - x * 0.6, 0.55 - y * 0.4, 1.8], [0.75 - x, 1.35 - y, 2], top]);
  const down = route([top, [-0.45 - x, 1.55 - y, 2.1], [-0.45 - x, 0.95 - y, 2.1], end]);
  const climbing = (f) => ease(span(f, CLIMB, BREATH));

  function free(bone, { f, t, sway }) {
    const size = mix(0.9, BIG, ease(span(f, 1.5, 2.6)));
    const thick = mix(FLAT, 1, ease(span(f, 0.45, 1.2)));
    const through = arch(f, 1.05, 2);
    const unwound = ease(span(f, 1.1, CLIMB));
    const climb = climbing(f);
    const breath = arch(f, BREATH - 0.2, BACKWARDS + 0.2);
    const over = ease(span(f, BACKWARDS, LONG - 0.35));
    const floating = ease(span(f, BACKWARDS + 0.5, LONG - 0.2));
    const swims = span(f, CLIMB - 0.2, CLIMB + 0.2) * (1 - over);
    const lean = f > CLIMB && f < BREATH ? -up(climb).d[0] * 0.18 * arch(f, CLIMB, BREATH) : 0;
    const stroke = (f - CLIMB) * 11;

    const shape = spine(bone, {
      // Curled up behind the glass, long as it gets through, level on its back.
      heading: (s) => UP * (1 - over)
        + mix(2.9, 0.15, unwound) * span(s, 0.45, 1) ** 1.3 * (1 - floating)
        + Math.sin(f * 13 - s * 7) * 0.22 * through * s
        + lean * (1 + s) + floating * (s ** 2) * 0.35
        + Math.sin(t * 1.4 - s * 3) * 0.05 * sway * s,
      // On the way it shows us its side, and at the end it rolls right round.
      roll: mix(0, -0.85, ease(span(f, CLIMB, CLIMB + 0.4))) * (1 - over)
        + over * (BACK_UP + Math.PI * 2),
      beat: (s) => Math.sin(stroke - s * 4.5) * 0.17 * s * s * swims,
    });

    const busy = f > 0 && f < LONG;
    const grip = arch(f, 0.65, 1.85);
    const tap = Math.sin(t * 9) * 0.22 * sway * floating;
    const fidget = Math.sin(t * 2.3) * 0.12 * sway * (1 - span(f, 0, 0.3));
    dress(bone, shape, {
      nod: -arch(f, 0, 0.45) * 0.25 - breath * 0.55 - arch(f, CLIMB, BREATH) * 0.25,
      yaw: Math.sin(t * 0.7) * 0.3 * sway * (1 - span(f, 0, 0.4)) - climb * 0.35 * (1 - over) + floating * 0.25,
      tilt: Math.sin(t * 0.9) * 0.08 * sway + floating * 0.15,
      reach: [1, -1].map((s) => mix(0.9 + fidget * s, 0.35, swims) + grip * 1.1 + floating * (0.75 + tap * s)),
      spread: grip * 0.85 - floating * 0.1,
      kick: [0, 1].map((i) => mix(0.5, 0.1, swims)
        + Math.sin(stroke - 4 + i * 0.3) * 0.55 * swims
        + Math.sin(t * 5 + i * Math.PI) * 0.45 * sway * floating),
      shell: ease(span(f, LONG - 0.75, LONG - 0.35)),
      wink: busy ? mix(1, 0.15, breath * span(f, BREATH, BREATH + 0.15)) : blink(t),
      whisk: Math.sin(t * 8) * sway * (1 - span(f, 0.45, 0.7)) + breath,
    });

    let place = [0, arch(f, 0, 0.5) * 0.08, 0.03 + 1.12 * ease(span(f, 0.4, CLIMB))];
    if (f > CLIMB) {
      const there = f < BREATH ? up(climb).p : down(ease(span(f, BREATH + 0.15, LONG - 0.25))).p;
      const joined = ease(span(f, CLIMB, CLIMB + 0.3));
      place = place.map((v, i) => mix(v, there[i], joined));
      place[1] += Math.sin(t * 1.7) * 0.06 * sway * floating;
    }
    place[2] = Math.max(place[2], 0.8 * size * thick - 0.08);
    turnWithin(bone.root, 0.12 * floating, 0, Math.sin(t * 0.8) * 0.04 * sway * floating);
    // Its chest swells with the breath.
    settle(bone.root, place, size, thick, 1 + breath * 0.05, 1 + through * 0.08);
  }

  /** Sitting up on a stone, washing its face with both paws. */
  function sit(bone, { t, sway }) {
    const rub = (t % 5) / 5 < 0.65 ? ease(span(t % 5, 0, 0.5)) * (1 - ease(span(t % 5, 2.8, 3.25))) : 0;
    const shape = spine(bone, {
      heading: (s) => UP + 1.75 * span(s, 0.42, 0.75) + Math.sin(t * 1.2) * 0.04 * sway * (1 - s),
      roll: 0,
    });
    dress(bone, shape, {
      nod: rub * (0.2 + Math.sin(t * 9) * 0.07 * sway),
      yaw: Math.sin(t * 0.6) * 0.35 * sway * (1 - rub),
      tilt: Math.sin(t * 4.5) * 0.12 * sway * rub,
      reach: [1, -1].map((s) => mix(0.7, 2.75 + Math.sin(t * 9 + s) * 0.25 * sway, rub)),
      spread: -0.18 * rub,
      kick: [1.35, 1.35],
      wink: rub > 0.5 ? 0.15 : blink(t),
      whisk: Math.sin(t * 8) * sway * 0.5,
    });
    const lowest = Math.min(...shape.points.map((p, i) => p[1] - girth(i / (BONES - 1))));
    settle(bone.root, [0, ground - lowest * BIG + 0.14, 0], BIG);
  }

  /** Afloat on its back, rolling right over now and then, as they do to wash. */
  function swim(bone, { t, sway }) {
    const turn = ease(span(t % 8, 5.2, 7)) * sway;
    const shape = spine(bone, {
      heading: (s) => s ** 2 * 0.35 + Math.sin(t * 1.4 - s * 3) * 0.07 * sway * s,
      roll: BACK_UP + turn * Math.PI * 2,
    });
    dress(bone, shape, {
      yaw: 0.25,
      tilt: 0.15 + Math.sin(t * 0.9) * 0.1 * sway,
      reach: [1, -1].map((s) => 1.65 + Math.sin(t * 9) * 0.22 * sway * s),
      spread: -0.1,
      kick: [0, 1].map((i) => 0.5 + Math.sin(t * 5 + i * Math.PI) * 0.45 * sway),
      shell: 1,
      wink: blink(t),
      whisk: Math.sin(t * 8) * sway * 0.4,
    });
    turnWithin(bone.root, 0.12, Math.sin(t * 0.3) * 0.15 * sway, 0);
    settle(bone.root, [Math.sin(t * 0.35) * 0.65 * sway, Math.sin(t * 1.7) * 0.07 * sway, 0], BIG);
  }

  const does = { wait: free, out: free, sit, swim };
  return (bone, moment) => does[moment.what](bone, moment);
}

function head(detail) {
  const look = eyes(detail, 0.15, 0, 0.3, 0.085, 0.008);
  return {
    look,
    shapes: [
      form(detail, [0, 0.02, 0], [0.36, 0.32, 0.3], FACE),
      ...both((s) => ball(detail, [0.3 * s, 0.24, -0.02], [0.09, 0.085, 0.055], PAW, { size: 'small' })),
    ],
    details: [
      ...both((s) => ball(detail, [0.085 * s, -0.1, 0.27], [0.115, 0.09, 0.09], MUZZLE)),
      ball(detail, [0, -0.045, 0.37], [0.075, 0.048, 0.04], INK, { size: 'small' }),
      smile(detail, 0.075, [0, -0.13, 0.36]),
    ],
  };
}

function whiskers(detail) {
  return both((s) => [-0.2, 0.08, 0.34].map((angle) => cyl({
    c: [0.29 * s, -0.11 + angle * 0.11, 0.3], r: 0.008, top: 0.004, len: 0.24,
    sides: 3 + detail.level, rot: [0, 0, -Math.PI / 2 * s + angle * s],
  }, '#fff6dc', 0)));
}

/** @type {import('./rig.js').Kind} */
export const otter = {
  long: LONG,
  back: -0.06,
  fit: [0.78, 0, -0.04],
  sounds: [[0.75, 'grip'], [CLIMB - 0.05, 'out'], [CLIMB + 0.15, 'push'], [CLIMB + 0.72, 'push'], [BREATH + 0.05, 'splash'], [LONG - 0.3, 'bump']],
  *shape(detail) {
    const fur = new Color(FUR);
    const belly = new Color(BELLY);
    const chain = {
      name: 'body',
      bones: BONES,
      length: BODY,
      shapes: [ribbon({
        length: BODY,
        rings: [14, 20, 28][detail.level],
        sides: [7, 9, 13][detail.level],
        half: girth,
        thick: (s) => girth(s) * (s > 0.68 ? 0.6 : 0.86),
        colour: (s, angle, out) => out.copy(Math.sin(angle) > 0.5 && s < 0.6 ? belly : fur),
      })],
    };
    yield;
    const face = head(detail);
    yield;
    const bristles = whiskers(detail);
    yield;
    const paw = () => [
      ball(detail, [0, 0.14, 0], [0.1, 0.19, 0.085], FUR),
      ball(detail, [0, 0.31, 0.01], [0.105, 0.09, 0.08], PAW),
    ];
    const foot = () => [
      ball(detail, [0, 0.14, 0], [0.11, 0.17, 0.07], FUR),
      ball(detail, [0, 0.34, 0], [0.17, 0.2, 0.035], PAW),
      ...[-0.1, 0, 0.1].map((tx) => ball(detail, [tx, 0.51, 0], [0.05, 0.065, 0.03], PAW, { size: 'tiny' })),
    ];
    const paws = SIDES.map((s) => ({ name: name('paw', s), at: [0, 0, 0], shapes: paw() }));
    yield;
    const feet = SIDES.map((s) => ({ name: name('foot', s), at: [0, 0, 0], shapes: foot() }));
    yield;
    return {
      parts: [
        { name: 'head', at: [0, 0, 0], shapes: face.shapes, details: face.details },
        { name: 'eyes', in: 'head', at: [0, 0.07, 0], shapes: face.look.shapes, details: face.look.details },
        { name: 'whiskers', in: 'head', at: [0, 0, 0], details: bristles },
        ...paws,
        ...feet,
        {
          name: 'shell',
          at: [0, 0, 0],
          shapes: [ball(detail, [0, 0, 0], [0.19, 0.17, 0.08], '#ff9ab0')],
          details: [-0.09, 0, 0.09].map((tx) => ball(detail, [tx, 0, 0.065], [0.018, 0.13, 0.025], '#ffd4dd', { size: 'tiny' })),
        },
      ],
      chains: [chain],
    };
  },
  moves,
};
