import { BOOKS, CUSTOMERS, GIFT_POOL, ITEMS, LEVELS, PLANTS, RECIPES, SEASONS, STARS } from './data.js';

export const START = { firstRecipe: 'spaghetti', unlocked: [], teacher: 'regina' };

const SEAT_COUNT = 3;
const TABLE_NUMBERS = 6;
const RIPE_STAGE = 3;
const PANTRY_GIFT_EVERY = 5;
const STORY_VISITS = 3;
export const PANTRY_GIFT_AMOUNT = 3;
export const COINS_PER_STAR = 3;
const SPLASH_CHANCE = 0.5;
const FAST_SECONDS = 20;
const SLOW_SECONDS = 120;

const TROPHY_CONDITIONS = {
  c1: (state) => state.served >= 1,
  c10: (state) => state.served >= 10,
  c100: (state) => state.served >= 100,
  p1: (state) => state.done >= 1,
  p10: (state) => state.done >= 10,
  p100: (state) => state.done >= 100,
  fast: (state) => Boolean(state.flash),
  slow: (state) => Boolean(state.snail),
};

const pickRandom = (list, env) => list[Math.floor(env.random() * list.length)];
const stockOf = (stock, id) => stock[id] || 0;
const isTool = (id) => ITEMS[id].shop === 'cas';
const ownsTool = (state, id) => Boolean(state.inv[id]);

/** Player level: 1, 2 or 3, from the number of portions cooked. */
export function level(state) {
  return LEVELS.filter(({ from }) => state.done >= from).length;
}

/** Stars earned by a recipe, from 0 to 3. */
export function starsFor(state, recipeId) {
  return STARS.filter((portions) => stockOf(state.made, recipeId) >= portions).length;
}

const ownsRecipe = (state, recipeId, env) => Boolean(state.got[RECIPES[recipeId].gift]) || env.start.unlocked.includes(recipeId);

/** Whether the recipe is in today's menu: level, gift and season allow it. */
export function isRecipeOpen(state, recipeId, env) {
  const recipe = RECIPES[recipeId];
  return recipe.level <= level(state)
    && (!recipe.gift || ownsRecipe(state, recipeId, env))
    && (!recipe.season || (Boolean(state.got.stagione) && recipe.season === SEASONS[env.month()]));
}

/** Recipes to have ingredients for: the open ones and those still waited for at a table. */
export function recipesInUse(state, env) {
  const ordered = new Set(state.orders.flatMap(({ items, done }) => Object.keys(items).filter((id) => !done.includes(id))));
  return Object.keys(RECIPES).filter((id) => ordered.has(id) || isRecipeOpen(state, id, env));
}

/** Whether the collection shows the recipe: it is open today or was cooked before. */
export const isRecipeKnown = (state, recipeId, env) => stockOf(state.made, recipeId) > 0 || isRecipeOpen(state, recipeId, env);

/** Portions at which a recipe earns its next star; undefined after the last one. */
export const nextStarAt = (state, recipeId) => STARS.find((portions) => stockOf(state.made, recipeId) < portions);

/** Visits still missing before a customer tells a story. */
export const visitsToStory = (state, customerId) => Math.max(0, STORY_VISITS - stockOf(state.visits, customerId));

/** Dishes still missing before a page of the recipe book opens. */
export const dishesToPage = (state, { from }) => Math.max(0, from - state.done);

/** The gifts left for the stars: [{ recipe, portions, customer }]. Other entries of `state.got` are skipped. */
export const keepsakesOf = (state) => Object.keys(RECIPES)
  .flatMap((recipe) => STARS.map((portions) => ({ recipe, portions, customer: state.got[recipe + portions] })))
  .filter(({ customer }) => Object.hasOwn(CUSTOMERS, customer));

/** Whether the garden plot of a plant can be used. */
export function isPlantOpen(state, plantId) {
  const plant = PLANTS[plantId];
  return plant.level <= level(state) && (!plant.gift || Boolean(state.got[plant.gift]));
}

/** Whether every plant the recipe needs can be grown. */
export function hasOpenPlants(state, recipeId) {
  return Object.keys(RECIPES[recipeId].crop).every((plantId) => isPlantOpen(state, plantId));
}

