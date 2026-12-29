/**
 * @file One finger on the board, and the keyboard and the buttons over the board through the
 * same calls (contracts.js, `TapHandlers`). A second finger changes nothing, unless the first one landed on nothing: a thumb
 * that rests beside the board must not stop the child from playing. The arrows move a ring to the
 * next starfish or hole that way.
 */

import 'pips-engine/input/ring.css';
import { ARROWS, createMark, nearest, nextStop, playButton, putMark } from 'pips-engine/input/ring.js';
import { keepStill } from 'pips-engine/input/still.js';

export { nextStop };

/** A finger that moved less than this is a tap, in CSS pixels. */
const MOVED = 14;
/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/**
 * @param {HTMLCanvasElement} canvas
 * @param {import('../contracts.js').TapHandlers} handlers
 * @returns {import('../contracts.js').TapInput}
 */
export function createTapInput(canvas, handlers) {
  let enabled = true;
  /** @type {{ id: number, x: number, y: number, at: PointerEvent, moved: boolean, took: boolean }|null} */
  let finger = null;
  let frame = 0;
  /** Where the keyboard's ring stands. @type {ScreenPoint|null} */
  let ring = null;
  const mark = createMark(canvas.ownerDocument);

  function forget() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    finger = null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    // Only the first finger that took something, and of a mouse only the first button.
    if (!enabled || finger?.took || event.button > 0) return;
    mark.hidden = true;
    forget();
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event, moved: false, took: true };
    canvas.setPointerCapture?.(event.pointerId);
    const answer = handlers.onDown(event.clientX, event.clientY);
    if (finger?.id === event.pointerId) finger.took = answer !== false;
  });
  canvas.addEventListener('pointermove', (event) => {
    if (finger?.id !== event.pointerId) return;
    finger.at = event;
    finger.moved ||= Math.hypot(event.clientX - finger.x, event.clientY - finger.y) >= MOVED;
    if (!finger.moved || frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (finger) handlers.onMove(finger.at.clientX, finger.at.clientY);
    });
  });
  canvas.addEventListener('pointerup', (event) => {
    if (finger?.id !== event.pointerId) return;
    const { moved } = finger;
    forget();
    handlers.onUp(event.clientX, event.clientY, moved);
  });
  const lost = (event) => {
    if (finger?.id !== event.pointerId) return;
    forget();
    handlers.onCancel();
  };
  canvas.addEventListener('pointercancel', lost);
  canvas.addEventListener('lostpointercapture', lost);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  const loosen = keepStill(canvas);

  /** @param {ScreenPoint} stop */
  function place(stop) {
    ring = stop;
    putMark(mark, stop);
  }

  function onKey(event) {
    // Buttons and fields keep their own keys. Only an arrow also counts on a button of the play
    // screen or over the board, where Tab leaves the focus: it takes the focus back to the board.
    // Over the board the moon's key and Escape count too.
    const free = event.target === canvas.ownerDocument.body || event.target === canvas;
    const over = event.target?.matches?.('.board-button') ? event.target : null;
    const plain = !(event.altKey || event.ctrlKey || event.metaKey);
    const left = event.key in ARROWS && plain ? over ?? playButton(event.target) : null;
    const aside = over && plain && ['Escape', 'm', 'M'].includes(event.key);
    if (!enabled || event.defaultPrevented || !(free || left || aside)) return;
    const stops = event.key === 'Escape' ? [] : handlers.stops();
    if (event.key in ARROWS && stops.length) {
      // Where the ring goes on from, before leaving the button takes it away.
      const from = mark.hidden || !ring ? null : nearest(stops, ring);
      // So that Enter goes to the ring and not to the button.
      left?.blur();
      place(from ? nextStop(stops, from, ARROWS[event.key]) : nearest(stops, ring ?? stops[0]));
    } else if ((event.key === 'Enter' || event.key === ' ') && !mark.hidden && ring && stops.length) {
      const { x, y } = nearest(stops, ring);
      place({ x, y });
      handlers.onDown(x, y);
      handlers.onUp(x, y, false);
    } else if (event.key === 'm' || event.key === 'M') {
      handlers.onMoon();
    } else if (event.key === 'Escape') {
      handlers.onBack();
    } else return;
    event.preventDefault();
  }
  canvas.ownerDocument.addEventListener('keydown', onKey);

  function release() {
    if (!finger) return;
    canvas.releasePointerCapture?.(finger.id);
    forget();
  }

  return {
    setEnabled(next) {
      enabled = next;
      if (next) return;
      release();
      mark.hidden = true;
    },
    release,
    /** A tap without a finger, on a place of the screen. @param {ScreenPoint} stop */
    tap(stop) {
      if (!enabled || finger) return;
      mark.hidden = true;
      ring = { x: stop.x, y: stop.y };
      handlers.onDown(stop.x, stop.y);
      handlers.onUp(stop.x, stop.y, false);
    },
    /** Show the ring on a place, or take it away. @param {ScreenPoint|null} stop */
    look(stop) {
      if (!stop) mark.hidden = true;
      else if (enabled && !finger) place({ x: stop.x, y: stop.y });
    },
    dispose() {
      release();
      mark.remove();
      loosen();
      canvas.ownerDocument.removeEventListener('keydown', onKey);
    },
  };
}
