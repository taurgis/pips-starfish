/**
 * @file Seam for package R1: what a finished part of ten, or a treasure, shows
 * instead of the ordinary card. Null gives the ordinary card (`card.js`, whose
 * `createCard` may be used to build on it).
 */

/**
 * @param {import('./card.js').Result} _result
 * @param {import('./card.js').Words} _words
 * @param {import('../../contracts.js').PlayCallbacks} _callbacks
 * @param {() => void} _onChange the card holds other things now
 * @returns {{ node: HTMLElement, primary: HTMLElement } | null}
 */
export function createPartEnd(_result, _words, _callbacks, _onChange) {
  return null;
}
