/**
 * @file Levels 41 to 50, the old shipwreck: the bell with hooks, the moon with the sleeper
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes around it.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The hook and post by the bell: the hook sinks first, then the post swings up and rings.
  {
    id: 41, place: 'wreck', role: 'show', dots: 1,
    holes: [[-1, 1], [-1, -1], [0, -2], [0, 0], [2, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, -1], [-1, 0], [-1, 1], [0, 1], [1, 1]], body: { line: [[-1, -1], [-1, 1], [1, 1]] } },
      { kind: 'wood', holes: [[0, 0], [0, -1], [0, -2]] },
    ],
    bell: [1, 1.75],
    window: [1.5, -0.5, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The hatch on the sand: the lid wakes her, and the moon brings the water to lift it.
  {
    id: 42, place: 'wreck', role: 'use', dots: 1,
    holes: [[-1, 0], [1, 0], [-1, -1], [1, -1], [1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] },
      { kind: 'iron', holes: [[-1, -1], [0, -1], [1, -1]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [2],
    window: [-0.5, 1.5, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 4 }, { moon: true }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // Three posts, one a hook: move the starfish that two of them share, and the hook finds the bell.
  {
    id: 43, place: 'wreck', role: 'twist', dots: 2,
    holes: [[-2, 1], [-2, 0], [2, 0], [0, -1], [0, 1], [-1, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, -1], [-2, 0], [-2, 1]] },
      { kind: 'wood', holes: [[2, -1], [2, 0], [2, 1]] },
      { kind: 'iron', holes: [[-1, 1], [0, 1], [0, 0], [0, -1]], body: { line: [[-1, 1], [0, 1], [0, -1]] } },
    ],
    bell: [-2, -2.25],
    window: [1.5, -2, 1],
    animal: 'ray',
    plan: [{ from: 2, to: 5 }, { from: 4, to: 2 }, { from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }],
  },
  // The bench on the sand: tip the seat on to her, and the legs can go.
  {
    id: 44, place: 'wreck', role: 'breather', dots: 1,
    holes: [[-1, 1], [1, 1], [-1, 0], [1, 0]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1]] },
      { kind: 'wood', holes: [[-1, 0], [-1, 1]] },
      { kind: 'wood', holes: [[1, 0], [1, 1]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [2],
    window: [0, -1.5, 1],
    animal: 'turtle',
    plan: [{ moon: true }, { from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 0, to: 2 }],
  },
  // The bow: two sides and an iron keel, and the moon is tapped twice to reach the sleeper.
  {
    id: 45, place: 'wreck', role: 'stretch', dots: 2,
    holes: [[1, -1], [-1, -1], [-2, 1], [2, 1], [-1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1]] },
      { kind: 'wood', holes: [[-1, -1], [-1.5, 0], [-2, 1]] },
      { kind: 'wood', holes: [[1, -1], [1.5, 0], [2, 1]] },
    ],
    moon: true,
    asleep: [0],
    window: [0, 0.5, 1],
    animal: 'ray',
    plan: [{ from: 2, to: 4 }, { moon: true }, { from: 3, to: 2 }, { moon: true }, { from: 0, to: 3 }, { from: 1, to: 0 }],
  },
  // The rigging: the mast floats away, and then the hook swings to the bell.
  {
    id: 46, place: 'wreck', role: 'sly', dots: 3,
    holes: [[0, -2], [2, -1], [2, 1], [-2, -1], [-1, 0], [1, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, -2], [0, -1], [0, 0], [0, 1]] },
      { kind: 'iron', holes: [[0, 1], [1, 1], [2, 1], [2, 0], [2, -1]], body: { line: [[0, 1], [2, 1], [2, -1]] } },
      { kind: 'iron', holes: [[-2, -1], [-1, 0], [0, 1]] },
    ],
    bell: [-1, -2.25],
    window: [-1.5, 1.5, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 4, to: 2 }, { from: 1, to: 4 }, { from: 3, to: 1 }],
  },
  // The weathervane: the arrow wakes her, and then the pole can turn right over.
  {
    id: 47, place: 'wreck', role: 'breather', dots: 1,
    holes: [[0, -1], [0, 1], [-1, 1], [-1, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -2], [0, -1], [0, 0], [0, 1]] },
      { kind: 'iron', holes: [[-1, 1], [0, 1], [1, 1]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [0],
    window: [-1.5, -0.5, 1],
    animal: 'puffer',
    plan: [{ from: 1, to: 3 }, { moon: true }, { from: 0, to: 1 }, { from: 1, to: 0 }, { from: 2, to: 1 }],
  },
  // The lifeboat davits: one post wakes her, and then both sides empty in turn.
  {
    id: 48, place: 'wreck', role: 'mix', dots: 2,
    holes: [[-2, 1], [-2, -1], [2, 1], [2, -1], [-1, 1], [1, 1], [-1, 2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-2, -1], [-2, 0], [-2, 1]] },
      { kind: 'wood', holes: [[2, -1], [2, 0], [2, 1]] },
      { kind: 'iron', holes: [[-2, 1], [-1, 1]] },
      { kind: 'iron', holes: [[1, 1], [2, 1]] },
    ],
    moon: true,
    asleep: [4],
    window: [0, -0.5, 1],
    animal: 'seahorse',
    plan: [{ from: 1, to: 6 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 5, to: 4 }],
  },
  // The figurehead: clear the foot, then turn the long post until it rings the bell.
  {
    id: 49, place: 'wreck', role: 'peak', dots: 3,
    holes: [[-1, -2], [1, 1], [-1, 1], [1, -2], [-2, 0], [0, 0], [-2, -1.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0], [-1, 1]] },
      { kind: 'iron', holes: [[-1, 1], [0, 1], [1, 1], [1, 0], [1, -1]], body: { line: [[-1, 1], [1, 1], [1, -1]] } },
      { kind: 'iron', holes: [[-1, -2], [0, -2], [1, -2]] },
      { kind: 'wood', holes: [[-2, 0], [-1, 0], [0, 0]] },
    ],
    bell: [-1, 2.25],
    window: [1.75, 2, 0.8],
    animal: 'ray',
    plan: [{ from: 0, to: 6 }, { from: 3, to: 0 }, { from: 4, to: 3 }, { from: 5, to: 4 }, { from: 1, to: 5 }, { from: 2, to: 1 }],
  },
  // The ship goes free: the hull drops, one side rings the bell, and the helm comes last.
  {
    id: 50, place: 'wreck', role: 'feast', dots: 1,
    holes: [[-2, -2], [1, -2], [-2, 0], [2, -1], [-1, 0], [1, 0], [2, 0]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'iron', holes: [[-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]] },
      { kind: 'wood', holes: [[-2, -2], [-2, -1], [-2, 0]] },
      { kind: 'wood', holes: [[2, -2], [2, -1], [2, 0]] },
      { kind: 'wood', holes: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], body: { line: [[0, 0]], r: 1.34 } },
    ],
    bell: [1.75, 1],
    window: [-1.5, 2, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 6, to: 3 }, { from: 5, to: 6 }, { from: 4, to: 5 }],
  },
];
