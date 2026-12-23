/**
 * @file The live levels, in order and without a gap. Each part of ten goes in
 * when what its levels need is there (docs/plan.md, packages D1 and V1 to V3).
 */

import { LEVELS as PART_01 } from './part-01.js';
import { LEVELS as PART_02 } from './part-02.js';
import { LEVELS as PART_03 } from './part-03.js';
import { LEVELS as PART_04 } from './part-04.js';
import { LEVELS as PART_05 } from './part-05.js';
import { LEVELS as PART_06 } from './part-06.js';
import { LEVELS as PART_07 } from './part-07.js';
import { LEVELS as PART_08 } from './part-08.js';
import { LEVELS as PART_09 } from './part-09.js';
import { LEVELS as PART_10 } from './part-10.js';
import { LEVELS as PART_11 } from './part-11.js';

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = Object.freeze([
  ...PART_01, ...PART_02, ...PART_03, ...PART_04, ...PART_05, ...PART_06,
  ...PART_07, ...PART_08, ...PART_09, ...PART_10, ...PART_11,
]);
