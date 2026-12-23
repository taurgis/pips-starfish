/** The float on a board without a screen: it has a look of its own and comes to rest upright. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { where, wrap } from '../../../../src/core/shape.js';
import { floatParts, meeting } from '../../../../src/render/figures/float.js';
import { loadDrafts } from '../../../../tools/levels/drafts.js';
import { frames, open, run } from '../stage.mjs';
import { fullestDraft } from './budget.mjs';
import { QUALITY } from '../../../../src/render/engine/quality.js';

const LEVELS = loadDrafts().levels.filter((level) => [111, 112, 113, 119, 128, 199].includes(level.id));
const SIDEWAYS = { width: 667, height: 375 };

/** Every piece is drawn where the state has it. */
function resting(board, state, note) {
  const { picture } = /** @type {any} */ (board);
  state.pieces.forEach((pose, i) => {
    const shown = picture.pieces[i];
    if (!pose) return assert.equal(shown.there, false, `${note}: piece ${i} is gone`);
    assert.ok(shown.there, `${note}: piece ${i} is there`);
    assert.ok(Math.abs(wrap(shown.pose[0] - pose[0])) <= 0.025, `${note}: piece ${i} turned ${shown.pose[0]}, not ${pose[0]}`);
  });
}

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`drafts with a float play through, ${name}`, () => {
    assert.equal(LEVELS.length, 6);
    for (const level of LEVELS) {
      const { board, session } = open(level, size ? { size } : {});
      frames(board, 30);
      level.plan.forEach((move, step) => {
        board.play(session.play(move));
        run(board);
        resting(board, session.state, `draft ${level.id}, move ${step}`);
      });
      board.dispose();
    }
  });
}

test('held in its middle it turns upright on the board, the red end on top', () => {
  const level = {
    id: 111, place: 'deep', holes: [[0, 0], [2, 0], [1, 1]], stars: [0],
    pieces: [{ kind: 'float', holes: [[1, 0], [0, 0], [-1, 0]] }],
    window: [0, 2, 0.8], animal: 'octopus', plan: [], role: 'show', dots: 1,
  };
  const { board, session } = open(level, { calm: true });
  frames(board, 5);
  resting(board, session.state, 'at the start');
  const { pose } = /** @type {any} */ (board).picture.pieces[0];
  const [top, bottom] = [where(level.pieces[0], pose, [1, 0]), where(level.pieces[0], pose, [-1, 0])];
  assert.ok(Math.abs(top[0] - bottom[0]) < 1e-3 && top[1] > bottom[1]);
  board.dispose();
});

test('the two ends never meet in a hole', () => {
  for (const [holes, long] of [[[0, 1], 1], [[0, 1, 2], 2], [[0, 1, 2, 3], 3], [[0, 2], 2], [[0, Math.SQRT2], Math.SQRT2]]) {
    const cut = meeting(holes, long);
    assert.ok(cut > 0 && cut < long && holes.every((x) => Math.abs(x - cut) >= 0.24), `${holes}: ${cut}`);
  }
});

test('it is no wider than the rules say, only the eye reaches past its iron tip', () => {
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const piece = /** @type {const} */ ({ kind: 'float', holes: [[0, 0], [0, -1], [0, -2]] });
    const parts = floatParts(/** @type {any} */ (piece), preset);
    for (const part of parts) {
      part.computeBoundingBox();
      const { min, max } = part.boundingBox;
      assert.ok(min.x >= -0.35 && max.x <= 0.35, `${preset}: ${min.x} to ${max.x}`);
      assert.ok(max.y <= 0.35 && min.y >= -2.44 && min.z >= -1e-6 && max.z <= 0.131, `${preset}: ${min.y} to ${max.y}`);
    }
  }
});

test('the fullest draft with a float stays within the budget of the pieces and the board', (t) => {
  const level = fullestDraft((one) => one.pieces.some((piece) => piece.kind === 'float'));
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const own = open(level, { preset });
    frames(own.board, 40);
    let calls = 0;
    let triangles = 0;
    own.engine.scene.getObjectByName('pieces').traverseVisible((mesh) => {
      const settings = QUALITY[preset];
      if (!(/** @type {any} */ (mesh).isMesh) || (mesh.userData.ink && !settings.actorInk)) return;
      const passes = mesh.castShadow && settings.shadows ? 2 : 1;
      calls += passes;
      triangles += ((/** @type {any} */ (mesh).geometry.index?.count ?? 0) / 3) * passes;
    });
    t.diagnostic(`${preset}, draft ${level.id}: the pieces are ${calls} calls and ${triangles} triangles`);
    assert.ok(calls <= 6 && triangles <= { high: 24_000, balanced: 12_000, saver: 4_800 }[preset]);
    own.board.dispose();
  }
});
