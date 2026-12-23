/**
 * @file The live levels, in order and without a gap. Each part of ten goes in
 * when what its levels need is there (docs/plan.md, packages D1 and V1 to V3).
 */

import { LEVELS as PART_01 } from './part-01.js';
import { LEVELS as PART_02 } from './part-02.js';
import { LEVELS as PART_03 } from './part-03.js';
import { LEVELS as PART_04 } from './part-04.js';
import { LEVELS as PART_05 } from './part-05.js';

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = Object.freeze([...PART_01, ...PART_02, ...PART_03, ...PART_04, ...PART_05]);
