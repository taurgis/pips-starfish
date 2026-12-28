/**
 * @file Anemones, each round a hole, all in one skinned mesh and its ink line. Open, she is a flat
 * crown of tentacles that wave in the water. Closing, as a real one does when the sea leaves her, the
 * tentacles shorten and curl to the middle and the rim of her body is drawn over them, until she is
 * one smooth, creased knob over the hole. With a starfish in her hole, short arms come round and lie
 * over that starfish instead.
 *
 * Everything round the hole is flat enough to lie under the lowest piece. No rules here.
 */

import { Color, Group, SphereGeometry, TorusGeometry } from 'three';
import { blob, merge, paint, tube } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';
import { bindTo, createBones, inkOf, skinned } from './rig.js';

const BODY = '#d565b9';
const CREASE = '#7d2a70';
const ARM = '#ff8fd8';
const TIP = '#fff0a8';
/** Tentacles round a free hole, and arms that hold. */
const CROWN = 10;
const HOLD = 8;
/** From the middle of the hole: where the crown grows, and where the holding arms start. */
const ROOT = 0.34;
const HOLD_AT = 0.57;
/** How long one part of a tentacle is. */
const HALF = 0.12;
/** The height of the closed knob where nothing lies over it, and under a piece. */
const HIGH = 0.11;
const LOW = 0.012;
/** How flat the crown is: its tubes are round, then pressed against the wall. */
const PRESS = 0.22;

const GRAIN = {
  high: { collar: [5, 24], cap: [20, 8], steps: 3, sides: 6, bead: [6, 4] },
  balanced: { collar: [4, 16], cap: [14, 6], steps: 2, sides: 4, bead: [5, 3] },
  saver: { collar: [3, 12], cap: [12, 5], steps: 2, sides: 4, bead: [5, 3] },
};

const arm = new Color(ARM);
const light = new Color(TIP);

/** A soft tube along these points, lighter towards its end. */
const limb = (grain, path, from, to, shade = [0, 1]) => tube({
  path, steps: grain.steps, sides: grain.sides,
  radius: (t) => from + (to - from) * t,
  color: (t, _theta, out) => out.copy(arm).lerp(light, shade[0] + (shade[1] - shade[0]) * t),
});

const bead = (grain, x, y, z, r) => blob({ c: [x, y, z], r: [r, r, r], seg: grain.bead }, TIP);

const press = (geometry) => geometry.scale(1, 1, PRESS);

/** The creased knob: darker in the folds that run into its mouth. */
function knob(grain) {
  const geometry = new SphereGeometry(1, grain.cap[0], grain.cap[1], 0, Math.PI * 2, 0, Math.PI / 2);
  geometry.rotateX(Math.PI / 2);
  geometry.deleteAttribute('uv');
  geometry.scale(0.31, 0.31, HIGH);
  const body = new Color(BODY);
  const fold = new Color(CREASE);
  return paint(geometry, (x, y, _z, _nx, _ny, _nz, out) => {
    const far = Math.hypot(x, y) / 0.31;
    const crease = Math.cos(Math.atan2(y, x) * 5) > 0.45 && far > 0.12 && far < 0.92;
    out.copy(far < 0.16 ? fold : body);
    if (crease) out.lerp(fold, 0.8);
  });
}

/** All shapes of one anemone at rest, round [0, 0], and its bones. */
function one(bones, grain, parts) {
  const root = bones.add();
  const add = (bone, geometry) => parts.push(merge([bindTo(geometry, bone)]));
  const collar = bones.add({ parent: root });
  const ring = new TorusGeometry(ROOT - 0.005, 0.05, grain.collar[0], grain.collar[1]);
  ring.deleteAttribute('uv');
  add(collar, paint(press(ring), ARM));
  const cap = bones.add({ parent: root });
  add(cap, knob(grain));
  const crown = Array.from({ length: CROWN }, () => {
    const base = bones.add({ parent: root });
    const tip = bones.add({ parent: base, at: [HALF, 0, 0] });
    add(base, press(limb(grain, [[0, 0, 0], [HALF, 0, 0]], 0.052, 0.042, [0, 0.4])));
    add(tip, press(limb(grain, [[HALF, 0, 0], [HALF * 1.85, 0, 0]], 0.042, 0.032, [0.4, 0.9])));
    add(tip, press(bead(grain, HALF * 1.85, 0, 0, 0.048)));
    return { base, tip };
  });
  const hold = Array.from({ length: HOLD }, () => {
    const base = bones.add({ parent: root });
    // Out from her body, over the arm of the starfish, and curled at the end.
    add(base, limb(grain, [[0, 0, -0.09], [0.11, 0, 0.02], [0.22, 0.025, 0.03], [0.27, 0.095, 0]], 0.062, 0.036));
    add(base, bead(grain, 0.27, 0.095, 0, 0.044));
    return base;
  });
  return { root, collar, cap, crown, hold };
}

