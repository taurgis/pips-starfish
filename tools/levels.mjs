/**
 * `npm run levels <command>` (docs/level-plan.md section 4).
 *
 *   check                 every src/levels/part-NN.js, live or not, against every rule
 *   check 21-30           report only these (rule 9 still sees all); `check --drafts`: the drafts
 *   check my-levels.js    a file that exports LEVELS, together with the parts
 *   show 37               a picture of the start and of every step of the plan, and
 *                         what the solver knows; `show 31-40`: ten on one sheet;
 *                         `--bare` without the plan; `--draft` the draft, not the part;
 *                         `show found.mjs` every level of that file, `--pick 3` one of them
 *   draft 37              the draft of a place as level data
 *   around pieces.mjs     starfish, holes and moon for pieces that were drawn by hand
 *   find 37 --count 20    boards from nothing
 *                         for both: --ideas moon,sleeper  --seed  --seconds  --boards
 *
 * `around` reads a file that exports DRAWINGS: a list of
 * `{ id, pieces: [{ kind?, holes }], ideas?, window?, animal?, holes? }`. Without
 * a `kind` the search chooses wood or iron; `holes` are free holes it has to use.
 *
 * Pictures and finds go to a folder outside the repository (--out, else the temp folder).
 */
import { writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { LEVELS } from '../src/levels/index.js';
import { analyse, play } from './levels/analyse.js';
import { checkLevels, faultLines } from './levels/check.js';
import { describe } from './levels/describe.js';
import { loadDrafts } from './levels/drafts.js';
import { askFor, find } from './levels/find.js';
import { formatFile, formatLevel } from './levels/format.js';
import { TOOL_IDEAS } from './levels/ideas/index.js';
import { listOf, loadParts } from './levels/load.js';
import { outputDir, writePicture } from './levels/output.js';
import { sheetOf, stepsOf } from './levels/picture.js';

const { values: flags, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    drafts: { type: 'boolean' }, draft: { type: 'boolean' }, bare: { type: 'boolean' }, out: { type: 'string' },
    count: { type: 'string', default: '8' }, seed: { type: 'string', default: '1' }, ideas: { type: 'string' },
    boards: { type: 'string', default: '200000' }, seconds: { type: 'string', default: '60' }, pick: { type: 'string' },
  },
});
const [command = 'check', ...rest] = positionals;

/** "37", "31-40" */
function idsOf(/** @type {string} */ text) {
  const match = /^(\d+)(?:-(\d+))?$/.exec(text ?? '');
  const from = Number(match?.[1]);
  const to = Number(match?.[2] ?? match?.[1]);
  if (!match || from < 1 || to > 200 || from > to) throw new Error(`"${text}" is not a level or a range of levels`);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}
const isFile = (/** @type {string} */ text) => /\.(js|mjs)$/.test(text ?? '');
const byNumber = (levels) => new Map(levels.map((level) => [level.id, level]));

async function check() {
  const started = Date.now();
  const file = rest.find(isFile);
  const only = rest.filter((word) => !isFile(word)).flatMap(idsOf);
  const parts = flags.drafts ? { levels: loadDrafts().levels, files: 0, faults: [] } : await loadParts();
  const extra = file ? await listOf(file) : [];
  const levels = [...parts.levels.filter((level) => !extra.some((e) => e.id === level.id)), ...extra];
  const results = await checkLevels(levels);
  const wanted = only.length ? results.filter((r) => only.includes(r.id)) : file ? results.filter((r) => extra.some((e) => e.id === r.id)) : results;
  const refused = wanted.filter((r) => r.failures.length);
  // a live level that no part holds yet (a stand-in) still has to be solvable
  const loose = flags.drafts || file ? [] : LEVELS.filter((level) => {
    if (parts.levels.some((p) => p.id === level.id)) return false;
    const done = play(level, level.plan);
    return done.at >= 0 || !done.turns.at(-1)?.won;
  });
  for (const text of [...parts.faults, ...faultLines(wanted), ...loose.map((level) => `live level ${level.id}: its plan does not win`)]) console.log(text);
  const missing = only.filter((id) => !results.some((r) => r.id === id));
  if (missing.length) console.log(`not there: ${missing.join(', ')}`);
  const where = flags.drafts ? 'draft(s)' : file && !only.length ? 'level(s) of the file' : `level(s) in ${parts.files} part file(s)`;
  const bad = refused.length + parts.faults.length + loose.length + missing.length;
  console.log(`${bad ? 'LEVELS FAIL' : 'LEVELS OK'}: ${wanted.length - refused.length} of ${wanted.length} ${where} pass, in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  if (bad) process.exitCode = 1;
}

/** For every place the level of its part, else its draft. */
const everyPlace = async () => byNumber([...loadDrafts().levels, ...(await loadParts()).levels]);

async function show() {
  const file = rest.find(isFile);
  const what = rest.find((word) => !isFile(word));
  // a file of finds holds several levels with the same number
  const all = file ? await listOf(file) : null;
  const places = all ? null : flags.draft ? byNumber(loadDrafts().levels) : await everyPlace();
  const ids = what ? idsOf(what) : all ? null : [];
  const found = all ? all.filter((level) => !ids || ids.includes(level.id)) : ids.flatMap((id) => places.get(id) ?? []);
  const chosen = flags.pick ? found.slice(Number(flags.pick) - 1, Number(flags.pick)) : found;
  if (!chosen.length) throw new Error('name a level, a range or a file');
  if (!all && !flags.draft) {
    const made = new Set((await loadParts()).levels.map((level) => level.id));
    const drafted = chosen.filter((level) => !made.has(level.id)).map((level) => level.id);
    if (drafted.length) console.log(`no part file yet, so this shows the draft: ${drafted.join(', ')}`);
  }
  const name = `${file ? basename(file, extname(file)) : `${flags.draft ? 'draft' : 'level'}-${what}`}${flags.pick ? `-pick${flags.pick}` : ''}${flags.bare ? '-bare' : ''}`;
  const many = chosen.length > 1;
  const captions = all && many ? chosen.map((level, i) => `${i + 1}: level ${level.id} · ${level.role} ${'●'.repeat(level.dots)}`) : [];
  const svg = many ? sheetOf(chosen, { bare: flags.bare, captions }) : stepsOf(chosen[0], { bare: flags.bare });
  const files = await writePicture(join(outputDir(flags.out), name), svg);
  if (!many) console.log(describe(chosen[0], analyse(chosen[0])));
  console.log(files.join('\n'));
}

function draft() {
  const { levels, ideas } = loadDrafts();
  for (const id of idsOf(rest[0])) {
    console.log(`  // draft ${id}: ${ideas.get(id)?.join(', ') || 'no ideas'}. A start, not a level.`);
    console.log(formatLevel(levels[id - 1]));
  }
}

