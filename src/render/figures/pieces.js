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
 * A look of its own for a kind of piece, as an idea brings one: the parts of `pieceParts`, painted,
 * with the first hole at the origin. It is drawn in the mesh of the wood.
 * @typedef {Record<string, (piece: Piece, preset: QualityPreset) => import('three').BufferGeometry[]>} Looks
 */

/**
 * The meshes of one set of pieces, not yet shown, made in small steps: two for each piece and one to
 * put them together. `made` is there once all steps have run.
 * @param {Piece[]} pieces @param {QualityPreset} preset @param {Looks} looks
 */
function builder(pieces, preset, looks) {
  const bones = createBones();
  const sets = { wood: [], iron: [] };
  const each = [];
  const geometries = [];
  const group = new Group();
  let skeleton = null;
  /** The shapes of the piece that is being made. */
  let drawn = [];

  /** The shapes of one piece, then glued to the rest: two steps, as each takes long on an old iPad. */
  function shape(piece) {
    drawn = (looks[piece.kind] ?? pieceParts)(piece, preset);
  }

  function add(piece, i) {
    const body = bones.add({ at: [0, 0, pieceDepth(i)] });
    const set = piece.kind === 'iron' ? sets.iron : sets.wood;
    // Built as deep as it lies, where its bone stands.
    set.push(merge(drawn.map((part) => bindTo(part, body))).translate(0, 0, pieceDepth(i)));
    drawn = [];
    if (piece.kind !== 'wood') {
      each.push({ body, weed: -1 });
      return;
    }
    const [x, y] = weedSpot(localShape(piece));
    const tuft = bones.add({ parent: body, at: [x, y, THICK] });
    // Built at its place, so that the bone turns it about its root.
    set.push(merge(weed(preset).map((part) => bindTo(part.translate(x, y, pieceDepth(i) + THICK), tuft))));
    each.push({ body, weed: tuft });
  }

  function join() {
    skeleton = bones.skeleton();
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
  }

  const steps = [...pieces.flatMap((piece, i) => [() => shape(piece), () => add(piece, i)]), join];
  let done = 0;
  const step = () => { if (done < steps.length) steps[done++](); };

  return {
    pieces,
    preset,
    group,
    bones: bones.bones,
    each,
    /** The steps that are left. */
    get steps() { return Array.from({ length: steps.length - done }, () => step); },
    finish() {
      while (done < steps.length) step();
    },
    dispose() {
      for (const geometry of geometries) geometry.dispose();
      for (const parts of Object.values(sets)) for (const part of parts) part.dispose();
      for (const part of drawn) part.dispose();
      skeleton?.dispose();
    },
  };
}

/**
 * @param {number} max the most pieces of a level
 * @param {{ preset?: QualityPreset, looks?: Looks }} [options]
 */
export function createPieces(max, { preset = 'balanced', looks = {} } = {}) {
  const group = new Group();
  group.name = 'pieces';
  let quality = preset;
  let calm = false;
  let time = 0;
  /** @type {Piece[]} */
  let shown = [];
  /** @type {(Pose|null)[]} */
  const poses = [];
  /** @type {ReturnType<typeof builder>|null} */
  let made = null;
  /** The next level's, made while the card is up. */
  let next = null;
  /** @param {Piece[]} pieces */
  const start = (pieces) => builder(pieces.slice(0, max), quality, looks);
  const isNext = (pieces) => next?.source === pieces && next.built.preset === quality;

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

  function drop() {
    next?.built.dispose();
    next = null;
  }

  /** The finished meshes of these pieces, those made ahead if they are. @param {Piece[]} pieces */
  function take(pieces) {
    let built;
    if (isNext(pieces)) {
      built = next.built;
      next = null;
    } else built = start(pieces);
    built.finish();
    return built;
  }

  return {
    group,
    /**
     * The pieces of a level that is to come, built without showing them, one small step at a time.
     * A `load` of the same list takes what is there and does the rest.
     * @param {Piece[]} pieces @returns {(() => void)[]}
     */
    ahead(pieces) {
      if (pieces === shown) return [];
      if (!isNext(pieces)) {
        drop();
        next = { source: pieces, built: start(pieces) };
      }
      return next.built.steps;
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
      drop();
      if (!made) return;
      const keep = poses.slice();
      free();
      made = take(shown);
      group.add(made.group);
      keep.forEach((pose, i) => set(i, pose));
    },
    dispose() {
      free();
      drop();
    },
  };
}
