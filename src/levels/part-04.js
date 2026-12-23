/**
 * @file Levels 31 to 40, the old shipwreck: hooks and the wheel (new), and the sleeper returns
 * (docs/level-plan.md sections 2 and 3). Each board is a shape that was drawn
 * first; a search then placed the starfish and holes around it.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  // The anchor hook over a beam: with one starfish left it swings round crooked, unlike a plank.
  {
    id: 31, place: 'wreck', role: 'show', dots: 1,
    holes: [[-1, 1], [0, -1], [-1, -2], [1, -2], [2, 0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 1], [0, 1], [0, 0], [0, -1]], body: { line: [[-1, 1], [0, 1], [0, -1]] } },
      { kind: 'wood', holes: [[-1, -2], [0, -2], [1, -2]] },
    ],
    window: [-1.5, -0.5, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
    lesson: { idea: 'hook' },
  },
  // The boat hook: it comes to rest on a starfish, and then the post below turns right over.
  {
    id: 32, place: 'wreck', role: 'use', dots: 1,
    holes: [[1, 0], [0, 0], [1, -1], [0, 1.5]],
    stars: [0, 1, 2],
    pieces: [
      { kind: 'iron', holes: [[-2, 0], [-1, 0], [0, 0], [1, 0], [1, 1]], body: { line: [[-2, 0], [1, 0], [1, 1]] } },
      { kind: 'wood', holes: [[1, -2], [1, -1], [1, 0]] },
    ],
    window: [-0.5, -1.5, 1],
    animal: 'turtle',
    plan: [{ from: 1, to: 3 }, { from: 2, to: 1 }, { from: 0, to: 2 }],
  },
  // The crane: swing the hook twice to wake her, before the mast can go.
  {
    id: 33, place: 'wreck', role: 'sly', dots: 3,
    holes: [[-1, 0], [-1, -2], [0, 1], [1, 0], [0, -1], [2, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0], [-1, 1]] },
      { kind: 'wood', holes: [[-1, 1], [0, 1], [1, 1]] },
      { kind: 'iron', holes: [[1, 1], [1, 0], [1, -1], [0, -1]], body: { line: [[1, 1], [1, -1], [0, -1]] } },
    ],
    asleep: [1],
    window: [-1.5, 2, 1],
    animal: 'ray',
    plan: [{ from: 2, to: 5 }, { from: 3, to: 2 }, { from: 5, to: 3 }, { from: 4, to: 5 }, { from: 1, to: 4 }, { from: 0, to: 1 }],
  },
  // The anchor: both flukes sink, and the shank wakes the starfish on the stock.
  {
    id: 34, place: 'wreck', role: 'stretch', dots: 2,
    holes: [[0, -2], [0, 0], [-1, -2], [2, -2], [-1, 1], [1, 1], [-2, 1.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'wood', holes: [[0, -2], [0, -1], [0, 0], [0, 1]] },
      { kind: 'iron', holes: [[-2, -1], [-2, -2], [-1, -2], [0, -2]], body: { line: [[-2, -1], [-2, -2], [0, -2]] } },
      { kind: 'iron', holes: [[2, -1], [2, -2], [1, -2], [0, -2]], body: { line: [[2, -1], [2, -2], [0, -2]] } },
      { kind: 'wood', holes: [[-1, 1], [0, 1], [1, 1]] },
    ],
    asleep: [5],
    window: [-1.5, -0.5, 1],
    animal: 'octopus',
    plan: [{ from: 0, to: 6 }, { from: 2, to: 0 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 1, to: 4 }, { from: 5, to: 1 }],
  },
  // The helm: a wheel turns right round about one starfish.
  {
    id: 35, place: 'wreck', role: 'breather', dots: 1,
    holes: [[0, 1], [-1, 0], [1, -2], [0, -2], [-2, 1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], body: { line: [[0, 0]], r: 1.34 } },
      { kind: 'wood', holes: [[-1, -2], [0, -2], [1, -2]] },
    ],
    window: [1.5, 2, 1],
    animal: 'ray',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }],
    lesson: { idea: 'hook' },
  },
  // The gaff: the long post swings twice, and the second time it wakes her.
  {
    id: 36, place: 'wreck', role: 'twist', dots: 2,
    holes: [[-1, 1], [-1, 0], [0, 1], [1, -1], [2, -0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -2], [-1, -1], [-1, 0], [-1, 1]] },
      { kind: 'iron', holes: [[-1, 1], [0, 1], [1, 1], [1, 0]], body: { line: [[-1, 1], [1, 1], [1, 0]] } },
      { kind: 'wood', holes: [[1, -2], [1, -1], [1, 0]] },
    ],
    asleep: [2],
    window: [1.5, 2, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 4 }, { from: 3, to: 0 }, { from: 1, to: 3 }, { from: 2, to: 1 }],
  },
  // The winch: the turning wheel wakes her at once; then the hook and the bar come off.
  {
    id: 37, place: 'wreck', role: 'mix', dots: 2,
    holes: [[-1, 0], [0, -1], [2, -2], [2, 0], [-2, 0], [-1, -1.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], body: { line: [[0, 0]], r: 1.34 } },
      { kind: 'iron', holes: [[1, 0], [2, 0], [2, -1], [2, -2]], body: { line: [[1, 0], [2, 0], [2, -2]] } },
      { kind: 'wood', holes: [[-2, 0], [-1, 0]] },
    ],
    asleep: [4],
    window: [-1.5, 2, 1],
    animal: 'ray',
    plan: [{ from: 1, to: 5 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 2, to: 3 }, { from: 4, to: 2 }],
  },
  // The two brackets under the beam: one hook and then its mirror, and the beam last.
  {
    id: 38, place: 'wreck', role: 'breather', dots: 1,
    holes: [[-1, 1], [-2, 0], [1, 1], [1, 0], [0, 2], [0, 0.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'iron', holes: [[-2, 0], [-1, 0], [-1, 1], [-1, 2]], body: { line: [[-2, 0], [-1, 0], [-1, 2]] } },
      { kind: 'iron', holes: [[2, 0], [1, 0], [1, 1], [1, 2]], body: { line: [[2, 0], [1, 0], [1, 2]] } },
      { kind: 'wood', holes: [[-1, 2], [0, 2], [1, 2]] },
    ],
    window: [0, -1.5, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 5 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }],
  },
  // The captain's corner: the helm goes first; then two swings of the chart hook reach the sleeper.
  {
    id: 39, place: 'wreck', role: 'peak', dots: 3,
    holes: [[0, 0], [2, 0], [-2, 0], [-1, 1], [-1, -1], [-2, -2], [0, -2], [2, 2.5]],
    stars: [0, 1, 2, 3, 4, 5, 6],
    pieces: [
      { kind: 'wood', holes: [[1, 0], [2, 0], [0, 0], [1, 1], [1, -1]], body: { line: [[1, 0]], r: 1.34 } },
      { kind: 'wood', holes: [[-2, -1], [-2, 0], [-2, 1]] },
      { kind: 'iron', holes: [[-2, 1], [-1, 1], [-1, 0], [-1, -1]], body: { line: [[-2, 1], [-1, 1], [-1, -1]] } },
      { kind: 'iron', holes: [[-2, -2], [-1, -2], [0, -2]] },
    ],
    asleep: [5],
    window: [0.5, 2, 1],
    animal: 'ray',
    plan: [{ from: 0, to: 7 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { from: 2, to: 3 }, { from: 4, to: 2 }, { from: 5, to: 4 }, { from: 6, to: 5 }],
  },
  // The treasure chest: the bottom sinks, one side wakes the lock, and both lids spring up.
  {
    id: 40, place: 'wreck', role: 'feast', dots: 1,
    holes: [[2, -2], [1, -2], [-2, -1], [-2, 0], [2, 0], [0, 1], [0, 2.5]],
    stars: [0, 1, 2, 3, 4, 5],
    pieces: [
      { kind: 'iron', holes: [[-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2]] },
      { kind: 'wood', holes: [[-2, -2], [-2, -1], [-2, 0]] },
      { kind: 'wood', holes: [[2, -2], [2, -1], [2, 0]] },
      { kind: 'wood', holes: [[-2, 0], [-2, 1], [-1, 1], [0, 1]], body: { line: [[-2, 0], [-2, 1], [0, 1]] } },
      { kind: 'wood', holes: [[2, 0], [2, 1], [1, 1], [0, 1]], body: { line: [[2, 0], [2, 1], [0, 1]] } },
    ],
    asleep: [5],
    window: [0, -0.5, 1],
    animal: 'crab',
    plan: [{ from: 0, to: 6 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }, { from: 4, to: 3 }, { from: 5, to: 4 }],
  },
];
