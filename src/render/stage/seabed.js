/**
 * @file The sea behind Pip on the start screen: the painted bottom of the place he
 * is in (render/land), over the whole screen. One drawing without a lamp. Built in
 * the units of the canvas, so it is made again when the canvas or the place
 * changes, and at no other time.
 */

import { Color, Group, Mesh } from 'three';
import { landMaterial, landSteps } from '../land/index.js';
import { placeFor } from '../places/index.js';
import { TILT } from './layout.js';

/** The land is painted for a view this high, with its foot here. */
const VIEW = 8;
const FOOT = -4.5;
/** How far the water down low lies from the deep colour of the sea towards its light one. */
const LIGHTER = 0.6;
/** How much more water lies before what stands behind the name and the buttons. */
const VEIL = 0.22;

/** @param {import('three').Object3D} parent */
export function createSeabed(parent) {
  const { material, uniforms, look } = landMaterial({ flat: true });
  uniforms.uSeaY = { value: 6 };
  const mesh = new Mesh(undefined, material);
  mesh.name = 'seabed';
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  // It faces the camera, which looks down a little.
  const holder = new Group();
  holder.rotation.x = -TILT;
  holder.add(mesh);
  let made = '';
  let added = false;

  /** What it takes to paint the land for a canvas, in steps; none when it is painted. */
  function steps(place, edges, lookAt, quiet) {
    const key = [place, edges.left, edges.right, edges.top, edges.bottom, lookAt, quiet.side, quiet.from]
      .map((n) => (typeof n === 'number' ? n.toFixed(2) : n)).join();
    if (!added) {
      parent.add(holder);
      added = true;
    }
    if (key === made) return [];
    const size = (edges.top - edges.bottom) / VIEW;
    const middle = (edges.left + edges.right) / 2;
    const half = (edges.right - edges.left) / 2 / size;
    // The colours of the place's own sea, so that the water is as bright as on its boards.
    const { sea } = placeFor(/** @type {any} */ (place));
    const high = sea.shallow;
    const low = new Color(sea.deep).lerp(new Color(high), LIGHTER).getHex();
    const from = (quiet.side * quiet.from - middle) / size;
    const land = landSteps(place, {
      floor: FOOT, wide: half + 1, step: 0.4, near: Math.min(3.4, half * 0.55),
      veil: (x) => (quiet.side && (x - from) * quiet.side > 0 ? VEIL : 0),
    });
    return [...land.steps, () => {
      made = key;
      look({ deep: low, shallow: high, air: high });
      mesh.geometry.dispose();
      mesh.geometry = land.build();
      mesh.scale.set(size, size, size);
      holder.position.set(0, lookAt, 0);
      // Its foot lies just under the far edge of the sand.
      mesh.position.set(middle, -lookAt * Math.cos(TILT) + 0.6 - (FOOT + 0.35) * size, -14);
    }];
  }

  return {
    /**
     * Paint the land for this canvas, unless it is there already.
     * @param {string} place
     * @param {{ left: number, right: number, top: number, bottom: number }} edges of the canvas
     * @param {number} lookAt the height in the middle of Pip's room
     * @param {{ side: number, from: number }} quiet where the name and buttons stand beside Pip:
     *   `side` 1 right, -1 left, 0 not beside him; `from` how far from him they begin
     */
    show(place, edges, lookAt, quiet) {
      for (const run of steps(place, edges, lookAt, quiet)) run();
    },
    /** The same in small steps, for the first time. */
    steps,
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
      holder.removeFromParent();
    },
    /** The land of this place goes, the material stays for the next one. */
    free() {
      mesh.geometry.dispose();
      holder.removeFromParent();
      added = false;
      made = '';
    },
  };
}
