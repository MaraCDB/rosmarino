import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RECIPES } from '../site/data.js';
import { frame, panel } from '../site/frame.js';
import { controlAfterBox, createUi, isTooSoon, momentOf, perform, renderScreen } from '../site/game.js';
import { START, currentStep, isStepDone, startCooking } from '../site/rules.js';
import { createState } from '../site/save.js';
import { createStir, spoonShift } from '../site/screens/kitchen.js';

const env = { random: () => 0.4, month: () => 5, now: () => 0, start: START };
const stateWith = (changes) => ({ ...createState(), ...changes });
const orderOf = (items, changes = {}) => ({ id: 1, t: 1, c: 'ugo', items, done: [], tip: 0, seat: 0, ...changes });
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
    const state = stateWith({ view, name: 'Mara', orders: [orderOf({ spaghetti: 1 })], rec: 'spaghetti', oid: 1, qty: 1, step: 2, n: 1 });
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

const diningWith = (orders, changes = {}) => stateWith({ view: 'trattoria', name: 'Mara', orders, seq: orders.length, ...changes });
const stockFor = (recipeId, qty = 1) => {
  const { need, crop } = RECIPES[recipeId];
  return {
    inv: Object.fromEntries(need.map((id) => [id, qty])),
    crop: Object.fromEntries(Object.entries(crop).map(([id, perPortion]) => [id, perPortion * qty])),
  };
};
const billOf = (changes = {}) => ({ c: 'ugo', t: 1, pay: 14, tip: 2, gifts: [], items: { spaghetti: 1 }, seat: 0, ...changes });
const countOf = (html, pattern) => [...html.matchAll(pattern)].length;

test('Passo is hidden before the first dish', () => {
  const orders = [orderOf({ spaghetti: 1 })];
  assert.doesNotMatch(show(diningWith(orders), { panel: 'order', orderId: 1 }), /Passo/);
  assert.match(show(diningWith(orders, { done: 1 }), { panel: 'order', orderId: 1 }), /data-action="skip" data-value="1"/);
});

test('a missing tomato links to the garden and missing oil to Alimentari', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })]);
  const html = show(state, { panel: 'order', orderId: 1 });
  assert.match(html, /data-value="orto:pomodori"/);
  assert.match(html, /data-value="ali:olio"[^]*?Alimentari/);

  const ui = { ...createUi(), panel: 'order', orderId: 1, shop: 'cas' };
  perform(state, ui, env, 'goTo', 'ali:olio');
  assert.deepEqual([state.view, ui.shop, ui.itemId, ui.panel], ['spesa', 'ali', 'olio', null]);
  state.view = 'trattoria';
  perform(state, ui, env, 'goTo', 'orto:pomodori');
  assert.deepEqual([state.view, ui.shop, ui.itemId], ['orto', 'ali', 'pomodori']);
  perform(state, ui, env, 'go', 'spesa');
  assert.equal(ui.itemId, null);
});

test('a closed plant has no button', () => {
  const html = show(diningWith([orderOf({ limone: 1 })]), { panel: 'order', orderId: 1 });
  assert.match(html, /Limoni/);
  assert.doesNotMatch(html, /orto:limoni/);
});

test('a dish already made stays marked', () => {
  const html = show(diningWith([orderOf({ spaghetti: 2, bruschetta: 1 }, { done: ['spaghetti'] })], { done: 2 }), { panel: 'order', orderId: 1 });
  assert.equal(countOf(html, /Già pronto/g), 1);
  assert.match(html, /class="order done">[^]*?2\u00a0×\u00a0Spaghetti al pomodoro/);
  assert.doesNotMatch(html, /1:spaghetti/);
  assert.match(html, /data-value="1:bruschetta"/);
});

test('Cucina follows the chosen customer and is off when something is missing', () => {
  const orders = [orderOf({ bruschetta: 1 }), orderOf({ spaghetti: 1 }, { id: 2, c: 'kiwi', seat: 1 })];
  const state = diningWith(orders, { done: 1, ...stockFor('spaghetti') });
  state.inv.pane = 0;
  const main = (html) => html.match(/<button class="main"[^>]*>/)[0];
  assert.match(main(show(state)), /disabled/);
  assert.match(show(state), /Per il Signor Ugo ti manca: /);
  assert.match(main(show(state, { orderId: 2 })), /data-value="2:spaghetti"/);
  assert.doesNotMatch(main(show(state, { orderId: 2 })), /disabled/);
});

