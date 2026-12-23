/**
 * @file Levels 171 to 180, the harbour: the ideas of the journey, two at a time
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The harbour bell: the beam swings down first, and then the float leans over and rings it.
  {
    id: 171, place: 'harbour', role: 'show', dots: 1,
    holes: [[0, 0.5], [1, 0.5], [-0.5, -0.5], [-2, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'float', holes: [[-1, -1.5], [-0.5, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    bell: [-1.5, 0.25],
    window: [1, -1, 1],
    animal: 'dolphin',
    plan: [{ from: 1, to: 3 }, { from: 0, to: 1 }, { from: 2, to: 0 }],
  },
  // The mooring post: the current lays it flat, the rope sinks, and the crab stays one hole behind.
  {
    id: 172, place: 'harbour', role: 'use', dots: 1,
    holes: [[1, -1.5], [1, 0.5], [0, -0.5], [2, 2.5], [2, 0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[1, -2.5], [1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[1, 0.5], [0, -0.5], [-1, -1.5]] },
    ],
    current: 'right',
    crab: 4,
    window: [-0.75, 1, 1],
    animal: 'flounder',
    plan: [{ from: 1, to: 3 }, { from: 2, to: 4 }, { from: 0, to: 1 }],
  },
  // The fishing rod: the rod has to wake one sleeper and the line under its bubble the other.
  {
    id: 173, place: 'harbour', role: 'sly', dots: 3,
    holes: [[-2, -1.5], [1, -0.5], [1, 1.5], [0, 0.5], [-2, 0.5], [0, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, -1.5], [-1, -0.5], [0, 0.5], [1, 1.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]], air: true },
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    asleep: [3, 1],
    window: [-1, 1.75, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { from: 2, to: 5 }, { from: 4, to: 0 }, { pop: 1 }, { from: 1, to: 2 }, { from: 3, to: 1 }],
  },
  // The quay crane: the boom and the hook go, and the mast with the lamp stays.
  {
    id: 174, place: 'harbour', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [-1, -2.5], [0, 1.5], [0, -0.5], [1, 0.5], [-2, -0.5], [2, 0.5], [2, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 1.5], [1, 1.5]] },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5], [0, -0.5]], body: { line: [[1, 1.5], [1, -0.5], [0, -0.5]] } },
    ],
    lamp: 0,
    window: [0.5, -2, 1],
    animal: 'flounder',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 6 }, { from: 3, to: 0 }, { from: 4, to: 2 }],
  },
  // The lock gates: the two gates swing apart, one floats off and one sinks, and the walkway goes last.
  {
    id: 175, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [0, -0.5], [1, 0.5], [-1, 1.5], [1, 1.5], [-1, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'float', holes: [[0, -0.5], [-1, 0.5], [-2, 1.5]] },
      { kind: 'iron', holes: [[2, 1.5], [1, 0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[-2, 1.5], [-1, 1.5], [0, 1.5], [1, 1.5], [2, 1.5]] },
    ],
    moon: true,
    window: [0, -2, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 4, to: 1 }, { from: 3, to: 4 }],
  },
  // The signal flags: the line drifts off first, and then the first flag can swing into the bell.
  {
    id: 176, place: 'harbour', role: 'twist', dots: 2,
    holes: [[0, 1.5], [1, 2], [-1, 0], [-1, -1], [0, 0.5], [-2, -2.5], [0, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5], [1, 2]] },
      { kind: 'iron', holes: [[-1, 1], [-1, 0], [-1, -1]] },
      { kind: 'iron', holes: [[0, 1.5], [0, 0.5], [0, -0.5]] },
    ],
    current: 'left',
    bell: [-2, -1.5],
    window: [1.5, 0, 1],
    animal: 'otter',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 6 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }],
  },
  // The frame on the quay: a float for a crossbar, and the crab moves in behind every starfish.
  {
    id: 177, place: 'harbour', role: 'mix', dots: 2,
    holes: [[-1, -1.5], [-1, 0.5], [1, -0.5], [1, 1.5], [-1, -0.5], [-2, 0.5], [2, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'float', holes: [[2, -0.5], [1, -0.5], [0, -0.5], [-1, -0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    crab: 6,
    window: [0.5, -2, 1],
    animal: 'flounder',
    plan: [{ from: 0, to: 5 }, { from: 4, to: 6 }, { from: 1, to: 0 }, { from: 2, to: 4 }, { from: 3, to: 1 }],
  },
  // The lamp arm on its pole: pop the bubble so that the pole can sink, and the arm keeps the light.
  {
    id: 178, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, 0.5], [-1, -1.5], [0, 0.5], [1, 0.5], [0, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5]], air: true },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    lamp: 1,
    window: [0, 2, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { pop: 0 }, { from: 1, to: 0 }],
  },
  // The drawbridge and its winch: the leaves go first, and the great wheel waits for the water.
  {
    id: 179, place: 'harbour', role: 'peak', dots: 3,
    holes: [[0, 0.5], [-1, 0.5], [2, 0.5], [-1, -1.5], [0, -2.5], [1, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[0, -1.5], [1, -1.5], [-1, -1.5], [0, -0.5], [0, -2.5]], body: { line: [[0, -1.5]], r: 1.34 } },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    window: [-0.5, 2, 1],
    animal: 'seahorse',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }, { moon: true }, { from: 4, to: 2 }],
  },
  // The paddle ferry: the ramp has to swing twice to reach the bell, then the wheel can sink.
  {
    id: 180, place: 'harbour', role: 'feast', dots: 1,
    holes: [[-1, -0.5], [1, -0.5], [-1, -2.5], [0, 0.5], [2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[2, -1.5], [1, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [-2, -1.5], [-1, -0.5], [-1, -2.5]], body: { line: [[-1, -1.5]], r: 1.34 } },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    bell: [1.75, 2.75],
    window: [-1.5, 1, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 4, to: 1 }, { from: 2, to: 4 }, { from: 3, to: 2 }],
  },
];
