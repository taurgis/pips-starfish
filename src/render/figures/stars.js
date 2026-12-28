/**
 * @file The starfish of a level: one mesh for their bodies, with shadow and ink line, and one for
 * their faces. The board says where each one is and what goes on; how she moves is in
 * `star-moves.js`. Where she is changes her trail by itself.
 */

import { Group } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { ASLEEP, STARS } from './colours.js';
import { starDepth } from './layout.js';
import { createBones, inkOf, skinned } from './rig.js';
import { armAngle, BONE, JOINT, PER_STAR } from './star-bones.js';
import { createPose, starPose } from './star-moves.js';
import { inSight } from './sight.js';
import { EYES, starBody, starFace } from './star-shape.js';

/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../../contracts.js').Point} Point */
/**
 * @typedef {{ x: number, y: number, z?: number, face?: number, lift?: number, look?: Point|null,
 *             reach?: Point|null, asleep?: boolean }} StarItem
 *  Where her middle is seen on the face of what is under her, which lies `face` deep (`sight.js`).
 *  `z` when left out is `starDepth(pieces)` of the last `load`. `lift`: 0 she holds on, 1 she is
 *  taken up. `look`: a point of the board that she watches, null for the child.
 *  `reach`: an open hole that she leans towards. `asleep`: blue, eyes shut, breathing slowly.
 */

/** Her size on the board: an arm reaches 0.45 from her middle, so that a piece still shows between two. */
const SIZE = 0.9;
/** Seconds that a moment lasts. */
const MOMENT = { bump: 0.55, wiggle: 0.7, cheer: 1.3 };

/** The bones of one starfish, in the order of `BONE`. */
function rest(bones) {
  const head = bones.add();
  for (const at of [[0, EYES.y, EYES.z], [0, EYES.y, EYES.z], [0, EYES.y, EYES.z + 0.012], [0, -0.052, 0.182], [0, -0.082, 0.186]]) {
    bones.add({ parent: head, at: /** @type {[number, number, number]} */ (at) });
  }
  const inner = [];
  for (let k = 0; k < 5; k++) {
    const a = armAngle(k);
    inner.push(bones.add({ parent: head, at: [Math.cos(a) * JOINT.inner, Math.sin(a) * JOINT.inner, 0], turn: a }));
  }
  // Under the inner joint, whose x runs along the arm.
  for (let k = 0; k < 5; k++) bones.add({ parent: inner[k], at: [JOINT.outer - JOINT.inner, 0, 0] });
}

/**
 * One copy of the template for each starfish, in her colour and bound to her own bones.
 * @param {number} max @param {{ geometry: import('three').BufferGeometry, colour(hex: string, out: Float32Array): void }} template
 */
function herd(max, { geometry, colour }) {
  const parts = [];
  for (let i = 0; i < max; i++) {
    const copy = geometry.clone();
    const skin = copy.attributes.skinIndex.array;
    for (let k = 0; k < skin.length; k++) skin[k] += i * PER_STAR;
    colour(STARS[i % STARS.length], /** @type {Float32Array} */ (copy.attributes.color.array));
    parts.push(copy);
  }
  const each = { index: geometry.index.count, vertex: geometry.attributes.position.count };
  const all = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return { all, each };
}

/**
 * @param {number} max
 * @param {{ preset?: QualityPreset }} [options]
 */