test('a customer is chosen from text and cooking twice changes nothing', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })], stockFor('spaghetti'));
  const ui = createUi();
  perform(state, ui, env, 'customer', '1');
  assert.deepEqual([ui.panel, ui.orderId], ['order', 1]);
  perform(state, ui, env, 'cook', '1:spaghetti');
  assert.deepEqual([state.view, state.rec, state.oid, ui.panel], ['cucina', 'spaghetti', 1, null]);
  const cooking = structuredClone(state);
  perform(state, ui, env, 'cook', '1:spaghetti');
  assert.deepEqual(state, cooking);
});

test('Passo frees the table for somebody else', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })], { done: 1 });
  const ui = { ...createUi(), panel: 'order', orderId: 1 };
  perform(state, ui, env, 'skip', '1');
  assert.ok(state.orders.every(({ id }) => id !== 1));
  assert.deepEqual([ui.panel, ui.orderId], [null, null]);
  assert.match(ui.message, /^Il Signor Ugo torna un’altra volta\./);
});

test('the bill lists pay, tip and every gift type', () => {
  const gifts = [
    { type: 'season', recipe: 'biscotti' }, { type: 'lemon', recipe: 'limone' },
    { type: 'pantry', item: 'farina' }, { type: 'star', recipe: 'spaghetti', stars: 2, coins: 6 },
  ];
  const state = diningWith([], { view: 'servizio', done: 1, bill: billOf({ gifts }) });
  assert.doesNotMatch(show(state), /14 monete/);
  const html = show(state, { panel: 'bill' });
  for (const text of ['14 monete', '2 monete', 'Biscotti', 'Semi di limone', '3 × Farina', 'nuova stella! Un ricordo del Signor Ugo e 6 monete']) {
    assert.ok(html.includes(text), text);
  }
  assert.equal(countOf(html, /<li>/g), 4);
  const plainBill = show({ ...state, bill: billOf({ tip: 0 }) }, { panel: 'bill' });
  assert.doesNotMatch(plainBill, /Mancia|<li>/);
});

test('a new customer waits for the bill to be closed', () => {
  const state = diningWith([], { view: 'servizio', done: 1, bill: billOf() });
  const ui = createUi();
  perform(state, ui, env, 'home', '');
  assert.deepEqual([state.view, ui.panel, state.orders.length], ['servizio', 'bill', 0]);
  const { coins } = state;
  perform(state, ui, env, 'closeBill', '');
  assert.deepEqual([state.view, state.bill, ui.panel, state.orders.length > 0, state.coins], ['trattoria', null, null, true, coins]);
  assert.match(ui.message, /^Il Signor Ugo saluta/);
});

test('closing a bill that is not there changes nothing', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })]);
  const before = structuredClone(state);
  perform(state, createUi(), env, 'closeBill', '');
  assert.deepEqual(state, before);
});

test('each Cucina button of a ticket names its dish', () => {
  const html = show(diningWith([orderOf({ spaghetti: 2, bruschetta: 1 })]), { panel: 'order', orderId: 1 });
  assert.match(html, /data-value="1:spaghetti" aria-label="Cucina: Spaghetti al pomodoro"/);
  assert.match(html, /data-value="1:bruschetta" aria-label="Cucina: Bruschetta"/);
});

const controlsIn = (html) => [...html.matchAll(/<(?:button class="([^"]+)"|g role="button")[^>]*data-action="(\w+)" data-value="([^"]*)"([^>]*)>/g)]
  .filter(([, , , , rest]) => !rest.includes(' disabled'))
  .map(([, className, action, value]) => ({ className, dataset: { action, value } }));

test('focus after a box goes to the opener, the big button or a customer, never to the house', () => {
  const orders = [orderOf({ spaghetti: 1 }, { id: 7 })];
  const focusIn = (state, action, value) => controlAfterBox(controlsIn(show(state)), { action, value }).dataset;
  const missing = diningWith(orders);
  assert.equal(controlsIn(show(missing))[0].dataset.action, 'home');
  assert.deepEqual(focusIn(missing, 'regina', 'regina'), { action: 'regina', value: 'regina' });
  assert.deepEqual(focusIn(missing, 'customer', '1'), { action: 'customer', value: '7' });
  assert.deepEqual(focusIn(missing, 'home', ''), { action: 'customer', value: '7' });
  assert.deepEqual(focusIn(diningWith(orders, stockFor('spaghetti')), 'home', ''), { action: 'cook', value: '7:spaghetti' });
});

test('a short portrait screen gets the wide room, with the same controls', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })]);
  const short = show(state, { short: true });
  assert.match(short, /class="frame portrait"/);
  assert.match(short, /data-shape="landscape"/);
  assert.match(show(state), /data-shape="portrait"/);
  assert.deepEqual(controlsIn(short), controlsIn(show(state)));
});

