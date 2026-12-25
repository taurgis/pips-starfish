import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import { PLAIN as FIRST } from '../helpers/plain-levels.mjs';
import { act, isWon, keyOf } from '../../src/core/rules.js';
import { createStudy } from '../../src/core/solver.js';

const ALL = [...FIRST, ...EXAMPLES];
const name = (level) => level.id ?? level.example;
/** Time limits count on a local machine only. */
const timed = { skip: !!process.env.CI };
function whole(level, options) {
  const study = createStudy(level, options);
  while (!study.run(1000));
  return study;
}

test('every plan of the reference wins and is a shortest way', () => {
  for (const level of ALL) {
    const study = whole(level);
    let state = study.nodes[0].state;
    for (const move of level.plan) state = act(level, state, move).state;
    assert.ok(isWon(level, state), `${name(level)} is won`);
    assert.equal(study.plan(study.nodes[0].state).length, level.plan.length, `${name(level)} is shortest`);
    assert.equal(study.nodes[0].left, level.plan.length);
  }
});

test('the numbers of the positions are those of the reference', () => {
  const sizes = Object.fromEntries(ALL.map((level) => [name(level), whole(level)]).map(([key, study]) => [key, {
    positions: study.size,
    hopeless: study.nodes.filter((node) => node.left < 0).length,
  }]));
  assert.deepEqual(sizes[3], { positions: 48, hopeless: 13 });
  assert.deepEqual(sizes[5], { positions: 188, hopeless: 9 });
  assert.deepEqual(sizes[9], { positions: 570, hopeless: 0 });
  assert.deepEqual(sizes.sleeper, { positions: 85, hopeless: 32 });
  // the reference counts 2,725: an angle of PI and of -PI are one position here
  assert.deepEqual(sizes[6], { positions: 2710, hopeless: 0 });
});

test('a study done in small pieces says the same as one done at once', () => {
  for (const level of [FIRST[4], FIRST[8], EXAMPLES[2]]) {
    const pieces = createStudy(level);
    let calls = 0;
    while (!pieces.run(0)) calls += 1;
    const once = whole(level);
    assert.ok(calls > once.size / 2, 'it stopped many times');
    assert.deepEqual(pieces.nodes.map((node) => node.left), once.nodes.map((node) => node.left));
  }
});

test('hopeless is null until it is known', () => {
  const level = FIRST[2];
  const study = createStudy(level);
  assert.equal(study.hopeless(study.nodes[0].state), null);
  while (!study.run(5));
  assert.equal(study.hopeless(study.nodes[0].state), false);
  const stuck = study.nodes.find((node) => node.left < 0);
  assert.equal(study.hopeless(stuck.state), true);
  assert.equal(study.plan(stuck.state), null);
});

test('a plan can be asked before the study is done, and the study goes on', () => {
  for (const level of ALL) {
    const study = createStudy(level);
    assert.equal(study.plan(study.nodes[0].state).length, level.plan.length, `${name(level)}`);
    while (!study.run(100));
    assert.equal(study.size, whole(level).size);
  }
});

test('a position that was found hopeless while looking ahead stays so', () => {
  const level = FIRST[2];
  const stuck = whole(level).nodes.find((node) => node.left < 0);
  const study = createStudy(level);
  assert.equal(study.plan(stuck.state), null);
  assert.equal(study.hopeless(stuck.state), true);
});

test('a kind of move can be left out', () => {
  for (const level of ALL) {
    const study = whole(level, { ban: 'moon' });
    assert.equal(study.plan(study.nodes[0].state) === null, !!level.moon, `${name(level)} needs the moon`);
  }
  const bubble = EXAMPLES[2];
  const study = whole(bubble, { ban: 'pop' });
  assert.equal(study.plan(study.nodes[0].state), null);
});

test('above its cap it gives up, and whether it can be won stays unknown', () => {
  const study = createStudy(FIRST[5], { cap: 100 });
  assert.equal(study.run(1000), true);
  assert.equal(study.over, true);
  assert.equal(study.hopeless(study.nodes[0].state), null);
});

test('the same position is found by its key', () => {
  const study = whole(FIRST[4]);
  assert.equal(new Set(study.nodes.map((node) => keyOf(FIRST[4], node.state))).size, study.size);
});

/** The longest call of `run(4)` while a level is studied. */
function longestCall(level) {
  const study = createStudy({ ...level });
  let longest = 0;
  for (let done = false; !done;) {
    const before = performance.now();
    done = study.run(4);
    longest = Math.max(longest, performance.now() - before);
  }
  return longest;
}

test('a piece of thinking of 4 ms never takes more than 8 ms', timed, () => {
  for (const level of ALL) {
    // other test files run beside this one: only a level that is slow three times over is slow
    let longest = Infinity;
    for (let go = 0; go < 3 && longest > 8; go += 1) longest = Math.min(longest, longestCall(level));
    assert.ok(longest <= 8, `${name(level)}: the longest took ${longest.toFixed(1)} ms`);
  }
});

test('level 6 is known completely within 0.4 s of thinking', timed, () => {
  // a copy, so that no swing is remembered from the tests above
  const level = { ...FIRST[5] };
  const before = performance.now();
  whole(level);
  const took = performance.now() - before;
  assert.ok(took < 400, `it took ${took.toFixed(0)} ms`);
});
