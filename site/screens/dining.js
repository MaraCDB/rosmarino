import { dishIcon, itemIcon } from '../art/food.js';
import { customer, regina } from '../art/people.js';
import { diningRoom } from '../art/places.js';
import { CUSTOMERS, ITEMS, LEVELS, PLANTS, RECIPES, SHOPS } from '../data.js';
import { actionAttributes, frame, panel, placeLabel } from '../frame.js';
import { PANTRY_GIFT_AMOUNT, canFinishOrder, canPayOrder, isPlantOpen, level, missingFor, skipOrder, startCooking } from '../rules.js';
import { suggestDish, withArticle } from './words.js';

const SEATS = [0, 1, 2];
const LONGEST_LIST = 3;

const count = (amount, one, many) => `${amount} ${amount === 1 ? one : many}`;
const coins = (amount) => count(amount, 'moneta', 'monete');
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);
const nameOf = ({ id, kind }) => (kind === 'crop' ? PLANTS : ITEMS)[id].name;
/** The name of a dish, with the number of portions when they are more than one. */
export const portions = (recipeId, qty) => `${qty > 1 ? `${qty}\u00a0×\u00a0` : ''}${RECIPES[recipeId].name}`;

const dishesOf = (state, order) => Object.entries(order.items).map(([recipeId, qty]) => {
  const isDone = order.done.includes(recipeId);
  return { recipeId, qty, isDone, missing: isDone ? [] : missingFor(state, recipeId, qty) };
});
const findOrder = (state, orderId) => state.orders.find(({ id }) => id === orderId);

const listMissing = (missing) => {
  const names = missing.map(nameOf);
  const shown = names.length > LONGEST_LIST ? [...names.slice(0, 2), `altre ${names.length - 2} cose`] : names;
  return [shown.slice(0, -1).join(', '), shown.at(-1)].filter(Boolean).join(' e ');
};

const advise = (state, ui, order, waiting, ready, hint) => {
  const guest = withArticle(order.c);
  if (ready) return `Per ${guest} puoi cucinare: ${RECIPES[ready.recipeId].name}.`;
  if (hint && waiting.missing.length > 1) return `Per ${guest} ti mancano ${waiting.missing.length} cose. ${hint}`;
  const missing = listMissing(waiting.missing);
  return hint || state.done || ui.orderId !== null || ui.message
    ? [`Per ${guest} ti manca: ${missing}.`, hint].filter(Boolean).join(' ')
    : `Ciao, ${state.name}! Nessuna fretta. Tocca ${guest}. Ti manca: ${missing}.`;
};

const missingTile = (state, entry) => {
  const { id, kind, have, need, place } = entry;
  const amount = kind === 'tool' ? '' : `${have}\u00a0di\u00a0${need}`;
  const content = (where) => `${itemIcon(id)}<span><b>${nameOf(entry)}</b>${amount ? ` ${amount}` : ''}<i>${where}</i></span>`;
  if (kind === 'crop' && !isPlantOpen(state, id)) {
    return `<div class="need">${content(PLANTS[id].level > level(state) ? `Quando sei ${LEVELS[PLANTS[id].level - 1].name}` : 'Semi in regalo')}</div>`;
  }
  return `<button class="need" ${actionAttributes('goTo', `${place}:${id}`)}>${content(SHOPS[place] ?? placeLabel(place))}</button>`;
};

const ticketDish = (state, order, { recipeId, qty, isDone, missing }) => `<section class="order${isDone ? ' done' : ''}">${dishIcon(recipeId)}<h3>${portions(recipeId, qty)}</h3>
${isDone ? '<b>Già pronto</b>' : `<button class="choice" ${actionAttributes('cook', `${order.id}:${recipeId}`)} aria-label="Cucina: ${RECIPES[recipeId].name}"${missing.length ? ' disabled' : ''}>Cucina</button>`}
${missing.length ? `<p>Ti manca:</p><div class="needs">${missing.map((entry) => missingTile(state, entry)).join('')}</div>` : ''}</section>`;

const ticket = (state, order, hint) => panel({
  title: CUSTOMERS[order.c].name,
  body: (hint && `<div class="guest hint">${regina()}<p><b>Nonna Regina</b> ${hint}</p></div>`) + dishesOf(state, order).map((dish) => ticketDish(state, order, dish)).join(''),
  actions: state.done ? [{ action: 'skip', value: order.id, label: 'Passo' }] : [],
});

const reginaCard = (state) => {
  const current = level(state);
  const next = LEVELS[current];
  const goal = next ? `Ancora ${count(next.from - state.done, 'piatto', 'piatti')} per diventare ${next.name}.` : 'Il menù è tuo!';
  return panel({ title: 'Nonna Regina', body: `<div class="guest">${regina()}<p><b>Sei ${LEVELS[current - 1].name}</b>${goal}</p></div>` });
};

