/**
 * @file The penguin. It waddles to the porthole, flops on its belly and
 * toboggans over the rim, pushing with its feet. In the water it flies: its
 * flippers beat like wings and its feet steer.
 */

import { cyl } from '../engine/geo.js';
import { arch, blink, clamp, ease, FLAT, lag, mix, route, span } from './motion.js';
import { ball, both, eyes, form } from './parts.js';

const BLACK = '#33517a';
const WHITE = '#f6f9fb';
const ORANGE = '#ff9d2e';
const FLOP = 1.15;
const SLIDE = 1.55;
const FLY = 2.0;
const LONG = 4.6;
const BIG = 1.15;

const SIDES = [1, -1];
const flipper = (s) => `flipper${s > 0 ? 'R' : 'L'}`;
const foot = (s) => `foot${s > 0 ? 'R' : 'L'}`;

/** The same turn, the short way round from `from`. */
const near = (angle, from) => from + Math.atan2(Math.sin(angle - from), Math.cos(angle - from));

function moves(at, floor) {
  const [x, y] = at;
  const ground = floor - y;
  const dir = x > 0.2 ? -1 : 1;
  const far = (wx, wy, z = 1.9) => [wx * dir - x, Math.max(wy - y, floor - y + 0.8), z];
  const slid = [1.0 * dir, -0.6, 1.5];
  const way = route([
    slid, far(1.35, y - 0.3), far(1.15, mix(y, 1.9, 0.65)), far(0.1, 2.05), far(-1.25, 1.2), far(-0.85, -0.3), far(0.1, -0.1), far(0.15, 1.0),
  ]);
  const flown = (f) => {
    const k = span(f, FLY, LONG - 0.1);
    return mix(k, ease(k), 0.55);
  };
  /** How far to the side it heads `f` seconds after it was freed, -1 to 1. */
  const sideways = (f) => {
    if (f < FLY) return dir;
    const { d } = way(flown(f));
    return clamp((d[0] / (Math.hypot(d[0], d[1]) || 1)) * 1.6 + 0.5) * 2 - 1;
  };

  function place(bone, position, size, thick, { yaw = 0, roll = 0, squash = 0 }) {
    bone.all.position.set(position[0], position[1], position[2]);
    bone.all.rotation.set(0, yaw, roll, 'ZYX');
    bone.all.scale.set(size * (1 + squash * 0.5), size * (1 - squash), size * thick);
  }

  /** Flippers: `spread` away from the body, `flap` towards belly and back. Feet: lifted. */
  function limbs(bone, { spread = [0.3, 0.3], flap = 0, lift = [0, 0], trail = 0, tail = 0 }) {
    SIDES.forEach((s, i) => {
      bone[flipper(s)].rotation.set(0, flap * s, spread[i] * s);
      const paw = bone[foot(s)];
      paw.position.y += lift[i] * 0.16 - trail * 0.08;
      paw.position.z -= trail * 0.12;
      paw.rotation.set(trail * 1.1 - lift[i] * 0.3, 0, trail * -0.2 * s);
    });
    bone.tail.rotation.z = tail;
  }

  function beak(bone, open) {
    bone.beak.rotation.x = open * 0.45;
  }

  function free(bone, { what, f, t, sway }) {
    const perk = what === 'wait' ? 0 : arch(f, 0, 0.3);
    // Waddling: rocking from foot to foot.
    const waddling = span(f, 0.2, 0.35) * (1 - span(f, FLOP - 0.15, FLOP));
    const step = Math.sin((f - 0.2) * 10.5) * waddling;
    const flop = ease(span(f, FLOP, SLIDE));
    const slide = ease(span(f, SLIDE, FLY));
    const push = span(f, SLIDE, SLIDE + 0.1) * (1 - span(f, FLY - 0.1, FLY));
    const kick = Math.sin((f - SLIDE) * 22) * push;
    const thick = mix(FLAT, 1, ease(span(f, 0.3, 1.0)));
    const size = mix(1, BIG, ease(span(f, SLIDE, 2.7)));
    const settled = ease(span(f, LONG - 0.55, LONG));
    const flying = ease(span(f, FLY, FLY + 0.25)) * (1 - settled);
    const phase = (f - FLY) * 14;

    const walked = ease(span(f, 0.3, FLOP));
    let position = [step * 0.1 * dir, Math.abs(step) * 0.07 + perk * 0.08, 0.03 + walked * 0.75];
    const lie = [dir * 0.25, -0.5, 1.15];
    position = position.map((v, i) => mix(v, lie[i], flop));
    position = position.map((v, i) => mix(v, slid[i], slide));
    position[1] += Math.sin(kick * 1.5) * 0.03;
    // Head up is no turn; on its belly it heads a quarter turn to the side.
    let roll = mix(step * -0.2, -dir * 1.5, flop);
    let yaw = dir * mix(0, 1.15, flop);
    if (f > FLY) {
      const there = way(flown(f));
      position = there.p;
      position[1] += Math.sin(t * 1.8) * 0.08 * sway * settled;
      const heading = near(Math.atan2(-there.d[0], there.d[1]), -dir * 1.5);
      roll = mix(-dir * 1.5, heading, ease(span(f, FLY, FLY + 0.25)));
      roll = mix(roll, near(Math.sin(t * 1.3) * 0.07 * sway, roll), settled);
      yaw = lag(sideways, f) * 1.15 * (1 - settled);
    }
    // As it gets round and lies down it comes forward: never back through the glass.
    position[2] = Math.max(position[2], 0.5 * size * thick - 0.06 + Math.abs(Math.sin(yaw)) * flop * 0.55);

    const idle = Math.sin(t * 1.5) * 0.04 * sway * (1 - span(f, 0, 0.2));
    place(bone, position, size, thick, { yaw, roll: roll + idle, squash: perk * 0.06 - arch(f, SLIDE - 0.1, SLIDE + 0.2) * 0.07 });
    const happy = span(f, LONG - 0.5, LONG);
    const cheer = Math.sin(t * 11) * 0.35 * sway * happy;
    limbs(bone, {
      spread: [0, 1].map(() => mix(mix(0.3 + Math.abs(step) * 0.35 + Math.sin(t * 2) * 0.04 * sway, 1.05, flop), 1.45, flying) + happy * 0.7 + cheer),
      flap: Math.sin(phase) * 0.85 * flying * sway,
      lift: [Math.max(0, step) + Math.max(0, kick), Math.max(0, -step) + Math.max(0, -kick)],
      trail: Math.max(flying, flop * (1 - slide) * 0.4),
      tail: Math.sin(t * 9) * 0.25 * sway * (waddling + happy),
    });
    // It looks left and right, and calls as it comes.
    const gaze = Math.sin(span(f, 0, 0.9) * Math.PI * 2);
    bone.head.rotation.set(flop * (1 - settled) * -0.35, gaze * 0.45 - dir * flop * (1 - settled) * 0.3 + Math.sin(t * 0.8) * 0.12 * sway * (1 - span(f, 0, 0.2)), 0);
    beak(bone, arch(f, 0.05, 0.35) + Math.max(0, Math.sin(t * 9)) * happy * sway);
    bone.eyes.scale.y = f > 0 && f < LONG ? 1 : blink(t);
  }

  /** It stands on the stone, shuffles, shakes its tail and flaps its flippers. */
  function sit(bone, { t, sway }) {
    const shuffle = Math.sin(t * 5) * Math.max(0, Math.sin(t * 0.7)) ** 2 * sway;
    const flaps = Math.max(0, Math.sin(t * 0.9 + 2)) ** 4 * sway;
    place(bone, [Math.sin(t * 0.7) * 0.2 * sway, ground + 1.03 * BIG, 0], BIG, 1, { roll: shuffle * 0.14 });
    limbs(bone, {
      spread: [0, 1].map(() => 0.3 + flaps * (0.7 + Math.sin(t * 12) * 0.35)),
      lift: [Math.max(0, shuffle) * 0.6, Math.max(0, -shuffle) * 0.6],
      tail: Math.sin(t * 9) * 0.3 * Math.max(0, Math.sin(t * 1.1)) * sway,
    });
    bone.head.rotation.set(0, Math.sin(t * 0.6) * 0.45 * sway, 0);
    beak(bone, Math.max(0, Math.sin(t * 8)) * flaps);
    bone.eyes.scale.y = blink(t);
  }

  /** It flies round the pool. */
  function swim(bone, { t, sway }) {
    const round = (t * 1.1) % (Math.PI * 2);
    const position = [Math.sin(round) * 1.2 * sway, -Math.cos(round) * 0.75 * sway, Math.cos(round) * 0.2];
    // Round a circle it heads a quarter turn on from where it is.
    const roll = round - Math.PI / 2;
    place(bone, position, BIG, 1, { yaw: Math.cos(round) * 1.15 * sway, roll: roll * sway });
    limbs(bone, { spread: [1.4, 1.4], flap: Math.sin(t * 11) * 0.8 * sway, trail: 1 });
    bone.head.rotation.set(-0.3, 0, 0);
    bone.eyes.scale.y = blink(t);
  }

  /** Flying by under water, beating its wings. */
  function pass(bone, { t, sway, dir }) {
    place(bone, [0, Math.sin(t * 2.2) * 0.12 * sway, 0], BIG, 1, { yaw: dir * 1.15, roll: -dir * (Math.PI / 2) + Math.cos(t * 2.2) * 0.14 * sway });
    limbs(bone, { spread: [1.4, 1.4], flap: Math.sin(t * 11) * 0.8 * sway, trail: 1 });
    // Its beak points where it goes, not down at the sand.
    bone.head.rotation.set(-1.25, 0, 0);
    bone.eyes.scale.y = blink(t);
  }

  const does = { wait: free, out: free, sit, swim, pass };
  return (bone, moment) => does[moment.what](bone, moment);
}

