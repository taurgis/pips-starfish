/**
 * @file What the positions of a level say about it: how far from the start each
 * one is, what a simulated child does with them, and why one gets stuck. All of
 * it reads a finished study of src/core/solver.js.
 */
import { coveredBy, isOpen } from '../../src/core/rules.js';
import { createStudy } from '../../src/core/solver.js';
import { where } from '../../src/core/shape.js';
import { ALMOST, CHILD, MAX_POSITIONS } from './limits.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').State} State */
/** @typedef {ReturnType<typeof createStudy>} Study */

/** All positions of a level at once. `over`: there are too many. */
export function studyOf(/** @type {Level} */ level, /** @type {{ foot?: number, cap?: number }} */ options = {}) {
  const study = createStudy(level, { cap: MAX_POSITIONS, ...options });
  study.run(Infinity);
  return study;
}

/** How many moves each position is from the start, at least. */
export function depths(/** @type {Study} */ study) {
  const depth = new Array(study.size).fill(-1);
  depth[0] = 0;
  const queue = [0];
  for (let q = 0; q < queue.length; q += 1) {
    const i = queue[q];
    for (const j of study.nodes[i].next ?? []) {
      if (depth[j] >= 0) continue;
      depth[j] = depth[i] + 1;
      queue.push(j);
    }
  }
  return depth;
}

const piecesIn = (/** @type {State} */ state) => state.pieces.filter(Boolean).length;

/** The moves that lead elsewhere, with what they are. */
const ways = (/** @type {Study} */ study, /** @type {number} */ i) => {
  const { moves, next } = study.nodes[i];
  return (next ?? []).flatMap((j, k) => (j === i ? [] : [{ to: j, move: /** @type {any} */ (moves)[k] }]));
};

/** The moves that free a piece, or all when there is none. */
function freeing(/** @type {Study} */ study, /** @type {number} */ i) {
  const all = ways(study, i);
  const good = all.filter((way) => piecesIn(study.nodes[way.to].state) < piecesIn(study.nodes[i].state));
  return { all, good };
}

/**
 * The simulated child: it frees a piece when it can, mostly, else tries
 * something it has not tried here, and steps back when it is told it is stuck.
 * `turns`: its moves on average. `tail`: the share of children that need more
 * than `CHILD.turns` or give up.
 * @param {Study} study
 */
export function simulatedChild(study, { runs = CHILD.runs, seed = CHILD.seed } = {}) {
  const { nodes } = study;
  let r = seed;
  const R = () => {
    r = (r * 48271) % 2147483647;
    return r / 2147483647;
  };
  let turns = 0;
  let stuck = 0;
  let late = 0;
  let gaveUp = 0;
  for (let k = 0; k < runs; k += 1) {
    let at = 0;
    /** @type {Map<number, Set<number>>} */
    const tried = new Map();
    let n = 0;
    for (; n < CHILD.giveUp && nodes[at].left !== 0; n += 1) {
      let seen = tried.get(at);
      if (!seen) tried.set(at, (seen = new Set()));
      const { all, good } = freeing(study, at);
      let list = all.filter((way) => !seen.has(way.to));
      if (!list.length) list = all.filter((way) => nodes[way.to].left >= 0);
      if (!list.length) break;
      const free = list.filter((way) => good.some((g) => g.to === way.to));
      const from = free.length && R() < 0.85 ? free : list;
      const next = from[Math.floor(R() * from.length)].to;
      seen.add(next);
      if (nodes[next].left < 0) stuck += 1;
      else at = next;
    }
    turns += n;
    const solved = nodes[at].left === 0;
    if (!solved) gaveUp += 1;
    if (!solved || n > CHILD.turns) late += 1;
  }
  return { turns: turns / runs, stuck: stuck / runs, tail: late / runs, gaveUp: gaveUp / runs };
}

/**
 * The rule of thumb: free a piece when you can, else tap the moon, else try
 * something new. No step back. The share of games it wins.
 */
export function ruleOfThumb(/** @type {Study} */ study, { runs = CHILD.runs, seed = CHILD.seed } = {}) {
  const { nodes } = study;
  let r = seed * 31 + 1;
  const R = () => {
    r = (r * 48271) % 2147483647;
    return r / 2147483647;
  };
  const length = Math.max(0, nodes[0].left);
  let wins = 0;
  for (let k = 0; k < runs; k += 1) {
    let at = 0;
    const been = new Set([0]);
    for (let n = 0; n < length * 3 + 8; n += 1) {
      if (nodes[at].left === 0) break;
      const { all, good } = freeing(study, at);
      let list = good.length ? good : all;
      if (!good.length) {
        const fresh = list.filter((way) => !been.has(way.to));
        if (fresh.length) list = fresh;
        const moon = list.filter((way) => 'moon' in way.move);
        if (moon.length && R() < 0.5) list = moon;
      }
      if (!list.length) break;
      at = list[Math.floor(R() * list.length)].to;
      been.add(at);
      if (nodes[at].left < 0) break;
    }
    if (nodes[at].left === 0) wins += 1;
  }
  return wins / runs;
}

/** Sly: whoever always frees a piece when that is possible can never win. */
export function isSly(/** @type {Study} */ study) {
  const seen = new Set([0]);
  for (const i of seen) {
    if (study.nodes[i].left === 0) return false;
    const { all, good } = freeing(study, i);
    for (const way of good.length ? good : all) if (study.nodes[way.to].left >= 0) seen.add(way.to);
  }
  return true;
}

/** A free hole that a piece closes although one of its own holes is nearly there. */
export function almostOpen(/** @type {Level} */ level, /** @type {State} */ state) {
  return level.holes.findIndex((q, h) => !state.stars.includes(h) && coveredBy(level, state, h) !== null
    && state.pieces.some((pose, i) => pose && level.pieces[i].holes.some((own) => {
      const at = where(level.pieces[i], pose, own);
      const d = Math.hypot(at[0] - q[0], at[1] - q[1]);
      return d > ALMOST.exact && d < ALMOST.near;
    })));
}

/**
 * Why a child gets stuck here: the causes of more than a fifth of the moves
 * that lead from a position with a way out to one without.
 * @param {Level} level @param {Study} study
 * @param {((state: State) => string | null)[]} own what the ideas of the level see in a dead position
 */
export function causesOf(level, study, own) {
  /** @type {Map<number, string>} */
  const cause = new Map();
  /** @type {Record<string, number>} */
  const count = {};
  let total = 0;
  study.nodes.forEach((node, i) => {
    if (node.left < 0) return;
    for (const way of ways(study, i)) {
      if (study.nodes[way.to].left >= 0) continue;
      let why = cause.get(way.to);
      if (!why) {
        const { state } = study.nodes[way.to];
        const theirs = own.reduce((found, ask) => found ?? ask(state), /** @type {string|null} */ (null));
        why = theirs ?? (level.holes.some((_, h) => isOpen(level, state, h)) ? 'knot' : 'covered');
        cause.set(way.to, why);
      }
      count[why] = (count[why] ?? 0) + 1;
      total += 1;
    }
  });
  return Object.keys(count).filter((why) => count[why] / total > 0.2).sort().join('+') || 'none';
}
