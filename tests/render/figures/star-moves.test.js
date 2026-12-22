/** How a starfish moves: every pose follows from the values and the time, and calm stands still. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createPose, starPose } from '../../../src/render/figures/star-moves.js';
import { armAngle, armWeights } from '../../../src/render/figures/star-bones.js';

/** @type {import('../../../src/render/figures/star-moves.js').Mood} */
const HOLDING = {
  lift: 0, reach: null, reachFar: 0, asleep: false, look: null, drag: [0, 0], bump: 0, wiggle: 0, cheer: 0,
};
const pose = (more = {}, time = 1.7, calm = false) => starPose(createPose(), { ...HOLDING, ...more }, time, calm);
const flat = (p) => [p.size, p.rise, p.turn, p.shift, ...p.arms.flatMap((a) => [a.side, a.tip, a.curl, a.long])].map((v) => v + 0);

test('calm: nothing moves by itself, awake or asleep', () => {
  for (const asleep of [false, true]) {
    assert.deepEqual(flat(pose({ asleep }, 1, true)), flat(pose({ asleep }, 23.4, true)));
  }
  assert.deepEqual(flat(pose({ drag: [5, 0], lift: 1 }, 1, true)), flat(pose({ lift: 1 }, 1, true)));
});

test('holding on she is nearly flat; in time one tip comes up to look', () => {
  let most = 0;
  for (let time = 0; time < 14; time += 0.1) {
    const p = pose({}, time);
    assert.ok(p.arms.every((a) => Math.abs(a.side) < 0.06 && Math.abs(a.long - 1) < 0.01));
    assert.ok(p.arms.filter((a) => a.curl > 0.05).length <= 1, 'one at a time');
    most = Math.max(most, ...p.arms.map((a) => a.curl));
  }
  assert.ok(most > 0.6);
});

test('taken up, her arms let go one after another', () => {
  const half = pose({ lift: 0.45 }, 0, true).arms.map((a) => a.curl);
  assert.ok(Math.max(...half) - Math.min(...half) > 0.2, `${half}`);
  const up = pose({ lift: 1 }, 0, true).arms.map((a) => a.curl);
  assert.ok(Math.max(...up) - Math.min(...up) < 0.01, `${up}`);
  assert.ok(up.every((curl) => curl > 0.4));
});

test('carried, the arm that leads stretches and the others bend back', () => {
  // Arm 0 points up: carried upwards it leads.
  const p = pose({ lift: 1, drag: [0, 6] });
  assert.ok(p.arms[0].long > 1.1);
  assert.ok(Math.abs(p.arms[0].side) < 0.05);
  // The one up and to the left bends back, away from the way she goes: against the clock.
  assert.ok(p.arms[1].side > 0.2 && p.arms[4].side < -0.2);
  assert.equal(p.oh, 1);
});

test('she reaches with the arm nearest the hole, and looks there', () => {
  const p = pose({ lift: 1, reach: armAngle(3), reachFar: 1, look: [1, -1] }, 0, true);
  assert.ok(p.arms[3].long > 1.25);
  assert.ok(p.arms.every((a, k) => k === 3 || a.long < 1.2));
  assert.ok(p.lookX > 0.6 && p.lookY < -0.6);
});

test('a knock makes her squint, sleep shuts her eyes, and awake they are open', () => {
  assert.equal(pose({ bump: 0.6 }).shut, 1);
  assert.equal(pose({ bump: 0.6 }).asleep, false);
  assert.equal(pose({ asleep: true }).shut, 1);
  assert.equal(pose({ asleep: true }).asleep, true);
  assert.ok(pose({}, 1).open > 0.9);
  assert.ok(flat(pose({ bump: 1 }, 1, true)).every(Number.isFinite));
});

test('every place of her body hangs on bones whose weights add up to one', () => {
  for (let x = -0.5; x <= 0.5; x += 0.05) {
    for (let y = -0.5; y <= 0.5; y += 0.05) {
      const pairs = armWeights(x, y);
      assert.ok(pairs.length === 4 && pairs.every(([bone, w]) => bone >= 0 && bone < 16 && w >= -1e-9));
      assert.ok(Math.abs(pairs.reduce((sum, [, w]) => sum + w, 0) - 1) < 1e-9);
    }
  }
});
