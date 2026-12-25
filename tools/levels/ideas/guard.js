/**
 * @file The guard in the level tools (docs/level-plan.md section 4). She is there for the porthole
 * and not for the puzzle, so what a level asks of a child is measured without her and her piece.
 */
import { atStart, distance } from '../../../src/core/shape.js';
import { circle } from '../svg.js';

/** @typedef {import('../../../src/contracts.js').Level} Level */

/**
 * The same level without the guard, her hole and her piece: the puzzle itself.
 * @param {Level} level @returns {Level}
 */
export function bare(level) {
  const { guard: own, ...rest } = level;
  if (!own) return level;
  const { piece, hole } = own;
  const at = (/** @type {number} */ h) => (h > hole ? h - 1 : h);
  const star = level.stars.indexOf(hole);
  const out = {
    ...rest,
    holes: level.holes.filter((_, h) => h !== hole),
    stars: level.stars.filter((h) => h !== hole).map(at),
    pieces: level.pieces.filter((_, i) => i !== piece),
    plan: level.plan?.filter((move) => !('from' in move && move.from === hole)).map((move) => {
      if ('to' in move) return { from: at(move.from), to: at(move.to) };
      return 'pop' in move && move.pop > piece ? { pop: move.pop - 1 } : move;
    }),
  };
  if (level.lamp !== undefined) out.lamp = level.lamp > piece ? level.lamp - 1 : level.lamp;
  if (level.crab !== undefined) out.crab = at(level.crab);
  if (level.anemones) out.anemones = level.anemones.filter((h) => h !== hole).map(at);
  if (level.asleep) out.asleep = level.asleep.filter((i) => i !== star).map((i) => (i > star ? i - 1 : i));
  return /** @type {Level} */ (out);
}

/** @type {import('./index.js').ToolIdea} */
export const guard = {
  name: 'guard',
  fields: ['guard'],
  uses: (level) => !!level.guard,
  without: bare,
  look: true,
  faults(level) {
    const { piece, hole } = level.guard ?? {};
    const own = level.pieces[piece];
    const star = level.stars.indexOf(hole);
    if (!own || star < 0) return ['`guard` names a piece and the hole of a starfish'];
    const out = [];
    if (distance(level.holes[hole], own, atStart(own)) > -0.3) out.push('the guard holds her piece in one of its holes');
    if (level.asleep?.includes(star)) out.push('the guard does not sleep');
    if (piece === level.lamp) out.push('the guard does not hold the piece of the lamp');
    return out;
  },
  draw(level) {
    const at = level.holes[level.guard?.hole ?? -1];
    return at ? circle(at[0], at[1] + 0.3, 0.17, 'fill="#ffffff" stroke="#1d4e89" stroke-width="0.09"') : '';
  },
};
