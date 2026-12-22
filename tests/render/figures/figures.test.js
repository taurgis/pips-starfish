/**
 * The budgets of docs/architecture.md section 5 on the fullest board, and what package F1 has to
 * hold: moving makes no new geometry and takes next to no time. This is workload, not frames per
 * second.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { distance } from '../../../src/core/shape.js';
import { createPieces, createStars, ringDepth, starDepth, pieceDepth, THICK, STAR_BACK } from '../../../src/render/figures/index.js';
import { HOLE, localShape, outlineOf } from '../../../src/render/figures/piece-outline.js';
import { pieceParts } from '../../../src/render/figures/piece-shape.js';
import { fullBoard, PIECES, workload } from './scene.js';

/** Calls, and triangles on High; Balanced has half of those and Battery saver a fifth. */
const BUDGET = { pieces: [6, 24_000], stars: [6, 27_000], marks: [6, 6000] };
const SHARE = { high: 1, balanced: 0.5, saver: 0.2 };

for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
  test(`${preset}: 5 pieces, 9 starfish and 11 holes stay within the budget`, (t) => {
    const board = fullBoard(preset);
    for (const [name, [calls, triangles]] of Object.entries(BUDGET)) {
      const cost = workload(board[name].group, preset);
      t.diagnostic(`${name}: ${cost.calls} calls, ${Math.round(cost.triangles)} triangles`);
      assert.ok(cost.calls <= calls, `${name}: ${cost.calls} calls`);
      assert.ok(cost.triangles <= triangles * SHARE[preset], `${name}: ${cost.triangles} triangles`);
    }
    board.dispose();
  });
}

const geometries = (group) => {
  const found = [];
  group.traverse((mesh) => { if (mesh.geometry) found.push(mesh.geometry); });
  return found;
};

test('moving pieces makes no new geometry and takes under a millisecond', () => {
  const board = fullBoard('high');
  const before = [...geometries(board.pieces.group), ...geometries(board.stars.group)];
  const rounds = 200;
  const start = performance.now();
  for (let n = 0; n < rounds; n++) {
    PIECES.forEach((piece, i) => board.pieces.set(i, [n / 100, piece.holes[0][0], piece.holes[0][1] + n / 1000]));
    board.pieces.group.updateMatrixWorld(true);
    board.pieces.group.traverse((mesh) => mesh.skeleton?.update());
  }
  const each = (performance.now() - start) / rounds;
  if (!process.env.CI) assert.ok(each < 1, `${each} ms`);
  for (let n = 0; n < 30; n++) board.stars.update(1 / 60);
  assert.deepEqual([...geometries(board.pieces.group), ...geometries(board.stars.group)], before);
  board.dispose();
});

/** Where a vertex of a skinned mesh is drawn. */
function drawn(mesh, i) {
  const out = mesh.geometry.attributes.position;
  const point = mesh.position.clone().fromBufferAttribute(out, i);
  mesh.applyBoneTransform(i, point);
  return point;
}

test('a piece is drawn where its pose puts it, and hidden when it is gone', () => {
  const pieces = createPieces(8, { preset: 'balanced' });
  pieces.load(PIECES);
  /** @type {import('../../../src/contracts.js').Pose} */
  const pose = [1.1, 0.4, -0.7];
  pieces.set(0, pose);
  pieces.group.updateMatrixWorld(true);
  const mesh = /** @type {any} */ (pieces.group.getObjectByName('wood'));
  mesh.skeleton.update();
  const skin = mesh.geometry.attributes.skinIndex;
  const body = skin.getX(0);
  let outside = -Infinity;
  for (let i = 0; i < skin.count; i++) {
    if (skin.getX(i) !== body) continue;
    const { x, y, z } = drawn(mesh, i);
    outside = Math.max(outside, distance([x, y], PIECES[0], pose));
    assert.ok(z >= pieceDepth(0) - 1e-3 && z <= pieceDepth(0) + THICK + 0.01, `depth ${z}`);
  }
  // Exactly as wide as the rules say it is, or a hole would look open and be closed.
  assert.ok(Math.abs(outside) < 0.012, `${outside}`);
  pieces.set(0, null);
  pieces.group.updateMatrixWorld(true);
  mesh.skeleton.update();
  assert.ok(drawn(mesh, 0).distanceTo(drawn(mesh, 30)) < 1e-6);
  pieces.dispose();
});

test('the outline keeps its width round a bend and on a disc', () => {
  for (const piece of PIECES) {
    const { line, r } = localShape(piece);
    const points = outlineOf(line, r, 9);
    assert.ok(points.length >= 20);
    for (const [x, y] of points) {
      const off = distance([x + piece.holes[0][0], y + piece.holes[0][1]], piece, [0, ...piece.holes[0]]);
      assert.ok(Math.abs(off) < 0.02, `${piece.kind} ${x},${y}: ${off}`);
    }
  }
  assert.ok(HOLE < 0.2);
});

test('the layers: pieces at least 0.06 apart, rings in front of them, starfish in front of all', () => {
  assert.ok(pieceDepth(1) - pieceDepth(0) >= 0.06);
  for (let count = 1; count <= 8; count++) {
    const front = pieceDepth(count - 1) + THICK;
    assert.ok(ringDepth(count) > front);
    assert.ok(starDepth(count) - STAR_BACK > front);
  }
});

test('the pieces of the next level can be made ahead, and are then taken', () => {
  const pieces = createPieces(8);
  pieces.load(PIECES);
  const next = [PIECES[0]];
  const steps = pieces.ahead(next);
  assert.equal(steps.length, 2, 'one for the piece, one to join');
  assert.equal(geometries(pieces.group).length, 4, 'the level on show stays');
  steps[0]();
  // A tap on Next before it is ready builds the rest at once.
  pieces.load(next);
  assert.equal(geometries(pieces.group).length, 2);
  pieces.setPreset('high');
  assert.equal(geometries(pieces.group).length, 2);
  pieces.dispose();
});

test('a kind of piece can bring a look of its own', () => {
  let asked = 0;
  const pieces = createPieces(8, {
    looks: { float: (piece, preset) => { asked++; return pieceParts(piece, preset); } },
  });
  pieces.load([{ kind: 'float', holes: [[0, 0], [1, 0]] }]);
  assert.equal(asked, 1);
  assert.equal(geometries(pieces.group).length, 2);
  pieces.dispose();
});

test('the starfish can be built ahead in small steps', () => {
  const stars = createStars(12);
  const steps = [...stars.prepare()];
  assert.ok(steps.length >= 3);
  for (const step of steps) step();
  assert.equal(geometries(stars.group).length, 3);
  stars.dispose();
});

test('a sleeping starfish turns blue and back without new geometry', () => {
  const stars = createStars(3);
  stars.load(2, 1);
  stars.set(0, { x: 0, y: 0, asleep: true });
  stars.set(1, { x: 1, y: 0 });
  stars.update(1 / 60);
  const body = /** @type {any} */ (stars.group.getObjectByName('star bodies'));
  const colour = body.geometry.attributes.color;
  const blue = [colour.getX(0), colour.getY(0), colour.getZ(0)];
  assert.ok(blue[2] > blue[0], 'blue');
  stars.set(0, { x: 0, y: 0 });
  stars.update(1 / 60);
  assert.ok(colour.getX(0) > colour.getZ(0), 'orange again');
  stars.dispose();
});
