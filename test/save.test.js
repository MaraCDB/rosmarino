import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY, createState, createStore, readState } from '../site/save.js';
import { fillOrders, START } from '../site/rules.js';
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
  assert.deepEqual([state.name, state.done, state.served, state.rec], ['', 0, 8, 'spaghetti']);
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
