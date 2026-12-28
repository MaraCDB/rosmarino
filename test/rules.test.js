import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS, CUSTOMERS, PLANTS, RECIPES, TROPHIES } from '../site/data.js';
import {
  START, awardTrophies, buy, canFinishOrder, canPayOrder, fillOrders, findDishInReach, isMissing, isPlantOpen, isRecipeOpen, leaveKitchen, lendCoins, level,
  missingFor, nextStep, priceOf, shopStock, skipOrder, startCooking, starsFor, tapStep, tendPlant,
} from '../site/rules.js';
import { loadOldGame } from './old-game.js';

const WINTER = 0;
const SPRING = 2;
const SUMMER = 5;
const AUTUMN = 8;

function seededRandom(seed) {
  let current = seed;
  return () => {
    current = (current * 48271) % 2147483647;
    return current / 2147483647;
  };
}

function createEnv({ random = seededRandom(7), month = WINTER, clock = { time: 1000 }, start = START } = {}) {
  return { random, now: () => clock.time, month: () => month, start };
}

const freshState = (changes = {}) => Object.assign(structuredClone(loadOldGame().getState()), changes);
const plain = (value) => JSON.parse(JSON.stringify(value));
const order = (items, changes = {}) => ({ id: 1, t: 1, c: 'ugo', items, done: [], tip: 0, seat: 0, ...changes });
const leaveSaladOut = (context) => {
  const { insalata } = RECIPES;
  delete RECIPES.insalata;
  context.after(() => { RECIPES.insalata = insalata; });
};
const stocked = (recipeId, qty) => {
  const inventory = { inv: {}, crop: {} };
  for (const id of RECIPES[recipeId].need) inventory.inv[id] = qty;
  for (const [id, perPortion] of Object.entries(RECIPES[recipeId].crop)) inventory.crop[id] = perPortion * qty;
  return inventory;
};

function cookAll(state, env) {
  let result = null;
  while (!result?.finished) {
    while (tapStep(state));
    result = nextStep(state, env);
    assert.ok(result);
  }
  return result;
}

function serveDish(state, recipeId, env, qty = 1, customer = 'ugo') {
  state.orders = [order({ [recipeId]: qty }, { c: customer })];
  const { inv, crop } = stocked(recipeId, qty);
  Object.assign(state.inv, inv);
  Object.assign(state.crop, crop);
  assert.equal(startCooking(state, 1, recipeId, env), true);
  return cookAll(state, env);
}

function cookOld(old, orderId, recipeId) {
  old.act('cook', `${orderId}:${recipeId}`);
  for (const [, , count] of old.R[recipeId].steps) {
    for (let tap = 0; tap < count; tap++) old.act('tap');
    old.act('next');
  }
}

const comparable = (state) => plain({
  coins: state.coins, inv: state.inv, crop: state.crop, made: state.made,
  done: state.done, served: state.served, stains: state.stains, seq: state.seq,
});

test('first order is one spaghetti for Ugo', () => {
  const state = freshState();
  const env = createEnv();
  fillOrders(state, env);
  assert.deepEqual(state.orders, [{ id: 1, t: 1, c: 'ugo', items: { spaghetti: 1 }, done: [], tip: 0, seat: 0 }]);

  state.done = 1;
  fillOrders(state, env);
  assert.deepEqual(state.orders.map((entry) => entry.seat), [0, 1, 2]);
  assert.equal(new Set(state.orders.map((entry) => entry.c)).size, 3);
});

test('a new customer takes the free seat and is nobody already in the room', () => {
  const env = createEnv();
  const state = freshState({ done: 10 });
  fillOrders(state, env);
  for (let round = 0; round < 200; round++) {
    const leaving = state.orders[round % 3];
    assert.equal(skipOrder(state, leaving.id), true);
    fillOrders(state, env);
    assert.equal(state.orders.at(-1).seat, leaving.seat);
    assert.equal(new Set(state.orders.map((entry) => entry.c)).size, 3);
    assert.equal(state.orders.at(-1).t, 1 + ((state.seq - 1) % 6));
  }
});

