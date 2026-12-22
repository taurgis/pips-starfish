/**
 * @file What each later idea shows on the board. One file for each idea and one line here; nothing
 * else on the board knows an idea by name (docs/architecture.md, "An idea").
 */

/** @typedef {import('../../../contracts.js').Level} Level */
/** @typedef {import('../../../contracts.js').State} State */
/** @typedef {import('../../../contracts.js').Turn} Turn */
/** @typedef {import('../../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {import('../picture.js').Picture} Picture */

/**
 * Things of an idea's own in one level. `object` is added to the board and put under the water with
 * it. `update` runs once a frame with the picture as it will be shown and the state it is painted
 * from; it answers true while it needs every frame.
 * @typedef {{ object: any, update?(picture: Picture, state: State, dt: number, calm: boolean): boolean | void,
 *             dispose(): void }} Prop
 */

/**
 * The moments of one turn, in seconds from its start. `lands`: when the starfish has landed, or the
 * bubble has popped. `at` and `span` are those of `timeline.js`. `cue` is heard when it is called.
 * @typedef {{ lands: number, calm: boolean,
 *             at(seconds: number, run: () => void): void,
 *             span(from: number, long: number, run: (k: number) => void): void,
 *             cue(name: import('../../../contracts.js').Cue, detail?: import('../../../contracts.js').CueDetail): void }} Story
 */

/**
 * `uses`: whether a level has this idea; the rest is called only then. `looks`: a kind of piece drawn
 * in a way of its own (render/figures/pieces.js). `props`: its own things, made with the level and
 * ahead of it. `dress`: change the figures of the picture, on every frame, after what moves. `turn`:
 * its own moments, when a turn plays.
 * @typedef {{ name: string, uses(level: Level): boolean,
 *             looks?: import('../../figures/pieces.js').Looks,
 *             props?(level: Level, preset: QualityPreset): Prop,
 *             dress?(picture: Picture, state: State, level: Level): void,
 *             turn?(turn: Turn, story: Story, level: Level): void }} BoardIdea
 */

/** @type {BoardIdea[]} */
export const BOARD_IDEAS = [];
