// The fullest board of the level drafts with an idea on it, counted on the real board without a
// screen. For the budget test of each idea (docs/architecture.md section 5).
import assert from 'node:assert/strict';
import { loadDrafts } from '../../../../tools/levels/drafts.js';
import { actorInk } from '../../../../src/render/engine/materials.js';
import { QUALITY } from '../../../../src/render/engine/quality.js';
import { frames, open } from '../stage.mjs';

/** Draw calls and triangles of the whole board, with the shadow and ink passes. */
const BUDGET = { high: [80, 200_000], balanced: [60, 100_000], saver: [40, 40_000] };
/** What all ideas of a level may cost together on High, a half and a fifth of it below. */
const IDEAS = { high: [12, 20_000], balanced: [12, 10_000], saver: [12, 4_000] };

function workload(root, preset) {
  // The engine draws the figures' line at every quality, also where the preset has none.
  const settings = { ...QUALITY[preset], actorInk: true };
  let calls = 0;
  let triangles = 0;
  root.traverseVisible((mesh) => {
    if (!mesh.isMesh || (mesh.userData.ink && !settings.actorInk)) return;
    const { index, attributes, drawRange } = mesh.geometry;
    const count = mesh.isInstancedMesh ? mesh.count : 1;
    if (!count) return;
    // The engine draws the actors' line a second time, as a light edge.
    const passes = (mesh.castShadow && settings.shadows ? 2 : 1) + (mesh.material === actorInk && mesh.userData.edge !== false ? 1 : 0);
    calls += passes;
    triangles += (Math.min(index?.count ?? attributes.position.count, drawRange.count) / 3) * count * passes;
  });
  return { calls, triangles: Math.round(triangles) };
}

/** The draft with the idea that has the most on it: pieces first, then starfish and holes. */
export function fullestDraft(uses) {
  const weight = (level) => level.pieces.length * 100 + level.stars.length * 10 + level.holes.length;
  const found = loadDrafts().levels.filter(uses).sort((a, b) => weight(b) - weight(a));
  assert.ok(found.length, 'there is a draft with the idea');
  return found[0];
}

/**
 * @param {(level: import('../../../../src/contracts.js').Level) => boolean} uses
 * @param {(name: string) => boolean} isOwn whether a mesh belongs to the idea, by its name
 * @param {(text: string) => void} say
 */
export function withinBudget(uses, isOwn, say) {
  const level = fullestDraft(uses);
  for (const preset of /** @type {const} */ (['high', 'balanced', 'saver'])) {
    const { board, engine } = open(level, { preset });
    frames(board, 40);
    const all = workload(engine.scene, preset);
    const own = { calls: 0, triangles: 0 };
    engine.scene.traverseVisible((node) => {
      if (!isOwn(node.name)) return;
      const part = workload(node, preset);
      own.calls += part.calls;
      own.triangles += part.triangles;
    });
    say(`${preset}, draft ${level.id}: ${all.calls} calls and ${all.triangles} triangles, ${own.calls} and ${own.triangles} of the idea`);
    assert.ok(own.calls > 0, `${preset}: the idea is on the screen`);
    assert.ok(all.calls <= BUDGET[preset][0] && all.triangles <= BUDGET[preset][1], `${preset}: the board`);
    assert.ok(own.calls <= IDEAS[preset][0] && own.triangles <= IDEAS[preset][1], `${preset}: the idea`);
    board.dispose();
  }
}
