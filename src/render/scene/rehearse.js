/**
 * @file The first picture of a level holds up the screen: the shadows need shader programs of their
 * own, which cannot be asked for ahead, every shape goes to the graphics chip, and a driver does much
 * of a program's work at its first draw. So the level is drawn once while a screen covers the canvas,
 * one mesh a step (contracts.js, `Board.rehearse`). Also what shows nothing yet: the pointing hand,
 * a ring, a splash. A level is the first time most of them are drawn.
 */

/** @param {any} node */
const draws = (node) => node.isMesh || node.isPoints || node.isLine || node.isSprite;

/**
 * Draw one mesh and nothing else, as if it showed something, and put everything back.
 * @param {import('../../contracts.js').Engine} engine @param {any} root @param {any} mesh
 */
function drawAlone(engine, root, mesh) {
  /** @type {(() => void)[]} */
  const undo = [];
  const set = (/** @type {any} */ object, /** @type {string} */ key, /** @type {unknown} */ value) => {
    const before = object[key];
    undo.push(() => { object[key] = before; });
    object[key] = value;
  };
  root.traverse((/** @type {any} */ node) => { if (draws(node)) set(node, 'visible', false); });
  for (let node = mesh; node && node !== root; node = node.parent) set(node, 'visible', true);
  set(mesh, 'frustumCulled', false);
  // An empty pool and an empty line draw nothing, and a draw of nothing makes nothing ready.
  if (mesh.count === 0) set(mesh, 'count', 1);
  if (mesh.geometry?.instanceCount === 0) set(mesh.geometry, 'instanceCount', 1);
  if (mesh.geometry?.drawRange?.count === 0) set(mesh.geometry.drawRange, 'count', 3);

  const renderer = /** @type {any} */ (engine.renderer);
  // One pixel is enough: nobody sees this picture.
  renderer?.setScissorTest?.(true);
  renderer?.setScissor?.(0, 0, 1, 1);
  if (renderer?.shadowMap) renderer.shadowMap.needsUpdate = true;
  try {
    // Not lively: these pictures say nothing about how fast the device is.
    engine.render(false);
  } finally {
    renderer?.setScissorTest?.(false);
    for (let i = undo.length - 1; i >= 0; i -= 1) undo[i]();
  }
}

/**
 * @param {import('../../contracts.js').Engine} engine
 * @param {any} root the board
 * @param {() => void} load hangs the level on the board
 * @yields {() => unknown}
 */
export function* rehearseSteps(engine, root, load) {
  yield load;
  /** @type {any[]} */
  const meshes = [];
  root.traverse((/** @type {any} */ node) => { if (draws(node)) meshes.push(node); });
  for (const mesh of meshes) yield () => drawAlone(engine, root, mesh);
}
