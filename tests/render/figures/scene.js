/** The fullest board of docs/architecture.md section 5, and what it costs to draw. */
import { QUALITY } from '../../../src/render/engine/quality.js';
import { createMarks, createPieces, createStars } from '../../../src/render/figures/index.js';

/** @typedef {import('../../../src/contracts.js').Piece} Piece */

/** Five pieces: wood and iron, long, bent and round. @type {Piece[]} */
export const PIECES = [
  { kind: 'wood', holes: [[-2, 2], [-1, 2], [0, 2], [1, 2]] },
  { kind: 'iron', holes: [[-2, 1], [-1, 1], [0, 1], [1, 1]] },
  { kind: 'iron', holes: [[-2, -0.5], [-1, 0.3]], body: { line: [[-2, -0.5], [-1, 0.3], [0, -0.3]] } },
  { kind: 'wood', holes: [[1, -0.5]], body: { line: [[1, -0.5]], r: 0.75 } },
  { kind: 'wood', holes: [[-1, -1.5], [0, -1.5], [1, -1.5]] },
];

export function fullBoard(preset) {
  const pieces = createPieces(8, { preset });
  const stars = createStars(12, { preset });
  const marks = createMarks({ preset });
  pieces.load(PIECES);
  stars.load(9, PIECES.length);
  marks.load(PIECES.length);
  for (let i = 0; i < 9; i++) stars.set(i, { x: -2 + (i % 5), y: -2.5 + Math.floor(i / 5) });
  marks.set({
    rings: [{ x: 2, y: 2 }, { x: 2, y: 1 }],
    halo: { x: -2, y: -2.5 },
    glow: { piece: PIECES[2], pose: [0, -2, -0.5], index: 2 },
    hand: { x: 1, y: 1 },
  });
  stars.update(1 / 60);
  return {
    pieces,
    stars,
    marks,
    dispose() {
      pieces.dispose();
      stars.dispose();
      marks.dispose();
    },
  };
}

const trianglesOf = (mesh) => {
  const geometry = mesh.geometry;
  const whole = geometry.index?.count ?? geometry.attributes.position.count;
  return (Math.min(whole, geometry.drawRange.count) / 3) * (mesh.isInstancedMesh ? mesh.count : 1);
};

/** Draw calls and triangles of one group, with the shadow and ink passes of this quality. */
export function workload(root, preset) {
  const settings = QUALITY[preset];
  let calls = 0;
  let triangles = 0;
  root.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible || (mesh.userData.ink && !settings.actorInk)) return;
    const passes = mesh.castShadow && settings.shadows ? 2 : 1;
    calls += passes;
    triangles += trianglesOf(mesh) * passes;
  });
  return { calls, triangles };
}
