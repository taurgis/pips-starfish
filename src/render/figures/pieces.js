/**
 * @file The pieces of a level: one mesh for all wood and one for all iron, each with its shadow and
 * ink line. They are made once for a level; a piece moves by the few numbers of its `Pose`.
 */

import { Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { merge } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { pieceDepth, THICK } from './layout.js';
import { localShape } from './piece-outline.js';
import { pieceParts, weed, weedSpot } from './piece-shape.js';
import { bindTo, createBones, inkOf, skinned } from './rig.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').Piece} Piece */
/** @typedef {import('../../contracts.js').Pose} Pose */

/**
 * The meshes of one set of pieces, not yet shown.
 * @param {Piece[]} pieces @param {QualityPreset} preset
 */
function build(pieces, preset) {
  const bones = createBones();
  const sets = { wood: [], iron: [] };
  const each = pieces.map((piece, i) => {
    const body = bones.add({ at: [0, 0, pieceDepth(i)] });
    const set = piece.kind === 'iron' ? sets.iron : sets.wood;
    // Built as deep as it lies, where its bone stands.
    set.push(merge(pieceParts(piece, preset).map((part) => bindTo(part, body))).translate(0, 0, pieceDepth(i)));
    if (piece.kind !== 'wood') return { body, weed: -1 };
    const [x, y] = weedSpot(localShape(piece));
    const tuft = bones.add({ parent: body, at: [x, y, THICK] });
    // Built at its place, so that the bone turns it about its root.
    set.push(merge(weed(preset).map((part) => bindTo(part.translate(x, y, pieceDepth(i) + THICK), tuft))));
    return { body, weed: tuft };
  });
  const skeleton = bones.skeleton();
  const group = new Group();
  const geometries = [];
  for (const [kind, parts] of Object.entries(sets)) {
    if (!parts.length) continue;
    const geometry = mergeGeometries(parts, false);
    for (const part of parts) part.dispose();
    const mesh = skinned(geometry, plainMaterial, kind);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    geometries.push(geometry);
    group.add(mesh, inkOf(mesh, actorInk));
  }
  if (group.children.length) group.children[0].add(...bones.roots);
  for (const mesh of group.children) /** @type {any} */ (mesh).bind(skeleton, mesh.matrixWorld);
  return {
    group,
    bones: bones.bones,
    each,
    dispose() {
      for (const geometry of geometries) geometry.dispose();
      skeleton.dispose();
    },
  };
}

/**
 * @param {number} max the most pieces of a level
 * @param {{ preset?: QualityPreset }} [options]
 */
export function createPieces(max, { preset = 'balanced' } = {}) {
  const group = new Group();
  group.name = 'pieces';
  let quality = preset;
  let calm = false;
  let time = 0;
  /** @type {Piece[]} */
  let shown = [];
  /** @type {(Pose|null)[]} */
  const poses = [];
  /** @type {ReturnType<typeof build>|null} */
  let made = null;
  /** The next level's, made while the card is up. */
  let next = null;

  function free() {
    group.clear();
    made?.dispose();
    made = null;
  }

  /** @param {number} i @param {Pose|null} pose @param {{ z?: number, scale?: number }} [how] */
  function set(i, pose, { z, scale = 1 } = {}) {
    poses[i] = pose;
    const spec = made?.each[i];
    if (!spec) return;
    const bone = made.bones[spec.body];
    if (!pose) {
      bone.scale.setScalar(0);
      return;
    }
    bone.position.set(pose[1], pose[2], z ?? pieceDepth(i));
    bone.rotation.z = pose[0];
    bone.scale.set(scale, scale, 1);
    sway(i);
  }

  /** The weed keeps pointing up, whatever the piece does, and waves a little. */
  function sway(i) {
    const spec = made.each[i];
    const pose = poses[i];
    if (spec.weed < 0 || !pose) return;
    made.bones[spec.weed].rotation.z = -pose[0] + (calm ? 0 : Math.sin(time * 1.6 + i * 2.1) * 0.12);
  }

  /** @param {Piece[]} pieces */
  function take(pieces) {
    if (next?.pieces === pieces && next.preset === quality) {
      const ready = next.made;
      next = null;
      return ready;
    }
    return build(pieces.slice(0, max), quality);
  }

  return {
    group,
    /** Build the pieces of a level that is to come, without showing them. @param {Piece[]} pieces */
    ahead(pieces) {
      if (pieces === shown || (next?.pieces === pieces && next.preset === quality)) return;
      next?.made.dispose();
      next = { pieces, preset: quality, made: build(pieces.slice(0, max), quality) };
    },
    /** A new level. Every piece stands as it hangs at the start. @param {Piece[]} pieces */
    load(pieces) {
      const ready = take(pieces);
      free();
      made = ready;
      shown = pieces;
      poses.length = 0;
      group.add(made.group);
      pieces.slice(0, max).forEach((piece, i) => set(i, [0, piece.holes[0][0], piece.holes[0][1]]));
    },
    set,
    setCalm(value) {
      calm = value;
      if (made) made.each.forEach((_, i) => sway(i));
    },
    /** @param {number} dt seconds */
    update(dt) {
      if (!made || calm) return;
      time += dt;
      for (let i = 0; i < made.each.length; i++) sway(i);
    },
    /** @param {QualityPreset} value */
    setPreset(value) {
      if (value === quality) return;
      quality = value;
      next?.made.dispose();
      next = null;
      if (!made) return;
      const keep = poses.slice();
      free();
      made = build(shown.slice(0, max), quality);
      group.add(made.group);
      keep.forEach((pose, i) => set(i, pose));
    },
    dispose() {
      free();
      next?.made.dispose();
      next = null;
    },
  };
}