test('whoever has just left is seated again when nobody else is free', (context) => {
  const { bruna, polpetta } = CUSTOMERS;
  context.after(() => Object.assign(CUSTOMERS, { bruna, polpetta }));
  delete CUSTOMERS.bruna;
  delete CUSTOMERS.polpetta;
  const state = freshState({ done: 1, seq: 1 });
  fillOrders(state, createEnv(), 'ugo');
  assert.deepEqual(state.orders.map(({ c }) => c).toSorted(), ['kiwi', 'marina', 'ugo']);
  assert.equal(state.orders[2].c, 'ugo');
});

test('env.start decides the first recipe', () => {
  const state = freshState();
  fillOrders(state, createEnv({ start: { firstRecipe: 'pizza', unlocked: ['pizza'], teacher: 'rocco' } }));
  assert.deepEqual(state.orders[0].items, { pizza: 1 });
  assert.deepEqual(START, { firstRecipe: 'spaghetti', unlocked: [], teacher: 'regina' });
});

test('levels change at 3 and 7 portions', () => {
  assert.deepEqual([0, 2, 3, 6, 7, 100].map((done) => level(freshState({ done }))), [1, 1, 2, 2, 3, 3]);
});

test('stars arrive at 5, 15 and 50', () => {
  const stars = [0, 4, 5, 14, 15, 49, 50].map((made) => starsFor(freshState({ made: { verde: made } }), 'verde'));
  assert.deepEqual(stars, [0, 0, 1, 1, 2, 2, 3]);
});

test('spaghetti dinner pays like the old game', (context) => {
  leaveSaladOut(context);
  const old = loadOldGame({ random: () => 0.4, month: WINTER });
  const state = freshState();
  const env = createEnv({ random: () => 0.4 });
  old.act('start');
  fillOrders(state, env);

  for (const id of RECIPES.spaghetti.need) {
    old.act('buy', id);
    assert.equal(buy(state, id, env), true, id);
  }
  for (const plantId of Object.keys(RECIPES.spaghetti.crop)) {
    for (let tap = 0; tap < 8; tap++) {
      old.act('pot', String(Object.keys(PLANTS).indexOf(plantId)));
      tendPlant(state, plantId);
    }
  }
  cookOld(old, 1, 'spaghetti');
  assert.equal(startCooking(state, 1, 'spaghetti', env), true);
  const { bill, splash } = cookAll(state, env);

  assert.equal(splash, false);
  assert.deepEqual(comparable(state), { ...comparable(old.getState()), seq: 1 });
  assert.deepEqual([bill.pay, bill.tip], [old.getState().bill.pay, old.getState().bill.tip]);
  assert.deepEqual([bill.pay, bill.tip, state.coins, state.stains], [14, 2, 18, 1]);
});

test('sixty tables in a row count like the old game', (context) => {
  leaveSaladOut(context);
  const old = loadOldGame({ random: seededRandom(11), month: WINTER });
  const state = freshState();
  const env = createEnv({ random: seededRandom(11) });
  old.act('start');
  const stock = Object.fromEntries(Object.values(RECIPES).flatMap((recipe) => recipe.need).map((id) => [id, 1000]));
  const garden = Object.fromEntries(Object.keys(PLANTS).map((id) => [id, 5000]));
  Object.assign(old.getState(), { inv: { ...stock }, crop: { ...garden } });
  Object.assign(state, { inv: { ...stock }, crop: { ...garden } });
  fillOrders(state, env);

  for (let table = 0; table < 60; table++) {
    const next = state.orders[0];
    assert.deepEqual(plain(old.getState().orders[0].items), next.items);
    let result;
    for (const recipeId of Object.keys(next.items)) {
      cookOld(old, next.id, recipeId);
      assert.equal(startCooking(state, next.id, recipeId, env), true);
      result = cookAll(state, env);
    }
    const oldBill = old.getState().bill;
    assert.deepEqual([result.bill.pay, result.bill.tip, result.bill.gifts.length], [oldBill.pay, oldBill.tip, oldBill.gifts.length]);
    fillOrders(state, env);
    old.act('go', 'trattoria');
  }

  assert.deepEqual(comparable(state), comparable(old.getState()));
  assert.ok(Object.values(state.made).some((portions) => portions >= 15));
});

