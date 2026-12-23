/**
 * @file Levels 131 to 140, the deep sea: the hermit crab with the sleeper, and
 * the hooks and wheels return (docs/level-plan.md sections 2 and 3). No moon.
 * Each board is a shape that was drawn first; a search then placed the starfish
 * and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The wishbone: the first starfish that moves makes room, and the hermit crab moves into it.
  {
    id: 131, place: 'deep', role: 'show', dots: 1,
    holes: [[0, 0.5], [-1, 1.5], [1, 1.5], [0, -1.5], [0, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [0, 0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [0, 0.5]] },
    ],
    crab: 4,
    window: [-1.5, 0, 1],
    animal: 'jellyfish',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 4 }, { from: 2, to: 0 }],
  },
  // The crook: a big hook over a float. The float goes first, and the hook hangs crooked.
  {
    id: 132, place: 'deep', role: 'use', dots: 1,
    holes: [[1, 1.5], [1, 0.5], [0, 1.5], [1, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[1, 1.5], [0, 1.5], [-1, 1.5], [-1, 0.5], [-1, -0.5]], body: { line: [[1, 1.5], [-1, 1.5], [-1, -0.5]] } },
      { kind: 'float', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    window: [-0.5, -2, 1],
    animal: 'anglerfish',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }],
  },
  // The table: the crab takes every hole that is left, so the sleeper has to be woken on the way.
  {
    id: 133, place: 'deep', role: 'sly', dots: 3,
    holes: [[0, 0.5], [-2, -1.5], [1, 0.5], [1, -1.5], [0, -1.5], [2, -0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-2, -0.5], [-2, -1.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    asleep: [1],
    crab: 5,
    window: [0, 2, 1],
    animal: 'octopus',
    plan: [{ from: 3, to: 4 }, { from: 4, to: 5 }, { from: 2, to: 3 }, { from: 0, to: 4 }, { from: 4, to: 2 }, { from: 1, to: 0 }],
  },
  // The fork: four tines and a stem, a sleeper on one side and a crab above.
  {
    id: 134, place: 'deep', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [1, 0.5], [0, -1.5], [0, -0.5], [1, 1.5], [-1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, -1.5]] },
    ],
    asleep: [1],
    crab: 5,
    window: [-1.5, -2, 1],
    animal: 'jellyfish',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 5 }, { from: 4, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 4 }],
  },
  // The helm on its pin: a wheel turns about its rim, very differently from a plank.
  {
    id: 135, place: 'deep', role: 'breather', dots: 1,
    holes: [[0, 1.5], [0, -0.5], [0, -1.5], [-1, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [-1, 0.5], [0, 1.5], [0, -0.5]], body: { line: [[0, 0.5]], r: 1.34 } },
      { kind: 'iron', holes: [[0, -0.5], [0, -1.5]] },
    ],
    window: [-1.5, -1.5, 1],
    animal: 'moray',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }],
  },
  // The window frame: the big hook goes round her corner, and she sleeps on the sill.
  {
    id: 136, place: 'deep', role: 'twist', dots: 2,
    holes: [[1, 1.5], [0, -0.5], [1, -0.5], [-1, 1.5], [2, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[1, 1.5], [0, 1.5], [-1, 1.5], [-1, 0.5], [-1, -0.5]], body: { line: [[1, 1.5], [-1, 1.5], [-1, -0.5]] } },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    asleep: [1],
    window: [0, -2, 1],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The snorkel: a hook that curls under the frame, and a crab waiting below it.
  {
    id: 137, place: 'deep', role: 'mix', dots: 2,
    holes: [[0, -1.5], [-1, 0.5], [0, 0.5], [1, 0.5], [-2, -0.5], [0, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5], [0, -1.5], [1, -1.5]], body: { line: [[-1, 0.5], [-1, -1.5], [1, -1.5]] } },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    crab: 5,
    window: [0, 2, 1],
    animal: 'turtle',
    plan: [{ from: 1, to: 4 }, { from: 2, to: 5 }, { from: 0, to: 1 }, { from: 3, to: 2 }],
  },
  // The claws: two hooks, back to back, held shut by one plank.
  {
    id: 138, place: 'deep', role: 'breather', dots: 1,
    holes: [[0, -0.5], [0, 0.5], [-1, 0.5], [1, 0.5], [2, -2.5], [-1, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5], [0, -0.5]], body: { line: [[-1, 1.5], [-1, -0.5], [0, -0.5]] } },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5], [0, -0.5]], body: { line: [[1, 1.5], [1, -0.5], [0, -0.5]] } },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    window: [0.5, -2, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 5 }, { from: 3, to: 1 }],
  },
  // The bucket: three sides, a sleeper on one and a crab that takes every hole you leave.
  {
    id: 139, place: 'deep', role: 'peak', dots: 3,
    holes: [[-1, 0.5], [1, 1.5], [1, -0.5], [-1, -0.5], [0, 1.5], [-1, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    asleep: [0],
    crab: 5,
    window: [0.5, -2, 1],
    animal: 'anglerfish',
    plan: [{ from: 3, to: 4 }, { from: 4, to: 5 }, { from: 1, to: 3 }, { from: 3, to: 4 }, { from: 0, to: 1 }, { from: 2, to: 3 }],
  },
  // The bridge of the submarine: a wheel between two buoys, under a rail.
  {
    id: 140, place: 'deep', role: 'feast', dots: 1,
    holes: [[0, -1.5], [-2, 1.5], [2, 1.5], [2, 0.5], [-1, 1.5], [1, 1.5], [1, -0.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [-1, -0.5], [0, 0.5], [0, -1.5]], body: { line: [[0, -0.5]], r: 1.34 } },
      { kind: 'float', holes: [[-2, 1.5], [-2, 0.5], [-2, -0.5]] },
      { kind: 'float', holes: [[2, -0.5], [2, 0.5], [2, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    window: [-1.5, -2, 1],
    animal: 'jellyfish',
    plan: [{ from: 0, to: 6 }, { from: 6, to: 0 }, { from: 1, to: 6 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 5, to: 4 }],
  },
];
