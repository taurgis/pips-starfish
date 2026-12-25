/**
 * @file Levels 71 to 80, the kelp forest: the lamp that has to stay, together
 * with the sleeper, the current, or both (docs/level-plan.md sections 2 and 3).
 * Each board is a shape that was drawn first; a search then placed the starfish
 * and holes (`levels around`).
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The first lamp in the running water: the lower plank swings out and drifts off, and the lamp's plank stays.
  {
    id: 71, place: 'kelp', role: 'show', dots: 1,
    holes: [[-1, 2], [-2, 2], [-1, -1.5], [1, -1.5], [1, -0.5], [0, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 2], [-1, 2], [0, 2], [1, 2]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    current: 'right',
    lamp: 1,
    window: [0.25, 1.75, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 5 }],
  },
  // The arrow: the lamp's shaft swings against the sleeper and wakes her, and both barbs float up.
  {
    id: 72, place: 'kelp', role: 'use', dots: 1,
    holes: [[0, 0.5], [0, 1.5], [-1, 0.5], [1, 0.5], [2, 1.5], [0, -1.5], [-0.5, -2.5]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.75, -2.5], [-0.5, -2.5], [0.75, -2.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5]] },
    ],
    asleep: [2],
    lamp: 1,
    guard: { piece: 0, hole: 6 },
    window: [-1.5, -2.25, 0.8],
    animal: 'otter',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 5 }, { from: 2, to: 1 }, { from: 3, to: 0 }, { from: 6, to: 2 }],
  },
  // The seesaw: the lamp's plank tips up to wake the sleeper, and both posts can go.
  {
    id: 73, place: 'kelp', role: 'sly', dots: 3,
    holes: [[1, -0.5], [-1, -0.5], [-1, 1.5], [1, 1.5], [1, 2.5], [1, -2.35]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.25, -2.35], [1, -2.35], [2.25, -2.35]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    asleep: [3],
    current: 'left',
    lamp: 1,
    guard: { piece: 0, hole: 5 },
    window: [0, -2, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { from: 5, to: 0 }],
  },
  // The crane: the lamp's arm drops to the sleeper and wakes her, and then the post and the brace float up.
  {
    id: 74, place: 'kelp', role: 'stretch', dots: 2,
    holes: [[-1, -0.5], [0, 0.5], [2, 0.5], [2, -1.5], [0, -1.5], [-1, 1.5]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.25, 1.5], [-1, 1.5], [0.25, 1.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[2, -1.5], [2, -0.5], [2, 0.5]] },
    ],
    asleep: [0],
    lamp: 2,
    guard: { piece: 0, hole: 5 },
    window: [0, 1.5, 0.8],
    animal: 'otter',
    plan: [{ from: 3, to: 4 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 1, to: 4 }, { from: 0, to: 1 }, { from: 1, to: 0 }, { from: 5, to: 1 }],
  },
  // The tent: its right side and its floor drift off with the water, and the lamp's side stays.
  {
    id: 75, place: 'kelp', role: 'breather', dots: 1,
    holes: [[-2, -0.5], [0, 1.5], [1, 0.5], [0, -0.5], [1, -0.5], [-1, 0.5], [0.09, -1.83]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-1.269, -1.196], [0.09, -1.83], [1.449, -2.464]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    current: 'right',
    lamp: 1,
    guard: { piece: 0, hole: 6 },
    window: [1, -2.25, 0.8],
    animal: 'otter',
    plan: [{ from: 2, to: 5 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
  // The zigzag: the top beam wakes the sleeper, and the lamp's beam has to move aside before the post can float up.
  {
    id: 76, place: 'kelp', role: 'twist', dots: 2,
    holes: [[0, 1.5], [-1, 1.5], [0, -0.5], [2, -0.5], [0, -1.5], [-0.5, -2.4]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-1.75, -2.4], [-0.5, -2.4], [0.75, -2.4]] },
      { kind: 'iron', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    asleep: [2],
    lamp: 3,
    guard: { piece: 0, hole: 5 },
    window: [-1.5, -2, 0.8],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 4, to: 3 }, { from: 2, to: 4 }, { from: 0, to: 2 }, { from: 5, to: 0 }],
  },
  // The chair: the lamp's seat swings to and fro while its back and leg go off with the water.
  {
    id: 77, place: 'kelp', role: 'mix', dots: 2,
    holes: [[-1, -0.5], [-1, 1.5], [1, -0.5], [1, -2.5], [-1, -2.5], [1, 1.65]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.25, 1.65], [1, 1.65], [2.25, 1.65]] },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[1, -2.5], [1, -1.5], [1, -0.5]] },
    ],
    asleep: [1],
    current: 'left',
    lamp: 2,
    guard: { piece: 0, hole: 5 },
    window: [0, 2, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 0 }, { from: 0, to: 3 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 0, to: 1 }, { from: 5, to: 0 }],
  },
  // The kelp tree: the lamp's stalk bends aside, and its two iron leaves drop off.
  {
    id: 78, place: 'kelp', role: 'breather', dots: 1,
    holes: [[0, -0.5], [0, 0.5], [-1, -0.5], [1, 0.5], [0, 2.5], [-0.63, -1.47]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-1.989, -0.836], [-0.63, -1.47], [0.729, -2.104]] },
      { kind: 'wood', holes: [[0, -2.5], [0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [1, 0.5]] },
    ],
    current: 'right',
    lamp: 1,
    guard: { piece: 0, hole: 5 },
    window: [0.5, -2, 0.9],
    animal: 'otter',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 1, to: 3 }, { from: 5, to: 1 }],
  },
  // The crown: three points come off the lamp's band, and the middle one wakes the sleeper that holds the last.
  {
    id: 79, place: 'kelp', role: 'peak', dots: 3,
    holes: [[-1, -0.5], [-2, -0.5], [-2, 0.5], [0, 0.5], [0, -0.5], [2, -0.5], [2, 1.5], [1, -2.5], [0.13, -1.72]],
    stars: [0, 1, 2, 3, 4, 5, 6, 8],
    pieces: [
      { kind: 'iron', holes: [[-1.229, -2.354], [0.13, -1.72], [1.489, -1.086]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-2, -0.5], [-2, 0.5], [-2, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[2, -0.5], [2, 0.5], [2, 1.5]] },
    ],
    asleep: [5],
    current: 'right',
    lamp: 1,
    guard: { piece: 0, hole: 8 },
    window: [-1, -2.25, 0.9],
    animal: 'otter',
    plan: [{ from: 2, to: 7 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }, { from: 5, to: 6 }, { from: 8, to: 5 }],
  },
  // The kelp bed: three stalks come off the lamp's beam, two with the water and the iron one down.
  {
    id: 80, place: 'kelp', role: 'feast', dots: 1,
    holes: [[-1, -0.5], [0, -0.5], [0, 0.5], [1, -0.5], [1, 0.5], [2, 1.5], [-0.5, -2.35]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.75, -2.35], [-0.5, -2.35], [0.75, -2.35]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    current: 'right',
    lamp: 4,
    guard: { piece: 0, hole: 6 },
    window: [-1.5, -2, 0.9],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
];
