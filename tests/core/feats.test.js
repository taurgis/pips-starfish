import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import { PLAIN as FIRST } from '../helpers/plain-levels.mjs';
import { createSession } from '../../src/core/session.js';
import { FEATS, createVisit, earn } from '../../src/core/feats.js';

/** A visit that plays these moves; 'back' and 'again' are taps on those buttons. */
function play(level, moves, { visit = createVisit(level), session = createSession(level) } = {}) {
  for (const move of moves) {
    if (move === 'back') {
      session.undo();
      visit.back();
    } else if (move === 'again') {
      session.again();
      visit.again();
    } else {
      const turn = session.play(move);
      assert.ok(turn, JSON.stringify(move));
      visit.turned(turn);
    }
  }
  return { visit, session };
}
const moments = (level, moves) => play(level, moves).visit.moments();
/** A level of the reference as a thinking level. */
const hard = (level, dots = 3) => ({ ...level, dots });

test('an easy level gives nothing', () => {
  for (const level of [FIRST[0], FIRST[3]]) assert.deepEqual(moments(level, level.plan), []);
});

test('nothing before it is solved', () => {
  const level = hard(FIRST[8]);
  assert.deepEqual(moments(level, level.plan.slice(0, -1)), []);
});

test('the plan of a hard level with one moon: shortest, one tap, straight', () => {
  const level = hard(FIRST[8]);
  assert.deepEqual(moments(level, level.plan), ['shortest', 'moon', 'straight']);
});

test('a step back spoils straight, the fewest moves and the one tap', () => {
  const level = hard(FIRST[8]);
  assert.deepEqual(moments(level, [level.plan[0], 'back', ...level.plan]), ['moon']);
  assert.deepEqual(moments(level, [level.plan[0], 'again', ...level.plan]), ['moon']);
  const taps = [{ moon: true }, 'back', ...level.plan];
  assert.deepEqual(moments(level, taps), []);
});

test('help spoils what has to be done alone', () => {
  const level = hard(FIRST[8]);
  const { visit } = play(level, level.plan);
  visit.helped(1);
  assert.deepEqual(visit.moments(), []);
});

test('four pieces and no move of Pip', () => {
  const level = hard(FIRST[9], 2);
  const { visit } = play(level, level.plan);
  assert.ok(visit.moments().includes('crowd'));
  visit.helped(2);
  assert.deepEqual(visit.moments(), ['crowd']);
  visit.helped(3);
  assert.deepEqual(visit.moments(), []);
});

test('a sleeper woken', () => {
  const level = hard(EXAMPLES[0], 2);
  assert.ok(moments(level, level.plan).includes('wake'));
});

test('two pieces leaving in one move', () => {
  const level = {
    id: 1,
    dots: 2,
    holes: [[0, 0], [-1, 0], [1, 0], [2, 2], [2, -2]],
    stars: [0, 1, 2],
    pieces: [{ kind: 'wood', holes: [[0, 0], [-1, 0]] }, { kind: 'wood', holes: [[0, 0], [1, 0]] }],
    plan: [{ from: 1, to: 3 }, { from: 2, to: 4 }, { from: 0, to: 1 }],
  };
  assert.deepEqual(moments(level, level.plan), ['double', 'straight']);
});

test('another order than in the plan', () => {
  const level = {
    id: 1,
    dots: 2,
    holes: [[-1, 0], [1, 0], [-1, -2], [1, -2]],
    stars: [0, 1],
    pieces: [{ kind: 'wood', holes: [[-1, 0], [-1, 1]] }, { kind: 'wood', holes: [[1, 0], [1, 1]] }],
    plan: [{ from: 0, to: 2 }, { from: 1, to: 3 }],
  };
  assert.deepEqual(moments(level, level.plan), ['straight']);
  assert.deepEqual(moments(level, [{ from: 1, to: 3 }, { from: 0, to: 2 }]), ['own', 'straight']);
});

test('solved after it was hopeless three times', () => {
  const level = hard(FIRST[2], 2);
  const { visit, session } = play(level, []);
  visit.stuck();
  visit.stuck();
  play(level, level.plan.slice(0, 1), { visit, session });
  visit.stuck();
  play(level, level.plan.slice(1), { visit, session });
  assert.ok(visit.moments().includes('onward'));
});

test('a level that was solved before counts for nothing', () => {
  const level = hard(FIRST[8]);
  const visit = createVisit(level, { replay: true });
  play(level, level.plan, { visit });
  assert.deepEqual(visit.moments(), []);
});

test('one thing at a time: a finished part first, then a moment that is new', () => {
  assert.deepEqual(earn({ part: 2, moments: ['own'], feats: [] }), { part: 2 });
  assert.deepEqual(earn({ part: null, moments: ['own', 'moon'], feats: ['own'] }), { feat: 'moon' });
  assert.equal(earn({ part: null, moments: ['own'], feats: ['own'] }), null);
  assert.equal(earn({ part: null, moments: [], feats: [] }), null);
  assert.equal(FEATS.length, 8);
});
