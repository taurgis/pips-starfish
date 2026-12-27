/**
 * @file Every place on the board that can be tapped now, with its name, for the
 * buttons over the board (switches, screen readers, Tab). A name says where the
 * place is, then what is there, and only what a child who sees the board can
 * see: never what would solve it.
 */

import { samePlace, where } from '../../core/shape.js';
import { registerMessages, t } from '../../i18n/index.js';
import messages from './board-messages.js';

registerMessages('board', messages);

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').State} State */
/** @typedef {{ star: number } | { hole: number } | { bubble: number }} Place */
/** @typedef {{ id: string, x: number, y: number, name: string, what: Place }} BoardStop */

/** Holes whose heights differ less than this stand in one row. */
const SAME_ROW = 0.25;

/** The row and the place in it of every hole, from the top down and from the left, both from 1.
 *  @param {Level} level @returns {{ row: number, place: number }[]} */
export function gridOf(level) {
  const down = level.holes.map((_, hole) => hole).sort((a, b) => level.holes[b][1] - level.holes[a][1]);
  /** @type {number[][]} */
  const rows = [];
  for (const hole of down) {
    const row = rows.at(-1);
    if (row && level.holes[row[0]][1] - level.holes[hole][1] <= SAME_ROW) row.push(hole);
    else rows.push([hole]);
  }
  const grid = [];
  rows.forEach((row, i) => row.sort((a, b) => level.holes[a][0] - level.holes[b][0])
    .forEach((hole, j) => { grid[hole] = { row: i + 1, place: j + 1 }; }));
  return grid;
}

/** A piece in words: what it is made of, and the lamp when it carries that. */
export function pieceName(/** @type {Level} */ level, /** @type {number} */ piece) {
  const thing = t(`board.${level.pieces[piece].kind}`);
  return level.lamp === piece ? t('board.lamp', { thing }) : thing;
}

export const list = (/** @type {string[]} */ words) => words.join(t('board.list'));

/** The pieces that have a hole of their own round the starfish in this hole. */
function heldBy(/** @type {Level} */ level, /** @type {State} */ state, /** @type {number} */ hole) {
  return state.pieces.flatMap((pose, i) => {
    const piece = level.pieces[i];
    return pose && piece.holes.some((own) => samePlace(where(piece, pose, own), level.holes[hole])) ? [i] : [];
  });
}

/**
 * @param {Object} now
 * @param {Level} now.level
 * @param {State} now.state
 * @param {readonly number[]} now.open the holes a starfish could go to
 * @param {number|null} now.lifted the hole of the starfish that is up
 * @param {(hole: number) => boolean} now.canLift
 * @param {(what: Place) => { x: number, y: number }} now.at where a place is on the screen
 * @returns {BoardStop[]} in reading order: the holes row by row, then the bubbles
 */
export function boardStops({ level, state, open, lifted, canLift, at }) {
  const grid = gridOf(level);
  const stop = (id, /** @type {Place} */ what, name) => ({ id, ...at(what), name, what });

  const starName = (/** @type {number} */ hole) => {
    const things = heldBy(level, state, hole).map((piece) => pieceName(level, piece));
    let name = things.length ? t('board.with', { things: list(things) }) : t('board.star');
    if (state.asleep.includes(hole)) name = t('board.asleep', { what: name });
    else if (!canLift(hole)) name = t('board.stuck', { what: name });
    return hole === lifted ? t('board.up', { what: name }) : name;
  };

  const holes = [...state.stars, ...(lifted === null ? [] : open)]
    .sort((a, b) => grid[a].row - grid[b].row || grid[a].place - grid[b].place)
    .map((hole) => {
      const star = state.stars.includes(hole);
      const name = t('board.stop', { where: t('board.where', grid[hole]), what: star ? starName(hole) : t('board.hole') });
      return stop(`hole-${hole}`, star ? { star: hole } : { hole }, name);
    });

  const bubbles = state.air.flatMap((air, piece) => (air && state.pieces[piece]
    ? [stop(`bubble-${piece}`, { bubble: piece }, t('board.bubble', { thing: pieceName(level, piece) }))] : []));

  return [...holes, ...bubbles];
}

/**
 * What a move did, in words: what left, what turned, who woke.
 * @param {Level} level @param {State} before @param {State} after
 */
export function happened(level, before, after) {
  const gone = [];
  const swung = [];
  let popped = false;
  before.pieces.forEach((pose, i) => {
    const now = after.pieces[i];
    if (before.air[i] && !after.air[i]) popped = true;
    if (!pose) return;
    if (!now) gone.push(pieceName(level, i));
    else if (Math.abs(pose[0] - now[0]) > 0.01) swung.push(pieceName(level, i));
  });
  const said = [];
  if (popped) said.push(t('board.popped'));
  if (gone.length) said.push(t('board.gone', { things: list(gone) }));
  if (swung.length) said.push(t('board.swung', { things: list(swung) }));
  if (before.asleep.length > after.asleep.length) said.push(t('board.woke'));
  return said.join(t('board.join')) || t('board.moved');
}
