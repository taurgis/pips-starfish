/**
 * @file Whether a level is data the game can read, before any rule is looked at.
 */
import { IDEAS } from '../../src/core/ideas/index.js';
import { ANIMALS } from '../../src/shared/animals.js';
import { PARTS, partOf, placeOf } from '../../src/shared/campaign.js';
import { TOOL_IDEAS, toolIdeasOf } from './ideas/index.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

const FIELDS = ['id', 'place', 'holes', 'stars', 'pieces', 'window', 'animal', 'plan', 'role', 'dots', 'lesson'];
const PIECE_FIELDS = ['kind', 'holes', 'body'];
const KINDS = ['wood', 'iron'];

const known = (list, pick) => [...list, ...TOOL_IDEAS.flatMap((idea) => idea[pick] ?? [])];
const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const isHole = (level, h) => Number.isInteger(h) && h >= 0 && h < level.holes.length;

/** What keeps the level from being read at all. */
function shape(/** @type {Level} */ level) {
  const out = [];
  const lists = Array.isArray(level.holes) && level.holes.every(isPoint) && Array.isArray(level.stars) && Array.isArray(level.pieces);
  if (!lists) return ['`holes`, `stars` and `pieces` have to be lists'];
  const fields = known(FIELDS, 'fields');
  const pieceFields = known(PIECE_FIELDS, 'pieceFields');
  const kinds = known(KINDS, 'kinds');
  for (const key of Object.keys(level)) if (!fields.includes(key)) out.push(`no tool knows \`${key}\`: its idea adds a file in tools/levels/ideas/`);
  if (!level.stars.every((h) => isHole(level, h)) || new Set(level.stars).size !== level.stars.length) out.push('`stars` names a hole for every starfish, each another one');
  if (!level.pieces.length) out.push('there is no piece');
  level.pieces.forEach((piece, i) => {
    if (!piece.holes?.length || !piece.holes.every(isPoint)) out.push(`piece ${i} has no list of holes`);
    if (!kinds.includes(piece.kind)) out.push(`no tool knows the kind of piece "${piece.kind}"`);
    for (const key of Object.keys(piece)) if (!pieceFields.includes(key)) out.push(`no tool knows \`${key}\` of a piece`);
  });
  if (!Array.isArray(level.window) || level.window.length !== 3 || !level.window.every(Number.isFinite)) out.push('`window` is [x, y, radius]');
  if (level.sea && !['flood', 'ebb'].includes(level.sea)) out.push('`sea` is flood or ebb');
  return out;
}

/**
 * @param {Level} level
 * @returns {{ fatal: string[], faults: string[] }} `fatal`: it cannot be played at all
 */
export function formFaults(level) {
  const fatal = shape(level);
  if (fatal.length) return { fatal, faults: [] };
  const faults = [];
  if (!(Number.isInteger(level.id) && level.id >= 1 && level.id <= PARTS.length * 10)) return { fatal: ['`id` is a number from 1 to 200'], faults };
  if (level.place !== placeOf(level.id)) faults.push(`part ${partOf(level.id)} lies in the place "${placeOf(level.id)}"`);
  const animal = ANIMALS.find((entry) => entry.name === level.animal);
  if (!animal) faults.push(`there is no animal "${level.animal}"`);
  else if (PARTS.indexOf(animal.place) > PARTS.indexOf(placeOf(level.id))) faults.push(`the ${level.animal} lives further on in the journey`);
  if (![1, 2, 3].includes(level.dots)) faults.push('`dots` is 1, 2 or 3');
  if (!Array.isArray(level.plan) || !level.plan.length) faults.push('there is no `plan`');
  const rules = new Set(IDEAS.map((idea) => idea.name));
  for (const idea of toolIdeasOf(level)) {
    if (idea.inRules !== false && !rules.has(idea.name)) fatal.push(`the game has no rule for "${idea.name}" yet`);
    faults.push(...(idea.faults?.(level) ?? []));
  }
  return { fatal, faults };
}
