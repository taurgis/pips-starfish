/**
 * @file The piece that can no longer leave sags a little, once it is known which one
 * (docs/onboarding.md section 3). An idea with words of its own shows its own reason.
 */

/**
 * @param {(pieces: number[]) => void} show
 * @returns {(session: import('../contracts.js').Session, stuck: boolean) => void} for every frame
 *   in which the picture is at rest
 */
export function createSag(show) {
  /** The position that was answered. */
  let told = null;
  return (session, stuck) => {
    if (!stuck) told = null;
    else if (told !== session.state && !session.because) {
      const pieces = session.stays?.();
      if (!pieces) return;
      told = session.state;
      show(pieces);
    }
  };
}
