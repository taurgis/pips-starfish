import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIRST } from '../../docs/reference/rules/levels.mjs';
import * as R from '../../src/core/rules.js';
import { distance, where, wrap } from '../../src/core/shape.js';

/** A small level: holes by number, one starfish in each hole of `stars`. */
const make = (holes, stars, pieces, more) => ({ id: 1, holes, stars, pieces, ...more });
const wood = (...holes) => ({ kind: 'wood', holes });
const iron = (...holes) => ({ kind: 'iron', holes });
const far = [[2, -2.5], [-2, 2.5]];
/** Where the last hole of a piece is, rounded. */
const end = (level, state, i = 0) => where(level.pieces[i], state.pieces[i], level.pieces[i].holes.at(-1))
  .map((v) => Math.round(v * 100) / 100 + 0);

test('wood points up under water and hangs in the air, iron always hangs', () => {
  const holes = [[0, 0], [1, 0], ...far];
  const float = make(holes, [0], [wood([0, 0], [1, 0])], { moon: true });
  assert.deepEqual(end(float, R.start(float)), [0, 1]);
  assert.deepEqual(end(float, R.act(float, R.start(float), { moon: true }).state), [0, -1]);
  const sinks = make(holes, [0], [iron([0, 0], [1, 0])], { moon: true });
  assert.deepEqual(end(sinks, R.start(sinks)), [0, -1]);
});

test('exactly upside down it turns against the clock', () => {
  const level = make([[0, 0], [0, -1], ...far], [0], [wood([0, 0], [0, -1])]);
  const turn = R.act(level, { ...R.start({ ...level, sea: 'ebb' }), sea: 'ebb' }, { moon: true });
  assert.equal(turn.swings[0].by, Math.PI);
});

test('a starfish in its path stops a piece, and the swing says which', () => {
  // the piece hangs left of its starfish and wants up; another one sits above on the way
  const level = make([[0, 0], [1, 1], ...far], [0, 1], [wood([0, 0], [1, 0])], { moon: true, sea: 'ebb' });
  const turn = R.act(level, { ...R.start(level), pieces: [[0, 0, 0]] }, { moon: true });
  const [swing] = turn.swings;
  assert.equal(swing.hits, 1);
  assert.ok(swing.by > 0 && swing.by < Math.PI / 2);
  assert.ok(Math.abs(distance([1, 1], level.pieces[0], turn.state.pieces[0]) - 0.2) < 1e-3);
  const thicker = R.act(level, { ...R.start(level), pieces: [[0, 0, 0]] }, { moon: true }, 0.25);
  assert.ok(thicker.swings[0].by < swing.by, 'a thicker foot stops it sooner');
});

test('a piece without a starfish leaves: wood up and iron down, and all of it sinks at ebb', () => {
  const level = make([[0, 0], [2, 2], [-2, 1], [1, -2]], [0, 1], [wood([0, 0], [0, 1]), iron([2, 2], [1, 2])], { moon: true });
  const first = R.act(level, R.start(level), { from: 0, to: 2 });
  assert.deepEqual(first.freed, [{ piece: 0, to: 'up' }]);
  assert.equal(first.state.pieces[0], null);
  assert.equal(first.won, false);
  const last = R.act(level, first.state, { from: 1, to: 3 });
  assert.deepEqual(last.freed, [{ piece: 1, to: 'down' }]);
  assert.equal(last.won, true);
  const dry = R.act(level, R.act(level, R.start(level), { moon: true }).state, { from: 0, to: 2 });
  assert.deepEqual(dry.freed, [{ piece: 0, to: 'down' }]);
});

test('a piece over a hole keeps it closed, but not where its own hole is', () => {
  const level = make([[-1, 0], [0, 0], [1, 0], [0, 2]], [0], [wood([-1, 0], [0, 0], [1, 0])], { moon: true, sea: 'ebb' });
  const state = { stars: [0], pieces: [[0, -1, 0]], sea: 'ebb', air: [false], asleep: [] };
  assert.equal(R.coveredBy(level, state, 1), null, 'its own hole is there');
  assert.equal(R.isOpen(level, state, 2), true);
  const shifted = { ...state, pieces: [[0, -1, 0.3]] };
  assert.equal(R.coveredBy(level, shifted, 1), 0);
  assert.equal(R.isOpen(level, shifted, 1), false);
  assert.equal(R.isOpen(level, state, 0), false, 'a starfish is in it');
  assert.equal(R.isOpen(level, state, 3), true);
});

test('the moves name holes, and the moon is a move only where there is one', () => {
  const [one, , , four] = FIRST;
  assert.deepEqual(R.moves(one, R.start(one)).filter((m) => m.moon), []);
  assert.equal(R.moves(four, R.start(four)).filter((m) => m.moon).length, 1);
  for (const move of R.moves(one, R.start(one))) assert.ok(one.stars.includes(move.from));
});

test('two starfish that change places give the same position', () => {
  const state = R.start(FIRST[0]);
  assert.equal(R.keyOf(FIRST[0], state), R.keyOf(FIRST[0], { ...state, stars: [...state.stars].reverse() }));
  assert.notEqual(R.keyOf(FIRST[0], state), R.keyOf(FIRST[0], { ...state, sea: 'ebb' }));
});

test('a state is never changed, and the turn keeps the one before', () => {
  const level = FIRST[5];
  const state = R.start(level);
  const copy = JSON.stringify(state);
  for (const move of R.moves(level, state)) assert.equal(R.act(level, state, move).before, state);
  assert.equal(JSON.stringify(state), copy);
});

test('wrap gives an angle between -PI and PI', () => {
  for (const [angle, expected] of [[0, 0], [2 * Math.PI, 0], [3 * Math.PI / 2, -Math.PI / 2], [-3 * Math.PI / 2, Math.PI / 2]]) {
    assert.ok(Math.abs(wrap(angle) - expected) < 1e-12);
  }
});
