/**
 * @file Levels 121 to 130, the deep sea: the float with the lamp, and the air
 * bubble with the ship's bell (docs/level-plan.md sections 2 and 3). No moon.
 * Each board is a shape that was drawn first; a search then placed the starfish
 * and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The diving lamp stand: a bubble holds the iron post up, and one tap lets it sink.
  {
    id: 121, place: 'deep', role: 'show', dots: 1,
    holes: [[-1, -0.5], [0, -0.5], [0, 0.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]], air: true },
    ],
    window: [-1.5, 1, 1],
    animal: 'anglerfish',
    plan: [{ from: 2, to: 3 }, { pop: 1 }, { from: 1, to: 2 }, { from: 0, to: 1 }],
  },
  // The two chimneys: before both are gone, one of them has to swing into the bell between them.
  {
    id: 122, place: 'deep', role: 'use', dots: 1,
    holes: [[-1, -1.5], [1, -1.5], [1, 0.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[1, -1.5], [1, -0.5], [1, 0.5]] },
    ],
    bell: [1.25, -2.5],
    window: [0, 2, 1],
    animal: 'jellyfish',
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }, { from: 3, to: 0 }, { from: 1, to: 3 }],
  },
  // The tube worms: the bell hangs high, and the tallest worm wears a bubble.
  {
    id: 123, place: 'deep', role: 'twist', dots: 2,
    holes: [[-1, -0.5], [1, -1.5], [0, -1.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]], air: true },
      { kind: 'wood', holes: [[1, -1.5], [1, -0.5]] },
    ],
    bell: [-1, 1.75],
    window: [1.5, 1, 1],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 3 }, { from: 1, to: 0 }, { pop: 1 }, { from: 2, to: 1 }],
  },
  // The hammock: its bed is a float, so it stands on end as soon as a rope goes.
  {
    id: 124, place: 'deep', role: 'breather', dots: 1,
    holes: [[-2, 0.5], [-1, -0.5], [1, -0.5], [2, 0.5], [-1, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-2, 0.5], [-1, -0.5]] },
      { kind: 'float', holes: [[1, -0.5], [0, -0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [2, 0.5]] },
    ],
    window: [0, 1, 1],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 3, to: 1 }],
  },
  // The jellyfish: three tentacles under a cap, one of them a float, and a lamp that has to stay.
  {
    id: 125, place: 'deep', role: 'stretch', dots: 2,
    holes: [[1, 0.5], [0, 0.5], [-1, 0.5], [-1, -0.5], [0, -1.5], [1, -0.5], [-1, 1.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [-1, -0.5]] },
      { kind: 'float', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, -0.5]] },
    ],
    lamp: 0,
    window: [0.5, 2, 1],
    animal: 'crab',
    plan: [{ from: 2, to: 6 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 1, to: 4 }, { from: 5, to: 1 }, { from: 0, to: 5 }],
  },
  // The signal mast: pop the bubble at the right time, so that the flag still rings the bell.
  {
    id: 126, place: 'deep', role: 'sly', dots: 3,
    holes: [[0, -1.5], [1, 0.5], [2, 0.5], [-1, 0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[0, -2.5], [0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    bell: [-2.25, -1.75],
    window: [0, 2, 1],
    animal: 'anglerfish',
    plan: [{ pop: 0 }, { from: 0, to: 3 }, { from: 1, to: 0 }, { from: 2, to: 1 }],
  },
  // The sail: the long side swings past the bell only if it goes while the others wait.
  {
    id: 127, place: 'deep', role: 'breather', dots: 1,
    holes: [[1, -0.5], [-2, -0.5], [0, 1.5], [1, 1.5], [0, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[1, 1.5], [1, 0.5], [1, -0.5]] },
    ],
    bell: [-1.25, 1.5],
    window: [-0.5, -1, 1],
    animal: 'puffer',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The chair: its seat is a float, and the lamp hangs on a part that looks ready to go.
  {
    id: 128, place: 'deep', role: 'mix', dots: 2,
    holes: [[-1, 1.5], [-1, -0.5], [1, -0.5], [1, -1.5], [1, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'float', holes: [[1, -0.5], [0, -0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, -1.5]] },
    ],
    lamp: 1,
    window: [0.5, 2, 1],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 3, to: 2 }],
  },
  // The hourglass: two slants cross, a bubble holds the foot, and the bell waits on top.
  {
    id: 129, place: 'deep', role: 'peak', dots: 3,
    holes: [[1, 1.5], [-1, 1.5], [1, -0.5], [-1, -0.5], [2, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [0, 0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]], air: true },
    ],
    bell: [-0.75, 2.5],
    window: [0, -2, 1],
    animal: 'jellyfish',
    plan: [{ from: 2, to: 4 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 0, to: 3 }, { from: 1, to: 0 }],
  },
  // The tube worms under a roof: four pieces, and the bell rings almost by itself.
  {
    id: 130, place: 'deep', role: 'feast', dots: 1,
    holes: [[-1, -0.5], [-1, 1.5], [0, 1.5], [1, -0.5], [1, -1.5], [-1, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[1, -1.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    bell: [1.25, -2.5],
    window: [1.5, 1, 1],
    animal: 'anglerfish',
    plan: [{ from: 0, to: 5 }, { from: 5, to: 0 }, { from: 2, to: 5 }, { from: 1, to: 2 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
];
