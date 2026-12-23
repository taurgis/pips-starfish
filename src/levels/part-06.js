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
    holes: [[-2, -1.5], [-2, 0.5], [0, 0.5], [-2, 1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    current: 'right',
    window: [0, -1, 1],
    animal: 'otter',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }],
    lesson: { idea: 'current' },
  },
  // The stairs: let go of the left end of a step, and it turns right round before it drifts off.
  {
    id: 52, place: 'kelp', role: 'use', dots: 1,
    holes: [[-2, -1.5], [0, -1.5], [1, -0.5], [-1, -0.5], [0, 0.5], [-2, -0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    current: 'right',
    window: [-1.5, 1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 }],
  },
  // The forked kelp: a starfish sent out to the side catches the stalk, and it swings up into the sleeper.
  {
    id: 53, place: 'kelp', role: 'sly', dots: 3,
    holes: [[0, 0.5], [-1, 1.5], [1, 1.5], [0, -0.5], [-2, 0.5], [2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    asleep: [1],
    current: 'left',
    window: [-1.5, -1, 1],
    animal: 'otter',
    plan: [{ from: 2, to: 5 }, { from: 3, to: 2 }, { from: 0, to: 4 }, { from: 4, to: 0 }, { from: 1, to: 3 }],
  },
  // The raft: the first post streams on to the crossbar; move a starfish and it streams on into the sleeper.
  {
    id: 54, place: 'kelp', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [-1, -1.5], [0, -0.5], [1, 0.5], [1, -1.5], [-2, 0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    asleep: [4],
    current: 'right',
    window: [0, 2, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
  // The ship's wheel under its shelf: the wheel turns on its rim and rolls off, then the shelf follows.
  {
    id: 55, place: 'kelp', role: 'breather', dots: 1,
    holes: [[0, 0.5], [0, -1.5], [1, 1.5], [-1, 1.5], [-1, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [-1, -0.5], [0, 0.5], [0, -1.5]], body: { line: [[0, -0.5]], r: 1.34 } },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    current: 'left',
    window: [1.5, -2, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // Three leaves of kelp: only the iron leaf in the middle reaches down to the sleeper.
  {
    id: 56, place: 'kelp', role: 'twist', dots: 2,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [0, -0.5], [0, -1.5], [-1, -2.5], [-2, 0.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [0, -1.5], [-1, -2.5]] },
    ],
    asleep: [4],
    current: 'right',
    window: [-1.5, -1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 5, to: 4 }],
  },
  // The table on the sand: the water comes and a leg streams into the sleeper; it goes, and the top drops.
  {
    id: 57, place: 'kelp', role: 'mix', dots: 2,
    holes: [[1, 0.5], [-1, 0.5], [-1, -0.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [0],
    current: 'right',
    window: [0, 2, 1],
    animal: 'otter',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }],
  },
  // The anchor: the iron bar at the top drops on to a starfish, the post streams off, and the foot follows.
  {
    id: 58, place: 'kelp', role: 'breather', dots: 1,
    holes: [[0, 2.5], [1, 2.5], [0, 0.5], [-1, -0.5], [1, -0.5], [0, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, 2.5], [0, 2.5], [1, 2.5]] },
      { kind: 'wood', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    current: 'left',
    window: [-1.5, 1, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 4, to: 2 }, { from: 3, to: 4 }],
  },
  // The windmill on the sand: a blade wakes the sleeper, three blades fall, and the water takes the last.
  {
    id: 59, place: 'kelp', role: 'peak', dots: 3,
    holes: [[0, 0.5], [2, 0.5], [0, 2.5], [-1, 0.5], [0, -1.5], [1, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [3],
    current: 'right',
    window: [-1.5, -1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 5 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { moon: true }, { from: 4, to: 0 }],
  },
  // The fish: two crossed tails and a nose, and the whole fish swims away in pieces.
  {
    id: 60, place: 'kelp', role: 'feast', dots: 1,
    holes: [[-2, 0.5], [-1, 1.5], [1, -0.5], [-1, -0.5], [1, 1.5], [-2, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
    ],
    current: 'right',
    window: [0, -2, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }],
  },
];
