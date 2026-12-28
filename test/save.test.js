import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, createState, createStore, readState } from '../site/save.js';
import {
  START, buy, fillOrders, isRecipeOpen, lendCoins, missingFor, nextStep, priceOf, shopStock, startCooking, tapStep, tendPlant,
} from '../site/rules.js';
import { loadOldGame } from './old-game.js';

const plain = (value) => JSON.parse(JSON.stringify(value));
const read = (saved) => readState(JSON.stringify(saved));
const memoryStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};
const order = (changes = {}) => ({ id: 1, t: 1, c: 'ugo', items: { spaghetti: 1 }, done: [], tip: 0, ...changes });

function playOldGame(tables) {
  const old = loadOldGame({ random: () => 0.4 });
  old.act('start');
  old.act('look', '2', 'style');
  old.getState().name = 'Mara';
  const everything = Object.fromEntries(Object.keys(old.ITEMS).map((id) => [id, 100]));
  Object.assign(old.getState(), { inv: everything, crop: Object.fromEntries(Object.keys(old.PLANTS).map((id) => [id, 500])) });
  while (old.getState().served < tables) {
    const { id, items } = old.getState().orders[0];
    for (const recipeId of Object.keys(items)) {
      old.act('cook', `${id}:${recipeId}`);
      for (const [, , count] of old.R[recipeId].steps) {
        for (let tap = 0; tap < count; tap++) old.act('tap');
        old.act('next');
      }
    }
    old.act('go', 'trattoria');
  }
  return old;
}

test('a new game has the fields and values of the old one', () => {
  assert.equal(SAVE_KEY, 'rosmarino-v1');
  assert.deepEqual(createState(), plain(loadOldGame().getState()));
});

test('a game saved by the old version opens equal', () => {
  const old = playOldGame(6);
  const saved = JSON.parse(old.storage.getItem(SAVE_KEY));
  const state = createStore(old.storage).load();
  for (const field of ['coins', 'inv', 'crop', 'made', 'got', 'visits', 'tro', 'look', 'name', 'served', 'done', 'stains', 'seq', 'pots']) {
    assert.deepEqual(state[field], saved[field], field);
  }
  assert.equal(state.served, 6);
  assert.equal(state.name, 'Mara');
  assert.equal(state.look.style, 2);
  assert.ok(Object.keys(state.got).length > 1 && Object.keys(state.tro).length > 1);
  assert.deepEqual(state.orders, saved.orders.map((entry, seat) => ({ ...entry, seat })));
  assert.deepEqual([state.view, state.step, state.n, state.bill], ['title', 0, 0, null]);
});

test('a game saved by the published version keeps every value and owns only the pizza', () => {
  const published = {
    view: 'trattoria', name: 'Mara', look: { skin: 1, style: 2, hair: 1, top: 0, tc: 1, bot: 0, bc: 4, hat: 1, hc: 8, ap: 0 }, coins: 73,
    inv: {
      pentola: 1, padella: 1, scolapasta: 1, spaghetti: 0, olio: 5, sale: 2, aglio: 0, farina: 0, lievito: 0, mozzarella: 0,
      teglia: 1, mattarello: 1, burro: 0, zucchero: 0, uova: 0,
    },
    pots: [{ s: 0 }, { s: 1 }, { s: 0 }, { s: 1 }, { s: 0 }], crop: { pomodori: 0, basilico: 1 }, rec: 'biscotti', won: 0, v2: 1,
    orders: [
      { id: 10, t: 4, c: 'kiwi', items: { bruschetta: 2, tagliatelle: 2 }, done: [], tip: 0, seat: 1 },
      { id: 11, t: 5, c: 'ugo', items: { pizza: 2 }, done: [], tip: 0, seat: 2 },
      { id: 12, t: 6, c: 'polpetta', items: { tagliatelle: 2 }, done: [], tip: 0, seat: 0 },
    ],
    seq: 12, served: 7, made: { spaghetti: 1, insalata: 5, pizza: 2, biscotti: 1 }, got: { stagione: 1, pizza: 1, limone: 1, insalata5: 'polpetta' },
    visits: { ugo: 1, bruna: 2, marina: 2, kiwi: 1, polpetta: 1 }, qty: 1, oid: 8, bill: null, tro: { c1: 1, p1: 1, fast: 1 },
    t0: 1798000013000, flash: 1, snail: 0, done: 9, stains: 3, step: 0, n: 0,
  };
  const state = read(published);
  assert.deepEqual(plain(state), { ...published, view: 'title' });
  const env = { random: () => 0.4, month: () => 5, now: () => 0, start: START };
  assert.deepEqual(['pizza', 'polpette', 'gelato', 'lasagne'].map((id) => isRecipeOpen(state, id, env)), [true, false, false, false]);
  assert.deepEqual(['carne', 'latte'].filter((id) => shopStock(state, 'ali', env).includes(id)), []);
});

