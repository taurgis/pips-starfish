/**
 * @file The numbers of docs/level-plan.md section 4 in one place. The sizes of
 * rule 10 are the ones to change first when a real small phone shows that a
 * step is too small.
 */

/** Rule 10: the board. World units. */
export const BOARD = Object.freeze({
  /** Holes: inside these, and at least `apart` from each other. */
  x: 2, y: 2.5, apart: 1,
  pieces: 5, stars: 9, holes: 11,
  /** No hole within `radius * porthole + ring` of the middle of the porthole: it may touch the brass. */
  porthole: 0.95, ring: 0.2,
  /** How far a piece that hangs still may reach, sideways and up or down. */
  reachX: 3.4, reachY: 5.4,
  /** What a screen on its side shows of the height, as the sketch framed it. */
  sideways: Object.freeze([-4.5, 3.9]),
});

/** Rule 11. */
export const MAX_POSITIONS = 6000;

/** Rule 4: a piece's own hole this close to a closed free hole, without being
 *  exactly there (`EXACT` of the rules), makes that hole look open. */
export const ALMOST = Object.freeze({ exact: 0.09, near: 0.4, share: 0.01, beyond: 1 });

/** Rule 5: how much thicker and thinner the foot of a starfish is tried. */
export const HAIR = 0.03;

/** Rule 8. */
export const HOPELESS = Object.freeze({ easy: 0.3, thinking: 0.6 });

/** Rule 9: features two levels may share, and how near two pictures may be. */
export const ALIKE = Object.freeze({ features: 7, picture: 0.5 });

/** Rules 6 and 7: the simulated child. One in ten may not need more turns. */
export const CHILD = Object.freeze({ runs: 60, seed: 7, turns: 40, tail: 0.1, giveUp: 150 });
