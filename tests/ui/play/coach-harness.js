/**
 * The coach beside a game that does what the real one does (app/game.js), in the
 * same order: a finger lifts a starfish, the move is played, its picture comes to
 * rest, and only then the game looks whether it can still be won.
 */
import assert from 'node:assert/strict';
import { createSession } from '../../../src/core/session.js';
import { PLAIN as LEVELS } from '../../helpers/plain-levels.mjs';
import { createCoach } from '../../../src/ui/play/coach.js';

export const level = (id) => LEVELS[id - 1];

/** A move that leads nowhere, or somewhere: a turn as the coach reads it. */
export const turn = (to, { from = 'start', moon = false, won = false, freed = [], sea = 'flood' } = {}) => ({
  move: moon ? { moon: true } : { from: 0, to: 1 }, before: { at: from, sea }, state: { at: to, sea }, swings: [], freed, woken: [],
  events: [], won,
});

/** What the game keeps of the save. */
function saveFor(known, calls) {
  const saved = { ...known };
  return {
    saved,
    known: (idea) => saved[idea] ?? 0,
    onKnown(idea, times) {
      saved[idea] = times;
      calls.push(['known', idea, times]);
    },
  };
}

const helped = (coach) => ({
  coach,
  said: () => coach.line?.key ?? null,
  /** Seconds pass, a tenth at a time. */
  wait(seconds) {
    for (let t = 0; t < seconds - 0.05; t += 0.1) coach.update(0.1);
  },
});

/** The coach alone, with help that goes one step at a time: for the rows of the table. */
export function alone(id, { known = {}, isNew = true, on = level(id), move = null, ideas, resumed = false } = {}) {
  const calls = [];
  let step = 0;
  const callbacks = {
    ...saveFor(known, calls),
    onHelp() {
      step = Math.min(3, step + 1);
      calls.push(['help', step]);
      if (step === 1) return { step, piece: 0 };
      return { step, move: move ?? { from: 0 } };
    },
    onHand: (at) => calls.push(['hand', at]),
  };
  const coach = createCoach(/** @type {any} */ (callbacks), ideas ? { ideas } : {});
  coach.start(on, { resumed, isNew, canHelp: true });
  const sync = (extra = {}) => coach.sync({ canUndo: false, moon: null, open: 1, lifted: false, ...extra });
  sync();
  return {
    ...helped(coach), calls, sync, saved: callbacks.saved,
    /** A move and the end of its picture. */
    turned(made, seenBefore = false, open = 1) {
      sync({ canUndo: true, open });
      step = 0;
      coach.turned(made, seenBefore);
    },
    helps: () => calls.filter(([name]) => name === 'help').map(([, n]) => n),
  };
}

/** A whole level with the real rules. */
export function play(id, { known = {}, isNew = true } = {}) {
  const current = level(id);
  const session = createSession(current);
  const calls = [];
  const seen = new Set([JSON.stringify(session.state)]);
  let lifted = null;
  let pending = null;
  let told = false;
  let coach = null;
  const sync = () => coach.sync({
    canUndo: session.canUndo, moon: current.moon ? session.state.sea : null, open: session.open.length, lifted: lifted !== null,
  });
  const think = () => {
    while (!session.think(50)) { /* to the end */ }
    const stuck = session.hopeless === true;
    if (stuck === told) return;
    told = stuck;
    coach.hopeless(stuck, stuck ? session.because : null);
  };
  function start(move) {
    const made = session.play(move);
    assert.ok(made, `not a move: ${JSON.stringify(move)}`);
    lifted = null;
    const key = JSON.stringify(made.state);
    pending = { made, seenBefore: seen.has(key) };
    seen.add(key);
    sync();
  }
  function land() {
    const { made, seenBefore } = pending;
    pending = null;
    coach.turned(made, seenBefore);
    if (session.solved) coach.freeing(current.animal);
    else think();
  }
  const putBack = () => {
    if (lifted === null) return;
    lifted = null;
    sync();
  };
  const callbacks = {
    ...saveFor(known, calls),
    onHelp() {
      putBack();
      const help = session.help();
      calls.push(['help', 'back' in help ? 'back' : help.step]);
      if ('step' in help && help.step === 3) start(help.move);
      return help;
    },
    onHand: (at) => calls.push(['hand', at]),
  };
  coach = createCoach(/** @type {any} */ (callbacks));
  coach.start(current, { resumed: false, isNew, canHelp: id >= 3 });
  sync();
  return {
    ...helped(coach), calls, session, saved: callbacks.saved,
    lift(hole) {
      lifted = hole;
      sync();
    },
    putBack,
    /** A move by two taps, to the end of its picture. */
    move(move) {
      if ('from' in move) this.lift(move.from);
      start(move);
      land();
    },
    land,
    undo() {
      assert.ok(session.undo());
      sync();
      think();
    },
    /** The animal is out: what the card gets. */
    card() {
      coach.freeing(null);
      return coach.solved({ isNew, last: false, rest: null, earned: null, other: null });
    },
    hands: () => calls.filter(([name]) => name === 'hand').map(([, at]) => at),
  };
}