test('one order leaves two empty tables', () => {
  const html = show(diningWith([orderOf({ spaghetti: 1 })]));
  assert.equal(countOf(html, /data-action="customer"/g), 1);
  const full = show(diningWith(['ugo', 'kiwi', 'polpetta'].map((c, seat) => orderOf({ spaghetti: 1 }, { id: seat + 1, c, seat }))));
  assert.equal(countOf(full, /data-action="customer"/g), 3);
});

test('two portions show two plates', () => {
  const plates = (items) => countOf(show(diningWith([], { view: 'servizio', done: 1, bill: billOf({ items }) })), /data-food="spaghetti"/g);
  assert.equal(plates({ spaghetti: 1 }), 1);
  assert.equal(plates({ spaghetti: 2 }), 2);
});

test('Nonna Regina tells the level and the dishes to the next one', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })]);
  const ui = createUi();
  perform(state, ui, env, 'regina', '');
  assert.match(show(state, ui), /Sei [^<]+<\/b>Ancora \d+ piatt[io] per diventare /);
  assert.match(show({ ...state, done: 999 }, ui), /Il menù è tuo!/);
});

const STIR_BOX = { x: 100, y: 50, width: 200, height: 120 };
const pointAt = (angle) => [200 + Math.cos(angle) * 60, 110 + Math.sin(angle) * 40, STIR_BOX];
const cookingWith = (items, recipeId, changes = {}) => {
  const state = diningWith([orderOf(items)], stockFor(recipeId, items[recipeId]));
  startCooking(state, 1, recipeId, env);
  return Object.assign(state, changes);
};
const finishStep = (state, ui) => {
  while (!isStepDone(state)) perform(state, ui, env, 'tap', 'object');
};
const countStirring = () => {
  const counts = { turns: 0, angles: 0 };
  const stir = createStir({ onTurn: () => counts.turns++, onAngle: () => counts.angles++ });
  return { counts, stir };
};

test('two quick next calls advance one step', () => {
  const state = cookingWith({ spaghetti: 1 }, 'spaghetti');
  const ui = createUi();
  finishStep(state, ui);
  const before = momentOf(state, ui);
  perform(state, ui, env, 'next', '');
  assert.notEqual(momentOf(state, ui), before);
  perform(state, ui, env, 'next', '');
  assert.deepEqual([state.step, state.n], [1, 0]);
});

test('a full circle gives four turns', () => {
  const { counts, stir } = countStirring();
  stir.down(300, 110, STIR_BOX);
  for (let angle = 0.02; angle <= 6.281; angle += 0.02) stir.move(200 + Math.cos(angle) * 60, 110 + Math.sin(angle) * 60, STIR_BOX);
  assert.equal(counts.turns, 4);
  assert.equal(counts.angles, 314);
  assert.equal(stir.up(), true);
});

test('eight turns finish the step and extra turns do nothing', () => {
  const step = RECIPES.spaghetti.steps.findIndex(({ stir }) => stir);
  const state = cookingWith({ spaghetti: 1 }, 'spaghetti', { step });
  const ui = createUi();
  const stir = createStir({ onTurn: () => perform(state, ui, env, 'tap', 'object'), onAngle: () => {} });
  stir.down(...pointAt(0));
  for (let angle = 0; angle < 40; angle += 0.1) stir.move(...pointAt(angle));
  assert.deepEqual([state.step, state.n], [step, 8]);
  assert.match(show(state, ui), /class="main" data-action="next"/);
});

