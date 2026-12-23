/**
 * @file The first picture of a level holds up the screen: the shadows need shader programs of their
 * own, which cannot be asked for ahead, and every shape goes to the graphics chip. So the level is
 * drawn once while a screen covers the canvas, one thing of the board a step (contracts.js,
 * `Board.rehearse`).
 */

/** More things than a board is made of. */
const MOST = 24;

/**
 * @param {import('../../contracts.js').Engine} engine
 * @param {any} root the board, one child for each thing on it
 * @param {() => void} load hangs the level on the board
 * @yields {() => unknown}
 */
export function* rehearseSteps(engine, root, load) {
  yield load;
  for (let i = 0; i < MOST; i += 1) {
    yield () => {
      const things = root.children;
      if (i >= things.length) return;
      const shown = things.map((thing) => thing.visible);
      things.forEach((thing, j) => { thing.visible = shown[j] && i === j; });
      if (engine.renderer?.shadowMap) engine.renderer.shadowMap.needsUpdate = true;
      // Not lively: these pictures say nothing about how fast the device is.
      try {
        engine.render(false);
      } finally {
        things.forEach((thing, j) => { thing.visible = shown[j]; });
      }
    };
  }
}
