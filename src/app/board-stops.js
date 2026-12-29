/**
 * @file Real, named buttons over the board (the engine's `ui/board-buttons`), for
 * a switch, a screen reader and Tab. A press goes the same way as the keyboard's
 * ring: through the finger's own handlers. A finger itself never meets them.
 */

import { createBoardButtons } from 'pips-engine/ui/board-buttons/board-buttons.js';
import 'pips-engine/ui/board-buttons/board-buttons.css';
import { through } from '../core/cover.js';
import { t } from '../i18n/index.js';
import { boardStops, happened } from '../ui/play/board-names.js';
import { guard } from 'pips-engine/app/guard.js';

/** Seconds between two looks at the board: often enough to follow a resize or a turn. */
const EVERY_S = 0.1;

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {HTMLCanvasElement} deps.canvas
 * @param {Pick<import('../contracts.js').Board, 'screenOf'>} deps.board
 * @param {Pick<ReturnType<typeof import('./game.js').createGame>, 'open'|'busy'|'hurry'>} deps.game
 * @param {Pick<import('../contracts.js').TapInput, 'tap'|'look'>} deps.input
 */
export function createBoardStops({ root, canvas, board, game, input }) {
  /** @type {import('../ui/play/board-names.js').BoardStop[]} */
  let stops = [];
  /** The last press: the position as it was, to say what it did. */
  let pressed = null;
  let since = EVERY_S;

  function read() {
    const open = game.open;
    if (!open) return [];
    const { session, lifted } = open;
    return boardStops({
      level: session.level, state: session.state, open: session.open, lifted,
      canLift: (hole) => session.canLift(hole), holds: (hole) => through(session.level, session.state, hole),
      at: (what) => board.screenOf(what),
    });
  }

  /** @param {string} id */
  function press(id) {
    const stop = stops.find((candidate) => candidate.id === id);
    const open = game.open;
    if (!stop || !open) return;
    pressed = { session: open.session, before: open.session.state, lifted: open.lifted };
    input.tap(stop);
  }

  /** What the last press did, in one sentence. A press that is refused is Pip's to explain. */
  function say() {
    if (!pressed) return '';
    const { session, before, lifted } = pressed;
    pressed = null;
    if (session.state !== before) {
      return happened(session.level, before, session.state);
    }
    const now = game.open ? game.open.lifted : null;
    if (now === lifted) return '';
    if (now === null) return t('board.back');
    return session.open.length ? t('board.picked', { n: session.open.length }) : '';
  }

  const buttons = createBoardButtons({
    root,
    surface: canvas,
    label: () => t('board.board'),
    press,
    ring: (stop) => input.look(stop),
    busy: () => game.busy,
    hurry: () => game.hurry(),
    say,
  });

  return {
    /** @param {number} dt */
    update(dt) {
      since += dt;
      if (since < EVERY_S) return;
      since = 0;
      // A button that fails never stops the game.
      guard(() => {
        stops = read();
        buttons.update(stops);
      });
    },
  };
}