test('a v2:0 save multiplies tomatoes by 4 and strawberries by 6', () => {
  const crop = { pomodori: 2, fragole: 3, basilico: 5 };
  for (const saved of [{ v2: 0, crop }, { crop }]) {
    const state = read(saved);
    assert.deepEqual(state.crop, { pomodori: 8, fragole: 18, basilico: 5 });
    assert.equal(state.v2, 1);
    assert.deepEqual(read(state).crop, state.crop);
  }
  assert.deepEqual(read({ v2: 1, crop }).crop, crop);
});

test('broken text gives a new game', () => {
  for (const text of ['{', 'null', '[]', '', '"ciao"', '7', null, undefined]) {
    assert.deepEqual(readState(text), createState(), String(text));
  }
});

test('one broken field does not lose the rest', () => {
  const state = read({ v2: 1, coins: 'x', made: { verde: 3, limone: -1, crostata: 'due' }, name: 7, done: -4, served: 8, rec: 'sushi' });
  assert.equal(state.coins, 30);
  assert.deepEqual(state.made, { verde: 3 });
  assert.deepEqual([state.name, state.done, state.served, state.rec], ['', 3, 8, 'spaghetti']);
});

test('infinite numbers and wrong containers go back to the start', () => {
  const state = readState('{"v2":1,"coins":1e999,"inv":[1],"crop":null,"made":"x","got":3,"visits":[],"tro":false,"orders":{},"pots":"x","look":[]}');
  assert.deepEqual(state, createState());
});

test('looks outside the lists are replaced one by one', () => {
  const state = read({ v2: 1, look: { skin: 9, style: 3, hair: -1, top: '1', tc: 1.5, bot: 2, extra: 4 } });
  assert.deepEqual(state.look, { ...createState().look, style: 3, bot: 2, extra: 4 });
});

test('pots are five, each with a stage from 0 to 3', () => {
  const stages = (pots) => read({ v2: 1, pots }).pots.map((pot) => pot.s);
  assert.deepEqual(stages([{ s: 2 }, null, { s: 9 }]), [2, 0, 0, 0, 0]);
  assert.deepEqual(stages([{ s: 3 }, { s: 1 }, { s: 1 }, { s: 1 }, { s: 1 }, { s: 1 }]), [3, 1, 1, 1, 1]);
});

test('orders with unknown recipes or customers are removed', () => {
  const state = read({
    v2: 1,
    orders: [
      order({ id: 1, items: { sushi: 1 } }),
      order({ id: 2, c: 'rocco' }),
      order({ id: 3, items: {} }),
      order({ id: 4, c: 'toString' }),
      null,
      order({ id: 5, done: ['spaghetti'] }),
      order({ id: 6, items: { bruschetta: -2, verde: 2 }, done: 'x', tip: -1 }),
    ],
  });
  assert.deepEqual(state.orders, [order({ id: 6, items: { bruschetta: 1, verde: 2 }, seat: 0 })]);
  assert.equal(state.seq, 6);
});

test('every order gets its own seat', () => {
  const seats = (orders) => read({ v2: 1, orders }).orders.map((entry) => [entry.id, entry.seat]);
  assert.deepEqual(seats([order({ id: 1 }), order({ id: 2, seat: 0 }), order({ id: 3, seat: 0 })]), [[1, 1], [2, 0], [3, 2]]);
  assert.deepEqual(seats([1, 2, 3, 4].map((id) => order({ id, seat: 9 }))), [[1, 0], [2, 1], [3, 2]]);
});

test('unknown fields are kept', () => {
  const state = read({ v2: 1, city: { chapter: 2 }, got: { pizza: 1, spaghetti5: 'ugo' }, orders: [order({ note: 'x', seat: 2 })] });
  assert.deepEqual(state.city, { chapter: 2 });
  assert.deepEqual(state.got, { pizza: 1, spaghetti5: 'ugo' });
  assert.equal(state.orders[0].note, 'x');
  assert.equal(state.orders[0].seat, 2);
});

test('a state read again is unchanged', () => {
  const state = createState();
  state.done = 8;
  fillOrders(state, { random: () => 0.3, now: () => 0, month: () => 0, start: START });
  assert.deepEqual(readState(JSON.stringify(state)), state);
  const old = createStore(playOldGame(3).storage).load();
  assert.deepEqual(readState(JSON.stringify(old)), old);
});

test('a saved game comes back from the store', () => {
  const store = createStore(memoryStorage());
  assert.deepEqual(store.load(), createState());
  const state = { ...createState(), coins: 41, name: 'Mara' };
  assert.equal(store.save(state), true);
  assert.deepEqual(store.load(), state);
});

test('a blocked storage still plays', () => {
  const refuse = () => { throw new Error('blocked'); };
  for (const storage of [{ getItem: refuse, setItem: refuse }, undefined, null]) {
    const store = createStore(storage);
    assert.deepEqual(store.load(), createState());
    assert.equal(store.save(createState()), false);
  }
});

