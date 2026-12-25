/**
 * @file The drawing of the game: Pip in a porthole with a starfish on its rim, the
 * name and the colours. The series rule is Pip's face from the front plus the one thing of
 * this game, on one flat colour. Change it here and run `npm run images`: that
 * redraws the icons, the launch images and the drawings in index.html (loading
 * screen, name on the start screen, error screens).
 *
 * Head and scarf are Pip's Pocket Forts' own (`pip-fox` in its index.html, MIT,
 * same author), so that he is the same fox in every game.
 */

import { INK, SEA } from '../../src/shared/colors.js';
import { MAIN, NAME_WIDTH, STAR_X, TOP } from './name.mjs';

/** The one flat colour behind the icon: the sea of the game. */
export const GROUND = SEA;
/** The porthole: its glass, its brass and the heads of the rivets. */
const GLASS = '#bfe8ee';
const BRASS = '#e3ad3f';
const RIVET = '#fff1c4';
/** The starfish, one of the colours of the board (render/figures/colours.js). */
const PINK = '#ff7fa8';
const PALE = '#ffdbe7';
const SUN = '#ffc53d';
const CREAM = '#fffbf1';

/** Pip from the front, in a field of 120 by 120 with his ears at the top. */
const HEAD = [
  `<path d="M28 42 25 12l24 17m43 13L95 12 71 29" fill="#e87b3c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="m30 25 3 14 10-8zm60 0-3 14-10-8z" fill="${INK}"/>`,
  `<path d="M27 47c0-19 15-29 33-29s33 10 33 29v15c0 20-15 31-33 31S27 82 27 62z" fill="#f29a4a" stroke="${INK}" stroke-width="4"/>`,
  '<path d="M30 60c8-2 15-8 19-17 4 8 9 12 14 12s10-4 14-12c4 9 11 15 17 17 0 18-11 29-29 29S30 78 30 60z" fill="#fff3d6"/>',
  `<circle cx="45" cy="52" r="4.5" fill="${INK}"/><circle cx="75" cy="52" r="4.5" fill="${INK}"/>`,
  '<circle cx="46.5" cy="50.5" r="1.4" fill="#fff"/><circle cx="76.5" cy="50.5" r="1.4" fill="#fff"/>',
  `<path d="m54 68 6-4 6 4-6 5z" fill="${INK}"/>`,
  `<path d="M60 73v4m0 0c-4 5-9 4-11 1m11-1c4 5 9 4 11 1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  `<path d="M72 95 97 97 90 103 96 110 77 109z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M39 91c12 7 30 7 42 0l4 10c-15 9-35 9-50 0z" fill="#19b8d0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
];

const round = (n) => Number(n.toFixed(1));

/**
 * The outline of a starfish with her arms `reach` long, around 0 with one arm
 * up: the same soft shape as on the board (render/figures/star-shape.js), as
 * curves through sixty points.
 */
function starPath(reach) {
  const count = 60;
  const points = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    const r = reach * (0.55 + 0.45 * (0.5 + 0.5 * Math.cos(a * 5)) ** 1.7);
    return [r * Math.sin(a), -r * Math.cos(a)];
  });
  const at = (i) => points[(i + count) % count];
  const curves = points.map((point, i) => {
    const [before, next, after] = [at(i - 1), at(i + 1), at(i + 2)];
    const c1 = point.map((v, k) => round(v + (next[k] - before[k]) / 6));
    const c2 = next.map((v, k) => round(v - (after[k] - point[k]) / 6));
    return `C${c1} ${c2} ${next.map(round)}`;
  });
  return `M${points[0].map(round)}${curves.join('')}Z`;
}

/**
 * A starfish with her face and the dots on her arms.
 * @param {number} reach from her middle to the tip of an arm
 * @param {{ outline: number, turn?: number }} look `turn` in degrees
 */
function starfish(reach, { outline, turn = 0 }) {
  const u = reach / 30;
  const dots = [0, 1, 2, 3, 4].flatMap((arm) => [[0.56, 0.062], [0.76, 0.045]].map(([far, size]) => {
    const a = (arm * Math.PI * 2) / 5;
    return `<circle cx="${round(Math.sin(a) * reach * far)}" cy="${round(-Math.cos(a) * reach * far)}" r="${round(reach * size)}" fill="${PALE}"/>`;
  }));
  const eye = (x) => [
    `<ellipse cx="${round(x * u)}" cy="${round(-2 * u)}" rx="${round(3.2 * u)}" ry="${round(3.6 * u)}" fill="${INK}"/>`,
    `<circle cx="${round((x + 1) * u)}" cy="${round(-3.4 * u)}" r="${round(1.1 * u)}" fill="#fff"/>`,
  ].join('');
  return [
    `<path d="${starPath(reach)}" fill="${PINK}" stroke="${INK}" stroke-width="${outline}" stroke-linejoin="round" transform="rotate(${turn})"/>`,
    `<g transform="rotate(${turn})">${dots.join('')}</g>`,
    // The face stays nearly level.
    `<g transform="rotate(${round(turn * 0.4)})">${eye(-6)}${eye(6)}`,
    `  <path d="M${round(-5 * u)} ${round(5 * u)}q${round(5 * u)} ${round(5 * u)} ${round(10 * u)} 0" fill="none" stroke="${INK}" stroke-width="${round(2.4 * u)}" stroke-linecap="round"/>`,
    '</g>',
  ];
}

