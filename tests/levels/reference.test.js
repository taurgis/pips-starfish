/**
 * The check of docs/level-plan.md section 4 against the tested levels 1 to 10
 * (docs/reference/rules/levels.mjs), and the numbers that the documents give
 * for them.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLevels, faultLines } from '../../tools/levels/check.js';
import { EXAMPLES, FIRST } from '../../docs/reference/rules/levels.mjs';

const results = await checkLevels(FIRST);
const facts = (id) => results[id - 1].facts;
/** Within a fifth of what a document says. */
const about = (found, said) => assert.ok(Math.abs(found - said) <= said / 5, `${found} is not within a fifth of ${said}`);

test('levels 1 to 10 of the reference pass the check', () => {
  assert.deepEqual(faultLines(results), []);
});

test('the simulated child gets the numbers of onboarding.md', () => {
  about(facts(6).turns, 12);
  about(facts(9).turns, 15);
});

test('the positions are those of onboarding.md section 3', () => {
  assert.equal(facts(3).positions, 48);
  assert.equal(Math.round(facts(3).hopeless * 48), 13);
  assert.equal(facts(5).positions, 188);
  assert.equal(Math.round(facts(5).hopeless * 188), 9);
  for (const id of [1, 4, 6, 7, 8, 9, 10]) assert.equal(facts(id).hopeless, 0, `level ${id}`);
});

test('the board that was too hard for level 9 still needs about 21 turns', async () => {
  const { example: _, ...old } = EXAMPLES.at(-1);
  const [result] = await checkLevels([{ ...old, id: 100, role: 'feast', dots: 1 }]);
  about(result.facts.turns, 21);
});
