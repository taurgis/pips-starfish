/**
 * @file What each later idea shows on the board. One file for each idea and one line here; nothing
 * else on the board knows an idea by name (docs/architecture.md, "An idea").
 */

import { sleeper } from './sleeper.js';
import { bell } from './bell.js';
import { hook } from './hook.js';
import { current } from './current.js';
import { lamp } from './lamp.js';
import { bubble } from './bubble.js';
import { crab } from './crab.js';
import { float } from './float.js';
import { anemone } from './anemone.js';
import { guard } from './guard.js';

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').State} State */
/** @typedef {import('../../../contracts.js').Turn} Turn */
/** @typedef {import('../../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../picture.js').Picture} Picture */

/**
 * Things of an idea's own in one level. `object` is added to the board and put under the water with
 * it. `update` runs once a frame with the picture as it will be shown and the state it is painted
 * from; it answers true while it needs every frame. `refuse`: a tap could not do anything with this
 * starfish (by her hole) or this piece that lies in the way; true: the idea answers it itself, and
 * the board does not wiggle the starfish. A prop may hold more for `dress`.
 * @typedef {{ object: any, update?(picture: Picture, state: State, dt: number, calm: boolean): boolean | void,
 *             refuse?(what: { star: number } | { piece: number }): boolean | void,
 *             dispose(): void, [more: string]: any }} Prop
 */

/**
 * The moments of one turn, in seconds from its start. `lands`: when the starfish has landed, or the
 * bubble has popped. `knock(piece)`: when that swinging piece comes to rest against a starfish or the
 * thing of an idea, or null when it rests against nothing. `still`: when the last swing is over.
 * `at` and `span` are those of `timeline.js`. `cue` is heard when it is called.
 * @typedef {{ lands: number, calm: boolean, knock(piece: number): number | null, still: number,
 *             at(seconds: number, run: () => void): void,
 *             span(from: number, long: number, run: (k: number) => void): void,
 *             cue(name: import('../../../contracts.js').Cue, detail?: import('../../../contracts.js').CueDetail): void }} Story
 */

/**
 * `uses`: whether a level has this idea; the rest is called only then. `looks`: a kind of piece drawn
 * in a way of its own (render/figures/pieces.js). `steps`: what can be made before a level needs it,
 * in small steps: shapes, and `compile(object)` for the shader programs. `props`: its own things,
 * made with the level. `dress`: change the figures of the picture, on every frame, after what moves;
 * `prop` is what `props` gave. `turn`: its own moments, when a turn plays.
 * @typedef {{ name: string, uses(level: Level): boolean,
 *             looks?: import('../../figures/pieces.js').Looks,
 *             steps?(preset: QualityPreset, compile: (object: any) => (() => void)[]): Iterable<() => unknown>,
 *             props?(level: Level, preset: QualityPreset): Prop,
 *             dress?(picture: Picture, state: State, level: Level, prop: Prop | null): void,
 *             turn?(turn: Turn, story: Story, level: Level): void }} BoardIdea
 */

/** @type {BoardIdea[]} */
export const BOARD_IDEAS = [
  sleeper,
  bell,
  hook,
  current,
  lamp,
  bubble,
  crab,
  float,
  anemone,
  guard,
];
