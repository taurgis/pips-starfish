/**
 * @file The 200 drafts of the level research, written as levels of the game
 * (docs/reference/level-variety/). A program chose them: they say what a place
 * can ask, and none of them is a level. The research used other names.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { partOf, placeOf } from '../../src/shared/campaign.js';
import { animalFor, windowFor } from './decor.js';
import { ROOT } from './load.js';
import { rangeOf, roleOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

/** The name of an idea in the research, and in the game. */
const IDEA_NAMES = { tide: 'moon', flow: 'current', keep: 'lamp', block: 'crab', buoy: 'float' };

const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01;

/** A piece: its holes from one end to the other, the floating end of a float first. */
function pieceOf({ kind, shape, a, b, c, holes, air }) {
  let list = holes.map((h) => [...h]);
  if (shape === 'hook') {
    // the holes of both arms, from the end `a` over the corner `c` to the end `b`
    const far = (h) => Math.hypot(h[0] - c[0], h[1] - c[1]);
    const first = list.filter((h) => Math.abs(h[1] - c[1]) < 0.01).sort((p, q) => far(q) - far(p));
    const second = list.filter((h) => Math.abs(h[1] - c[1]) >= 0.01).sort((p, q) => far(p) - far(q));
    list = [...first, ...second];
  } else if (!shape && !same(list[0], a)) list.reverse();
  return {
    kind: kind === 'buoy' ? 'float' : kind, holes: list,
    ...(shape === 'hook' && { body: { line: [[...a], [...c], [...b]] } }),
    ...(shape === 'wheel' && { body: { line: [[...a]], r: 1.34 } }),
    ...(air && { air: true }),
  };
}

/** The plan of the research names starfish by number; the game names holes. */
function planOf(stars, path) {
  const at = stars.slice();
  return path.map((move) => {
    if (move.tide) return { moon: true };
    if (move.pop !== undefined) return { pop: move.pop };
    const from = at[move.pin];
    at[move.pin] = move.hole;
    return { from, to: move.hole };
  });
}

/** @returns {Level} */
function levelOf(id, { lv, path }) {
  const role = roleOf(id);
  const level = {
    id, place: placeOf(id), role, dots: rangeOf(role, partOf(id)).dots,
    holes: lv.holes, stars: lv.pins, pieces: lv.planks.map(pieceOf),
    ...(lv.tide && { moon: true }), ...(lv.tide && lv.at === 0 && { sea: 'ebb' }),
    ...(lv.asleep && { asleep: lv.asleep }),
    ...(lv.flow !== undefined && { current: lv.flow ? 'left' : 'right' }),
    ...(lv.bell && { bell: lv.bell }), ...(lv.keep && { lamp: lv.keep[0] }),
    ...(lv.block !== undefined && { crab: lv.block }), ...(lv.anemone && { anemones: lv.anemone }),
  };
  level.window = lv.port ?? windowFor(level.holes, level.pieces);
  level.animal = lv.friend ?? animalFor(id);
  level.plan = planOf(level.stars, path);
  return level;
}

/**
 * @returns {{ levels: Level[], ideas: Map<number, string[]> }} `ideas`: what the
 *   study put in each place, by the names of the game
 */
export function loadDrafts() {
  const all = JSON.parse(readFileSync(join(ROOT, 'docs/reference/level-variety/data/levels200.json'), 'utf8'));
  const levels = [];
  const ideas = new Map();
  for (const [key, draft] of Object.entries(all)) {
    const id = Number(key);
    levels.push(levelOf(id, draft));
    ideas.set(id, draft.id.split('+').filter((name) => name !== 'plain').map((name) => IDEA_NAMES[name] ?? name));
  }
  return { levels: levels.sort((a, b) => a.id - b.id), ideas };
}
