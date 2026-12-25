/** One finger and the keyboard, on a canvas and a page that are stood in for. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTapInput, nextStop } from '../../src/input/TapInput.js';

/** Starfish and holes in two rows. */
const STOPS = [{ x: 100, y: 100 }, { x: 200, y: 100 }, { x: 300, y: 100 }, { x: 100, y: 200 }, { x: 200, y: 200 }];

function setUp() {
  const waiting = [];
  globalThis.window = /** @type {any} */ ({
    requestAnimationFrame: (run) => waiting.push(run),
    cancelAnimationFrame: () => { waiting.length = 0; },
  });
  const listeners = {};
  const options = {};
  const keys = {};
  const mark = { hidden: true, style: {}, setAttribute() {}, remove() {} };
  const body = { appendChild() {} };
  const canvas = {
    ownerDocument: {
      body,
      createElement: () => mark,
      addEventListener: (type, run) => { keys[type] = run; },
      removeEventListener() {},
    },
    addEventListener: (type, run, how) => { listeners[type] = run; options[type] = how; },
    removeEventListener: (type, run) => { if (listeners[type] === run) delete listeners[type]; },
    setPointerCapture() {},
    releasePointerCapture() {},
  };
  const heard = [];
  const input = createTapInput(/** @type {any} */ (canvas), {
    // A finger left of the board takes nothing.
    onDown: (x, y) => { heard.push(['down', x, y]); return x >= 40; },
    onMove: (x, y) => heard.push(['move', x, y]),
    onUp: (x, y, moved) => heard.push(['up', x, y, moved]),
    onCancel: () => heard.push(['cancel']),
    stops: () => STOPS,
    onMoon: () => heard.push(['moon']),
    onBack: () => heard.push(['back']),
  });
  const finger = (type, pointerId, x = 0, y = 0, button = 0) => listeners[type]({ pointerId, clientX: x, clientY: y, button, preventDefault() {} });
  const key = (name, target = body) => keys.keydown({ key: name, target, preventDefault() {} });
  const frame = () => waiting.splice(0).forEach((run) => run(0));
  return { heard, input, mark, finger, key, frame, listeners, options };
}

test('a tap, a drag that starts after 14 pixels, once a frame', () => {
  const { heard, finger, frame } = setUp();
  finger('pointerdown', 1, 50, 60);
  finger('pointermove', 1, 55, 60);
  finger('pointerup', 1, 55, 60);
  assert.deepEqual(heard.splice(0), [['down', 50, 60], ['up', 55, 60, false]]);
  finger('pointerdown', 2, 50, 60);
  finger('pointermove', 2, 80, 60);
  finger('pointermove', 2, 90, 60);
  frame();
  finger('pointerup', 2, 90, 60);
  assert.deepEqual(heard, [['down', 50, 60], ['move', 90, 60], ['up', 90, 60, true]]);
});

test('a second finger and a second button change nothing, and a lost finger is said', () => {
  const { heard, finger } = setUp();
  finger('pointerdown', 1, 50, 60, 2);
  finger('pointerdown', 2, 50, 60);
  finger('pointerdown', 3, 10, 10);
  finger('pointermove', 3, 200, 10);
  finger('pointerup', 3, 200, 10);
  finger('pointercancel', 2);
  finger('lostpointercapture', 2);
  assert.deepEqual(heard, [['down', 50, 60], ['cancel']]);
});

test('a thumb that rests on nothing does not hold the board', () => {
  const { heard, finger } = setUp();
  finger('pointerdown', 1, 5, 200);
  finger('pointerdown', 2, 100, 100);
  finger('pointerup', 2, 100, 100);
  assert.deepEqual(heard.splice(0), [['down', 5, 200], ['down', 100, 100], ['up', 100, 100, false]]);
  // The thumb comes off: it was not playing any more.
  finger('pointerup', 1, 5, 200);
  assert.deepEqual(heard, []);
});

test('a finger that moves over the board scrolls nothing, so that the next tap is not lost', () => {
  const { input, listeners, options } = setUp();
  let stopped = 0;
  listeners.touchmove({ preventDefault: () => { stopped += 1; } });
  assert.equal(stopped, 1);
  // A passive listener may not stop anything.
  assert.deepEqual(options.touchmove, { passive: false });
  input.dispose();
  assert.equal(listeners.touchmove, undefined);
});

test('the arrows go the way they point, and round', () => {
  const [a, b, c, d, e] = STOPS;
  assert.equal(nextStop(STOPS, a, [1, 0]), b);
  assert.equal(nextStop(STOPS, c, [1, 0]), a);
  assert.equal(nextStop(STOPS, b, [0, 1]), e);
  assert.equal(nextStop(STOPS, c, [0, 1]), e);
  assert.equal(nextStop(STOPS, d, [0, -1]), a);
  assert.equal(nextStop([a], a, [1, 0]), a);
});

test('the keyboard shows where it is, taps there, and has the moon and a step back', () => {
  const { heard, mark, key } = setUp();
  key('Enter');
  assert.deepEqual(heard, [], 'no ring, no tap');
  key('ArrowRight');
  assert.equal(mark.hidden, false);
  assert.equal(mark.style.left, '100px');
  key('ArrowRight');
  key('ArrowDown');
  key('Enter');
  key('m');
  key('Escape');
  key('Escape', /** @type {any} */ ({ tagName: 'BUTTON' }));
  assert.deepEqual(heard, [['down', 200, 200], ['up', 200, 200, false], ['moon'], ['back']]);
});
