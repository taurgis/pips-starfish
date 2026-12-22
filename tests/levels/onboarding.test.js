/** What levels 1 to 10 have to be for a child (docs/onboarding.md section 6). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudy } from '../../src/core/solver.js';
import { isOpen } from '../../src/core/rules.js';
import { LEVELS } from '../../src/levels/part-01.js';
import { FIRST } from '../../docs/reference/rules/levels.mjs';

const level = (id) => LEVELS[id - 1];

/** Every position of a level. */
function study(id, options) {
  const found = createStudy(level(id), options);
  while (!found.run(1000)) { /* to the end */ }
  return found.nodes;
}

const won = (nodes) => nodes.some((node) => node.state.pieces.every((pose) => !pose));
const lost = (nodes) => nodes.filter((node) => node.left < 0);

test('the boards are the tested ones', () => {
  for (const [i, { lesson, ...board }] of LEVELS.entries()) {
    const { lesson: theirs, ...tested } = FIRST[i];
    assert.deepEqual(board, tested, `level ${i + 1}`);
    assert.equal(lesson.idea, theirs.idea);
    assert.equal(lesson.hand, i === 0 ? true : undefined);
  }
});

test('level 1 has no hopeless position', () => {
  assert.equal(lost(study(1)).length, 0);
});

test('level 4 without the moon: three positions, one without an open hole, none won', () => {
  const nodes = study(4, { ban: 'moon' });
  assert.equal(nodes.length, 3);
  const closed = nodes.filter(({ state }) => !level(4).holes.some((_, hole) => isOpen(level(4), state, hole)));
  assert.equal(closed.length, 1);
  assert.equal(won(nodes), false);
  assert.equal(lost(study(4)).length, 0, 'with the moon it is never hopeless');
});

test('level 3 can become hopeless, and one step back can always win again', () => {
  const nodes = study(3);
  assert.ok(lost(nodes).length > 0);
  const into = nodes.filter((node) => node.left >= 0).flatMap((node) => node.next).filter((to) => nodes[to].left < 0);
  assert.ok(into.length > 0, 'a winnable position has a move into a hopeless one, so a step back mends it');
  assert.ok(nodes[0].left >= 0);
});

test('levels 4, 5, 6, 8 and 9 need the moon, 7 and 10 have none', () => {
  for (const id of [4, 5, 6, 8, 9]) assert.equal(won(study(id, { ban: 'moon' })), false, `level ${id}`);
  for (const id of [1, 2, 3, 7, 10]) assert.equal(level(id).moon, undefined, `level ${id}`);
});