test('second table gives the season recipe, fourth gives lemon, fifth gives 3 of a pantry item', () => {
  const state = freshState();
  const env = createEnv({ month: SPRING });
  const gifts = [1, 2, 3, 4, 5].map(() => serveDish(state, 'bruschetta', env).bill.gifts);
  assert.deepEqual(gifts[0], []);
  assert.deepEqual(gifts[1], [{ type: 'season', recipe: 'verde' }]);
  assert.deepEqual(gifts[2], []);
  assert.deepEqual(gifts[3], [{ type: 'lemon', recipe: 'limone' }]);
  assert.deepEqual(gifts[4], [{ type: 'pantry', item: 'olio' }, { type: 'star', recipe: 'bruschetta', stars: 1, coins: 5 }]);
  assert.equal(state.inv.olio, 3);
  assert.equal(state.got.bruschetta5, 'ugo');
});

test('the pantry gift walks the whole pool and starts again', () => {
  const state = freshState({ got: { stagione: 1, limone: 1 } });
  const env = createEnv();
  const items = [];
  for (let turn = 1; turn <= 9; turn++) {
    state.served = turn * 5 - 1;
    items.push(serveDish(state, 'bruschetta', env).bill.gifts.find((gift) => gift.type === 'pantry').item);
  }
  assert.deepEqual(items, ['olio', 'sale', 'aglio', 'pane', 'uova', 'farina', 'burro', 'spaghetti', 'olio']);
});

test('soup is not ordered while courgettes are locked', () => {
  const ordered = (done) => {
    const state = freshState({ done, seq: 1, got: { stagione: 1 } });
    const env = createEnv({ month: AUTUMN + 2 });
    const recipes = new Set();
    for (let round = 0; round < 200; round++) {
      state.orders = [];
      fillOrders(state, env);
      state.orders.flatMap((entry) => Object.keys(entry.items)).forEach((id) => recipes.add(id));
    }
    return recipes;
  };
  assert.equal(ordered(2).has('vellutata'), false);
  assert.equal(ordered(3).has('vellutata'), true);
});

test('seasonal, gift and level recipes open only when earned', () => {
  const env = createEnv({ month: SUMMER });
  assert.equal(isRecipeOpen(freshState(), 'panzanella', env), false);
  assert.equal(isRecipeOpen(freshState({ got: { stagione: 1 } }), 'panzanella', env), true);
  assert.equal(isRecipeOpen(freshState({ got: { stagione: 1 } }), 'biscotti', env), false);
  assert.equal(isRecipeOpen(freshState(), 'limone', env), false);
  assert.equal(isRecipeOpen(freshState({ got: { limone: 1 } }), 'limone', env), true);
  assert.equal(isRecipeOpen(freshState({ done: 6 }), 'crostata', env), false);
  assert.equal(isRecipeOpen(freshState({ done: 7 }), 'crostata', env), true);
  assert.equal(isRecipeOpen(freshState(), 'pizza', env), false);
  assert.equal(isRecipeOpen(freshState({ got: { pizza: 1 } }), 'pizza', env), true);
  assert.equal(isRecipeOpen(freshState(), 'pizza', createEnv({ start: { ...START, unlocked: ['pizza'] } })), true);
});

test('plants open by level and lemon by gift', () => {
  const open = (changes) => Object.keys(PLANTS).filter((id) => isPlantOpen(freshState(changes), id));
  assert.deepEqual(open({}), ['basilico', 'pomodori']);
  assert.deepEqual(open({ done: 3 }), ['basilico', 'pomodori', 'zucchine']);
  assert.deepEqual(open({ done: 7, got: { limone: 1 } }), Object.keys(PLANTS));
});

test('tending a plant takes three taps and the fourth harvests its yield', () => {
  const state = freshState();
  const results = [1, 2, 3, 4].map(() => tendPlant(state, 'pomodori'));
  assert.deepEqual(results, [1, 2, 3].map((stage) => ({ stage, harvested: 0 })).concat({ stage: 0, harvested: 4 }));
  assert.deepEqual(state.crop, { pomodori: 4 });
  assert.equal(state.pots[1].s, 0);
  assert.equal(tendPlant(state, 'fragole'), null);
  assert.equal(tendPlant(state, 'limoni'), null);
  assert.equal(tendPlant(state, 'menta'), null);
});

test('every plant grows in its own plot', () => {
  const state = freshState({ done: 7, got: { limone: 1 } });
  Object.keys(PLANTS).forEach((plantId, index) => {
    tendPlant(state, plantId);
    assert.deepEqual(state.pots.map((pot) => pot.s), state.pots.map((_, plot) => (plot <= index ? 1 : 0)), plantId);
  });
});

