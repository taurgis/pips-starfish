/**
 * Nothing goes through anything at a porthole, measured in every level on the real board: nothing of
 * the place is in the porthole, the animal stays behind the pieces while it waits, and on its way
 * out it goes through no starfish, no piece that is left, no lamp, crab or Pip.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { isWon } from '../../../src/core/rules.js';
import { outline, where } from '../../../src/core/shape.js';
import { FIRST_LAYER, pieceDepth, starDepth, STAR_BACK, THICK } from '../../../src/render/figures/layout.js';
import { DEPTH } from '../../../src/render/places/anchors.js';
import { LEVELS } from '../../../src/levels/index.js';
import { studyOf } from '../../../tools/levels/graph.js';
import { vertices } from './meshes.mjs';
import { frames, open, run } from './stage.mjs';

/** How far the ink line of a piece reaches behind it. */
const INK = 0.022;
/** Nearer than this to a starfish, Pip, the lamp or the crab counts as touching. */
const NEAR = 0.05;
/** How far the arms of a starfish reach from her middle, and how far from the middle of the porthole
 *  and how soon she has made room (scene/friend.js). */
const ARM = 0.4;
const ROOM = 0.55;
const ROOM_S = 0.25;

const smooth = (k) => {
  const t = Math.max(0, Math.min(1, k));
  return t * t * (3 - 2 * t);
};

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

/** Who else stands about, one list of vertices for each: the starfish, Pip, the lamp, the crab. */
function others(scene, stars) {
  const found = [];
  scene.traverseVisible((mesh) => {
    if (!mesh.isMesh || mesh.userData.ink || mesh.name === 'animal') return;
    if (mesh.name === 'star bodies') {
      const all = vertices(mesh);
      const each = all.length / (mesh.skeleton.bones.length / 16);
      for (let i = 0; i < stars; i += 1) found.push({ name: `starfish ${i}`, all: all.slice(i * each, (i + 1) * each) });
      return;
    }
    for (let up = mesh; up; up = up.parent) {
      if (/pip|crab|hermit|lamp/i.test(up.name)) {
        found.push({ name: mesh.name, all: vertices(mesh), glass: /glass/.test(mesh.name) });
        return;
      }
    }
  });
  return found.filter((one) => one.all.length);
}

/** What the animal is touching of another, or null. */
function touches(body, other) {
  const low = [0, 1, 2].map((k) => Math.min(...other.all.map((v) => v[k])));
  const high = [0, 1, 2].map((k) => Math.max(...other.all.map((v) => v[k])));
  if (other.glass) {
    const centre = [0, 1, 2].map((k) => (low[k] + high[k]) / 2);
    const radius = (high[0] - low[0]) / 2;
    return body.some((v) => Math.hypot(v[0] - centre[0], v[1] - centre[1], v[2] - centre[2]) < radius - 0.01) ? 'the helmet' : null;
  }
  const inBox = body.filter((v) => v.every((c, k) => c > low[k] && c < high[k]));
  const near = inBox.some((v) => other.all.some((w) => (v[0] - w[0]) ** 2 + (v[1] - w[1]) ** 2 + (v[2] - w[2]) ** 2 < NEAR ** 2));
  return near ? other.name : null;
}

/** Whether something of the place, its ink line included, is in a porthole. */
function inPorthole(mesh, [x, y, r]) {
  const all = vertices(mesh);
  const index = mesh.geometry.index?.array;
  const count = index?.length ?? all.length;
  for (let i = 0; i < count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => all[index ? index[i + k] : i + k]);
    if (Math.max(a[2], b[2], c[2]) + INK <= DEPTH.glass || Math.min(a[2], b[2], c[2]) >= FIRST_LAYER) continue;
    if (Math.min(a[0], b[0], c[0]) > x + r || Math.max(a[0], b[0], c[0]) < x - r
      || Math.min(a[1], b[1], c[1]) > y + r || Math.max(a[1], b[1], c[1]) < y - r) continue;
    // Spots all over the triangle, its corners among them.
    for (let u = 0; u <= 6; u += 1) {
      for (let v = 0; u + v <= 6; v += 1) {
        const [px, py, pz] = [0, 1, 2].map((k) => a[k] + ((b[k] - a[k]) * u + (c[k] - a[k]) * v) / 6);
        if (pz + INK > DEPTH.glass + 0.001 && pz < FIRST_LAYER && Math.hypot(px - x, py - y) < 0.93 * r) return true;
      }
    }
  }
  return false;
}

