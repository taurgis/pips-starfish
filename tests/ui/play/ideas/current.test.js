// What Pip says about the current (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { current } from '../../../../src/ui/play/ideas/current.js';

const level = { ...EXAMPLES.find((one) => one.example === 'current'), lesson: { idea: 'current' } };
const words = createWords([current]);

test('the level that brings it says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'current');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-current.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-current.win' });
});

test('he says so again when a plank is carried off, and not after another move', () => {
  const session = createSession(level);
  const said = level.plan.map((move) => {
    const turn = session.play(move);
    return { carried: turn.freed.some(({ to }) => to === 'left' || to === 'right'), remark: words.remark(level, turn)?.words.key };
  });
  assert.equal(said.filter((one) => one.carried).length, 1);
  for (const { carried, remark } of said) assert.equal(remark === 'pip-current.win', carried);
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = current.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});
