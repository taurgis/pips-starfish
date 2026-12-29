/**
 * @file The form of the screen of the tide pool (`pool.js`). `ui/home/index.js`
 * does the rest: the button, and the device's back button.
 */

/**
 * `back`: the button to the start screen, for the head of the screen. `stage`:
 * the host of the second canvas (pips-engine's `ui/home/stage.js`); `mount` it and show the pool.
 * The answer: `node` is put on the page, then `draw()` is called once and says
 * what to focus. `back()` answers true when the screen had a page of its own to
 * go back from. `close()` is called when the screen goes.
 *
 * @typedef {(deps: {
 *   callbacks: import('../../contracts.js').HomeCallbacks, back: HTMLElement,
 *   stage: ReturnType<typeof import('pips-engine/ui/home/stage.js').createStageHost>
 * }) => { node: HTMLElement, draw(): HTMLElement, back?(): boolean, close?(): void }} PoolScreen
 */

export {};
