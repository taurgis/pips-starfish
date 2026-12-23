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
    holes: [[-1, 1.5], [1, 1.5], [-1, -0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    bell: [-0.5, -2.5],
    window: [0.5, 0, 1],
    animal: 'seal',
    plan: [{ from: 0, to: 2 }, { from: 2, to: 0 }, { from: 1, to: 2 }],
  },
  // The two floes: the crab walks into the hole that was just left.
  {
    id: 162, place: 'ice', role: 'use', dots: 1,
    holes: [[-1, 1.5], [1, 1.5], [-1, -0.5], [1, 0.5], [0, 0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    crab: 4,
    window: [0, -2, 1],
    animal: 'penguin',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 4 }, { from: 3, to: 0 }, { from: 1, to: 2 }],
  },
  // The loading arm: the arm at the top is the last to swing, and that swing has to ring the bell.
  {
    id: 163, place: 'ice', role: 'twist', dots: 2,
    holes: [[2, 1.5], [1, 1.5], [-1, -0.5], [1, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5], [2, 1.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    bell: [-2, 0],
    window: [0.5, -2, 1],
    animal: 'jellyfish',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 3, to: 1 }],
  },
  // The penguin slide: the crab moves in behind every starfish that lets go.
  {
    id: 164, place: 'ice', role: 'breather', dots: 1,
    holes: [[1, -1.5], [-2, -0.5], [0, -0.5], [-2, 1.5], [2, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 1.5], [-1, 0.5], [0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [1, -1.5], [2, -1.5]] },
    ],
    crab: 4,
    window: [0.5, 1, 1],
    animal: 'penguin',
    plan: [{ from: 0, to: 3 }, { from: 3, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 3 }],
  },
  // The crate on the ice: an anemone holds one corner and the crab walks round the others.
  {
    id: 165, place: 'ice', role: 'stretch', dots: 2,
    holes: [[1, -1.5], [-1, -1.5], [2, 0.5], [1, 0.5], [-2, 0.5], [-1, 1.5], [-2, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    moon: true,
    anemones: [0],
    crab: 6,
    window: [0.5, 2, 1],
    animal: 'seal',
    plan: [{ from: 0, to: 5 }, { from: 3, to: 6 }, { from: 2, to: 0 }, { from: 1, to: 3 }, { from: 4, to: 2 }],
  },
  // The finger post: swing the post into the sleeper while the crab keeps moving house.
  {
    id: 166, place: 'ice', role: 'sly', dots: 3,
    holes: [[-1, -0.5], [0, 0.5], [1, 0.5], [-1, 1.5], [2, 0.5], [1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    asleep: [1],
    crab: 5,
    window: [1, -1.5, 1],
    animal: 'penguin',
    plan: [{ from: 2, to: 4 }, { from: 4, to: 5 }, { from: 3, to: 2 }, { from: 0, to: 4 }, { from: 1, to: 3 }],
  },
  // The roof and its pole: one half of the roof swings on to the bell, and the rest drops away.
  {
    id: 167, place: 'ice', role: 'breather', dots: 1,
    holes: [[-2, 0.5], [0, 1.5], [2, 0.5], [0, -1.5], [1, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1], [2, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [3],
    bell: [0.75, 0.5],
    window: [-1.5, -1, 1],
    animal: 'seal',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 1 }],
  },
  // The snow star: the bell hangs at the very top and the crab is always in the way.
  {
    id: 168, place: 'ice', role: 'mix', dots: 2,
    holes: [[0, -0.5], [-1, -1.5], [1, -1.5], [0, 1.5], [-1, 0.5], [1, 0.5], [2, -0.5], [2, 2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    bell: [0, 2.75],
    crab: 7,
    window: [-1.5, 2, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 7 }, { from: 7, to: 0 }, { from: 5, to: 1 }, { from: 2, to: 7 }, { from: 4, to: 5 }, { from: 3, to: 2 }],
  },
  // The ship's wheel on the deck: the rails drop first, and the wheel turns when the water comes.
  {
    id: 169, place: 'ice', role: 'peak', dots: 3,
    holes: [[0, 1.5], [-1, -1.5], [1, -1.5], [1, 0.5], [0, -1.5], [-2, -0.5], [2, 1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [-1, 0.5], [0, 1.5], [0, -0.5]], body: { line: [[0, 0.5]], r: 1.34 } },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [1, -1.5], [2, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [3],
    crab: 6,
    window: [-1.5, 2, 1],
    animal: 'seal',
    plan: [{ from: 1, to: 5 }, { from: 2, to: 6 }, { from: 4, to: 1 }, { from: 0, to: 2 }, { moon: true }, { from: 3, to: 4 }],
  },
  // The boat in the ice: deck, masts and keel come free one by one, past the ship's bell.
  {
    id: 170, place: 'ice', role: 'feast', dots: 1,
    holes: [[0, -0.5], [-1, 0.5], [1, -1.5], [-1, -1.5], [1, 0.5], [1, 1.5], [2, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    bell: [-1, -2.75],
    crab: 6,
    window: [-0.5, 2, 1],
    animal: 'penguin',
    plan: [{ from: 0, to: 5 }, { from: 5, to: 6 }, { from: 4, to: 0 }, { from: 1, to: 5 }, { from: 2, to: 4 }, { from: 3, to: 1 }],
  },
];
