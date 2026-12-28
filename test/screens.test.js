import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frame, panel } from '../site/frame.js';
import { createUi, isTooSoon, perform, renderScreen } from '../site/game.js';
import { START } from '../site/rules.js';
import { createState } from '../site/save.js';

const env = { random: () => 0.4, month: () => 5, now: () => 0, start: START };
const stateWith = (changes) => ({ ...createState(), ...changes });
const show = (state, ui = {}) => renderScreen(state, { ...createUi(), ...ui }, env);
const placesOf = (html) => [...html.matchAll(/class="place" data-action="go" data-value="(\w+)"/g)].map(([, place]) => place);

test('title says Gioca for a new game and Continua for a saved one', () => {
  const fresh = show(createState());
  assert.match(fresh, /data-value="crea">Gioca</);
  assert.doesNotMatch(fresh, /Continua/);
  const saved = show(stateWith({ name: 'Mara' }));
  assert.match(saved, /data-value="trattoria">Continua</);
  assert.doesNotMatch(saved, /Gioca/);
});

test('name is escaped', () => {
  for (const view of ['crea', 'armadio']) {
    const html = show(stateWith({ view, name: '<b>x</b>' }));
    assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;'));
    assert.ok(!html.includes('<b>x</b>'));
  }
  const spoken = frame({ place: 'orto', title: '<b>x</b>', coins: 1, speaker: '<b>x</b>', message: '<b>x</b>', scene: '' });
  assert.ok(!(spoken + panel({ title: '<b>x</b>', body: '' })).includes('<b>x</b>'));
});

test('empty name becomes Chef', () => {
  for (const name of ['', '   ']) {
    const state = stateWith({ view: 'crea', name });
    perform(state, createUi(), env, 'start', '');
    assert.equal(state.name, 'Chef');
    assert.equal(state.view, 'trattoria');
  }
  const wardrobe = stateWith({ view: 'armadio', name: '' });
  perform(wardrobe, createUi(), env, 'home', '');
  assert.equal(wardrobe.name, 'Chef');
});

test('a name from a damaged save is cut to 14 letters', () => {
  const state = stateWith({ view: 'title', name: ' WWWWWWWWWWWWWWWWWWWW ' });
  perform(state, createUi(), env, 'go', 'trattoria');
  assert.equal(state.name, 'W'.repeat(14));
});

test('the band shows four places and never the current one', () => {
  for (const place of ['trattoria', 'orto', 'spesa', 'dispensa', 'collezione']) {
    for (const landscape of [false, true]) {
      const places = placesOf(frame({ place, title: 'Luogo', coins: 3, scene: '', landscape }));
      assert.equal(new Set(places).size, 4);
      assert.ok(!places.includes(place));
      assert.equal(places.includes('trattoria'), place !== 'trattoria');
    }
  }
});

test('rendering in the other orientation leaves the state equal', () => {
  for (const view of ['title', 'crea', 'armadio', 'cucina', 'trattoria']) {
    const state = stateWith({ view, name: 'Mara', rec: 'spaghetti', oid: 1, qty: 1, step: 2, n: 1 });
    const before = structuredClone(state);
    assert.notEqual(show(state, { landscape: false }), show(state, { landscape: true }));
    assert.deepEqual(state, before);
  }
});

test('the house leads to the title from the dining room and to the dining room from elsewhere', () => {
  for (const [view, behind] of [['trattoria', 'title'], ['crea', 'title'], ['orto', 'trattoria'], ['armadio', 'trattoria'], ['cucina', 'trattoria']]) {
    const state = stateWith({ view, name: 'Mara', step: 2, n: 1 });
    perform(state, createUi(), env, 'home', '');
    assert.equal(state.view, behind);
    if (view === 'cucina') assert.deepEqual([state.step, state.n], [0, 0]);
  }
});

test('orders and loans arrive in the dining room but not while choosing the look', () => {
  const choosing = stateWith({ view: 'crea', coins: 0 });
  perform(choosing, createUi(), env, 'dress', 'tc:3');
  assert.deepEqual([choosing.look.tc, choosing.orders.length, choosing.coins], [3, 0, 0]);
  const ui = createUi();
  perform(choosing, ui, env, 'start', '');
  assert.equal(choosing.orders.length, 1);
  assert.ok(choosing.coins > 0);
  assert.match(ui.message, /presta/);
});

test('every action is ignored for 250 ms after a screen change', () => {
  assert.equal(isTooSoon(0, -Infinity), false);
  assert.equal(isTooSoon(1000, 1000), true);
  assert.equal(isTooSoon(1249, 1000), true);
  assert.equal(isTooSoon(1250, 1000), false);
});

test('a box always has one way to close it', () => {
  const closers = (html) => html.match(/data-close/g).length;
  assert.equal(closers(panel({ title: 'Prova', body: '' })), 1);
  assert.equal(closers(panel({ title: 'Prova', body: '', actions: [{ action: 'closeBill', label: 'Fatto', main: true, close: true }] })), 1);
});
