/**
 * @file The sailor's cap of the guard: a flat white crown on a blue band with a red tuft. It reads by
 * its shape, also in grey and on a small screen. It sits on her upper arm, above her eyes, and its
 * middle is where her middle is.
 */

import { Group, Mesh } from 'three';
import { blob, cyl, merge } from '../engine/geo.js';
import { actorInk, plainMaterial } from '../engine/materials.js';

/** How high above her middle the band is, and how far the cap reaches above it. */
export const BAND_Y = 0.21;

export function createCap() {
  const parts = [
    cyl({ c: [0, BAND_Y, 0], r: 0.15, top: 0.17, len: 0.075, sides: 16 }, '#1d4e89'),
    blob({ c: [0, BAND_Y + 0.075, 0], r: [0.245, 0.062, 0.15], seg: [16, 8] }, '#ffffff'),
    blob({ c: [0, BAND_Y + 0.15, 0.01], r: [0.055, 0.052, 0.055], seg: [8, 6] }, '#e4572e'),
  ];
  const geometry = merge(parts);
  const object = new Group();
  object.name = 'guard cap';
  const body = new Mesh(geometry, plainMaterial);
  body.name = 'guard cap';
  const ink = new Mesh(geometry, actorInk);
  ink.userData.ink = true;
  object.add(body, ink);
  return { object, dispose: () => geometry.dispose() };
}
