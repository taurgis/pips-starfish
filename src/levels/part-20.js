/**
 * @file Levels 191 to 200, the harbour: everything once more, and the feast of level 200
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The capstan: the only free hole is an anemone, so the sea has to come in before anything moves.
  {
    id: 191, place: 'harbour', role: 'show', dots: 1,
    holes: [[-1, -0.5], [0, 0.5], [0, 2.5], [-2, 0.5], [2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [-1, -0.5], [0, 0.5], [0, -1.5]], body: { line: [[0, -0.5]], r: 1.34 } },
      { kind: 'iron', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    window: [-1.5, 2, 1],
    animal: 'dolphin',
    plan: [{ moon: true }, { from: 2, to: 4 }, { from: 1, to: 2 }, { from: 0, to: 1 }, { from: 3, to: 0 }],
  },
  // The rope ferry: the current takes the top plank, and with the bubble gone the rest sinks.
  {
    id: 192, place: 'harbour', role: 'use', dots: 1,
    holes: [[-1, 0.5], [0, -0.5], [1, -0.5], [0, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [2, -0.5]], air: true },
      { kind: 'iron', holes: [[-1, 0.5], [0, -0.5]] },
    ],
    current: 'right',
    window: [0, -2, 1],
    animal: 'puffer',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }, { pop: 1 }, { from: 1, to: 2 }],
  },
  // The pier: the post and the deck float off on the flood, and the brace with the lamp stays.
  {
    id: 193, place: 'harbour', role: 'sly', dots: 3,
    holes: [[0, 0.5], [-2, 0.5], [-2, -0.5], [0, -0.5], [0, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'wood', holes: [[1, 0.5], [0, -0.5], [-1, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 2,
    window: [1, -1.75, 1],
    animal: 'flounder',
    plan: [{ from: 2, to: 4 }, { moon: true }, { from: 1, to: 2 }, { from: 0, to: 1 }],
  },
  // The sailing boat: the mast leans until the sail wakes her, and then the current takes it all.
  {
    id: 194, place: 'harbour', role: 'stretch', dots: 2,
    holes: [[2, -0.5], [0, -1.5], [0, 1.5], [1, 0.5], [-1, -1.5], [-2, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'float', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
    ],
    asleep: [0],
    current: 'left',
    window: [-1.5, 0, 1],
    animal: 'dolphin',
    plan: [{ from: 2, to: 4 }, { from: 3, to: 5 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 4, to: 1 }],
  },
  // The little boat at its bell: burst the bubble under the mast, and it sails home.
  {
    id: 195, place: 'harbour', role: 'breather', dots: 1,
    holes: [[0, -1.5], [-1, -1.5], [1, -0.5], [0, 0.5], [-2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5]] },
    ],
    bell: [-2, -0.75],
    window: [1.5, 1, 1],
    animal: 'flounder',
    plan: [{ from: 2, to: 4 }, { from: 3, to: 2 }, { pop: 1 }, { from: 0, to: 3 }, { from: 1, to: 0 }],
  },
  // The harbour gate: one post sinks at once, the beam waits for the flood, the lamp post stays.
  {
    id: 196, place: 'harbour', role: 'twist', dots: 2,
    holes: [[-2, -0.5], [1, -1.5], [1, -2.5], [-2, 0.5], [-0.5, 1], [-2, 1.5], [0, 2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'iron', holes: [[1, -2.5], [1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-0.5, 1], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 1,
    crab: 6,
    anemones: [4],
    window: [-0.5, -0.75, 1],
    animal: 'flounder',
    plan: [{ from: 0, to: 5 }, { from: 3, to: 6 }, { moon: true }, { from: 4, to: 0 }],
  },
  // The pulley: the hook wakes her as the water comes back, and the rope swings right over.
  {
    id: 197, place: 'harbour', role: 'mix', dots: 2,
    holes: [[-1, 1], [0, -1.5], [0, 0.5], [2, -0.5], [2, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1], [0, 1], [-2, 1], [-1, 2], [-1, 0]], body: { line: [[-1, 1]], r: 1.34 } },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [1, -1.5], [2, -1.5], [2, -0.5]], body: { line: [[0, -1.5], [2, -1.5], [2, -0.5]] }, air: true },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [2],
    window: [-1.5, -1.5, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 0 }, { moon: true }, { from: 1, to: 3 }, { from: 2, to: 1 }, { from: 1, to: 2 }],
  },
  // The flag on the breakwater: two stripes and a pole, and when the sea goes out they drop.
  {
    id: 198, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, -2.5], [1, -0.5], [1, 0.5], [-1, -0.5], [0, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    moon: true,
    current: 'left',
    window: [0, 2, 1],
    animal: 'puffer',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // The great crane: three taps on the moon; the arm wakes her and the mast rings the bell.
  {
    id: 199, place: 'harbour', role: 'peak', dots: 3,
    holes: [[-1, 1.5], [-1, -2.5], [1, 1.5], [1, -0.5], [0, 0.5], [2, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5], [2, 1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [4],
    bell: [-2, -1.5],
    anemones: [1, 5],
    window: [0.5, -2, 1],
    animal: 'flounder',
    plan: [{ moon: true }, { from: 0, to: 5 }, { moon: true }, { from: 3, to: 0 }, { moon: true }, { from: 1, to: 3 }, { from: 4, to: 1 }, { from: 2, to: 4 }],
  },
  // The great ship comes home: she rings the harbour bell, and her wheel stays with its lamp lit.
  {
    id: 200, place: 'harbour', role: 'feast', dots: 1,
    holes: [[-1, -1.5], [1, -1.5], [1, -0.5], [0, 2.5], [0, 1.5], [2, 1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'float', holes: [[2, -1.5], [1, -1.5], [0, -1.5], [-1, -1.5], [-2, -1.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1.5], [-1, 1.5], [0, 2.5], [0, 0.5]], body: { line: [[0, 1.5]], r: 1.34 } },
    ],
    moon: true,
    bell: [0, -2.75],
    lamp: 3,
    window: [-1.5, -3, 1],
    animal: 'dolphin',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { moon: true }, { from: 1, to: 2 }],
  },
];
