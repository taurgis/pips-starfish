/**
 * @file Nothing goes through anything at a porthole, measured in every level on the real board: the
 * animal stays behind its planks while it waits and pushes, nothing of the place is in the porthole,
 * the pieces pass in front of the planks, and on its way out the animal goes through no plank, lamp,
 * piece that is left, crab or Pip.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { outline, where } from '../../../src/core/shape.js';
import { pieceDepth, THICK } from '../../../src/render/figures/layout.js';
import { DEPTH } from '../../../src/render/places/anchors.js';
import { LEVELS } from '../../../src/levels/index.js';
import { halfPlanks, vertices } from './plank-boxes.mjs';
import { frames, open } from './stage.mjs';

/** How far the ink line of a piece reaches behind it. */
const INK = 0.022;
/** Nearer than this to Pip, the lamp or the crab counts as touching. */
const NEAR = 0.05;

/** How far a spot is from the line through the holes of a piece. */
function fromLine([px, py], line) {
  if (line.length === 1) return Math.hypot(px - line[0][0], py - line[0][1]);
  return Math.min(...line.slice(1).map((b, k) => {
    const a = line[k];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const along = dx * dx + dy * dy ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
    return Math.hypot(px - a[0] - along * dx, py - a[1] - along * dy);
  }));
}

/** The meshes of who else stands about: Pip and his helmet, the lamp, the hermit crab. */
function others(scene) {
  const found = [];
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.userData.ink || mesh.name === 'animal') return;
    for (let up = mesh; up; up = up.parent) {
      if (/pip|crab|hermit|lamp/i.test(up.name)) {
        found.push(mesh);
        return;
      }
    }
  });
  return found;
}

/** What the animal is touching of another mesh, or null. */
function touches(body, mesh) {
  const other = vertices(mesh);
  if (!other.length) return null;
  const low = [0, 1, 2].map((k) => Math.min(...other.map((v) => v[k])));
  const high = [0, 1, 2].map((k) => Math.max(...other.map((v) => v[k])));
  if (/glass/.test(mesh.name)) {
    const centre = [0, 1, 2].map((k) => (low[k] + high[k]) / 2);
    const radius = (high[0] - low[0]) / 2;
    return body.some((v) => Math.hypot(v[0] - centre[0], v[1] - centre[1], v[2] - centre[2]) < radius - 0.01) ? 'the helmet' : null;
  }
  const inBox = body.filter((v) => v.every((c, k) => c > low[k] && c < high[k]));
  const near = inBox.some((v) => other.some((w) => (v[0] - w[0]) ** 2 + (v[1] - w[1]) ** 2 + (v[2] - w[2]) ** 2 < NEAR ** 2));
  return near ? mesh.name : null;
}

/** Whether something of the place, its ink line included, is in a porthole, from its glass to the front of its planks. */
function inPorthole(mesh, [x, y, r], front) {
  const all = vertices(mesh);
  const index = mesh.geometry.index?.array;
  const count = index?.length ?? all.length;
  for (let i = 0; i < count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[index ? index[i + k] : i + k]);
    if (Math.max(a[2], b[2], c[2]) + INK <= DEPTH.glass || Math.min(a[2], b[2], c[2]) >= front) continue;
    if (Math.min(a[0], b[0], c[0]) > x + r || Math.max(a[0], b[0], c[0]) < x - r
      || Math.min(a[1], b[1], c[1]) > y + r || Math.max(a[1], b[1], c[1]) < y - r) continue;
    // Spots all over the triangle, its corners among them.
    for (let u = 0; u <= 6; u += 1) {
      for (let v = 0; u + v <= 6; v += 1) {
        const [px, py, pz] = [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * u + (c[k] - a[k]) * v) / 6);
        if (pz + INK > DEPTH.glass + 0.001 && pz < front && Math.hypot(px - x, py - y) < 0.93 * r) return true;
      }
    }
  }
  return false;
}

/** Whether a vertex of the animal is inside a plank that is still to be seen. */
const inPlank = (body, halves) => halves.some((half) => half.size > 0.05
  && body.some(([x, y, z]) => z > half.low && z < half.high && half.covers(x, y)));

/** @param {import('../../../src/contracts.js').Level} level */
function measure(level) {
  const at = open(level, { preset: 'saver' });
  const { scene } = at.engine;
  const [wx, wy, r] = level.window;
  const find = (name) => scene.getObjectByName(name);
  const animal = () => {
    scene.updateMatrixWorld(true);
    return vertices(find('friend').getObjectByName('animal'));
  };
  const planks = () => halfPlanks(find('planks'));
  const faults = new Set();
  const front = () => Math.max(...planks().map((half) => half.high));

  /** Every piece that is over the porthole lies in front of the planks. */
  const piecesClear = (note) => {
    scene.updateMatrixWorld(true);
    const most = front();
    find('pieces').traverseVisible((mesh) => {
      if (!mesh.isMesh || mesh.userData.ink) return;
      if (vertices(mesh).some(([x, y, z]) => z - INK < most && Math.hypot(x - wx, y - wy) < 1.15 * r)) {
        faults.add(`a piece is in the planks, ${note}`);
      }
    });
  };

  // Nothing of the wall, or of what stands on the sand, is in the porthole.
  scene.updateMatrixWorld(true);
  find('place').children.filter((mesh) => mesh.name !== 'sand').forEach((mesh) => {
    if (inPorthole(mesh, level.window, front())) faults.add(`the ${mesh.name} of the place is in the porthole`);
  });

  // It waits, and pushes once.
  for (let step = 0; step < 26; step += 1) {
    frames(at.board, 8);
    const body = animal();
    if (inPlank(body, planks())) faults.add('waiting, through a plank');
    if (Math.max(...body.map((v) => v[2])) >= Math.min(...planks().map((half) => half.low))) faults.add('waiting, in front of the planks');
  }
  for (const [n, move] of level.plan.entries()) {
    at.board.play(at.session.play(move));
    for (let step = 0; step < 60 && (step === 0 || at.board.lively); step += 1) {
      frames(at.board, 8);
      piecesClear(`move ${n}`);
    }
  }

  at.board.free(() => {});
  const about = others((scene.updateMatrixWorld(true), scene));
  for (let step = 0; step < 110; step += 1) {
    frames(at.board, 4);
    const body = animal();
    const time = `${((step * 4) / 60).toFixed(1)} s`;
    if (inPlank(body, planks())) faults.add(`through a plank, ${time}`);
    at.board.picture.pieces.forEach((shown, i) => {
      if (!shown.there) return;
      const piece = level.pieces[i];
      const { line, r: wide } = outline(piece);
      const spots = line.map((spot) => where(piece, shown.pose, spot));
      const depth = pieceDepth(i);
      if (body.some(([x, y, z]) => z > depth - INK && z < depth + THICK && fromLine([x, y], spots) < wide)) {
        faults.add(`through piece ${i}, ${time}`);
      }
    });
    if (step % 5 === 0) {
      for (const mesh of about) {
        const what = touches(body, mesh);
        if (what) faults.add(`touches ${what}, ${time}`);
      }
    }
  }
  at.board.dispose();
  return [...faults];
}

test('in every level nothing goes through anything at the porthole', () => {
  const wrong = {};
  for (const level of LEVELS) {
    const faults = measure(level);
    if (faults.length) wrong[level.id] = faults.slice(0, 3);
  }
  assert.deepEqual(wrong, {});
});
