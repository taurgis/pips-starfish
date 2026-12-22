/**
 * @file The colours of the figures. Wood is light and warm, iron darker and blue, so that the two
 * also differ in grey; their grain, weed and rivets differ in shape.
 */

/** One colour for each starfish of a level, by her place in `Level.stars`. */
export const STARS = Object.freeze([
  '#ff8a4c', '#ff7fa8', '#ffc93d', '#b58cf2', '#ff6f61', '#6fd39c',
  '#ff9ed0', '#5fc8e8', '#f2a03d', '#d27ad8', '#ff9a80', '#9ad35a',
]);
export const ASLEEP = '#8490e6';

export const WOOD = Object.freeze({
  face: '#f3c57c', side: '#c98f4c', grain: '#cf9552', shine: '#ffdfa8', weed: '#3f9f76', weedTip: '#74d3a0',
});
export const IRON = Object.freeze({
  face: '#8c9fc0', side: '#5d6f92', rim: '#4d5d7d', rivet: '#dce5f5', rivetFoot: '#465673',
});
