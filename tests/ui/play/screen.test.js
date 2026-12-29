/** The buttons and states of the play screen (docs/plan.md, U1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { setLocale } from '../../../src/i18n/index.js';
import { buttonsFor } from '../../../src/ui/play/index.js';
import { level, open, state } from './harness.js';

const glows = (node) => node.classList.contains('is-glowing');

test('a button appears when it is first of use; a solved level shows them all', () => {
  const none = { undo: false, restart: false, help: false };
  assert.deepEqual(buttonsFor(level(1), true, false), none);
  assert.deepEqual(buttonsFor(level(2), true, false), none);
  assert.deepEqual(buttonsFor(level(3), true, false), { undo: true, restart: false, help: true });
  assert.deepEqual(buttonsFor(level(4), true, false), { undo: true, restart: false, help: true });
  assert.deepEqual(buttonsFor(level(5), true, false), { undo: true, restart: true, help: true });
  assert.deepEqual(buttonsFor(level(1), false, false), { undo: true, restart: true, help: true });
  assert.equal(buttonsFor(level(2), true, true).undo, true, 'left half way: there is something to take back');
});

test('level 1 has Home and nothing else, also after a move', () => {
  const at = open();
  at.ui.start(level(1), false, true);
  at.ui.sync(state());
  assert.ok(at.find('home'));
  for (const key of ['moon', 'undo', 'restart']) assert.equal(at.find(key).hidden, true, key);
  assert.equal(at.byClass('play-sign').hidden, true);
  assert.equal(at.words(at.byClass('play-label')), 'Level 1');
});

test('in level 2 Step back comes once something has moved, and stays', () => {
  const at = open();
  at.ui.start(level(2), false, true);
  at.ui.sync(state({ canUndo: false }));
  assert.equal(at.find('undo').hidden, true);
  at.ui.sync(state());
  assert.equal(at.find('undo').hidden, false);
  at.ui.sync(state({ canUndo: false }));
  assert.equal(at.find('undo').hidden, false);
  assert.equal(at.find('undo').disabled, true);
});

test('the moon is there only in a level with a moon, and shows where the water goes', () => {
  const at = open();
  at.ui.start(level(3), false, true);
  assert.equal(at.find('moon').hidden, true);
  at.ui.start(level(4, { moon: true }), false, true);
  const moon = at.find('moon');
  assert.equal(moon.hidden, false, 'before the first sync too');
  assert.equal(moon.getAttribute('data-sea'), 'flood');
  assert.equal(moon.getAttribute('aria-label'), 'Water out');
  moon.click();
  assert.equal(at.called('moon').length, 1);
  at.ui.sync(state({ moon: 'ebb' }));
  assert.equal(moon.getAttribute('data-sea'), 'ebb');
  assert.equal(moon.getAttribute('aria-label'), 'Water back');
});

test('Step back and Again wait for something to take back', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.find('undo').disabled, true);
  assert.equal(at.find('restart').disabled, true);
  at.ui.sync(state());
  at.find('undo').click();
  at.find('restart').click();
  assert.equal(at.called('undo').length, 1);
  assert.equal(at.called('restart').length, 1);
});

test('Again stands beside Step back, and the moon comes last', () => {
  const at = open();
  at.ui.start(level(), false, false);
  const keys = at.byClass('play-bottom').children.map((node) => node.getAttribute('data-key'));
  assert.deepEqual(keys, ['restart', 'undo', 'moon']);
  assert.equal(at.byClass('play').classList.contains('play--left'), false);
});

test('left-handed turns the buttons round', () => {
  const at = open({ leftHanded: true });
  at.ui.start(level(), false, false);
  assert.ok(at.byClass('play').classList.contains('play--left'));
});

test('when it cannot be won, Step back lights up and stays lit until it can again', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.hopeless(true, null);
  assert.equal(glows(at.find('undo')), true);
  assert.match(at.words(at.byClass('play-bubble')), /One step back/);
  // Another move that leads nowhere: the coach is quiet, the button still calls.
  at.ui.sync(state());
  at.ui.turned(/** @type {any} */ ({}), false);
  assert.equal(glows(at.find('undo')), true);
  assert.equal(at.find('home').disabled, false, 'nothing is blocked');
  at.ui.hopeless(false);
  assert.equal(glows(at.find('undo')), false);
});

