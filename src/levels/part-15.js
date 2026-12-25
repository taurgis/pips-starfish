/**
 * @file Levels 141 to 150, the icy sea: the anemone (new), with the moon and,
 * in the thinking places, the lamp, a hook, the bell or the sleeper
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The ice peak: the one free hole stands beside it, and the anemone there opens only when the sea comes back.
  {
    id: 141, place: 'ice', role: 'show', dots: 1,
    holes: [[-1, 1.5], [1, -0.5], [-2, -1.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[0, 0.5], [-1, 1.5], [-2, 2.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, -0.5], [2, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    window: [0, 0.5, 1],
    animal: 'seal',
    plan: [{ from: 1, to: 2 }, { moon: true }, { from: 0, to: 1 }],
    lesson: { idea: 'anemone' },
  },
  // Three icicles: two drop straight away, the long one waits for the flood, because an anemone holds its starfish.
  {
    id: 142, place: 'ice', role: 'use', dots: 1,
    holes: [[-1, 1.5], [1, 0.5], [0, 1.5], [1, 1.5], [0, 0.5], [-0.88, -1.47]],
    stars: [0, 1, 2, 5],
    pieces: [
      { kind: 'wood', holes: [[-2.239, -0.836], [-0.88, -1.47], [0.479, -2.104]] },
      { kind: 'iron', holes: [[-1, 1.5], [-1, 0.5], [-1, -0.5]] },
      { kind: 'iron', holes: [[0, 1.5], [0, 0.5]] },
      { kind: 'iron', holes: [[1, 1.5], [1, 0.5], [1, -0.5], [1, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [1],
    guard: { piece: 0, hole: 5 },
    window: [0.25, -2, 0.9],
    animal: 'penguin',
    plan: [{ from: 0, to: 3 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { moon: true }, { from: 1, to: 4 }, { from: 5, to: 1 }],
  },
  // The sledge with a lamp: the wooden sides float off and the iron runner stays, with its light.
  {
    id: 143, place: 'ice', role: 'twist', dots: 2,
    holes: [[1, -1.5], [-1, -1.5], [1, 0.5], [-1, 0.5], [-1, -2.5], [-0.91, 2.17]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-2.043, 2.698], [-0.91, 2.17], [0.223, 1.642]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5], [2, -1.5]] },
      { kind: 'wood', holes: [[-1, -1.5], [-1, -0.5], [-1, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5], [1, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [2],
    lamp: 1,
    guard: { piece: 0, hole: 5 },
    window: [0, 1.75, 0.8],
    animal: 'seal',
    plan: [{ from: 0, to: 4 }, { from: 4, to: 0 }, { from: 1, to: 4 }, { moon: true }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 5, to: 3 }],
  },
  // The snowflake: an anemone at the heart of the three bars holds the middle starfish until the water is back.
  {
    id: 144, place: 'ice', role: 'breather', dots: 1,
    holes: [[1, 1.5], [0, 0.5], [1, -2.5], [0, 2.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -0.5], [0, 0.5], [1, 1.5]] },
      { kind: 'wood', holes: [[1, -0.5], [0, 0.5], [-1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    window: [1.05, -0.5, 1],
    animal: 'penguin',
    plan: [{ from: 1, to: 2 }, { moon: true }, { from: 0, to: 1 }],
  },
  // The ice axe: its iron head hangs from an anemone, so the sea has to be in before it can swing.
  {
    id: 145, place: 'ice', role: 'stretch', dots: 2,
    holes: [[0, 2.5], [1, 0.5], [0, 0.5], [-1, -1.5], [1, -1.5], [2, -1.5], [-1.16, -0.08]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'iron', holes: [[-2.293, 0.448], [-1.16, -0.08], [-0.027, -0.608]] },
      { kind: 'iron', holes: [[0, 2.5], [1, 2.5], [1, 1.5], [1, 0.5], [1, -0.5]], body: { line: [[0, 2.5], [1, 2.5], [1, -0.5]] } },
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'iron', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    guard: { piece: 0, hole: 6 },
    window: [-0.25, -0.5, 0.8],
    animal: 'seal',
    plan: [{ from: 2, to: 5 }, { moon: true }, { from: 0, to: 2 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
  // The ice bridge: the sea has to go out once more, so that what is left of it swings into the bell.
  {
    id: 146, place: 'ice', role: 'sly', dots: 3,
    holes: [[2, 0.5], [0, 0.5], [1, -0.5]],
    stars: [0, 1],
    pieces: [
      { kind: 'wood', holes: [[-1, 0.5], [0, 0.5], [1, 0.5]] },
      { kind: 'wood', holes: [[0, 1.5], [0, 0.5], [0, -0.5], [0, -1.5]] },
      { kind: 'iron', holes: [[0, -0.5], [0, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [1],
    bell: [-2.25, 0.5],
    window: [0, 1.75, 1],
    animal: 'penguin',
    plan: [{ moon: true }, { from: 0, to: 2 }, { from: 2, to: 0 }, { moon: true }, { moon: true }, { from: 1, to: 2 }],
  },
  // The ski tracks: two slopes side by side, and the middle starfish stays in her anemone until the flood.
  {
    id: 147, place: 'ice', role: 'breather', dots: 1,
    holes: [[1, 0.5], [-1, 0.5], [-1, 2.5], [2, -1.5], [-2, -2.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'wood', holes: [[2, -0.5], [1, 0.5], [0, 1.5]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, 0.5], [0, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [0],
    window: [0, 1.5, 1],
    animal: 'seal',
    plan: [{ from: 1, to: 3 }, { moon: true }, { from: 0, to: 1 }],
  },
  // The ledges of ice: the top ledge swings down to wake her, once the sea has gone out again.
  {
    id: 148, place: 'ice', role: 'mix', dots: 2,
    holes: [[-2, -1.5], [0, -1.5], [2, 0.5], [0, 0.5], [2, -1.5], [-0.62, 1.38]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'wood', holes: [[-1.681, 0.319], [-0.62, 1.38], [0.441, 2.441]] },
      { kind: 'iron', holes: [[-2, -1.5], [-1, -1.5], [0, -1.5]] },
      { kind: 'iron', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[0, 0.5], [1, 0.5], [2, 0.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    asleep: [1],
    guard: { piece: 0, hole: 5 },
    window: [-1.5, 0.5, 0.9],
    animal: 'ray',
    plan: [{ moon: true }, { from: 0, to: 4 }, { moon: true }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 1, to: 3 }, { from: 5, to: 1 }],
  },
  // The two masts: the bell rings late, when the water leaves and the middle bar swings into it.
  {
    id: 149, place: 'ice', role: 'peak', dots: 3,
    holes: [[-1, -0.5], [0, -0.5], [0, 0.5], [1, 0.5], [0, 2.5], [-0.37, -2.03]],
    stars: [0, 1, 2, 3, 5],
    pieces: [
      { kind: 'iron', holes: [[-1.729, -1.396], [-0.37, -2.03], [0.989, -2.664]] },
      { kind: 'iron', holes: [[-2, -0.5], [-1, -0.5], [0, -0.5], [1, -0.5]] },
      { kind: 'wood', holes: [[-1, -0.5], [-1, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[0, -1.5], [0, -0.5], [0, 0.5]] },
      { kind: 'wood', holes: [[1, -0.5], [1, 0.5], [1, 1.5]] },
    ],
    moon: true,
    anemones: [0],
    bell: [-2, 0.75],
    guard: { piece: 0, hole: 5 },
    window: [-1.5, -1.5, 0.9],
    animal: 'seal',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 4, to: 3 }, { moon: true }, { from: 2, to: 4 }, { from: 5, to: 2 }],
  },
  // The igloo, with a penguin in the doorway: five blocks, and an anemone in the last corner.
  {
    id: 150, place: 'ice', role: 'feast', dots: 1,
    holes: [[-2, 0.5], [-1, 1.5], [2, 0.5], [1, 1.5], [-2, -1.5], [2, -1.5], [0.5, -1]],
    stars: [0, 1, 2, 3, 4, 6],
    pieces: [
      { kind: 'wood', holes: [[0.5, -2.5], [0.5, -1], [0.5, 0.5]] },
      { kind: 'wood', holes: [[-2, -1.5], [-2, -0.5], [-2, 0.5]] },
      { kind: 'iron', holes: [[2, -1.5], [2, -0.5], [2, 0.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 1.5]] },
      { kind: 'wood', holes: [[1, 1.5], [2, 0.5]] },
      { kind: 'iron', holes: [[-1, 1.5], [0, 1.5], [1, 1.5]] },
    ],
    moon: true,
    sea: 'ebb',
    anemones: [4],
    guard: { piece: 0, hole: 6 },
    window: [0.25, 0.25, 1],
    animal: 'penguin',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 5, to: 2 }, { from: 3, to: 5 }, { moon: true }, { from: 4, to: 3 }, { from: 6, to: 4 }],
  },
];
