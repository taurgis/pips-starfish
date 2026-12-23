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
    holes: [[1, 0.5], [0, -0.5], [-1, 0.5], [-2, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[1, -1.5], [0, -0.5], [-1, 0.5]] },
    ],
    window: [0, 2, 1],
    animal: 'moray',
    plan: [{ from: 1, to: 3 }, { pop: 0 }, { from: 0, to: 1 }, { from: 2, to: 0 }],
    lesson: { idea: 'bubble' },
  },
  // The pillar: it stands on its bubble until that pops; then it can drop through the floor.
  {
    id: 82, place: 'grotto', role: 'use', dots: 1,
    holes: [[0, -1.5], [1, 0.5], [0, 0.5], [1, -1.5], [2, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    window: [0, 2, 1],
    animal: 'lobster',
    plan: [{ from: 2, to: 4 }, { pop: 0 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 3, to: 1 }],
  },
  // The treasure door with a bell over it: the iron lintel swings up and rings it,
  // and only then may its bubble go.
  {
    id: 83, place: 'grotto', role: 'twist', dots: 2,
    holes: [[1, 0.5], [-1, 0.5], [-1, -0.5], [1, -0.5], [0, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5]] },
    ],
    bell: [0.5, 2.5],
    window: [0, -2, 1],
    animal: 'moray',
    plan: [{ from: 2, to: 4 }, { from: 1, to: 2 }, { from: 4, to: 1 }, { pop: 0 }, { from: 3, to: 4 }, { from: 0, to: 3 }],
  },
  // The goblet: pop the bubble in the stem, and the two sides of the cup float away.
  {
    id: 84, place: 'grotto', role: 'breather', dots: 1,
    holes: [[0, -0.5], [-2, 1.5], [2, 1.5], [0, -2.5], [1, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 1.5], [-1, 0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[2, 1.5], [1, 0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, -2.5], [0, -1.5], [0, -0.5]], air: true },
    ],
    window: [0, 2, 1],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { pop: 2 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The stairs down: the top step wakes the sleeper, and only she lets the others go.
  {
    id: 85, place: 'grotto', role: 'stretch', dots: 2,
    holes: [[-2, 1.5], [-1, 1.5], [1, 0.5], [-1, 0.5], [0, -0.5], [2, -0.5], [1, 1.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    asleep: [1],
    window: [-1.5, -1, 1],
    animal: 'moray',
    plan: [{ from: 3, to: 6 }, { pop: 1 }, { from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 4, to: 2 }, { from: 5, to: 4 }],
  },
  // The sword: once its bubble pops, the last starfish in its way steps aside and
  // the blade swings down and wakes her at the hilt.
  {
    id: 86, place: 'grotto', role: 'sly', dots: 3,
    holes: [[0, 2.5], [0, -0.5], [0, -2.5], [-2, 1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5], [0, 2.5]], air: true },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, -1.5], [0, -2.5]] },
    ],
    asleep: [2],
    window: [1.5, 1, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 3 }, { pop: 0 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 2, to: 1 }],
  },
  // The golden dish: its second iron arm drops against the bell on the way down.
  {
    id: 87, place: 'grotto', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [-2, 1.5], [2, 1.5], [1, 0.5], [0, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, 1.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[2, 1.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    bell: [2, 0.25],
    window: [0, -2, 1],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The lid of the chest: the bell rings when the bubble pops and the iron falls on it.
  {
    id: 88, place: 'grotto', role: 'mix', dots: 2,
    holes: [[-2, -0.5], [-1, 0.5], [1, 0.5], [2, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[2, -0.5], [1, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]], air: true },
    ],
    bell: [1.5, -1.5],
    window: [0, -2, 1],
    animal: 'lobster',
    plan: [{ from: 1, to: 3 }, { pop: 2 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 3, to: 2 }],
  },
  // The key to the treasure: the bubble holds its iron bit off the sleeper, so it has
  // to pop at the right moment.
  {
    id: 89, place: 'grotto', role: 'peak', dots: 3,
    holes: [[1, 1.5], [-1, 1.5], [0, -0.5], [-1, -0.5], [-1, -1.5], [-2, 0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]], air: true },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5]] },
    ],
    asleep: [4],
    window: [0.5, -2, 1],
    animal: 'moray',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { pop: 2 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 3, to: 4 }],
  },
  // The chandelier: five arms and candles, and it all comes down piece by piece.
  {
    id: 90, place: 'grotto', role: 'feast', dots: 1,
    holes: [[-1, -0.5], [0, 0.5], [1, -0.5], [0, -1.5], [1, 1.5], [1, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5], [2, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, 1.5]], body: { line: [[-1, 1.5], [0, 0.5], [1, 1.5]] } },
    ],
    window: [-1.5, 1, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { pop: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
];
