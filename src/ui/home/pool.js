/**
 * @file The screen of the tide pool comes with package R1. While there is none,
 * the start screen has no button that leads to it.
 *
 * Put a function here that makes the screen. `ui/home/index.js` then does the
 * rest: the button appears with the first animal, and the screen lies on the
 * device's back button.
 */

/**
 * `back`: the button to the start screen, for the head of the screen. `stage`:
 * the host of the second canvas (`stage.js`); `mount` it and show the pool.
 * The answer: `node` is put on the page, then `draw()` is called once and says
 * what to focus. `back()` answers true when the screen had a page of its own to
 * go back from. `close()` is called when the screen goes.
 *
 * @typedef {(deps: {
 *   callbacks: import('../../contracts.js').HomeCallbacks, back: HTMLElement,
 *   stage: ReturnType<typeof import('./stage.js').createStageHost>
 * }) => { node: HTMLElement, draw(): HTMLElement, back?(): boolean, close?(): void }} PoolScreen
 */

export const createPoolScreen = /** @type {PoolScreen|null} */ (null);
