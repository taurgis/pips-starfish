/**
 * @file A level that was left half way goes on where it was: in memory as it was
 * left, and in the save as the moves that were made, so that it is still there,
 * Step back and all, after the page was closed, dropped or reloaded. The save
 * holds the last one only, as in Pip's Burrow.
 */

import { createVisit } from '../core/feats.js';
import { keyOf } from '../core/rules.js';
import { createSession } from '../core/session.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').Move} Move */
/** @typedef {import('../contracts.js').Halfway} Halfway */
/** A level on the screen: its session, what counts for a treasure, the positions it has had, and
 *  whether it was already called hopeless. */
/** @typedef {{ session: import('../contracts.js').Session, visit: ReturnType<typeof createVisit>,
 *              seen: Set<string>, stuck: boolean }} Play */

/** A level at its start. @param {Level} level @param {boolean} replay @returns {Play} */
function newPlay(level, replay) {
  const session = createSession(level);
  return { session, visit: createVisit(level, { replay }), seen: new Set([JSON.stringify(session.state)]), stuck: false };
}

/** A short mark of a text (FNV-1a). */
function mark(/** @type {string} */ text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** The mark of the board, so that moves made on another one are not made again on it. */
export const markOf = (/** @type {Level} */ level) => mark(JSON.stringify(level));

/** Make one kept move again. @param {Play} play @param {Move|'again'} move @returns {boolean} it could be made */
function redo({ session, visit, seen }, move) {
  if (move === 'again') {
    if (!session.again()) return false;
    visit.again();
    return true;
  }
  const turn = session.play(move);
  if (!turn) return false;
  visit.turned(turn);
  seen.add(JSON.stringify(turn.state));
  return true;
}

/** The kept level made again, or null when it was played on another board, or the moves cannot be
 *  made or now lead elsewhere. @param {Halfway|null} halfway @param {Level} level @param {boolean} replay */
function restored(halfway, level, replay) {
  if (halfway?.level !== level.id || halfway.of !== markOf(level)) return null;
  const play = newPlay(level, replay);
  if (!halfway.moves.every((move) => redo(play, move)) || play.session.solved) return null;
  if (halfway.at && halfway.at !== mark(keyOf(level, play.session.state))) return null;
  play.visit.restore(halfway.seen);
  play.stuck = halfway.stuck;
  return play;
}

/**
 * @param {{ get(): Halfway | null, set(halfway: Halfway | null): void }} store the save's `halfway`
 */
export function createKept(store) {
  /** The levels that were left since the page was opened. @type {Map<number, Play>} */
  const left = new Map();

  /** Nothing of this level is kept any more. @param {number} id */
  function done(id) {
    left.delete(id);
    if (store.get()?.level === id) store.set(null);
  }

  return {
    /** A level as it is to be opened. @param {Level} level @param {boolean} replay it was solved before */
    open(level, replay) {
      const found = left.get(level.id) ?? restored(store.get(), level, replay);
      return { play: found ?? newPlay(level, replay), resumed: Boolean(found) };
    },
    /** A level is left. @param {Play} play @param {boolean} solved */
    leave(play, solved) {
      const { session } = play;
      if (!solved && (session.turns > 0 || session.helped > 0)) left.set(session.level.id, play);
      else left.delete(session.level.id);
    },
    /**
     * After every change of an open level: store what a reload must not lose. The move that solves it
     * is not stored: until the solving itself is (`done`), the level comes back one move before it.
     * @param {Play} play
     */
    note({ session, visit, stuck }) {
      const { level } = session;
      if (session.solved) return;
      if (!session.canUndo) return done(level.id);
      const at = mark(keyOf(level, session.state));
      store.set({ level: level.id, of: markOf(level), at, moves: [...session.moves], stuck, seen: visit.seen() });
    },
    done,
    clear() {
      left.clear();
    },
  };
}
