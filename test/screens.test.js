import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { TAP_ANGLE, stirTool } from '../site/art/kitchen.js';
import { BOOKS, CUSTOMERS, ITEMS, PLANTS, RECIPES } from '../site/data.js';
import { frame, panel } from '../site/frame.js';
import { controlAfterBox, controlAfterDraw, createAct, createUi, hasMoreBelow, isTooSoon, momentOf, perform, renderScreen } from '../site/game.js';
import { START, currentStep, isStepDone, startCooking } from '../site/rules.js';
import { createState, createStore } from '../site/save.js';
import { albumPages } from '../site/screens/album.js';
import { createStir, followStir } from '../site/screens/kitchen.js';
import { suggestDish } from '../site/screens/words.js';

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

test('only a saved game outside other pages can restart, after a box', () => {
  const saved = stateWith({ name: 'Mara' });
  assert.match(show(saved), /data-action="askRestart"[^>]*>Ricomincia da capo</);
  assert.doesNotMatch(show(createState()), /Ricomincia/);
  assert.doesNotMatch(show(saved, { embedded: true }), /Ricomincia/);
  assert.doesNotMatch(show(saved), /role="dialog"/);
  const box = show(saved, { panel: 'restart' });
  assert.match(box, /<h2>Vuoi davvero ricominciare\?<\/h2>/);
  assert.match(box, /Perdi monete, piatti e ricordi\./);
  assert.match(box, /class="main" data-action="close" data-value="" data-close>No, continuo</);
  assert.match(box, /class="choice" data-action="restart" data-value="">Sì, da capo</);
  assert.equal(countOf(box, /data-close/g), 1);
});

test('the way back to the Lab is a pill outside the frame, only on the title and never inside another page', () => {
  const saved = stateWith({ name: 'Mara' });
  const link = /^<a class="pill lab" href="https:\/\/lab\.maramelchiori\.it\/">Torna al Lab<\/a><div class="frame /;
  assert.match(show(createState()), link);
  assert.match(show(saved), link);
  assert.match(show(saved), /<button class="pill" data-action="askRestart"/);
  assert.doesNotMatch(show(saved, { embedded: true }), /Torna al Lab/);
  assert.doesNotMatch(show(stateWith({ name: 'Mara', view: 'orto' })), /Torna al Lab/);
  assert.match(show(saved, { panel: 'restart' }), /^<a class="pill lab" [^>]* inert>/);
});

test('a restart leaves nothing of the old game and is saved at once', () => {
  const values = new Map();
  const store = createStore({ getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) });
  const state = stateWith({ name: 'Mara', coins: 90, done: 12, extra: 1, orders: [orderOf({ spaghetti: 1 })] });
  store.save(state);
  const ui = { ...createUi(), landscape: true, shop: 'fer', panel: 'restart' };
  const act = createAct({ state, ui, env, save: () => store.save(state), draw() {}, showTurns() {} });
  act('close', '', 1000);
  assert.deepEqual([state.name, state.coins, ui.panel], ['Mara', 90, null]);
  act('askRestart', '', 2000);
  act('restart', '', 2249);
  assert.deepEqual([state.name, ui.panel], ['Mara', 'restart']);
  act('restart', '', 2250);
  assert.deepEqual(state, createState());
  assert.deepEqual(store.load(), createState());
  assert.deepEqual(ui, { ...createUi(), landscape: true });
  assert.match(show(state, ui), />Gioca</);
  assert.doesNotMatch(show(state, ui), /Ricomincia|role="dialog"/);
});

