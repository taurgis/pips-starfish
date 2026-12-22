/**
 * @file The drawings of the game on a screen: Pip's head with a starfish. The name is
 * text until package BR draws it;
 * index.html holds the drawing once,
 * and this only points at it.
 */

import './brand.css';

const SVG = 'http://www.w3.org/2000/svg';

/** The part of the drawing that is filled. */
export const BOXES = { pip: '22 -30 140 146' };

/** @param {string} box @param {string[]} ids @param {string} className */
function drawing(box, ids, className) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', box);
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.append(...ids.map((id) => {
    const use = document.createElementNS(SVG, 'use');
    use.setAttribute('href', `#${id}`);
    return use;
  }));
  return svg;
}

/** Pip with a starfish, as on the app icon. */
export const pipEmblem = () => drawing(BOXES.pip, ['pip-head', 'starfish'], 'brand-emblem');
