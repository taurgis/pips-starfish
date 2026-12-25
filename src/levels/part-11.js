/**
 * @file Levels 101 to 110, the end of the treasure cave: the lamp and the hermit
 * crab returning together, the crab with the ship's bell, and the air bubble
 * once more (docs/level-plan.md sections 2 and 3). Each board is a shape that
 * was drawn first or one of its mirrored variations; a search then placed the
 * starfish, the holes and what the ideas add, and the ten were chosen by eye.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The wall lamp: the piece that holds it stays, so only the iron candle above has
  // to go.
  {
    id: 101, place: 'grotto', role: 'show', dots: 1,
    holes: [[-1, -0.5], [1, 2.5], [2, 2.5], [-1, 0.5], [-2, -2.5], [-2, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[2, 2.5], [1, 2.5], [0, 2.5]] },
    ],
    lamp: 1,
    window: [-0.75, 1.75, 0.9],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 5 }],
  },
  // The lamp over the golden V: the two arms lean on one peg and leave together.
  {
    id: 102, place: 'grotto', role: 'use', dots: 1,
    holes: [[-1, -1.5], [1, -1.5], [0, -2.5], [0, 1.5], [1, 2.5], [-1.06, 0.57]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.121, 1.631], [-1.06, 0.57], [0.001, -0.491]] },
      { kind: 'wood', holes: [[0, -2.5], [-1, -1.5]] },
      { kind: 'wood', holes: [[0, -2.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    lamp: 3,
    guard: { piece: 0, hole: 5 },
    window: [0, 0, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 5, to: 2 }],
  },
  // The golden anchor: the crab moves about its chain, and the bell hangs where the
  // iron has to swing.
  {
    id: 103, place: 'grotto', role: 'twist', dots: 2,
    holes: [[-1, -2.5], [0, -1.5], [1, -2.5], [0, 0.5], [0, 2.5], [-2, -0.5], [2, -1.5], [1.21, 0.44]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'iron', holes: [[0.149, 1.501], [1.21, 0.44], [2.271, -0.621]] },
      { kind: 'iron', holes: [[0, -1.5], [-1, -2.5]] },
      { kind: 'iron', holes: [[0, -1.5], [1, -2.5]] },
      { kind: 'iron', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
    ],
    bell: [-1.5, -1.5],
    crab: 6,
    guard: { piece: 0, hole: 7 },
    window: [0.5, 1.5, 0.9],
    animal: 'moray',
    plan: [{ from: 0, to: 5 }, { from: 5, to: 6 }, { from: 4, to: 0 }, { from: 1, to: 5 }, { from: 2, to: 4 }, { from: 3, to: 1 }, { from: 7, to: 2 }],
  },
  // The golden tent: the lamp is its floor, and the two poles go one after the other.
  {
    id: 104, place: 'grotto', role: 'breather', dots: 1,
    holes: [[-2, 0.5], [0, 0.5], [1, -0.5], [0, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [0, 0.5], [-1, 1.5]] },
    ],
    lamp: 0,
    window: [0.75, 1.5, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 3 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 2, to: 1 }],
  },
  // The lighthouse: an iron tower on a long base, with the crab keeping watch.
  {
    id: 105, place: 'grotto', role: 'stretch', dots: 2,
    holes: [[-2, -0.5], [0, -0.5], [0, 1.5], [1, -0.5], [2, -0.5], [0, 2.5], [0.45, -1.79]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'iron', holes: [[-0.779, -0.93], [0.45, -1.79], [1.679, -2.65]] },
      { kind: 'wood', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -0.5], [2, -0.5]] },
    ],
    crab: 5,
    lamp: 1,
    guard: { piece: 0, hole: 6 },
    window: [-0.75, -1.5, 1],
    animal: 'lobster',
    plan: [{ from: 2, to: 4 }, { from: 1, to: 5 }, { from: 3, to: 2 }, { from: 4, to: 1 }, { from: 6, to: 3 }],
  },
  // The golden fan: three slats on one peg, and the middle one rings the bell on
  // the way.
  {
    id: 106, place: 'grotto', role: 'sly', dots: 3,
    holes: [[0, -0.5], [-1, 0.5], [1, 0.5], [0, 1.5], [2, 1.5], [0, -1.5], [-0.5, -2.5]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'wood', holes: [[-1.75, -2.5], [-0.5, -2.5], [0.75, -2.5]] },
      { kind: 'wood', holes: [[0, -0.5], [-1, 0.5], [-2, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, 0.5], [2, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    bell: [1.75, 2.75],
    crab: 5,
    guard: { piece: 0, hole: 6 },
    window: [-1.5, -2.25, 0.8],
    animal: 'moray',
    plan: [{ from: 0, to: 4 }, { from: 4, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 4 }, { from: 0, to: 2 }, { from: 3, to: 1 }, { from: 6, to: 0 }],
  },
  // The treasure crane: a bubble hides a starfish on the iron arm, so there is one
  // moment to pop it.
  {
    id: 107, place: 'grotto', role: 'breather', dots: 1,
    holes: [[1, 0.5], [0, 0.5], [-1, -0.5], [-1, -1.5], [1, -1.5], [-0.24, 2.05]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-1.599, 2.684], [-0.24, 2.05], [1.119, 1.416]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]], air: true },
    ],
    guard: { piece: 0, hole: 5 },
    window: [1, 1.75, 0.9],
    animal: 'octopus',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { pop: 2 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The treasure table: the lamp stays on the top while both legs are worked loose.
  {
    id: 108, place: 'grotto', role: 'mix', dots: 2,
    holes: [[-1, -0.5], [-2, -1.5], [1, -0.5], [2, -1.5], [1, -2.5], [0, 2.5], [1.13, 0.51]],
    stars: [0, 1, 2, 3, 6],
    pieces: [
      { kind: 'wood', holes: [[0.069, 1.571], [1.13, 0.51], [2.191, -0.551]] },
      { kind: 'wood', holes: [[-1, -0.5], [-2, -1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [2, -1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    crab: 5,
    lamp: 3,
    guard: { piece: 0, hole: 6 },
    window: [0, 1, 1],
    animal: 'lobster',
    plan: [{ from: 0, to: 4 }, { from: 4, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 4 }, { from: 3, to: 1 }, { from: 6, to: 2 }],
  },
  // The treasure chest: the lamp sits on its lid, and the other three sides come apart.
  {
    id: 109, place: 'grotto', role: 'peak', dots: 3,
    holes: [[-1, 1.5], [0, 1.5], [-1, -0.5], [1, -0.5], [1, 0.5], [-1, 0.5], [-2, -0.5], [0.74, -1.7]],
    stars: [0, 1, 2, 3, 4, 7],
    pieces: [
      { kind: 'iron', holes: [[-0.619, -2.334], [0.74, -1.7], [2.099, -1.066]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
    ],
    crab: 6,
    lamp: 1,
    guard: { piece: 0, hole: 7 },
    window: [-0.5, -2, 0.9],
    animal: 'moray',
    plan: [{ from: 0, to: 5 }, { from: 5, to: 6 }, { from: 2, to: 0 }, { from: 3, to: 5 }, { from: 4, to: 2 }, { from: 7, to: 3 }],
  },
  // The treasure hall: five golden beams round the window, above a lamp on the floor.
  {
    id: 110, place: 'grotto', role: 'feast', dots: 1,
    holes: [[-2, -0.5], [2, 0.5], [2, -1.5], [-1, 1.5], [-2, 0.5], [1, 1.5], [1, -1.5], [-1, -1.5], [-1, 2.5], [1, 2.5], [-0.25, 0]],
    stars: [0, 1, 2, 3, 4, 5, 6, 7, 10],
    pieces: [
      { kind: 'iron', holes: [[-1.5, 0], [-0.25, 0], [1, 0]] },
      { kind: 'iron', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'iron', holes: [[2, -1.5], [2, -0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, 1.5], [-2, 0.5]] },
      { kind: 'wood', holes: [[1, 1.5], [2, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    crab: 9,
    lamp: 5,
    guard: { piece: 0, hole: 10 },
    window: [0.75, 0.25, 0.8],
    animal: 'octopus',
    plan: [{ from: 0, to: 8 }, { from: 4, to: 9 }, { from: 1, to: 0 }, { from: 2, to: 4 }, { from: 3, to: 1 }, { from: 5, to: 2 }, { from: 10, to: 3 }],
  },
];
