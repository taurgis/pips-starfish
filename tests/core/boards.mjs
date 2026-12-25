// Random boards, the same for the same seed: bars of two to four holes on a grid of 5 by 6, starfish in
// some of their holes and a free hole or two. Also the way from the form of src/contracts.js to the
// older one that the reference rules read.
export function random(seed) {
  let r = (seed % 2147483646) + 1;
  const next = () => {
    r = (r * 48271) % 2147483647;
    return r / 2147483647;
  };
  next();
  next();
  return next;
}

const DIRECTIONS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const spot = (x, y) => `${x},${y}`;

/** One bar that lies wholly on the grid. */
function bar(next) {
  const int = (n) => Math.floor(next() * n);
  for (;;) {
    const long = 2 + int(next() < 0.7 ? 2 : 3);
    const [dx, dy] = DIRECTIONS[int(next() < 0.85 ? 2 : 4)];
    const x = int(5) - 2;
    const y = int(6) - 2.5;
    const holes = Array.from({ length: long }, (_, i) => [x + i * dx, y + i * dy]);
    if (holes.every(([px, py]) => Math.abs(px) <= 2 && Math.abs(py) <= 2.5)) return holes;
  }
}

/** A level that nobody drew. `ideas: false` leaves out the sleeper, the current and the bubble. */
export function board(seed, { ideas = true, most = 3 } = {}) {
  const next = random(seed);
  const int = (n) => Math.floor(next() * n);
  const pieces = Array.from({ length: 1 + int(most) }, () => ({ kind: next() < 0.55 ? 'wood' : 'iron', holes: bar(next) }));
  const holes = [];
  const taken = new Set();
  const add = (p) => {
    if (taken.has(spot(...p))) return false;
    taken.add(spot(...p));
    holes.push(p);
    return true;
  };
  for (const piece of pieces) {
    const want = 1 + (next() < 0.6 ? 1 : 0);
    let got = 0;
    for (let tries = 0; tries < 8 && got < want; tries += 1) {
      if (add(piece.holes[int(piece.holes.length)])) got += 1;
    }
  }
  const stars = holes.map((_, i) => i);
  const free = 1 + (next() < 0.25 ? 1 : 0);
  for (let got = 0; got < free;) if (add([int(5) - 2, int(6) - 2.5])) got += 1;
  const level = { id: seed, holes, stars, pieces };
  if (next() < 0.55) {
    level.moon = true;
    if (next() < 0.3) level.sea = 'ebb';
  }
  if (ideas) {
    if (stars.length && next() < 0.4) level.asleep = [int(stars.length)];
    if (next() < 0.3) level.current = next() < 0.5 ? 'left' : 'right';
    if (next() < 0.35) pieces.filter((p) => p.kind === 'iron').slice(0, 1).forEach((p) => { p.air = true; });
  }
  return level;
}

/** From the form of src/contracts.js to the one of docs/reference/rules/rules.mjs. */
export function old(level) {
  return {
    holes: level.holes,
    pins: level.stars,
    planks: level.pieces.map((p) => ({ kind: p.kind, a: p.holes[0], b: p.holes[p.holes.length - 1], holes: p.holes, air: p.air })),
    ...(level.moon ? { tide: [-9, 9], at: level.sea === 'ebb' ? 0 : 1 } : {}),
    ...(!level.moon && level.sea === 'ebb' ? { water: -99 } : {}),
    ...(level.current ? { flow: level.current === 'right' ? 0 : Math.PI } : {}),
    ...(level.asleep ? { asleep: level.asleep.slice() } : {}),
    ...(level.guard ? { guard: { hole: level.guard.hole, plank: level.guard.piece } } : {}),
  };
}

/** A move of the contract as a move of the reference, which names a starfish by number. */
export const oldMove = (state, m) => {
  if (m.moon) return { tide: true };
  return m.pop !== undefined ? m : { pin: state.pins.indexOf(m.from), hole: m.to };
};
