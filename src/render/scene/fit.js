/**
 * @file The camera: it looks straight at the board and keeps the room of the buttons free. When
 * that room changes, as when a card comes up, it glides there. It turns a finger into a point of the
 * board and back.
 */

/** The part of the world that has to be in view: the holes, Pip, the animal's way and the sand. */
export const VIEW = Object.freeze({ left: -3.05, right: 3.05, bottom: -4.45, top: 3.5 });
/** The lowest the picture may reach: the sand ends towards the camera, and under it is nothing. */
const LOWEST = -6.6;
/** The lowest the eye goes. A card moves the picture far down, and from under the sand there is no
 *  sand to see: then the eye stays here and the picture is shifted instead, as a lens can. */
const EYE_LOW = -1.5;
/** How fast the camera closes in on where it should be, a second. */
const GLIDE = 9;

/** @param {import('../../contracts.js').Engine} engine */
export function createFit(engine) {
  const { camera, canvas } = engine;
  let insets = { top: 0, right: 0, bottom: 0, left: 0 };
  /** Where the camera should be: the middle of the picture, and CSS pixels for one unit. */
  const goal = { x: 0, y: 0, scale: 1 };
  const now = { x: 0, y: 0, scale: 1 };
  let fitted = '';
  let moving = false;

  function aim() {
    const { width, height } = engine;
    const roomX = Math.max(1, width - insets.left - insets.right);
    const roomY = Math.max(1, height - insets.top - insets.bottom);
    goal.scale = Math.min(roomX / (VIEW.right - VIEW.left), roomY / (VIEW.top - VIEW.bottom));
    goal.x = (VIEW.left + VIEW.right) / 2 - (insets.left - insets.right) / 2 / goal.scale;
    goal.y = (VIEW.top + VIEW.bottom) / 2 + (insets.top - insets.bottom) / 2 / goal.scale;
    // On a tall screen the room that is over goes to the water above, as far as the board stays clear.
    const over = (roomY / goal.scale - (VIEW.top - VIEW.bottom)) / 2;
    goal.y += Math.max(0, Math.min(over, LOWEST - (goal.y - height / 2 / goal.scale)));
  }

  function write() {
    const distance = engine.height / now.scale / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const eye = Math.max(now.y, EYE_LOW);
    camera.position.set(now.x, eye, distance);
    camera.lookAt(now.x, eye, 0);
    // At the board the picture is the same either way.
    const { width, height } = engine;
    if (eye > now.y) camera.setViewOffset?.(width, height, 0, (eye - now.y) * now.scale, width, height);
    else camera.clearViewOffset?.();
  }

  function snap() {
    aim();
    Object.assign(now, goal);
    moving = false;
    write();
    fitted = `${engine.width}x${engine.height}`;
  }

  const box = () => canvas.getBoundingClientRect();

  return {
    /** CSS pixels for one world unit, at the board. */
    get scale() { return goal.scale; },
    /** The upper edge of the picture, in world units. */
    get top() { return goal.y + engine.height / 2 / goal.scale; },
    get aspect() { return engine.width / Math.max(1, engine.height); },
    get moving() { return moving; },
    snap,
    /** @param {import('../../contracts.js').Insets} next */
    setInsets(next) {
      if (next.top === insets.top && next.right === insets.right && next.bottom === insets.bottom && next.left === insets.left) return;
      insets = { ...next };
      aim();
      if (fitted) moving = true;
      else snap();
    },
    /** Fit again after a resize, at once. */
    check() {
      if (fitted !== `${engine.width}x${engine.height}`) snap();
    },
    /** @param {number} dt */
    update(dt) {
      if (!moving) return;
      const k = 1 - Math.exp(-GLIDE * dt);
      now.x += (goal.x - now.x) * k;
      now.y += (goal.y - now.y) * k;
      now.scale += (goal.scale - now.scale) * k;
      if (Math.abs(goal.scale - now.scale) < 0.05 && Math.abs(goal.y - now.y) < 0.005 && Math.abs(goal.x - now.x) < 0.005) {
        Object.assign(now, goal);
        moving = false;
      }
      write();
    },
    /** A finger on the glass as a point of the board, as it is seen now. @returns {[number, number]} */
    toBoard(x, y) {
      const rect = box();
      return [
        now.x + (x - rect.left - engine.width / 2) / now.scale,
        now.y - (y - rect.top - engine.height / 2) / now.scale,
      ];
    },
    /** Where a point of the board is on the screen, once the camera has arrived.
     * @returns {import('../../contracts.js').ScreenPoint} */
    toScreen(x, y) {
      const rect = box();
      return {
        x: rect.left + engine.width / 2 + (x - goal.x) * goal.scale,
        y: rect.top + engine.height / 2 - (y - goal.y) * goal.scale,
      };
    },
  };
}
