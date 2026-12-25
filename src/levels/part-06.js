/**
 * @file Levels 51 to 60, the kelp forest: the current, and the sleeper returns
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes (`levels around`).
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The flag: move the starfish at the top of the mast, and the flag flaps round to stream with the water.
  {
    id: 51, place: 'kelp', role: 'show', dots: 1,
    holes: [[-2, -1.5], [-2, 0.5], [0, 0.5], [-2, 1.5], [-0.88, -1.63]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'iron', holes: [[-1.941, -2.691], [-0.88, -1.63], [0.181, -0.569]] },
      { kind: 'iron', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    current: 'right',
    guard: { piece: 0, hole: 4 },
    window: [0, -0.75, 0.9],
    animal: 'otter',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 4, to: 2 }],
    lesson: { idea: 'current' },
  },
  // The stairs: let go of the left end of a step, and it turns right round before it drifts off.
  {
    id: 52, place: 'kelp', role: 'use', dots: 1,
    holes: [[-2, -1.5], [0, -1.5], [1, -0.5], [-1, -0.5], [0, 0.5], [-2, -0.5], [-0.5, 1.4]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.75, 1.4], [-0.5, 1.4], [0.75, 1.4]] },
      { kind: 'wood', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    current: 'right',
    guard: { piece: 0, hole: 6 },
    window: [-1.5, 1.75, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 6, to: 4 }],
  },
  // The forked kelp: a starfish sent out to the side catches the stalk, and it swings up into the sleeper.
  {
    id: 53, place: 'kelp', role: 'sly', dots: 3,
    holes: [[0, 0.5], [-1, 1.5], [1, 1.5], [0, -0.5], [-2, 0.5], [2, 0.5], [0.63, -2.03]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'iron', holes: [[-0.729, -1.396], [0.63, -2.03], [1.989, -2.664]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    asleep: [1],
    current: 'left',
    guard: { piece: 0, hole: 6 },
    window: [-0.5, -1.5, 0.9],
    animal: 'otter',
    plan: [{ from: 2, to: 5 }, { from: 3, to: 2 }, { from: 0, to: 4 }, { from: 4, to: 0 }, { from: 1, to: 3 }, { from: 6, to: 1 }],
  },
  // The raft: the first post streams on to the crossbar; move a starfish and it streams on into the sleeper.
  {
    id: 54, place: 'kelp', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [-1, -1.5], [0, -0.5], [1, 0.5], [1, -1.5], [-2, 0.5], [-1, 1.65]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-2.25, 1.65], [-1, 1.65], [0.25, 1.65]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    asleep: [4],
    current: 'right',
    guard: { piece: 0, hole: 6 },
    window: [0, 2, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
  // The ship's wheel under its shelf: the wheel turns on its rim and rolls off, then the shelf follows.
  {
    id: 55, place: 'kelp', role: 'breather', dots: 1,
    holes: [[0, 0.5], [0, -1.5], [1, 1.5], [-1, 1.5], [-1, -2.5], [1.39, -1.34]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[0.64, -2.639], [1.39, -1.34], [2.14, -0.041]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [-1, -0.5], [0, 0.5], [0, -1.5]], body: { line: [[0, -0.5]], r: 1.34 } },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    current: 'left',
    guard: { piece: 0, hole: 5 },
    window: [1.5, -0.25, 0.8],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // Three leaves of kelp: only the iron leaf in the middle reaches down to the sleeper.
  {
    id: 56, place: 'kelp', role: 'twist', dots: 2,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [0, -0.5], [0, -1.5], [-1, -2.5], [-2, 0.5], [-1.08, -1.49]],
    stars: [0, 1, 2, 3, 4, 5, 7],
    pieces: [
      { kind: 'wood', holes: [[-1.964, -0.606], [-1.08, -1.49], [-0.196, -2.374]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [0, -1.5], [-1, -2.5]] },
    ],
    asleep: [4],
    current: 'right',
    guard: { piece: 0, hole: 7 },
    window: [-1.5, -0.5, 0.8],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 5, to: 4 }, { from: 7, to: 5 }],
  },
  // The table on the sand: the water comes and a leg streams into the sleeper; it goes, and the top drops.
  {
    id: 57, place: 'kelp', role: 'mix', dots: 2,
    holes: [[1, 0.5], [-1, 0.5], [-1, -0.5], [0, -2.5], [-0.91, 1.58]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'wood', holes: [[-2.269, 0.946], [-0.91, 1.58], [0.449, 2.214]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [0],
    current: 'right',
    guard: { piece: 0, hole: 4 },
    window: [0, 2, 0.8],
    animal: 'otter',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }, { from: 4, to: 1 }],
  },
  // The anchor: the iron bar at the top drops on to a starfish, the post streams off, and the foot follows.
  {
    id: 58, place: 'kelp', role: 'breather', dots: 1,
    holes: [[0, 2.5], [1, 2.5], [0, 0.5], [-1, -0.5], [1, -0.5], [0, -2.5], [-1, -1.5]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-2.25, -1.5], [-1, -1.5], [0.25, -1.5]] },
      { kind: 'iron', holes: [[-1, 2.5], [0, 2.5], [1, 2.5]] },
      { kind: 'wood', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    current: 'left',
    guard: { piece: 0, hole: 6 },
    window: [0, -1.5, 0.8],
    animal: 'otter',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 4, to: 2 }, { from: 3, to: 4 }, { from: 6, to: 3 }],
  },
  // The windmill on the sand: a blade wakes the sleeper, three blades fall, and the water takes the last.
  {
    id: 59, place: 'kelp', role: 'peak', dots: 3,
    holes: [[0, 0.5], [2, 0.5], [0, 2.5], [-1, 0.5], [0, -1.5], [1, -2.5], [-1.14, -1.53]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-2.201, -2.591], [-1.14, -1.53], [-0.079, -0.469]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [3],
    current: 'right',
    guard: { piece: 0, hole: 6 },
    window: [-0.75, -0.5, 0.8],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 5 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { moon: true }, { from: 4, to: 0 }, { from: 6, to: 4 }],
  },
  // The fish: two crossed tails and a nose, and the whole fish swims away in pieces.
  {
    id: 60, place: 'kelp', role: 'feast', dots: 1,
    holes: [[-2, 0.5], [-1, 1.5], [1, -0.5], [-1, -0.5], [1, 1.5], [-2, -2.5], [1, -2.35]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-0.25, -2.35], [1, -2.35], [2.25, -2.35]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
    ],
    current: 'right',
    guard: { piece: 0, hole: 6 },
    window: [0, -2, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
];
