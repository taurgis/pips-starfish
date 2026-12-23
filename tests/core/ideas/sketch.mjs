// For the test of an idea's rule: walks every position of random boards with the rules of the game and
// with the sketch rules of the level research (docs/reference/level-variety/tools/rules.mjs) at once.
import assert from 'node:assert/strict';
import * as R from '../../../src/core/rules.js';
import { where } from '../../../src/core/shape.js';
import * as Sketch from '../../../docs/reference/level-variety/tools/rules.mjs';

/** From the form of src/contracts.js to the one of the sketch rules. */
function sketch(level) {
  const planks = level.pieces.map((p) => {
    const shared = { kind: p.kind === 'float' ? 'buoy' : p.kind, holes: p.holes, air: p.air };
    if (!p.body) return { ...shared, a: p.holes[0], b: p.holes[p.holes.length - 1] };
    const { line } = p.body;
    return line.length === 1
      ? { ...shared, shape: 'wheel', a: line[0], b: line[0] }
      : { ...shared, shape: 'hook', a: line[0], c: line[1], b: line[2] };
  });
  const moon = level.moon && { tide: true, at: level.sea === 'ebb' ? 0 : 1 };
  return {
    holes: level.holes, pins: level.stars, planks, ...moon,
    ...(level.current && { flow: level.current === 'right' ? 0 : Math.PI }),
    ...(level.asleep && { asleep: level.asleep }),
    ...(level.bell && { bell: level.bell }),
    ...(level.lamp !== undefined && { keep: [level.lamp] }),
    ...(level.crab !== undefined && { block: level.crab }),
    ...(level.anemones && { anemone: level.anemones }),
  };
}

const theirMove = (s, m) => {
  if (m.moon) return { tide: true };
  return m.pop !== undefined ? m : { pin: s.pins.indexOf(m.from), hole: m.to };
};

function same(level, lv, state, other, text) {
  assert.deepEqual(state.stars, other.pins, `${text}: starfish`);
  assert.equal(state.more?.crab ?? -1, other.crab, `${text}: crab`);
  if (level.bell) assert.equal(state.more.bell, other.rung, `${text}: bell`);
  assert.deepEqual([...state.asleep].sort(), other.asleep.map((i) => other.pins[i]).sort(), `${text}: asleep`);
  state.pieces.forEach((pose, i) => {
    assert.equal(!pose, !other.planks[i], `${text}: piece ${i} there or gone`);
    if (!pose) return;
    for (const hole of level.pieces[i].holes) {
      const mine = where(level.pieces[i], pose, hole);
      const theirs = Sketch.where(lv.planks[i], other.planks[i], hole);
      assert.ok(Math.hypot(mine[0] - theirs[0], mine[1] - theirs[1]) < 5e-3, `${text}: piece ${i} at ${mine} and ${theirs}`);
    }
  });
}

/**
 * Every position of one level (up to `most`) gives the same moves, the same positions and the same
 * end in both sets of rules. @returns {number} the positions seen
 */
export function compare(level, name, most = 600) {
  const lv = sketch(level);
  const first = [R.start(level), Sketch.start(lv)];
  same(level, lv, ...first, `${name} at the start`);
  const seen = new Set([R.keyOf(level, first[0])]);
  const queue = [first];
  for (let q = 0; q < queue.length && q < most; q += 1) {
    const [state, other] = queue[q];
    assert.equal(R.isWon(level, state), Sketch.won(lv, other), `${name}, position ${q}: won`);
    if (R.isWon(level, state)) continue;
    const list = R.moves(level, state);
    assert.deepEqual(list.map((m) => theirMove(other, m)), Sketch.moves(lv, other), `${name}, position ${q}: moves`);
    for (const move of list) {
      const turn = R.act(level, state, move);
      const theirs = Sketch.act(lv, other, theirMove(other, move));
      same(level, lv, turn.state, theirs.state, `${name}, position ${q}, ${JSON.stringify(move)}`);
      const key = R.keyOf(level, turn.state);
      if (!seen.has(key)) {
        seen.add(key);
        queue.push([turn.state, theirs.state]);
      }
    }
  }
  return seen.size;
}
