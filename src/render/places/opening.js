/**
 * @file A porthole is cut through whatever the place has on that spot: a rope, a row of rivets or
 * the edge of a timber may run across where a level has its porthole, and would then be in whoever
 * waits there, or in its planks. The place is shared by its levels, so the whole of it is kept and
 * each level gets a cut of its own.
 */

import { BufferAttribute, BufferGeometry } from 'three';
import { BARS_BACK } from '../figures/layout.js';
import { FLOOR } from './anchors.js';

/** The opening, for a porthole of radius 1: a little under the brass, which begins at 0.95. */
const OPENING = 0.96;
const SIDES = Array.from({ length: 16 }, (_, k) => [Math.cos((k / 16) * Math.PI * 2), Math.sin((k / 16) * Math.PI * 2)]);
/** What is further forward than this passes in front of the planks, and may. */
const IN_FRONT = BARS_BACK + 0.02;

/** A corner of a triangle or of a piece of one: where it is, and how much of each of the three it is. */
const between = (a, b, k) => a.map((value, i) => value + (b[i] - value) * k);

/** A flat polygon in two, along a line: what lies beyond it, and what does not. */
function split(corners, over) {
  const beyond = [];
  const within = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length];
    const [da, db] = [over(a), over(b)];
    (da > 0 ? beyond : within).push(a);
    if ((da > 0) !== (db > 0)) {
      const meet = between(a, b, da / (da - db));
      beyond.push(meet);
      within.push(meet);
    }
  });
  return [beyond, within];
}

/**
 * The pieces of a triangle that lie outside the opening, or null where it may stay as it is. A corner
 * is `[x, y, z, share of the first, of the second, of the third]`.
 */
function outside(corners, x, y, reach) {
  // What lies behind the glass goes too: its ink line would still show through.
  if (Math.min(...corners.map((corner) => corner[2])) >= IN_FRONT) return null;
  let rest = corners;
  const pieces = [];
  for (const [cos, sin] of SIDES) {
    const [beyond, within] = split(rest, (p) => (p[0] - x) * cos + (p[1] - y) * sin - reach);
    if (within.length < 3) return null;
    if (beyond.length >= 3) pieces.push(beyond);
    rest = within;
  }
  return pieces;
}

/** `whole` without what is in the opening, or `whole` itself where nothing is. */
function cut(whole, x, y, reach) {
  const names = Object.keys(whole.attributes);
  const { position } = whole.attributes;
  const index = whole.index?.array;
  const count = index?.length ?? position.count;
  const kept = [];
  const added = Object.fromEntries(names.map((name) => [name, []]));
  let next = position.count;
  let touched = false;
  for (let i = 0; i < count; i += 3) {
    const of = [0, 1, 2].map((k) => (index ? index[i + k] : i + k));
    const [a, b, c] = of;
    if (Math.min(position.getX(a), position.getX(b), position.getX(c)) > x + reach
      || Math.max(position.getX(a), position.getX(b), position.getX(c)) < x - reach
      || Math.min(position.getY(a), position.getY(b), position.getY(c)) > y + reach
      || Math.max(position.getY(a), position.getY(b), position.getY(c)) < y - reach) {
      kept.push(a, b, c);
      continue;
    }
    const corners = of.map((v, k) => [position.getX(v), position.getY(v), position.getZ(v), +(k === 0), +(k === 1), +(k === 2)]);
    const pieces = outside(corners, x, y, reach);
    if (!pieces) {
      kept.push(a, b, c);
      continue;
    }
    touched = true;
    for (const piece of pieces) {
      for (const name of names) {
        const { array, itemSize } = whole.attributes[name];
        for (const corner of piece) {
          for (let n = 0; n < itemSize; n += 1) {
            added[name].push(corner[3] * array[a * itemSize + n] + corner[4] * array[b * itemSize + n] + corner[5] * array[c * itemSize + n]);
          }
        }
      }
      for (let k = 2; k < piece.length; k += 1) kept.push(next, next + k - 1, next + k);
      next += piece.length;
    }
  }
  if (!touched) return whole;
  const made = new BufferGeometry();
  for (const name of names) {
    const { array, itemSize, normalized } = whole.attributes[name];
    const all = new (/** @type {any} */ (array.constructor))(array.length + added[name].length);
    all.set(array);
    all.set(added[name], array.length);
    made.setAttribute(name, new BufferAttribute(all, itemSize, normalized));
  }
  made.setIndex(kept);
  return made;
}

/** Give a mesh of a place, and its ink line, another shape. */
function wear(mesh, geometry) {
  if (mesh.geometry !== mesh.userData.whole) mesh.geometry.dispose();
  mesh.geometry = geometry;
  for (const line of mesh.children) line.geometry = geometry;
}

/**
 * Cut the porthole of a level through a place. The sand lies under every porthole and is left.
 * @param {any} place from `Place.build` @param {[number, number, number]} window
 */
export function openPorthole(place, [x, y, r]) {
  for (const mesh of place.children) {
    if (mesh.name === 'sand') continue;
    mesh.userData.whole ??= mesh.geometry;
    wear(mesh, cut(mesh.userData.whole, x, y - FLOOR, r * OPENING));
  }
}

/** The place in one piece again, before it is freed. @param {any} place */
export function closePorthole(place) {
  for (const mesh of place.children) if (mesh.userData.whole) wear(mesh, mesh.userData.whole);
}
