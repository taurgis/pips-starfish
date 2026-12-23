/**
 * @file Every position a level can reach, looked at in small pieces of time so that nothing stutters.
 * First all positions are walked, then, back from the won ones, how many moves each still needs.
 * The session, the help and the level tools read it.
 */

import { act, isLost, isWon, keyOf, moves, start } from './rules.js';
import { FOOT } from './shape.js';

/** @typedef {import('../contracts.js').Level} Level */
/** @typedef {import('../contracts.js').State} State */
/** @typedef {import('../contracts.js').Move} Move */

/**
 * One position. `moves[k]` leads to `nodes[next[k]]`; both are null until it has been looked at, and
 * stay empty in a position that is won or lost. `left`: how many moves it still needs, -1 when it
 * cannot be won from here; true only when the study is done.
 * @typedef {{ state: State, moves: Move[] | null, next: number[] | null, left: number }} Node
 */

/** How often the clock is read while marking: a position there costs next to nothing. */
const BATCH = 64;

/**
 * @param {Level} level
 * @param {{ ban?: 'moon'|'pop', foot?: number, cap?: number, now?: () => number }} [options]
 *   `ban`: a kind of move that is left out. `cap`: give up above this many positions.
 */
export function createStudy(level, options = {}) {
  const { ban, foot = FOOT, cap = 60000, now = () => performance.now() } = options;
  /** @type {Node[]} */
  const nodes = [];
  /** @type {Map<string, number>} */
  const index = new Map();
  let done = false;
  let over = false;
  let walked = 0;
  /** @type {{ back: number[][], seen: number, queue: number[], at: number } | null} */
  let marking = null;
  /** Positions from which a search of its own found no way out. @type {Set<number>} */
  const dead = new Set();

  /** The position's number; a new one has to be looked at again. */
  function add(/** @type {State} */ state) {
    const key = keyOf(level, state);
    let i = index.get(key);
    if (i === undefined) {
      i = nodes.length;
      nodes.push({ state, moves: null, next: null, left: -1 });
      index.set(key, i);
      done = false;
      marking = null;
    }
    return i;
  }

  /** Try every move of one position. */
  function expand(/** @type {number} */ i) {
    const node = nodes[i];
    if (node.next) return node;
    /** @type {Move[]} */
    const tried = [];
    /** @type {number[]} */
    const next = [];
    const { state } = node;
    if (!isWon(level, state) && !isLost(level, state)) {
      for (const move of moves(level, state, foot)) {
        if (ban && ban in move) continue;
        tried.push(move);
        next.push(add(act(level, state, move, foot).state));
      }
    }
    node.moves = tried;
    node.next = next;
    return node;
  }

  /** Back from the won positions, one step at a time. True when every position has its number. */
  function mark(/** @type {number} */ end) {
    marking ??= { back: nodes.map(() => []), seen: 0, queue: [], at: 0 };
    const { back, queue } = marking;
    let n = 0;
    while (marking.seen < nodes.length) {
      const i = marking.seen;
      marking.seen += 1;
      const node = nodes[i];
      node.left = -1;
      for (const j of node.next ?? []) back[j].push(i);
      if (isWon(level, node.state)) queue.push(i);
      n += 1;
      if (n % BATCH === 0 && now() >= end) return false;
    }
    while (marking.at < queue.length) {
      const i = queue[marking.at];
      marking.at += 1;
      const node = nodes[i];
      // the won ones come first and need no moves
      if (node.left < 0) node.left = 0;
      for (const j of back[i]) {
        const before = nodes[j];
        if (before.left < 0 && !isWon(level, before.state)) {
          before.left = node.left + 1;
          queue.push(j);
        }
      }
      n += 1;
      if (n % BATCH === 0 && now() >= end) return false;
    }
    marking = null;
    return true;
  }

  /** Work for about `ms`. True when there is nothing left to look at. */
  function run(/** @type {number} */ ms) {
    if (done) return true;
    // stop a little early: the last position that is looked at takes its own time
    const end = now() + ms - Math.min(1, ms / 4);
    while (walked < nodes.length) {
      if (nodes.length > cap) {
        over = true;
        done = true;
        return true;
      }
      expand(walked);
      walked += 1;
      if (now() >= end) return false;
    }
    if (!mark(end)) return false;
    done = true;
    return true;
  }

  /** A shortest way by the numbers of a finished study. */
  function follow(/** @type {number} */ i) {
    /** @type {Move[]} */
    const way = [];
    let node = nodes[i];
    if (node.left < 0) return null;
    while (node.left > 0) {
      const { next, moves: tried } = /** @type {{ next: number[], moves: Move[] }} */ (node);
      const k = next.findIndex((j) => nodes[j].left === node.left - 1);
      way.push(tried[k]);
      node = nodes[next[k]];
    }
    return way;
  }

  /** A shortest way found by looking ahead from here, while the study is not done. */
  function search(/** @type {number} */ from) {
    /** @type {Map<number, { before: number, move: Move } | null>} */
    const came = new Map([[from, null]]);
    const queue = [from];
    for (let q = 0; q < queue.length && queue.length <= cap; q += 1) {
      const i = queue[q];
      if (isWon(level, nodes[i].state)) {
        /** @type {Move[]} */
        const way = [];
        for (let step = came.get(i); step; step = came.get(step.before)) way.unshift(step.move);
        return way;
      }
      const node = expand(i);
      /** @type {number[]} */ (node.next).forEach((j, k) => {
        if (came.has(j)) return;
        came.set(j, { before: i, move: /** @type {Move[]} */ (node.moves)[k] });
        queue.push(j);
      });
    }
    if (queue.length <= cap) for (const i of came.keys()) dead.add(i);
    return null;
  }

  add(start(level, foot));

  return {
    level,
    nodes: /** @type {ReadonlyArray<Node>} */ (nodes),
    get size() { return nodes.length; },
    get done() { return done; },
    /** There are more positions than the cap: whether it can be won stays unknown. */
    get over() { return over; },
    run,
    /**
     * The pieces that will not leave from here: what is left in the positions with the fewest pieces
     * that can still be reached. Null until every position has been looked at.
     */
    stays(/** @type {State} */ state) {
      if (!done || over) return null;
      const queue = [add(state)];
      const seen = new Set(queue);
      let least = Infinity;
      /** @type {number[]} */
      let stay = [];
      for (let q = 0; q < queue.length; q += 1) {
        const node = nodes[queue[q]];
        const here = node.state.pieces.flatMap((pose, i) => (pose ? [i] : []));
        const both = here.filter((i) => stay.includes(i));
        if (here.length < least) [least, stay] = [here.length, here];
        else if (here.length === least && both.length) stay = both;
        for (const j of node.next ?? []) {
          if (seen.has(j)) continue;
          seen.add(j);
          queue.push(j);
        }
      }
      return stay;
    },
    /** A shortest way from here, or null when there is none. It may look ahead for a while. */
    plan(/** @type {State} */ state) {
      const i = add(state);
      return done && !over ? follow(i) : search(i);
    },
    /** It cannot be won from here; null while that is not known. */
    hopeless(/** @type {State} */ state) {
      if (isWon(level, state)) return false;
      if (isLost(level, state)) return true;
      const i = add(state);
      if (done && !over) return nodes[i].left < 0;
      return dead.has(i) ? true : null;
    },
  };
}