test('a level that cannot be won always shows the way back', () => {
  const at = open();
  at.ui.start(level(1), false, true);
  at.ui.sync(state());
  at.ui.hopeless(true);
  assert.equal(at.find('undo').hidden, false);
});

test('while the animal gets out the buttons make room, and a tap on Pip ends it', () => {
  let skipped = 0;
  let out = false;
  const at = open({ skip: () => { if (out) skipped += 1; return out; } });
  at.ui.start(level(), false, false);
  at.ui.pipAt({ x: 40, y: 500 });
  out = true;
  at.ui.freeing('octopus');
  assert.equal(at.byClass('play-bottom').hidden, true);
  assert.equal(at.byClass('play-sign').hidden, true);
  assert.equal(at.find('help').hidden, false);
  assert.ok(at.find('home'));
  at.find('help').click();
  assert.equal(skipped, 1);
  assert.equal(at.called('help').length, 0);
  out = false;
  at.ui.freeing(null);
  assert.equal(at.byClass('play-bottom').hidden, false);
});

test('the button for help lies over Pip, and wholly on the screen', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.find('help').hidden, true, 'not before the board says where he is');
  const screen = at.byClass('play');
  screen.clientWidth = 375;
  screen.clientHeight = 667;
  at.ui.pipAt({ x: 100, y: 500 });
  const help = at.find('help');
  assert.equal(help.hidden, false);
  assert.deepEqual([help.style.left, help.style.top], ['100px', '500px']);
  assert.equal(help.getAttribute('aria-label'), 'Ask Pip');
  at.ui.pipAt({ x: 4, y: 660 });
  assert.deepEqual([help.style.left, help.style.top], ['36px', '623px']);
});

test('a tap on Pip asks for help and Pip says it once', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.find('help').click();
  assert.equal(at.called('help').length, 1);
  assert.deepEqual(at.called('say'), [['Look at this piece.', 'point']]);
  assert.equal(at.words(at.byClass('play-bubble')), 'Look at this piece.');
});

test('when the third step moves a starfish, Pip says only the new line', () => {
  let ui = null;
  const at = open({
    help: () => {
      // The game plays the move inside the call, and tells the screen.
      ui.sync(state());
      return { step: 3, move: { moon: true } };
    },
  });
  ui = at.ui;
  at.ui.start(level(), false, false);
  at.ui.pipSays('play.lastOne', 'point');
  at.find('help').click();
  assert.deepEqual(at.called('say').map(([text]) => text), ['This one, then we rest.', 'This is how.']);
});

test('a tap that could not do anything says why, each time', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.refused('covered');
  at.ui.refused('covered');
  assert.deepEqual(at.called('say').map(([text]) => text), ['Something is in front of it.', 'Something is in front of it.']);
  at.ui.refused('full');
  assert.match(at.words(at.byClass('play-bubble')), /No hole is free/);
});

test('the bubble reads aloud, chirps without a voice, and shows when the sound is off', () => {
  const reads = open({ read: true });
  reads.ui.start(level(), false, false);
  reads.ui.pipSays('play.lastOne', 'tired');
  assert.equal(reads.find('bubble').getAttribute('title'), 'Read to me');
  reads.find('bubble').click();
  assert.deepEqual(reads.called('read'), [['This one, then we rest.']]);

  const mute = open({ silenced: true });
  mute.ui.start(level(), false, false);
  mute.ui.pipSays('play.lastOne', 'tired');
  assert.equal(mute.find('bubble').getAttribute('title'), null);
  const [, speakerOff] = mute.find('bubble').children;
  assert.equal(speakerOff.style.display, '');
  mute.find('bubble').click();
  assert.equal(mute.called('read').length, 0);
  assert.equal(mute.called('say').length, 2);
  // The tap offers the sound where the struck speaker stood (the engine's `ui/play/sound-offer.js`).
  assert.equal(speakerOff.style.display, 'none');
  assert.match(mute.words(mute.byClass('play-bubble')), /Sound on/);
});

test('while the level arrives the line waits', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.hold(true);
  at.ui.pipSays('play.lastOne');
  assert.equal(at.find('bubble').hidden, true);
  assert.equal(at.called('say').length, 0);
  at.ui.hold(false);
  assert.equal(at.find('bubble').hidden, false);
  assert.equal(at.called('say').length, 1);
});

