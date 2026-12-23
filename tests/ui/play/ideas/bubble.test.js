// What Pip says about the bubble (docs/onboarding.md section 5).
import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAMPLES } from '../../../../docs/reference/rules/levels.mjs';
import { createSession } from '../../../../src/core/session.js';
import { createWords } from '../../../../src/ui/play/coach-words.js';
import { bubble } from '../../../../src/ui/play/ideas/bubble.js';

const level = { ...EXAMPLES.find((one) => one.example === 'bubble'), lesson: { idea: 'bubble' } };
const words = createWords([bubble]);

test('the level that brings it says so at the start and on the card', () => {
  assert.equal(words.ideaOf(level), 'bubble');
  assert.deepEqual(words.lesson(level, 'say'), { key: 'pip-bubble.say' });
  assert.deepEqual(words.lesson(level, 'win'), { key: 'pip-bubble.win' });
});

test('he says so after the pop, and not after another move', () => {
  const session = createSession(level);
  const said = level.plan.map((move) => {
    const turn = session.play(move);
    return { popped: 'pop' in move, remark: words.remark(level, turn)?.words.key };
  });
  assert.ok(said.some((one) => one.popped));
  for (const { popped, remark } of said) assert.equal(remark === 'pip-bubble.popped', popped);
});

test('a level without iron in a bubble hears none of this', () => {
  assert.equal(bubble.uses(EXAMPLES.find((one) => one.example === 'current')), false);
});

test('Dutch and English have the same short lines', () => {
  const { nl, en } = bubble.messages;
  assert.deepEqual(Object.keys(nl), Object.keys(en));
  for (const line of [...Object.values(nl), ...Object.values(en)]) assert.ok(line.split(' ').length <= 6, line);
});
