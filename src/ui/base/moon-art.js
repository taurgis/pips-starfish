/**
 * @file The moon with a face and the way the water goes: the button that the play
 * screen and the tide pool share, so that a child knows it in both. The colours
 * are set by the style sheet of the screen, by the class of each part.
 */

const SVG = 'http://www.w3.org/2000/svg';

/** @param {string} name @param {string} viewBox @param {[string, string][]} parts path and class */
export function drawing(name, viewBox, parts) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('class', `play-art play-art--${name}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [d, kind] of parts) {
    const path = document.createElementNS(SVG, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', `play-art-${kind}`);
    svg.append(path);
  }
  return svg;
}

/** A crescent that looks at the child. */
export const moonFace = () => drawing('moon', '0 0 48 48', [
  ['M27 5.7A19 19 0 1 0 39.8 30.5A14 14 0 0 1 27 5.7z', 'body'],
  ['M12.5 22.5a2 2.4 0 1 0 4 0 2 2.4 0 1 0-4 0zM22 25.5a2 2.4 0 1 0 4 0 2 2.4 0 1 0-4 0z', 'eye'],
  ['M14 31.5q4 4.5 9.5 2', 'mouth'],
]);

/**
 * Where the water goes when the moon is tapped: an arrow over a wave.
 * @param {'down'|'up'} way
 */
export const tideArrow = (way) => drawing(way, '0 0 24 48', [
  [way === 'down' ? 'M12 4v28M3.5 24 12 33l8.5-9' : 'M12 34V6M3.5 15 12 6l8.5 9', 'arrow'],
  ['M2 43q5-6 10 0t10 0', 'wave'],
]);
