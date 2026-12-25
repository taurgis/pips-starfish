/** The guard in the level tools: what a level asks is measured without her, and rule 13. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../../tools/levels/analyse.js';
import { bare, guard } from '../../tools/levels/ideas/guard.js';
import { FIRST } from '../../docs/reference/rules/levels.mjs';

/** Level 1 of the reference, with the porthole higher up and a guard whose plank lies over it. */
const level = () => ({
  ...structuredClone(FIRST[0]),
  window: [0, 1.2, 1],
  holes: [...structuredClone(FIRST[0].holes), [-1.25, 1]],
  stars: [0, 1, 4],
  pieces: [{ kind: 'wood', holes: [[-2.75, 1], [-1.25, 1], [0.25, 1]] }, ...structuredClone(FIRST[0].pieces)],
  guard: { piece: 0, hole: 4 },
  plan: [{ from: 0, to: 2 }, { from: 1, to: 0 }, { from: 4, to: 1 }],
});

const porthole = (of) => analyse(of).failures.filter((f) => f.rule === 'porthole').map((f) => f.text);

test('without the guard it is the puzzle that was there', () => {
  const { pieces, holes, stars, plan } = bare(level());
  assert.deepEqual({ pieces, holes, stars, plan }, {
    pieces: FIRST[0].pieces, holes: FIRST[0].holes, stars: FIRST[0].stars, plan: FIRST[0].plan,
  });
});

test('every number that counts holes, pieces or starfish moves up', () => {
  const made = bare({
    ...level(), guard: { piece: 0, hole: 0 }, stars: [1, 0, 4], lamp: 1, crab: 3, anemones: [0, 4], asleep: [1, 2],
    plan: [{ from: 1, to: 2 }, { moon: true }, { pop: 1 }, { from: 0, to: 3 }],
  });
  assert.deepEqual(made.stars, [0, 3]);
  assert.deepEqual([made.lamp, made.crab, made.anemones, made.asleep], [0, 2, [3], [1]]);
  assert.deepEqual(made.plan, [{ from: 0, to: 1 }, { moon: true }, { pop: 0 }]);
});

test('she adds a move and no thinking', () => {
  const { facts } = analyse(level());
  assert.equal(facts.length, 3);
  assert.equal(facts.positions, analyse(structuredClone(FIRST[0])).facts.positions);
});

test('rule 13: her plank keeps the porthole shut until the end', () => {
  assert.deepEqual(porthole(level()), []);
});

test('rule 13: a plank that stops short, or a porthole with nothing over it', () => {
  const short = level();
  short.pieces[0] = { kind: 'wood', holes: [[-2.25, 1], [-1.25, 1], [-0.25, 1]] };
  assert.match(porthole(short).join(), /less than half/);
  const bared = level();
  bared.window = [0, 2.2, 1];
  assert.match(porthole(bared).join(), /none lies over the middle/);
});

test('a guard who holds no plank is no guard', () => {
  assert.match(guard.faults({ ...level(), guard: { piece: 1, hole: 4 } }).join(), /holds her piece/);
  assert.match(guard.faults({ ...level(), guard: { piece: 0, hole: 3 } }).join(), /names a piece/);
});
