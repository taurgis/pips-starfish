/**
 * @file The planks over the porthole (docs/design.md section 7): in every level they are across the
 * animal until the last piece leaves, with every piece something lets go, a step back nails them on
 * again, and no plank lies over an eye.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnimal, KINDS } from '../../../src/render/animals/index.js';
import { boardsFor, createPlanks } from '../../../src/render/figures/bars.js';
import { DEPTH, FLOOR } from '../../../src/render/places/anchors.js';
import { halvesOff, leavingOf } from '../../../src/render/scene/bars.js';
import { LEVELS } from '../../../src/levels/index.js';
import { halfPlanks, vertices } from './plank-boxes.mjs';
import { frames, open, run } from './stage.mjs';

test('with every piece something lets go, and the last plank goes whole with the last one', () => {
  for (const level of LEVELS) {
    const leaving = leavingOf(level);
    const boards = boardsFor(leaving);
    assert.equal(halvesOff(0, leaving, boards), 0, `level ${level.id}`);
    for (let gone = 1; gone <= leaving; gone++) {
      assert.ok(halvesOff(gone, leaving, boards) > halvesOff(gone - 1, leaving, boards), `level ${level.id}: nothing with piece ${gone}`);
    }
    if (leaving > 1) assert.ok(halvesOff(leaving - 1, leaving, boards) <= 2 * boards - 2, `level ${level.id}: the last plank is broken early`);
    assert.equal(halvesOff(leaving, leaving, boards), 2 * boards, `level ${level.id}`);
  }
});

/** The bones an animal looks with. */
const EYE = /^(eyes|eyeR|eyeL|look)$/;

test('no plank lies over an eye, for any animal, whichever side its porthole is on', () => {
  for (const name of Object.keys(KINDS)) {
    for (const side of [-1, 1]) {
      const animal = createAnimal(name, { preset: 'saver', at: [side, 0, DEPTH.glass], floor: FLOOR });
      animal.object.updateMatrixWorld(true);
      const mesh = /** @type {any} */ (animal.object.getObjectByName('animal'));
      const { skinIndex } = mesh.geometry.attributes;
      const eyes = mesh.skeleton.bones.map((bone) => EYE.test(bone.name));
      for (const boards of [2, 3]) {
        const planks = createPlanks({ window: [side, 0, 1], boards, look: 'wood', animal: name });
        planks.group.updateMatrixWorld(true);
        const halves = halfPlanks(/** @type {any} */ (planks.group.getObjectByName('planks')));
        for (let t = 0; t < 12; t += 0.5) {
          animal.pose('wait', t);
          animal.object.updateMatrixWorld(true);
          const hidden = vertices(mesh).filter(([x, y], i) => eyes[skinIndex.getX(i)] && halves.some((half) => half.covers(x, y)));
          assert.ok(eyes.some(Boolean), `the ${name} has no eyes to measure`);
          assert.equal(hidden.length, 0, `${name} on side ${side}, ${boards} planks, ${t} s`);
        }
        planks.dispose();
      }
      animal.dispose();
    }
  }
});

/** The halves of a board's planks as they are now. */
function onBoard(at) {
  at.engine.scene.updateMatrixWorld(true);
  const mesh = at.engine.scene.getObjectByName('planks');
  return mesh ? halfPlanks(mesh) : [];
}

test('in every level the planks are across the animal until the last piece leaves, and a step back nails them on', () => {
  for (const level of LEVELS) {
    const at = open(level, { preset: 'saver' });
    const [x, y, r] = level.window;
    const leaving = leavingOf(level);
    const all = 2 * boardsFor(leaving);
    const check = (note) => {
      const gone = leaving - at.session.state.pieces.filter((pose, i) => pose && i !== level.lamp).length;
      const halves = onBoard(at);
      assert.equal(halves.length, all, `level ${level.id}, ${note}`);
      const on = halves.filter((half) => half.size > 0.5);
      assert.equal(on.length, all - halvesOff(gone, leaving, all / 2), `level ${level.id}, ${note}: ${gone} pieces gone`);
      if (!on.length) return;
      // The one that goes last is whole, and reaches from side to side.
      const last = halves.slice(-2);
      for (const across of [-0.6, -0.3, 0.3, 0.6]) {
        const covered = Array.from({ length: 80 }, (_, i) => y - r + (i * r) / 40).some((high) => last.some((half) => half.covers(x + across * r, high)));
        assert.ok(covered, `level ${level.id}, ${note}: open at ${across}`);
      }
    };
    check('at the start');
    for (const [n, move] of level.plan.entries()) {
      at.board.play(at.session.play(move));
      run(at.board);
      check(`after move ${n}`);
    }
    for (let n = level.plan.length - 1; n >= 0; n -= 1) {
      at.session.undo();
      at.board.show(at.session.state);
      run(at.board);
      check(`back before move ${n}`);
    }
    at.board.dispose();
  }
});

test('in calm motion a plank that lets go only fades where it is', () => {
  const level = LEVELS[2];
  const at = open(level, { calm: true });
  const before = onBoard(at);
  for (const move of level.plan) {
    at.board.play(at.session.play(move));
    for (let i = 0; i < 90; i++) {
      frames(at.board, 1);
      onBoard(at).forEach((half, k) => {
        assert.ok(Math.hypot(half.at[0] - before[k].at[0], half.at[1] - before[k].at[1]) < 1e-6, `half ${k} moved`);
      });
    }
  }
  assert.ok(onBoard(at).every((half) => half.size < 0.01), 'a plank is left');
  at.board.dispose();
});
