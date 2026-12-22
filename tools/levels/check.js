/** @file `check`: every rule for a set of levels, each against the others. */
import { alikeFaults } from './alike.js';
import { RULES, analyse } from './analyse.js';
import { createPool } from './pool.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('./analyse.js').Result} Result */

/** Below this many levels, one thread is quicker than starting several. */
const FEW = 12;

/** Every level against the rules that need no other level, in parallel when there are many. */
export async function analyseAll(/** @type {Level[]} */ levels) {
  if (levels.length < FEW) return levels.map((level) => analyse(level));
  const pool = createPool();
  try {
    return await Promise.all(levels.map((level) => /** @type {Promise<Result>} */ (pool.run({ job: 'analyse', level }))));
  } finally {
    await pool.close();
  }
}

/**
 * @param {Level[]} levels the whole set, so that rule 9 sees them all
 * @returns the answer of `analyse` for every level, with rule 9 added, by number
 */
export async function checkLevels(levels) {
  const results = await analyseAll(levels);
  const alike = alikeFaults(results.flatMap((r) => (r.seen ? [r.seen] : [])));
  const numbers = levels.map((level) => level.id);
  const twice = new Set(numbers.filter((id, i) => numbers.indexOf(id) !== i));
  for (const result of results) {
    const text = alike.get(result.id);
    if (text) result.failures.push({ rule: 'alike', text });
    if (twice.has(result.id)) result.failures.push({ rule: 'form', text: 'two levels have this number' });
  }
  return results.sort((a, b) => a.id - b.id);
}

/** One line for every fault. */
export const faultLines = (/** @type {Result[]} */ results) => results.flatMap((r) => [
  ...r.failures.map((f) => `level ${r.id}  [rule ${RULES[f.rule]}]  ${f.text}`),
  ...r.notes.map((note) => `level ${r.id}  note: ${note}`),
]);
