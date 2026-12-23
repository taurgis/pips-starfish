/**
 * @file Levels 21 to 30, the old shipwreck: the ship's bell (new), and the moon returns
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes around it.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The bell bracket: take the starfish from the middle of the beam, and it tips up to the bell.
  {
    id: 21, place: 'wreck', role: 'show', dots: 1,
    holes: [[0, 0], [-1, 0], [-2, -2.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[-2, 0], [-1, 0], [0, 0]] },
      { kind: 'iron', holes: [[0, -2], [0, -1], [0, 0]] },
    ],
    bell: [0.5, 1],
    window: [1.5, -1.5, 1],
    animal: 'ray',
    plan: [{ from: 1, to: 2 }, { from: 0, to: 1 }],
    lesson: { idea: 'bell' },
  },
  // The gangway: the plank that leads up stops at a starfish; the deck then swings to the bell.
  {
    id: 22, place: 'wreck', role: 'use', dots: 1,
    holes: [[-1, 0], [0, 1], [2, 1], [0, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, -1], [-1, 0], [0, 1]] },
      { kind: 'wood', holes: [[0, 1], [1, 1], [2, 1]] },
    ],
    bell: [1, 2.75],
    window: [0.5, -0.5, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }, { from: 1, to: 2 }],
  },
  // The davit with its chain: let the chain go, and the ebb drops the arm to the bell.
  {
    id: 23, place: 'wreck', role: 'twist', dots: 2,
    holes: [[-1, 0], [-1, 1], [1, 1], [1, 0], [2, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0], [-1, 1]] },
      { kind: 'wood', holes: [[-1, 1], [0, 1], [1, 1]] },
      { kind: 'iron', holes: [[1, 0], [1, 1]] },
    ],
    moon: true,
    bell: [-2.25, -0.25],
    window: [0.5, -1.5, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { moon: true }, { from: 1, to: 3 }],
  },
  // The three hatch boards: they go one by one, and the last one tips to the bell.
  {
    id: 24, place: 'wreck', role: 'breather', dots: 1,
    holes: [[0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [-2, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, 1], [0, 1], [1, 1]] },
      { kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] },
      { kind: 'iron', holes: [[-1, -1], [0, -1], [1, -1]] },
    ],
    bell: [-0.75, -2],
    window: [1.5, 2, 1],
    animal: 'crab',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }],
  },
  // The stairs to the deck: the bottom step floats away first, and the top one rings.
  {
    id: 25, place: 'wreck', role: 'stretch', dots: 2,
    holes: [[-1, -1], [1, 0], [-1, 0], [2, 1], [0, 1], [1, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, -1], [-1, -1], [0, -1]] },
      { kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] },
      { kind: 'wood', holes: [[0, 1], [1, 1], [2, 1]] },
    ],
    moon: true,
    bell: [2, 2.25],
    window: [-1.5, 1.5, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }],
  },
  // The barred door on the sand: two taps on the moon, and the last post comes down on the bell.
  {
    id: 26, place: 'wreck', role: 'sly', dots: 3,
    holes: [[-1, 0], [1, 1], [1, 0], [2, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -1], [-1, 0], [-1, 1]] },
      { kind: 'wood', holes: [[1, -1], [1, 0], [1, 1]] },
      { kind: 'iron', holes: [[-1, 0], [0, 0], [1, 0]] },
    ],
    moon: true,
    sea: 'ebb',
    bell: [0.25, 2.75],
    window: [0, -2, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }, { moon: true }, { moon: true }, { from: 1, to: 2 }],
  },
  // The rudder: take the tiller off, and then its iron blade tips over to the bell.
  {
    id: 27, place: 'wreck', role: 'breather', dots: 1,
    holes: [[-2, 1], [-1, 1], [0, -1], [1, -1], [-1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 1], [-1, 1], [0, 1]] },
      { kind: 'wood', holes: [[0, -1], [0, 0], [0, 1]] },
      { kind: 'iron', holes: [[0, -1], [1, -1]] },
    ],
    bell: [0.25, -2],
    window: [-1.5, -0.5, 1],
    animal: 'ray',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }],
  },
  // The crow's nest: when the sea goes out, one side drops to the bell.
  {
    id: 28, place: 'wreck', role: 'mix', dots: 2,
    holes: [[-1, 0], [1, 0], [1, 1], [2, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] },
      { kind: 'wood', holes: [[-1, 0], [-1, 1], [-1, 2]] },
      { kind: 'wood', holes: [[1, 0], [1, 1], [1, 2]] },
    ],
    moon: true,
    bell: [-2, 1.5],
    window: [0, -1.5, 1],
    animal: 'seahorse',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { from: 1, to: 0 }],
  },
  // The sail on the sand: the mast drops out, and the sea coming back lifts one side to the bell.
  {
    id: 29, place: 'wreck', role: 'peak', dots: 3,
    holes: [[0, 2], [-2, 0], [2, 0], [-1, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -1], [0, 0], [0, 1], [0, 2]] },
      { kind: 'wood', holes: [[0, 2], [-1, 1], [-2, 0]] },
      { kind: 'wood', holes: [[0, 2], [1, 1], [2, 0]] },
      { kind: 'iron', holes: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]] },
    ],
    moon: true,
    sea: 'ebb',
    bell: [-1.5, 1.75],
    window: [1.5, -1.5, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 3 }, { moon: true }, { from: 1, to: 0 }, { from: 2, to: 1 }],
  },
  // The little ship on the sand: the water comes in, her mast rings the bell, and she comes loose.
  {
    id: 30, place: 'wreck', role: 'feast', dots: 1,
    holes: [[-2, -2], [-1, -2], [-1, 0], [1, 0], [1, 1]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]] },
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0]] },
      { kind: 'wood', holes: [[1, -2], [1, -1], [1, 0], [1, 1]] },
      { kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] },
    ],
    moon: true,
    sea: 'ebb',
    bell: [2, 0.5],
    window: [-0.5, 1.5, 1],
    animal: 'seahorse',
    plan: [{ moon: true }, { from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
];
