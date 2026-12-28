/**
 * @file One picture of a state: where every piece, starfish and sign is. It has no memory of its own:
 * `paint` writes it anew from a state, and what moves (a turn, a finger, help) is laid over it. The
 * same objects are filled again each frame.
 */

import { heading, middle, samePlace, where, wrap, DOWN, UP } from '../../core/shape.js';
import { TIDE } from '../sea/index.js';
import { turnAbout } from './motion.js';

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {import('../../contracts.js').Point} Point */

/**
 * @typedef {{ x: number, y: number, z?: number, lift: number, look: Point | null,
 *             reach: Point | null, asleep: boolean, face?: number }} PicStar
 *  `x` and `y` are where she is seen on the face of what is under her, `face` deep (`figures/sight.js`).
 */
/** `pose` is [angle, x, y] of the first hole, as in `State`; `there` false: it is not drawn. */
/** @typedef {{ there: boolean, pose: [number, number, number], scale: number, z?: number }} PicPiece */
/**
 * `rings`, `halo`, `glow` and `hand` are the signs, as `createMarks` takes them (`glow` here without
 * the piece itself). `bubbles`: where the bubble of a piece is, when an idea draws it somewhere else
 * than the middle of its piece. `passing`: the animal is on its way out.
 * @typedef {{ stars: PicStar[], pieces: PicPiece[], sea: number, bubbles: (Point | null)[],
 *             rings: { x: number, y: number, over?: boolean, r?: number }[], halo: { x: number, y: number } | null,
 *             glow: number | null, hand: { x: number, y: number } | null, passing: boolean,
 *             eye?: import('../figures/sight.js').Eye }} Picture
 */

/** How far a piece that hangs free stirs, in radians, by what it is in. */
const STIR = { wood: 0.02, iron: 0.008, air: 0.005 };

/** @returns {Picture} */
export const createPicture = () => ({
  stars: [], pieces: [], sea: TIDE.flood, bubbles: [], rings: [], halo: null, glow: null, hand: null, passing: false,
});

/** The height of the water when it stands still. @param {'flood'|'ebb'} sea */
export const seaHeight = (sea) => (sea === 'flood' ? TIDE.flood : TIDE.ebb);

/**
 * The picture of a state at rest.
 * @param {Level} level @param {State} state @param {Picture} out
 */
export function paint(level, state, out) {
  out.stars.length = state.stars.length;
  for (let i = 0; i < state.stars.length; i += 1) {
    const hole = state.stars[i];
    const star = (out.stars[i] ??= { x: 0, y: 0, lift: 0, look: null, reach: null, asleep: false });
    [star.x, star.y] = level.holes[hole];
    star.z = undefined;
    star.lift = 0;
    star.look = null;
    star.reach = null;
    star.asleep = state.asleep.includes(hole);
  }
  out.pieces.length = state.pieces.length;
  out.bubbles.length = state.pieces.length;
  for (let i = 0; i < state.pieces.length; i += 1) {
    const from = state.pieces[i];
    const piece = (out.pieces[i] ??= { there: false, pose: [0, 0, 0], scale: 1 });
    piece.there = Boolean(from);
    piece.scale = 1;
    piece.z = undefined;
    if (from) {
      piece.pose[0] = from[0];
      piece.pose[1] = from[1];
      piece.pose[2] = from[2];
    }
    out.bubbles[i] = null;
  }
  out.sea = seaHeight(state.sea);
  out.rings.length = 0;
  out.halo = null;
  out.glow = null;
  out.hand = null;
}

/**
 * For each piece that one starfish holds and that hangs or floats free: that starfish's place. A
 * piece that rests against something stands firm.
 * @param {Level} level @param {State} state @returns {(Point | null)[]}
 */
export function freeHanging(level, state) {
  return state.pieces.map((pose, i) => {
    if (!pose) return null;
    const piece = level.pieces[i];
    const holes = piece.holes.map((h) => where(piece, pose, h));
    const held = state.stars.filter((hole) => holes.some((q) => samePlace(q, level.holes[hole])));
    if (held.length !== 1) return null;
    const about = level.holes[held[0]];
    const want = state.sea === 'flood' && (piece.kind !== 'iron' || state.air[i]) ? UP : DOWN;
    return Math.abs(wrap(heading(piece, pose, about) - want)) < 0.04 ? about : null;
  });
}

/**
 * The water stirs what hangs free: wood more than iron, and only a breath in the air. The places it
 * covers stay the same.
 * @param {Level} level @param {State} state @param {(Point | null)[]} free from `freeHanging`
 * @param {number} clock seconds @param {number} much 0 to 1: comes back slowly after a move
 * @param {Picture} out
 */
export function stir(level, state, free, clock, much, out) {
  for (let i = 0; i < free.length; i += 1) {
    const about = free[i];
    const shown = out.pieces[i];
    if (!about || !shown?.there) continue;
    const kind = state.sea === 'ebb' ? 'air' : level.pieces[i].kind === 'iron' ? 'iron' : 'wood';
    const by = much * STIR[kind] * Math.sin(clock * (kind === 'air' ? 2.1 : 1.25) + i * 2.3);
    shown.pose[0] += by;
    turnAbout(shown.pose[1], shown.pose[2], about, by, shown.pose, 1);
  }
}

/** Where the middle of a piece lies. @param {Level} level @param {number} i @param {number[]} pose @returns {Point} */
export const middleOf = (level, i, pose) => where(level.pieces[i], /** @type {[number, number, number]} */ (pose), middle(level.pieces[i]));
