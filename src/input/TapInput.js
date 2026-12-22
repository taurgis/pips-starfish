/**
 * @file Stand-in until package B1: one finger on the board, and the keyboard
 * through the same calls (contracts.js, `TapHandlers`).
 */

import './input.css';

/** A finger that moved less than this is a tap, in CSS pixels. */
const MOVED = 14;
const ARROWS = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };

/**
 * @param {HTMLCanvasElement} canvas
 * @param {import('../contracts.js').TapHandlers} handlers
 * @returns {import('../contracts.js').TapInput}
 */
export function createTapInput(canvas, handlers) {
  let enabled = true;
  /** @type {{ id: number, x: number, y: number, at: PointerEvent, moved: boolean }|null} */
  let finger = null;
  let frame = 0;
  let chosen = -1;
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
    if (!enabled || finger) return;
    mark.hidden = true;
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event, moved: false };
    canvas.setPointerCapture?.(event.pointerId);
    handlers.onDown(event.clientX, event.clientY);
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

  function onKey(event) {
    // Buttons and fields keep their own keys.
    const free = event.target === canvas.ownerDocument.body || event.target === canvas;
    if (!enabled || event.defaultPrevented || !free) return;
    const stops = handlers.stops();
    if (event.key in ARROWS && stops.length) {
      chosen = (Math.max(chosen, -1) + ARROWS[event.key] + stops.length) % stops.length;
      mark.style.left = `${stops[chosen].x}px`;
      mark.style.top = `${stops[chosen].y}px`;
      mark.hidden = false;
    } else if ((event.key === 'Enter' || event.key === ' ') && !mark.hidden && stops[chosen]) {
      const { x, y } = stops[chosen];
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
    dispose() {
      release();
      mark.remove();
      canvas.ownerDocument.removeEventListener('keydown', onKey);
    },
  };
}