export function createStars(max, { preset = 'balanced' } = {}) {
  const group = new Group();
  group.name = 'stars';
  let quality = preset;
  let calm = false;
  let count = 0;
  let pieces = 3;
  /** The camera, or null: then she is drawn where she is said to be. @type {import('./sight.js').Eye|null} */
  let eye = null;
  const drawn = /** @type {[number, number]} */ ([0, 0]);
  let dirty = true;
  /** @type {any} */
  let made = null;

  const stars = Array.from({ length: max }, (_, i) => ({
    /** @type {StarItem|null} */ item: null,
    last: /** @type {[number, number]|null} */ (null),
    drag: /** @type {[number, number]} */ ([0, 0]),
    time: i * 1.73,
    bump: 0,
    wiggle: 0,
    cheer: 0,
    reachFar: 0,
    reachAt: 0,
    asleep: false,
    pose: createPose(),
  }));

  /**
   * The shapes in small steps: the body, the face, and then all starfish from those two.
   * @yields {() => void}
   */
  function* steps() {
    if (made) return;
    let body;
    let face;
    yield () => { body = starBody(quality); };
    yield () => { face = starFace(quality); };
    yield () => { if (!made) assemble(body, face); };
  }

  function assemble(bodyShape, faceShape) {
    const bones = createBones();
    for (let i = 0; i < max; i++) rest(bones);
    const skeleton = bones.skeleton();
    const awake = herd(max, bodyShape);
    const faces = herd(max, faceShape);
    const asleep = new Float32Array(bodyShape.geometry.attributes.position.count * 3);
    bodyShape.colour(ASLEEP, asleep);
    bodyShape.geometry.dispose();
    faceShape.geometry.dispose();
    const colours = { awake: awake.all.attributes.color.array.slice(), asleep };
    const body = skinned(awake.all, plainMaterial, 'star bodies');
    body.castShadow = true;
    body.receiveShadow = true;
    const ink = inkOf(body, actorInk);
    const face = skinned(faces.all, plainMaterial, 'star faces');
    body.add(...bones.roots);
    for (const mesh of [body, ink, face]) {
      mesh.bind(skeleton, mesh.matrixWorld);
      group.add(mesh);
    }
    made = { bones: bones.bones, skeleton, body, face, ink, colours, each: awake.each, faceEach: faces.each };
    for (const star of stars) star.asleep = false;
    range();
    dirty = true;
  }

  function make() {
    for (const step of steps()) step();
  }

  function range() {
    if (!made) return;
    made.body.geometry.setDrawRange(0, count * made.each.index);
    made.face.geometry.setDrawRange(0, count * made.faceEach.index);
    group.visible = count > 0;
  }

  function colour(i, asleep) {
    const { body, colours, each } = made;
    const from = i * each.vertex * 3;
    const attribute = body.geometry.attributes.color;
    attribute.array.set(asleep ? colours.asleep : colours.awake.subarray(from, from + each.vertex * 3), from);
    attribute.needsUpdate = true;
    stars[i].asleep = asleep;
  }

  /** Put the bones of one starfish where her pose says. */
  function write(i) {
    const star = stars[i];
    const item = star.item;
    const at = i * PER_STAR;
    const bone = (n) => made.bones[at + n];
    const head = bone(BONE.head);
    if (!item) {
      head.scale.setScalar(0);
      return;
    }
    const reach = item.reach ? Math.atan2(item.reach[1] - item.y, item.reach[0] - item.x) : null;
    if (reach !== null) star.reachAt = reach;
    const look = item.look ?? item.reach;
    const asleep = Boolean(item.asleep);
    const pose = starPose(star.pose, {
      lift: item.lift ?? 0,
      reach: star.reachFar > 0 ? star.reachAt : null,
      reachFar: star.reachFar,
      asleep,
      look: look ? [look[0] - item.x, look[1] - item.y] : null,
      drag: star.drag,
      bump: star.bump,
      wiggle: star.wiggle,
      cheer: star.cheer,
    }, calm ? 0 : star.time, calm);
    if (asleep !== star.asleep) colour(i, asleep);

    const depth = (item.z ?? starDepth(pieces)) + pose.rise;
    const [x, y] = inSight(eye, item.x + pose.shift, item.y, depth, item.face, drawn);
    head.position.set(x, y, depth);
    head.rotation.set(pose.tiltX, pose.tiltY, pose.turn);
    head.scale.setScalar(pose.size * SIZE);
    for (let k = 0; k < 5; k++) {
      const arm = pose.arms[k];
      const inner = bone(BONE.inner + k);
      const outer = bone(BONE.outer + k);
      // A turn about the arm's own y lifts its end towards the child.
      inner.rotation.set(0, -arm.curl * 0.35, armAngle(k) + arm.side * 0.55, 'ZYX');
      inner.scale.x = arm.long;
      outer.rotation.set(0, -arm.curl * 0.9, arm.side * 0.45 + arm.tip, 'ZYX');
    }
    const eyes = bone(BONE.eyes);
    eyes.scale.set(pose.shut ? 0 : 1, pose.open, pose.shut ? 0 : 1);
    const pupils = bone(BONE.pupils);
    pupils.position.set(pose.lookX * 0.022, EYES.y + pose.lookY * 0.024, EYES.z);
    pupils.scale.set(pose.shut ? 0 : 1, pose.open, pose.shut ? 0 : 1);
    const lids = bone(BONE.lids);
    lids.scale.setScalar(pose.shut);
    // Bowed up when she squints, down when she sleeps.
    lids.rotation.z = pose.asleep ? Math.PI : 0;
    lids.position.y = EYES.y + (pose.asleep ? -0.012 : 0);
    bone(BONE.smile).scale.setScalar(pose.smile);
    bone(BONE.oh).scale.setScalar(pose.oh);
  }

  function writeAll() {
    if (!made) return;
    for (let i = 0; i < max; i++) write(i);
    dirty = false;
  }

  return {
    group,
    /** The shapes, built before their first use, one small step at a time. */
    prepare: steps,
    /** A new level: so many starfish, in a level with so many pieces. */
    load(stars_, pieces_) {
      make();
      count = Math.min(max, stars_);
      pieces = pieces_;
      for (const star of stars) {
        star.item = null;
        star.last = null;
        star.bump = 0;
        star.wiggle = 0;
        star.cheer = 0;
        star.reachFar = 0;
        star.drag[0] = 0;
        star.drag[1] = 0;
      }
      range();
      dirty = true;
    },
    /** From where the board is looked at. @param {import('./sight.js').Eye|null} next kept as it is given */
    seenFrom(next) {
      eye = next;
      dirty = true;
    },
    /** @param {number} i @param {StarItem} item kept as it is given: give a new one or call again after a change */
    set(i, item) {
      stars[i].item = item;
      dirty = true;
    },
    /** A piece has come to rest against her: she squints and curls. */
    bump(i) { stars[i].bump = 1; },
    /** She cannot do what was asked: a short shake. */
    wiggle(i) { stars[i].wiggle = 1; },
    /** She waves. */
    cheer(i) { stars[i].cheer = 1; },
    /** Everything where it is said to be, at once: no trail, no moment left over. */
    settle() {
      for (const star of stars) {
        star.last = null;
        star.drag[0] = 0;
        star.drag[1] = 0;
        star.bump = 0;
        star.wiggle = 0;
        star.cheer = 0;
        star.reachFar = star.item?.reach ? 1 : 0;
      }
      dirty = true;
      writeAll();
    },
    setCalm(next) {
      calm = next;
      dirty = true;
    },
    /** @param {number} dt seconds */
    update(dt) {
      if (!made) return;
      const step = Math.min(dt, 0.05);
      for (let i = 0; i < count; i++) {
        const star = stars[i];
        const item = star.item;
        if (!item) continue;
        star.time += step;
        for (const moment of /** @type {const} */ (['bump', 'wiggle', 'cheer'])) {
          star[moment] = Math.max(0, star[moment] - step / MOMENT[moment]);
        }
        const wanted = item.reach ? 1 : 0;
        star.reachFar += (wanted - star.reachFar) * Math.min(1, step * 12);
        if (Math.abs(wanted - star.reachFar) < 0.01) star.reachFar = wanted;
        if (step > 0) {
          const ease = Math.min(1, step * 10);
          const vx = star.last ? (item.x - star.last[0]) / step : 0;
          const vy = star.last ? (item.y - star.last[1]) / step : 0;
          star.drag[0] += (Math.max(-8, Math.min(8, vx)) - star.drag[0]) * ease;
          star.drag[1] += (Math.max(-8, Math.min(8, vy)) - star.drag[1]) * ease;
          star.last ??= [0, 0];
          star.last[0] = item.x;
          star.last[1] = item.y;
        }
        write(i);
      }
      if (dirty) writeAll();
    },
    /** @param {QualityPreset} next */
    setPreset(next) {
      if (next === quality) return;
      this.dispose();
      quality = next;
      make();
    },
    dispose() {
      if (!made) return;
      made.body.geometry.dispose();
      made.face.geometry.dispose();
      made.skeleton.dispose();
      group.clear();
      made = null;
    },
  };
}
