// What Pip says about the float (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { float } from '../../../../src/ui/play/ideas/float.js';

const level = {
  pieces: [{ kind: 'float', holes: [[0, 1], [0, 0]] }, { kind: 'wood', holes: [[1, 0], [2, 0]] }],
  lesson: { idea: 'float' },
};
const words = createWords([float]);

test('the level that brings it says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'float');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-float.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-float.win' });
});

test('a level without a float has none of these', () => {
  assert.equal(float.uses({ ...level, pieces: [level.pieces[1]] }), false);
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = float.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});
