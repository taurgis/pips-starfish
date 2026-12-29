/**
 * @file One finger on the board, and the keyboard and the buttons over the board through the
 * same calls (contracts.js, `TapHandlers`). A second finger changes nothing, unless the first one landed on nothing: a thumb
 * that rests beside the board must not stop the child from playing. The arrows move a ring to the
 * next starfish or hole that way.
 */

import { isZoomed } from 'pips-engine/platform/zoom.js';
import './input.css';

/** A finger that moved less than this is a tap, in CSS pixels. */
const MOVED = 14;
const ARROWS = { ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowDown: [0, 1] };
/** How much a step sideways of the arrow counts against one along it. */
const ASIDE = 2;

/** @typedef {import('../contracts.js').ScreenPoint} ScreenPoint */

/**
 * The stop the ring goes to: the nearest one the arrow points at, else the one farthest back, so
 * that pressing on goes round.
 * @param {ScreenPoint[]} stops @param {ScreenPoint} at @param {number[]} way
 */
export function nextStop(stops, at, [dx, dy]) {
  let best = null;
  let cost = Infinity;
  let back = null;
  let far = -0.5;
  for (const stop of stops) {
    const along = (stop.x - at.x) * dx + (stop.y - at.y) * dy;
    const aside = Math.abs((stop.x - at.x) * dy - (stop.y - at.y) * dx);
    if (along > 0.5 && along + aside * ASIDE < cost) {
      best = stop;
      cost = along + aside * ASIDE;
    }
    if (-along - aside / 1000 > far) {
      back = stop;
      far = -along - aside / 1000;
    }
  }
  return best ?? back ?? at;
}

/** The stop the ring stands on, or the nearest: a camera may have moved. @param {ScreenPoint[]} stops @param {ScreenPoint} at */
function nearest(stops, at) {
  const off = (/** @type {ScreenPoint} */ stop) => Math.hypot(stop.x - at.x, stop.y - at.y);
  return stops.reduce((best, stop) => (off(stop) < off(best) ? stop : best));
}

/** A plain button of the play screen, not one of a card or a dialog: the arrows may leave it. */
function playButton(target) {
  const button = target?.closest?.('.play button');
  return button && !button.getAttribute('role') && !button.closest('[role="dialog"]') ? button : null;
}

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
  const mark = canvas.ownerDocument.createElement('div');
  mark.className = 'tap-mark';
  mark.hidden = true;
  mark.setAttribute('aria-hidden', 'true');
  canvas.ownerDocument.body.appendChild(mark);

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
  // Also with `touch-action: none` a quick swipe can set off a scroll that is not seen, and the
  // next tap, on a button too, is used to stop it.
  // On a zoomed page the finger may be on its way to pinch it back (ui/base/zoom.js).
  const still = (/** @type {Event} */ event) => {
    // A gesture that the browser is busy with cannot be cancelled any more.
    if (event.cancelable !== false && !isZoomed(canvas.ownerDocument.defaultView)) event.preventDefault();
  };
  canvas.addEventListener('touchmove', still, { passive: false });

  /** @param {ScreenPoint} stop */
  function place(stop) {
    ring = stop;
    mark.style.left = `${stop.x}px`;
    mark.style.top = `${stop.y}px`;
    mark.hidden = false;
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
      canvas.removeEventListener('touchmove', still);
      canvas.ownerDocument.removeEventListener('keydown', onKey);
    },
  };
}