/** Every hole where a starfish can be when the level is won. */
function endHoles(level) {
  const holes = new Set();
  for (const { state } of studyOf(level).nodes) if (isWon(level, state)) for (const hole of state.stars) holes.add(hole);
  return [...holes];
}

/** Whether the animal is in a starfish that sits in this hole, `t` seconds after it was freed. */
function inStar(body, level, hole, t) {
  const [wx, wy, r] = level.window;
  const [hx, hy] = level.holes[hole];
  const far = Math.hypot(hx - wx, hy - wy);
  const by = Math.max(0, r + ROOM - far) * smooth(t / ROOM_S);
  const x = hx + ((hx - wx) / far) * by;
  const y = hy + ((hy - wy) / far) * by;
  const z = starDepth(level.pieces.length);
  return body.some((v) => v[2] > z - STAR_BACK && v[2] < z + STAR_BACK && Math.hypot(v[0] - x, v[1] - y) < ARM);
}

/** @param {import('../../../src/contracts.js').Level} level */
function measure(level) {
  const at = open(level, { preset: 'saver' });
  const { scene } = at.engine;
  const find = (name) => scene.getObjectByName(name);
  const animal = () => {
    scene.updateMatrixWorld(true);
    return vertices(find('friend').getObjectByName('animal'));
  };
  const faults = new Set();

  // Nothing of the wall, or of what stands on the sand, is in the porthole.
  scene.updateMatrixWorld(true);
  find('place').children.filter((mesh) => mesh.name !== 'sand').forEach((mesh) => {
    if (inPorthole(mesh, level.window)) faults.add(`the ${mesh.name} of the place is in the porthole`);
  });

  // It waits, and pushes once: behind where the pieces begin.
  for (let step = 0; step < 26; step += 1) {
    frames(at.board, 8);
    if (Math.max(...animal().map((v) => v[2])) >= FIRST_LAYER - INK) faults.add('waiting, in front of the pieces');
  }
  // Played as a child would see it: what comes loose has gone before the next move.
  for (const move of level.plan) {
    at.board.play(at.session.play(move));
    run(at.board);
  }
  frames(at.board, 60);

  const ends = endHoles(level);
  at.board.free(() => {});
  for (let step = 0; step < 110; step += 1) {
    frames(at.board, 4);
    const body = animal();
    const t = (step + 1) * 4 / 60;
    const time = `${t.toFixed(1)} s`;
    at.board.picture.pieces.forEach((shown, i) => {
      if (!shown.there) return;
      const piece = level.pieces[i];
      const { line, r } = outline(piece);
      const spots = line.map((spot) => where(piece, shown.pose, spot));
      const depth = pieceDepth(i);
      if (body.some(([x, y, z]) => z > depth - INK && z < depth + THICK && fromLine([x, y], spots) < r)) {
        faults.add(`through piece ${i}, ${time}`);
      }
    });
    for (const hole of ends) if (inStar(body, level, hole, t)) faults.add(`through a starfish in hole ${hole}, ${time}`);
    if (step % 5 === 0) {
      for (const other of others(scene, level.stars.length)) {
        const what = touches(body, other);
        if (what) faults.add(`touches ${what}, ${time}`);
      }
    }
  }
  at.board.dispose();
  return [...faults];
}

test('in every level nothing goes through anything at the porthole', () => {
  const only = process.env.PIP_LEVELS?.split(',').map(Number);
  const wrong = {};
  for (const level of LEVELS.filter((one) => !only || only.includes(one.id))) {
    const faults = measure(level);
    if (faults.length) wrong[level.id] = faults.slice(0, 3);
  }
  assert.deepEqual(wrong, {});
});
