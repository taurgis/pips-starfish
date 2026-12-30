/**
 * The budgets of docs/architecture.md section 5 on a whole board: the place, the sea, 5 pieces,
 * 9 starfish, Pip and an animal on its way out. This is workload, not frames per second.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS } from '../../../src/render/animals/index.js';
import { PARTS } from '../../../src/shared/campaign.js';
import { QUALITY } from '../../../src/render/engine/quality.js';
import { frames, open } from './stage.mjs';

/** Draw calls and triangles, with the shadow and ink passes. */
import { actorInk } from '../../../src/render/engine/materials.js';
import { casesOf } from 'pips-engine/testing/part.mjs';
const BUDGET = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };

/** @type {import('../../../src/contracts.js').Level} */
const FULL = {
  id: 1, place: 'reef', window: [0, 0.5, 1], animal: 'octopus', moon: true, role: 'use', dots: 3, plan: [],
  holes: [[-2, 2], [1, 2], [-2, 1], [1, 1], [-2, -0.5], [-1, 0.3], [1, -0.5], [-1, -1.5], [1, -1.5], [2, -2.5], [-2, -2.5]],
  stars: [0, 1, 2, 3, 4, 5, 6, 7, 8],
  pieces: [
    { kind: 'wood', holes: [[-2, 2], [-1, 2], [0, 2], [1, 2]] },
    { kind: 'iron', holes: [[-2, 1], [-1, 1], [0, 1], [1, 1]] },
    { kind: 'iron', holes: [[-2, -0.5], [-1, 0.3]] },
    { kind: 'wood', holes: [[1, -0.5]] },
    { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
  ],
};

function workload(scene, preset) {
  // The engine draws the figures' line at every quality, also where the preset has none.
  const settings = { ...QUALITY[preset], actorInk: true };
  let calls = 0;
  let triangles = 0;
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || (mesh.userData.ink && !settings.actorInk)) return;
    const { index, attributes, drawRange } = mesh.geometry;
    const count = mesh.isInstancedMesh ? mesh.count : mesh.geometry.isInstancedBufferGeometry ? mesh.geometry.instanceCount : 1;
    if (!count) return;
    // On this wall the engine draws the actors' line a second time, as a light edge.
    const passes = (mesh.castShadow && settings.shadows ? 2 : 1) + (mesh.material === actorInk && mesh.userData.edge !== false ? 1 : 0);
    calls += passes;
    triangles += (Math.min(index?.count ?? attributes.position.count, drawRange.count) / 3) * count * passes;
  });
  return { calls, triangles: Math.round(triangles) };
}

for (const [preset, [calls, triangles]] of Object.entries(BUDGET)) {
  test(`${preset}: a full board stays within ${calls} draw calls and ${triangles} triangles`, async (t) => {
    // Every animal on the reef, and every place with the animal that has the most triangles.
    const boards = [
      ...Object.keys(KINDS).map((animal) => ({ animal, place: 'reef' })),
      ...[...new Set(PARTS)].filter((place) => place !== 'reef').map((place) => ({ animal: 'lobster', place })),
    ];
    for (const { animal, place } of /** @type {any[]} */ (casesOf(import.meta.url, boards, 4))) {
      const { board, engine } = open({ ...FULL, animal, place }, { preset });
      board.help({ step: 1, piece: 0 });
      board.lift(0, [9, 10]);
      frames(board, 10);
      const playing = workload(engine.scene, preset);
      board.drop();
      board.party();
      board.free(() => {});
      let most = playing;
      for (let i = 0; i < 12; i += 1) {
        frames(board, 20);
        const next = workload(engine.scene, preset);
        most = { calls: Math.max(most.calls, next.calls), triangles: Math.max(most.triangles, next.triangles) };
      }
      t.diagnostic(`${place}, ${animal}: ${most.calls} draw calls, ${most.triangles} triangles`);
      assert.ok(most.calls <= calls, `${place}, ${animal}: ${most.calls} draw calls`);
      assert.ok(most.triangles <= triangles, `${place}, ${animal}: ${most.triangles} triangles`);
      board.dispose();
    }
  });
}
