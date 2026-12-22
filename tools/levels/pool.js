/** @file Work shared over one thread per core: one job at a time each. */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';

export const WORKERS = Math.max(1, availableParallelism());

export function createPool(size = WORKERS) {
  /** @type {any[]} */
  const idle = [];
  /** @type {any[]} */
  const waiting = [];

  function next(slot) {
    const job = waiting.shift();
    if (!job) {
      idle.push(slot);
      return;
    }
    slot.job = job;
    slot.worker.postMessage(job.message);
  }

  const slots = Array.from({ length: size }, () => {
    const slot = { worker: new Worker(new URL('worker.js', import.meta.url)), job: /** @type {any} */ (null) };
    slot.worker.on('message', (answer) => {
      const { done, fail } = slot.job;
      next(slot);
      if (answer.error) fail(new Error(answer.error));
      else done(answer.value);
    });
    slot.worker.on('error', (error) => slot.job?.fail(error));
    idle.push(slot);
    return slot;
  });

  return {
    /** @param {{ job: string, [key: string]: any }} message @returns {Promise<any>} */
    run(message) {
      return new Promise((done, fail) => {
        waiting.push({ message, done, fail });
        const slot = idle.pop();
        if (slot) next(slot);
      });
    },
    close: () => Promise.all(slots.map(({ worker }) => worker.terminate())),
  };
}
