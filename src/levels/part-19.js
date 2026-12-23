/**
 * @file Levels 181 to 190, the harbour: two or three ideas at a time
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The lighthouse: the gallery goes with the current, and the tower with its lamp stays.
  {
    id: 181, place: 'harbour', role: 'show', dots: 1,
    holes: [[0, 0.5], [0, -0.5], [-1, 0.5], [1, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -2.5], [0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    current: 'left',
    lamp: 0,
    window: [0, 2, 1],
    animal: 'flounder',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }],
  },
  // The raft on two barrels: the sea comes back, the raft and one barrel float off, and one sinks.
  {
    id: 182, place: 'harbour', role: 'use', dots: 1,
    holes: [[2, -0.5], [-1, -0.5], [-1, -1.5], [2, -1.5], [1, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]], air: true },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[2, -1.5], [2, -0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    window: [0, 1, 1],
    animal: 'dolphin',
    plan: [{ from: 2, to: 4 }, { moon: true }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 3, to: 1 }],
  },
  // The tripod of the bell: the crossbar wakes her, and then one leg swings up to the bell.
  {
    id: 183, place: 'harbour', role: 'twist', dots: 2,
    holes: [[-1, -0.5], [0, 0.5], [1, -0.5], [2, 1.5], [-2, -1.5], [1, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[2, -1.5], [1, -0.5], [0, 0.5]] },
      { kind: 'float', holes: [[1, -0.5], [0, -0.5], [-1, -0.5]] },
    ],
    asleep: [2],
    bell: [0.25, 1.75],
    window: [-1.25, 1.5, 1],
    animal: 'flounder',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 5 }, { from: 4, to: 1 }, { from: 2, to: 0 }, { from: 1, to: 2 }],
  },
  // The fish hook and its line: the hook floats up, the line sinks, and the crab follows.
  {
    id: 184, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, -1.5], [0, -1.5], [0, 0.5], [1, -2.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [-1, -1.5], [0, -1.5], [1, -1.5]], body: { line: [[-1, -0.5], [-1, -1.5], [1, -1.5]] } },
      { kind: 'iron', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
    ],
    crab: 4,
    window: [-1, 1.75, 1],
    animal: 'turtle',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 4 }, { from: 2, to: 1 }],
  },
  // The weathercock: the pole drops into the sand at once, but the arms wait for the sea.
  {
    id: 185, place: 'harbour', role: 'stretch', dots: 2,
    holes: [[0, -0.5], [1, 0.5], [-1, 0.5], [-1, -0.5], [2, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[0, -2.5], [0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[1, 0.5], [0, 0.5], [-1, 0.5]] },
      { kind: 'float', holes: [[0, -0.5], [-1, -0.5], [-2, -0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [1],
    window: [1.5, -1, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }],
  },
  // The drying rack: the short pole swings round to wake her, and the beam with the lamp stays.
  {
    id: 186, place: 'harbour', role: 'sly', dots: 3,
    holes: [[-2, 0.5], [1, 0.5], [0, 0.5], [0, -1.5], [1, 1.5], [2, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, 1.5], [1, 2.5]] },
    ],
    asleep: [3],
    current: 'left',
    lamp: 0,
    window: [-0.5, 2, 1],
    animal: 'flounder',
    plan: [{ from: 4, to: 5 }, { from: 2, to: 4 }, { from: 1, to: 2 }, { from: 3, to: 1 }],
  },
  // The two bollards and their chain: one floats off, one sinks, and the chain keeps the lamp.
  {
    id: 187, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [-2, 0.5], [1, -1.5], [1, -0.5], [0, 0.5], [-1, -0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'float', holes: [[-2, 0.5], [-2, -0.5], [-2, -1.5]] },
      { kind: 'iron', holes: [[1, -1.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    lamp: 2,
    window: [0, 2, 1],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 5 }, { from: 3, to: 1 }, { from: 2, to: 3 }],
  },
  // The fish stall: half the roof rings the bell, loses its bubble and sinks, past the crab.
  {
    id: 188, place: 'harbour', role: 'mix', dots: 2,
    holes: [[-2, 0.5], [-1, 1], [1, 1], [2, 0.5], [0, -0.5], [0, -1.5], [0, 2.5], [-2, -2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5]] },
      { kind: 'iron', holes: [[0, 1.5], [1, 1], [2, 0.5]], air: true },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    bell: [1.5, 2],
    crab: 7,
    window: [1.5, -2, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 7 }, { from: 2, to: 0 }, { pop: 1 }, { from: 3, to: 2 }, { from: 4, to: 1 }, { from: 5, to: 3 }],
  },
  // The windmill: the sails ring the bell at once, but to wake her the sea goes out and in again.
  {
    id: 189, place: 'harbour', role: 'peak', dots: 3,
    holes: [[0, 0.5], [0, -1.5], [-1, -0.5], [-1, 1.5], [1, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[0, -2.5], [0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
    ],
    moon: true,
    asleep: [1],
    bell: [-0.25, 2.75],
    window: [-1.5, -2, 1],
    animal: 'flounder',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 0 }, { from: 0, to: 3 }, { moon: true }, { from: 4, to: 0 }, { moon: true }, { from: 1, to: 4 }, { from: 2, to: 1 }],
  },
  // The tugboat: funnel and rail go over the side, and the post rings the bell as the sea goes out.
  {
    id: 190, place: 'harbour', role: 'feast', dots: 1,
    holes: [[0, -1.5], [-1, -1.5], [1, 0.5], [-1, 0.5], [2, -0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'float', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5], [1, -1.5], [2, -1.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    moon: true,
    bell: [-2.25, -2.5],
    window: [-0.5, 2, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { moon: true }, { from: 1, to: 3 }],
  },
];
