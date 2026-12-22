/**
 * @file The drawings of these screens, as SVG nodes: a lighthouse on the way, a
 * starfish on a solved level, what stands in each place, and the signs on the
 * buttons for the sea map and the tide pool. A child who cannot read yet finds
 * the way by these.
 */

import { INK } from '../../shared/colors.js';

const SVG = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string|number>} attributes */
function node(tag, attributes) {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  return element;
}

/** @param {string} viewBox @param {string} classes @param {Element[]} children */
function picture(viewBox, classes, children) {
  const svg = node('svg', { viewBox, class: classes, 'aria-hidden': 'true', focusable: 'false' });
  svg.append(...children);
  return svg;
}

/** A shape with the ink line of the series. */
const shape = (d, fill, extra = {}) => node('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...extra });
/** A stroke without a fill. */
const line = (d, stroke, width = 2) => node('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const circle = (cx, cy, r, fill, extra = {}) => node('circle', { cx, cy, r, fill, ...extra });

/** A starfish about [24, 25], 20 to her tips. */
const STAR = 'M24 5c3 0 4 9 7 12s14 2 14 6-10 7-11 10 5 11 2 13-9-6-12-6-9 8-12 6 3-10 2-13S3 27 3 23s11-3 14-6 4-12 7-12z';

export const starSign = () => picture('0 0 48 48', 'home-star', [
  shape(STAR, '#ff8a5c', { 'stroke-width': 3 }),
  circle(19, 24, 2.6, INK), circle(29, 24, 2.6, INK),
  line('M19 30c3 3 7 3 10 0', INK, 2.4),
]);

/** A winding way: the button for the sea map. */
export const mapSign = () => picture('0 0 48 48', 'home-sign', [
  line('M14 44c0-10 22-8 22-18S14 20 14 11', INK, 9),
  line('M14 44c0-10 22-8 22-18S14 20 14 11', '#ffe2a8', 4),
  circle(14, 9, 6, '#ff6f61', { stroke: INK, 'stroke-width': 2.5 }),
]);

/** A pool between stones with a starfish in it: the button for the tide pool. */
export const poolSign = () => picture('0 0 48 48', 'home-sign', [
  shape('M4 32c0-9 9-14 20-14s20 5 20 14-9 12-20 12S4 41 4 32z', '#b7a9a0', { 'stroke-width': 2.5 }),
  shape('M9 31c0-5 7-8 15-8s15 3 15 8-7 8-15 8-15-3-15-8z', '#5cc3cf'),
  node('path', { d: STAR, fill: '#ff8a5c', stroke: INK, 'stroke-width': 6, 'stroke-linejoin': 'round', transform: 'translate(15 22) scale(.38)' }),
  shape('M38 5a8 8 0 1 0 6 12 7 7 0 0 1-6-12z', '#ffe9a8'),
]);

/** A lighthouse on the way. Its lamp and its beams are CSS: they show when the part is finished. */
export const lighthouse = () => picture('0 0 40 44', 'home-lighthouse', [
  line('M9 11 2 7M9 16H2M31 11l7-4M31 16h7', '#ffc53d', 3),
  shape('M13 18h14l4 23H9z', '#fffbf1'),
  shape('M12 25h16l1 7H11z', '#ff6f61'),
  shape('M14 9h12v9H14z', '#8fa3c9', { class: 'home-lamp' }),
  shape('M11 18h18v3H11z', '#425e66'),
  shape('M12 9l8-7 8 7z', '#ff6f61'),
  shape('M5 41h30v2H5z', '#b7a9a0'),
]);

/** What stands in each place, 48 by 48. */
const PLACES = {
  reef: () => [
    line('M16 44V20M16 30 8 22M16 26l8-10M34 44V28M34 36l8-8M34 33l-6-7', INK, 9),
    line('M16 44V20M16 30 8 22M16 26l8-10', '#ff8fb0', 4.5),
    line('M34 44V28M34 36l8-8M34 33l-6-7', '#ffa24a', 4.5),
    shape('M4 45c8-6 32-6 40 0z', '#ffe2a8'),
  ],
  wreck: () => [
    line('M24 14v28M14 20h20M8 30c2 9 9 12 16 12s14-3 16-12', INK, 8),
    line('M24 14v28M14 20h20M8 30c2 9 9 12 16 12s14-3 16-12', '#c58bff', 3.5),
    circle(24, 9, 5, 'none', { stroke: INK, 'stroke-width': 4 }),
    line('M4 34l4-6 6 3M44 34l-4-6-6 3', INK, 4),
  ],
  kelp: () => [
    line('M14 45c8-8-8-14 0-22s-6-12 0-18', INK, 9),
    line('M28 45c-7-9 8-13 1-22s6-10 3-15', INK, 9),
    line('M40 45c6-6-5-9 0-16', INK, 8),
    line('M14 45c8-8-8-14 0-22s-6-12 0-18', '#57b868', 4.5),
    line('M28 45c-7-9 8-13 1-22s6-10 3-15', '#8fd07a', 4.5),
    line('M40 45c6-6-5-9 0-16', '#57b868', 3.5),
  ],
  grotto: () => [
    shape('M7 24c0-9 7-13 17-13s17 4 17 13z', '#c8874a', { 'stroke-width': 2.5 }),
    shape('M7 24h34v18H7z', '#a3683a', { 'stroke-width': 2.5 }),
    shape('M7 24h34v5H7z', '#ffc53d'),
    shape('M20 24h8v10h-8z', '#ffc53d'),
    circle(24, 30, 1.8, INK),
  ],
  deep: () => [
    shape('M6 30c0-8 8-11 18-11s18 3 18 11-8 11-18 11S6 38 6 30z', '#ffc53d', { 'stroke-width': 2.5 }),
    shape('M20 19v-7h10v7', '#ffc53d'),
    line('M27 12V6h6', INK, 3),
    circle(17, 30, 4.5, '#aee6ff', { stroke: INK, 'stroke-width': 2 }),
    circle(30, 30, 4.5, '#aee6ff', { stroke: INK, 'stroke-width': 2 }),
    circle(40, 12, 2.5, '#aee6ff'), circle(9, 14, 1.8, '#aee6ff'),
  ],
  ice: () => [
    shape('M9 33l8-18 6 7 5-14 11 25z', '#ffffff'),
    line('M28 8l-2 13 5 6', '#a9dcea', 3),
    shape('M4 33h40l-7 9H13z', '#a9dcea'),
    line('M3 33h42', INK, 2),
  ],
  harbour: () => [
    line('M24 6v27', INK, 3),
    shape('M26 8c10 5 14 12 14 22H26z', '#ffffff'),
    shape('M22 13c-7 4-11 10-12 17h12z', '#ff6f61'),
    shape('M6 34h36l-7 9H13z', '#a3683a'),
  ],
};

/** @param {import('../../contracts.js').PlaceName} place @param {string} [extra] class names */
export const placeSign = (place, extra = '') => picture('0 0 48 48', `home-grows ${extra}`.trim(), PLACES[place]());

/**
 * A piece of one row of the way, from a point of the row to a later one. It
 * stretches with its row, which cuts off what goes past its edges.
 * @param {number[]} across where the whole row is, 0 to 100 from the left, at even
 *   steps upward: one step below the bottom edge to one above the top, so that rows meet
 * @param {{from?: number, to?: number, lit?: boolean}} [piece] the points it runs
 *   between, both included
 */
export function way(across, { from = 0, to = across.length - 1, lit = false } = {}) {
  const step = 100 / (across.length - 3);
  const point = (k) => `${across[k].toFixed(1)} ${(100 - (k - 1) * step).toFixed(1)}`;
  const d = Array.from({ length: to - from + 1 }, (_, i) => `${i ? 'L' : 'M'}${point(from + i)}`).join(' ');
  const stretch = { d, fill: 'none', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const svg = picture('0 0 100 100', lit ? 'home-path is-lit' : 'home-path', [
    node('path', { ...stretch, class: 'home-path-foam' }),
    node('path', { ...stretch, class: 'home-path-sand' }),
    node('path', { ...stretch, class: 'home-path-middle' }),
  ]);
  svg.setAttribute('preserveAspectRatio', 'none');
  return svg;
}
