/**
 * @file Pictures of levels as SVG: the board as a child sees it, with the
 * pieces, holes and animal, and the moves of the plan drawn in. What an idea
 * adds is drawn by its own file (`draw`).
 */
import { isOpen, start } from '../../src/core/rules.js';
import { outline, where } from '../../src/core/shape.js';
import { partOf } from '../../src/shared/campaign.js';
import { moveText, play } from './analyse.js';
import { toolIdeasOf } from './ideas/index.js';
import { INK, circle, line, star, text } from './svg.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {import('../../src/contracts.js').State} State */

/** What one board shows, in world units around its middle. */
const FRAME = { x: -3.9, y: -5.4, w: 7.8, h: 10.8 };
const COLOUR = { wood: '#d79a55', iron: '#8193ad', float: '#e8645a' };

function pieces(/** @type {Level} */ level, /** @type {State} */ state) {
  return level.pieces.map((piece, i) => {
    const pose = state.pieces[i];
    if (!pose) return '';
    const { line: body, r } = outline(piece);
    const now = body.map((p) => where(piece, pose, p));
    const fill = COLOUR[/** @type {keyof typeof COLOUR} */ (piece.kind)] ?? '#999';
    const shape = now.length === 1
      ? circle(now[0][0], now[0][1], r, `fill="${fill}" fill-opacity="0.82" stroke="${INK}" stroke-width="0.09"`)
      : `${line(now, `stroke="${INK}" stroke-width="${2 * r + 0.1}"`)}${line(now, `stroke="${fill}" stroke-width="${2 * r - 0.08}"`)}`;
    const rivets = piece.kind === 'iron' ? line(now, 'stroke="#56687f" stroke-width="0.08" stroke-dasharray="0.02 0.3"') : line(now, 'stroke="#a86f30" stroke-width="0.05" stroke-dasharray="0.5 0.25"');
    // a float: the half that wants down is iron
    const half = piece.kind === 'float'
      ? line([[(now[0][0] + now.at(-1)[0]) / 2, (now[0][1] + now.at(-1)[1]) / 2], now.at(-1)], `stroke="${COLOUR.iron}" stroke-width="${2 * r - 0.08}"`) : '';
    const own = piece.holes.map((h) => where(piece, pose, h)).map(([x, y]) => circle(x, y, 0.13, `fill="${INK}" fill-opacity="0.75"`));
    return `<g opacity="0.93">${shape}${half}${rivets}</g>${own.join('')}`;
  }).join('');
}

/** Free holes: a ring when a starfish can go there, a dashed one when something closes it. */
function holes(/** @type {Level} */ level, /** @type {State} */ state) {
  return level.holes.map(([x, y], h) => {
    if (state.stars.includes(h)) return '';
    return isOpen(level, state, h)
      ? circle(x, y, 0.22, `fill="#fff" stroke="${INK}" stroke-width="0.1"`)
      : circle(x, y, 0.2, 'fill="none" stroke="#fff" stroke-width="0.07" stroke-dasharray="0.12 0.1"');
  }).join('');
}

function starfish(/** @type {Level} */ level, /** @type {State} */ state) {
  return state.stars.map((h) => {
    const [x, y] = level.holes[h];
    const asleep = state.asleep.includes(h);
    return star(x, y, 0.4, `fill="${asleep ? '#6c7be6' : '#ff7a3c'}" stroke="${INK}" stroke-width="0.07"`)
      + (asleep ? text(x + 0.4, y + 0.3, 0.38, 'z z', 'fill="#fff" stroke="#222" stroke-width="0.09" paint-order="stroke"') : '');
  }).join('');
}

/** An arrow for a move, from hole to hole. */
function arrow(/** @type {Level} */ level, /** @type {any} */ move, number = '') {
  if (move.to === undefined) return '';
  const a = level.holes[move.from];
  const b = level.holes[move.to];
  const way = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const tip = /** @type {[number, number]} */ ([b[0] - 0.28 * Math.cos(way), b[1] - 0.28 * Math.sin(way)]);
  const barb = (/** @type {number} */ turn) => /** @type {[number, number]} */ ([tip[0] - 0.3 * Math.cos(way + turn), tip[1] - 0.3 * Math.sin(way + turn)]);
  const look = 'stroke="#c8102e" stroke-width="0.09"';
  const label = number ? circle((a[0] + tip[0]) / 2, (a[1] + tip[1]) / 2, 0.22, 'fill="#c8102e"') + text((a[0] + tip[0]) / 2, (a[1] + tip[1]) / 2 - 0.1, 0.3, number, 'fill="#fff"') : '';
  return `<g opacity="0.9">${line([a, tip], look)}${line([barb(0.5), tip, barb(-0.5)], look)}${label}</g>`;
}

