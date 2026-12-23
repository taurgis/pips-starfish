/** Boards with the ship's bell, found by `npm run levels find` and taken as they are. No levels of the game. */
export const BOARDS = [
  // two planks of wood: the first move swings one against the bell
  {
    id: 21, place: 'wreck', role: 'show', dots: 1,
    holes: [[1, -2.5], [0, -2.5], [0, 2.5], [-1, 2.5], [2, -0.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'wood', holes: [[-1, -2.5], [0, -2.5], [1, -2.5]] },
      { kind: 'wood', holes: [[0, 2.5], [-1, 2.5]] },
    ],
    bell: [1, -1.25],
    window: [0, 0, 1],
    animal: 'seahorse',
    plan: [{ from: 1, to: 4 }, { from: 0, to: 1 }, { from: 2, to: 0 }, { from: 3, to: 2 }],
  },
  // the same with iron
  {
    id: 22, place: 'wreck', role: 'show', dots: 1,
    holes: [[0, 2.5], [-1, 2.5], [-1, -2.5], [0, -1.5], [2, -1.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[-1, 2.5], [0, 2.5], [1, 2.5]] },
      { kind: 'iron', holes: [[-1, -2.5], [0, -1.5]] },
    ],
    bell: [-0.75, 1.5],
    window: [0, 0, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 2, to: 1 }, { from: 3, to: 2 }],
  },
  // three pieces: one move swings a piece to the bell and another free
  {
    id: 25, place: 'wreck', role: 'twist', dots: 2,
    holes: [[1, -1.5], [-1, 0.5], [1, 0.5], [-2, 1.5], [-2, 2.5], [-2, -2.5]],
    stars: [0, 1, 2, 3, 4],
    pieces: [
      { kind: 'wood', holes: [[1, -1.5], [0, -0.5], [-1, 0.5]] },
      { kind: 'iron', holes: [[1, 0.5], [1, -0.5], [1, -1.5]] },
      { kind: 'wood', holes: [[-2, 2.5], [-2, 1.5]] },
    ],
    bell: [-0.75, 1.5],
    window: [-1.5, -1, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 5 }, { from: 2, to: 0 }, { from: 1, to: 2 }, { from: 0, to: 1 }, { from: 3, to: 0 }, { from: 4, to: 3 }],
  },
  // with the moon
  {
    id: 30, place: 'wreck', role: 'breather', dots: 1,
    holes: [[2, 2.5], [1, 1.5], [-2, 0.5], [-1, 0.5], [1, 2.5]],
    stars: [0, 1, 2, 3],
    pieces: [
      { kind: 'iron', holes: [[1, 1.5], [2, 2.5]] },
      { kind: 'wood', holes: [[-2, 0.5], [-1, 0.5], [0, 0.5]] },
    ],
    moon: true,
    bell: [-1.5, -0.5],
    window: [0, -1, 1],
    animal: 'seahorse',
    plan: [{ from: 0, to: 4 }, { from: 1, to: 0 }, { from: 3, to: 1 }, { moon: true }, { from: 2, to: 3 }],
  },
];
