/**
 * @file The live levels, in order and without a gap. Each part of ten goes in
 * when what its levels need is there (docs/plan.md, packages D1 and V1 to V3).
 */

import { LEVELS as STUB } from './stub.js';

/** @type {readonly import('../contracts.js').Level[]} */
export const LEVELS = Object.freeze([...STUB]);
