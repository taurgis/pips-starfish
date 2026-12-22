/** @file Places on a board that more than one rule asks about. */
import { samePlace } from '../../src/core/shape.js';

/** A piece has one of its own holes there, as it hangs at the start. */
export const atAnyOwnHole = (/** @type {import('../../src/contracts.js').Level} */ level, /** @type {[number, number]} */ at) =>
  level.pieces.some((piece) => piece.holes.some((own) => samePlace(own, at)));