test('a restart works with a blocked storage too', () => {
  const refuse = () => { throw new Error('blocked'); };
  for (const storage of [null, { getItem: refuse, setItem: refuse }]) {
    const store = createStore(storage);
    const state = stateWith({ name: 'Mara', coins: 90, done: 12 });
    const ui = { ...createUi(), panel: 'restart' };
    let drawings = 0;
    const act = createAct({ state, ui, env, save: () => store.save(state), draw: () => { drawings += 1; }, showTurns() {} });
    act('restart', '', 1000);
    assert.deepEqual([state, ui, drawings], [createState(), createUi(), 1]);
    assert.match(show(state, ui), />Gioca</);
  }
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

test('the band always shows the same five places and marks the open one', () => {
  for (const place of ['trattoria', 'orto', 'spesa', 'dispensa', 'collezione']) {
    for (const landscape of [false, true]) {
      const html = frame({ place, title: 'Luogo', coins: 3, scene: '', landscape });
      assert.deepEqual(placesOf(html), ['trattoria', 'orto', 'spesa', 'dispensa', 'collezione']);
      assert.deepEqual([...html.matchAll(/data-value="(\w+)" aria-current="page"/g)].map(([, open]) => open), [place]);
    }
  }
  for (const view of ['title', 'crea', 'armadio', 'servizio', 'cucina']) {
    const state = stateWith({ view, name: 'Mara', orders: [orderOf({ spaghetti: 1 })], rec: 'spaghetti', oid: 1, qty: 1, step: 2, n: 1, bill: billOf() });
    assert.deepEqual(placesOf(show(state)), []);
  }
});

test('the menu is the last thing of the band in the five places, right after the big button', () => {
  const mainAction = { action: 'cook', label: 'Cucina' };
  for (const landscape of [false, true]) {
    const bandOf = (options) => {
      const html = frame({ place: 'trattoria', title: 'Luogo', message: 'Ciao', scene: '', landscape, ...options });
      return html.slice(html.indexOf('<div class="band">'));
    };
    assert.match(bandOf({ mainAction }), /Cucina<\/button><nav class="places"[^]*<\/nav><\/div>\n<\/div>$/);
    assert.match(bandOf({}), /<\/nav><\/div>\n<\/div>$/);
    assert.match(bandOf({ controls: '<i></i>', mainAction }), /<i><\/i><button class="main"/);
  }
});

test('one trophy is told by name, more than one by number', () => {
  const newsOf = (changes) => {
    const ui = createUi();
    perform(placeWith('trattoria', changes), ui, env, 'close', '');
    return ui.message;
  };
  assert.match(newsOf({ served: 1, coins: 90 }), /^Traguardo: Primo cliente\.$/);
  assert.match(newsOf({ served: 10, coins: 90 }), /^Hai vinto 2 trofei! Guardali nella Collezione\.$/);
});

test('the sign for more text shows only while something is hidden below', () => {
  assert.equal(hasMoreBelow({ scrollHeight: 200, scrollTop: 0, clientHeight: 100 }), true);
  assert.equal(hasMoreBelow({ scrollHeight: 200, scrollTop: 98, clientHeight: 100 }), false);
  assert.equal(hasMoreBelow({ scrollHeight: 100, scrollTop: 0, clientHeight: 100 }), false);
});

test('every screen has one full-screen button, after the house and the coins', () => {
  for (const view of ['title', 'crea', 'armadio', 'trattoria', 'servizio', 'cucina', 'orto', 'spesa', 'dispensa', 'collezione']) {
    for (const landscape of [false, true]) {
      const state = stateWith({ view, name: 'Mara', orders: [orderOf({ spaghetti: 1 })], rec: 'spaghetti', oid: 1, qty: 1, step: 2, n: 1, bill: billOf() });
      const tags = show(state, { landscape }).match(/<div class="tags">([^]*?)<\/div>/)[1];
      assert.equal(countOf(tags, /<button class="tag expand" data-action="fullScreen" data-value="" aria-label="Schermo intero">/g), 1);
      assert.ok(tags.lastIndexOf('data-action="fullScreen"') > Math.max(tags.indexOf('coins'), tags.indexOf('data-action="home"')));
    }
  }
});

const style = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
const rulesOf = (selector) => [...style.matchAll(/^ *([^{}@]+) \{ ([^}]*) \}/gm)].filter(([, name]) => name === selector).map(([, , body]) => body);

test('the title drawing leaves room for the logo under the Lab pill, except in the computer frames', () => {
  const [logoTop] = rulesOf('.lab + .frame .logo')[0].match(/\d+px/);
  const [, logoWidth, logoHeight] = show(createState()).match(/src="logo\.svg"[^>]* width="(\d+)" height="(\d+)"/);
  const [backdropRule] = rulesOf('.lab + .frame.portrait .backdrop');
  assert.ok(backdropRule.includes(`46cqh) * ${logoHeight} / ${logoWidth};`));
  assert.ok(backdropRule.includes(`height: min(100%, (100% - ${logoTop} - var(--logo-height)) * 640 / 474);`));
  assert.deepEqual(rulesOf('body:not([data-frame="none"]) .lab + .frame.portrait .backdrop'), ['height: 100%;']);
});

test('the five places have one size, and four places keep the same room for every sentence', () => {
  assert.match(rulesOf('.place')[0], /flex: 1 1 0; min-width: 0;/);
  assert.deepEqual(rulesOf('.landscape .place:first-child'), ['grid-column: 2 / span 2;']);
  const [stageRule] = rulesOf('.portrait:is([data-place="orto"], [data-place="spesa"], [data-place="dispensa"], [data-place="trattoria"]) .stage');
  const [speechRule] = rulesOf('.portrait:is([data-place="spesa"], [data-place="dispensa"], [data-place="trattoria"]) .speech');
  assert.match(speechRule, /max-height: calc\(100% - 66px\); overflow-y: auto;/);
  assert.match(stageRule, /grid-template-rows: var\(--bubble-room, calc\([^;]*var\(--lines\)[^;]*\)\) minmax\(0, 1fr\);/);
});

test('pressing the open place changes nothing, saves nothing and draws nothing', () => {
  const openUi = { shop: 'fer', itemId: 'pentola', albumTab: 'clienti', albumPage: 1, message: 'Ciao', speaker: 'Bruna' };
  for (const view of ['trattoria', 'orto', 'spesa', 'dispensa', 'collezione']) {
    const state = stateWith({ view, name: 'Mara' });
    const ui = { ...createUi(), ...openUi };
    const before = structuredClone([state, ui]);
    const calls = [];
    const act = createAct({ state, ui, env, save: () => calls.push('save'), draw: () => calls.push('draw'), showTurns() {} });
    act('go', view, 1000);
    assert.deepEqual([state, ui], before);
    assert.deepEqual(calls, []);
    act('go', view === 'orto' ? 'spesa' : 'orto', 1001);
    assert.notEqual(state.view, view);
  }
});

test('the starting focus is never the house or the menu', () => {
  for (const view of ['trattoria', 'orto', 'spesa', 'dispensa', 'collezione']) {
    const { className, dataset } = controlAfterBox(controlsIn(show(stateWith({ view, name: 'Mara', orders: [orderOf({ spaghetti: 1 })] }))));
    assert.notEqual(className, 'place');
    assert.notEqual(dataset.action, 'home');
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

test('whoever has just left is not among the new customers, after the bill and after Passo', () => {
  let draws = 0;
  const random = () => (draws++ * 0.618034) % 1;
  for (let round = 0; round < 300; round++) {
    const served = diningWith([], { view: 'servizio', done: 1, seq: 1, bill: billOf() });
    perform(served, createUi(), { ...env, random }, 'closeBill', '');
    assert.equal(served.orders.length, 3);
    assert.ok(served.orders.every(({ c }) => c !== 'ugo'));

    const orders = ['ugo', 'marina', 'kiwi'].map((c, seat) => orderOf({ spaghetti: 1 }, { id: seat + 1, c, seat }));
    const skipped = diningWith(orders, { done: 1, seq: 3 });
    perform(skipped, createUi(), { ...env, random }, 'skip', '1');
    assert.equal(skipped.orders.length, 3);
    assert.ok(skipped.orders.every(({ c }) => c !== 'ugo'));
  }
});

test('whoever left earlier can come back at a later round', () => {
  const state = diningWith([orderOf({ spaghetti: 1 })], { done: 1, seq: 1 });
  const ui = createUi();
  perform(state, ui, env, 'skip', '1');
  assert.equal(ui.departedCustomer, 'ugo');
  perform(state, ui, env, 'close', '');
  assert.equal(ui.departedCustomer, null);
  assert.ok(!('departedCustomer' in state));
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

const focusAfter = (state, ui, action, value, { opener, isKey = true }) => {
  const previousView = state.view;
  const hadSheet = ui.panel !== null;
  perform(state, ui, env, action, value);
  return controlAfterDraw(controlsIn(renderScreen(state, ui, env)), {
    view: state.view, previousView, itemId: ui.itemId, opener, kept: undefined, hasSheet: ui.panel !== null, hadSheet, hadFocus: true, isKey,
  })?.dataset;
};

test('from the box of a customer the focus arrives on the requested item, in the garden and in the shops', () => {
  const opener = { action: 'customer', value: '1' };
  const requests = [['orto:pomodori', 'plant', 'pomodori'], ['ali:olio', 'pick', 'olio'], ['cas:padella', 'pick', 'padella']];
  for (const [request, action, value] of requests) {
    for (const isKey of [true, false]) {
      const state = diningWith([orderOf({ spaghetti: 1 })]);
      const ui = { ...createUi(), panel: 'order', orderId: 1 };
      assert.deepEqual(focusAfter(state, ui, 'goTo', request, { opener, isKey }), { action, value });
    }
  }
});

test('a box that closes without a requested item gives the focus back to its opener', () => {
  const state = diningWith([orderOf({ spaghetti: 1 }), orderOf({ bruschetta: 1 }, { id: 2, c: 'kiwi', seat: 1 })]);
  const opener = { action: 'customer', value: '2' };
  assert.deepEqual(focusAfter(state, { ...createUi(), panel: 'order', orderId: 2 }, 'close', '', { opener }), opener);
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
  assert.equal(recipeIds.length, 15);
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

test('trembling near the centre never counts as a turn', () => {
  const { counts, stir } = countStirring();
  stir.down(203, 110, STIR_BOX);
  for (let index = 0; index < 20; index++) stir.move(index % 2 ? 203 : 197, index % 3 ? 112 : 108, STIR_BOX);
  assert.equal(counts.turns, 0);
  assert.equal(stir.up(), false);
});

test('crossing the centre slowly adds no turn', () => {
  const { counts, stir } = countStirring();
  stir.down(260, 110, STIR_BOX);
  for (let x = 258; x >= 140; x -= 2) stir.move(x, 110, STIR_BOX);
  assert.equal(counts.turns, 0);
});

test('a box that moves under a still finger adds no turn', () => {
  const { counts, stir } = countStirring();
  stir.down(...pointAt(0));
  stir.move(260, 110, { x: 250, y: 0, width: 300, height: 200 });
  stir.move(260, 110, STIR_BOX);
  assert.equal(counts.turns, 0);
  for (let angle = 0; angle < 1.8; angle += 0.1) stir.move(...pointAt(angle));
  assert.equal(counts.turns, 1);
});

const STIRRING = Object.fromEntries(Object.entries(RECIPES).flatMap(([recipeId, { steps }]) => steps
  .flatMap((step, index) => (step.stir ? [[step.scene, { recipeId, step: index }]] : []))));
const stirringStep = (sceneId, changes = {}) => {
  const { recipeId, step } = STIRRING[sceneId];
  return cookingWith({ [recipeId]: 1 }, recipeId, { step, ...changes });
};

test('a redraw leaves the tool where it is, also after a drag and a tap', () => {
  assert.deepEqual(Object.keys(STIRRING).sort(), ['beat', 'knead', 'salad', 'sauce']);
  Object.keys(STIRRING).forEach((sceneId) => {
    const state = stirringStep(sceneId);
    const ui = createUi();
    assert.ok(show(state, ui).includes(stirTool(sceneId, 0)));
    ui.toolAngle = 2.3;
    perform(state, ui, env, 'tap', 'stir');
    assert.equal(ui.toolAngle, 2.3);
    assert.ok(show(state, ui).includes(stirTool(sceneId, 2.3)));
    assert.ok(show(state, { ...ui, landscape: true }).includes(stirTool(sceneId, 2.3)));
    perform(state, ui, env, 'tap', 'object');
    assert.ok(show(state, ui).includes(stirTool(sceneId, 2.3 + TAP_ANGLE)));
    finishStep(state, ui);
    const finishedAt = ui.toolAngle;
    perform(state, ui, env, 'tap', 'object');
    assert.equal(ui.toolAngle, finishedAt);
    perform(state, ui, env, 'next', '');
    assert.equal(ui.toolAngle, 0);
  });
});

test('leaving the kitchen puts the tool back', () => {
  const ui = { ...createUi(), toolAngle: 2 };
  perform(stirringStep('sauce'), ui, env, 'home', '');
  assert.equal(ui.toolAngle, 0);
});

const numbersIn = (html) => (html.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);

test('a small turn moves every tool, and the hands that knead, only a little', () => {
  Object.keys(STIRRING).forEach((sceneId) => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.05) {
      const [before, after] = [angle, angle + 0.05].map((value) => numbersIn(stirTool(sceneId, value)));
      assert.equal(after.length, before.length);
      after.forEach((value, index) => assert.ok(Math.abs(value - before[index]) < 5, `${sceneId} at ${angle}`));
    }
  });
});

const listenerMap = () => {
  const listeners = {};
  return {
    addEventListener: (type, listener) => { listeners[type] = listener; },
    fire: (type, event) => listeners[type](event),
  };
};
const followFinger = (context, sceneId = 'sauce') => {
  const page = listenerMap();
  const previousDocument = globalThis.document;
  globalThis.document = page;
  context.after(() => { globalThis.document = previousDocument; });
  const tool = { outerHTML: '' };
  const hit = { getBoundingClientRect: () => STIR_BOX };
  const area = { dataset: { scene: sceneId } };
  const found = { '[data-stir] [data-hit]': hit, '[data-stir]': area, '[data-spoon]': tool };
  const app = { ...listenerMap(), querySelector: (selector) => found[selector] };
  const ui = createUi();
  const times = [];
  const wasStirring = followStir(app, ui, (time) => times.push(time));
  const eventAt = (angle, changes) => {
    const [clientX, clientY] = pointAt(angle);
    return { pointerId: 1, isPrimary: true, button: 0, buttons: 1, timeStamp: 0, clientX, clientY, target: { closest: () => area }, ...changes };
  };
  return {
    ui, tool, times, wasStirring,
    down: (angle, changes) => app.fire('pointerdown', eventAt(angle, changes)),
    move: (angle, changes) => page.fire('pointermove', eventAt(angle, changes)),
    lift: (changes) => page.fire('pointerup', eventAt(0, changes)),
    cancel: (changes) => page.fire('pointercancel', eventAt(0, changes)),
  };
};
const isNear = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.001, `${actual} is not ${expected}`);
const SECOND_FINGER = { pointerId: 2, isPrimary: false };

test('the tool turns as much as the finger, from where it is', (context) => {
  const finger = followFinger(context);
  finger.ui.toolAngle = 1;
  finger.down(0);
  assert.equal(finger.ui.toolAngle, 1);
  const angleOf = (angle) => Math.atan2(Math.sin(angle) * 40, Math.cos(angle) * 60);
  finger.move(0.4);
  isNear(finger.ui.toolAngle, 1 + angleOf(0.4));
  assert.equal(finger.tool.outerHTML, stirTool('sauce', finger.ui.toolAngle));
  finger.move(-0.3);
  isNear(finger.ui.toolAngle, 1 - angleOf(0.3));
});

test('a drag is not a click, the plain tap after it is', (context) => {
  const finger = followFinger(context);
  finger.down(0);
  [0.5, 1, 1.5, 2].forEach((angle) => finger.move(angle, { timeStamp: angle * 100 }));
  finger.lift();
  assert.equal(finger.wasStirring(), true);
  assert.deepEqual(finger.times, [200]);
  finger.down(0);
  finger.lift();
  assert.equal(finger.wasStirring(), false);
});

test('a cancelled finger and one lifted outside the window stop the stirring', (context) => {
  const finger = followFinger(context);
  const stops = [() => finger.cancel(), () => finger.move(0.5, { buttons: 0 })];
  stops.forEach((stop) => {
    finger.down(0);
    finger.move(0.5);
    stop();
    const { toolAngle } = finger.ui;
    finger.move(3);
    assert.equal(finger.ui.toolAngle, toolAngle);
  });
});

test('a second finger does not take over the stirring', (context) => {
  const finger = followFinger(context);
  finger.down(0);
  finger.move(0.5);
  finger.down(3, SECOND_FINGER);
  const { toolAngle } = finger.ui;
  finger.move(2, SECOND_FINGER);
  finger.lift(SECOND_FINGER);
  assert.equal(finger.ui.toolAngle, toolAngle);
  [1, 1.5, 2].forEach((angle) => finger.move(angle));
  assert.equal(finger.times.length, 1);
  finger.lift();
  assert.equal(finger.wasStirring(), true);
});

test('a new first finger stirs even when the last one was never lifted', (context) => {
  const finger = followFinger(context);
  finger.down(0);
  finger.down(0, { pointerId: 5 });
  finger.move(0.5, { pointerId: 5 });
  assert.ok(finger.ui.toolAngle > 0);
});

const actingOn = (state) => {
  const calls = [];
  const ui = createUi();
  const log = (name) => () => calls.push(name);
  return { ui, calls, act: createAct({ state, ui, env, save: log('save'), draw: log('draw'), showTurns: log('turns') }) };
};

test('nothing counts for 250 ms after a step is finished or changed', () => {
  const state = cookingWith({ spaghetti: 1 }, 'spaghetti');
  const { act, calls } = actingOn(state);
  const { count } = currentStep(state);
  for (let taps = 1; taps <= count; taps++) act('tap', 'object', 1000);
  assert.equal(isStepDone(state), true);
  assert.equal(calls.length, count * 2);
  act('next', '', 1249);
  assert.deepEqual([state.step, calls.length], [0, count * 2]);
  act('next', '', 1250);
  assert.equal(state.step, 1);
  act('tap', 'object', 1499);
  assert.equal(state.n, 0);
  act('tap', 'object', 1500);
  act('tap', 'object', 1501);
  assert.equal(state.n, 2);
});

test('while stirring only the turns are shown, until the step is finished', () => {
  const state = stirringStep('sauce');
  const { act, calls } = actingOn(state);
  const { count } = currentStep(state);
  for (let turns = 1; turns <= count; turns++) act('tap', 'stir', turns, { isStirring: true });
  assert.deepEqual(calls.filter((name) => name !== 'save'), [...Array(count - 1).fill('turns'), 'draw']);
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

const mainOf = (html) => html.match(/<button class="main"[^>]*>[^<]*/)[0];
const speechOf = (html) => html.match(/<p class="speech">(.*?)<\/p>/)[1];
const selectedIn = (html) => [...html.matchAll(/data-value="(\w+)" aria-label="[^"]*" aria-current="true"/g)].map(([, value]) => value);
const placeWith = (view, changes = {}) => diningWith([orderOf({ spaghetti: 1 })], { view, coins: 30, ...changes });

test('four taps harvest 4 tomatoes', () => {
  const state = placeWith('orto');
  const { act, ui } = actingOn(state);
  const labels = [0, 1, 2, 3].map((index) => {
    const [, label] = show(state).match(/aria-label="Pomodori: (\w+) · 0 in dispensa"/);
    act('plant', 'pomodori', 1000 + index);
    return label;
  });
  assert.deepEqual(labels, ['Semina', 'Annaffia', 'Annaffia', 'Raccogli']);
  assert.equal(state.crop.pomodori, 4);
  assert.match(show(state, ui), /Pomodori: Semina · 4 in dispensa/);
  assert.match(speechOf(show(state, ui)), /Pomodori.*Raccolto! 4/);
});

test('a closed plant says when it opens and does not grow', () => {
  const state = placeWith('orto');
  const ui = createUi();
  assert.match(show(state), /Zucchine: Apre da Cuoco"/);
  assert.match(show(state), /Limoni: Semi in regalo"/);
  const pots = structuredClone(state.pots);
  perform(state, ui, env, 'plant', 'zucchine');
  assert.deepEqual(state.pots, pots);
  assert.match(speechOf(show(state, ui)), /quando diventi Cuoco/);
  assert.match(show(stateWith({ ...state, done: 3 })), /Zucchine: Semina · 0 in dispensa/);
});

test('the item asked for is the selected one on arrival', () => {
  const state = placeWith('trattoria');
  const ui = createUi();
  perform(state, ui, env, 'goTo', 'orto:pomodori');
  assert.deepEqual(selectedIn(show(state, ui)), ['pomodori']);
  assert.match(speechOf(show(state, ui)), /<b>Pomodori<\/b> Tocca per seminare/);
  state.view = 'trattoria';
  perform(state, ui, env, 'goTo', 'ali:olio');
  assert.deepEqual(selectedIn(show(state, ui)), ['olio']);
  assert.match(speechOf(show(state, ui)), /<b>Olio d’oliva<\/b> 5 dosi\. Ne hai 0\./);
  assert.match(mainOf(show(state, ui)), /data-value="olio">Compra: 4 monete/);
});

test('the first tap on a product does not spend coins', () => {
  const state = placeWith('spesa');
  const ui = createUi();
  assert.match(mainOf(show(state, ui)), /disabled/);
  perform(state, ui, env, 'buy', 'olio');
  perform(state, ui, env, 'pick', 'olio');
  assert.deepEqual([state.coins, state.inv.olio, ui.itemId], [30, undefined, 'olio']);
  perform(state, ui, env, 'buy', 'olio');
  assert.deepEqual([state.coins, state.inv.olio], [26, 5]);
});

test('a double tap neither picks and buys nor buys twice, even when the loan gives the coins back', () => {
  const state = placeWith('spesa');
  const { act } = actingOn(state);
  act('pick', 'sale', 1000);
  act('buy', 'sale', 1100);
  assert.equal(state.inv.sale, undefined);
  act('buy', 'sale', 1300);
  act('buy', 'sale', 1400);
  assert.equal(state.inv.sale, 5);

  const poor = placeWith('spesa', { coins: 1, inv: { sale: 50 } });
  const slow = actingOn(poor);
  slow.act('pick', 'sale', 1000);
  const { coins } = poor;
  slow.act('buy', 'sale', 2000);
  assert.equal(poor.coins, coins);
  slow.act('buy', 'sale', 2100);
  assert.equal(poor.inv.sale, 55);
  slow.act('buy', 'sale', 2300);
  assert.equal(poor.inv.sale, 60);
});

test('with too few coins the price is off, the words are kind and the focus goes to the product', () => {
  const state = placeWith('spesa', { coins: 3 });
  const html = show(state, { shop: 'cas', itemId: 'pentola' });
  assert.match(mainOf(html), /disabled>Compra: 8 monete/);
  assert.match(speechOf(html), /Mancano 5 monete: cucina un piatto/);
  assert.deepEqual(controlAfterBox(controlsIn(html), { action: 'pick', value: 'pentola' }).dataset, { action: 'pick', value: 'pentola' });
  assert.match(speechOf(show(state, { itemId: 'olio' })), /Manca 1 moneta:/);
});

const shortOfCoins = (view, orders) => placeWith(view, { coins: 4, done: 3, inv: { padella: 1, olio: 1, sale: 1 }, orders });
const spaghettiForMarina = orderOf({ spaghetti: 1 }, { c: 'marina' });

test('a product too dear brings the hint for a dish in reach', () => {
  const state = shortOfCoins('spesa', [spaghettiForMarina, orderOf({ bruschetta: 1 }, { id: 2, seat: 1 })]);
  assert.match(speechOf(show(state, { shop: 'cas', itemId: 'pentola' })), /^<b>Nonna Regina<\/b> Pentola: mancano 4 monete\. Intanto fai la bruschetta per il Signor Ugo\.$/);
  assert.doesNotMatch(speechOf(show(state, { itemId: 'aglio' })), /Intanto/);
});

test('a product already in the pantry does not talk about coins, unless a customer lacks it', () => {
  const orders = [spaghettiForMarina, orderOf({ bruschetta: 1 }, { id: 2, seat: 1 })];
  const cardOf = (inv, waiting = orders) => {
    const html = show({ ...shortOfCoins('spesa', waiting), coins: 0, inv }, { itemId: 'olio' });
    assert.match(mainOf(html), / disabled>Compra/);
    return speechOf(html);
  };
  assert.doesNotMatch(cardOf({ olio: 1 }), /manca|Intanto/i);
  assert.match(cardOf({ olio: 1 }), /Ne hai 1\.$/);
  assert.match(cardOf({}), /mancano/i);
  assert.match(cardOf({ olio: 1 }, [orderOf({ bruschetta: 2 })]), /mancano/i);
});

test('an order too dear brings the hint for another customer, in the speech and in the box', () => {
  const state = shortOfCoins('trattoria', [spaghettiForMarina, orderOf({ insalata: 1 }, { id: 2, c: 'bruna', seat: 1 })]);
  const hint = 'Intanto fai l’insalata di pomodori per Bruna la fornaia.';
  const html = show(state, { orderId: 1, panel: 'order' });
  assert.equal(speechOf(html), `<b>Nonna Regina</b> Per Marina ti mancano 6 cose. ${hint}`);
  const box = html.slice(html.indexOf('role="dialog"'));
  assert.ok(box.includes(`<b>Nonna Regina</b> ${hint}`) && box.indexOf(hint) < box.indexOf('class="order"'));
  assert.doesNotMatch(show(state, { orderId: 2, panel: 'order' }), /Intanto/);
});

test('without a dish in reach the words stay the same', () => {
  const state = shortOfCoins('trattoria', [spaghettiForMarina, orderOf({ tagliatelle: 1 }, { id: 2, seat: 1 })]);
  assert.doesNotMatch(show(state, { orderId: 1, panel: 'order' }), /Intanto/);
  assert.match(speechOf(show({ ...state, view: 'spesa' }, { shop: 'cas', itemId: 'pentola' })), /^<b>Pentola<\/b> .*Mancano 4 monete: cucina un piatto e torna!$/);
});

test('an order the coins can pay gives no hint', () => {
  const state = placeWith('trattoria', { coins: 90, done: 3, orders: [spaghettiForMarina, orderOf({ insalata: 1 }, { id: 2, seat: 1 })] });
  assert.doesNotMatch(show(state, { orderId: 1, panel: 'order' }), /Intanto/);
});

test('the hint has the right article for every dish', () => {
  const dishes = Object.fromEntries(Object.keys(RECIPES).map((recipe) => {
    const orders = [orderOf({ [recipe]: 1 })];
    const state = placeWith('trattoria', { coins: 90, done: 7, got: { limone: 1 }, orders });
    return [recipe, suggestDish(state)];
  }));
  assert.deepEqual(Object.values(dishes).map((text) => text.replace(/^Intanto fai (.*) per il Signor Ugo\.$/, '$1')), [
    'gli spaghetti al pomodoro', 'la bruschetta', 'la frittata di zucchine', 'le tagliatelle al burro', 'la crostata di fragole', 'gli spaghetti al limone',
    'i biscotti delle feste', 'la frittata al basilico', 'la panzanella', 'la zuppa di zucchine', 'la pizza di Rocco', 'l’insalata di pomodori',
    'le polpette al sugo', 'il gelato alla fragola', 'le lasagne',
  ]);
});

test('the book shows Preso after buying', () => {
  const state = placeWith('spesa', { done: 3, coins: 100 });
  const ui = { ...createUi(), shop: 'lib' };
  perform(state, ui, env, 'pick', 'pizza');
  assert.match(mainOf(show(state, ui)), /Compra: 30 monete/);
  perform(state, ui, env, 'buy', 'pizza');
  assert.equal(state.coins, 70);
  assert.match(show(state, ui), /La pizza di Rocco, preso/);
  assert.match(mainOf(show(state, ui)), /disabled>Preso/);
  assert.match(show(state, { shop: 'ali' }), /Mozzarella, 3 monete/);
});

test('the bookshop says that more books come with Chef, until Chef', () => {
  const words = (done, itemId = null) => speechOf(show(placeWith('spesa', { done }), { shop: 'lib', itemId }));
  const chefSentence = / Altri libri quando diventi Chef\.$/;
  assert.match(words(3), chefSentence);
  assert.match(words(6), chefSentence);
  assert.doesNotMatch(words(7), /Altri libri/);
  assert.doesNotMatch(words(0), /Altri libri/);
  assert.doesNotMatch(words(3, 'pizza'), /Altri libri/);
  assert.doesNotMatch(speechOf(show(placeWith('spesa', { done: 3 }), { shop: 'ali' })), /Altri libri/);
});

test('in the city, where the pizza is already known, the bookshop opens and sells the other books', () => {
  const city = { ...env, start: { ...START, unlocked: ['pizza'] } };
  const pageAt = (done) => renderScreen(placeWith('spesa', { done, coins: 200 }), { ...createUi(), shop: 'lib' }, city);
  const booksAt = (done) => controlsIn(pageAt(done)).filter(({ dataset }) => dataset.action === 'pick').map(({ dataset }) => dataset.value);
  assert.deepEqual([3, 7].map(booksAt), [['polpette'], ['polpette', 'gelato', 'lasagne']]);
  assert.match(speechOf(pageAt(3)), /Altri libri quando diventi/);
});

test('a bought tool shows Preso', () => {
  const html = show(placeWith('spesa', { inv: { pentola: 1 } }), { shop: 'cas', itemId: 'pentola' });
  assert.match(html, /Pentola, preso/);
  assert.match(mainOf(html), /disabled>Preso/);
});

test('the bookshop is closed below Cuoco', () => {
  const state = placeWith('spesa');
  const ui = createUi();
  assert.match(show(state, ui), /Libreria, ancora chiusa/);
  perform(state, ui, env, 'shop', 'lib');
  assert.match(speechOf(show(state, ui)), /apre quando diventi Cuoco/i);
  assert.doesNotMatch(show(state, ui), /data-action="pick"/);
  assert.doesNotMatch(show(stateWith({ ...state, done: 3 }), ui), /chiusa|apre quando/i);
});

test('an open item names only open recipes', () => {
  const words = (changes, itemId) => speechOf(show(placeWith('dispensa', changes), { itemId }));
  assert.match(words({}, 'olio'), /Olio d’oliva.*Spaghetti al pomodoro, Bruschetta\./);
  assert.doesNotMatch(words({}, 'olio'), /Frittata|pizza/i);
  assert.match(words({ done: 3 }, 'olio'), /Frittata di zucchine/);
  assert.match(words({}, 'mozzarella'), /Per ora non serve/);
  assert.match(words({ got: { pizza: 1 } }, 'mozzarella'), /Serve per: /);
});

test('the pantry shows everything and an empty one gets a word from Nonna Regina', () => {
  const html = show(placeWith('dispensa'));
  assert.equal(countOf(html, /data-action="look"/g), Object.keys({ ...ITEMS, ...PLANTS }).length);
  assert.match(speechOf(html), /Nonna Regina.*La dispensa è vuota!/);
  const stocked = show(placeWith('dispensa', { inv: { olio: 5 }, crop: { pomodori: 4 } }));
  assert.match(stocked, /Olio d’oliva: 5"/);
  assert.match(stocked, /Pomodori: 4"/);
  assert.doesNotMatch(stocked, /vuota/);
});

test('the pantry names the dish a table waits for, also when its season is over', () => {
  const words = (order) => speechOf(show(placeWith('dispensa', { orders: [order] }), { itemId: 'zucchero' }));
  assert.match(words(orderOf({ biscotti: 1 })), /Serve per: Biscotti delle feste\./);
  assert.match(words(orderOf({ biscotti: 1, spaghetti: 1 }, { done: ['biscotti'] })), /Per ora non serve/);
});

test('only the places with the bubble above the drawing are marked', () => {
  const marked = (place) => frame({ place, title: 'Luogo', scene: '' }).includes('data-bubble="above"');
  for (const place of ['trattoria', 'servizio', 'cucina', 'orto', 'spesa', 'dispensa', 'collezione']) assert.equal(marked(place), true, place);
  for (const place of ['title', 'crea', 'armadio']) assert.equal(marked(place), false, place);
});

const TABS = ['piatti', 'clienti', 'ricordi', 'ricettario'];
const cardsOf = (html) => [...html.matchAll(/role="img" aria-label="([^"]*)"/g)].map(([, label]) => label);
const pageButtonsOf = (html) => controlsIn(html).filter(({ dataset }) => dataset.action === 'page').map(({ dataset }) => dataset.value);
const album = (changes, ui) => show(placeWith('collezione', changes), ui);
const allCards = (changes, albumTab) => albumPages(placeWith('collezione', changes), albumTab, env).flat().map(({ label }) => label);

test('pizza is secret until owned', () => {
  for (const tab of ['piatti', 'ricettario']) {
    assert.doesNotMatch(allCards({ done: 99 }, tab).join(), /pizza|Rocco/i);
    assert.match(allCards({ got: { pizza: 1 } }, tab).join(), /Pizza di Rocco/);
  }
  assert.match(allCards({}, 'ricettario').join(), /Ricetta segreta\. La racconta un libro/);
  assert.match(allCards({ done: 99 }, 'piatti').join(), /Ricetta segreta/);
  assert.match(allCards({ got: { pizza: 1 } }, 'ricettario').join(), /La ricetta di Rocco/);
});

test('the album never names a closed recipe or its book', () => {
  const wordsOfTabs = (changes) => ['piatti', 'ricettario'].map((tab) => allCards(changes, tab).join());
  for (const [id, { name, note }] of Object.entries(BOOKS)) {
    const got = Object.fromEntries(Object.keys(BOOKS).filter((other) => other !== id).map((other) => [other, 1]));
    for (const words of wordsOfTabs({ done: 99, got })) [name, note, RECIPES[id].name].forEach((secret) => assert.ok(!words.includes(secret), secret));
    const [dishes, book] = wordsOfTabs({ got: { [id]: 1 } });
    assert.ok(dishes.includes(RECIPES[id].name) && book.includes(RECIPES[id].name) && book.includes(note), id);
  }
  assert.equal(wordsOfTabs({ done: 99 })[1].match(/Ricetta segreta\. La racconta un libro: cercalo in libreria\./g).length, 4);
});

test('a closed dish of another season says when it comes', () => {
  const labels = allCards({ done: 99 }, 'piatti').join();
  assert.match(labels, /Ricetta d’inverno/);
  assert.match(labels, /Ricetta di primavera/);
});

test('Ugo tells his story at the third visit, not the second', () => {
  const [strange, second, third] = [0, 2, 3].map((ugo) => cardsOf(album({ visits: { ugo } }, { albumTab: 'clienti' }))[0]);
  assert.match(strange, /Non ancora conosciuto/);
  assert.match(second, /Signor Ugo\. 2 visite\. Ancora 1 visita/);
  assert.doesNotMatch(second, /postino/);
  assert.match(third, /postino/);
});

test('keepsakes list customer, dish and portions', () => {
  const got = { spaghetti5: 'ugo', bruschetta15: 'kiwi' };
  const html = album({ got }, { albumTab: 'ricordi' });
  assert.deepEqual(cardsOf(html), ['Spaghetti al pomodoro, 5 porzioni: dono di Signor Ugo', `Bruschetta, 15 porzioni: dono di ${CUSTOMERS.kiwi.name}`]);
});

test('gifts, unlocks and damaged entries are no keepsakes', () => {
  const got = { pizza: 1, stagione: 1, spaghetti5: 'nobody', spaghetti15: 1, spaghetti50: 'toString', spaghetti7: 'ugo', soup5: 'ugo', bruschetta5: null };
  assert.deepEqual(allCards({ got }, 'ricordi'), []);
});

test('an empty keepsake page has a sentence', () => {
  const html = album({}, { albumTab: 'ricordi' });
  assert.match(html, /Ancora nessun/);
  assert.deepEqual([cardsOf(html), pageButtonsOf(html)], [[], []]);
  assert.doesNotMatch(album({ got: { spaghetti5: 'ugo' } }, { albumTab: 'ricordi' }), /Ancora nessun/);
});

test('the last page has no next button', () => {
  for (const landscape of [false, true]) {
    for (const albumTab of TABS) {
      const state = placeWith('collezione', { got: { spaghetti5: 'ugo' } });
      const last = albumPages(state, albumTab, env, landscape).length - 1;
      for (let albumPage = 0; albumPage <= last; albumPage++) {
        assert.deepEqual(pageButtonsOf(show(state, { landscape, albumTab, albumPage })), [...(albumPage > 0 ? ['previous'] : []), ...(albumPage < last ? ['next'] : [])]);
      }
    }
  }
});

test('the pages of a tab show every card once, in both shapes', () => {
  const state = placeWith('collezione');
  const counts = { piatti: 15, clienti: 5, ricettario: 15 };
  for (const [albumTab, count] of Object.entries(counts)) {
    for (const landscape of [false, true]) {
      const labels = albumPages(state, albumTab, env, landscape).flatMap((_, albumPage) => cardsOf(show(state, { landscape, albumTab, albumPage })));
      assert.deepEqual(labels, albumPages(state, albumTab, env).flat().map(({ label }) => label));
      assert.equal(labels.length, count);
    }
  }
  assert.ok(albumPages(state, 'piatti', env, true).length > albumPages(state, 'piatti', env).length);
});

test('a short portrait screen has the pages of the wide one, with bigger letters', () => {
  const state = placeWith('collezione');
  const [short, wide] = [{ albumDrawing: 'short' }, { landscape: true, albumDrawing: 'short' }].map((ui) => show(state, ui));
  assert.deepEqual(cardsOf(short), cardsOf(wide));
  assert.match(short, /font-size="22\.4"/);
  assert.doesNotMatch(wide, /font-size="22\.4"/);
});

test('turning the phone on the last wide page shows the last tall page, and going back works from there', () => {
  const state = placeWith('collezione');
  const ui = { ...createUi(), albumTab: 'piatti', albumPage: 3, landscape: false };
  assert.match(speechOf(show(state, ui)), /Pagina\u00a03\u00a0di\u00a03/);
  perform(state, ui, env, 'page', 'previous');
  assert.equal(ui.albumPage, 1);
});

test('a double tap on Avanti turns one page', () => {
  const state = placeWith('collezione');
  const { act, ui } = actingOn(state);
  act('tab', 'ricettario', 1000);
  ui.landscape = true;
  act('page', 'next', 1300);
  act('page', 'next', 1400);
  assert.equal(ui.albumPage, 1);
  act('page', 'next', 1600);
  assert.equal(ui.albumPage, 2);
});

test('pages outside the book and unknown tabs change nothing', () => {
  const state = placeWith('collezione');
  const ui = createUi();
  perform(state, ui, env, 'page', 'previous');
  perform(state, ui, env, 'page', 'far');
  perform(state, ui, env, 'tab', 'toString');
  assert.deepEqual(selectedIn(show(state, ui)), ['piatti']);
  assert.match(speechOf(show(state, ui)), /Pagina\u00a01/);
});

test('the focus goes to the other button when Avanti or Indietro goes away', () => {
  const state = placeWith('collezione');
  const ui = createUi();
  assert.deepEqual(focusAfter(state, ui, 'page', 'next', {}), { action: 'page', value: 'previous' });
  assert.deepEqual(focusAfter(state, ui, 'page', 'previous', {}), { action: 'page', value: 'next' });
});

test('a new tab starts from its first page and coming back starts from the first tab', () => {
  const state = placeWith('collezione');
  const ui = createUi();
  perform(state, ui, env, 'page', 'next');
  perform(state, ui, env, 'tab', 'clienti');
  assert.deepEqual(selectedIn(show(state, ui)), ['clienti']);
  assert.equal(ui.albumPage, 0);
  perform(state, ui, env, 'page', 'next');
  perform(state, ui, env, 'home', '');
  assert.equal(state.view, 'trattoria');
  perform(state, ui, env, 'go', 'collezione');
  assert.deepEqual([selectedIn(show(state, ui)), ui.albumPage], [['piatti'], 0]);
});

test('a closed page of the recipe book says how many dishes are missing', () => {
  const [first, second] = allCards({ done: 2 }, 'ricettario');
  assert.match(first, /Il pane della domenica/);
  assert.match(second, /Ancora 1 piatto e si apre!/);
  assert.match(allCards({}, 'ricettario')[1], /Ancora 3 piatti e si apre!/);
});

test('a dish shows its stars and the portions to the next one', () => {
  const [spaghetti, bruschetta] = allCards({ made: { spaghetti: 52, bruschetta: 1 } }, 'piatti');
  assert.match(spaghetti, /3 stelle\. 52 porzioni$/);
  assert.match(bruschetta, /0 stelle\. 1 porzione su 5 per la prossima/);
});
