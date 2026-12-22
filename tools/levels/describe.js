/** @file What `show` says about one level in words. */
import { formatLevel } from './format.js';
import { faultLines } from './check.js';

/** @param {import('../../src/contracts.js').Level} level @param {import('./analyse.js').Result} result */
export function describe(level, result) {
  const { facts } = result;
  const percent = (/** @type {number} */ share) => `${Math.round(share * 100)}%`;
  const known = facts ? [
    `shortest way ${facts.length} moves, ${facts.positions} positions, ${percent(facts.hopeless)} hopeless`,
    `simulated child ${facts.turns.toFixed(1)} turns (${facts.extra.toFixed(1)} above), rule of thumb wins ${percent(facts.thumb)}${facts.sly ? ', sly' : ''}`,
  ] : [];
  const faults = faultLines([result]);
  return [formatLevel(level), ...known, ...(faults.length ? faults : ['passes every rule of its own'])].join('\n');
}
