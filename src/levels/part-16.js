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
    holes: [[0, 1.5], [-1, 1.5], [0, 0.5], [1, 1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
      { kind: 'wood', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    lamp: 0,
    window: [-1.5, 0, 1],
    animal: 'seal',
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }],
  },
  // The signpost: the sign swings down and wakes the sleeper at its foot.
  {
    id: 152, place: 'ice', role: 'use', dots: 1,
    holes: [[0, -1.5], [0, 0.5], [2, 0.5], [-1, 1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [1],
    asleep: [0],
    window: [-1.5, 0, 1],
    animal: 'penguin',
    plan: [{ from: 2, to: 3 }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }],
  },
  // The crack in the ice: when the sea goes out, one side swings on to the sleeper.
  {
    id: 153, place: 'ice', role: 'sly', dots: 3,
    holes: [[-1, 1.5], [0, 0.5], [1, 1.5], [0, -1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-2, 2.5], [-1, 1.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 1.5], [2, 2.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
    ],
    moon: true,
    anemones: [1],
    asleep: [0],
    window: [-1.5, 0, 1],
    animal: 'turtle',
    plan: [{ from: 2, to: 3 }, { moon: true }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }, { from: 3, to: 1 }],
  },
  // The fish rack with a lamp: the anemone beside its foot is the only way in, open at flood alone.
  {
    id: 154, place: 'ice', role: 'stretch', dots: 2,
    holes: [[-1, 0.5], [1, 0.5], [-1, -1.5], [1, 1.5], [-2, -2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    lamp: 0,
    window: [-0.5, 2, 1],
    animal: 'penguin',
    plan: [{ moon: true }, { from: 0, to: 4 }, { moon: true }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 1, to: 3 }],
  },
  // The snow gate: the wooden bar floats away and the post with the lamp stays.
  {
    id: 155, place: 'ice', role: 'breather', dots: 1,
    holes: [[1, -0.5], [-1, 0.5], [1, 0.5], [-1, -0.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5]] },
    ],
    lamp: 0,
    window: [0, 2, 1],
    animal: 'seal',
    plan: [{ from: 1, to: 3 }, { from: 2, to: 1 }, { from: 0, to: 2 }],
  },
  // The pennant: a sleeper on the pole and an anemone at the point.
  {
    id: 156, place: 'ice', role: 'twist', dots: 2,
    holes: [[0, 0.5], [0, 1.5], [-2, 0.5], [0, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1], [0, 1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    asleep: [0],
    window: [1.5, 0, 1],
    animal: 'penguin',
    plan: [{ from: 1, to: 3 }, { moon: true }, { from: 2, to: 1 }, { from: 0, to: 2 }, { moon: true }, { from: 1, to: 0 }],
  },
  // The tent: everything floats away but the side with the lamp on it.
  {
    id: 157, place: 'ice', role: 'mix', dots: 2,
    holes: [[-1, 0.5], [0, 1.5], [1, 0.5], [-1, -1.5], [0, -1.5], [-1, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
      { kind: 'wood', holes: [[0, 1.5], [1, 0.5], [2, -0.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    lamp: 0,
    window: [-1.5, 2, 1],
    animal: 'seal',
    plan: [{ from: 4, to: 5 }, { moon: true }, { from: 2, to: 4 }, { from: 1, to: 2 }, { from: 3, to: 1 }],
  },
  // The little fir tree: its trunk swings over and bumps the sleeper on a branch awake.
  {
    id: 158, place: 'ice', role: 'breather', dots: 1,
    holes: [[0, 0.5], [0, -0.5], [1, -0.5], [-1, -0.5], [2, 2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    asleep: [2],
    window: [-1.5, -2, 1],
    animal: 'octopus',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { moon: true }, { from: 2, to: 1 }],
  },
  // The sledge: the sleeper on the left and the anemone on the upright, with four irons to take apart in order.
  {
    id: 159, place: 'ice', role: 'peak', dots: 3,
    holes: [[-1, -1.5], [0, -1.5], [1, -0.5], [-1, -0.5], [1, 1.5], [0, 0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5], [2, -0.5]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5], [1, -1.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    asleep: [3],
    window: [-1.5, 1, 1],
    animal: 'seal',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { moon: true }, { from: 4, to: 0 }, { from: 2, to: 4 }, { from: 3, to: 2 }, { from: 0, to: 3 }],
  },
  // The snow angel: four bars, one with a lamp, and three of them go in one splash.
  {
    id: 160, place: 'ice', role: 'feast', dots: 1,
    holes: [[-1, -1.5], [0, -0.5], [1, -1.5], [-2, 0.5], [2, 0.5], [0, 1.5], [1, 0.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[-1, -1.5], [0, -0.5]] },
      { kind: 'wood', holes: [[0, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5], [2, 0.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [6],
    lamp: 2,
    window: [-1.5, 2, 1],
    animal: 'penguin',
    plan: [{ moon: true }, { from: 0, to: 6 }, { from: 2, to: 0 }, { from: 5, to: 2 }, { from: 1, to: 5 }],
  },
];
