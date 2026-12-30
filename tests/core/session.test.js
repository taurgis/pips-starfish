import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import { PLAIN as FIRST } from '../helpers/plain-levels.mjs';
import { createSession } from '../../src/core/session.js';
import { LEVELS } from '../../src/levels/index.js';
import { createStudy } from '../../src/core/solver.js';
import { nextHelp, wakerOf } from '../../src/core/help.js';
import { act, keyOf, moves, start } from '../../src/core/rules.js';
import { board, random } from './boards.mjs';

const ALL = [...FIRST, ...EXAMPLES];
const name = (level) => level.id ?? level.example;
const think = (session) => {
  while (!session.think(100));
  return session;
};
const pick = (next, list) => list[Math.floor(next() * list.length)];
/** Three taps on Pip: the third one gives the move. */
const ask = (session) => [session.help(), session.help(), session.help()];

test('a move that is not allowed is refused and changes nothing', () => {
  const session = createSession(FIRST[0]);
  const { state } = session;
  for (const move of [{ from: 0, to: 1 }, { from: 2, to: 3 }, { from: 0, to: 9 }, { moon: true }, { pop: 0 }]) {
    assert.equal(session.play(move), null, JSON.stringify(move));
  }
  assert.equal(session.state, state);
  assert.equal(session.canUndo, false);
  assert.equal(session.turns, 0);
});

test('a level is played by its plan', () => {
  for (const level of ALL) {
    const session = createSession(level);
    for (const move of level.plan) assert.ok(session.play(move), `${name(level)}: ${JSON.stringify(move)}`);
    assert.equal(session.solved, true);
    assert.equal(session.turns, level.plan.length);
    assert.equal(session.play(level.plan[0]), null, 'nothing is played once it is solved');
  }
});

test('which holes are open, what lies over a hole and which starfish can be lifted', () => {
  const session = createSession(FIRST[2]);
  const level = session.level;
  for (let hole = 0; hole < level.holes.length; hole += 1) {
    const star = session.state.stars.includes(hole);
    assert.equal(session.canLift(hole), star);
    if (star) assert.equal(session.covers(hole), null);
    else assert.equal(session.covers(hole) === null, session.open.includes(hole));
  }
});

test('undo goes back to exactly the earlier position, in 1,000 games', () => {
  const next = random(11);
  let games = 0;
  for (let seed = 1; games < 1000; seed += 1) {
    const level = seed % 2 ? pick(next, ALL) : board(seed);
    const session = createSession(level);
    const before = [];
    games += 1;
    for (let i = 0; i < 20 && !session.solved; i += 1) {
      const list = moves(level, session.state);
      if (before.length && (!list.length || next() < 0.25)) {
        assert.equal(session.undo(), true);
        const [state, copy] = before.pop();
        assert.equal(session.state, state);
        assert.equal(JSON.stringify(session.state), copy);
      } else if (list.length) {
        before.push([session.state, JSON.stringify(session.state)]);
        assert.ok(session.play(pick(next, list)));
      }
    }
    while (before.length) {
      assert.equal(session.undo(), true);
      assert.equal(JSON.stringify(session.state), before.pop()[1]);
    }
    assert.equal(session.undo(), false);
  }
});

test('again goes to the start, and can be undone', () => {
  const session = createSession(FIRST[2]);
  assert.equal(session.again(), false, 'it is at the start already');
  const first = session.state;
  session.play(FIRST[2].plan[0]);
  session.play(FIRST[2].plan[1]);
  const half = session.state;
  assert.equal(session.again(), true);
  assert.equal(session.state, first);
  assert.equal(session.undo(), true);
  assert.equal(session.state, half);
  assert.equal(session.backs, 1);
});

test('help comes in three steps, and starts over after a move', () => {
  const session = createSession(FIRST[3]);
  const [one, two, three] = ask(session);
  assert.deepEqual(one, { step: 1, piece: 0 });
  assert.deepEqual(two, { step: 2, move: { from: 0 } });
  assert.deepEqual(three, { step: 3, move: { from: 0, to: 2 } });
  assert.equal(session.help().step, 3, 'it stays at the last step');
  session.play(three.move);
  assert.deepEqual(session.help(), { step: 1, piece: 0 });
  assert.deepEqual(session.help(), { step: 2, move: { moon: true } });
  assert.equal(session.helped, 3);
});

test('the piece that wakes a sleeper is named, and is the first step of help', () => {
  const level = LEVELS[15];
  const session = createSession(level);
  assert.equal(session.waker(), 2, 'the plank that the sea lifts');
  assert.deepEqual(session.help(), { step: 1, piece: 2 });
  session.play({ moon: true });
  assert.equal(session.state.asleep.length, 0);
  assert.equal(session.waker(), null, 'nobody sleeps any more');
  // In every level with a sleeper that has to wake, there is one from the start.
  for (const one of LEVELS.filter((each) => each.asleep?.length)) {
    let state = start(one);
    let wakes = false;
    for (const move of one.plan) {
      const turn = act(one, state, move);
      wakes ||= turn.woken.length > 0;
      state = turn.state;
    }
    if (wakes) assert.notEqual(createSession(one).waker(), null, `level ${one.id}`);
  }
});

