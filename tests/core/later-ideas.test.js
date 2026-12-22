// The hooks of RuleIdea against the sketch rules of every idea (docs/architecture.md section 3).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as R from '../../src/core/rules.js';
import { where } from '../../src/core/shape.js';
import * as Sketch from '../../docs/reference/level-variety/tools/rules.mjs';
import { addTrials } from './later-ideas.mjs';
import { board, random } from './boards.mjs';

addTrials();

const spot = (next) => [Math.floor(next() * 5) - 2, Math.floor(next() * 6) - 2.5];

/** A random board with the things of the later ideas on it. */
function later(seed) {
  const level = board(seed, { most: 3 });
  const next = random(seed + 7919);
  const int = (n) => Math.floor(next() * n);
  const free = level.holes.map((_, h) => h).filter((h) => !level.stars.includes(h));
  if (next() < 0.3) level.bell = spot(next);
  if (next() < 0.25) level.lamp = int(level.pieces.length);
  if (next() < 0.3) level.crab = free[0];
  if (next() < 0.25) {
    level.moon = true;
    level.anemones = [int(level.holes.length)];
  }
  const piece = level.pieces[int(level.pieces.length)];
  const shape = next();
  const [a] = piece.holes;
  if (shape < 0.2) {
    piece.kind = 'float';
    delete piece.air; // a bubble is for iron
  }
  if (shape >= 0.2 && shape < 0.35) {
    // a hook: two arms from the corner, which is its first hole
    const c = [Math.max(-1, Math.min(1, a[0])), Math.max(-1.5, Math.min(1.5, a[1]))];
    const p = [c[0] + (next() < 0.5 ? 1 : -1), c[1]];
    const q = [c[0], c[1] + (next() < 0.5 ? 1 : -1)];
    piece.holes = [c, p, q];
    piece.body = { line: [p, c, q] };
  } else if (shape >= 0.35 && shape < 0.45) {
    const c = [Math.max(-1, Math.min(1, a[0])), Math.max(-1.5, Math.min(1.5, a[1]))];
    piece.holes = [c, [c[0] + 1, c[1]], [c[0] - 1, c[1]], [c[0], c[1] + 1], [c[0], c[1] - 1]];
    piece.body = { line: [c], r: Sketch.WHEEL + Sketch.HW };
  }
  // the holes under the starfish have moved with a new shape
  level.stars.forEach((hole) => {
    if (!level.pieces.some((other) => other.holes.some((x) => x[0] === level.holes[hole][0] && x[1] === level.holes[hole][1]))) {
      level.stars = level.stars.filter((h) => h !== hole);
    }
  });
  if (level.asleep) level.asleep = level.asleep.filter((i) => i < level.stars.length);
  return level;
}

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

test('the hooks give the answers of the sketch for every idea', () => {
  const count = process.env.CI || process.env.PIP_ALL ? 1500 : 250;
  const used = new Set();
  for (let seed = 1; seed <= count; seed += 1) {
    const level = later(seed);
    const lv = sketch(level);
    const first = [R.start(level), Sketch.start(lv)];
    same(level, lv, ...first, `board ${seed} at the start`);
    const seen = new Set([R.keyOf(level, first[0])]);
    const queue = [first];
    // the first few hundred positions of each board are enough here
    for (let q = 0; q < queue.length && q < 300; q += 1) {
      const [state, other] = queue[q];
      assert.equal(R.isWon(level, state), Sketch.won(lv, other), `board ${seed}, position ${q}: won`);
      if (R.isWon(level, state)) continue;
      const list = R.moves(level, state);
      assert.deepEqual(list.map((m) => theirMove(other, m)), Sketch.moves(lv, other), `board ${seed}, position ${q}: moves`);
      for (const move of list) {
        const turn = R.act(level, state, move);
        const theirs = Sketch.act(lv, other, theirMove(other, move));
        same(level, lv, turn.state, theirs.state, `board ${seed}, position ${q}, ${JSON.stringify(move)}`);
        const key = R.keyOf(level, turn.state);
        if (!seen.has(key)) {
          seen.add(key);
          queue.push([turn.state, theirs.state]);
        }
      }
    }
    for (const key of ['bell', 'lamp', 'crab', 'anemones', 'current', 'asleep']) if (level[key] !== undefined) used.add(key);
    for (const piece of level.pieces) used.add(piece.body ? `body ${piece.body.line.length}` : piece.kind);
  }
  assert.equal(used.size, 11, `every idea was on some board: ${[...used]}`);
});
