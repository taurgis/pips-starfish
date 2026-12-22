/**
 * @file Stand-in camera fit: it looks straight at the board, with the room of the
 * buttons kept free, and turns a finger into a point of the board and back.
 */

/** The part of the world that has to be in view: the holes, Pip and the sand. */
const VIEW = { left: -2.9, right: 2.9, bottom: -4.5, top: 3.3 };

/** @param {import('../../contracts.js').Engine} engine */
export function createFit(engine) {
  const { camera, canvas } = engine;
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  /** CSS pixels for one world unit, at the board. */
  let scale = 1;
  let fitted = '';

  function place() {
    const { width, height } = engine;
    const roomX = Math.max(1, width - insets.left - insets.right);
    const roomY = Math.max(1, height - insets.top - insets.bottom);
    scale = Math.min(roomX / (VIEW.right - VIEW.left), roomY / (VIEW.top - VIEW.bottom));
    const distance = height / scale / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const x = (VIEW.left + VIEW.right) / 2 - (insets.left - insets.right) / 2 / scale;
    const y = (VIEW.top + VIEW.bottom) / 2 + (insets.top - insets.bottom) / 2 / scale;
    camera.position.set(x, y, distance);
    camera.lookAt(x, y, 0);
    fitted = `${width}x${height}`;
  }

  return {
    get scale() { return scale; },
    /** @param {import('../../contracts.js').Insets} next */
    setInsets(next) {
      insets = next;
      place();
    },
    /** Fit again after a resize. */
    check() {
      if (fitted !== `${engine.width}x${engine.height}`) place();
    },
    /** @returns {[number, number]} */
    toBoard(x, y) {
      const box = canvas.getBoundingClientRect();
      return [
        camera.position.x + (x - box.left - engine.width / 2) / scale,
        camera.position.y - (y - box.top - engine.height / 2) / scale,
      ];
    },
    /** @returns {import('../../contracts.js').ScreenPoint} */
    toScreen(x, y) {
      const box = canvas.getBoundingClientRect();
      return {
        x: box.left + engine.width / 2 + (x - camera.position.x) * scale,
        y: box.top + engine.height / 2 - (y - camera.position.y) * scale,
      };
    },
  };
}
