/**
 * @file Levels 81 to 90, the treasure cave: the air bubble (new), with the
 * ship's bell and the sleeper returning (docs/level-plan.md sections 2 and 3).
 * Each board is a shape that was drawn first; a search then placed the
 * starfish, the holes and what the ideas add.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // X marks the spot: the middle starfish gives way, the iron floats up over the
  // only hole, and nothing is left to tap but its bubble.
  {
    id: 81, place: 'grotto', role: 'show', dots: 1,
    holes: [[1, 0.5], [0, -0.5], [-1, 0.5], [-2, -0.5], [0.76, 1.95]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'wood', holes: [[-0.599, 1.316], [0.76, 1.95], [2.119, 2.584]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[1, -1.5], [0, -0.5], [-1, 0.5]] },
    ],
    guard: { piece: 0, hole: 4 },
    window: [-0.25, 1.75, 0.8],
    animal: 'moray',
    plan: [{ from: 1, to: 3 }, { pop: 1 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 4, to: 2 }],
    lesson: { idea: 'bubble' },
  },
  // The pillar: it stands on its bubble until that pops; then it can drop through the floor.
  {
    id: 82, place: 'grotto', role: 'use', dots: 1,
    holes: [[0, -1.5], [1, 0.5], [0, 0.5], [1, -1.5], [2, -1.5], [1, 1.65]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-0.25, 1.65], [1, 1.65], [2.25, 1.65]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    guard: { piece: 0, hole: 5 },
    window: [0, 2, 0.9],
    animal: 'lobster',
    plan: [{ from: 2, to: 4 }, { pop: 1 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 5, to: 3 }],
  },
  // The treasure door with a bell over it: the iron lintel swings up and rings it,
  // and only then may its bubble go.
  {
    id: 83, place: 'grotto', role: 'twist', dots: 2,
    holes: [[1, 0.5], [-1, 0.5], [-1, -0.5], [1, -0.5], [0, 1.5], [-1.06, -1.54]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-2.121, -0.479], [-1.06, -1.54], [0.001, -2.601]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5]] },
    ],
    bell: [0.5, 2.5],
    guard: { piece: 0, hole: 5 },
    window: [0, -2.25, 0.9],
    animal: 'moray',
    plan: [{ from: 2, to: 4 }, { from: 1, to: 2 }, { from: 4, to: 1 }, { pop: 1 }, { from: 3, to: 4 }, { from: 0, to: 3 }, { from: 5, to: 0 }],
  },
  // The goblet: pop the bubble in the stem, and the two sides of the cup float away.
  {
    id: 84, place: 'grotto', role: 'breather', dots: 1,
    holes: [[0, -0.5], [-2, 1.5], [2, 1.5], [0, -2.5], [1, -2.5], [0.74, 2.05]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-0.619, 1.416], [0.74, 2.05], [2.099, 2.684]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[2, 1.5], [1, 0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, -2.5], [0, -1.5], [0, -0.5]], air: true },
    ],
    guard: { piece: 0, hole: 5 },
    window: [-0.5, 1.75, 0.9],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { pop: 3 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The stairs down: the top step wakes the sleeper, and only she lets the others go.
  {
    id: 85, place: 'grotto', role: 'stretch', dots: 2,
    holes: [[-2, 1.5], [-1, 1.5], [1, 0.5], [-1, 0.5], [0, -0.5], [2, -0.5], [1, 1.5], [-0.47, -1.75]],
    stars: [0, 1, 2, 3, 4, 5, 7],
    pieces: [
      { kind: 'iron', holes: [[-1.829, -1.116], [-0.47, -1.75], [0.889, -2.384]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    asleep: [1],
    guard: { piece: 0, hole: 7 },
    window: [-1.5, -1, 0.9],
    animal: 'moray',
    plan: [{ from: 3, to: 6 }, { pop: 2 }, { from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 4, to: 2 }, { from: 5, to: 4 }, { from: 7, to: 5 }],
  },
  // The sword: once its bubble pops, the last starfish in its way steps aside and
  // the blade swings down and wakes her at the hilt.
  {
    id: 86, place: 'grotto', role: 'sly', dots: 3,
    holes: [[0, -0.5], [0, -1.5], [1, -2.5], [0, 0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, -1.5]] },
    ],
    asleep: [1],
    window: [-0.3, 1.75, 1],
    animal: 'lobster',
    plan: [{ pop: 0 }, { from: 0, to: 2 }, { from: 1, to: 3 }, { from: 3, to: 1 }],
  },
  // The golden dish: its second iron arm drops against the bell on the way down.
  {
    id: 87, place: 'grotto', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [-2, 1.5], [2, 1.5], [1, 0.5], [0, 1.5], [-1.06, -1.29]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-2.121, -0.229], [-1.06, -1.29], [0.001, -2.351]] },
      { kind: 'iron', holes: [[-2, 1.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[2, 1.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    bell: [2, 0.25],
    guard: { piece: 0, hole: 5 },
    window: [0, -2, 0.9],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The lid of the chest: the bell rings when the bubble pops and the iron falls on it.
  {
    id: 88, place: 'grotto', role: 'mix', dots: 2,
    holes: [[-1, 0.5], [1, 0.5], [-2, 1.5], [-2, 0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[2, -0.5], [1, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
    ],
    bell: [-2.25, -1.5],
    window: [-0.3, 1.75, 1],
    animal: 'lobster',
    plan: [{ from: 1, to: 2 }, { from: 2, to: 1 }, { pop: 2 }, { from: 0, to: 2 }],
  },
  // The key to the treasure: the bubble holds its iron bit off the sleeper, so it has
  // to pop at the right moment.
  {
    id: 89, place: 'grotto', role: 'peak', dots: 3,
    holes: [[1, 1.5], [-1, 1.5], [0, -0.5], [-1, -0.5], [-1, -1.5], [-2, 0.5], [1.01, -1.8]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-0.123, -2.328], [1.01, -1.8], [2.143, -1.272]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]], air: true },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5]] },
    ],
    asleep: [4],
    guard: { piece: 0, hole: 6 },
    window: [0, -2, 0.8],
    animal: 'moray',
    plan: [{ from: 2, to: 5 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { pop: 3 }, { from: 5, to: 1 }, { from: 3, to: 5 }, { from: 4, to: 3 }, { from: 3, to: 4 }, { from: 6, to: 3 }],
  },
  // The chandelier: five arms and candles, and it all comes down piece by piece.
  {
    id: 90, place: 'grotto', role: 'feast', dots: 1,
    holes: [[-1, -0.5], [0, 0.5], [1, -0.5], [0, -1.5], [1, 1.5], [1, -1.5], [0.01, 1.95]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.349, 1.316], [0.01, 1.95], [1.369, 2.584]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5], [2, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, 1.5]], body: { line: [[-1, 1.5], [0, 0.5], [1, 1.5]] } },
    ],
    guard: { piece: 0, hole: 6 },
    window: [-1, 1.75, 0.8],
    animal: 'seahorse',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { pop: 3 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
];