/** Tools, ingredients and crops still missing to cook `qty` portions. */
export function missingFor(state, recipeId, qty) {
  const { need, crop } = RECIPES[recipeId];
  const fromShops = need.map((id) => (isTool(id)
    ? { id, kind: 'tool', have: ownsTool(state, id) ? 1 : 0, need: 1, place: ITEMS[id].shop }
    : { id, kind: 'item', have: stockOf(state.inv, id), need: qty, place: ITEMS[id].shop }));
  const fromGarden = Object.entries(crop).map(([id, perPortion]) => (
    { id, kind: 'crop', have: stockOf(state.crop, id), need: perPortion * qty, place: 'orto' }));
  return [...fromShops, ...fromGarden].filter((entry) => entry.have < entry.need);
}

const useIngredients = (state, recipeId, qty) => {
  const { need, crop } = RECIPES[recipeId];
  for (const id of need) if (!isTool(id)) state.inv[id] -= qty;
  for (const [id, perPortion] of Object.entries(crop)) state.crop[id] -= perPortion * qty;
};

const takeGardenTip = (state, recipeId, qty) => {
  const [tipPlant] = Object.keys(RECIPES[recipeId].crop);
  if (!tipPlant || !(state.crop[tipPlant] > 0)) return 0;
  state.crop[tipPlant]--;
  return 2 * qty;
};

const waitingDishes = (order) => Object.entries(order.items).filter(([recipeId]) => !order.done.includes(recipeId));

/** Whether a dish still to cook, for any customer, lacks this product. */
export const isMissing = (state, itemId) => state.orders.some((order) => waitingDishes(order)
  .some(([recipeId, qty]) => missingFor(state, recipeId, qty).some(({ id }) => id === itemId)));

/** Whether the pantry is enough for all the dishes an order still waits for, cooked one after the other. */
export function canFinishOrder(state, order) {
  const pantry = { inv: { ...state.inv }, crop: { ...state.crop } };
  return waitingDishes(order).every(([recipeId, qty]) => {
    if (missingFor(pantry, recipeId, qty).length) return false;
    useIngredients(pantry, recipeId, qty);
    takeGardenTip(pantry, recipeId, qty);
    return true;
  });
}

const priceOfNeeds = (state, needs) => Object.entries(needs).reduce((total, [id, amount]) => {
  const { price, doses } = ITEMS[id];
  if (isTool(id)) return total + (ownsTool(state, id) ? 0 : price);
  return total + Math.ceil(Math.max(0, amount - stockOf(state.inv, id)) / doses) * price;
}, 0);

/** Coins still to spend in the shops to cook `qty` portions. */
export const priceOf = (state, recipeId, qty) => priceOfNeeds(state, Object.fromEntries(RECIPES[recipeId].need.map((id) => [id, qty])));

/** Whether the coins are enough to buy all that an order still needs from the shops. */
export function canPayOrder(state, order) {
  const needs = {};
  for (const [recipeId, qty] of waitingDishes(order)) {
    for (const id of RECIPES[recipeId].need) needs[id] = stockOf(needs, id) + qty;
  }
  return priceOfNeeds(state, needs) <= state.coins;
}

/** The cheapest waiting dish that pantry, garden and coins allow now, leaving out one order: { recipeId, customer }. Undefined when there is none. */
export function findDishInReach(state, skippedOrderId) {
  const [dish] = state.orders.filter(({ id }) => id !== skippedOrderId)
    .flatMap((order) => waitingDishes(order).map(([recipeId, qty]) => ({ recipeId, customer: order.c, price: priceOf(state, recipeId, qty) })))
    .filter(({ recipeId, price }) => price <= state.coins && hasOpenPlants(state, recipeId))
    .sort((first, second) => first.price - second.price);
  return dish && { recipeId: dish.recipeId, customer: dish.customer };
}

function pickCustomer(state, env, departedCustomer) {
  const seated = new Set(state.orders.map((order) => order.c));
  const available = Object.keys(CUSTOMERS).filter((id) => !seated.has(id));
  const others = available.filter((id) => id !== departedCustomer);
  return pickRandom(others.length ? others : available, env);
}

