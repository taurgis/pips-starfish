/**
 * @file Stand-in levels until package ON makes part-01.js: levels 1 to 4 of the
 * tested reference (docs/reference/rules/levels.mjs). Level 4 has the moon.
 */

/** @type {import('../contracts.js').Level[]} */
export const LEVELS = [
  {id: 1, place: 'reef', holes: [[-1,-0.5], [1,-0.5], [-1,-2.5], [1,-2.5]], stars: [0,1], pieces: [{kind: 'wood', holes: [[-1,-0.5], [0,-0.5], [1,-0.5]]}], window: [0,0.6,1], animal: 'octopus', plan: [{from: 0, to: 2},{from: 1, to: 0}], role: 'show', dots: 1, lesson: {idea: 'kinds'}},
  {id: 2, place: 'reef', holes: [[-1,2.5], [1,0.5], [1,-0.5], [-2,2.5]], stars: [0,1,2], pieces: [{kind: 'iron', holes: [[-1,2.5], [0,1.5], [1,0.5]]},{kind: 'wood', holes: [[1,-1.5], [1,-0.5], [1,0.5]]}], window: [-0.5,0.5,1], animal: 'crab', plan: [{from: 2, to: 3},{from: 0, to: 2},{from: 1, to: 0}], role: 'show', dots: 1, lesson: {idea: 'kinds'}},
  {id: 3, place: 'reef', holes: [[1.5,-1], [0.5,-1], [-1.5,1], [-1.5,2], [0.5,0]], stars: [0,1,2,3], pieces: [{kind: 'iron', holes: [[-1.5,-1], [-0.5,-1], [0.5,-1], [1.5,-1]]},{kind: 'wood', holes: [[-1.5,0], [-1.5,1], [-1.5,2]]}], window: [-0.9,-0.5,1], animal: 'turtle', plan: [{from: 0, to: 4},{from: 1, to: 0},{from: 2, to: 1},{from: 3, to: 2}], role: 'use', dots: 1, lesson: {idea: 'cover'}},
  {id: 4, place: 'reef', holes: [[-0.5,0.5], [-1.5,1.5], [1.5,0.5]], stars: [0,1], pieces: [{kind: 'wood', holes: [[-1.5,1.5], [-0.5,0.5], [0.5,-0.5]]}], moon: true, window: [0.5,-0.6,1], animal: 'puffer', plan: [{from: 0, to: 2},{moon: true},{from: 1, to: 0}], role: 'show', dots: 1, lesson: {idea: 'moon'}},
];
