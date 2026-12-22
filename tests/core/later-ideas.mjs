// A trial of the hooks of RuleIdea with the six ideas that are built later, as short as they can be.
// The real ones replace these: an idea that is in IDEAS already is left as it is.
import { coveredBy } from '../../src/core/cover.js';
import { IDEAS } from '../../src/core/ideas/index.js';
import { UP, heading, where, wrap } from '../../src/core/shape.js';

const axis = (piece, pose) => {
  const a = where(piece, pose, piece.holes[0]);
  const b = where(piece, pose, piece.holes[piece.holes.length - 1]);
  return Math.atan2(a[1] - b[1], a[0] - b[0]);
};
const ebb = (level, state, hole) => state.sea === 'ebb' && level.anemones.includes(hole);

const TRIALS = [
  {
    name: 'bell',
    uses: (level) => !!level.bell,
    start: () => false,
    pegs: (level) => [level.bell],
    after(_level, turn) {
      if (turn.state.more.bell || !turn.swings.some((s) => s.against === 'bell')) return turn;
      return { ...turn, state: { ...turn.state, more: { ...turn.state.more, bell: true } } };
    },
    won: (_level, state) => (state.more.bell ? null : false),
  },
  {
    name: 'lamp',
    uses: (level) => level.lamp !== undefined,
    won: (level, state) => state.pieces.every((pose, i) => !!pose === (i === level.lamp)),
    lost: (level, state) => !state.pieces[level.lamp],
  },
  {
    name: 'crab',
    uses: (level) => level.crab !== undefined,
    start: (level) => level.crab,
    shuts: (_level, state, hole) => state.more.crab === hole,
    after(level, turn, foot) {
      const { from } = turn.move;
      if (from === undefined || coveredBy(level, turn.state, from, foot) !== null) return turn;
      return { ...turn, state: { ...turn.state, more: { ...turn.state.more, crab: from } } };
    },
  },
  {
    name: 'float',
    uses: (level) => level.pieces.some((piece) => piece.kind === 'float'),
    turnsInMiddle: true,
    wants(level, state, i, about) {
      const piece = level.pieces[i];
      if (piece.kind !== 'float' || state.sea !== 'flood') return null;
      const flow = { left: Math.PI, right: 0 }[level.current] ?? UP;
      return heading(piece, state.pieces[i], about) + wrap(flow - axis(piece, state.pieces[i]));
    },
  },
  {
    name: 'anemone',
    uses: (level) => !!level.anemones,
    shuts: ebb,
    holds: ebb,
  },
];

export function addTrials() {
  for (const trial of TRIALS) if (!IDEAS.some((idea) => idea.name === trial.name)) IDEAS.push(trial);
}
