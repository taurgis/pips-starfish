/**
 * @file Where everything stands in the tide pool, as plain numbers. No Three.js,
 * so that it can be checked by itself. World units of the board: the sand lies at
 * `FLOOR`, x runs to the right, z towards the camera, which looks straight ahead.
 *
 * The animals stand on rocks in rows, the front row lowest; the treasures lie on
 * the sand in front of them. There is a place for what is there and for nothing
 * else, so that nothing shows what is still missing.
 */

import { FLOOR } from '../places/anchors.js';

/** The camera's angle of view from top to bottom, in degrees. */
export const FOV = 30;
/** The lowest edge of the picture, under the sand. */
const BOTTOM = FLOOR - 0.75;
/** The picture shows at least this much from top to bottom, and from side to side. */
const HIGH = 9.2;
const WIDE = 6.6;
/** A screen on its side comes a little closer while there are few: not so close that the moon leaves it. */
const HIGH_FEW = 7.7;
const EACH_MORE = 0.2;
/** The window on the card at the end of a part: one animal, close by. */
const CLOSE = Object.freeze({ high: 4, wide: 4.4 });
/** A rock is never lower than this above the sand, and a row never higher than this above the last. */
const LOW = 0.15;
const ROW_HIGH = 2.3;
/** An animal dips as it swims: it does so this far in front of its rock, and this much above it. */
const SWIM_OUT = 0.7;
/** Neighbours swim this much nearer or further than each other, so that they pass and do not touch. */
const ASIDE = 1.8;
const SWIM_UP = 0.5;
const CLOSE_UP = 1.2;
/** Each row of rocks stands this far behind the one in front of it. */
const ROW_BACK = 0.4;
/** The front of the rock behind an animal, from the middle of its own spot, with a little room. */
export const ROCK_BEHIND = 0.42;
/** The treasures lie this far in front of the rocks. */
const TREASURE_Z = 1.5;
/** What an animal of ordinary size measures, roughly: the columns are chosen for it. */
const USUAL = Object.freeze({ wide: 2.6, high: 2 });

/** @typedef {{ x: number, y: number, z: number, wide: number, high: number, swim: [number, number, number] }} Spot */

/**
 * @param {number} aspect width over height of the canvas
 * @param {number} animals how many @param {number} treasures how many
 * @param {{ close?: boolean }} [options] `close`: the small window on a card
 */
export function poolLayout(aspect, animals, treasures, { close = false } = {}) {
  const roomy = aspect > 1 ? Math.min(HIGH, HIGH_FEW + EACH_MORE * animals) : HIGH;
  const high = close ? Math.max(CLOSE.high, CLOSE.wide / aspect) : Math.max(roomy, WIDE / aspect);
  const wide = high * aspect;
  const view = { bottom: BOTTOM, top: BOTTOM + high, wide, high };
  const distance = high / 2 / Math.tan((FOV * Math.PI) / 360);
  /** How much of the width of the plane of the board is seen at depth `z`. */
  const at = (z) => (distance - z) / distance;

  const gold = treasures
    ? (() => {
      const each = Math.min(1.15, (wide * at(TREASURE_Z) - 0.3) / treasures);
      return Array.from({ length: treasures }, (_, i) => ({
        x: (i - (treasures - 1) / 2) * each, y: FLOOR, z: TREASURE_Z, size: Math.min(1, each / 1.05),
      }));
    })()
    : [];

  const low = FLOOR + (treasures ? 1.15 : LOW);
  // Above the highest row an animal needs its own height, and the sky some room.
  const space = Math.max(1.2, view.top - 1.9 - low);
  const room = wide - 0.3;
  let best = { columns: 1, rows: animals, each: 0, step: 0, fit: -1 };
  for (let columns = 1; columns <= Math.min(animals, 9); columns++) {
    const rows = Math.ceil(animals / columns);
    const each = Math.min(3.4, room / columns);
    const step = Math.min(ROW_HIGH, space / Math.max(1, rows - 0.4));
    const fit = Math.min(each / USUAL.wide, step / USUAL.high, 0.9);
    if (fit >= best.fit) best = { columns, rows, each, step, fit };
  }

  /** @type {Spot[]} */
  const spots = [];
  for (let row = 0; spots.length < animals; row++) {
    const count = Math.min(best.columns, animals - spots.length);
    for (let i = 0; i < count; i++) {
      const z = -row * ROW_BACK;
      // Rows stand a little aside of each other, so that nobody stands right behind another.
      const aside = count === best.columns && best.rows > 1 ? (row % 2 ? 0.12 : -0.12) * best.each : 0;
      const x = ((i - (count - 1) / 2) * best.each + aside) * (close ? 0 : 1);
      const y = low + row * best.step;
      const lift = Math.max(0, Math.min(1.5, (view.top - 2.2 - y) * 0.35));
      spots.push({
        x, y, z,
        wide: close ? 2.6 : best.each * 0.92,
        high: close ? 2.2 : Math.min(2.2, best.step * 1.05),
        swim: [x * 0.92, y + (close ? CLOSE_UP : Math.max(SWIM_UP, lift)), z + SWIM_OUT + ((row + i) % 2 || close ? 0 : ASIDE)],
      });
    }
  }
  return { view, distance, spots, treasures: gold };
}

/**
 * How large an animal is drawn: its own box, as it sits, into its spot. A second
 * of a kind is small.
 * @param {{ wide: number, high: number }} spot @param {{ x: number, y: number }} box @param {boolean} small
 */
export function scaleFor(spot, box, small) {
  return Math.min(spot.wide / box.x, spot.high / box.y, 0.95) * (small ? 0.62 : 1);
}
