/**
 * @file Rules 1 to 8 and 10 to 13 of docs/level-plan.md section 4, for one
 * level. Rule 9 compares levels, in check.js.
 */
import { act, moves, start } from '../../src/core/rules.js';
import { FOOT, atStart, samePlace, wrap } from '../../src/core/shape.js';
import { partOf } from '../../src/shared/campaign.js';
import { seenOf } from './alike.js';
import { boardFaults, reachFault } from './fits.js';
import { formFaults } from './form.js';
import { almostOpen, causesOf, depths, isSly, ruleOfThumb, simulatedChild, studyOf } from './graph.js';
import { bare as withoutGuard, guard } from './ideas/guard.js';
import { toolIdeasOf } from './ideas/index.js';
import { ALMOST, CHILD, HAIR, HOPELESS, MAX_POSITIONS } from './limits.js';
import { portholeFaults } from './porthole.js';
import { isEasy, rangeOf, roleOf } from './roles.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').Move} Move */

/** The rules by the name that a fault carries: the number is the one of the level plan. */
export const RULES = {
  form: '0 form', still: '1 hangs still', plan: '2 plan', idea: '3 every idea counts', almost: '4 no almost open hole',
  hair: '5 not by a hair', role: '6 role', thumb: '7 rule of thumb', hopeless: '8 hopeless positions', alike: '9 too alike',
  fits: '10 fits', size: '11 positions', place: '12 bell, lamp, crab', porthole: '13 porthole',
};

/**
 * @typedef {{ length: number, positions: number, hopeless: number, turns: number, extra: number,
 *   stuck: number, tail: number, thumb: number, sly: boolean, ideas: string[] }} Facts
 * @typedef {{ id: number, failures: { rule: keyof typeof RULES, text: string }[], notes: string[],
 *   facts?: Facts, seen?: import('./alike.js').Seen }} Result
 */

const sameMove = (/** @type {any} */ a, /** @type {any} */ b) => a.from === b.from && a.to === b.to && a.moon === b.moon && a.pop === b.pop;
const percent = (/** @type {number} */ share) => `${Math.round(share * 100)}%`;

export const moveText = (/** @type {any} */ move) => (move.moon ? 'moon' : move.pop !== undefined ? `pop ${move.pop}` : `${move.from}>${move.to}`);

/** Plays moves that are allowed. `at`: the number of the first that is not, or -1. */
export function play(/** @type {Level} */ level, /** @type {Move[]} */ plan) {
  let state = start(level);
  /** @type {import('../../src/contracts.js').Turn[]} */
  const turns = [];
  for (let i = 0; i < plan.length; i += 1) {
    if (!moves(level, state).some((move) => sameMove(move, plan[i]))) return { turns, state, at: i };
    const turn = act(level, state, plan[i]);
    turns.push(turn);
    state = turn.state;
  }
  return { turns, state, at: -1 };
}

function hangsStill(/** @type {Level} */ level) {
  const state = start(level);
  const moved = state.pieces.some((pose, i) => {
    const from = atStart(level.pieces[i]);
    return !pose || Math.abs(wrap(pose[0])) > 1e-3 || !samePlace([pose[1], pose[2]], [from[1], from[2]]);
  });
  const out = moved ? ['a piece moves or leaves by itself when the level opens'] : [];
  if (state.asleep.length !== (level.asleep?.length ?? 0)) out.push('a sleeper wakes by herself');
  return out;
}

/** Whether the child meets the idea on the way: it takes a move away, or a move does something else. */
function isMet(/** @type {Level} */ level, /** @type {Level} */ bare) {
  let state = start(level);
  let other = start(bare);
  const told = (/** @type {Level} */ of, /** @type {any} */ at) => moves(of, at).map(moveText).join();
  for (const move of level.plan) {
    if (told(level, state) !== told(bare, other)) return true;
    if (!moves(level, state).some((one) => sameMove(one, move))) return false;
    state = act(level, state, move).state;
    other = act(bare, other, move).state;
    if (JSON.stringify(state.pieces) !== JSON.stringify(other.pieces)) return true;
  }
  return false;
}

