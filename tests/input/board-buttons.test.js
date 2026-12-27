/** What the buttons over the board ask of the finger's input (input/TapInput.js `tap`, `look`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createTapInput } from '../../src/input/TapInput.js';

const stops = [{ x: 10, y: 10 }, { x: 90, y: 10 }, { x: 10, y: 60 }];

function setup(t) {
  globalThis.window = /** @type {any} */ ({ cancelAnimationFrame() {}, requestAnimationFrame: () => 1 });
  t.after(() => { delete globalThis.window; });
  const mark = { style: {}, hidden: true, setAttribute() {}, remove() {} };
  const log = [];
  let keydown;
  let down;
  const canvas = {
    ownerDocument: {
      body: { appendChild() {} }, createElement: () => mark, removeEventListener() {},
      addEventListener: (name, heard) => { if (name === 'keydown') keydown = heard; },
    },
    addEventListener: (name, heard) => { if (name === 'pointerdown') down = heard; },
    removeEventListener() {},
  };
  const input = createTapInput(/** @type {any} */ (canvas), /** @type {any} */ ({
    onDown: (x, y) => { log.push(`down ${x},${y}`); }, onUp: (x, y, moved) => log.push(`up ${x},${y} ${moved}`),
    onMove() {}, onCancel() {}, onMoon: () => log.push('moon'), onBack: () => log.push('back'), stops: () => stops,
  }));
  input.setEnabled(true);
  /** A button over the board as a key's target. */
  const over = { blurred: 0, blur() { over.blurred += 1; input.look(null); }, matches: (s) => s === '.board-button', closest: () => null };
  const key = (name, target) => keydown({ key: name, target, preventDefault: () => log.push('taken') });
  const finger = () => down({ pointerId: 1, button: 0, clientX: 5, clientY: 5 });
  return { input, mark, log, over, key, finger };
}

test('a tap without a finger is a still finger down and up on the same place', (t) => {
  const { input, mark, log } = setup(t);
  input.look({ x: 90, y: 10 });
  input.tap({ x: 90, y: 10 });
  assert.deepEqual(log, ['down 90,10', 'up 90,10 false']);
  assert.equal(mark.hidden, true);
  input.setEnabled(false);
  input.tap({ x: 90, y: 10 });
  assert.equal(log.length, 2);
});

test('the ring comes and goes without tapping anything', (t) => {
  const { input, mark, log } = setup(t);
  input.look({ x: 90, y: 12 });
  assert.equal(mark.hidden, false);
  assert.equal(mark.style.top, '12px');
  input.look(null);
  assert.equal(mark.hidden, true);
  assert.deepEqual(log, []);
});

test('a finger that plays is not pushed aside by a button', (t) => {
  const { input, mark, log, finger } = setup(t);
  finger();
  input.tap({ x: 90, y: 10 });
  input.look({ x: 90, y: 10 });
  assert.deepEqual(log, ['down 5,5']);
  assert.equal(mark.hidden, true);
});

test('from a button over the board the arrows walk on, m and Escape count, Enter stays with the button', (t) => {
  const { input, mark, log, over, key } = setup(t);
  input.look(stops[0]);
  key('ArrowRight', over);
  assert.equal(over.blurred, 1, 'so that Enter goes to the ring');
  assert.equal(mark.style.left, '90px', 'the ring goes on from where it stood');
  assert.equal(mark.hidden, false);
  key('m', over);
  key('Escape', over);
  assert.deepEqual(log, ['taken', 'moon', 'taken', 'back', 'taken']);
  key('Enter', over);
  key(' ', over);
  assert.equal(log.length, 5);
});
