/** @file Small SVG parts, in world units with y upwards. */

export const INK = '#173f45';
const n = (/** @type {number} */ v) => Math.round(v * 1000) / 1000;
const xml = (/** @type {string} */ text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;');

export const circle = (x, y, r, look) => `<circle cx="${n(x)}" cy="${n(-y)}" r="${n(r)}" ${look}/>`;
export const line = (/** @type {[number, number][]} */ points, look) =>
  `<polyline points="${points.map(([x, y]) => `${n(x)},${n(-y)}`).join(' ')}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${look}/>`;
export const text = (x, y, size, words, look = `fill="${INK}"`) =>
  `<text x="${n(x)}" y="${n(-y)}" font-size="${size}" text-anchor="middle" font-family="sans-serif" ${look}>${xml(words)}</text>`;

/** A starfish: five arms. */
export function star(x, y, r, look) {
  const points = Array.from({ length: 10 }, (_, k) => {
    const angle = Math.PI / 2 + (k * Math.PI) / 5;
    const far = k % 2 ? r * 0.48 : r;
    return `${n(x + Math.cos(angle) * far)},${n(-(y + Math.sin(angle) * far))}`;
  });
  return `<polygon points="${points.join(' ')}" stroke-linejoin="round" ${look}/>`;
}