const smooth = (k) => k * k * (3 - 2 * k);
const clamp01 = (k) => Math.min(1, Math.max(0, k));

/**
 * @param {number} count how many of them
 * @param {'high'|'balanced'|'saver'} preset
 */
export function createAnemones(count, preset) {
  const grain = GRAIN[preset];
  const bones = createBones();
  const parts = [];
  const all = Array.from({ length: count }, () => one(bones, grain, parts));
  const geometry = merge(parts);
  const skeleton = bones.skeleton();
  const mesh = skinned(geometry, plainMaterial, 'anemones');
  mesh.receiveShadow = true;
  const ink = inkOf(mesh, actorInk);
  ink.name = 'anemones ink';
  mesh.add(...bones.roots);
  const object = new Group();
  object.name = 'anemone';
  object.add(mesh, ink);
  mesh.bind(skeleton, mesh.matrixWorld);
  ink.bind(skeleton, mesh.matrixWorld);
  const at = bones.bones;
  // By name, for the tests.
  for (const spec of all) {
    at[spec.cap].name = 'knob';
    for (const bone of spec.hold) at[bone].name = 'hold';
  }

  return {
    object,
    /**
     * @param {number} i
     * @param {{ x: number, y: number, open: number, covered: boolean, hold: number, holdZ: number,
     *           holdX?: number, holdY?: number, squeeze: number, wave: number }} how `open` 1: the
     *   hole is free. `hold` 1: the arms lie over the starfish, their ends at `holdZ`, moved by
     *   `holdX` and `holdY` to lie round her as she is seen. `squeeze` 0 to 1: they grip tighter. `wave`:
     *   seconds for the water to move her by, or a negative number for none.
     */
    set(i, { x, y, open, covered, hold, holdX = 0, holdY = 0, holdZ, squeeze, wave }) {
      const spec = all[i];
      if (!spec) return;
      const shut = 1 - open;
      const waves = wave >= 0;
      at[spec.root].position.set(x, y, 0.008);
      // The knob grows out of the rim once the tentacles are on their way in.
      const drawn = smooth(clamp01((shut - 0.3) / 0.7));
      at[spec.cap].scale.set(Math.max(0.001, drawn), Math.max(0.001, drawn), covered ? LOW / HIGH : 1);
      at[spec.collar].scale.setScalar(1 - 0.05 * drawn);
      const long = 1 - smooth(clamp01(shut / 0.75));
      spec.crown.forEach(({ base, tip }, k) => {
        const way = (k / CROWN) * Math.PI * 2 + 0.3;
        const phase = wave * 1.7 + k * 1.9 + i * 2.7;
        const far = ROOT - 0.1 * smooth(shut);
        at[base].position.set(Math.cos(way) * far, Math.sin(way) * far, 0);
        at[base].rotation.z = way + (waves ? 0.2 * Math.sin(phase) * open : 0);
        at[base].scale.set(Math.max(0.001, long), long > 0.02 ? 1 : 0.001, 1);
        // The end follows a little later, and curls in as she closes.
        at[tip].rotation.z = (waves ? 0.45 * Math.sin(phase - 1.1) * open : 0.15) + 1.9 * smooth(clamp01(shut * 1.6));
      });
      spec.hold.forEach((bone, k) => {
        const way = (k / HOLD) * Math.PI * 2 + 0.5;
        const grip = smooth(clamp01(hold));
        const from = HOLD_AT - 0.035 * squeeze;
        at[bone].position.set(Math.cos(way) * from + holdX, Math.sin(way) * from + holdY, holdZ - 0.008);
        at[bone].rotation.z = way + Math.PI + (waves ? 0.05 * Math.sin(wave * 1.3 + k * 2.2) : 0);
        at[bone].scale.setScalar(Math.max(0.001, grip));
      });
    },
    dispose() {
      geometry.dispose();
      skeleton.dispose();
    },
  };
}