/** @type {import('./rig.js').Kind} */
export const penguin = {
  long: LONG,
  back: -0.008,
  fit: [0.88, 0, 0.035],
  sounds: [
    [0.35, 'step'], [0.65, 'step'], [0.95, 'step'], [SLIDE, 'push'], [1.8, 'push'], [FLY, 'out'],
    [2.35, 'flap'], [2.8, 'flap'], [3.25, 'flap'], [3.7, 'flap'],
  ],
  *shape(detail) {
    const fins = SIDES.map((s) => ({
      name: flipper(s),
      in: 'all',
      at: [0.44 * s, 0.1, 0],
      shapes: [ball(detail, [0.03 * s, -0.34, 0], [0.12, 0.42, 0.07], BLACK, { size: 'big' })],
    }));
    const feet = SIDES.map((s) => ({
      name: foot(s),
      in: 'all',
      at: [0.21 * s, -0.9, 0.08],
      shapes: [-0.09, 0, 0.09].map((dx) => ball(detail, [dx, -0.05, 0.12 - Math.abs(dx) * 0.4], [0.065, 0.055, 0.14], ORANGE, { size: 'small' })),
    }));
    yield;
    const face = eyes(detail, 0.15, 0, 0.35, 0.1, 0.01);
    const beakCone = (dy, len, r) => cyl({ c: [0, dy, len / 2], r, top: 0.012, len, sides: detail.sides, rot: null, axis: 'z' }, ORANGE, 0);
    yield;
    return {
      parts: [
        { name: 'all', at: [0, 0, 0] },
        ...fins,
        ...feet,
        { name: 'tail', in: 'all', at: [0, -0.82, -0.2], shapes: [ball(detail, [0, -0.08, -0.04], [0.14, 0.14, 0.07], BLACK)] },
        {
          name: 'body',
          in: 'all',
          at: [0, -0.22, 0],
          shapes: [form(detail, [0, 0, 0], [0.55, 0.72, 0.4], BLACK)],
          details: [form(detail, [0, -0.05, 0.16], [0.42, 0.6, 0.33], WHITE)],
        },
        {
          name: 'head',
          in: 'all',
          at: [0, 0.5, 0.02],
          shapes: [form(detail, [0, 0.08, 0], [0.42, 0.4, 0.36], BLACK)],
          details: [
            ...both((s) => ball(detail, [0.14 * s, 0.07, 0.24], [0.2, 0.22, 0.14], WHITE, { size: 'mid' })),
            ...both((s) => ball(detail, [0.3 * s, -0.04, 0.31], [0.06, 0.04, 0.03], '#ffb0b8', { size: 'small' })),
          ],
        },
        // White on the white of its face: without a line of its own round each eye.
        { name: 'eyes', in: 'head', at: [0, 0.14, 0], details: [...face.shapes, ...face.details] },
        { name: 'bill', in: 'head', at: [0, -0.01, 0.34], shapes: [beakCone(0, 0.3, 0.1)] },
        { name: 'beak', in: 'head', at: [0, -0.07, 0.33], shapes: [beakCone(0, 0.22, 0.075)] },
      ],
    };
  },
  moves,
};
