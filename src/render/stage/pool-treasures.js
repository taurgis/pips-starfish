/**
 * @file The eight treasures of the tide pool, one for each clever moment of
 * core/feats.js, built by code. All that a child has earned are glued into one
 * skinned mesh (animals/rig.js), so that eight cost as much as one. Each does
 * something of its own, and more of it when it is tapped: the snail comes out of
 * its shell, the chest and the clam open, the moon fish rows.
 */

import { INK } from '../../shared/colors.js';
import { box, cyl, ring, soft, tube } from '../engine/geo.js';
import { ball, darker, form } from '../animals/parts.js';
import { clamp, ease, mix } from '../animals/motion.js';

/** Seconds a treasure is busy after a tap. */
export const POKE_S = 2.2;

const BRASS = '#d9a441';
const SHELL = '#ef9d6a';
const CREAM = '#ffe6c2';
const FLESH = '#d9b59a';
const MOON = '#b9c9e8';
const WOOD = '#b9783f';
const GOLD = '#f6c945';
const PEARL = '#fdfaff';
const IRON = '#5d7288';

/** How far through its dance it is, 0 to 1 and back, from the seconds that are left. */
const busy = (poke) => Math.sin(clamp(poke / POKE_S) * Math.PI);

const part = (name, at, shapes = [], details = [], within) => ({ name, ...(within ? { in: within } : {}), at, shapes, details });

/** @typedef {{ make(d: any, n: string): any[], move(bone: any, n: string, t: number, poke: number, calm: number): void }} Treasure */

