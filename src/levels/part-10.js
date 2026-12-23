/**
 * @file Levels 91 to 100, the treasure cave: the hermit crab (new), with the
 * moon, the sleeper, the bell and the bubble returning (docs/level-plan.md
 * sections 2 and 3). Each board is a shape that was drawn first or one of its
 * mirrored variations; a search then placed the starfish, the holes and what the
 * ideas add, and the ten were chosen by eye.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // Two golden posts, wood and iron: the crab takes each hole a starfish leaves,
  // and frees the one she was in for the next.
  {
    id: 91, place: 'grotto', role: 'show', dots: 1,
    holes: [[-1, 0.5], [-1, -0.5], [1, 0.5], [1, -0.5], [2, 2.5], [-2, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5]] },
    ],
    crab: 5,
    window: [0, 2, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 5 }, { from: 2, to: 0 }, { from: 3, to: 1 }],
    lesson: { idea: 'crab' },
  },
  // The signpost: every step sends the crab on, and where she was is where to go next.
  {
    id: 92, place: 'grotto', role: 'use', dots: 1,
    holes: [[-1, 0.5], [-1, -1.5], [1, -0.5], [-1, -0.5], [-2, -1.5], [2, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    crab: 5,
    window: [0, 2, 1],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 3 }],
  },
  // The golden tray: its arm swings into the bell, and after that the crab leads the way.
  {
    id: 93, place: 'grotto', role: 'sly', dots: 3,
    holes: [[-1, -2.5], [-2, -1.5], [2, -1.5], [1, -2.5], [1, -0.5], [2, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [-2, -1.5]] },
      { kind: 'wood', holes: [[1, -2.5], [2, -1.5]] },
      { kind: 'wood', holes: [[-1, -2.5], [0, -2.5], [1, -2.5]] },
    ],
    bell: [0.75, -1.5],
    crab: 5,
    window: [0, 2, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 5 }, { from: 2, to: 0 }, { from: 3, to: 1 }],
  },
  // The two candlesticks: wake her with one, and the crab takes you to the rest.
  {
    id: 94, place: 'grotto', role: 'stretch', dots: 2,
    holes: [[-1, -2.5], [-2, -2.5], [1, -2.5], [2, -2.5], [-1, -0.5], [1, -0.5], [-1, 2.5], [-2, -0.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [-2, -2.5]] },
      { kind: 'wood', holes: [[1, -2.5], [2, -2.5]] },
      { kind: 'iron', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, -2.5], [1, -1.5], [1, -0.5]] },
    ],
    asleep: [0],
    crab: 7,
    window: [0, 1, 1],
    animal: 'moray',
    plan: [{ from: 1, to: 6 }, { from: 3, to: 7 }, { from: 5, to: 1 }, { from: 0, to: 3 }, { from: 4, to: 5 }, { from: 2, to: 0 }],
  },
  // The golden table at low tide: let the sea come in and it turns upside down.
  {
    id: 95, place: 'grotto', role: 'breather', dots: 1,
    holes: [[-1, 2.5], [-1, 1.5], [1, 2.5], [1, 1.5], [0, -0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [-1, 2.5]] },
      { kind: 'wood', holes: [[1, 1.5], [1, 2.5]] },
      { kind: 'wood', holes: [[-1, 2.5], [0, 2.5], [1, 2.5]] },
    ],
    moon: true,
    sea: 'ebb',
    window: [0, -2, 1],
    animal: 'octopus',
    plan: [{ from: 1, to: 4 }, { moon: true }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }],
  },
  // The trident: its points have to ring the bell before the shaft may go.
  {
    id: 96, place: 'grotto', role: 'twist', dots: 2,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [0, -0.5], [-1, 1.5], [2, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[0, 1.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[0, 1.5], [1, 0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    bell: [-0.5, 2.5],
    crab: 5,
    window: [0, -2, 1],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 5 }, { from: 3, to: 0 }, { from: 5, to: 2 }, { from: 1, to: 3 }],
  },
  // The banner: pop the bubble first, then keep the crab moving.
  {
    id: 97, place: 'grotto', role: 'mix', dots: 2,
    holes: [[-1, -0.5], [1, 0.5], [1, -0.5], [-1, 0.5], [-1, 1.5], [1, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5]], air: true },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 1.5], [1, 0.5]] },
    ],
    crab: 5,
    window: [0, -2.5, 1],
    animal: 'lobster',
    plan: [{ pop: 0 }, { from: 0, to: 4 }, { from: 2, to: 5 }, { from: 1, to: 0 }, { from: 3, to: 2 }],
  },
  // The organ pipes: three short pipes, and a crab that runs along them.
  {
    id: 98, place: 'grotto', role: 'breather', dots: 1,
    holes: [[-1, -0.5], [-1, 0.5], [0, 0.5], [0, 1.5], [1, 0.5], [1, -0.5], [2, -0.5], [-2, -0.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5]] },
    ],
    crab: 7,
    window: [0, -2, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 7 }, { from: 2, to: 0 }, { from: 3, to: 1 }, { from: 4, to: 2 }, { from: 5, to: 3 }],
  },
  // The shelves of the treasury: one swing has to ring the bell, with the crab in
  // another hole after every move.
  {
    id: 99, place: 'grotto', role: 'peak', dots: 3,
    holes: [[-2, 1.5], [0, 1.5], [1, 1.5], [-1, -2.5], [0, -2.5], [1, -2.5], [-2, -0.5], [1, 2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'iron', holes: [[0, 1.5], [-1, 1.5], [-2, 1.5]] },
      { kind: 'iron', holes: [[0, 1.5], [1, 1.5], [2, 1.5]] },
      { kind: 'iron', holes: [[0, -2.5], [-1, -2.5]] },
      { kind: 'iron', holes: [[0, -2.5], [1, -2.5]] },
    ],
    bell: [-1.75, -1.5],
    crab: 7,
    window: [0, -1, 1],
    animal: 'lobster',
    plan: [{ from: 1, to: 6 }, { from: 2, to: 7 }, { from: 6, to: 1 }, { from: 3, to: 2 }, { from: 0, to: 6 }, { from: 6, to: 3 }, { from: 4, to: 0 }, { from: 5, to: 6 }],
  },
  // The crown, with an octopus where the jewel goes: it looks full and it all comes
  // off, the crab helping.
  {
    id: 100, place: 'grotto', role: 'feast', dots: 1,
    holes: [[-2, -0.5], [0, -0.5], [2, -0.5], [-2, 0.5], [2, 0.5], [0, 0.5], [-2, -2.5], [2, -2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-2, -0.5], [-2, 0.5], [-2, 1.5]] },
      { kind: 'iron', holes: [[2, -0.5], [2, 0.5], [2, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5]] },
    ],
    crab: 7,
    window: [0, 2, 1],
    animal: 'octopus',
    plan: [{ from: 3, to: 6 }, { from: 0, to: 7 }, { from: 4, to: 3 }, { from: 2, to: 0 }, { from: 1, to: 4 }, { from: 5, to: 2 }],
  },
];
