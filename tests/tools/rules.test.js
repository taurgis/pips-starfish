/** `check` refuses one made-up bad level for each rule of docs/level-plan.md section 4. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse } from '../../tools/levels/analyse.js';
import { checkLevels } from '../../tools/levels/check.js';
import { studyOf } from '../../tools/levels/graph.js';
import { IDEAS } from '../../src/core/ideas/index.js';
import { EXAMPLES } from '../../docs/reference/rules/levels.mjs';
import { PLAIN as FIRST } from '../helpers/plain-levels.mjs';

const first = (id) => structuredClone(FIRST[id - 1]);
const example = (name) => {
  const { example: _, ...level } = structuredClone(EXAMPLES.find((one) => one.example === name));
  return level;
};
const rulesOf = (result) => result.failures.map((f) => f.rule);
const refused = (level, rule, text) => {
  const { failures } = analyse(level);
  const found = failures.filter((f) => f.rule === rule);
  assert.ok(found.length, `rule "${rule}" lets it pass: ${JSON.stringify(failures)}`);
  if (text) assert.match(found.map((f) => f.text).join(), text);
};

test('rule 1: a piece that swings when the level opens', () => {
  refused({ ...first(1), stars: [0] }, 'still', /moves or leaves/);
});

test('rule 2: a plan with a move to spare, or one that is not allowed', () => {
  refused({ ...first(1), plan: [{ from: 0, to: 3 }, { from: 3, to: 2 }, { from: 1, to: 0 }] }, 'plan', /shortest way has 2 moves/);
  refused({ ...first(1), plan: [{ from: 2, to: 0 }] }, 'plan', /move 1 of the plan/);
});

test('rule 3: a moon that does nothing', () => {
  refused({ ...first(7), moon: true }, 'idea', /without the moon/);
});

test('rule 4: a hole that looks open through a piece and is closed', () => {
  const level = first(1);
  level.holes[3] = [0.25, -0.5];
  refused(level, 'almost', /looks open/);
});

test('rule 5: a way that needs a starfish of exactly this size', () => {
  // the board of level 5, outside part 1
  refused({ ...first(5), id: 25, place: 'wreck' }, 'hair', /thinner/);
});

test('rule 6: a level that is not in the range of its place', () => {
  refused({ ...first(1), role: 'peak' }, 'role', /is a show/);
  refused({ ...first(7), id: 13, role: 'sly', dots: 3 }, 'role', /turns above the shortest way/);
});

test('rule 7: a thinking place that the rule of thumb wins', () => {
  refused({ ...first(7), id: 16, role: 'twist', dots: 2 }, 'thumb', /wins 100%/);
});

test('rule 8: too many hopeless positions for an easy place', () => {
  refused({ ...example('sleeper'), id: 11, role: 'show', dots: 1 }, 'hopeless');
});

test('rule 9: a level that another one already is', async () => {
  const twice = [{ ...first(7), id: 16, role: 'twist' }, { ...first(7), id: 26, place: 'wreck' }];
  const results = await checkLevels(twice);
  assert.ok(!rulesOf(results[0]).includes('alike'));
  assert.ok(rulesOf(results[1]).includes('alike'));
});

test('rule 10: holes too close, and a hole on the porthole', () => {
  const close = first(1);
  close.holes[3] = [1, -1];
  refused(close, 'fits', /closer than 1/);
  refused({ ...first(1), window: [0, -0.5, 1] }, 'fits', /on the porthole/);
});

test('rule 11: more positions than a slow device can look at', () => {
  const level = first(6);
  level.holes.push([2, 2.5], [1, 2.5]);
  assert.ok(studyOf(level).over);
  refused(level, 'size', /more than 6000/);
});

test('rule 12: a bell or crab in a hole of a piece, a lamp behind a starfish', () => {
  refused({ ...first(7), bell: [-1, 1.5] }, 'place', /bell/);
  refused({ ...first(1), holes: [...first(1).holes, [0, -0.5]], crab: 4 }, 'place', /crab/);
  const upright = {
    ...first(1), holes: [[0, 1], [0, 0], [1, -2]], stars: [0, 1],
    pieces: [{ kind: 'iron', holes: [[0, 1], [0, 0]] }], lamp: 0,
  };
  refused(upright, 'place', /lamp/);
});

test('an idea or a kind of piece that no tool knows is refused', () => {
  // Made up: every idea of the design gets its tool file.
  refused({ ...first(1), mussels: [2] }, 'form', /no tool knows `mussels`/);
  refused({ ...first(1), pieces: [{ ...first(1).pieces[0], kind: 'cork' }] }, 'form', /kind of piece "cork"/);
});

test('an idea that the game has no rule for yet is refused', () => {
  // Every idea that the tools know and the rules do not have yet; none when all are built.
  const boards = { bell: { bell: [2, 2] }, lamp: { lamp: 0 }, crab: { crab: 3 } };
  for (const [name, extra] of Object.entries(boards)) {
    if (IDEAS.some((idea) => idea.name === name)) continue;
    refused({ ...first(7), ...extra }, 'form', new RegExp(`no rule for "${name}"`));
  }
});

test('a level in the wrong place, and a moon in the deep sea', () => {
  refused({ ...first(1), place: 'ice' }, 'form', /"reef"/);
  refused({ ...first(4), id: 111, place: 'deep' }, 'form', /no moon/);
});