/** @type {Record<string, Treasure>} */
export const TREASURES = {
  // The shortest way: a compass, whose needle looks for north and spins when tapped.
  shortest: {
    make: (d, n) => [
      part(n, [0, 0, 0], [
        cyl({ c: [0, 0.44, 0], r: 0.42, len: 0.18, axis: 'z', sides: d.sides + 8 }, soft(BRASS), 0),
        ring({ c: [0, 0.93, 0], radius: 0.09, tube: 0.035, seg: d.ring }, BRASS, 0),
        ball(d, [0, 0.04, 0], [0.3, 0.07, 0.2], '#e3c27f'),
      ], [
        cyl({ c: [0, 0.44, 0.02], r: 0.33, len: 0.18, axis: 'z', sides: d.sides + 8 }, CREAM, 0),
        ...[0, 1, 2, 3].map((i) => ball(d, [Math.sin(i * Math.PI / 2) * 0.26, 0.44 + Math.cos(i * Math.PI / 2) * 0.26, 0.12], [0.028, 0.028, 0.015], INK, { size: 'tiny' })),
      ]),
      part(`${n}-needle`, [0, 0.44, 0.14], [], [
        ball(d, [0, 0.11, 0], [0.055, 0.14, 0.03], '#e4564c'),
        ball(d, [0, -0.11, 0], [0.055, 0.14, 0.03], IRON),
        ball(d, [0, 0, 0.03], [0.045, 0.045, 0.03], BRASS, { size: 'small' }),
      ], n),
    ],
    move(bone, n, t, poke, calm) {
      const spin = poke > 0 ? ease(1 - poke / POKE_S) * Math.PI * 4 : 0;
      bone[`${n}-needle`].rotation.z = -0.6 + (Math.sin(t * 1.9) * 0.16 + Math.sin(t * 5.1) * 0.04) * calm + spin;
    },
  },

  // A way of your own: a spiral shell with a snail in it that feels about with its eyes.
  own: {
    make: (d, n) => {
      const whorls = Array.from({ length: 8 }, (_, k) => {
        const r = 0.29 * 0.82 ** k;
        const turn = 0.5 + k * 0.95;
        const away = 0.19 * 0.86 ** k;
        return ball(d, [0.14 + Math.cos(turn) * away, 0.34 + Math.sin(turn) * away, 0.02 + k * 0.022], [r, r, r * 0.75], k % 2 ? CREAM : SHELL, { size: k < 4 ? 'big' : 'mid' });
      });
      const stalk = (name, z) => part(`${n}-${name}`, [-0.5, 0.17, z], [
        cyl({ c: [0, 0.09, 0], r: 0.028, len: 0.18, sides: 6 }, FLESH, 0),
      ], [
        ball(d, [0, 0.2, 0], [0.05, 0.05, 0.05], '#ffffff', { size: 'small' }),
        ball(d, [-0.012, 0.205, 0.038], [0.027, 0.027, 0.02], INK, { size: 'tiny' }),
      ], `${n}-snail`);
      return [
        part(n, [0, 0, 0], whorls),
        part(`${n}-snail`, [0, 0, 0.1], [
          form(d, [-0.18, 0.07, 0], [0.34, 0.08, 0.15], FLESH),
          ball(d, [-0.46, 0.13, 0], [0.13, 0.12, 0.11], FLESH),
        ], [ball(d, [-0.55, 0.1, 0.095], [0.035, 0.012, 0.012], darker(FLESH, 0.55), { size: 'tiny' })], n),
        stalk('a', 0.06),
        stalk('b', -0.06),
      ];
    },
    move(bone, n, t, poke, calm) {
      // Tapped, it pulls its eyes in and puts them out again, further.
      const k = poke > 0 ? 1 - poke / POKE_S : 1;
      const long = poke > 0 ? mix(0.2, 1.3, ease(clamp((k - 0.2) / 0.5))) : 1;
      bone[`${n}-snail`].position.x = Math.sin(t * 0.45) * 0.05 * calm - busy(poke) * 0.1;
      for (const [i, name] of [`${n}-a`, `${n}-b`].entries()) {
        bone[name].rotation.z = 0.25 - i * 0.2 + Math.sin(t * 1.2 + i * 2) * 0.22 * calm;
        bone[name].scale.y = long * (1 + Math.sin(t * 0.9 + i) * 0.08 * calm);
      }
    },
  },

  // One tap on the moon: a moon fish (the ocean sunfish) in a puddle of its own.
  // It rows with its tall fin above and the one below, both to the same side at once.
  moon: {
    make: (d, n) => [
      part(n, [0, 0, 0], [cyl({ c: [0, 0.03, 0], r: 0.5, len: 0.06, sides: d.sides + 6 }, '#6fc7cf', 0)]),
      part(`${n}-fish`, [0, 0.55, 0], [
        form(d, [0, 0, 0], [0.27, 0.26, 0.1], MOON),
        ball(d, [-0.25, 0, 0], [0.07, 0.2, 0.05], darker(MOON, 0.85)),
      ], [
        ball(d, [0.13, 0.05, 0.09], [0.07, 0.07, 0.035], '#ffffff'),
        ball(d, [0.145, 0.045, 0.12], [0.04, 0.045, 0.018], INK, { size: 'small' }),
        ball(d, [0.262, -0.04, 0.02], [0.025, 0.028, 0.04], darker(MOON, 0.6), { size: 'tiny' }),
      ], n),
      part(`${n}-top`, [-0.09, 0.22, 0], [ball(d, [-0.05, 0.15, 0], [0.09, 0.19, 0.025], darker(MOON, 0.8), { rot: [0, 0, 0.3] })], [], `${n}-fish`),
      part(`${n}-under`, [-0.09, -0.22, 0], [ball(d, [-0.05, -0.15, 0], [0.09, 0.19, 0.025], darker(MOON, 0.8), { rot: [0, 0, -0.3] })], [], `${n}-fish`),
      part(`${n}-fin`, [-0.01, -0.02, 0.1], [ball(d, [-0.06, 0, 0.01], [0.07, 0.04, 0.015], darker(MOON, 0.8))], [], `${n}-fish`),
    ],
    move(bone, n, t, poke, calm) {
      const fish = bone[`${n}-fish`];
      const quick = busy(poke);
      const round = t * 0.8;
      fish.position.set(Math.sin(round) * (0.2 + quick * 0.12) * calm, 0.55 + Math.sin(t * 1.9) * 0.05 * calm + quick * 0.22, Math.cos(round) * 0.1 * calm);
      // It faces where it swims, and turns by way of the front.
      fish.rotation.y = -Math.acos(Math.max(-1, Math.min(1, Math.cos(round) * 2.5)));
      const row = Math.sin(t * 4.5) * 0.6 * calm;
      bone[`${n}-top`].rotation.x = row;
      bone[`${n}-under`].rotation.x = -row;
      bone[`${n}-fin`].rotation.y = Math.sin(t * 9) * 0.4 * calm;
    },
  },

  // A starfish woken: a great sea snail's horn that blows bubbles.
  wake: {
    make: (d, n) => [
      part(n, [0, 0, 0], [ball(d, [0, 0.04, 0], [0.34, 0.07, 0.2], '#e3c27f')]),
      part(`${n}-horn`, [0, 0.16, 0], [
        tube({
          path: [[-0.46, 0, 0], [-0.2, 0.05, 0], [0.06, 0.1, 0], [0.3, 0.2, 0]],
          steps: 12, sides: d.sides + 4,
          radius: (s) => 0.02 + 0.2 * s ** 1.2 + 0.022 * Math.abs(Math.sin(s * Math.PI * 5)) * s,
          color: (s, _a, out) => out.set(Math.floor(s * 7) % 2 ? '#fbe0c8' : '#e8927c'),
        }),
        ring({ c: [0.3, 0.2, 0], radius: 0.19, tube: 0.045, rot: [0, Math.PI / 2, 0.55], seg: d.ring }, CREAM, 0),
      ], [ball(d, [0.31, 0.205, 0], [0.04, 0.13, 0.13], '#c8566a', { rot: [0, 0, 0.55] })], n),
      ...[0, 1, 2].map((i) => part(`${n}-bubble${i}`, [0.46, 0.34, 0.05], [
        ball(d, [0, 0, 0], [0.09, 0.09, 0.09], '#d9f4f7', { size: 'small' }),
      ], [ball(d, [-0.03, 0.03, 0.075], [0.025, 0.025, 0.015], '#ffffff', { size: 'tiny' })], n)),
    ],
    move(bone, n, t, poke, calm) {
      bone[`${n}-horn`].rotation.z = Math.sin(t * 0.9) * 0.025 * calm + busy(poke) * 0.3;
      const k = poke > 0 ? 1 - poke / POKE_S : 1;
      for (let i = 0; i < 3; i++) {
        const up = clamp((k - 0.15 - i * 0.14) / 0.55);
        const bubble = bone[`${n}-bubble${i}`];
        bubble.position.set(0.44 + up * 0.14 + Math.sin(up * 9 + i) * 0.05, 0.4 + up * (0.55 + i * 0.1), 0.05);
        bubble.scale.setScalar(up > 0 && up < 1 ? 0.4 + up * 0.75 : 0.001);
      }
    },
  },

  // A full board freed by yourself: a little chest whose lid stands ajar.
  crowd: {
    make: (d, n) => [
      part(n, [0, 0, 0], [box({ c: [0, 0.2, 0], size: [0.72, 0.38, 0.46], radius: 0.05, detail: d }, soft(WOOD), 0)], [
        ...[-0.22, 0.22].map((x) => box({ c: [x, 0.2, 0], size: [0.08, 0.4, 0.48], radius: 0.02, detail: d }, GOLD, 0)),
        ...[[-0.18, 0.4, 0.07], [0.02, 0.43, 0.02], [0.19, 0.4, 0.09], [-0.04, 0.4, 0.14], [0.11, 0.41, -0.06]]
          .map(([x, y, z]) => cyl({ c: [x, y, z], r: 0.085, len: 0.04, sides: d.sides, rot: [0.25, 0, x] }, GOLD, 0)),
      ]),
      part(`${n}-lid`, [0, 0.4, -0.23], [
        box({ c: [0, 0.09, 0.23], size: [0.74, 0.18, 0.48], radius: 0.08, detail: d }, soft(WOOD), 0),
      ], [
        ...[-0.22, 0.22].map((x) => box({ c: [x, 0.095, 0.23], size: [0.08, 0.2, 0.5], radius: 0.03, detail: d }, GOLD, 0)),
        ball(d, [0, 0.03, 0.48], [0.07, 0.08, 0.035], GOLD, { size: 'small' }),
        ball(d, [0, 0.02, 0.515], [0.02, 0.03, 0.01], INK, { size: 'tiny' }),
      ], n),
    ],
    move(bone, n, t, poke, calm) {
      bone[`${n}-lid`].rotation.x = -(0.32 + Math.sin(t * 1.1) * 0.05 * calm + busy(poke) * 0.95);
    },
  },

  // Two pieces in one move: a clam with two pearls, which claps as a scallop does.
  double: {
    make: (d, n) => [
      part(n, [0, 0, 0], [
        form(d, [0, 0.11, 0], [0.46, 0.12, 0.33], '#c795bd'),
        ...[-0.3, -0.1, 0.1, 0.3].map((x) => ball(d, [x, 0.11, 0.27 - x * x * 0.7], [0.07, 0.1, 0.07], '#dcb0d0')),
      ], [ball(d, [0, 0.18, 0.02], [0.38, 0.055, 0.26], '#ffd9d2')]),
      part(`${n}-pearls`, [0, 0.28, 0.06], [-0.13, 0.13].map((x) => ball(d, [x, 0, 0], [0.11, 0.11, 0.11], PEARL, { size: 'big' })),
        [-0.13, 0.13].map((x) => ball(d, [x - 0.035, 0.04, 0.095], [0.028, 0.028, 0.02], '#ffffff', { size: 'tiny' })), n),
      part(`${n}-valve`, [0, 0.17, -0.29], [
        form(d, [0, 0.02, 0.29], [0.46, 0.1, 0.33], '#c795bd'),
        ...[-0.3, -0.1, 0.1, 0.3].map((x) => ball(d, [x, 0.02, 0.56 - x * x * 0.7], [0.07, 0.08, 0.07], '#dcb0d0')),
      ], [], n),
    ],
    move(bone, n, t, poke, calm) {
      const clap = poke > 0 ? Math.abs(Math.cos((poke / POKE_S) * Math.PI * 3)) : 1;
      bone[`${n}-valve`].rotation.x = -(0.95 + Math.sin(t * 0.8) * 0.12 * calm) * mix(0.1, 1, clap);
      bone[`${n}-pearls`].scale.setScalar(1 + busy(poke) * 0.12);
    },
  },

  // Not one step back: a sand dollar, the flat urchin with its flower.
  straight: {
    make: (d, n) => [
      part(n, [0, 0, 0], [ball(d, [0, 0.04, 0], [0.34, 0.07, 0.2], '#e3c27f')]),
      part(`${n}-disc`, [0, 0.42, 0], [
        cyl({ c: [0, 0, 0], r: 0.39, top: 0.39, len: 0.13, axis: 'z', sides: d.sides + 10 }, soft('#efe2c6'), 0),
      ], [
        ...[0, 1, 2, 3, 4].map((i) => {
          const a = (i * Math.PI * 2) / 5;
          return ball(d, [Math.sin(a) * 0.15, Math.cos(a) * 0.15, 0.072], [0.05, 0.13, 0.012], '#c7a978', { rot: [0, 0, -a] });
        }),
        ball(d, [0, 0, 0.075], [0.045, 0.045, 0.015], '#b08f5e', { size: 'small' }),
        ...[0, 1, 2, 3, 4].map((i) => {
          const a = (i * Math.PI * 2) / 5 + Math.PI / 5;
          return ball(d, [Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.07], [0.022, 0.05, 0.008], '#a9885a', { rot: [0, 0, -a], size: 'tiny' });
        }),
      ], n),
    ],
    move(bone, n, t, poke, calm) {
      const disc = bone[`${n}-disc`];
      disc.rotation.z = Math.sin(t * 0.7) * 0.07 * calm + Math.sin(poke * 9) * busy(poke) * 0.35;
      disc.position.y = 0.42 + busy(poke) * 0.14;
    },
  },

  // Never gave up: an anchor, which holds.
  onward: {
    make: (d, n) => [
      part(n, [0, 0, 0], [ball(d, [0, 0.04, 0], [0.34, 0.07, 0.2], '#e3c27f')]),
      part(`${n}-anchor`, [0, 0.06, 0], [
        cyl({ c: [0, 0.45, 0], r: 0.055, len: 0.72, sides: d.sides }, soft(IRON), 0),
        ring({ c: [0, 0.9, 0], radius: 0.09, tube: 0.038, seg: d.ring }, IRON, 0),
        cyl({ c: [0, 0.68, 0], r: 0.04, len: 0.44, axis: 'x', sides: d.sides }, soft(IRON), 0),
        ring({ c: [0, 0.4, 0], radius: 0.32, tube: 0.06, rot: [0, 0, Math.PI], arc: Math.PI, seg: d.ring }, IRON, 0),
        ...[-1, 1].map((s) => cyl({ c: [s * 0.32, 0.44, 0], r: 0.11, top: 0.001, len: 0.18, sides: 4 }, soft(IRON), 0)),
      ], [], n),
    ],
    move(bone, n, t, poke, calm) {
      bone[`${n}-anchor`].rotation.z = Math.sin(t * 0.6) * 0.05 * calm + Math.sin(poke * 6) * busy(poke) * 0.3;
    },
  },
};

/**
 * All earned treasures as one "animal" for `createRigged` of animals/rig.js.
 * Each stands where `spots()` says, and moves by its own clock and tap.
 *
 * @param {string[]} feats names of core/feats.js
 * @param {{ spots(): { x: number, y: number, z: number, size: number }[], clock: number[], poke: number[], calm: number }} state
 * @returns {import('../animals/rig.js').Kind}
 */
export function treasureKind(feats, state) {
  return {
    long: 1,
    sounds: [],
    back: 0,
    *shape(detail) {
      const parts = [];
      for (const [i, feat] of feats.entries()) {
        parts.push(...TREASURES[feat].make(detail, `t${i}`));
        yield;
      }
      return { parts };
    },
    moves: () => (bone) => {
      const spots = state.spots();
      for (const [i, feat] of feats.entries()) {
        const spot = spots[i];
        bone[`t${i}`].position.set(spot.x, spot.y, spot.z);
        bone[`t${i}`].scale.setScalar(spot.size);
        TREASURES[feat].move(bone, `t${i}`, state.clock[i], state.poke[i], state.calm);
      }
    },
  };
}
