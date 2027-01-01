/**
 * @file The net of bright lines that waves throw on sand, as one small picture that repeats: lines where two
 * points are equally near. Worked out once, the same on every visit.
 */

import { DataTexture, LinearFilter, RedFormat, RepeatWrapping, UnsignedByteType } from 'three';
import { random } from '../places/shapes.js';

const SIZE = 128;
/** Points each way. Each cell of the picture holds one, a little off its middle. */
const CELLS = 4;
/** As wide as a line is, in cells. */
const LINE = 0.46;

function points() {
  const next = random(17);
  return Array.from({ length: CELLS * CELLS }, (_, i) => [
    (i % CELLS) + 0.15 + 0.7 * next(), Math.floor(i / CELLS) + 0.15 + 0.7 * next(),
  ]);
}

/** @returns {Uint8Array} 0 to 255 for each pixel, row after row */
export function webPixels() {
  const dots = points();
  const pixels = new Uint8Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const at = [(x / SIZE) * CELLS, (y / SIZE) * CELLS];
      let [first, second] = [Infinity, Infinity];
      for (const dot of dots) {
        // The nearest way round: the picture repeats.
        const [dx, dy] = dot.map((v, i) => {
          const d = Math.abs(v - at[i]);
          return Math.min(d, CELLS - d);
        });
        const d = Math.hypot(dx, dy);
        if (d < first) [first, second] = [d, first];
        else if (d < second) second = d;
      }
      const near = 1 - Math.min(1, (second - first) / LINE);
      pixels[y * SIZE + x] = Math.round(255 * near * near);
    }
  }
  return pixels;
}

export function webTexture() {
  const texture = new DataTexture(webPixels(), SIZE, SIZE, RedFormat, UnsignedByteType);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.magFilter = texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