function createOrder(state, env, departedCustomer) {
  const playerLevel = level(state);
  const items = {};
  if (!state.done && !state.orders.length) {
    items[env.start.firstRecipe] = 1;
  } else {
    const orderable = Object.keys(RECIPES).filter((id) => isRecipeOpen(state, id, env) && hasOpenPlants(state, id));
    const dishCount = playerLevel > 1 && env.random() < 0.4 ? 2 : 1;
    for (let dish = 0; dish < dishCount; dish++) {
      const recipeId = pickRandom(orderable, env);
      items[recipeId] = env.random() < playerLevel * 0.2 ? 2 : 1;
    }
  }
  state.seq++;
  const takenSeats = new Set(state.orders.map((order) => order.seat));
  return {
    id: state.seq,
    t: 1 + ((state.seq - 1) % TABLE_NUMBERS),
    c: state.seq === 1 ? 'ugo' : pickCustomer(state, env, departedCustomer),
    items,
    done: [],
    tip: 0,
    seat: [...Array(SEAT_COUNT).keys()].find((seat) => !takenSeats.has(seat)),
  };
}

/** Seats new customers: one table before the first dish, three afterwards. Whoever has just left comes back only if nobody else is free. */
export function fillOrders(state, env, departedCustomer) {
  const tables = state.done ? SEAT_COUNT : 1;
  while (state.orders.length < tables) state.orders.push(createOrder(state, env, departedCustomer));
}

/** Sends an order away. Not allowed before the first dish. */
export function skipOrder(state, orderId) {
  const remaining = state.orders.filter((order) => order.id !== orderId);
  if (!state.done || remaining.length === state.orders.length) return false;
  state.orders = remaining;
  return true;
}

/** Tops up the coins to the price of the cheapest dish waiting, and returns the loan. */
export function lendCoins(state) {
  const prices = state.orders.flatMap((order) => Object.entries(order.items)
    .filter(([recipeId]) => !order.done.includes(recipeId) && hasOpenPlants(state, recipeId))
    .map(([recipeId, qty]) => priceOf(state, recipeId, qty)));
  const loan = prices.length ? Math.max(0, Math.min(...prices) - state.coins) : 0;
  state.coins += loan;
  return loan;
}

/** Ids on sale in a shop: what the open recipes and the seated orders need. */
export function shopStock(state, shopId, env) {
  if (shopId === 'lib') {
    return Object.keys(BOOKS).filter((id) => level(state) >= BOOKS[id].level && !env.start.unlocked.includes(id));
  }
  const needed = new Set(recipesInUse(state, env).flatMap((id) => RECIPES[id].need));
  return Object.keys(ITEMS).filter((id) => ITEMS[id].shop === shopId && needed.has(id));
}

function buyBook(state, id, env) {
  const { price } = BOOKS[id];
  if (!shopStock(state, 'lib', env).includes(id) || ownsRecipe(state, id, env) || state.coins < price) return false;
  state.coins -= price;
  state.got[id] = 1;
  return true;
}

/** Buys one pack of an item, a tool or a recipe book. */
export function buy(state, id, env) {
  if (Object.hasOwn(BOOKS, id)) return buyBook(state, id, env);
  if (!Object.hasOwn(ITEMS, id)) return false;
  const { price, doses } = ITEMS[id];
  if ((isTool(id) && ownsTool(state, id)) || state.coins < price) return false;
  state.coins -= price;
  state.inv[id] = stockOf(state.inv, id) + doses;
  return true;
}

/** Sows, waters or harvests one plot. Returns null for a locked or unknown plant. */
export function tendPlant(state, plantId) {
  if (!Object.hasOwn(PLANTS, plantId) || !isPlantOpen(state, plantId)) return null;
  const pot = state.pots[Object.keys(PLANTS).indexOf(plantId)];
  if (pot.s < RIPE_STAGE) {
    pot.s++;
    return { stage: pot.s, harvested: 0 };
  }
  const harvested = PLANTS[plantId].yield;
  pot.s = 0;
  state.crop[plantId] = stockOf(state.crop, plantId) + harvested;
  return { stage: 0, harvested };
}

/** Takes a dish of a seated order to the kitchen, if nothing is missing. */
export function startCooking(state, orderId, recipeId, env) {
  const order = state.orders.find((candidate) => candidate.id === orderId);
  if (!order || !Object.hasOwn(order.items, recipeId) || order.done.includes(recipeId)) return false;
  const qty = order.items[recipeId];
  if (missingFor(state, recipeId, qty).length) return false;
  Object.assign(state, { view: 'cucina', rec: recipeId, oid: orderId, qty, step: 0, n: 0, t0: env.now() });
  return true;
}