test('a sentence that has to lie over the board goes at the first touch', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.pipSays('play.lastOne');
  const bubble = at.find('bubble');
  const touch = (target) => at.browser.document.dispatch('pointerdown', { target });
  // Nothing is laid out yet: no room beside Pip.
  touch(bubble);
  assert.equal(bubble.hidden, false, 'a finger on the words reads them first');
  touch(at.byClass('play-bottom'));
  assert.equal(bubble.hidden, true);
  at.ui.sync(state());
  assert.equal(bubble.hidden, true, 'the same words stay away');
  at.ui.pipSays('play.lastOne');
  assert.equal(bubble.hidden, false, 'he says it again: it is there again');
  bubble.click();
  assert.equal(bubble.hidden, true, 'read, and out of the way');

  Object.assign(at.byClass('play'), { clientWidth: 375, clientHeight: 667 });
  at.ui.pipAt({ x: 34, y: 506 });
  at.ui.pipSays('play.lastOne');
  touch(at.byClass('play-bottom'));
  assert.equal(bubble.hidden, false, 'beside Pip it hides nothing, and stays');
});

test('the coach can pulse a button and put a hand on it', () => {
  const coach = () => ({
    line: null, pulse: 'moon', point: 'moon',
    start() {}, sync() {}, turned() {}, refused() {}, hopeless() {}, freeing() {}, solved: () => ({}),
    askPip() {}, say() {}, sayAfter() {}, hold() {}, update: () => false, stop() {},
  });
  const at = open({ coach });
  at.ui.start(level(4, { moon: true }), false, true);
  assert.equal(glows(at.find('moon')), true);
  assert.equal(at.byClass('play-hand').hidden, false);
});

test('the coach is told whether this level offers help, and may sign for it anyway', () => {
  const seen = [];
  const coach = () => ({
    line: null, pulse: 'help',
    start(_level, visit) { seen.push(visit); }, sync() {}, turned() {}, refused() {}, hopeless() {}, freeing() {},
    solved: () => ({}), askPip() {}, say() {}, sayAfter() {}, hold() {}, update: () => false, stop() {},
  });
  const at = open({ coach });
  at.ui.start(level(1), false, true);
  assert.deepEqual(seen, [{ resumed: false, isNew: true, canHelp: false }]);
  assert.equal(at.byClass('play-sign').hidden, false);
});

test('close takes everything off the page', () => {
  const at = open();
  setLocale('nl');
  at.ui.start(level(), false, false);
  assert.equal(at.find('undo').children[1].textContent, 'Stapje terug');
  at.ui.close();
  assert.equal(at.find('home'), null);
  at.ui.sync(state());
  at.ui.update(1);
  assert.equal(at.ui.covers(), null);
});

test('a finger that came down nearer to the board than to Pip goes to the board', () => {
  const at = open({ help: () => ({ step: 1, piece: 0 }) });
  const aimed = [];
  at.callbacks.boardTap = (x, y) => {
    aimed.push([x, y]);
    return x > 50;
  };
  at.ui.start(level(), false, false);
  at.ui.pipAt({ x: 10, y: 20 });
  const pip = at.find('help');
  const down = (x, y) => pip.dispatch('pointerdown', { clientX: x, clientY: y });
  down(60, 70);
  pip.dispatch('click', { detail: 1 });
  assert.equal(at.called('help').length, 0, 'the board took it');
  down(20, 30);
  pip.dispatch('click', { detail: 1 });
  assert.equal(at.called('help').length, 1, 'on Pip himself he answers');
  down(60, 70);
  pip.dispatch('click', { detail: 0 });
  assert.equal(at.called('help').length, 2, 'a key asks Pip whatever a finger did before');
  assert.deepEqual(aimed, [[60, 70], [20, 30]]);
});

test('a button that has just come waits a moment before a finger counts, Home does not', () => {
  const at = open();
  at.ui.start(level(), false, false);
  const waits = (key) => at.find(key).getAttribute('data-settling') === '';
  assert.equal(waits('home'), false);
  for (const key of ['moon', 'restart', 'undo', 'help']) assert.equal(waits(key), true, key);
});