/** Eight rivets around the porthole. */
const RIVETS = Array.from({ length: 8 }, (_, i) => {
  const a = ((i + 0.5) / 8) * Math.PI * 2;
  return `<circle cx="${round(60 + 66 * Math.sin(a))}" cy="${round(62 - 66 * Math.cos(a))}" r="3" fill="${RIVET}" stroke="${INK}" stroke-width="1.6"/>`;
});

/** Pip behind a porthole of the wreck, with a starfish on its rim, around his field. */
const EMBLEM = [
  `<circle cx="60" cy="62" r="66" fill="${GLASS}"/>`,
  `<circle cx="60" cy="62" r="66" fill="none" stroke="${INK}" stroke-width="22"/>`,
  `<circle cx="60" cy="62" r="66" fill="none" stroke="${BRASS}" stroke-width="14"/>`,
  ...RIVETS,
  '<g transform="translate(60 66) scale(0.95) translate(-60 -62)">',
  ...HEAD.map((line) => `  ${line}`),
  '</g>',
  '<g transform="translate(108 18)">',
  ...starfish(31, { outline: 4, turn: 18 }).map((line) => `  ${line}`),
  '</g>',
];

/** Cream letters with ink behind them, for the sea. */
const letters = (d) =>
  `<path fill="${CREAM}" stroke="${INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke" d="${d}"/>`;

/** The name with the yellow line of the series under it, and a starfish for the A. */
const NAME = [
  letters(TOP),
  `<rect x="0" y="238" width="${NAME_WIDTH}" height="22" rx="11" fill="${SUN}"/>`,
  letters(MAIN),
  `<g transform="translate(${STAR_X} 155)">`,
  ...starfish(82, { outline: 8 }).map((line) => `  ${line}`),
  '</g>',
];

/** What each drawing fills; the screens use the same numbers. */
export const BOXES = {
  pip: '-19 -16 159 157',
  name: `-10 -14 ${NAME_WIDTH + 20} 284`,
};

/**
 * Where the drawing stands in an icon: the size of one unit and the point in the
 * middle. A maskable icon keeps everything inside the circle that every launcher
 * keeps, so it is smaller and centred on the smallest circle around the drawing.
 */
const ICON = { scale: 2.85, x: 66, y: 57 };
const MASKABLE = { scale: 2.33, x: 68, y: 55 };

/** The square icon, 512 wide. @param {{ rounded?: boolean, maskable?: boolean }} [look] */
export function iconSvg({ rounded = false, maskable = false } = {}) {
  const { scale, x, y } = maskable ? MASKABLE : ICON;
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
    `  <rect width="512" height="512"${rounded ? ' rx="112"' : ''} fill="${GROUND}"/>`,
    `  <g transform="translate(256 256) scale(${scale}) translate(${-x} ${-y})">`,
    ...EMBLEM.map((line) => `    ${line}`),
    '  </g>',
    '</svg>',
    '',
  ].join('\n');
}

/** The drawings as index.html holds them, once, for every screen to use. */
export function drawings() {
  const group = (id, lines) => [`      <g id="${id}">`, ...lines.map((line) => `        ${line}`), '      </g>'];
  return [
    '  <svg width="0" height="0" style="position:absolute" aria-hidden="true">',
    '    <defs>',
    ...group('pip-porthole', EMBLEM),
    ...group('pip-name', NAME),
    '    </defs>',
    '  </svg>',
  ].join('\n');
}

/** Screens of iPhones and iPads: width and height in points, upright, and pixels per point. */
const DEVICES = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [420, 912, 3], [440, 956, 3],
  // iPhone Duo, closed and open.
  [466, 678, 3], [669, 951, 3],
  [744, 1133, 2], [768, 1024, 2], [810, 1080, 2], [834, 1112, 2], [820, 1180, 2], [834, 1194, 2],
  [834, 1210, 2], [1024, 1366, 2], [1032, 1376, 2],
];

/** Each device upright and on its side, because a child often holds an iPad sideways. */
export const LAUNCH = DEVICES.flatMap(([width, height, ratio]) => ['portrait', 'landscape'].map((orientation) => {
  const [w, h] = orientation === 'portrait' ? [width, height] : [height, width];
  return { width, height, ratio, orientation, view: { width: w, height: h }, file: `splash/splash-${w * ratio}x${h * ratio}.png` };
}));

/** iOS shows a launch image only if one of these fits the device exactly. */
const launchLinks = () => LAUNCH.map(({ width, height, ratio, orientation, file }) =>
  `  <link rel="apple-touch-startup-image" href="./${file}" media="(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})">`,
).join('\n');

/** Put `text` between the lines `<!-- name -->` and `<!-- /name -->`. */
function between(html, name, text) {
  const pattern = new RegExp(`(<!-- ${name} -->\\n)(?:[\\s\\S]*?\\n)??([ \\t]*<!-- /${name} -->)`);
  if (!pattern.test(html)) throw new Error(`index.html: the ${name} marks are missing`);
  return html.replace(pattern, (_, open, close) => `${open}${text}\n${close}`);
}

export const withDrawings = (html) => between(between(html, 'launch-images', launchLinks()), 'drawings', drawings());