test('any tool count means owned, the same everywhere', () => {
  const state = freshState({ inv: { padella: 0.5 } });
  assert.equal(missingFor(state, 'bruschetta', 1).some((entry) => entry.id === 'padella'), false);
  assert.equal(priceOf(state, 'bruschetta', 1), priceOf(freshState({ inv: { padella: 1 } }), 'bruschetta', 1));
  assert.equal(buy(state, 'padella', createEnv()), false);
});

test('the city sells no book for a recipe already unlocked, and sells the others', () => {
  const env = createEnv({ start: { ...START, unlocked: ['pizza'] } });
  const state = freshState({ coins: 180, done: 3 });
  assert.deepEqual(shopStock(state, 'lib', env), ['polpette']);
  assert.equal(buy(state, 'pizza', env), false);
  assert.deepEqual([state.coins, state.got], [180, {}]);
  state.done = 7;
  assert.deepEqual(shopStock(state, 'lib', env), ['polpette', 'gelato', 'lasagne']);
  for (const id of ['polpette', 'gelato', 'lasagne']) assert.equal(buy(state, id, env), true, id);
  assert.deepEqual([state.coins, state.got], [0, { polpette: 1, gelato: 1, lasagne: 1 }]);
});

test('an unlocked recipe opens no other gift recipe', () => {
  const env = createEnv({ start: { ...START, unlocked: ['pizza'] } });
  assert.equal(isRecipeOpen(freshState(), 'limone', env), false);
});

test('the served table leaves, not the first one', () => {
  const state = freshState({ done: 1, orders: [order({ spaghetti: 1 }), order({ bruschetta: 1 }, { id: 2, seat: 1 })] });
  Object.assign(state, stocked('bruschetta', 1));
  startCooking(state, 2, 'bruschetta', createEnv());
  cookAll(state, createEnv());
  assert.deepEqual(state.orders.map((entry) => entry.id), [1]);
});

test('missing ingredients say how many and where', () => {
  const state = freshState({ inv: { uova: 1, padella: 1, sale: 2 }, crop: { zucchine: 1 } });
  assert.deepEqual(missingFor(state, 'frittata', 2), [
    { id: 'uova', kind: 'item', have: 1, need: 2, place: 'ali' },
    { id: 'olio', kind: 'item', have: 0, need: 2, place: 'ali' },
    { id: 'zucchine', kind: 'crop', have: 1, need: 2, place: 'orto' },
  ]);
  assert.deepEqual(missingFor(freshState(), 'biscotti', 1).slice(0, 2), [
    { id: 'teglia', kind: 'tool', have: 0, need: 1, place: 'cas' },
    { id: 'mattarello', kind: 'tool', have: 0, need: 1, place: 'cas' },
  ]);
});

test('prices match the old game, packs and owned tools included', () => {
  const inventories = [{}, { sale: 1, olio: 3, padella: 1 }, { uova: 1, farina: 2, pentola: 1, mattarello: 1 }];
  for (const inv of inventories) {
    const old = loadOldGame({ saved: JSON.stringify({ v2: 1, inv }) });
    for (const id of Object.keys(old.R)) {
      for (const qty of [1, 2, 6]) assert.equal(priceOf(freshState({ inv }), id, qty), old.price(old.R[id], qty), `${id} x${qty}`);
    }
  }
});

test('with no coins and empty pantry a table can always be served', () => {
  for (const month of [WINTER, SPRING, SUMMER, AUTUMN]) {
    for (const done of [0, 3, 7]) {
      for (let seed = 1; seed <= 50; seed++) {
        const got = seed % 2 ? {} : { stagione: 1, limone: 1, pizza: 1, polpette: 1, gelato: 1, lasagne: 1 };
        const state = freshState({ coins: 0, done, got, seq: done ? 1 : 0 });
        const env = createEnv({ month, random: seededRandom(seed) });
        const label = `month ${month}, done ${done}, seed ${seed}`;
        fillOrders(state, env);
        for (let dish = 0; dish < 6 && !state.served; dish++) {
          lendCoins(state);
          const [chosen] = state.orders
            .flatMap((entry) => Object.entries(entry.items)
              .filter(([id]) => !entry.done.includes(id))
              .map(([id, qty]) => ({ orderId: entry.id, id, qty, cost: priceOf(state, id, qty) })))
            .sort((first, second) => first.cost - second.cost);
          for (const missing of missingFor(state, chosen.id, chosen.qty)) {
            for (let round = 0; (state[missing.kind === 'crop' ? 'crop' : 'inv'][missing.id] || 0) < missing.need; round++) {
              assert.ok(round < 40, `${label}: cannot get ${missing.id}`);
              if (missing.kind === 'crop') {
                assert.ok(tendPlant(state, missing.id), `${label}: ${missing.id} is locked`);
              } else {
                assert.ok(shopStock(state, missing.place, env).includes(missing.id), `${label}: ${missing.id} not on sale`);
                assert.equal(buy(state, missing.id, env), true, `${label}: cannot afford ${missing.id}`);
              }
            }
          }
          assert.equal(startCooking(state, chosen.orderId, chosen.id, env), true, label);
          cookAll(state, env);
        }
        assert.equal(state.served, 1, label);
      }
    }
  }
});

