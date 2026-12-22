/**
 * @file The picture of the tide pool comes with package R1. Put a function here
 * that makes it; `StageView.js` then draws it in place of Pip's picture as soon
 * as `showPool` is called, with the same renderer.
 */

/**
 * `scene` and `camera` are what is drawn. `resize` gets the canvas in CSS pixels.
 * `update` answers whether the picture changed, and makes what is missing one
 * small step at a time. `at` gets a point of the canvas and names the animal or
 * treasure there. `lively` and `settled` as in `StageView` (contracts.js).
 *
 * @typedef {{ scene: import('three').Scene, camera: import('three').Camera,
 *   show(pool: { animals: string[], treasures: string[], sea: 'flood'|'ebb' }): void,
 *   resize(width: number, height: number): void, update(dt: number): boolean,
 *   at(x: number, y: number): string|null, dance(key?: string): void, setCalm(calm: boolean): void,
 *   dispose(): void, readonly lively: boolean, readonly settled: boolean }} PoolScene
 */

export const createPoolScene = /** @type {(() => PoolScene)|null} */ (null);
