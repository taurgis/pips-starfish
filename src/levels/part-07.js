/**
 * @file Levels 61 to 70, the kelp forest: the lamp that has to stay, and the
 * moon and the bell return (docs/level-plan.md sections 2 and 3). Each board is
 * a shape that was drawn first; a search then placed the starfish and holes
 * (`levels around`).
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The lamp on its own shelf: clear the shelf above and leave the lamp where it hangs.
  {
    id: 61, place: 'kelp', role: 'show', dots: 1,
    holes: [[1, 1.5], [-1, 1.5], [0, -0.5], [2, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    lamp: 1,
    window: [0, -2, 1],
    animal: 'cuttlefish',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }],
    lesson: { idea: 'lamp' },
  },
  // The lamp hook: the top shelf takes the post with it, and the lamp's own shelf stays.
  {
    id: 62, place: 'kelp', role: 'use', dots: 1,
    holes: [[-1, 1.5], [1, 1.5], [0, -0.5], [1, -0.5], [1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
    ],
    lamp: 0,
    window: [0, -2, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 0 }, { from: 3, to: 2 }],
  },
  // The anchor: the moon lifts the shank, and the hook swings down once the lamp's beam has moved over.
  {
    id: 63, place: 'kelp', role: 'twist', dots: 2,
    holes: [[0, -0.5], [0, 1.5], [-1, 1.5], [1, -1.5], [-1, -1.5], [2, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, -1.5], [0, -1.5], [1, -1.5]], body: { line: [[-1, -0.5], [-1, -1.5], [1, -1.5]] } },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 1,
    window: [1.5, 0, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 5 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
  // The sea chest: its side and floor come off, and on the way the floor rings the bell.
  {
    id: 64, place: 'kelp', role: 'breather', dots: 1,
    holes: [[1, 0.5], [-1, 0.5], [1, -1.5], [-1, -1.5], [2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    bell: [-1.25, -2.5],
    lamp: 0,
    window: [0, 2, 1],
    animal: 'otter',
    plan: [{ from: 1, to: 4 }, { from: 2, to: 1 }, { from: 0, to: 2 }, { from: 3, to: 0 }],
  },
  // The lamp boat: the lamp lies along the keel, and one sail swings down into the bell with the tide.
  {
    id: 65, place: 'kelp', role: 'stretch', dots: 2,
    holes: [[2, 0.5], [-2, 0.5], [-1, 1.5], [1, 1.5], [0, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[2, 0.5], [1, 1.5]] },
    ],
    moon: true,
    bell: [2.25, -0.5],
    lamp: 0,
    window: [0, -1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 1, to: 4 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { moon: true }, { from: 0, to: 3 }],
  },
  // The marker post: the two arms make way, and only then can the post swing round to the bell.
  {
    id: 66, place: 'kelp', role: 'sly', dots: 3,
    holes: [[0, 0.5], [0, -0.5], [-2, 0.5], [2, -0.5], [2, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    bell: [1.75, 1.5],
    lamp: 2,
    window: [-1.5, -1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 2, to: 4 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 0, to: 3 }],
  },
  // The lamp bracket: swing the lamp's bar down and out of the way, and then the post can go.
  {
    id: 67, place: 'kelp', role: 'breather', dots: 1,
    holes: [[-1, -0.5], [-1, 1.5], [1, -0.5], [-1, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    lamp: 1,
    window: [0.5, 1, 1],
    animal: 'cuttlefish',
    plan: [{ from: 2, to: 3 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { from: 1, to: 0 }],
  },
  // The lamp house: the tide lets half the roof go, and the floor follows; the lamp's half stays.
  {
    id: 68, place: 'kelp', role: 'mix', dots: 2,
    holes: [[-1, 1.5], [-2, 0.5], [1, 1.5], [-1, -0.5], [1, -0.5], [2, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1.5], [0, 2.5]] },
      { kind: 'wood', holes: [[0, 2.5], [1, 1.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 1,
    window: [0, -2, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 5 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
  // The lighthouse: its tower leans on the upper deck to make way, and the foot can reach the bell.
  {
    id: 69, place: 'kelp', role: 'peak', dots: 3,
    holes: [[0, 1.5], [0, -1.5], [1, 1.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    moon: true,
    bell: [-1, -2.75],
    lamp: 0,
    window: [-1.5, 0, 1],
    animal: 'otter',
    plan: [{ from: 1, to: 3 }, { moon: true }, { from: 0, to: 1 }, { from: 2, to: 0 }],
  },
  // The row of lamps: three posts come off the long beam that carries the lamp.
  {
    id: 70, place: 'kelp', role: 'feast', dots: 1,
    holes: [[0, 1.5], [2, 1.5], [-2, 1.5], [-2, -0.5], [0, -0.5], [2, -0.5], [0, -1.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'iron', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5], [1, 1.5], [2, 1.5]] },
      { kind: 'iron', holes: [[-2, -0.5], [-2, 0.5], [-2, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[2, -0.5], [2, 0.5], [2, 1.5]] },
    ],
    lamp: 0,
    window: [-1.5, -2, 1],
    animal: 'otter',
    plan: [{ from: 2, to: 6 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 0, to: 4 }, { from: 5, to: 0 }, { from: 1, to: 5 }],
  },
];
