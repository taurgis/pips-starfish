// Walks every position of a level with the rules of the game and with the reference at once.
import assert from 'node:assert/strict';
import * as R from '../../src/core/rules.js';
import * as Ref from '../../docs/reference/rules/rules.mjs';
import { old, oldMove } from './boards.mjs';

/** The reference tells an angle of PI and of -PI apart, though they are one position. */
const oneAngle = (key) => key.replace(/(^|[|;])-126,/g, '$1126,');

const near = (a, b) => Math.abs(a - b) < 2e-3;

function same(level, state, ref, where) {
  assert.deepEqual(state.stars, ref.pins, `${where.text}: starfish`);
  const sea = level.moon ? ['ebb', 'flood'][ref.tide] : level.sea ?? 'flood';
  assert.equal(state.sea, sea, `${where.text}: sea`);
  assert.deepEqual(state.air, ref.air, `${where.text}: bubbles`);
  assert.deepEqual([...state.asleep].sort(), ref.asleep.map((i) => ref.pins[i]).sort(), `${where.text}: asleep`);
  state.pieces.forEach((pose, i) => {
    const other = ref.planks[i];
    assert.equal(!pose, !other, `${where.text}: piece ${i} there or gone`);
    if (pose) assert.ok(pose.every((v, k) => near(v, other[k])), `${where.text}: piece ${i} at ${pose} and ${other}`);
  });
}

/** @returns {number} the number of positions */
export function compare(level, name) {
  const lv = old(level);
  const first = R.start(level);
  const at = { text: `${name} at the start` };
  same(level, first, Ref.start(lv), at);
  const seen = new Set([R.keyOf(level, first)]);
  const theirs = new Set([oneAngle(Ref.key(Ref.start(lv)))]);
  const queue = [[first, Ref.start(lv)]];
  for (let q = 0; q < queue.length; q += 1) {
    const [state, ref] = queue[q];
    if (R.isWon(level, state)) continue;
    const where = { text: `${name}, position ${q}` };
    const open = level.holes.map((_, h) => h).filter((h) => R.isOpen(level, state, h));
    assert.deepEqual(open, level.holes.map((_, h) => h).filter((h) => Ref.open(lv, ref, h)), `${where.text}: open holes`);
    const list = R.moves(level, state);
    assert.deepEqual(list.map((m) => oldMove(ref, m)), [...Ref.moves(lv, ref)], `${where.text}: moves`);
    for (const move of list) {
      const turn = R.act(level, state, move);
      const other = Ref.act(lv, ref, oldMove(ref, move));
      same(level, turn.state, other.state, where);
      assert.deepEqual(turn.freed.map((f) => f.piece), other.freed, `${where.text}: freed`);
      assert.deepEqual([...turn.woken].sort(), other.woken.map((i) => other.state.pins[i]).sort(), `${where.text}: woken`);
      assert.equal(turn.won, Ref.won(other.state), `${where.text}: won`);
      theirs.add(oneAngle(Ref.key(other.state)));
      const key = R.keyOf(level, turn.state);
      if (!seen.has(key)) {
        seen.add(key);
        queue.push([turn.state, other.state]);
      }
    }
  }
  assert.equal(seen.size, theirs.size, `${name}: number of positions`);
  return seen.size;
}
