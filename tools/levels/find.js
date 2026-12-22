/**
 * @file `find` and `around`: boards for one place, unlike the levels that are
 * there. Boards are numbered and looked at in order, so the same seed gives the
 * same answer; a limit of time can only cut the list short.
 */
import { partOf } from '../../src/shared/campaign.js';
import { alikeText, pictureGap, sharedFeatures } from './alike.js';
import { analyseAll } from './check.js';
import { TOOL_IDEAS } from './ideas/index.js';
import { loadParts } from './load.js';
import { WORKERS, createPool } from './pool.js';
import { rangeOf, roleOf } from './roles.js';

/** @typedef {import('./search.js').Ask} Ask */
/** @typedef {NonNullable<ReturnType<typeof import('./search.js').searchBoards>[number]>} Candidate */

/** How many boards one thread takes at a time. */
const RUN = 25;
/** Two finds nearer than this look the same to a person who chooses. */
const OTHER = 1;

/** Where everything is, for boards around one drawing: their pictures are all the same. */
function placing(/** @type {Candidate['level']} */ level) {
  const spot = (/** @type {number} */ h) => level.holes[h].join();
  return JSON.stringify([
    level.pieces.map((piece) => `${piece.kind}${piece.air ? 'o' : ''}`), level.stars.map(spot).sort(),
    level.holes.map((_, h) => h).filter((h) => !level.stars.includes(h)).map(spot).sort(),
    level.sea ?? 'flood', (level.asleep ?? []).map((i) => spot(level.stars[i])).sort(), level.current ?? '',
  ]);
}

/**
 * @param {number} id @param {{ ideas: string[], seed?: number, drawing?: Ask['drawing'] }} options
 * @returns {Ask}
 */
export function askFor(id, { ideas, seed = 1, drawing }) {
  for (const name of ideas) {
    const idea = TOOL_IDEAS.find((one) => one.name === name);
    if (!idea) throw new Error(`no tool knows the idea "${name}": one of ${TOOL_IDEAS.map((one) => one.name).join(', ')}`);
    if (!idea.put) throw new Error(`the tools cannot put "${name}" on a board yet`);
  }
  return { id, role: roleOf(id), ideas, seed, drawing };
}

/**
 * @param {Ask} ask
 * @param {{ count?: number, boards?: number, seconds?: number, others?: import('./alike.js').Seen[] }} [limits]
 *   `others`: what the other levels look like; without it the part files are read
 */
export async function find(ask, { count = 8, boards = 200000, seconds = 60, others } = {}) {
  const started = Date.now();
  const seen = others ?? (await analyseAll((await loadParts()).levels.filter((level) => level.id !== ask.id)))
    .flatMap((r) => (r.seen ? [r.seen] : []));
  const [low, high] = rangeOf(ask.role, partOf(ask.id)).extra;
  const middle = (low + high) / 2;

  const pool = createPool();
  /** @type {Candidate[]} */
  const good = [];
  let looked = 0;
  let stopped = 'boards';
  const take = (/** @type {Candidate[]} */ found) => {
    for (const candidate of found) {
      if (seen.some((other) => other.id !== ask.id && alikeText(other, candidate.seen))) continue;
      const twin = ask.drawing
        ? good.some((other) => placing(other.level) === placing(candidate.level))
        : good.some((other) => pictureGap(candidate.seen, other.seen) < OTHER);
      if (twin) continue;
      good.push(candidate);
    }
  };
  try {
    // every thread a run of boards; the runs are taken in order
    /** @type {Promise<Candidate[]>[]} */
    const running = [];
    let sent = 0;
    const send = () => {
      if (sent >= boards) return;
      running.push(pool.run({ job: 'search', ask, from: sent, to: Math.min(boards, sent + RUN) }));
      sent += RUN;
    };
    for (let i = 0; i < WORKERS * 2; i += 1) send();
    while (running.length) {
      take(await /** @type {Promise<Candidate[]>} */ (running.shift()));
      looked = Math.min(boards, looked + RUN);
      if (good.length >= count) {
        stopped = 'count';
        break;
      }
      if (Date.now() - started > seconds * 1000) {
        stopped = 'time';
        break;
      }
      send();
    }
  } finally {
    await pool.close();
  }
  const near = seen.filter((other) => Math.abs(other.id - ask.id) <= 8 && other.id !== ask.id);
  const scored = good.map((c) => ({ ...c, same: Math.max(0, ...near.map((other) => sharedFeatures(c.seen, other))) }));
  // the least like its neighbours first, then nearest the middle of what the role asks
  scored.sort((a, b) => a.same - b.same || Math.abs(a.facts.extra - middle) - Math.abs(b.facts.extra - middle) || a.index - b.index);
  return { candidates: scored.slice(0, count), looked, stopped, seconds: (Date.now() - started) / 1000 };
}