const testEnv = { random: () => 0.4, now: () => 1000, month: () => 0, start: START };

function obtain(state, { id, kind, need, place }) {
  const stock = kind === 'crop' ? state.crop : state.inv;
  for (let round = 0; (stock[id] || 0) < need; round++) {
    assert.ok(round < 40, `cannot get ${id}`);
    if (kind === 'crop') {
      assert.ok(tendPlant(state, id), `${id} is locked`);
    } else {
      assert.ok(shopStock(state, place, testEnv).includes(id), `${id} not on sale`);
      assert.equal(buy(state, id, testEnv), true, `cannot buy ${id}`);
    }
  }
}

function serveOneTable(state) {
  const served = state.served;
  fillOrders(state, testEnv);
  const [table] = state.orders;
  for (const [recipeId, qty] of Object.entries(table.items)) {
    if (table.done.includes(recipeId)) continue;
    lendCoins(state);
    state.coins = Math.max(state.coins, priceOf(state, recipeId, qty));
    for (const missing of missingFor(state, recipeId, qty)) obtain(state, missing);
    assert.equal(startCooking(state, table.id, recipeId, testEnv), true);
    let result = null;
    while (!result?.finished) {
      while (tapStep(state));
      result = nextStep(state, testEnv);
      assert.ok(result);
    }
  }
  assert.equal(state.served, served + 1);
}

test('a broken done is rebuilt from the portions made', () => {
  const orders = ['vellutata', 'frittata', 'crostata'].map((id, seat) => order({ id: seat + 1, seat, items: { [id]: 1 } }));
  for (const done of ['x', -1, 2.5, null, undefined]) {
    const state = read({ v2: 1, done, made: { spaghetti: 20, frittata: 20 }, orders });
    assert.equal(state.done, 40, String(done));
    assert.equal(state.orders.length, 3);
    serveOneTable(state);
  }
  assert.equal(read({ v2: 1, done: 4, made: { spaghetti: 20 } }).done, 4);
});

test('before the first dish an order needing a locked plant is dropped', () => {
  for (const items of [{ vellutata: 1 }, { crostata: 1 }, { spaghetti: 1, frittata: 1 }, { limone: 1 }]) {
    const state = read({ v2: 1, done: 'x', coins: 0, seq: 1, orders: [order({ items })] });
    assert.deepEqual(state.orders, [], Object.keys(items).join());
    serveOneTable(state);
  }
  const kept = read({ v2: 1, orders: [order({ items: { vellutata: 1 } }), order({ id: 2 })] });
  assert.deepEqual(kept.orders.map((entry) => entry.id), [2]);
  serveOneTable(kept);
});

test('only the order quantities of the game are kept', () => {
  for (const qty of [1000000, 3, 0, 1.5, '2']) {
    const state = read({ v2: 1, orders: [order({ items: { spaghetti: qty } })] });
    assert.deepEqual(state.orders[0].items, { spaghetti: 1 }, String(qty));
    serveOneTable(state);
  }
  assert.deepEqual(read({ v2: 1, orders: [order({ items: { spaghetti: 2 } })] }).orders[0].items, { spaghetti: 2 });
});

test('a fractional tool or crop count is dropped and can be got again', () => {
  const state = read({
    v2: 1, coins: 0, inv: { padella: 0.5, pentola: 1, olio: -2 }, crop: { pomodori: 0.5, basilico: 3 }, orders: [order()],
  });
  assert.deepEqual([state.inv, state.crop], [{ pentola: 1 }, { basilico: 3 }]);
  serveOneTable(state);
  assert.equal(state.inv.padella, 1);
});

test('repeated dishes, repeated ids and huge serials are repaired', () => {
  const partial = order({ items: { bruschetta: 1, spaghetti: 1 }, done: ['bruschetta', 'bruschetta'] });
  assert.deepEqual(read({ v2: 1, done: 1, orders: [partial] }).orders[0].done, ['bruschetta']);

  const twins = read({ v2: 1, done: 1, seq: 1e300, orders: [order({ id: 4 }), order({ id: 4 }), order({ id: 1e300 })] });
  assert.deepEqual([twins.orders.map((entry) => entry.id), twins.seq], [[4], 4]);
  fillOrders(twins, testEnv);
  assert.deepEqual(twins.orders.map((entry) => entry.id), [4, 5, 6]);
});

test('every damaged number falls back to its value in a new game', () => {
  const fields = ['coins', 'served', 'done', 'seq', 'won', 'qty', 'oid', 't0', 'flash', 'snail', 'stains'];
  const initial = createState();
  for (const value of ['x', -1, null, {}]) {
    const state = read({ v2: 1, ...Object.fromEntries(fields.map((field) => [field, value])) });
    for (const field of fields) assert.equal(state[field], initial[field], `${field}: ${JSON.stringify(value)}`);
  }
});
