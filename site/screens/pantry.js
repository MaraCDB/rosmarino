import { nameOf } from '../art/food.js';
import { pantryPlace } from '../art/places.js';
import { ITEMS, PLANTS, RECIPES } from '../data.js';
import { frame } from '../frame.js';
import { isRecipeOpen } from '../rules.js';

const IDS = [...Object.keys(ITEMS), ...Object.keys(PLANTS)];

const describe = (state, itemId, env) => {
  const recipes = Object.entries(RECIPES)
    .filter(([id, { need, crop }]) => (need.includes(itemId) || Object.hasOwn(crop, itemId)) && isRecipeOpen(state, id, env))
    .map(([, { name }]) => name);
  return recipes.length ? `Serve per: ${recipes.join(', ')}.` : 'Per ora non serve in nessuna ricetta.';
};

const welcome = (shelves) => (shelves.some(({ count }) => count)
  ? 'Tocca quello che vuoi: ti dico a cosa serve.'
  : 'La dispensa è vuota! Passa dall’orto e dalle botteghe, la riempiamo insieme.');

/** The pantry, only to look at: a touch says the name and the open recipes that use it. */
export function render(state, ui, env) {
  const { itemId } = ui;
  const shelves = IDS.map((id) => ({ id, count: state.inv[id] ?? state.crop[id] ?? 0, selected: id === itemId }));
  return frame({
    place: 'dispensa',
    title: 'Dispensa',
    coins: state.coins,
    speaker: itemId ? nameOf(itemId) : 'Nonna Regina',
    message: [itemId ? describe(state, itemId, env) : welcome(shelves), ui.message].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: pantryPlace({ landscape: ui.landscape || ui.short, shelves }),
  });
}

export const actions = {
  look(state, ui, value) {
    if (IDS.includes(value)) ui.itemId = value;
  },
};
