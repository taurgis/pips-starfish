/**
 * @file The hermit crab in the level tools: where it may sit (rule 12), and a
 * hole of its own for a board that the finder drew.
 */
import { GRID } from '../boards.js';
import { studyOf } from '../graph.js';
import { BOARD } from '../limits.js';
import { shuffled } from '../rng.js';
import { atAnyOwnHole } from '../spots.js';
import { circle, text } from '../svg.js';

const without = ({ crab: _, ...level }) => level;

/** Far enough from the other holes and from the porthole, and in no piece's hole. */
function room(level, at) {
  const [wx, wy, radius] = level.window;
  return !atAnyOwnHole(level, at)
    && level.holes.every(([x, y]) => Math.hypot(x - at[0], y - at[1]) >= BOARD.apart - 1e-6)
    && Math.hypot(wx - at[0], wy - at[1]) >= radius * BOARD.porthole + BOARD.ring;
}

/** @type {import('./index.js').ToolIdea} */
export const crab = {
  name: 'crab',
  fields: ['crab'],
  uses: (level) => level.crab !== undefined,
  without,
  /** One hole more, with her in it. */
  put(level, R) {
    if (level.holes.length >= BOARD.holes) return null;
    const at = shuffled(GRID, R).find((spot) => room(level, spot));
    return at ? { ...level, holes: [...level.holes, [...at]], crab: level.holes.length } : null;
  },
  draw(level, state) {
    const at = level.holes[state.more?.crab ?? level.crab];
    return at ? circle(at[0], at[1], 0.3, 'fill="#ff9ec4" stroke="#173f45" stroke-width="0.07"') + text(at[0], at[1] - 0.1, 0.28, 'crab') : '';
  },
  placing(level) {
    if (level.crab === undefined) return [];
    const at = level.holes[level.crab];
    if (!at || level.stars.includes(level.crab)) return ['the crab needs a hole of its own'];
    return atAnyOwnHole(level, at) ? ['the crab sits in a hole of a piece'] : [];
  },
  /** A dead end that she causes: with her gone there would be a way. */
  causes(level) {
    const gone = studyOf(without(level));
    return (state) => (gone.plan({ ...state, more: { ...state.more, crab: undefined } }) ? 'crab' : null);
  },
};