/** One board in one position. `arrows`: moves to draw over it. */
function board(/** @type {Level} */ level, /** @type {State} */ state, /** @type {string} */ arrows) {
  const [x, y, r] = level.window;
  const ground = state.sea === 'ebb' ? '#f3dcae' : level.place === 'deep' ? '#4f7f9b' : '#9fd8e6';
  return [
    `<rect x="${FRAME.x}" y="${FRAME.y}" width="${FRAME.w}" height="${FRAME.h}" fill="${ground}"/>`,
    circle(x, y, r, `fill="#24566b" stroke="#b58a3c" stroke-width="0.18"`), text(x, y - 0.13, 0.36, level.animal, 'fill="#fff"'),
    pieces(level, state), holes(level, state), starfish(level, state),
    ...toolIdeasOf(level).map((idea) => idea.draw?.(level, state) ?? ''),
    arrows,
  ].join('');
}

/** Boards side by side, each with a line above and below. */
function sheet(/** @type {{ body: string, head: string, foot: string }[]} */ frames, columns = Math.min(5, frames.length)) {
  const size = frames.length > 1 ? 34 : 56;
  const rows = Math.ceil(frames.length / columns);
  const height = FRAME.h + 1.4;
  const inner = frames.map(({ body, head, foot }, i) => `<svg x="${(i % columns) * (FRAME.w + 0.2)}" y="${Math.floor(i / columns) * height}" width="${FRAME.w}" height="${height}" viewBox="${FRAME.x} ${FRAME.y - 0.7} ${FRAME.w} ${height}">${body}`
    + `${text(0, -FRAME.y + 0.18, 0.44, head)}${text(0, FRAME.y - 0.5, 0.32, foot)}</svg>`);
  const width = columns * (FRAME.w + 0.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width * size)}" height="${Math.round(rows * height * size)}" viewBox="0 0 ${width} ${rows * height}"><rect width="100%" height="100%" fill="#fff"/>${inner.join('')}</svg>\n`;
}

const title = (/** @type {Level} */ level) => `${level.id} · part ${partOf(level.id)} · ${level.place} · ${level.role} ${'●'.repeat(level.dots)}`;

/** The plan, as far as the rules allow it. */
function played(/** @type {Level} */ level) {
  const done = play(level, level.plan ?? []);
  return { states: [start(level), ...done.turns.map((turn) => turn.state)], at: done.at };
}

/**
 * One level: the start and the position after every step of its plan.
 * @param {{ bare?: boolean }} [options] `bare`: the start alone, without the plan
 */
export function stepsOf(/** @type {Level} */ level, { bare = false } = {}) {
  if (bare) return sheet([{ body: board(level, start(level), ''), head: title(level), foot: '' }]);
  const { states, at } = played(level);
  const plan = level.plan ?? [];
  const frames = states.map((state, i) => ({
    body: board(level, state, plan[i] ? arrow(level, plan[i]) : ''),
    head: i ? `after ${i}: ${moveText(plan[i - 1])}` : title(level),
    foot: i === at ? `move ${i + 1} is not allowed: ${moveText(plan[i])}` : plan[i] ? `next: ${moveText(plan[i])}` : '',
  }));
  return sheet(frames);
}

/**
 * Several levels side by side, each with the moves of its plan numbered.
 * @param {Level[]} levels @param {{ bare?: boolean, captions?: string[] }} [options]
 */
export function sheetOf(levels, { bare = false, captions = [] } = {}) {
  return sheet(levels.map((level, i) => ({
    body: board(level, start(level), bare ? '' : (level.plan ?? []).map((move, k) => arrow(level, move, `${k + 1}`)).join('')),
    head: captions[i] ?? title(level),
    foot: bare ? '' : (level.plan ?? []).map(moveText).join('  '),
  })));
}