/** The step being cooked; undefined outside the kitchen and after the last step. */
export const currentStep = (state) => (state.view === 'cucina' ? RECIPES[state.rec].steps[state.step] : undefined);

/** Whether the current step has all its taps. */
export const isStepDone = (state) => state.n >= currentStep(state)?.count;

/** Counts one tap on the current step. */
export function tapStep(state) {
  const step = currentStep(state);
  if (!step || state.n >= step.count) return false;
  state.n++;
  return true;
}

function seasonGift(state, env) {
  if (state.served !== 2 || state.got.stagione) return [];
  state.got.stagione = 1;
  return [{ type: 'season', recipe: Object.keys(RECIPES).find((id) => RECIPES[id].season === SEASONS[env.month()]) }];
}

function lemonGift(state) {
  if (state.served !== 4 || state.got.limone) return [];
  state.got.limone = 1;
  return [{ type: 'lemon', recipe: 'limone' }];
}

function pantryGift(state) {
  if (state.served % PANTRY_GIFT_EVERY !== 0) return [];
  const item = GIFT_POOL[(state.served / PANTRY_GIFT_EVERY) % GIFT_POOL.length];
  state.inv[item] = stockOf(state.inv, item) + PANTRY_GIFT_AMOUNT;
  return [{ type: 'pantry', item }];
}

function starGifts(state, order) {
  return Object.keys(order.items).flatMap((recipe) => STARS.flatMap((portions, index) => {
    if (stockOf(state.made, recipe) < portions || state.got[recipe + portions]) return [];
    state.got[recipe + portions] = order.c;
    state.coins += portions;
    return [{ type: 'star', recipe, stars: index + 1, coins: portions }];
  }));
}

function serveTable(state, order, env) {
  state.served++;
  state.visits[order.c] = stockOf(state.visits, order.c) + 1;
  const pay = Object.entries(order.items).reduce(
    (total, [recipeId, qty]) => total + (RECIPES[recipeId].pay + starsFor(state, recipeId) * COINS_PER_STAR) * qty,
    0,
  );
  state.coins += pay + order.tip;
  const gifts = [...seasonGift(state, env), ...lemonGift(state), ...pantryGift(state), ...starGifts(state, order)];
  state.bill = { c: order.c, t: order.t, pay, tip: order.tip, gifts, items: order.items, seat: order.seat };
  state.orders = state.orders.filter((candidate) => candidate.id !== order.id);
  state.view = 'servizio';
  return state.bill;
}

function finishDish(state, env) {
  const { rec, qty } = state;
  const seconds = (env.now() - state.t0) / 1000;
  if (state.t0 && seconds < FAST_SECONDS) state.flash = 1;
  if (state.t0 && seconds > SLOW_SECONDS) state.snail = 1;
  useIngredients(state, rec, qty);
  state.done += qty;
  state.made[rec] = stockOf(state.made, rec) + qty;

  const order = state.orders.find((candidate) => candidate.id === state.oid);
  if (!order) return null;
  order.done.push(rec);
  order.tip += takeGardenTip(state, rec, qty);
  const isComplete = Object.keys(order.items).every((id) => order.done.includes(id));
  return isComplete ? serveTable(state, order, env) : null;
}

/** Moves past a completed step. The last one finishes the dish and may serve the table. */
export function nextStep(state, env) {
  const step = currentStep(state);
  if (!step || state.n < step.count) return null;
  const splash = step.stir && env.random() < SPLASH_CHANCE;
  if (splash) state.stains++;
  state.step++;
  state.n = 0;
  if (state.step < RECIPES[state.rec].steps.length) return { splash, finished: false, bill: null, levelUp: false };
  const previousLevel = level(state);
  const bill = finishDish(state, env);
  return { splash, finished: true, bill, levelUp: level(state) > previousLevel };
}

/** Leaves the kitchen: an unfinished dish restarts later and costs nothing. */
export function leaveKitchen(state) {
  Object.assign(state, { view: 'trattoria', step: 0, n: 0 });
}

/** Records the trophies just earned and returns their ids. */
export function awardTrophies(state) {
  const earned = Object.keys(TROPHY_CONDITIONS).filter((id) => !state.tro[id] && TROPHY_CONDITIONS[id](state));
  for (const id of earned) state.tro[id] = 1;
  return earned;
}
