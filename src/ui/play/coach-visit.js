/**
 * @file What the coach remembers of one visit to a level, and when a child is
 * going round (docs/onboarding.md section 4).
 */

/** From so many unaided successes an idea is known. */
export const KNOWN = 2;
/**
 * Seconds without a touch before each thing Pip does: for a fresh idea step 1,
 * step 2 and then his pulsing sign; for a known one only step 1. Before the
 * first move he only says his line again.
 */
export const QUIET = Object.freeze({ fresh: Object.freeze([8, 24, 40]), known: Object.freeze([30]) });
/** So often the same position, or so many moves to nowhere new, is wandering. */
export const WANDER = Object.freeze({ again: 3, stale: 8, moons: 5, moonRuns: 2 });

/** What is remembered of one visit, also when the level is left half way. */
export function newVisit() {
  return {
    moved: false, helped: false, counted: false, lowered: false,
    /** Times it could not be won, and whether it cannot now. */
    losses: 0, lost: false,
    /** The step of help given in the position on the board, and how far help has come by itself. */
    step: 0, auto: 0,
    /** Pip has made a move himself, whose picture is still to come. */
    pips: false,
    /** @type {Map<string, number>} how often each position was reached */ positions: new Map(),
    stale: 0, moons: 0, moonRuns: 0,
  };
}

/**
 * Counts a move of the child, and says whether it has been going round.
 * @param {ReturnType<typeof newVisit>} visit
 * @param {import('../../contracts.js').Turn} turn
 * @param {boolean} seenBefore the position it leads to was there already
 */
export function wentRound(visit, turn, seenBefore) {
  // To and fro with the moon is no mistake, unless it goes on and on.
  if ('moon' in turn.move) {
    visit.moons += 1;
    if (visit.moons < WANDER.moons) return false;
    visit.moons = 0;
    visit.moonRuns += 1;
    if (visit.moonRuns < WANDER.moonRuns) return false;
    visit.moonRuns = 0;
    return true;
  }
  visit.moons = 0;
  const { positions } = visit;
  if (!positions.size) positions.set(JSON.stringify(turn.before), 1);
  const key = JSON.stringify(turn.state);
  const times = (positions.get(key) ?? 0) + 1;
  positions.set(key, times);
  visit.stale = seenBefore ? visit.stale + 1 : 0;
  if (times < WANDER.again && visit.stale < WANDER.stale) return false;
  positions.clear();
  visit.stale = 0;
  return true;
}