const limits = () => ({ count: Number(flags.count), boards: Number(flags.boards), seconds: Number(flags.seconds) });
const given = () => flags.ideas?.split(',').filter((name) => name && name !== 'none');

/** One search: says what it found, and writes the levels and a sheet of them. */
async function search(/** @type {import('./levels/search.js').Ask} */ ask, /** @type {string} */ kind) {
  console.log(`level ${ask.id}: ${ask.role}, ideas ${ask.ideas.join(' + ') || 'none'}, seed ${ask.seed}`);
  const found = await find(ask, limits());
  const why = { count: '', boards: ' (all boards looked at)', time: ' (stopped by the clock: a longer --seconds may find more)' }[found.stopped];
  console.log(`${found.candidates.length} found in ${found.looked} boards, ${found.seconds.toFixed(1)} s${why}`);
  if (!found.candidates.length) {
    process.exitCode = 1;
    return;
  }
  const texts = found.candidates.map((c, i) => `${i + 1}: board ${c.index} · ${c.facts.length} moves · child +${c.facts.extra.toFixed(1)} · thumb ${Math.round(c.facts.thumb * 100)}%${c.facts.sly ? ' · sly' : ''} · ${c.same} of 10 like a neighbour`);
  for (const text of texts) console.log(`  ${text}`);
  const base = join(outputDir(flags.out), `${kind}-${ask.id}-seed${ask.seed}`);
  writeFileSync(`${base}.mjs`, formatFile(found.candidates.map((c) => c.level), texts));
  const levels = found.candidates.map((c) => c.level);
  const captions = found.candidates.map((c, i) => `${i + 1} · +${c.facts.extra.toFixed(1)} · ${c.facts.length} moves`);
  const files = await writePicture(base, sheetOf(levels, { captions }));
  console.log([`${base}.mjs`, ...files].join('\n'));
}

async function fromNothing() {
  const [id] = idsOf(rest[0]);
  let ideas = given();
  if (!ideas) {
    // the ideas of the draft, as far as the tools can put them on a board
    const all = loadDrafts().ideas.get(id) ?? [];
    ideas = all.filter((name) => TOOL_IDEAS.some((idea) => idea.name === name && idea.put));
    const left = all.filter((name) => !ideas.includes(name));
    if (left.length) console.log(`left out, the tools cannot search with them yet: ${left.join(', ')}`);
  }
  await search(askFor(id, { ideas, seed: Number(flags.seed) }), 'find');
}

async function around() {
  if (!isFile(rest[0])) throw new Error('around takes a file that exports DRAWINGS');
  const drawings = await listOf(rest[0], ['DRAWINGS', 'LEVELS']);
  const wanted = rest[1] ? idsOf(rest[1]) : null;
  for (const drawing of drawings.filter((d) => !wanted || wanted.includes(d.id))) {
    const ideas = given() ?? drawing.ideas ?? [];
    await search(askFor(drawing.id, { ideas, seed: Number(flags.seed), drawing }), 'around');
  }
}

const commands = { check, show, draft, around, find: fromNothing };
try {
  const run = commands[/** @type {keyof typeof commands} */ (command)];
  if (!run) throw new Error(`unknown command "${command}": check, show, draft, around or find`);
  await run();
} catch (error) {
  console.error(`levels: ${/** @type {Error} */ (error).message}`);
  process.exitCode = 1;
}
