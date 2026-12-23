/**
 * @file The small fish that pass by on the start screen: three of one shape in
 * their own colours, and a school of little ones. Like a real fish of this shape
 * they swim with their tail, which beats from side to side, and they steady
 * themselves with the small fins behind the head. They are kinds in the form of
 * `animals/rig.js`, but they only ever pass by: no porthole, no rock.
 */

import { blink } from '../animals/motion.js';
import { ball, both, form } from '../animals/parts.js';
import { INK } from '../../shared/colors.js';

/** How far a fish turns its nose towards us, so that the beat of its tail shows. */
const SHOWN = 0.3;

const COLOURS = Object.freeze({
  gold: { skin: '#ffb637', band: '#fff3cf', fin: '#ff8a3d' },
  blue: { skin: '#4fb0ea', band: '#2f6fb8', fin: '#ffd23f' },
  coral: { skin: '#ff8d8a', band: '#ffe0d2', fin: '#e8566f' },
});

/** Where the little ones of a school swim, and how large each is. */
const SCHOOL = Object.freeze([
  [0.95, 0.05, 0.4], [0.3, 0.42, 0.34], [0.18, -0.34, 0.37], [-0.45, 0.12, 0.4], [-0.9, 0.5, 0.3], [-1.02, -0.26, 0.33],
]);

/** The shapes of one fish that heads to +x: its body and, apart, its tail. */
function fish(detail, { skin, band, fin }, { name = '', small = false } = {}) {
  const eye = small ? 'small' : 'mid';
  const body = {
    name: `body${name}`,
    at: [0, 0, 0],
    shapes: [
      form(detail, [0.04, 0, 0], [0.44, 0.31, 0.17], skin),
      ball(detail, [-0.03, 0.29, 0], [0.19, 0.13, 0.03], fin, { rot: [0, 0, 0.25] }),
      ball(detail, [-0.08, -0.27, 0], [0.11, 0.09, 0.03], fin, { rot: [0, 0, -0.35] }),
    ],
    details: [
      ball(detail, [-0.04, 0, 0], [0.09, 0.322, 0.184], band, { size: eye }),
      ...(small ? [] : [ball(detail, [-0.22, 0, 0], [0.065, 0.268, 0.155], band)]),
      ...both((s) => [
        ball(detail, [0.27, 0.07, 0.135 * s], [0.095, 0.105, 0.04], '#ffffff', { size: eye }),
        ball(detail, [0.29, 0.065, 0.168 * s], [0.058, 0.07, 0.022], INK, { size: eye }),
        ball(detail, [0.31, 0.1, 0.186 * s], [0.022, 0.022, 0.012], '#ffffff', { size: 'tiny' }),
      ]),
      ...(small ? [] : [
        ...both((s) => ball(detail, [0.25, -0.09, 0.145 * s], [0.06, 0.04, 0.02], '#ff7f96', { size: 'small' })),
        ball(detail, [0.475, -0.045, 0], [0.022, 0.02, 0.05], INK, { size: 'tiny' }),
      ]),
    ],
  };
  const tail = {
    name: `tail${name}`,
    in: body.name,
    at: [-0.34, 0, 0],
    shapes: [
      ball(detail, [-0.05, 0, 0], [0.14, 0.1, 0.07], skin),
      ...[1, -1].map((s) => ball(detail, [-0.25, 0.11 * s, 0], [0.17, 0.085, 0.028], fin, { rot: [0, 0, -0.7 * s] })),
    ],
  };
  const fins = small ? [] : [1, -1].map((s) => ({
    name: `${s > 0 ? 'finR' : 'finL'}${name}`,
    in: body.name,
    at: [0.1, -0.08, 0.16 * s],
    shapes: [ball(detail, [-0.09, -0.03, 0], [0.12, 0.07, 0.025], fin, { rot: [0, 0, 0.35] })],
  }));
  return [body, tail, ...fins];
}

/** Nose the way it goes, a little towards us. */
const heading = (dir) => (dir > 0 ? -SHOWN : Math.PI + SHOWN);

/**
 * One beat of body and tail: the head swings a little one way, the tail much
 * further the other way, a moment later.
 */
function beat(body, tail, phase, dir, sway) {
  body.rotation.set(0, heading(dir) + Math.sin(phase) * 0.09 * sway, 0);
  tail.rotation.y = Math.sin(phase - 1.5) * 0.6 * sway;
}

/**
 * @param {((detail: any) => any[])[]} shapes what it is made of, a step each
 * @returns {import('../animals/rig.js').Kind}
 */
function kind(shapes, moves) {
  return {
    long: 1,
    back: 0,
    sounds: [],
    *shape(detail) {
      const parts = [];
      for (const shape of shapes) {
        yield;
        parts.push(...shape(detail));
      }
      return { parts };
    },
    moves: () => moves,
  };
}

const single = (colour) => kind([(detail) => fish(detail, colour)], (bone, { t, sway, dir }) => {
  const phase = t * 8;
  beat(bone.body, bone.tail, phase, dir, sway);
  bone.body.position.y = Math.sin(t * 1.7) * 0.05 * sway;
  bone.body.scale.y = blink(t) < 0.6 ? 0.98 : 1;
  for (const s of [1, -1]) bone[s > 0 ? 'finR' : 'finL'].rotation.y = (0.35 + Math.sin(t * 5.5) * 0.45 * sway) * -s;
});

const school = kind(
  SCHOOL.map((_, i) => (detail) => fish(detail, i % 3 === 1 ? COLOURS.gold : COLOURS.blue, { name: `${i}`, small: true })),
  (bone, { t, sway, dir }) => {
    SCHOOL.forEach(([x, y, size], i) => {
      const body = bone[`body${i}`];
      // No two beat in step, and each drifts a little in its place.
      beat(body, bone[`tail${i}`], t * (10 + (i % 3)) + i * 2.1, dir, sway);
      body.position.set(
        dir * (x + Math.sin(t * 1.3 + i * 2.4) * 0.09 * sway),
        y + Math.sin(t * 1.9 + i * 1.7) * 0.08 * sway,
        Math.sin(i * 2.7) * 0.2,
      );
      body.scale.setScalar(size);
    });
  },
);

export const FISH = Object.freeze({
  'fish-gold': single(COLOURS.gold),
  'fish-blue': single(COLOURS.blue),
  'fish-coral': single(COLOURS.coral),
  school,
});
