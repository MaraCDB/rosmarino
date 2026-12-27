import { BOTTOMS, COLORS, CUSTOMERS, HAIR_COLORS, HAIR_STYLES, HATS, PLANTS, RECIPES, SKINS, TOPS } from './data.js';
import { hasOpenPlants } from './rules.js';

export const SAVE_KEY = 'rosmarino-v1';

const SEAT_COUNT = 3;
const RIPE_STAGE = 3;
const ORDER_QUANTITIES = [1, 2];
const MAX_ORDER_ID = 1e9;
const PLANTS_COUNTED_IN_HARVESTS = ['pomodori', 'fragole'];
const LOOK_CHOICES = {
  skin: SKINS, style: HAIR_STYLES, hair: HAIR_COLORS, top: TOPS, tc: COLORS,
  bot: BOTTOMS, bc: COLORS, hat: HATS, hc: COLORS, ap: COLORS,
};
const NUMBER_FIELDS = ['coins', 'served', 'won', 'qty', 'oid', 't0', 'flash', 'snail', 'stains'];

/** A new game, with the fields of every version of the save. */
export function createState() {
  return {
    view: 'title',
    name: '',
    look: { skin: 1, style: 0, hair: 1, top: 0, tc: 1, bot: 0, bc: 4, hat: 0, hc: 8, ap: 0 },
    coins: 30,
    inv: {},
    pots: Object.keys(PLANTS).map(() => ({ s: 0 })),
    crop: {},
    rec: 'spaghetti',
    won: 0,
    v2: 1,
    orders: [],
    seq: 0,
    served: 0,
    made: {},
    got: {},
    visits: {},
    qty: 1,
    oid: 0,
    bill: null,
    tro: {},
    t0: 0,
    flash: 0,
    snail: 0,
    done: 0,
    stains: 0,
    step: 0,
    n: 0,
  };
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isAmount = (value) => Number.isFinite(value) && value >= 0;
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isOrderId = (value) => isCount(value) && value <= MAX_ORDER_ID;
const isMark = (value) => isAmount(value) || typeof value === 'string' || typeof value === 'boolean';

const readMap = (value, isValid) => (isObject(value)
  ? Object.fromEntries(Object.entries(value).filter(([, entry]) => isValid(entry)))
  : {});

function readLook(value, initial) {
  const look = { ...initial, ...(isObject(value) ? value : {}) };
  for (const [key, choices] of Object.entries(LOOK_CHOICES)) {
    if (!Number.isInteger(look[key]) || !Object.hasOwn(choices, look[key])) look[key] = initial[key];
  }
  return look;
}

function readPot(pot) {
  const isValid = isObject(pot) && Number.isInteger(pot.s) && pot.s >= 0 && pot.s <= RIPE_STAGE;
  return isValid ? pot : { s: 0 };
}

const isKnownOrder = (order) => isObject(order)
  && isOrderId(order.id)
  && Object.hasOwn(CUSTOMERS, order.c)
  && isObject(order.items)
  && Object.keys(order.items).length > 0
  && Object.keys(order.items).every((id) => Object.hasOwn(RECIPES, id));

function readOrder(order) {
  const items = Object.fromEntries(Object.entries(order.items)
    .map(([id, qty]) => [id, ORDER_QUANTITIES.includes(qty) ? qty : 1]));
  const done = Array.isArray(order.done) ? [...new Set(order.done)].filter((id) => Object.hasOwn(items, id)) : [];
  return { ...order, t: isAmount(order.t) ? order.t : 1, items, done, tip: isAmount(order.tip) ? order.tip : 0 };
}

function seatOrders(orders) {
  const freeSeats = new Set(Array(SEAT_COUNT).keys());
  const keepsSeat = orders.map((order) => freeSeats.delete(order.seat));
  return orders.flatMap((order, index) => {
    if (keepsSeat[index]) return [order];
    const [seat] = freeSeats;
    if (seat === undefined) return [];
    freeSeats.delete(seat);
    return [{ ...order, seat }];
  });
}

function readOrders(value) {
  if (!Array.isArray(value)) return [];
  const waiting = value.filter(isKnownOrder).map(readOrder)
    .filter((order) => order.done.length < Object.keys(order.items).length);
  const unique = waiting.filter((order, index) => waiting.findIndex((other) => other.id === order.id) === index);
  return seatOrders(unique);
}

const totalPortions = (made) => Object.keys(RECIPES)
  .reduce((total, id) => total + (isCount(made[id]) ? made[id] : 0), 0);

const canBeServed = (state, order) => Object.keys(order.items)
  .every((id) => order.done.includes(id) || hasOpenPlants(state, id));

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Turns a stored string into a playable state, repairing whatever is damaged. */
export function readState(text) {
  const initial = createState();
  const stored = parse(text);
  if (!isObject(stored)) return initial;

  const state = { ...initial, ...stored };
  for (const field of NUMBER_FIELDS) if (!isAmount(state[field])) state[field] = initial[field];
  if (typeof state.name !== 'string') state.name = initial.name;
  if (!Object.hasOwn(RECIPES, state.rec)) state.rec = initial.rec;
  state.look = readLook(state.look, initial.look);
  state.inv = readMap(state.inv, isCount);
  state.crop = readMap(state.crop, isCount);
  state.made = readMap(state.made, isAmount);
  state.visits = readMap(state.visits, isAmount);
  state.tro = readMap(state.tro, isMark);
  state.got = readMap(state.got, isMark);
  if (!isCount(stored.done)) state.done = totalPortions(state.made);
  state.pots = initial.pots.map((emptyPot, index) => (Array.isArray(state.pots) ? readPot(state.pots[index]) : emptyPot));
  const orders = readOrders(state.orders);
  state.orders = state.done ? orders : orders.filter((order) => canBeServed(state, order));
  state.seq = Math.max(isOrderId(state.seq) ? state.seq : 0, ...state.orders.map((order) => order.id));

  if (!stored.v2) {
    for (const id of PLANTS_COUNTED_IN_HARVESTS) if (state.crop[id]) state.crop[id] *= PLANTS[id].yield;
  }
  return Object.assign(state, { v2: 1, view: 'title', step: 0, n: 0, bill: null });
}

/** Reads and writes the game in a Web Storage, without ever throwing. */
export function createStore(storage) {
  return {
    load() {
      try {
        return readState(storage.getItem(SAVE_KEY));
      } catch {
        return createState();
      }
    },
    save(state) {
      try {
        storage.setItem(SAVE_KEY, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    },
  };
}
