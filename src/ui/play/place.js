/**
 * @file Where Pip's bubble and the button over him go, so that they leave the
 * board and Pip in view. No DOM: the screen passes in what it measured.
 *
 * The board draws Pip at its lower corner, so what starts at his height covers
 * nothing that a finger needs.
 */

const EDGE = 8;
/** From the point that stands for Pip down to where the bubble starts. */
const BELOW = -12;
/** The narrowest bubble that still reads as one. */
const NARROWEST = 150;
/** How far the bubble may come up beside Pip when the buttons leave it too little room. */
const RISE = 28;
/** A tablet's column of buttons at the side (`--hud-side` in ui/base/variables.css), with room. */
const COLUMN = 196;
/** Narrower than this, a tablet's words stack up too high under the board. */
const WIDE_ENOUGH = 220;

/** Whether the buttons stand at the sides: a phone or a tablet on its side (play.css). */
export const sideways = (width, height) => (width > height && height <= 500) || (width >= 700 && width >= height * 1.25);

/** From Pip's middle to past his side. */
const pipHalf = (tablet) => (tablet ? 60 : 40);

/**
 * `over`: there was no room beside Pip, so it lies over the top of the board.
 * @typedef {{ left: number|null, right: number|null, top: number, maxWidth: number, over?: boolean }} Spot
 */

/**
 * @param {Object} at
 * @param {{ x: number, y: number } | null} at.pip
 * @param {number} at.width @param {number} at.height of the screen
 * @param {boolean} at.sides on its side: the buttons stand left and right
 * @param {boolean} at.leftHanded
 * @param {boolean} at.tablet
 * @param {number} at.under the lower edge of Home and the level
 * @param {number} at.floor the top of the buttons under the bubble
 * @param {(maxWidth: number) => number} at.measure how high the bubble is at that width
 * @param {{ left: number, right: number, bottom: number }} [at.safe] what a notch or a round corner takes
 * @returns {Spot}
 */
export function bubbleSpot({ pip, width, height, sides, leftHanded, tablet, under, floor, measure, safe }) {
  const edgeLeft = Math.max(EDGE, safe?.left ?? 0);
  const edgeRight = Math.max(EDGE, safe?.right ?? 0);
  const edgeFoot = Math.max(EDGE, safe?.bottom ?? 0);
  const top = () => ({ left: edgeLeft, right: edgeRight, top: under + EDGE, maxWidth: width - edgeLeft - edgeRight, over: true });
  if (!pip) return top();
  const half = pipHalf(tablet);
  if (sides && tablet) {
    // A tablet has room under the board: beside Pip, short of the column with the buttons.
    const left = pip.x + half;
    const maxWidth = Math.min(width - left - (leftHanded ? edgeRight : COLUMN + (safe?.right ?? 0)), 460);
    if (maxWidth >= WIDE_ENOUGH) {
      const start = Math.min(pip.y + BELOW, height - edgeFoot - measure(maxWidth));
      if (start >= pip.y - RISE) return { left, right: null, top: start, maxWidth };
    }
  }
  if (sides) {
    // The column without buttons: under Home, at the lower edge.
    const maxWidth = leftHanded ? 180 : Math.min(220, Math.max(NARROWEST - 20, pip.x - half - edgeLeft));
    const spot = { left: leftHanded ? null : edgeLeft, right: leftHanded ? edgeRight : null, maxWidth };
    return { ...spot, top: Math.max(under + EDGE, height - edgeFoot - measure(maxWidth)) };
  }
  const left = pip.x + half;
  const maxWidth = Math.min(width - left - edgeRight, tablet ? 460 : 320);
  if (maxWidth < NARROWEST) return top();
  const start = Math.min(pip.y + BELOW, floor - 4 - measure(maxWidth));
  if (start < pip.y - RISE) return top();
  return { left, right: null, top: start, maxWidth };
}

/**
 * Where the see-through button over Pip stands: on him, and wholly on the screen.
 * Half its width and what it reaches above and below him are as in play.css.
 *
 * @param {Object} at
 * @param {{ x: number, y: number }} at.pip
 * @param {number} at.width @param {number} at.height
 * @param {boolean} at.tablet
 */
export function pipSpot({ pip, width, height, tablet }) {
  // On a phone on its side the lowest holes come down to Pip: his button begins at his head.
  const low = !tablet && sideways(width, height);
  const half = tablet ? 52 : 36;
  const above = tablet ? 30 : low ? 4 : 20;
  const below = tablet ? 66 : low ? 48 : 44;
  // A screen too small for the button (or not laid out yet) leaves him as he is.
  const keep = (v, from, to) => (to < from ? v : Math.min(Math.max(v, from), to));
  return { x: keep(pip.x, half, width - half), y: keep(pip.y, above, height - below) };
}
