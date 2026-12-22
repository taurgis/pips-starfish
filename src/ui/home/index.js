/**
 * @file Stand-in until package H1: the screens before a level. Only the start
 * screen is there; opening the sea map or the tide pool shows it too.
 */

import './home.css';
import { registerMessages } from '../../i18n/index.js';
import { isDialogOpen } from '../base/dialog.js';
import messages from './messages.js';
import { createStageHost } from './stage.js';
import { createStart } from './start.js';

registerMessages('home', messages);

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 */
export function createHome(root, callbacks) {
  const stage = createStageHost(callbacks.createStage, callbacks.onSettled);
  let screen = null;

  function clear() {
    stage.stop();
    screen?.node.remove();
    screen = null;
  }

  /** @param {'start'|'map'|'pool'} [_name] H1 shows the other two */
  function open(_name = 'start') {
    clear();
    screen = createStart({ callbacks });
    root.append(screen.node);
    const canvas = stage.mount(screen.stage, (view) => view.showPip(screen.place));
    if (canvas) {
      canvas.onclick = () => {
        stage.dance();
        callbacks.onSfx('button');
      };
    }
    // Behind a dialog the focus stays where it is.
    if (!isDialogOpen()) screen.play.focus({ preventScroll: true });
  }

  return {
    open,
    /** Draw again, after a choice or a new save. */
    refresh() {
      if (screen) open();
    },
    close: clear,
  };
}
