import { nameOf } from '../art/food.js';
import { shopPlace } from '../art/places.js';
import { BOOKS, ITEMS, LEVELS, SHOPS, TOOLS } from '../data.js';
import { frame } from '../frame.js';
import { buy, isMissing, isRecipeOpen, level, shopStock } from '../rules.js';
import { suggestDish } from './words.js';

const BOOK_LEVELS = Object.values(BOOKS).map((book) => book.level);
const LIBRARY_LEVEL = Math.min(...BOOK_LEVELS);
const isBook = (id) => Object.hasOwn(BOOKS, id);
const priceOf = (id) => (isBook(id) ? BOOKS : ITEMS)[id].price;
const isTaken = (state, id, env) => (isBook(id) ? isRecipeOpen(state, id, env) : TOOLS.includes(id) && Boolean(state.inv[id]));
const isInPantry = (state, id) => state.inv[id] > 0 && !isMissing(state, id);
const isLibraryClosed = (state) => level(state) < LIBRARY_LEVEL;

const announceBooks = (state) => {
  const higherLevels = BOOK_LEVELS.filter((bookLevel) => bookLevel > level(state));
  return higherLevels.length ? ` Altri libri arrivano quando diventi ${LEVELS[Math.min(...higherLevels) - 1].name}.` : '';
};

const welcome = (state, shop, stock) => {
  if (shop === 'lib' && isLibraryClosed(state)) return `La libreria apre quando diventi ${LEVELS[LIBRARY_LEVEL - 1].name}.`;
  return (stock.length ? 'Tocca quello che ti serve, poi il prezzo.' : 'Oggi qui non ti serve niente.') + (shop === 'lib' ? announceBooks(state) : '');
};

const describe = (state, id) => {
  if (isBook(id)) return 'Un libro: si compra una volta sola.';
  if (TOOLS.includes(id)) return 'Un utensile: si compra una volta sola.';
  const { doses } = ITEMS[id];
  return `${doses} ${doses === 1 ? 'dose' : 'dosi'}. Ne hai ${state.inv[id] ?? 0}.`;
};

const countMissing = (missing) => (missing === 1 ? 'Manca 1 moneta' : `Mancano ${missing} monete`);

const priceButton = (state, id, taken) => {
  if (!id || taken) return { action: 'buy', label: id ? 'Preso' : 'Compra', disabled: true };
  const price = priceOf(id);
  return { action: 'buy', value: id, label: `Compra: ${price} ${price === 1 ? 'moneta' : 'monete'}`, disabled: state.coins < price };
};

/** One shop, with the product of `ui.itemId` on the card and on the price button. */
export function render(state, ui, env) {
  const { itemId, shop } = ui;
  const stock = shopStock(state, shop, env);
  const taken = Boolean(itemId) && isTaken(state, itemId, env);
  const missing = itemId && !taken && !isInPantry(state, itemId) ? priceOf(itemId) - state.coins : 0;
  const hint = missing > 0 ? suggestDish(state) : '';
  const card = () => {
    if (taken) return ['Preso! È già nella tua cucina.'];
    if (hint) return [`${nameOf(itemId)}: ${countMissing(missing).toLowerCase()}.`, hint];
    return [describe(state, itemId), missing > 0 ? `${countMissing(missing)}: cucina un piatto e torna!` : ''];
  };
  return frame({
    place: 'spesa',
    title: 'Botteghe',
    coins: state.coins,
    speaker: itemId && !hint ? nameOf(itemId) : 'Nonna Regina',
    message: [...(itemId ? card() : [welcome(state, shop, stock)]), ui.message].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: shopPlace({
      landscape: ui.landscape || ui.short,
      shop,
      libraryClosed: isLibraryClosed(state),
      shelves: stock.map((id) => ({ id, price: priceOf(id), taken: isTaken(state, id, env), selected: id === itemId })),
    }),
    mainAction: priceButton(state, itemId, taken),
  });
}

export const actions = {
  shop(state, ui, value) {
    if (Object.hasOwn(SHOPS, value)) Object.assign(ui, { shop: value, itemId: null });
  },
  pick(state, ui, value, env) {
    if (shopStock(state, ui.shop, env).includes(value)) ui.itemId = value;
  },
  buy(state, ui, value, env) {
    if (value === ui.itemId) buy(state, value, env);
  },
};