test('the loan tops up to the cheapest dish and skips locked plants', () => {
  const state = freshState({ coins: 5, orders: [order({ vellutata: 1 }), order({ spaghetti: 1 }, { id: 2 })] });
  assert.equal(lendCoins(state), 23);
  assert.equal(state.coins, 28);
  assert.equal(lendCoins(state), 0);

  const locked = freshState({ coins: 0, orders: [order({ vellutata: 1 })] });
  assert.equal(lendCoins(locked), 0);
  assert.equal(locked.coins, 0);

  const cooked = freshState({ coins: 0, orders: [order({ spaghetti: 1, bruschetta: 1 }, { done: ['bruschetta'] })] });
  assert.equal(lendCoins(cooked), 28);
});

test('season change keeps open-order ingredients on sale', () => {
  const state = freshState({ got: { stagione: 1 }, orders: [order({ biscotti: 1 })] });
  assert.ok(shopStock(state, 'ali', createEnv({ month: 1 })).includes('zucchero'));
  assert.ok(shopStock(state, 'ali', createEnv({ month: SPRING })).includes('zucchero'));
  assert.equal(shopStock({ ...state, orders: [] }, 'ali', createEnv({ month: SPRING })).includes('zucchero'), false);
});

test('pizza book costs 30, sells once, from level 2', () => {
  const env = createEnv();
  const beginner = freshState({ coins: 100, done: 2 });
  assert.deepEqual(shopStock(beginner, 'lib', env), []);
  assert.equal(buy(beginner, 'pizza', env), false);

  const state = freshState({ coins: 59, done: 3 });
  assert.deepEqual(shopStock(state, 'lib', env), ['pizza', 'polpette']);
  assert.equal(shopStock(state, 'ali', env).includes('mozzarella'), false);
  assert.equal(buy({ ...state, coins: 29, got: {} }, 'pizza', env), false);
  assert.equal(buy(state, 'pizza', env), true);
  assert.deepEqual([state.coins, state.got.pizza], [29, 1]);
  state.coins = 100;
  assert.equal(buy(state, 'pizza', env), false);
  assert.equal(state.coins, 100);
  assert.ok(['mozzarella', 'lievito'].every((id) => shopStock(state, 'ali', env).includes(id)));

  const ordered = new Set();
  state.seq = 1;
  for (let round = 0; round < 100; round++) {
    state.orders = [];
    fillOrders(state, env);
    state.orders.flatMap((entry) => Object.keys(entry.items)).forEach((id) => ordered.add(id));
  }
  assert.ok(ordered.has('pizza'));
});

const NEW_BOOKS = { polpette: ['carne'], gelato: ['latte', 'zucchero'], lasagne: ['carne', 'latte'] };
const DONE_AT_LEVEL = [0, 3, 7];