const GIFTS = {
  season: ({ recipe }) => [dishIcon(recipe), `La ricetta di stagione: ${RECIPES[recipe].name}`],
  lemon: ({ recipe }) => [dishIcon(recipe), `Semi di limone e la ricetta: ${RECIPES[recipe].name}`],
  pantry: ({ item }) => [itemIcon(item), `${PANTRY_GIFT_AMOUNT} × ${ITEMS[item].name}`],
  star: ({ recipe, coins: bonus }, customerId) => [dishIcon(recipe), `${RECIPES[recipe].name}: nuova stella! Un ricordo ${customerId === 'ugo' ? 'del' : 'di'} ${CUSTOMERS[customerId].name} e ${coins(bonus)}`],
};
const giftRow = (gift, customerId) => {
  const [icon, text] = GIFTS[gift.type](gift, customerId);
  return `<li>${icon}<span>${text}</span></li>`;
};

const billCard = ({ c, pay, tip, gifts }) => panel({
  title: 'Tavolo servito!',
  body: `<div class="guest">${customer(c, { mood: 'happy' })}<div><p>Conto: <b>${coins(pay)}</b></p>${tip ? `<p>Mancia per il tocco d’orto: <b>${coins(tip)}</b></p>` : ''}</div></div>
${gifts.length ? `<ul class="gifts">${gifts.map((gift) => giftRow(gift, c)).join('')}</ul>` : ''}`,
  actions: [{ action: 'closeBill', label: 'Torna in sala', main: true, close: true }],
});

const seatedOrder = (state, order) => ({
  customer: order.c, orderId: order.id, items: Object.entries(order.items), done: order.done, ready: canFinishOrder(state, order),
});

const room = (state, { landscape, short }, served) => diningRoom({
  landscape: landscape || short,
  playerLook: state.look,
  stains: state.stains,
  seats: SEATS.map((seat) => {
    if (served?.seat === seat) return { customer: served.c, orderId: 'served', items: Object.entries(served.items), served: true };
    const order = state.orders.find((candidate) => candidate.seat === seat);
    return order ? seatedOrder(state, order) : null;
  }),
});

/** The dining room, with a customer's ticket or Nonna Regina's box when one is open. */
export function render(state, ui) {
  const order = findOrder(state, ui.orderId) ?? state.orders[0];
  const waiting = dishesOf(state, order).filter(({ isDone }) => !isDone);
  const ready = waiting.find(({ missing }) => !missing.length);
  const hint = ready || canPayOrder(state, order) ? '' : suggestDish(state, order.id);
  const boxes = { order: () => ticket(state, order, hint), regina: () => reginaCard(state) };
  return frame({
    place: 'trattoria',
    title: 'Rosmarino',
    coins: state.coins,
    speaker: ui.message ? ui.speaker : 'Nonna Regina',
    message: [ui.message, advise(state, ui, order, waiting[0], ready, hint)].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: room(state, ui),
    mainAction: { action: 'cook', value: ready ? `${order.id}:${ready.recipeId}` : '', label: 'Cucina', disabled: !ready },
  }) + (boxes[ui.panel]?.() ?? '');
}

export const actions = {
  customer(state, ui, value) {
    const order = findOrder(state, Number(value));
    if (order) Object.assign(ui, { orderId: order.id, panel: 'order' });
  },
  cook(state, ui, value, env) {
    const [orderId, recipeId] = value.split(':');
    if (startCooking(state, Number(orderId), recipeId, env)) Object.assign(ui, { orderId: Number(orderId), panel: null });
  },
  skip(state, ui, value) {
    const order = findOrder(state, Number(value));
    if (!skipOrder(state, Number(value))) return;
    Object.assign(ui, { departedCustomer: order.c, orderId: null, panel: null, speaker: 'Nonna Regina', message: `${capitalize(withArticle(order.c))} torna un’altra volta.` });
  },
  goTo(state, ui, value) {
    const [place, itemId] = value.split(':');
    const isGarden = place === 'orto';
    state.view = isGarden ? 'orto' : 'spesa';
    Object.assign(ui, { panel: null, itemId, shop: isGarden ? ui.shop : place });
  },
  wardrobe(state) {
    state.view = 'armadio';
  },
  regina(state, ui) {
    ui.panel = 'regina';
  },
  closeBill(state, ui) {
    if (!state.bill) return;
    const { c } = state.bill;
    Object.assign(state, { view: 'trattoria', bill: null });
    Object.assign(ui, { departedCustomer: c, orderId: null, panel: null, speaker: 'Nonna Regina', message: `${capitalize(withArticle(c))} saluta: arrivederci!` });
  },
};

const showBill = (state, ui) => {
  ui.panel = 'bill';
};

/** The moment after serving: the customer eats and gives thanks, and every way out leads to the bill. */
export const service = {
  render: (state, ui) => frame({
    place: 'servizio',
    title: ui.landscape ? '' : 'Rosmarino',
    coins: state.coins,
    speaker: CUSTOMERS[state.bill.c].name,
    message: ['Grazie di cuore, che bontà!', ui.message].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: room(state, ui, state.bill),
    controls: '',
    mainAction: { action: 'showBill', label: 'Il conto' },
  }) + (ui.panel === 'bill' ? billCard(state.bill) : ''),
  actions: { customer: showBill, regina: showBill, wardrobe: showBill, home: showBill, showBill, closeBill: actions.closeBill },
};
