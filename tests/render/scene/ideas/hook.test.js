/** Hooks and wheels on a board without a screen: they play through, and their paint leaves the holes. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { toPath } from '../../../../src/core/shape.js';
import { hookParts } from '../../../../src/render/figures/hook.js';
import { HOLE, localShape } from '../../../../src/render/figures/piece-outline.js';
import { pieceParts, weedSpot } from '../../../../src/render/figures/piece-shape.js';
import { frames, open, run } from '../stage.mjs';
import { fullestDraft } from './budget.mjs';
import { BOARDS } from './hook-boards.mjs';

const PRESETS = /** @type {const} */ (['high', 'balanced', 'saver']);
const SIDEWAYS = { width: 667, height: 375 };
const triangles = (parts) => parts.reduce((sum, part) => sum + (part.index?.count ?? part.attributes.position.count) / 3, 0);

/** A hook and a wheel of either kind. */
const ODD = BOARDS.flatMap((level) => level.pieces.filter((piece) => piece.body))
  .flatMap((piece) => [{ ...piece, kind: /** @type {const} */ ('wood') }, { ...piece, kind: /** @type {const} */ ('iron') }]);

for (const [name, size] of [['upright', undefined], ['on its side', SIDEWAYS]]) {
  test(`the examples play through, ${name}`, () => {
    for (const level of BOARDS) {
      const { board, session } = open(level, size ? { size } : {});
      frames(board, 30);
      for (const move of level.plan) {
        board.play(session.play(move));
        run(board);
      }
      assert.ok(session.solved, `${level.id}: solved`);
      board.dispose();
    }
  });
}

test('the paint of a hook or a wheel lies on the piece and leaves every hole open', () => {
  for (const piece of ODD) {
    const { line, r, holes } = localShape(piece);
    for (const preset of PRESETS) {
      const marks = hookParts(piece, preset).slice(pieceParts(piece, preset).length);
      assert.ok(marks.length > 3, `${piece.kind}: it is painted`);
      for (const mark of marks) {
        const flat = mark.index ? mark.toNonIndexed() : mark;
        const at = flat.attributes.position.array;
        for (let i = 0; i < at.length; i += 9) {
          const corners = [0, 3, 6].map((k) => /** @type {[number, number]} */ ([at[i + k], at[i + k + 1]]));
          // The corners and the middles of the sides of every triangle.
          const points = corners.flatMap(([x, y], k) => {
            const [u, v] = corners[(k + 1) % 3];
            return [[x, y], [(x + u) / 2, (y + v) / 2]];
          });
          for (const [x, y] of points) {
            assert.ok(toPath([x, y], line) <= r + 1e-6, `${piece.kind}: inside the outline at ${x}, ${y}`);
            for (const [hx, hy] of holes) assert.ok(Math.hypot(x - hx, y - hy) >= HOLE, `${piece.kind}: clear of the hole at ${hx}, ${hy}`);
          }
        }
      }
    }
  }
});

test('the weed of a wooden wheel grows between its holes, not in one', () => {
  for (const piece of ODD) {
    const { line, r, holes } = localShape(piece);
    if (line.length > 1) continue;
    const [x, y] = weedSpot({ line, r, holes });
    // The tuft is about 0.22 high and stays upright while the wheel turns.
    for (const [hx, hy] of holes) assert.ok(Math.hypot(x - hx, y - hy) > HOLE + 0.22, `at ${x}, ${y}`);
  }
});

test('a piece without a body of its own looks as it always did', () => {
  const plank = BOARDS[0].pieces[1];
  assert.equal(hookParts(plank, 'high').length, pieceParts(plank, 'high').length);
});

test('the fullest draft with a hook stays within budget', (t) => {
  const draft = fullestDraft((level) => level.pieces.some((piece) => piece.body));
  for (const [preset, most] of /** @type {const} */ ([['high', 20_000], ['balanced', 10_000], ['saver', 4_000]])) {
    // The paint goes into the mesh of its kind: no draw call of its own, only triangles.
    const extra = draft.pieces.reduce((sum, piece) => sum + triangles(hookParts(piece, preset)) - triangles(pieceParts(piece, preset)), 0);
    // Each is drawn twice: the board and its shadow (at most).
    t.diagnostic(`${preset}, draft ${draft.id}: ${extra * 2} triangles of paint`);
    assert.ok(extra > 0 && extra * 2 <= most, `${preset}: ${extra * 2}`);
    const { board, engine } = open(draft, { preset });
    frames(board, 40);
    const meshes = [];
    engine.scene.getObjectByName('pieces').traverse((mesh) => { if (/** @type {any} */ (mesh).isMesh) meshes.push(mesh.name); });
    assert.ok(meshes.length <= 6, `${preset}: ${meshes.join()}`);
    board.dispose();
  }
});
