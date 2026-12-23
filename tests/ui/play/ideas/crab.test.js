// What Pip says about the hermit crab (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { crab } from '../../../../src/ui/play/ideas/crab.js';

const level = {
  id: 91, place: 'grotto', holes: [[-1, 0], [1, 0], [0, -2], [0, 2]], stars: [0, 1],
  pieces: [{ kind: 'wood', holes: [[-1, 0], [0, 0], [1, 0]] }], crab: 3, lesson: { idea: 'crab' },
  window: [0, 0, 1], animal: 'moray', role: 'show', dots: 1, plan: [],
};
const words = createWords([crab]);

test('the level that brings her says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'crab');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-crab.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-crab.win' });
});

test('her walk needs no words of its own after a move', () => {
  const session = createSession(level);
  const turn = session.play({ from: 0, to: 2 });
  assert.equal(words.remark(level, turn), null);
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = crab.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});
