/**
 * @file Levels 11 to 20, the sunny reef: the sleeping starfish, and the moon
 * returns (docs/level-plan.md sections 2 and 3). Each board is a shape that was
 * drawn first; a search then placed the starfish and holes (`levels around`).
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The mast: let go of either end of the deck, and it tips up and bumps her awake.
  {
    id: 11, place: 'reef', role: 'show', dots: 1,
    holes: [[2, -0.5], [1, -0.5], [-0.5, 1.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[0.5, 1.5], [-0.5, 1.5], [-1.5, 1.5]] },
    ],
    asleep: [2],
    window: [0.55, 1.5, 0.8],
    animal: 'turtle',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }, { from: 2, to: 1 }],
    lesson: { idea: 'sleeper' },
  },
  // The jetty: only one end of the iron beam drops on to her.
  {
    id: 12, place: 'reef', role: 'use', dots: 1,
    holes: [[0, 1.5], [-1, 1.5], [-1, -1], [0, -1.5], [-2, -0.5], [0, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0]] },
      { kind: 'wood', holes: [[1, 1.5], [0, 1.5], [-1, 1.5]] },
    ],
    asleep: [2],
    window: [-0.85, 0.3, 1],
    animal: 'puffer',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }, { from: 2, to: 1 }],
  },
  // The gate: the crossbar stays until both posts hang loose; then its starfish makes way.
  {
    id: 13, place: 'reef', role: 'sly', dots: 3,
    holes: [[-1, 0.5], [-1, -1.5], [1, -1.5], [1, 0.5], [0, -0.5], [2, -0.5], [0.74, 2.05]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-0.619, 1.416], [0.74, 2.05], [2.099, 2.684]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    asleep: [3],
    guard: { piece: 0, hole: 6 },
    window: [-0.5, 1.75, 0.9],
    animal: 'octopus',
    plan: [{ from: 1, to: 5 }, { from: 2, to: 1 }, { from: 4, to: 2 }, { from: 0, to: 4 }, { from: 3, to: 0 }, { from: 6, to: 3 }],
  },
  // The ladder: a starfish catches the iron rung above; move her and it falls on to the sleeper.
  {
    id: 14, place: 'reef', role: 'stretch', dots: 2,
    holes: [[1, 0.5], [-1, 0.5], [0, -0.5], [-1, -1.5], [0, -1.5], [-1, -2.5], [-2, 1.5], [-0.74, 2.05]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'wood', holes: [[-2.099, 2.684], [-0.74, 2.05], [0.619, 1.416]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    asleep: [4],
    guard: { piece: 0, hole: 7 },
    window: [0.5, 1.75, 0.9],
    animal: 'crab',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 6 }, { from: 3, to: 1 }, { from: 4, to: 2 }, { from: 7, to: 3 }],
  },
  // The crossed oars: pull the middle starfish and they swing apart, one of them into her.
  {
    id: 15, place: 'reef', role: 'breather', dots: 1,
    holes: [[-1, 1.5], [0, 0.5], [1, 1.5], [-1, 2.5], [-0.88, -2.03]],
    stars: [0, 1, 4],
    pieces: [
      { kind: 'iron', holes: [[-2.239, -2.664], [-0.88, -2.03], [0.479, -1.396]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[1, 1.5], [0, 0.5], [-1, -0.5]] },
    ],
    asleep: [0],
    guard: { piece: 0, hole: 4 },
    window: [0.25, -1.5, 0.9],
    animal: 'turtle',
    plan: [{ from: 1, to: 2 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 4, to: 2 }],
  },
  // The bed: tap the moon, and the sea lifts the plank that hangs there until it bumps her awake.
  // The moon meets the sleeper here for the first time, and nothing can go wrong.
  {
    id: 16, place: 'reef', role: 'show', dots: 1,
    holes: [[-1, 1.5], [-2, -0.5], [-2, -1.5], [1, -0.65]],
    stars: [0, 1, 3],
    pieces: [
      { kind: 'wood', holes: [[-0.3, -0.65], [1, -0.65], [2.3, -0.65]] },
      { kind: 'iron', holes: [[0, 1.5], [-1, 1.5], [-2, 1.5]] },
      { kind: 'wood', holes: [[-2, -2.5], [-2, -1.5], [-2, -0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [0],
    guard: { piece: 0, hole: 3 },
    window: [0, -0.25, 0.9],
    animal: 'puffer',
    plan: [{ moon: true }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 3, to: 1 }],
    lesson: { idea: 'sleeper', say: 'pip-sleeper.tideSay', win: 'pip-sleeper.tideWin' },
  },
  // The sailing boat: let go of the top of the mast, and it falls on to her when the sea goes out.
  {
    id: 17, place: 'reef', role: 'twist', dots: 2,
    holes: [[0, 0.5], [-2, -1.5], [0, -1.5], [1, -1.5], [-1, 2.5], [1.05, 1.5]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.25, 1.5], [1.05, 1.5], [2.35, 1.5]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5], [2, -1.5]] },
    ],
    moon: true,
    asleep: [1],
    guard: { piece: 0, hole: 5 },
    window: [0, 1.75, 0.9],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { moon: true }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The fence: three posts in a row, and the first one tips over to her.
  {
    id: 18, place: 'reef', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [-1, -1.5], [0, -0.5], [1, -0.5], [1, 0.5], [-2, -1.5], [-1, 1.65]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-2.25, 1.65], [-1, 1.65], [0.25, 1.65]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    asleep: [2],
    guard: { piece: 0, hole: 6 },
    window: [0, 2, 0.9],
    animal: 'crab',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
  // The arch: clear the right side while the sea is in; when it goes out, the roof swings down to her.
  {
    id: 19, place: 'reef', role: 'peak', dots: 3,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [-1, -1.5], [1, -1.5], [-2, -1.5], [-1.05, -2.5]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-2.35, -2.5], [-1.05, -2.5], [0.25, -2.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 1.5], [1, 2.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, -1.5], [1, -2.5], [1, -3.5]] },
    ],
    moon: true,
    asleep: [0],
    guard: { piece: 0, hole: 6 },
    window: [0, -2.25, 0.9],
    animal: 'turtle',
    plan: [{ from: 2, to: 5 }, { from: 4, to: 2 }, { moon: true }, { from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 6, to: 3 }],
  },
  // The boat: hull, sail and a sleeping sailor. It looks full and it all splashes.
  {
    id: 20, place: 'reef', role: 'feast', dots: 1,
    holes: [[1, -1.5], [-1, -1.5], [-2, -0.5], [2, -0.5], [0, 1.5], [0, -0.5], [1, 0.5], [-1, 2.5], [-0.76, 0.71]],
    stars: [0, 1, 2, 3, 4, 5, 6, 8],
    pieces: [
      { kind: 'wood', holes: [[-1.893, 1.238], [-0.76, 0.71], [0.373, 0.182]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -1.5]] },
      { kind: 'wood', holes: [[2, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5]] },
    ],
    asleep: [6],
    guard: { piece: 0, hole: 8 },
    window: [-1.5, 1.5, 0.8],
    animal: 'puffer',
    plan: [{ from: 0, to: 7 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }, { from: 4, to: 5 }, { from: 6, to: 4 }, { from: 8, to: 6 }],
  },
];
