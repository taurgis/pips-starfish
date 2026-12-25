// What Pip says about the guard (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { guard } from '../../../../src/ui/play/ideas/guard.js';
import { LOCALES } from '../../../../src/i18n/locale-list.js';

const level = {
  holes: [[-1, 1], [-1, -1], [0, -1], [1, -1], [2, 2]],
  stars: [0, 2],
  pieces: [
    { kind: 'wood', holes: [[-1, -1], [0, -1], [1, -1]] },
    { kind: 'wood', holes: [[-1, 1], [0, 1], [1, 1]] },
  ],
  guard: { piece: 0, hole: 2 },
};
const words = createWords([guard]);

test('help is never counted for her: the level keeps its own lesson', () => {
  assert.equal(words.ideaOf(level), 'cover');
  assert.equal(words.ideaOf({ ...level, moon: true }), 'moon');
});

test('a tap on her before her turn says that she waits, and only a tap on her', () => {
  assert.deepEqual(words.refused(level, 'held', { star: 2 }), { key: 'pip-guard.holds' });
  assert.deepEqual(words.refused(level, 'held', { star: 0 }), { key: 'coach.refused.held' });
  assert.deepEqual(words.refused(level, 'covered', { piece: 0 }), { key: 'coach.refused.covered' });
});

test('when the last other piece has gone, he says that she may go too, once for that move', () => {
  const session = createSession(level);
  const remark = words.remark(level, session.play({ from: 0, to: 4 }));
  assert.equal(remark.words.key, 'pip-guard.now');
  assert.equal(remark.counts, true);
  assert.notEqual(words.remark(level, session.play({ from: 2, to: 0 }))?.words.key, 'pip-guard.now');
});

test('every language has both lines, short ones', () => {
  assert.deepEqual(Object.keys(guard.messages).sort(), LOCALES.map((locale) => locale.id).sort());
  for (const lines of Object.values(guard.messages)) assert.deepEqual(Object.keys(lines), ['holds', 'now']);
  for (const line of Object.values(guard.messages.nl)) assert.ok(line.split(' ').length <= 12, line);
});