test('each new book sells once from its level, for its price, and opens its recipe and products', () => {
  const env = createEnv();
  for (const [id, products] of Object.entries(NEW_BOOKS)) {
    const { price, level: bookLevel } = BOOKS[id];
    const below = freshState({ coins: 500, done: DONE_AT_LEVEL[bookLevel - 1] - 1 });
    assert.equal(shopStock(below, 'lib', env).includes(id), false, id);
    assert.equal(buy(below, id, env), false, id);
    assert.deepEqual([below.coins, below.got], [500, {}], id);

    const state = freshState({ coins: price - 1, done: DONE_AT_LEVEL[bookLevel - 1], seq: 1 });
    const ordered = () => {
      const recipes = new Set();
      for (let round = 0; round < 200; round++) {
        state.orders = [];
        fillOrders(state, env);
        state.orders.flatMap((entry) => Object.keys(entry.items)).forEach((recipe) => recipes.add(recipe));
      }
      state.orders = [];
      return recipes;
    };
    assert.ok(shopStock(state, 'lib', env).includes(id), id);
    assert.equal(buy(state, id, env), false, id);
    assert.deepEqual([state.coins, state.got], [price - 1, {}], id);
    assert.equal(ordered().has(id), false, id);
    assert.deepEqual(products.filter((product) => product !== 'zucchero' && shopStock(state, 'ali', env).includes(product)), [], id);

    state.coins = price + 7;
    assert.equal(buy(state, id, env), true, id);
    assert.deepEqual([state.coins, state.got], [7, { [id]: 1 }], id);
    state.coins = 500;
    assert.equal(buy(state, id, env), false, id);
    assert.equal(state.coins, 500, id);
    assert.ok(ordered().has(id), id);
    assert.ok(products.every((product) => shopStock(state, 'ali', env).includes(product)), id);
  }
});

test('the bookshop has two books for Cuoco and four for Chef', () => {
  const stockAt = (done) => shopStock(freshState({ done }), 'lib', createEnv());
  assert.deepEqual([2, 3, 6, 7].map(stockAt), [[], ['pizza', 'polpette'], ['pizza', 'polpette'], Object.keys(BOOKS)]);
});

test('the dishes of the new books are cooked to the served table, use their ingredients and are paid', () => {
  for (const id of Object.keys(NEW_BOOKS)) {
    const env = createEnv();
    const state = freshState({ coins: 10, done: 7, got: { [id]: 1 } });
    serveDish(state, id, env, 2);
    const { need, crop, pay } = RECIPES[id];
    const tools = ['padella', 'teglia', 'mattarello'];
    need.forEach((item) => assert.equal(state.inv[item], tools.includes(item) ? 2 : 0, `${id}: ${item}`));
    Object.keys(crop).forEach((plant) => assert.equal(state.crop[plant], 0, `${id}: ${plant}`));
    assert.deepEqual([state.served, state.made[id], state.coins, state.orders.length], [1, 2, 10 + pay * 2, 0], id);
  }
});

test('buying adds a whole pack, tools once, and never goes below zero', () => {
  const env = createEnv();
  const state = freshState();
  assert.equal(buy(state, 'olio', env), true);
  assert.equal(buy(state, 'pentola', env), true);
  assert.equal(buy(state, 'pentola', env), false);
  assert.deepEqual([state.coins, state.inv], [18, { olio: 5, pentola: 1 }]);
  state.coins = 2;
  assert.equal(buy(state, 'uova', env), false);
  assert.equal(buy(state, 'caviale', env), false);
  assert.equal(state.coins, 2);
});

test('cooking starts only for a dish still to make with everything at hand', () => {
  const env = createEnv();
  const state = freshState({ orders: [order({ bruschetta: 1, spaghetti: 1 }, { done: ['spaghetti'] })] });
  assert.equal(startCooking(state, 1, 'bruschetta', env), false);
  Object.assign(state, stocked('bruschetta', 1));
  assert.equal(startCooking(state, 9, 'bruschetta', env), false);
  assert.equal(startCooking(state, 1, 'verde', env), false);
  assert.equal(startCooking(state, 1, 'spaghetti', env), false);
  assert.equal(tapStep(state), false);
  assert.equal(nextStep(state, env), null);
  assert.equal(startCooking(state, 1, 'bruschetta', env), true);
  assert.deepEqual([state.view, state.rec, state.oid, state.qty, state.step, state.n, state.t0], ['cucina', 'bruschetta', 1, 1, 0, 0, 1000]);
  assert.equal(nextStep(state, env), null);
  assert.deepEqual([tapStep(state), tapStep(state), tapStep(state)], [true, true, false]);
  assert.deepEqual(nextStep(state, env), { splash: false, finished: false, bill: null, levelUp: false });
});