/**
 * Rule 3: whether the level needs this idea. Without it the level cannot be
 * won or goes another way, or the rule of thumb wins after all. A show level
 * shows its idea: there it is enough that the child meets it.
 */
function counts(/** @type {Level} */ level, /** @type {import('./ideas/index.js').ToolIdea} */ idea, length, thumb) {
  const bare = idea.without(level);
  const study = studyOf(bare);
  if (study.over || study.nodes[0].left !== length) return true;
  // an idea without moves of its own also counts when the plan no longer wins without it
  if (!idea.owns) {
    const played = play(bare, level.plan);
    if (played.at >= 0 || !played.turns.at(-1)?.won) return true;
  }
  if (level.role === 'show' && isMet(level, bare)) return true;
  return thumb < 0.5 && ruleOfThumb(study) >= 0.5;
}

/** Rules 6 to 8: what the level asks of a child, by its place in the journey. */
function roleFaults(/** @type {Level} */ level, /** @type {Facts} */ facts, fail) {
  const part = partOf(level.id);
  const role = roleOf(level.id);
  if (level.role !== role) fail('role', `this place is a ${role}, not a ${level.role}`);
  const range = rangeOf(role, part);
  const [low, high] = range.extra;
  if (facts.extra < low - 1e-6 || facts.extra > high + 1e-6) {
    fail('role', `the simulated child needs ${facts.extra.toFixed(1)} turns above the shortest way; a ${role} of part ${part} asks ${low} to ${high}`);
  }
  if (facts.tail >= CHILD.tail) fail('role', `${percent(facts.tail)} of the simulated children need more than ${CHILD.turns} turns`);
  if (part > 1) {
    const more = role === 'show' && level.pieces.some((piece) => piece.body) ? 1 : 0;
    const [few, many] = range.pieces;
    if (level.pieces.length < few || level.pieces.length > many + more) fail('role', `a ${role} has ${few} to ${many + more} pieces`);
    if (level.dots !== range.dots) fail('role', `a ${role} has ${range.dots} dot(s)`);
    if (!isEasy(role) && facts.thumb >= 0.5) fail('thumb', `free a piece when you can, else the moon, wins ${percent(facts.thumb)} here`);
    if (role === 'sly' && !facts.sly) fail('thumb', 'in a sly level, always freeing what can be freed may never win');
  }
  const most = isEasy(role) ? HOPELESS.easy : HOPELESS.thinking;
  if (facts.hopeless > most) fail('hopeless', `${percent(facts.hopeless)} of the positions are hopeless; at most ${percent(most)}`);
}

/**
 * @param {Level} level
 * @param {{ quick?: boolean, fill?: boolean, open?: boolean }} [options] `quick`: stop at the first
 *   fault, for the finder. `fill`: a level without a plan gets a shortest way,
 *   written into it. `open`: rule 13 is left out, for a board that still gets a guard
 * @returns {Result}
 */
