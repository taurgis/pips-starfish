/**
 * @file One starfish as geometry: a soft five-armed body, and her face with the dots on her arms.
 * Both are built at the origin with arm 0 pointing up, and bound to the bones of `star-bones.js`.
 */

import {
  BufferAttribute, BufferGeometry, CircleGeometry, Color, TorusGeometry,
} from 'three';
import { INK } from '../../shared/colors.js';
import { blob, merge, paint } from '../engine/geo.js';
import { armAngle, armWeights, BONE } from './star-bones.js';
import { bindTo } from './rig.js';

/** The tip of an arm, and the hollow between two arms, from her middle. */
export const TIP = 0.5;
const HOLLOW = 0.265;
/** Half the angle of one arm's part of the circle. */
const SECTOR = (Math.PI * 2) / 5;

/** Per quality: points around one arm, and rings from the middle outwards. */
const GRAIN = {
  high: { around: 10, rings: [0.22, 0.42, 0.62, 0.8, 0.93, 1], dots: 8, eye: [10, 7], small: [7, 5], arc: [4, 9] },
  balanced: { around: 6, rings: [0.34, 0.62, 0.86, 1], dots: 6, eye: [8, 5], small: [6, 4], arc: [3, 7] },
  saver: { around: 6, rings: [0.4, 0.72, 1], dots: 5, eye: [6, 4], small: [5, 3], arc: [3, 5] },
};

/** How far her outline lies from the middle, in this direction. @param {number} angle from arm 0 */
export function reachOf(angle) {
  const k = 0.5 + 0.5 * Math.cos(angle * 5);
  return HOLLOW + (TIP - HOLLOW) * k ** 1.7;
}

/** How high her back bulges at this place. @param {number} s 0 middle, 1 outline @param {number} r from the middle */
function dome(s, r) {
  return (0.05 + 0.13 * (1 - s * s) ** 0.6) * (1 - 0.3 * (r / TIP) ** 2);
}

/** The body: rings from the middle out, the edge, and a flat underside. */
function skin(grain) {
  const n = grain.around * 5;
  const position = [0, 0, dome(0, 0)];
  const index = [];
  /** @param {number} s @param {(r: number) => number} z */
  const ring = (s, z) => {
    const first = position.length / 3;
    for (let j = 0; j < n; j++) {
      const a = (j / grain.around) * SECTOR;
      const r = reachOf(a) * s;
      position.push(Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r, z(r));
    }
    return first;
  };
  const band = (inner, outer) => {
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      index.push(inner + j, outer + j, outer + k, inner + j, outer + k, inner + k);
    }
  };
  let last = -1;
  for (const s of grain.rings) {
    const next = ring(s, (r) => dome(s, r));
    if (last < 0) for (let j = 0; j < n; j++) index.push(0, next + j, next + ((j + 1) % n));
    else band(last, next);
    last = next;
  }
  const under = ring(0.9, () => -0.07);
  band(last, under);
  const middle = position.length / 3;
  position.push(0, 0, -0.07);
  for (let j = 0; j < n; j++) index.push(middle, under + ((j + 1) % n), under + j);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * The body, to be coloured for each starfish: darker towards the underside, lighter on the top and
 * along the middle of each arm. `colour(hex, out)` fills the colours of one starfish.
 * @param {keyof typeof GRAIN} preset
 */
export function starBody(preset) {
  // Each vertex keeps how much of her colour it takes, and how much white.
  const shade = [];
  const geometry = paint(skin(GRAIN[preset]), (x, y, z, nx, ny, nz, out) => {
    const white = Math.max(0, ny * 0.12);
    shade.push((1 - 0.3 * Math.max(0, 0.55 - nz * 0.55 - ny * 0.2)) * (1 - white), white);
    out.setRGB(1, 1, 1);
  });
  bindTo(geometry, (x, y) => armWeights(x, y));
  const base = new Color();
  return {
    geometry: merge([geometry]),
    /** @param {string} hex @param {Float32Array} out three numbers for each vertex */
    colour(hex, out) {
      base.set(hex);
      for (let i = 0; i < shade.length / 2; i++) {
        const mul = shade[i * 2];
        const add = shade[i * 2 + 1];
        out[i * 3] = base.r * mul + add;
        out[i * 3 + 1] = base.g * mul + add;
        out[i * 3 + 2] = base.b * mul + add;
      }
    },
  };
}

