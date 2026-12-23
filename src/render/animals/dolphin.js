/**
 * @file The dolphin. It slips through the porthole beak first and, since it
 * breathes air, goes up before anything else and blows. All its power comes from
 * its tail, whose flukes beat up and down, not from side to side as a fish's do.
 * Then it goes round in one long loop.
 */

import { Color } from 'three';
import { blob, soft } from '../engine/geo.js';
import { INK } from '../../shared/colors.js';
import { aside, layBody, path, pin } from './long-body.js';
import { arch, away, blink, clamp, ease, mix, span } from './motion.js';
import { ball, both, form, limb } from './parts.js';

const BLUE = '#5b9fd8';
const DARK = '#3f7fb8';
const PALE = '#e8f4fa';
const BONES = 11;
const THROUGH = 1.15;
const UP = 2.05;
const LONG = 4.6;
const BIG = 1.1;
const BUBBLES = 5;

/** A thin stock before the flukes, deepest past the middle, into a round forehead. */
const radius = (k) => 0.07 + 0.3 * Math.sin(Math.PI * Math.min(1, k * 0.74)) ** 1.3;

/** Curled up behind the glass with its belly inwards, tail first; the head is at the last. */
const CURL = [[0.6, -0.42], [0.1, -0.68], [-0.5, -0.42], [-0.6, 0.15], [-0.18, 0.5]];

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  // Away from the nearer side. Mirrored, it rolls over to keep its belly inside the turns.
  const dir = away(x);
  const over = dir > 0 ? 0 : Math.PI;
  const far = (wx, wy, z = 1.9) => [wx * dir - x, Math.max(wy - y, floor - y + 0.8), z];
  // Up and out, less far where the porthole is high already.
  const rise = Math.min(1.35, 2.15 - y);
  const way = path([
    ...CURL.map(([a, b]) => [a * dir, b, 0.03]),
    [0.3 * dir, Math.min(0.75, rise * 0.7), 0.4], [0.65 * dir, rise, 1.1],
    far(0.8, 2.15), far(1.3, 2.15), far(1.75, 1.4), far(1.15, 0.15), far(-0.3, -0.15), far(-1.5, 0.75), far(-1.15, 1.95), far(0.45, 2.05),
  ]);
  const start = way.to(4);
  const through = way.to(6);
  const top = way.to(7);
  const pool = path([0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = (-i / 8) * Math.PI * 2;
    return [Math.cos(a) * 1.35, Math.sin(a) * 0.85, Math.cos(a) * 0.15];
  }), true);
  /** A straight way to either side, for passing by. */
  const straight = [1, -1].map((side) => path([[-4 * side, 0, 0], [-1.3 * side, 0, 0], [1.3 * side, 0, 0], [4 * side, 0, 0]]));
  const rest = path([[-1.35, ground + 0.87, 0], [-0.7, ground + 0.52, 0], [0, ground + 0.58, 0], [0.55, ground + 0.62, 0], [0.95, ground + 0.84, 0]]);

  /** Fins, head and breath on a body laid along `spine`. */
  function dress(bone, spine, size, { roll = 0, beat = 0, paddle = 0, gape = 0, blow = -1, shut = 1, loose = false }) {
    layBody(bone, 'spine', BONES, spine, { size, radius, roll, loose });
    const tail = spine(0);
    // The flukes lead the beat: they tip against the way they are moved.
    pin(bone.flukes, tail, { size, half: 0.5, roll, loose, turn: beat * Math.cos(roll) });
    pin(bone.dorsal, spine(0.56), { side: -radius(0.56) * 0.9, size, half: 0.1, roll, loose });
    for (const s of [1, -1]) {
      pin(bone[s > 0 ? 'finR' : 'finL'], spine(0.7), {
        side: radius(0.7) * 0.6, front: s * 0.26, size, half: 0.36, roll, loose, turn: paddle * s * 0.5,
      });
    }
    const head = spine(1);
    for (const name of ['head', 'jaw', 'eyes']) {
      pin(bone[name], head, { ahead: 0.06, size, half: 0.33, roll, loose, turn: name === 'jaw' ? gape * Math.cos(roll) : 0 });
    }
    bone.jaw.position.z += 0.001;
    bone.eyes.scale.y *= shut;
    // Bubbles out of the hole on top of its head.
    const vent = aside(head, -0.3 * size * Math.cos(roll));
    for (let i = 0; i < BUBBLES; i++) {
      const k = blow < 0 ? 0 : clamp(blow * 1.5 - i * 0.12);
      const node = bone[`bubble${i}`];
      // It grows, rises and is gone, and only then goes back to the hole.
      const shown = Math.max(0.001, span(k, 0, 0.15) * (1 - span(k, 0.6, 0.8)) * (0.6 + (i % 3) * 0.3));
      const risen = Math.min(1, k / 0.8) * (1 - span(k, 0.8, 1));
      node.position.set(
        vent.p[0] + Math.sin(i * 2.4) * 0.4 * risen,
        vent.p[1] + risen * (0.55 + (i % 2) * 0.3),
        vent.p[2] + 0.02,
      );
      node.scale.setScalar(shown);
    }
  }

  function free(bone, { what, f, t, sway }) {
    const size = mix(1, BIG, ease(span(f, THROUGH, 2.4)));
    // Out, up, and round: one way, never stopping except to breathe.
    let d = mix(start, through, ease(span(f, 0.45, THROUGH + 0.2)));
    d = mix(d, top, ease(span(f, THROUGH, UP)));
    const round = span(f, UP + 0.15, LONG - 0.1);
    d = mix(d, way.total, mix(round, ease(round), 0.6));
    const settled = ease(span(f, LONG - 0.6, LONG));
    const going = ease(span(f, 0.45, 0.9)) * (1 - 0.6 * settled);
    const phase = f * 11 + t * 1.1;
    const amp = (0.24 * going * (1 - 0.6 * arch(f, UP - 0.25, UP + 0.4)) + 0.05 * settled) * sway;
    const bob = Math.sin(t * 1.6) * 0.09 * sway * settled;
    const long = start * size;
    const spine = (k) => {
      const spot = way.at(d - (1 - k) * Math.min(long, d));
      const wave = Math.sin(phase - (1 - k) * 2.6) * ((1 - k) ** 2 - 0.12 * k) * amp * -dir;
      const moved = aside(spot, wave);
      moved.p[1] += bob;
      return moved;
    };
    const chatter = arch(f, 0.05, 0.45) + settled;
    dress(bone, spine, size, {
      roll: over,
      beat: Math.cos(phase - 2.6) * 0.5 * going * sway * dir,
      paddle: Math.sin(phase * 0.5) * 0.5 * going,
      gape: what === 'wait' ? 0 : Math.max(0, Math.sin(f * 24 + t)) * 0.3 * chatter * sway,
      blow: f > UP - 0.1 && f < UP + 0.75 ? span(f, UP - 0.1, UP + 0.75) : -1,
      shut: f > 0 && f < LONG ? 1 : blink(t),
    });
  }

  /** At low water it lies on the stone and lifts head and flukes, chattering. */
  function sit(bone, { t, sway }) {
    const lift = Math.max(0, Math.sin(t * 0.9)) * 0.22 * sway;
    const spine = (k) => {
      const spot = rest.at(k * rest.total);
      spot.p[1] += lift * Math.max(0, 1 - k * 2.5) + lift * 0.5 * Math.max(0, k * 2.5 - 1.5);
      return spot;
    };
    const chat = Math.max(0, Math.sin(t * 0.5 + 3)) ** 3 * sway;
    dress(bone, spine, BIG, { loose: true, beat: -lift * 0.8, gape: Math.max(0, Math.sin(t * 14)) * 0.3 * chat, shut: blink(t) });
  }

  /** Loops of the pool, its flukes beating. */
  function swim(bone, { t, sway }) {
    const phase = t * 7.5;
    const d = t * 1.8;
    const long = start * BIG * 0.85;
    const spine = (k) => aside(pool.at(d - (1 - k) * long), Math.sin(phase - (1 - k) * 2.6) * ((1 - k) ** 2 - 0.12 * k) * 0.22 * sway);
    dress(bone, spine, BIG, {
      loose: true,
      beat: Math.cos(phase - 2.6) * 0.5 * sway, paddle: Math.sin(phase * 0.5) * 0.4 * sway,
      blow: (t % 6) < 0.8 ? (t % 6) / 0.8 : -1, shut: blink(t),
    });
  }

  /** Passing by, its flukes beating up and down. */
  function pass(bone, { t, sway, dir }) {
    const phase = t * 7.5;
    const long = start * BIG * 0.85;
    const line = straight[dir > 0 ? 0 : 1];
    const nose = (line.total + long) / 2;
    const spine = (k) => aside(line.at(nose - (1 - k) * long), Math.sin(phase - (1 - k) * 2.6) * ((1 - k) ** 2 - 0.12 * k) * 0.26 * sway);
    dress(bone, spine, BIG, {
      loose: true,
      roll: dir > 0 ? 0 : Math.PI,
      beat: Math.cos(phase - 2.6) * 0.5 * sway * dir, paddle: Math.sin(phase * 0.5) * 0.4 * sway, shut: blink(t),
    });
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** Blue on its back (-x of the body when it heads right), pale on its belly. */
function trunk(detail) {
  const blue = new Color(BLUE);
  const dark = new Color(DARK);
  const pale = new Color(PALE);
  return {
    name: 'spine',
    bones: BONES,
    length: 1,
    shapes: [limb({
      length: 1,
      rings: [10, 13, 18][detail.level],
      sides: [7, 9, 12][detail.level],
      radius,
      colour: (s, angle, out) => {
        const side = Math.cos(angle);
        out.copy(blue).lerp(dark, clamp((-side - 0.45) * 2.5)).lerp(pale, clamp((side - 0.15) * 3) * clamp(s * 2.2 - 0.3));
      },
    })],
  };
}

/** A flat blade that sweeps back to a point. */
function blade(detail, c, r, rot, sweep) {
  return blob({
    c,
    r,
    rot,
    seg: detail.small,
    shape: (v, u) => {
      const out = Math.max(0, u.x * sweep[0] + u.z * sweep[1]);
      v.y -= out * out * 0.16;
    },
  }, soft(DARK), 0);
}

/**
 * Its two flukes on the thin end of its tail, swept back, with a notch between them. They lie flat,
 * turned a little so that we see them from above and not only their edge.
 */
function flukes(detail) {
  const lobe = (s) => blob({
    c: [0, -0.1, 0.17 * s],
    r: [0.035, 0.125, 0.27],
    seg: detail.mid,
    shape: (v, u) => {
      const out = Math.max(0, u.z * s);
      v.y = v.y * (1 - 0.5 * out) - out * out * 0.2;
    },
  }, soft(DARK), 0);
  const stock = ball(detail, [0, 0, 0], [0.085, 0.2, 0.08], BLUE);
  return [stock, ...[1, -1].map(lobe)].map((g) => g.rotateY(0.85));
}

/** @type {import('./rig.js').Kind} */
export const dolphin = {
  long: LONG,
  back: -0.045,
  fit: [0.8, 0.025, 0.13],
  mirrors: true,
  sounds: [[0.15, 'step'], [0.3, 'step'], [THROUGH, 'out'], [1.45, 'push'], [UP, 'puff'], [2.6, 'push'], [3.1, 'push'], [3.6, 'splash'], [4.45, 'step']],
  *shape(detail) {
    const chains = [trunk(detail)];
    yield;
    const part = (name, shapes, details) => ({ name, at: [0, 0, 0], shapes, details });
    const eyeball = (s) => [
      ball(detail, [-0.02, 0.05, 0.27 * s], [0.085, 0.1, 0.045], '#ffffff'),
    ];
    const pupil = (s) => [
      ball(detail, [-0.02, 0.06, 0.31 * s], [0.055, 0.07, 0.025], INK),
      ball(detail, [-0.04, 0.09, 0.335 * s], [0.02, 0.02, 0.01], '#ffffff', { size: 'tiny' }),
    ];
    const bubbles = Array.from({ length: BUBBLES }, (_, i) => part(`bubble${i}`, [], [
      ball(detail, [0, 0, 0], [0.1, 0.1, 0.1], '#d9f6ff', { size: 'tiny' }),
    ]));
    yield;
    return {
      parts: [
        part('flukes', flukes(detail)),
        part('dorsal', [blade(detail, [-0.13, -0.04, 0], [0.2, 0.13, 0.04], [0, 0, 0.55], [-1, 0])]),
        ...[1, -1].map((s) => part(s > 0 ? 'finR' : 'finL', [blade(detail, [0.2, -0.16, 0], [0.25, 0.1, 0.045], [0, 0, -0.75], [1, 0])])),
        part('head', [
          form(detail, [-0.02, 0.02, 0], [0.31, 0.32, 0.3], BLUE),
          ball(detail, [0, 0.36, 0], [0.1, 0.25, 0.115], BLUE, { size: 'big' }),
        ], [
          ball(detail, [-0.3, -0.02, 0], [0.03, 0.06, 0.05], INK, { size: 'tiny' }),
          ...both((s) => ball(detail, [0.13, -0.02, 0.25 * s], [0.07, 0.06, 0.03], '#ffb0b8', { size: 'small' })),
        ]),
        part('jaw', [ball(detail, [0.085, 0.31, 0], [0.075, 0.25, 0.1], PALE, { size: 'big' })]),
        part('eyes', [...eyeball(1), ...eyeball(-1)], [...pupil(1), ...pupil(-1)]),
        ...bubbles,
      ],
      chains,
    };
  },
  moves,
};
