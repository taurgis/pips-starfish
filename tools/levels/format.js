/** @file A level written as it goes into a part file. */

/** @typedef {import('../../src/contracts.js').Level} Level */

const HEAD = ['id', 'place', 'role', 'dots'];
const ORDER = [...HEAD, 'holes', 'stars', 'pieces'];
const TAIL = ['window', 'animal', 'plan', 'lesson'];

/** A value on one line, with the quotes and spaces of the other source files. */
function inline(/** @type {any} */ value) {
  if (typeof value === 'string') return `'${value.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'')}'`;
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${inline(v)}`).join(', ')} }`;
  }
  return String(value);
}

/** One level, indented for the list in a part file. Fields this tool does not know stay. */
export function formatLevel(/** @type {Level} */ level) {
  const record = /** @type {Record<string, any>} */ (level);
  const has = (/** @type {string} */ key) => record[key] !== undefined;
  const line = (/** @type {string} */ key) => `${key}: ${inline(record[key])}`;
  const middle = Object.keys(level).filter((key) => !ORDER.includes(key) && !TAIL.includes(key));
  return [
    '  {',
    `    ${HEAD.filter(has).map(line).join(', ')},`,
    ...[...ORDER.slice(HEAD.length), ...middle, ...TAIL].filter(has).map((key) => (key === 'pieces'
      // a piece on a line of its own: that is what gets changed by hand
      ? `    pieces: [\n${level.pieces.map((piece) => `      ${inline(piece)},`).join('\n')}\n    ],`
      : `    ${line(key)},`)),
    '  },',
  ].join('\n');
}

/** A whole file of levels, as `find` writes it and as a part file looks. */
export const formatFile = (/** @type {Level[]} */ levels, /** @type {string[]} */ comments = []) => [
  '/** @type {import(\'../contracts.js\').Level[]} */',
  'export const LEVELS = [',
  ...levels.map((level, i) => [comments[i] ? `  // ${comments[i]}` : '', formatLevel(level)].filter(Boolean).join('\n')),
  '];',
  '',
].join('\n');
