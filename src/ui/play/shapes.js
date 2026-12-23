/** @file The drawings of the play screen that have more than one colour or line: the moon with a
 * face and the way the water goes (shared with the tide pool), and the question mark on Pip. */

import { drawing } from '../base/moon-art.js';

export { moonFace, tideArrow } from '../base/moon-art.js';

export const questionMark = () => drawing('ask', '0 0 24 24', [
  ['M8 9a4 4 0 1 1 6 3.5c-1.5.8-2 1.6-2 3.2M12 20v.01', 'mark'],
]);