export function analyse(level, { quick = false, fill = false, open = false } = {}) {
  /** @type {Result} */
  const result = { id: level.id, failures: [], notes: [] };
  const fail = (/** @type {keyof typeof RULES} */ rule, /** @type {string} */ text) => {
    result.failures.push({ rule, text });
  };
  const enough = () => quick && result.failures.length > 0;

  const form = formFaults(fill && !level.plan ? { ...level, plan: [{ moon: true }] } : level);
  for (const text of [...form.fatal, ...form.faults]) fail('form', text);
  if (form.fatal.length) {
    // rule 12 reads the drawing alone, also while an idea has no rule yet
    for (const idea of toolIdeasOf(level)) for (const text of idea.placing?.(level) ?? []) fail('place', text);
    return result;
  }
  const ideas = toolIdeasOf(level);
  for (const idea of ideas) for (const text of idea.placing?.(level) ?? []) fail('place', text);
  // Without a guard that names a piece and a starfish, there is nothing to measure.
  if (level.guard && guard.faults?.(level).length) return result;
  for (const text of boardFaults(level)) fail('fits', text);
  for (const text of hangsStill(level)) fail('still', text);
  if (enough()) return result;

  const study = studyOf(level);
  if (study.over) {
    fail('size', `more than ${MAX_POSITIONS} positions`);
    return result;
  }
  const length = study.nodes[0].left;
  if (length < 0) {
    fail('plan', 'it cannot be won');
    return result;
  }
  if (fill && !level.plan) level.plan = study.plan(study.nodes[0].state) ?? undefined;
  const plan = level.plan ?? [];
  const played = play(level, plan);
  if (played.at >= 0) fail('plan', `move ${played.at + 1} of the plan (${moveText(plan[played.at])}) is not allowed`);
  else if (!played.turns.at(-1)?.won) fail('plan', 'the plan does not win');
  else if (plan.length !== length) fail('plan', `the shortest way has ${length} moves, the plan ${plan.length}`);
  if (enough()) return result;

  // rule 4: on the way and one move beyond none, and few in all
  const depth = depths(study);
  let doubtful = 0;
  let early = null;
  study.nodes.forEach((node, i) => {
    const hole = almostOpen(level, node.state);
    if (hole < 0) return;
    doubtful += 1;
    // The guard's own move comes last and leads nowhere new, so it does not stretch the way.
    if (depth[i] <= length - (level.guard ? 1 : 0) + ALMOST.beyond) early ??= { hole, moves: depth[i] };
  });
  if (early) fail('almost', `hole [${level.holes[early.hole].join(', ')}] looks open through a piece and is closed, after ${early.moves} move(s)`);
  else if (doubtful / study.size >= ALMOST.share) fail('almost', `${percent(doubtful / study.size)} of the positions have a hole that is almost open`);
  // rule 10, for every position in which things hang still on the way of the plan
  const way = [start(level), ...played.turns.map((turn) => turn.state)];
  const reach = way.reduce((found, state) => found || reachFault(level, state), '');
  if (reach) fail('fits', reach);

  if (!open) for (const text of portholeFaults(level, study, depth)) fail('porthole', text);

  // What a level asks of a child is measured without the guard: she adds one move and no thinking.
  const puzzle = level.guard ? withoutGuard(level) : level;
  const asked = level.guard ? studyOf(puzzle) : study;
  const short = asked.nodes[0].left;
  const hopeless = asked.nodes.filter((node) => node.left < 0).length / asked.size;
  const child = simulatedChild(asked);
  const thumb = ruleOfThumb(asked);
  const facts = {
    length, positions: asked.size, hopeless, turns: child.turns, extra: child.turns - short, stuck: child.stuck,
    tail: child.tail, thumb, sly: isSly(asked), ideas: ideas.map((idea) => idea.name),
  };
  result.facts = facts;
  roleFaults(puzzle, facts, fail);
  if (enough()) return result;

  // rule 3; a feast may carry one idea that is only there for the look
  const idle = toolIdeasOf(puzzle).filter((idea) => !counts(puzzle, idea, short, thumb));
  if (idle.length > (level.role === 'feast' ? 1 : 0)) {
    for (const idea of idle) fail('idea', `without the ${idea.name} it goes the same way`);
  }
  // rule 5
  for (const [foot, word] of [[FOOT + HAIR, 'thicker'], [FOOT - HAIR, 'thinner']]) {
    if (enough()) return result;
    const other = studyOf(level, { foot: Number(foot) });
    const left = other.nodes[0].left;
    if (!other.over && left === length) continue;
    // part 1 keeps its tested boards: level 5 has a shorter way with thinner starfish
    if (partOf(level.id) === 1 && !other.over && left >= 0 && left < length) continue;
    fail('hair', `with starfish ${HAIR} ${word} ${other.over ? 'there are too many positions' : left < 0 ? 'it cannot be won' : `the shortest way has ${left} moves`}`);
  }
  if (enough()) return result;

  const order = played.turns.flatMap((turn) => turn.freed.filter((gone) => gone.piece !== level.guard?.piece)
    .map((gone) => level.pieces[gone.piece].kind[0])).join('');
  const own = toolIdeasOf(puzzle).flatMap((idea) => (idea.causes ? [idea.causes(puzzle)] : []));
  result.seen = seenOf(puzzle, {
    ideas: toolIdeasOf(puzzle).map((idea) => idea.name), length: short, order, thumb,
    moons: plan.filter((move) => 'moon' in move).length,
    causes: causesOf(puzzle, asked, own),
  });
  return result;
}