/** A flat round spot that looks at the child. */
function spot(x, y, z, rx, ry, sides, colour, tint = 0) {
  const geometry = new CircleGeometry(1, sides);
  geometry.deleteAttribute('uv');
  geometry.scale(rx, ry, 1);
  geometry.translate(x, y, z);
  return paint(geometry, colour, tint);
}

/** A bent stroke: a smile, a closed eye. `turn` rotates the half circle. */
function stroke(x, y, z, radius, thick, turn, grain, colour) {
  const geometry = new TorusGeometry(radius, thick, grain.arc[0], grain.arc[1], Math.PI);
  geometry.deleteAttribute('uv');
  geometry.rotateZ(turn);
  geometry.translate(x, y, z);
  return paint(geometry, colour);
}

/** The middle of the two eyes; the bones of the eyes stand here. */
export const EYES = Object.freeze({ x: 0.098, y: 0.045, z: 0.175 });

/**
 * Everything that lies on top of the body: eyes, closed eyes, mouth, cheeks and the dots on the
 * arms. Without an ink line of its own. `colour(hex, out)` as for the body: only the dots take it.
 * @param {keyof typeof GRAIN} preset
 */
export function starFace(preset) {
  const grain = GRAIN[preset];
  const parts = [];
  const add = (bone, geometry) => parts.push(bindTo(geometry, bone));
  for (const side of [-1, 1]) {
    const x = EYES.x * side;
    add(BONE.eyes, blob({ c: [x, EYES.y, EYES.z], r: [0.074, 0.088, 0.028], seg: grain.eye }, '#ffffff'));
    add(BONE.pupils, blob({ c: [x - 0.008 * side, EYES.y - 0.008, EYES.z + 0.022], r: [0.046, 0.058, 0.02], seg: grain.small }, INK));
    add(BONE.pupils, spot(x + 0.012, EYES.y + 0.022, EYES.z + 0.046, 0.018, 0.018, grain.dots, '#ffffff'));
    add(BONE.lids, stroke(x, EYES.y - 0.02, EYES.z + 0.012, 0.055, 0.017, 0, grain, INK));
    add(BONE.head, spot(0.175 * side, -0.052, 0.176, 0.042, 0.027, grain.dots, '#ff9d8a'));
  }
  add(BONE.smile, stroke(0, -0.052, 0.182, 0.044, 0.013, Math.PI, grain, INK));
  add(BONE.oh, spot(0, -0.082, 0.186, 0.03, 0.036, grain.dots + 2, INK));
  for (let k = 0; k < 5; k++) {
    const a = armAngle(k);
    for (const [r, size] of [[0.3, 0.034], [0.395, 0.025]]) {
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      const s = r / reachOf(k * SECTOR);
      // A tint of 1 marks what takes her colour.
      const dot = spot(x, y, dome(s, r) + 0.008, size, size, grain.dots, '#ffffff', 1);
      parts.push(bindTo(dot, armWeights(x, y)));
    }
  }
  const geometry = merge(parts);
  const fixed = geometry.attributes.color.array.slice();
  const tint = geometry.attributes.tint.array;
  const base = new Color();
  const white = new Color('#ffffff');
  return {
    geometry,
    /** @param {string} hex @param {Float32Array} out */
    colour(hex, out) {
      base.set(hex).lerp(white, 0.62);
      out.set(fixed);
      tint.forEach((marked, i) => { if (marked) base.toArray(out, i * 3); });
    },
  };
}