test('nothing can go wrong where the moon first meets a sleeper: the first tap on it wakes her', () => {
  const level = LEVELS.find((one) => one.moon && one.asleep?.length);
  const study = createStudy(level);
  while (!study.run(100));
  assert.ok(study.nodes.every((node) => node.left >= 0));
  assert.equal(act(level, start(level), { moon: true }).woken.length, 1);
});

test('help works before the level has been thought about', () => {
  const session = createSession(FIRST[5]);
  assert.equal(session.hopeless, null);
  assert.equal(session.help().step, 1);
});

test('following help wins from every position that is not hopeless', () => {
  for (const level of ALL) {
    const study = createStudy(level);
    while (!study.run(100));
    const numbered = new Map(study.nodes.map((node) => [keyOf(level, node.state), node]));
    for (const node of study.nodes) {
      const help = nextHelp(level, node.state, study, 3);
      if (node.left <= 0) {
        assert.deepEqual(help, { back: true }, 'won or hopeless');
        continue;
      }
      // one move nearer with every step, so it ends
      const after = act(level, node.state, help.move).state;
      assert.ok(moves(level, node.state).some((move) => JSON.stringify(move) === JSON.stringify(help.move)));
      assert.equal(numbered.get(keyOf(level, after)).left, node.left - 1, `${name(level)}`);
    }
  }
});

test('a game of random moves is finished by help, with and without thinking first', () => {
  const next = random(5);
  for (let game = 0; game < 200; game += 1) {
    const level = pick(next, ALL);
    const session = createSession(level);
    if (game % 2) think(session);
    for (let i = 0; i < 6 && !session.solved; i += 1) {
      const list = moves(level, session.state);
      if (list.length) session.play(pick(next, list));
    }
    for (let i = 0; i < 60 && !session.solved; i += 1) {
      const help = session.help();
      if (help.back) assert.equal(session.undo(), true);
      else if (help.step === 3) assert.ok(session.play(help.move), `${name(level)}: ${JSON.stringify(help.move)}`);
    }
    assert.equal(session.solved, true, `${name(level)}, game ${game}`);
  }
});

test('after two starfish changed places, help still names a hole with a starfish in it', () => {
  const level = FIRST[4];
  const study = createStudy(level);
  while (!study.run(100));
  const state = study.nodes[0].state;
  const swapped = { ...state, stars: [state.stars[1], state.stars[0], ...state.stars.slice(2)] };
  const help = nextHelp(level, swapped, study, 2);
  assert.ok(swapped.stars.includes(help.move.from));
  assert.deepEqual(help, nextHelp(level, state, study, 2));
});

test('hopeless is true when it cannot be won, and help is then a step back', () => {
  const level = FIRST[2];
  const session = think(createSession(level));
  const study = createStudy(level);
  while (!study.run(100));
  const stuck = study.nodes.findIndex((node) => node.left < 0);
  const way = [];
  const reach = (i) => {
    for (let j = 0; j < i; j += 1) {
      const k = study.nodes[j].next.indexOf(i);
      if (k >= 0) {
        reach(j);
        way.push(study.nodes[j].moves[k]);
        return;
      }
    }
  };
  reach(stuck);
  assert.equal(session.hopeless, false);
  for (const move of way) session.play(move);
  assert.equal(session.hopeless, true);
  assert.equal(session.because, null, 'no idea has its own words here');
  assert.deepEqual(session.help(), { back: true });
  assert.equal(session.helped, 0, 'a step back is not counted as help');
});

test('where a level cannot be won, it names the pieces that will not leave', () => {
  const session = think(createSession(FIRST[2]));
  assert.equal(session.stays(), null, 'nothing sags while it can be won');
  let found = 0;
  const next = random(3);
  for (let game = 0; game < 200; game += 1) {
    while (session.canUndo) session.undo();
    for (let i = 0; i < 8 && !session.solved && !session.hopeless; i += 1) {
      const move = pick(next, moves(FIRST[2], session.state));
      if (!move) break;
      session.play(move);
    }
    if (session.hopeless !== true) continue;
    found += 1;
    const stays = session.stays();
    assert.ok(stays.length > 0 && stays.every((piece) => session.state.pieces[piece]), JSON.stringify(stays));
  }
  assert.ok(found > 0, 'level 3 can get stuck');
});

// Help asked at once must not stop the picture: along the level's own plan the way is known already.
test('help along the plan of a heavy level looks at no other position', () => {
  const level = LEVELS[109];
  const study = createStudy(level);
  let { state } = study.nodes[0];
  for (const [at, move] of level.plan.entries()) {
    const before = study.size;
    assert.deepEqual(nextHelp(level, state, study, 3), { step: 3, move }, `move ${at + 1}`);
    nextHelp(level, state, study, 1);
    wakerOf(level, state, study);
    assert.ok(study.size <= before + 1, `move ${at + 1}: ${study.size - before} positions looked at`);
    state = act(level, state, move).state;
  }
});
