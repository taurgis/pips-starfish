// What Pip says about the anemone (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { anemone } from '../../../../src/ui/play/ideas/anemone.js';

const level = {
  holes: [[0, 0], [1, 0], [2, 1], [2, -1]], stars: [0, 1], pieces: [{ kind: 'iron', holes: [[0, 0], [1, 0]] }],
  moon: true, anemones: [1], lesson: { idea: 'anemone' },
};
const words = createWords([anemone]);

test('the level that brings her says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'anemone');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-anemone.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-anemone.win' });
});

test('he says who holds her when the sea goes out over a starfish, and at a tap on her', () => {
  const session = createSession(level);
  assert.equal(words.remark(level, session.play({ moon: true })).words.key, 'pip-anemone.holds');
  assert.notEqual(words.remark(level, session.play({ moon: true }))?.words.key, 'pip-anemone.holds');
  assert.deepEqual(words.refused(level, 'held'), { key: 'pip-anemone.holds' });
  assert.deepEqual(words.refused(level, 'covered'), { key: 'coach.refused.covered' });
});

test('an empty one closing is not worth her line', () => {
  const empty = { ...level, anemones: [2] };
  const turn = createSession(empty).play({ moon: true });
  assert.equal(words.remark(empty, turn).words.key, 'coach.while.ebb');
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = anemone.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});
