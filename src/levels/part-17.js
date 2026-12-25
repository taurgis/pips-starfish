/**
 * @file Levels 161 to 170, the icy sea: the ship's bell and the hermit crab return,
 * with the anemone and once the ship's wheel
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The bell under the mast: let go of its top, and the mast swings down and rings it.
  {
    id: 161, place: 'ice', role: 'show', dots: 1,
    holes: [[-1, 1.5], [1, 1.5], [-1, -0.5], [0.65, 0.45]],
    stars: [0, 1, 3],
    pieces: [
      { kind: 'wood', holes: [[-0.85, 0.45], [0.65, 0.45], [2.15, 0.45]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    bell: [-0.5, -2.5],
    guard: { piece: 0, hole: 3 },
    window: [-0.5, 0.5, 0.8],
    animal: 'seal',
    plan: [{ from: 0, to: 2 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 1 }],
  },
  // The two floes: the crab walks into the hole that was just left.
  {
    id: 162, place: 'ice', role: 'use', dots: 1,
    holes: [[-1, 1.5], [1, 1.5], [-1, -0.5], [1, 0.5], [0, 0.5], [-0.65, -2.05]],
    stars: [0, 1, 2, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.15, -2.05], [-0.65, -2.05], [0.85, -2.05]] },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    crab: 4,
    guard: { piece: 0, hole: 5 },
    window: [0.5, -2, 0.8],
    animal: 'penguin',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 4 }, { from: 3, to: 0 }, { from: 1, to: 2 }, { from: 5, to: 3 }],
  },
  // The loading arm: the arm at the top is the last to swing, and that swing has to ring the bell.
  {
    id: 163, place: 'ice', role: 'twist', dots: 2,
    holes: [[2, 1.5], [1, 1.5], [-1, -0.5], [1, -0.5], [0.01, -1.7]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'iron', holes: [[-1.349, -1.066], [0.01, -1.7], [1.369, -2.334]] },
      { kind: 'iron', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5], [2, 1.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    bell: [-2, 0],
    guard: { piece: 0, hole: 4 },
    window: [1.25, -2, 0.9],
    animal: 'jellyfish',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
  // The penguin slide: the crab moves in behind every starfish that lets go.
  {
    id: 164, place: 'ice', role: 'breather', dots: 1,
    holes: [[1, -1.5], [-2, -0.5], [0, -0.5], [-2, 1.5], [2, -2.5], [1.16, 1.42]],
    stars: [0, 1, 2, 5],
    pieces: [
      { kind: 'wood', holes: [[0.027, 0.892], [1.16, 1.42], [2.293, 1.948]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 0.5], [0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [1, -1.5], [2, -1.5]] },
    ],
    crab: 4,
    guard: { piece: 0, hole: 5 },
    window: [0.25, 1, 0.8],
    animal: 'penguin',
    plan: [{ from: 0, to: 3 }, { from: 3, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 3 }, { from: 5, to: 1 }],
  },
  // The crate on the ice: an anemone holds one corner and the crab walks round the others.
  {
    id: 165, place: 'ice', role: 'stretch', dots: 2,
    holes: [[1, -1.5], [-1, -1.5], [2, 0.5], [1, 0.5], [-2, 0.5], [-1, 2.5], [-2, 2.5], [0.88, 2.03]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'iron', holes: [[-0.479, 1.396], [0.88, 2.03], [2.239, 2.664]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    moon: true,
    anemones: [0],
    crab: 6,
    guard: { piece: 0, hole: 7 },
    window: [-0.25, 1.5, 0.9],
    animal: 'seal',
    plan: [{ from: 0, to: 5 }, { from: 3, to: 6 }, { from: 2, to: 0 }, { from: 1, to: 3 }, { from: 4, to: 2 }, { from: 7, to: 1 }],
  },
  // The finger post: swing the post into the sleeper while the crab keeps moving house.
  {
    id: 166, place: 'ice', role: 'sly', dots: 3,
    holes: [[-1, -0.5], [0, 0.5], [1, 0.5], [-1, 1.5], [2, 0.5], [1, 2.5], [-0.03, -2]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'iron', holes: [[-1.389, -2.634], [-0.03, -2], [1.329, -1.366]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    asleep: [1],
    crab: 5,
    guard: { piece: 0, hole: 6 },
    window: [1, -1.25, 0.9],
    animal: 'penguin',
    plan: [{ from: 2, to: 4 }, { from: 4, to: 5 }, { from: 3, to: 2 }, { from: 0, to: 4 }, { from: 1, to: 3 }, { from: 6, to: 0 }],
  },
  // The roof and its pole: one half of the roof swings on to the bell, and the rest drops away.
  {
    id: 167, place: 'ice', role: 'breather', dots: 1,
    holes: [[-2, 0.5], [0, 1.5], [2, 0.5], [0, -1.5], [1, -2.5], [-1.28, -1.63]],
    stars: [0, 1, 2, 5],
    pieces: [
      { kind: 'iron', holes: [[-2.164, -2.514], [-1.28, -1.63], [-0.396, -0.746]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1], [2, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [3],
    bell: [0.75, 0.5],
    guard: { piece: 0, hole: 5 },
    window: [-0.75, -0.75, 0.8],
    animal: 'seal',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 1 }, { from: 5, to: 2 }],
  },
  // The snow star: the bell hangs at the very top and the crab is always in the way.
  {
    id: 168, place: 'ice', role: 'mix', dots: 2,
    holes: [[0, -0.5], [-1, -1.5], [1, -1.5], [0, 1.5], [-1, 0.5], [1, 0.5], [2, -0.5], [2, 2.5], [0.75, -2.5]],
    stars: [0, 1, 2, 3, 4, 5, 8],
    pieces: [
      { kind: 'wood', holes: [[-0.5, -2.5], [0.75, -2.5], [2, -2.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    bell: [0, 2.75],
    crab: 7,
    guard: { piece: 0, hole: 8 },
    window: [-0.25, -2.25, 0.8],
    animal: 'otter',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 7 }, { from: 7, to: 0 }, { from: 5, to: 1 }, { from: 2, to: 7 }, { from: 4, to: 5 }, { from: 3, to: 2 }, { from: 8, to: 4 }],
  },
  // The ship's wheel on the deck: the rails drop first, and the wheel turns when the water comes.
  {
    id: 169, place: 'ice', role: 'peak', dots: 3,
    holes: [[0, 1.5], [-1, -1.5], [1, -1.5], [1, 0.5], [0, -1.5], [-2, -0.5], [2, 1.5], [-1.55, 0.64]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'iron', holes: [[-1.938, 2.089], [-1.55, 0.64], [-1.162, -0.809]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [-1, 0.5], [0, 1.5], [0, -0.5]], body: { line: [[0, 0.5]], r: 1.34 } },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [1, -1.5], [2, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [3],
    crab: 6,
    guard: { piece: 0, hole: 7 },
    window: [-1.5, 2, 0.8],
    animal: 'seal',
    plan: [{ from: 1, to: 5 }, { from: 2, to: 6 }, { from: 4, to: 1 }, { from: 0, to: 2 }, { moon: true }, { from: 3, to: 4 }, { from: 7, to: 0 }],
  },
  // The boat in the ice: deck, masts and keel come free one by one, past the ship's bell.
  {
    id: 170, place: 'ice', role: 'feast', dots: 1,
    holes: [[0, -0.5], [-1, 0.5], [1, -1.5], [-1, -1.5], [1, 0.5], [1, 1.5], [2, 2.5], [-0.01, 2.05]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'wood', holes: [[-1.369, 1.416], [-0.01, 2.05], [1.349, 2.684]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    bell: [-1, -2.75],
    crab: 6,
    guard: { piece: 0, hole: 7 },
    window: [-1.25, 1.75, 0.9],
    animal: 'penguin',
    plan: [{ from: 0, to: 5 }, { from: 5, to: 6 }, { from: 4, to: 0 }, { from: 1, to: 5 }, { from: 2, to: 4 }, { from: 3, to: 1 }, { from: 7, to: 2 }],
  },
];