test('a table with two dishes is served when both are ready', () => {
  const env = createEnv();
  const state = freshState({ done: 2, orders: [order({ bruschetta: 2, spaghetti: 1 })] });
  Object.assign(state, { inv: { ...stocked('spaghetti', 1).inv, ...stocked('bruschetta', 2).inv }, crop: { pomodori: 8, basilico: 3 } });
  startCooking(state, 1, 'bruschetta', env);
  const first = cookAll(state, env);
  assert.deepEqual([first.bill, first.levelUp, state.served, state.done], [null, true, 0, 4]);
  assert.deepEqual([state.orders[0].done, state.orders[0].tip, state.crop.pomodori], [['bruschetta'], 4, 3]);

  Object.assign(state.inv, { olio: 1, sale: 1, aglio: 1 });
  state.crop.pomodori = 4;
  startCooking(state, 1, 'spaghetti', env);
  const second = cookAll(state, env);
  assert.deepEqual([second.bill.pay, second.bill.tip, state.served, state.orders], [32, 4, 1, []]);
  assert.deepEqual([Object.keys(second.bill.items).length, second.bill.seat], [2, 0]);
});

test('nextStep twice serves once', () => {
  const state = freshState();
  const env = createEnv();
  serveDish(state, 'bruschetta', env);
  assert.equal(nextStep(state, env), null);
  assert.equal(tapStep(state), false);
  assert.equal(state.served, 1);
  assert.equal(state.view, 'servizio');
  assert.deepEqual(state.orders, []);
});

test('leaving the kitchen keeps every ingredient', () => {
  const env = createEnv();
  const state = freshState({ orders: [order({ spaghetti: 1 })] });
  Object.assign(state, stocked('spaghetti', 1));
  const before = plain([state.inv, state.crop, state.orders]);
  startCooking(state, 1, 'spaghetti', env);
  while (tapStep(state));
  nextStep(state, env);
  tapStep(state);
  leaveKitchen(state);
  assert.deepEqual([state.view, state.step, state.n], ['trattoria', 0, 0]);
  assert.deepEqual([state.inv, state.crop, state.orders], before);
  assert.equal(nextStep(state, env), null);
});

test('skipOrder does nothing before the first dish', () => {
  const state = freshState({ orders: [order({ spaghetti: 1 })] });
  assert.equal(skipOrder(state, 1), false);
  assert.equal(state.orders.length, 1);
  state.done = 1;
  assert.equal(skipOrder(state, 2), false);
  assert.equal(skipOrder(state, 1), true);
  assert.deepEqual(state.orders, []);
});

test('the splash follows random', () => {
  const stains = (value) => {
    const state = freshState();
    serveDish(state, 'spaghetti', createEnv({ random: () => value }));
    return state.stains;
  };
  assert.equal(stains(0.4), 1);
  assert.equal(stains(0.6), 0);
});

test('a quick dish and a slow dish are remembered', () => {
  const flags = (seconds) => {
    const clock = { time: 1000 };
    const env = createEnv({ clock });
    const state = freshState({ orders: [order({ bruschetta: 1 })] });
    Object.assign(state, stocked('bruschetta', 1));
    startCooking(state, 1, 'bruschetta', env);
    clock.time += seconds * 1000;
    cookAll(state, env);
    return [state.flash, state.snail];
  };
  assert.deepEqual(flags(19), [1, 0]);
  assert.deepEqual(flags(20), [0, 0]);
  assert.deepEqual(flags(120), [0, 0]);
  assert.deepEqual(flags(121), [0, 1]);
});

test('trophies are awarded once, the same eight as before', () => {
  const state = freshState();
  assert.deepEqual(awardTrophies(state), []);
  Object.assign(state, { served: 100, done: 100, flash: 1, snail: 1 });
  assert.deepEqual(awardTrophies(state), TROPHIES.map((trophy) => trophy.id));
  assert.deepEqual(awardTrophies(state), []);
  assert.equal(Object.keys(state.tro).length, 8);

  assert.deepEqual(awardTrophies(freshState({ served: 99, done: 99 })), ['c1', 'c10', 'p1', 'p10']);

  const early = freshState({ served: 9, done: 10 });
  assert.deepEqual(awardTrophies(early), ['c1', 'p1', 'p10']);
});

test('an order can be finished only when the pantry is enough for all its dishes', () => {
  const both = { bruschetta: 1, spaghetti: 1 };
  const state = freshState(stocked('spaghetti', 1));
  state.inv.pane = 1;
  const pantry = plain({ inv: state.inv, crop: state.crop });
  assert.equal(canFinishOrder(state, order({ spaghetti: 1 })), true);
  assert.equal(canFinishOrder(state, order(both)), false);
  assert.equal(canFinishOrder(state, order(both, { done: ['bruschetta'] })), true);
  assert.deepEqual(plain({ inv: state.inv, crop: state.crop }), pantry);
});