test('every recipe can be cooked from start to finish through the actions', () => {
  const recipeIds = Object.keys(RECIPES);
  assert.equal(recipeIds.length, 11);
  for (const recipeId of recipeIds) {
    const state = cookingWith({ [recipeId]: 2 }, recipeId);
    const ui = createUi();
    RECIPES[recipeId].steps.forEach(({ verb, count }, index) => {
      assert.equal(state.step, index);
      for (let taps = 0; taps < count; taps++) {
        const html = show(state, ui);
        assert.ok(html.includes(`class="main" data-action="tap" data-value="">${verb}<`));
        assert.ok(html.includes(`aria-label="Fatto ${taps} di ${count}"`));
        perform(state, ui, env, 'tap', 'object');
      }
      assert.match(show(state, ui), index === RECIPES[recipeId].steps.length - 1 ? />Porta in tavola</ : />Avanti</);
      perform(state, ui, env, 'next', '');
    });
    assert.deepEqual([state.view, state.made[recipeId], state.bill.c], ['servizio', 2, 'ugo']);
  }
});

test('a tap on a stirring step is not a drag, short drags add up', () => {
  const { counts, stir } = countStirring();
  stir.move(...pointAt(1));
  assert.equal(stir.up(), false);
  stir.down(...pointAt(0));
  stir.move(...pointAt(0.05));
  assert.equal(stir.up(), false);
  for (const drag of [1, 2]) {
    stir.down(...pointAt(0));
    for (let angle = 0; angle <= 1; angle += 0.1) stir.move(...pointAt(-angle));
    assert.equal(stir.up(), true, `drag ${drag}`);
  }
  assert.equal(counts.turns, 1);
  stir.move(...pointAt(3));
  assert.equal(counts.turns, 1);
});

test('the spoon starts where it is drawn and follows the finger', () => {
  assert.deepEqual(spoonShift('sauce', 2, Math.PI / 2), [0, 0]);
  const [x, y] = spoonShift('beat', 0, Math.PI);
  assert.deepEqual([Math.round(x), Math.round(y)], [-116, 0]);
});

test('the finished dish says when the table still waits, and goes back to the same customer', () => {
  const state = cookingWith({ spaghetti: 1, bruschetta: 1 }, 'spaghetti', { step: RECIPES.spaghetti.steps.length - 1 });
  const ui = { ...createUi(), orderId: 1 };
  finishStep(state, ui);
  perform(state, ui, env, 'next', '');
  const html = show(state, ui);
  assert.match(html, /Manca ancora qualcosa per questo tavolo/);
  assert.equal(html.match(/data-close/g).length, 1);
  assert.equal(currentStep(state), undefined);
  perform(state, ui, env, 'leave', '');
  assert.deepEqual([state.view, state.step, ui.panel, ui.orderId], ['trattoria', 0, null, 1]);
  assert.deepEqual(state.orders.find(({ id }) => id === 1).done, ['spaghetti']);
});

test('a splash and a new level are told in the bubble', () => {
  const step = RECIPES.spaghetti.steps.findIndex(({ stir }) => stir);
  const messy = cookingWith({ spaghetti: 1 }, 'spaghetti', { step, n: 8 });
  const ui = createUi();
  perform(messy, ui, { ...env, random: () => 0 }, 'next', '');
  assert.equal(messy.stains, 1);
  assert.match(show(messy, ui), /class="speech">.*Ops, uno schizzo sul grembiule!/);
  const almostCook = cookingWith({ spaghetti: 1 }, 'spaghetti', { done: 2, step: RECIPES.spaghetti.steps.length - 1 });
  finishStep(almostCook, ui);
  perform(almostCook, ui, env, 'next', '');
  assert.match(show(almostCook, ui), /Nuovo livello: Cuoco! Nuove ricette ti aspettano\./);
});

test('the kitchen moment changes with the step and when it is finished, not at each tap', () => {
  const step = RECIPES.spaghetti.steps.findIndex(({ stir }) => stir);
  const state = cookingWith({ spaghetti: 1 }, 'spaghetti', { step });
  const ui = createUi();
  const start = momentOf(state, ui);
  perform(state, ui, env, 'tap', 'object');
  assert.equal(momentOf(state, ui), start);
  finishStep(state, ui);
  assert.notEqual(momentOf(state, ui), start);
});

test('the big button gets the focus in the kitchen, at every step', () => {
  const state = cookingWith({ spaghetti: 1 }, 'spaghetti');
  const ui = createUi();
  assert.equal(controlAfterBox(controlsIn(show(state, ui))).className, 'main');
  finishStep(state, ui);
  assert.equal(controlAfterBox(controlsIn(show(state, ui))).dataset.action, 'next');
});
