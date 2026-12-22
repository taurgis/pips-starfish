/**
 * @file Levels 1 to 10, the sunny reef: tap a starfish and a hole, wood goes up,
 * iron goes down, a piece can lie in front of a hole, and the moon takes the
 * water away (docs/onboarding.md). The boards are the tested ones of
 * docs/reference/rules/levels.mjs.
 *
 * `lesson` holds what the save counts help for and Pip's two lines; `hand` shows
 * the first move of level 1.
 */

/** @typedef {import('../contracts.js').Level} Level */

/** @param {number} id @param {string} idea */
const lesson = (id, idea, extra = {}) => ({ idea, say: `coach.level${id}.say`, win: `coach.level${id}.win`, ...extra });

/** @type {Level[]} */
export const LEVELS = [
  // Two taps and nothing else: the plank swings up, then drifts away.
  {
    id: 1, place: 'reef', role: 'show', dots: 1, animal: 'octopus', window: [0, 0.6, 1],
    holes: [[-1, -0.5], [1, -0.5], [-1, -2.5], [1, -2.5]], stars: [0, 1],
    pieces: [{ kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] }],
    plan: [{ from: 0, to: 2 }, { from: 1, to: 0 }],
    lesson: lesson(1, 'kinds', { hand: true }),
  },
  // Wood and iron share a starfish: one goes up, one goes down.
  {
    id: 2, place: 'reef', role: 'show', dots: 1, animal: 'crab', window: [-0.5, 0.5, 1],
    holes: [[-1, 2.5], [1, 0.5], [1, -0.5], [-2, 2.5]], stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, 2.5], [0, 1.5], [1, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }, { from: 1, to: 0 }],
    lesson: lesson(2, 'kinds'),
  },
  // A piece can lie in front of a hole: here it can really get stuck for the first time.
  {
    id: 3, place: 'reef', role: 'use', dots: 1, animal: 'turtle', window: [-0.9, -0.5, 1],
    holes: [[1.5, -1], [0.5, -1], [-1.5, 1], [-1.5, 2], [0.5, 0]], stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1.5, -1], [-0.5, -1], [0.5, -1], [1.5, -1]] },
      { kind: 'wood', holes: [[-1.5, 0], [-1.5, 1], [-1.5, 2]] },
    ],
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
    lesson: lesson(3, 'cover'),
  },
  // The wood swings in front of the only free hole: only the moon is left.
  {
    id: 4, place: 'reef', role: 'show', dots: 1, animal: 'puffer', window: [0.5, -0.6, 1], moon: true,
    holes: [[-0.5, 0.5], [-1.5, 1.5], [1.5, 0.5]], stars: [0, 1],
    pieces: [{ kind: 'wood', holes: [[-1.5, 1.5], [-0.5, 0.5], [0.5, -0.5]] }],
    plan: [{ from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }],
    lesson: lesson(4, 'moon'),
  },
  // It is ebb already: the moon works both ways.
  {
    id: 5, place: 'reef', role: 'breather', dots: 1, animal: 'octopus', window: [-0.5, -1.4, 1],
    moon: true, sea: 'ebb',
    holes: [[0, 1], [-1, 1], [0, 0], [1, -1], [-1, 0]], stars: [0, 1, 2, 3],
    pieces: [{ kind: 'wood', holes: [[-1, 1], [0, 1]] }, { kind: 'wood', holes: [[0, 0], [1, -1]] }],
    plan: [{ from: 0, to: 4 }, { moon: true }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
    lesson: lesson(5, 'moon'),
  },
  // Two of wood, one of iron: the moon moves the wood, the iron stays.
  {
    id: 6, place: 'reef', role: 'use', dots: 2, animal: 'crab', window: [-1, -1.6, 1], moon: true,
    holes: [[0, -0.5], [0, 0.5], [-2, 1.5], [-2, 2.5], [2, -0.5], [-2, -0.5]], stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'iron', holes: [[-2, 1.5], [-2, 2.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    plan: [
      { from: 0, to: 5 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 },
    ],
    lesson: lesson(6, 'moon'),
  },
  // A rest without the moon: three pieces come off in good order.
  {
    id: 7, place: 'reef', role: 'breather', dots: 1, animal: 'turtle', window: [0, -1, 1],
    holes: [[0, 0.5], [-1, 1.5], [2, -1.5], [-2, 1.5], [1, -2.5]], stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5], [2, -1.5]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5]] },
    ],
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
    lesson: lesson(7, 'cover'),
  },
  // The moon is not always the first thing: look for the free hole.
  {
    id: 8, place: 'reef', role: 'use', dots: 2, animal: 'puffer', window: [0, -1.1, 1], moon: true,
    holes: [[1, 2], [0, 1], [2, 2], [-1, 0], [-2, 1], [1, 0]], stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[0, 1], [1, 2]] },
      { kind: 'iron', holes: [[1, 2], [2, 2]] },
      { kind: 'wood', holes: [[-2, 1], [-1, 0], [0, -1]] },
    ],
    plan: [
      { from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { moon: true }, { from: 4, to: 3 },
    ],
    lesson: lesson(8, 'moon'),
  },
  // Three pieces that lie on each other: the hardest of the ten.
  {
    id: 9, place: 'reef', role: 'peak', dots: 3, animal: 'octopus', window: [-1, -0.1, 1], moon: true, sea: 'ebb',
    holes: [[1, 0], [2, 1], [-2, 2], [-2, 1], [1, -2], [0, 2]], stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[1, 0], [2, 1]] },
      { kind: 'wood', holes: [[-2, -1], [-2, 0], [-2, 1], [-2, 2]] },
      { kind: 'iron', holes: [[1, -2], [1, -1], [1, 0], [1, 1]] },
    ],
    plan: [
      { from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { moon: true }, { from: 3, to: 2 }, { from: 4, to: 3 },
    ],
    lesson: lesson(9, 'moon'),
  },
  // A feast: four pieces and seven starfish, and everything splashes.
  {
    id: 10, place: 'reef', role: 'feast', dots: 1, animal: 'crab', window: [1.4, 0, 1],
    holes: [[2, 1.5], [1, 2.5], [0, -0.5], [-1, -1.5], [-1, -0.5], [-2, -1.5], [1, -1.5], [0, 0.5]],
    stars: [0, 1, 2, 3, 4, 5, 6],
    pieces: [
      { kind: 'iron', holes: [[1, 2.5], [2, 1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    plan: [
      { from: 0, to: 7 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 },
      { from: 4, to: 3 }, { from: 5, to: 4 }, { from: 6, to: 5 },
    ],
    lesson: lesson(10, 'party'),
  },
];
