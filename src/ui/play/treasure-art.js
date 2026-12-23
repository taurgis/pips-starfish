/**
 * @file The eight treasures as small drawings, for the card after a level: the
 * same things that lie in the tide pool (render/stage/pool-treasures.js).
 */

import { INK } from '../../shared/colors.js';

const SVG = 'http://www.w3.org/2000/svg';
const DOTS = 'M24 17v2M31 24h-2M24 31v-2M17 24h2';

/** Each a list of [path, fill, width of the ink line]. */
const DRAWINGS = /** @type {Record<string, [string, string, number?][]>} */ ({
  shortest: [
    ['M24 3a5 5 0 1 1-.1 0z', '#d9a441'], ['M24 10a17 17 0 1 1-.1 0z', '#d9a441'], ['M24 15a12 12 0 1 1-.1 0z', '#ffe6c2'],
    ['M29 19 25 29l-4-2z', '#e4564c'], ['M19 33l4-10 4 2z', '#5d7288'], [DOTS, 'none'],
  ],
  own: [
    ['M6 40c0-5 6-6 10-6h24v6c0 3-30 3-34 0z', '#d9b59a'], ['M28 8a15 15 0 1 1-.1 0z', '#ef9d6a'],
    ['M28 15a8 8 0 1 1-8 8c0-4 3-6 6-6s5 2 5 5-2 3-3 3', '#ffe6c2'], ['M10 34 7 25M15 34l1-10', 'none', 2.5],
    ['M7 22a3 3 0 1 1-.1 0zM16 21a3 3 0 1 1-.1 0z', '#ffffff'],
  ],
  moon: [
    ['M21 14c-1-7 2-11 6-12 1 5 0 9-2 13zM21 34c-1 7 2 11 6 12 1-5 0-9-2-13z', '#94a9d0'],
    ['M9 14c-5 3-5 17 0 20l4-4V18z', '#94a9d0'], ['M11 24c0-9 7-13 15-13s15 6 16 13c-1 7-8 13-16 13S11 33 11 24z', '#b9c9e8'],
    ['M33 17a4.5 4.5 0 1 1-.1 0z', '#ffffff'], ['M34 20a2 2 0 1 1-.1 0z', INK], ['M42 25h-3', 'none'],
  ],
  wake: [
    ['M3 31c10-3 17-12 27-19 6-4 13-2 15 6s-1 18-7 20c-12 3-24-1-35-7z', '#e8927c'],
    ['M38 17c4 1 6 6 5 12s-4 9-7 8-3-6-2-11 2-10 4-9z', '#c8566a'],
    ['M13 28c3 2 4 5 4 8M21 22c4 3 5 8 4 15M29 14c3 5 3 14 2 24', 'none'], ['M42 6a3 3 0 1 1-.1 0z', '#d9f4f7', 1.5],
  ],
  crowd: [
    ['M8 22h32v18H8z', '#b9783f'], ['M7 22c0-9 6-14 17-14s17 5 17 14z', '#b9783f'],
    ['M13 22h4v18h-4zM31 22h4v18h-4zM7 21h34v4H7z', '#f6c945'], ['M20 22h8v9h-8z', '#f6c945'], ['M24 25v3', 'none', 2.5],
  ],
  double: [
    ['M6 30c3 9 33 9 36 0-6-3-30-3-36 0z', '#c795bd'], ['M6 28C5 14 14 7 24 7s19 7 18 21c-8-5-28-5-36 0z', '#dcb0d0'],
    ['M24 9v13M15 12l4 11M33 12l-4 11', 'none', 1.5], ['M17 22a6 6 0 1 1-.1 0zM31 22a6 6 0 1 1-.1 0z', '#fdfaff'],
  ],
  straight: [
    ['M24 7a17 17 0 1 1-.1 0z', '#efe2c6'],
    ['M24 22c-4-4-3-11 0-11s4 7 0 11zM26 23c2-5 9-7 10-4s-4 6-10 4zM25 26c5 0 9 6 7 8s-7-3-7-8zM23 26c0 5-5 10-7 8s2-8 7-8zM22 23c-6 2-11-1-10-4s8-1 10 4z', '#c7a978', 1.5],
  ],
  onward: [
    ['M24 4a5 5 0 1 1-.1 0z', 'none', 3.5], ['M21.5 14h5v27h-5z', '#5d7288'], ['M15 18h18v4H15z', '#5d7288'],
    ['M7 27l6 1c1 7 5 10 11 10s10-3 11-10l6-1c-1 11-8 16-17 16S8 38 7 27z', '#5d7288'],
  ],
});

/** @param {string} feat a name of core/feats.js @returns {SVGElement|null} */
export function treasureArt(feat) {
  const drawing = DRAWINGS[feat];
  if (!drawing) return null;
  const svg = document.createElementNS(SVG, 'svg');
  for (const [name, value] of Object.entries({ viewBox: '0 0 48 48', class: 'play-treasure', 'aria-hidden': 'true', focusable: 'false' })) {
    svg.setAttribute(name, value);
  }
  for (const [d, fill, width = 2] of drawing) {
    const path = document.createElementNS(SVG, 'path');
    for (const [name, value] of Object.entries({ d, fill, stroke: INK, 'stroke-width': String(width), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })) {
      path.setAttribute(name, value);
    }
    svg.append(path);
  }
  return /** @type {SVGElement} */ (svg);
}
