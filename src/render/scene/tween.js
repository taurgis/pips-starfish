/** @file One movement at a time, from 0 to 1, that can be finished at once. */

export function createTween() {
  /** @type {{ long: number, t: number, step: (k: number) => void, done: () => void }|null} */
  let now = null;

  function end() {
    const ended = now;
    now = null;
    ended?.done();
  }

  return {
    get running() { return now !== null; },
    /** Whatever still runs is finished first. @returns {Promise<void>} when this one is done */
    run(long, step, done) {
      end();
      return new Promise((resolve) => {
        now = { long, t: 0, step, done: () => { done(); resolve(); } };
      });
    },
    update(dt) {
      if (!now) return;
      now.t += dt;
      const k = Math.min(1, now.t / now.long);
      now.step(k);
      if (k >= 1) end();
    },
    finish: end,
    /** Forget the movement without its ending; who waits for it goes on. */
    stop() {
      const stopped = now;
      now = null;
      stopped?.done();
    },
  };
}
