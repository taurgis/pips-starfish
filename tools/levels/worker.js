/** @file One thread of the pool: looks at a level, or searches a run of boards. */
import { parentPort } from 'node:worker_threads';
import { analyse } from './analyse.js';
import { searchBoards } from './search.js';

const JOBS = {
  analyse: ({ level }) => analyse(level),
  search: searchBoards,
};

parentPort?.on('message', (message) => {
  try {
    parentPort?.postMessage({ value: JOBS[/** @type {keyof typeof JOBS} */ (message.job)](message) });
  } catch (error) {
    parentPort?.postMessage({ error: `${/** @type {Error} */ (error).stack ?? error}` });
  }
});
