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
    id: 1, place: 'reef', role: 'show', dots: 1,
    holes: [[-1, -1], [-1, -2], [1, -1.5], [1, -0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0]] },
    ],
    window: [-0.75, 0.25, 1],
    animal: 'octopus',
    plan: [{ from: 0, to: 2 }, { from: 1, to: 3 }],
    lesson: lesson(1, 'kinds', { hand: true }),
  },
  // Wood and iron share a starfish: one goes up, one goes down.
  {
    id: 2, place: 'reef', role: 'show', dots: 1,
    holes: [[0, -0.5], [1, -1.5], [1, -0.5], [2, 1.5], [-2, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    window: [0.75, 0.75, 1],
    animal: 'crab',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }, { from: 2, to: 4 }],
    lesson: lesson(2, 'kinds'),
  },
  // A piece can lie in front of a hole: here it can really get stuck for the first time.
  {
    id: 3, place: 'reef', role: 'use', dots: 1,
    holes: [[1.5, -1], [0.5, -1], [-1.5, 1], [-1.5, 2], [0.5, 0], [0.37, 1.03]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.989, 1.664], [0.37, 1.03], [1.729, 0.396]] },
      { kind: 'iron', holes: [[-1.5, -1], [-0.5, -1], [0.5, -1], [1.5, -1]] },
      { kind: 'wood', holes: [[-1.5, 0], [-1.5, 1], [-1.5, 2]] },
    ],
    guard: { piece: 0, hole: 5 },
    window: [1.5, 0.5, 0.9],
    animal: 'turtle',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
    lesson: lesson(3, 'cover'),
  },
  // The wood swings in front of the only free hole: only the moon is left.
  {
    id: 4, place: 'reef', role: 'show', dots: 1,
    holes: [[-0.5, 0.5], [-1.5, 1.5], [1.5, 0.5], [1, -1.35]],
    stars: [0, 1, 3],
    pieces: [
      { kind: 'wood', holes: [[-0.25, -1.35], [1, -1.35], [2.25, -1.35]] },
      { kind: 'wood', holes: [[-1.5, 1.5], [-0.5, 0.5], [0.5, -0.5]] },
    ],
    moon: true,
    guard: { piece: 0, hole: 3 },
    window: [0, -1, 0.9],
    animal: 'puffer',
    plan: [{ from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }],
    lesson: lesson(4, 'moon'),
  },
  // It is ebb already: the moon works both ways.
  {
    id: 5, place: 'reef', role: 'breather', dots: 1,
    holes: [[0, 1], [-1, 1], [0, 0], [1, -1], [-1, 0], [0.53, -2]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.829, -1.366], [0.53, -2], [1.889, -2.634]] },
      { kind: 'wood', holes: [[-1, 1], [0, 1]] },
      { kind: 'wood', holes: [[0, 0], [1, -1]] },
    ],
    moon: true,
    sea: 'ebb',
    guard: { piece: 0, hole: 5 },
    window: [-0.5, -1.25, 0.9],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { moon: true }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
    lesson: lesson(5, 'moon'),
  },
  // Two of wood, one of iron: the moon moves the wood, the iron stays.
  {
    id: 6, place: 'reef', role: 'use', dots: 2,
    holes: [[0, -0.5], [0, 0.5], [-2, 1.5], [-2, 2.5], [2, -0.5], [-2, -0.5], [-0.76, -1.8]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-2.119, -1.166], [-0.76, -1.8], [0.599, -2.434]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'iron', holes: [[-2, 1.5], [-2, 2.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    moon: true,
    guard: { piece: 0, hole: 6 },
    window: [0.25, -2, 0.8],
    animal: 'crab',
    plan: [{ from: 1, to: 5 }, { moon: true }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 0, to: 4 }, { from: 6, to: 0 }],
    lesson: lesson(6, 'moon'),
  },
  // A rest without the moon: three pieces come off in good order.
  {
    id: 7, place: 'reef', role: 'breather', dots: 1,
    holes: [[1, 0.5], [-1, 1.5], [0, 0.5], [0, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [-1, 1.5], [-2, 2.5]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5]] },
    ],
    window: [0.25, 1.75, 1],
    animal: 'turtle',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }, { from: 2, to: 1 }],
    lesson: lesson(7, 'cover'),
  },
  // The moon is not always the first thing: look for the free hole.
  {
    id: 8, place: 'reef', role: 'use', dots: 2,
    holes: [[1, 2], [0, 1], [2, 2], [-1, 0], [-2, 1], [1, 0], [1, -1.85]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-0.25, -1.85], [1, -1.85], [2.25, -1.85]] },
      { kind: 'iron', holes: [[0, 1], [1, 2]] },
      { kind: 'iron', holes: [[1, 2], [2, 2]] },
      { kind: 'wood', holes: [[-2, 1], [-1, 0], [0, -1]] },
    ],
    moon: true,
    guard: { piece: 0, hole: 6 },
    window: [0, -1.5, 0.9],
    animal: 'puffer',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { moon: true }, { from: 4, to: 3 }, { from: 6, to: 4 }],
    lesson: lesson(8, 'moon'),
  },
  // Three pieces that lie on each other: the hardest of the ten.
  {
    id: 9, place: 'reef', role: 'peak', dots: 3,
    holes: [[1, 0], [2, 1], [-2, 2], [-2, 1], [1, -2], [0, 2], [-0.2, -2.15]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.333, -1.622], [-0.2, -2.15], [0.933, -2.678]] },
      { kind: 'wood', holes: [[1, 0], [2, 1]] },
      { kind: 'wood', holes: [[-2, -1], [-2, 0], [-2, 1], [-2, 2]] },
      { kind: 'iron', holes: [[1, -2], [1, -1], [1, 0], [1, 1]] },
    ],
    moon: true,
    sea: 'ebb',
    guard: { piece: 0, hole: 6 },
    window: [-1, -1.5, 0.8],
    animal: 'octopus',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { moon: true }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
    lesson: lesson(9, 'moon'),
  },
  // A feast: four pieces and seven starfish, and everything splashes.
  {
    id: 10, place: 'reef', role: 'feast', dots: 1,
    holes: [[2, 1.5], [1, 2.5], [0, -0.5], [-1, -1.5], [-1, -0.5], [-2, -1.5], [1, -1.5], [0, 0.5], [-0.75, 1.4]],
    stars: [0, 1, 2, 3, 4, 5, 6, 8],
    pieces: [
      { kind: 'wood', holes: [[-2, 1.4], [-0.75, 1.4], [0.5, 1.4]] },
      { kind: 'iron', holes: [[1, 2.5], [2, 1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    guard: { piece: 0, hole: 8 },
    window: [0.25, 1.75, 0.9],
    animal: 'crab',
    plan: [{ from: 0, to: 7 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 5, to: 4 }, { from: 6, to: 5 }, { from: 8, to: 6 }],
    lesson: lesson(10, 'party'),
  },
];
