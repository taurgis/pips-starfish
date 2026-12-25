/**
 * @file Levels 151 to 160, the icy sea: the anemone with the sleeper and with the lamp
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The lamp post: the post floats away and the beam keeps its lamp.
  {
    id: 151, place: 'ice', role: 'show', dots: 1,
    holes: [[0, 1.5], [-1, 1.5], [0, 0.5], [1, 1.5], [-1.21, -1.56]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'iron', holes: [[-2.271, -2.621], [-1.21, -1.56], [-0.149, -0.499]] },
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    lamp: 1,
    guard: { piece: 0, hole: 4 },
    window: [-0.5, -0.5, 0.9],
    animal: 'seal',
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }, { from: 4, to: 0 }],
  },
  // The signpost: the sign swings down and wakes the sleeper at its foot.
  {
    id: 152, place: 'ice', role: 'use', dots: 1,
    holes: [[0.5, -1.5], [0, 0.5], [0, 2.5], [0, -2.5], [-1, 0.5], [-2, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0.5, -2.5], [0.5, -1.5], [0.5, -0.5]] },
      { kind: 'iron', holes: [[0, 0.5], [0, 1.5], [0, 2.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [1],
    asleep: [0],
    window: [0.25, -0.5, 0.8],
    animal: 'penguin',
    plan: [{ from: 2, to: 5 }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 3 }],
  },
  // The crack in the ice: when the sea goes out, one side swings on to the sleeper.
  {
    id: 153, place: 'ice', role: 'sly', dots: 3,
    holes: [[-1, 1.5], [0, 0.5], [1, 1.5], [0, -1.5], [-1.03, -1.38]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'wood', holes: [[-2.091, -2.441], [-1.03, -1.38], [0.031, -0.319]] },
      { kind: 'wood', holes: [[-2, 2.5], [-1, 1.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 1.5], [2, 2.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    moon: true,
    anemones: [1],
    asleep: [0],
    guard: { piece: 0, hole: 4 },
    window: [-0.5, -0.5, 0.8],
    animal: 'turtle',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 4, to: 3 }],
  },
  // The fish rack with a lamp: the anemone beside its foot is the only way in, open at flood alone.
  {
    id: 154, place: 'ice', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [1, 0.5], [-2, 0], [1, 1.5], [-2, -2.5], [-0.15, -2], [2, 1]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-1.65, -2], [-0.15, -2], [1.35, -2]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    lamp: 1,
    guard: { piece: 0, hole: 5 },
    window: [1, -2, 1],
    animal: 'penguin',
    plan: [{ moon: true }, { from: 0, to: 4 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 3, to: 1 }, { from: 5, to: 3 }],
  },
  // The snow gate: the wooden bar floats away and the post with the lamp stays.
  {
    id: 155, place: 'ice', role: 'breather', dots: 1,
    holes: [[0, 0.5], [1, 0.5], [2, -0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'iron', holes: [[0, 1.5], [0, 0.5], [0, -0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'iron', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    lamp: 2,
    window: [0, 1.5, 0.8],
    animal: 'seal',
    plan: [{ from: 1, to: 2 }, { from: 0, to: 1 }],
  },
  // The pennant: a sleeper on the pole and an anemone at the point.
  {
    id: 156, place: 'ice', role: 'twist', dots: 2,
    holes: [[0, 0.5], [0, 1.5], [-2, 0.5], [0, -2.5], [-0.63, -1.03]],
    stars: [0, 1, 2, 4],
    pieces: [
      { kind: 'wood', holes: [[-1.989, -1.664], [-0.63, -1.03], [0.729, -0.396]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    asleep: [0],
    guard: { piece: 0, hole: 4 },
    window: [0.5, -0.5, 0.9],
    animal: 'penguin',
    plan: [{ from: 1, to: 3 }, { moon: true }, { from: 2, to: 1 }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }, { from: 4, to: 1 }],
  },
  // The tent: everything floats away but the side with the lamp on it.
  {
    id: 157, place: 'ice', role: 'mix', dots: 2,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [-1, -1.5], [0, -1.5], [-1, -2.5], [1.95, -1.1]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[1.95, -2.6], [1.95, -1.1], [1.95, 0.4]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    lamp: 1,
    guard: { piece: 0, hole: 6 },
    window: [1.5, -2.25, 0.9],
    animal: 'seal',
    plan: [{ moon: true }, { from: 2, to: 5 }, { from: 4, to: 2 }, { from: 1, to: 4 }, { from: 3, to: 1 }, { from: 6, to: 3 }],
  },
  // The little fir tree: its trunk swings over and bumps the sleeper on a branch awake.
  {
    id: 158, place: 'ice', role: 'breather', dots: 1,
    holes: [[0, 0.5], [0, -0.5], [1, -0.5], [-1, -0.5], [2, 2.5], [-0.76, -2.05]],
    stars: [0, 1, 2, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.119, -1.416], [-0.76, -2.05], [0.599, -2.684]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    asleep: [2],
    guard: { piece: 0, hole: 5 },
    window: [0.25, -2.25, 0.8],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 3 }, { from: 5, to: 1 }],
  },
  // The sledge: the sleeper on the left and the anemone on the upright, with four irons to take apart in order.
  {
    id: 159, place: 'ice', role: 'peak', dots: 3,
    holes: [[-1, -1.5], [0, -1.5], [1, -0.5], [-1, -0.5], [1, 1.5], [0, 0.5], [-1.03, 0.62]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-2.091, -0.441], [-1.03, 0.62], [0.031, 1.681]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    asleep: [3],
    guard: { piece: 0, hole: 6 },
    window: [-0.5, 1.5, 0.8],
    animal: 'seal',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { moon: true }, { from: 4, to: 0 }, { from: 2, to: 4 }, { from: 3, to: 2 }, { from: 0, to: 3 }, { from: 6, to: 0 }],
  },
  // The snow angel: four bars, one with a lamp, and three of them go in one splash.
  {
    id: 160, place: 'ice', role: 'feast', dots: 1,
    holes: [[-1, -1.5], [0, -0.5], [1, -1.5], [-2, 0.5], [2, 0.5], [0, 1.5], [1, 0.5], [0.75, -2.5]],
    stars: [0, 1, 2, 3, 4, 5, 7],
    pieces: [
      { kind: 'wood', holes: [[-0.5, -2.5], [0.75, -2.5], [2, -2.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [6],
    lamp: 3,
    guard: { piece: 0, hole: 7 },
    window: [-0.25, -2.25, 0.8],
    animal: 'penguin',
    plan: [{ moon: true }, { from: 0, to: 6 }, { from: 2, to: 0 }, { from: 5, to: 2 }, { from: 1, to: 5 }, { from: 7, to: 1 }],
  },
];
