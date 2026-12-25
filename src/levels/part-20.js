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
    holes: [[-1, -0.5], [0, 0.5], [0, 2.5], [-2, 0.5], [2, 0.5], [0.59, 1.58]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.543, 1.052], [0.59, 1.58], [1.723, 2.108]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [-1, -0.5], [0, 0.5], [0, -1.5]], body: { line: [[0, -0.5]], r: 1.34 } },
      { kind: 'iron', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    guard: { piece: 0, hole: 5 },
    window: [1.5, 2, 0.8],
    animal: 'dolphin',
    plan: [{ moon: true }, { from: 2, to: 4 }, { from: 1, to: 2 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 5, to: 3 }],
  },
  // The rope ferry: the current takes the top plank, and with the bubble gone the rest sinks.
  {
    id: 192, place: 'harbour', role: 'use', dots: 1,
    holes: [[-1, 0.5], [0, -0.5], [1, -0.5], [0, 2.5], [1, -2.35]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'wood', holes: [[-0.25, -2.35], [1, -2.35], [2.25, -2.35]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [1, -0.5], [2, -0.5]], air: true },
      { kind: 'iron', holes: [[-1, 0.5], [0, -0.5]] },
    ],
    current: 'right',
    guard: { piece: 0, hole: 4 },
    window: [0, -2, 0.9],
    animal: 'puffer',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }, { pop: 2 }, { from: 1, to: 2 }, { from: 4, to: 1 }],
  },
  // The pier: the post and the deck float off on the flood, and the brace with the lamp stays.
  {
    id: 193, place: 'harbour', role: 'sly', dots: 3,
    holes: [[0, 0.5], [-2, 0.5], [-2, -0.5], [0, -0.5], [0, 1.5], [0.22, -2]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-1.139, -2.634], [0.22, -2], [1.579, -1.366]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'wood', holes: [[1, 0.5], [0, -0.5], [-1, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 3,
    guard: { piece: 0, hole: 5 },
    window: [1.25, -1.25, 1],
    animal: 'flounder',
    plan: [{ from: 2, to: 4 }, { moon: true }, { from: 1, to: 2 }, { from: 0, to: 1 }, { from: 5, to: 0 }],
  },
  // The sailing boat: the mast leans until the sail wakes her, and then the current takes it all.
  {
    id: 194, place: 'harbour', role: 'stretch', dots: 2,
    holes: [[2, -0.5], [0, -1.5], [0, 1.5], [1, 0.5], [-1, -1.5], [-2, -1.5], [0.5, -2.5]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'wood', holes: [[-0.75, -2.5], [0.5, -2.5], [1.75, -2.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'float', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
    ],
    asleep: [0],
    current: 'left',
    guard: { piece: 0, hole: 6 },
    window: [1.5, -2.25, 0.8],
    animal: 'dolphin',
    plan: [{ from: 2, to: 4 }, { from: 3, to: 5 }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 4, to: 1 }, { from: 6, to: 3 }],
  },
  // The little boat at its bell: burst the bubble under the mast, and it sails home.
  {
    id: 195, place: 'harbour', role: 'breather', dots: 1,
    holes: [[0, -1.5], [-1, -1.5], [1, -0.5], [0, 0.5], [-2, 0.5], [1.25, 2.5]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[1.25, 2.5], [1.25, 1.5], [1.25, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]], air: true },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5]] },
    ],
    bell: [-2, -0.75],
    guard: { piece: 0, hole: 5 },
    window: [1.2, 1, 0.9],
    animal: 'flounder',
    plan: [{ from: 2, to: 4 }, { from: 3, to: 2 }, { pop: 2 }, { from: 0, to: 3 }, { from: 1, to: 0 }, { from: 5, to: 1 }],
  },
  // The harbour gate: one post sinks at once, the beam waits for the flood, the lamp post stays.
  {
    id: 196, place: 'harbour', role: 'twist', dots: 2,
    holes: [[-2, -0.5], [1, -1.5], [1, -2.5], [-2, 0.5], [-0.5, 1], [-2, 1.5], [0, 2.5], [-0.47, -1.38]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'wood', holes: [[-1.354, -0.496], [-0.47, -1.38], [0.414, -2.264]] },
      { kind: 'iron', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'iron', holes: [[1, -2.5], [1, -1.5], [1, -0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-2, 0.5], [-0.5, 1], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    lamp: 2,
    crab: 6,
    anemones: [4],
    guard: { piece: 0, hole: 7 },
    window: [-1, -0.5, 0.8],
    animal: 'flounder',
    plan: [{ from: 0, to: 5 }, { from: 3, to: 6 }, { moon: true }, { from: 4, to: 0 }, { from: 7, to: 3 }],
  },
  // The pulley: the hook wakes her as the water comes back, and the rope swings right over.
  {
    id: 197, place: 'harbour', role: 'mix', dots: 2,
    holes: [[-1, 1], [0, -1.5], [0, 0.5], [2, -0.5], [2, 1.5], [0.88, 1.22]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-0.479, 1.854], [0.88, 1.22], [2.239, 0.586]] },
      { kind: 'wood', holes: [[-1, 1], [0, 1], [-2, 1], [-1, 2], [-1, 0]], body: { line: [[-1, 1]], r: 1.34 } },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [1, -1.5], [2, -1.5], [2, -0.5]], body: { line: [[0, -1.5], [2, -1.5], [2, -0.5]] }, air: true },
    ],
    moon: true,
    sea: 'ebb',
    asleep: [2],
    guard: { piece: 0, hole: 5 },
    window: [-0.25, 1.75, 0.9],
    animal: 'dolphin',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 0 }, { moon: true }, { from: 1, to: 3 }, { from: 2, to: 1 }, { from: 1, to: 2 }, { from: 5, to: 1 }],
  },
  // The flag on the breakwater: two stripes and a pole, and when the sea goes out they drop.
  {
    id: 198, place: 'harbour', role: 'breather', dots: 1,
    holes: [[-1, -2.5], [1, -0.5], [1, 0.5], [-1, -0.5], [0, -2.5], [-1, 1.65]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.25, 1.65], [-1, 1.65], [0.25, 1.65]] },
      { kind: 'wood', holes: [[-1, -2.5], [-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    moon: true,
    current: 'left',
    guard: { piece: 0, hole: 5 },
    window: [0, 2, 0.9],
    animal: 'puffer',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The great crane: three taps on the moon; the arm wakes her and the mast rings the bell.
  {
    id: 199, place: 'harbour', role: 'peak', dots: 3,
    holes: [[-1, 1.5], [-1, -2.5], [1, 1.5], [1, -0.5], [0, 0.5], [2, -2.5], [0.01, -1.47]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-0.314, -0.263], [0.01, -1.47], [0.334, -2.677]] },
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
    guard: { piece: 0, hole: 6 },
    window: [-0.25, -0.5, 0.8],
    animal: 'flounder',
    plan: [{ moon: true }, { from: 0, to: 5 }, { moon: true }, { from: 3, to: 0 }, { moon: true }, { from: 1, to: 3 }, { from: 4, to: 1 }, { from: 2, to: 4 }, { from: 6, to: 2 }],
  },
  // The great ship comes home: she rings the harbour bell, and her wheel stays with its lamp lit.
  {
    id: 200, place: 'harbour', role: 'feast', dots: 1,
    holes: [[-1, -1.5], [1, -1.5], [1, -0.5], [0, 2.5], [0, 1.5], [2, 1.5], [-0.42, -0.44]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.553, -0.968], [-0.42, -0.44], [0.713, 0.088]] },
      { kind: 'float', holes: [[2, -1.5], [1, -1.5], [0, -1.5], [-1, -1.5], [-2, -1.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [-1, -0.5], [-1, -1.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 1.5], [-1, 1.5], [0, 2.5], [0, 0.5]], body: { line: [[0, 1.5]], r: 1.34 } },
    ],
    moon: true,
    bell: [0, -2.75],
    lamp: 4,
    guard: { piece: 0, hole: 6 },
    window: [-1.5, -0.5, 0.8],
    animal: 'dolphin',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { moon: true }, { from: 1, to: 2 }, { from: 6, to: 1 }],
  },
];
