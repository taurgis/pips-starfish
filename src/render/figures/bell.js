/**
 * @file The ship's bell: a bracket on the wreck and a bell that swings under it. Dull and tarnished
 * until it has rung, then golden with a shine on it, so that the two differ in grey too. Its ring is
 * drawn as two curved lines on each side, for a child that plays with the sound off: those are a
 * sign and stay dry.
 */

import {
  DoubleSide, Group, LatheGeometry, Mesh, MeshBasicMaterial, RingGeometry, Vector2,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { INK } from '../../shared/colors.js';
import { blob, box, cyl, DETAIL, merge, paint, paintAll, ring } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** From the middle of the bell up to where it hangs. Everything is built below that point. */
export const HANG = 0.33;
/** How far the bell reaches to each side. */
export const BELL_R = 0.29;

const DULL = { body: '#86a99d', lip: '#628379', spot: '#4f6f66' };
const GOLD = { body: '#ffd23f', lip: '#e39b23', spot: '#fff6cf' };
const WOOD = '#8a5a2f';
const DARK = '#4a4034';
const SIDES = { high: 24, balanced: 16, saver: 10 };

/** The side of the bell, from the lip up: [radius, height under the bracket]. */
const PROFILE = [
  [0.21, -0.54], [0.28, -0.56], [BELL_R, -0.52], [0.235, -0.46], [0.19, -0.37], [0.17, -0.25], [0.145, -0.165],
  [0.085, -0.125], [0.001, -0.115],
];

/** Shared, so that its program is made once. */
const lineMaterial = new MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: DoubleSide });

function body(preset, colours, shine) {
  const detail = DETAIL[preset];
  const lathe = new LatheGeometry(PROFILE.map(([x, y]) => new Vector2(x, y)), SIDES[preset]);
  lathe.deleteAttribute('uv');
  const parts = [
    paint(lathe, colours.body),
    ring({ c: [0, -0.53, 0], radius: BELL_R - 0.015, tube: 0.028, rot: [Math.PI / 2, 0, 0], seg: [5, SIDES[preset]] }, colours.lip),
    ring({ c: [0, -0.3, 0], radius: 0.177, tube: 0.016, rot: [Math.PI / 2, 0, 0], seg: [4, SIDES[preset]] }, colours.lip),
    blob({ c: [0, -0.59, 0.04], r: [0.075, 0.075, 0.075], seg: detail.small }, DARK),
    ring({ c: [0, -0.09, 0], radius: 0.045, tube: 0.018, seg: [4, 9] }, colours.lip),
  ];
  // A shine on gold, tarnish on a bell that has not rung.
  const marks = shine
    ? [[-0.09, -0.3, 0.028, 0.085, 0.18], [-0.13, -0.43, 0.022, 0.026, 0]]
    : [[0.07, -0.24, 0.035, 0.028, 0], [-0.09, -0.4, 0.045, 0.034, 0], [0.12, -0.43, 0.026, 0.022, 0]];
  for (const [x, y, rx, ry, turn] of marks) {
    const at = surface(y);
    const z = Math.sqrt(Math.max(0, at * at - x * x));
    parts.push(blob({ c: [x, y, z], r: [rx, ry, 0.016], seg: detail.tiny, rot: [0, 0, -turn] }, colours.spot));
  }
  return parts;
}

/** The radius of the bell at this height. */
function surface(y) {
  for (let i = 1; i < PROFILE.length; i += 1) {
    const [r0, y0] = PROFILE[i - 1];
    const [r1, y1] = PROFILE[i];
    if (y >= y0 && y <= y1 && y1 > y0) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return 0.17;
}

function bracket(preset) {
  const detail = DETAIL[preset];
  return [
    box({ c: [0, -0.055, 0], size: [0.52, 0.09, 0.3], radius: 0.035, detail }, WOOD),
    ...[-0.2, 0.2].map((x) => cyl({ c: [x, -0.055, 0.155], r: 0.028, len: 0.03, axis: 'z', sides: 8 }, DARK)),
  ];
}

/** Two arcs on each side of the bell, white on ink. */
function ringLines() {
  const parts = [];
  for (const [radius, reach] of [[0.4, 0.5], [0.54, 0.42]]) {
    for (const way of [0, Math.PI]) {
      const arc = (wide, spare, z, colour) => {
        const geometry = new RingGeometry(radius - wide / 2, radius + wide / 2, 10, 1, way - reach - spare, (reach + spare) * 2);
        geometry.deleteAttribute('uv');
        geometry.deleteAttribute('normal');
        geometry.translate(0, -HANG, z);
        return paintAll(geometry, colour);
      };
      parts.push(arc(0.09, 0.06, 0, INK), arc(0.045, 0, 0.012, '#ffffff'));
    }
  }
  const whole = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  return whole;
}

/**
 * The bell of one level. Put `object` at the middle of the bell, on the wall.
 * @param {'high'|'balanced'|'saver'} preset @param {number} front how far towards the child it reaches
 */
export function createBell(preset, front) {
  const object = new Group();
  object.name = 'bell';
  // Round as a lathe turns it, then pressed to the depth of the pieces that rest against it.
  const half = front / 2;
  const made = (parts) => merge(parts.map((part) => part.scale(1, 1, half / BELL_R).translate(0, 0, half)));
  const dull = made(body(preset, DULL, false));
  const gold = made(body(preset, GOLD, true));
  const wood = made(bracket(preset));
  const lines = ringLines();

  const solid = (geometry, name) => {
    const mesh = new Mesh(geometry, plainMaterial);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const ink = new Mesh(geometry, actorInk);
    ink.userData.ink = true;
    mesh.add(ink);
    return { mesh, ink };
  };

  const beam = solid(wood, 'bell bracket');
  beam.mesh.position.y = HANG;
  const swinging = solid(dull, 'bell body');
  swinging.mesh.position.y = HANG;
  const waves = new Mesh(lines, lineMaterial);
  waves.name = 'bell lines';
  waves.position.set(0, HANG, front + 0.02);
  waves.visible = false;
  object.add(beam.mesh, swinging.mesh, waves);

  return {
    object,
    get golden() { return swinging.mesh.geometry === gold; },
    /** @param {boolean} on */
    setGold(on) {
      const next = on ? gold : dull;
      swinging.mesh.geometry = next;
      swinging.ink.geometry = next;
    },
    /** How far it has swung about where it hangs, in radians. @param {number} angle */
    swing(angle) { swinging.mesh.rotation.z = angle; },
    /** The lines of its ring: none at 0, else how far they have spread, 1 when fully out. @param {number} k */
    waves(k) {
      waves.visible = k > 0;
      const size = 0.8 + 0.2 * k;
      waves.scale.set(size, size, 1);
      waves.position.y = HANG - HANG * (1 - size);
    },
    dispose() {
      for (const geometry of [dull, gold, wood, lines]) geometry.dispose();
    },
  };
}