test('a product is missing while a dish still to cook lacks it', () => {
  const waiting = order({ bruschetta: 2 });
  const withOil = (olio, orders) => isMissing(freshState({ inv: { olio }, orders }), 'olio');
  assert.equal(withOil(1, [waiting]), true);
  assert.equal(withOil(2, [waiting]), false);
  assert.equal(withOil(0, [order({ bruschetta: 2 }, { done: ['bruschetta'] })]), false);
  assert.equal(withOil(0, []), false);
});

test('the coins pay an order when they cover all its dishes, tools counted once', () => {
  const both = { frittata: 1, spaghetti: 1 };
  const inv = { olio: 2, sale: 2, uova: 1, aglio: 1, spaghetti: 1, pentola: 1, scolapasta: 1 };
  assert.equal(canPayOrder(freshState({ inv, coins: 7 }), order(both)), true);
  assert.equal(canPayOrder(freshState({ inv, coins: 6 }), order(both)), false);
  assert.equal(canPayOrder(freshState({ inv: { ...inv, padella: 1, uova: 0 }, coins: 2 }), order(both)), false);
  assert.equal(canPayOrder(freshState({ inv: { ...inv, padella: 1, uova: 0 }, coins: 2 }), order(both, { done: ['frittata'] })), true);
});

test('the dish in reach is the cheapest one that coins, pantry and garden allow', () => {
  const orders = [
    order({ spaghetti: 1 }),
    order({ bruschetta: 1 }, { id: 2, c: 'marina' }),
    order({ insalata: 2 }, { id: 3, c: 'kiwi' }),
  ];
  const state = freshState({ orders, coins: 4, inv: { padella: 1, olio: 1, sale: 1, aglio: 1 } });
  const before = plain(state);
  assert.deepEqual(findDishInReach(state, 1), { recipeId: 'insalata', customer: 'kiwi' });
  assert.deepEqual(findDishInReach(state, 3), { recipeId: 'bruschetta', customer: 'marina' });
  assert.deepEqual(plain(state), before);
  assert.equal(findDishInReach({ ...state, coins: 1 }, 3), undefined);
  assert.equal(findDishInReach({ ...state, orders: [orders[0], order({ insalata: 1, spaghetti: 1 }, { id: 2, done: ['insalata'] })] }, 1), undefined);
});

test('a dish whose plant is locked is not in reach', () => {
  const orders = [order({ frittata: 1 })];
  assert.equal(findDishInReach(freshState({ orders, coins: 90, done: 0 })), undefined);
  assert.deepEqual(findDishInReach(freshState({ orders, coins: 90, done: 3 })), { recipeId: 'frittata', customer: 'ugo' });
});

test('an old save gets orders for the salad, in every season', () => {
  for (const month of [WINTER, SPRING, SUMMER, AUTUMN]) {
    const state = freshState({ done: 1, seq: 1 });
    const env = createEnv({ month });
    const ordered = new Set();
    for (let round = 0; round < 60; round++) {
      state.orders = [];
      fillOrders(state, env);
      state.orders.flatMap(({ items }) => Object.keys(items)).forEach((id) => ordered.add(id));
    }
    assert.ok(ordered.has('insalata'), `month ${month}`);
  }
});

test('the salad earns its stars like the other dishes', () => {
  const state = freshState({ made: { insalata: 4 }, done: 4 });
  const { gifts } = serveDish(state, 'insalata', createEnv()).bill;
  assert.deepEqual(gifts.filter(({ type }) => type === 'star'), [{ type: 'star', recipe: 'insalata', stars: 1, coins: 5 }]);
  assert.equal(starsFor(state, 'insalata'), 1);
});

test('a shop keeps the products of a dish that a table still waits for, not of one already made', () => {
  const env = createEnv({ month: SUMMER });
  const hasSugar = (done) => shopStock(freshState({ orders: [order({ biscotti: 1, spaghetti: 1 }, { done })] }), 'ali', env).includes('zucchero');
  assert.equal(hasSugar([]), true);
  assert.equal(hasSugar(['biscotti']), false);
});
