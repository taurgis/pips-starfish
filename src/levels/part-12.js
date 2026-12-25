/**
 * @file Levels 111 to 120, the deep sea: the float, and the lamp returns
 * (docs/level-plan.md sections 2 and 3). No moon: here it is always under water.
 * Each board is a shape that was drawn first; a search then placed the starfish
 * and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The buoy on its chain: let go of one end, and it stands up, red on top.
  {
    id: 111, place: 'deep', role: 'show', dots: 1,
    holes: [[1, -1.5], [1, -0.5], [1, 0.5], [0, -1.5], [-1, -0.5], [2, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'float', holes: [[1, 0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[1, 1.5], [1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    window: [1.05, 1.6, 0.8],
    animal: 'jellyfish',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 4 }, { from: 2, to: 0 }],
    lesson: { idea: 'float' },
  },
  // Two buoys that point opposite ways: the same hand turns each of them another way round.
  {
    id: 112, place: 'deep', role: 'use', dots: 1,
    holes: [[-1, 0.5], [1, 0.5], [0, -0.5], [1, -0.5], [0, 2.5], [1, -2.4]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-0.25, -2.4], [1, -2.4], [2.25, -2.4]] },
      { kind: 'float', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'float', holes: [[1, -0.5], [0, -0.5], [-1, -0.5]] },
    ],
    guard: { piece: 0, hole: 5 },
    window: [0, -2, 0.8],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The gate with a lamp on its lintel: whatever stands free, the float with the lamp has to stay.
  {
    id: 113, place: 'deep', role: 'sly', dots: 3,
    holes: [[-1, 0.5], [1, 0.5], [-1, -0.5], [1, -1.5], [0, -2.5], [-1, 1.75]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-2.25, 1.75], [-1, 1.75], [0.25, 1.75]] },
      { kind: 'float', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    lamp: 1,
    guard: { piece: 0, hole: 5 },
    window: [0, 2, 0.8],
    animal: 'jellyfish',
    plan: [{ from: 1, to: 4 }, { from: 2, to: 1 }, { from: 0, to: 2 }, { from: 3, to: 0 }, { from: 5, to: 3 }],
  },
  // Two crossed harpoons: they swing upright across each other, and one of them has to wake her.
  {
    id: 114, place: 'deep', role: 'stretch', dots: 2,
    holes: [[-1, 1.5], [1, -0.5], [1, 1.5], [-1, -0.5], [0, -2.5], [0, 0.5], [-1, -1.6]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'wood', holes: [[-2.25, -1.6], [-1, -1.6], [0.25, -1.6]] },
      { kind: 'float', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
      { kind: 'float', holes: [[1, 1.5], [0, 0.5], [-1, -0.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    asleep: [3],
    guard: { piece: 0, hole: 6 },
    window: [0, -1.25, 0.9],
    animal: 'octopus',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 6, to: 3 }],
  },
  // The bollard: the float on top holds the post, and stands on end as soon as it may.
  {
    id: 115, place: 'deep', role: 'breather', dots: 1,
    holes: [[0, -1.5], [-1.5, 0.5], [0, -2.5], [0, -0.5], [-1, 1.5], [-2, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'float', holes: [[-1.5, 1.5], [-1.5, 0.5], [-1.5, -0.5], [-1.5, -1.5]] },
      { kind: 'wood', holes: [[0, 0.5], [0, -0.5], [0, -1.5], [0, -2.5]] },
      { kind: 'iron', holes: [[1, -1.5], [0, -1.5], [-1, -1.5]] },
    ],
    window: [0, 0.75, 1],
    animal: 'jellyfish',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 3, to: 4 }, { from: 2, to: 5 }],
  },
  // The davit: a lamp under the beam, and the beam has to stay where it is.
  {
    id: 116, place: 'deep', role: 'twist', dots: 2,
    holes: [[-1, -0.5], [-1, 1.5], [1, 1.5], [1, 0.5], [0, 1.5], [0, 0.5], [0.09, -1.92]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-1.269, -2.554], [0.09, -1.92], [1.449, -1.286]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'float', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    lamp: 2,
    guard: { piece: 0, hole: 6 },
    window: [1, -1.5, 0.8],
    animal: 'turtle',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 6, to: 2 }],
  },
  // The parasol somebody lost overboard: its stick is a float, and she sleeps on its foot.
  {
    id: 117, place: 'deep', role: 'mix', dots: 2,
    holes: [[0, -0.5], [0, -1.5], [1, 0.5], [0, 1.5], [2, 0.5], [-2, -2.5], [0.5, -2.4]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'iron', holes: [[-0.75, -2.4], [0.5, -2.4], [1.75, -2.4]] },
      { kind: 'float', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 1.5], [1, 0.5]], body: { line: [[-1, 0.5], [0, 1.5], [1, 0.5]] } },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    asleep: [1],
    guard: { piece: 0, hole: 6 },
    window: [1.5, -2, 0.8],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 5 }, { from: 1, to: 3 }, { from: 2, to: 0 }, { from: 6, to: 1 }],
  },
  // The rope ladder: two floats as its sides, one rung between them.
  {
    id: 118, place: 'deep', role: 'breather', dots: 1,
    holes: [[-1.5, 0.5], [-1.5, -1.5], [1.5, 0.5], [1, 2.5], [1, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'float', holes: [[-1.5, 1.5], [-1.5, 0.5], [-1.5, -0.5], [-1.5, -1.5]] },
      { kind: 'iron', holes: [[-1.5, -1.5], [-1.5, -0.5], [-1.5, 0.5]] },
      { kind: 'float', holes: [[1.5, 0.5], [1.5, -0.5], [1.5, -1.5], [1.5, -2.5]] },
    ],
    window: [-1.25, 1.75, 1],
    animal: 'jellyfish',
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }, { from: 1, to: 4 }],
  },
  // The stairs out of the deep: two floats as risers, and she sleeps on the bottom step.
  {
    id: 119, place: 'deep', role: 'peak', dots: 3,
    holes: [[0, -1.5], [0, 0.5], [2, 0.5], [2, 1.5], [-2, -1.5], [0, 2.5], [2, 2.5], [-1, 1.1]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'iron', holes: [[-2.25, 1.1], [-1, 1.1], [0.25, 1.1]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'float', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'float', holes: [[2, 0.5], [2, 1.5], [2, 2.5]] },
    ],
    asleep: [4],
    guard: { piece: 0, hole: 7 },
    window: [0, 1.5, 0.8],
    animal: 'anglerfish',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 7, to: 4 }],
  },
  // The little submarine: hull, fin and periscope. It looks like a lot, and it all drifts off.
  {
    id: 120, place: 'deep', role: 'feast', dots: 1,
    holes: [[0, 0.5], [1, 1.5], [0, 1.5], [0, -1.5], [-2, -1.5], [2, -0.5], [-2, -0.5], [-1, 1.5], [-0.25, -2.5]],
    stars: [0, 1, 2, 3, 4, 5, 6, 8],
    pieces: [
      { kind: 'wood', holes: [[-1.5, -2.5], [-0.25, -2.5], [1, -2.5]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'float', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'iron', holes: [[2, -1.5], [2, -0.5], [2, 0.5]] },
    ],
    guard: { piece: 0, hole: 8 },
    window: [-1.25, -2.25, 0.8],
    animal: 'jellyfish',
    plan: [{ from: 0, to: 7 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 5, to: 4 }, { from: 6, to: 5 }, { from: 8, to: 6 }],
  },
];
