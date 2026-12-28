import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as data from '../site/data.js';
import { loadOldGame } from './old-game.js';

const old = loadOldGame();
const local = (value) => JSON.parse(JSON.stringify(value));
const pick = (object, toValue) => Object.fromEntries(Object.entries(object).map(([id, entry]) => [id, toValue(entry, id)]));

test('every old item keeps price, shop and doses', () => {
  const expected = pick(local(old.ITEMS), ([, name, price, shop], id) => ({ name, price, shop, doses: old.PACK[id] ?? 1 }));
  assert.deepEqual(pick(expected, (item, id) => data.ITEMS[id]), expected);
  assert.deepEqual(Object.keys(data.ITEMS), [...Object.keys(expected), 'mozzarella', 'lievito', 'carne', 'latte']);
  assert.deepEqual(data.TOOLS, local(old.TOOLS));
});

test('every old recipe keeps level, pay, need, season and step counts', () => {
  const ids = Object.keys(old.R);
  assert.equal(ids.length, 10);
  assert.deepEqual(Object.keys(data.RECIPES), [...ids, 'pizza', 'insalata', 'polpette', 'gelato', 'lasagne']);
  for (const id of ids) {
    const recipe = data.RECIPES[id];
    const before = local(old.R[id]);
    assert.deepEqual(
      [recipe.name, recipe.level, recipe.pay, recipe.need, recipe.season, Boolean(recipe.gift), recipe.ingredients],
      [before.n, before.lv, before.pay, before.need, before.season, Boolean(before.gift), before.q],
      id,
    );
    assert.deepEqual(
      recipe.steps.map(({ text, verb, count, stir, scene }) => [text, verb, count, stir, scene]),
      before.steps.map(([text, verb, count, art, scene]) => [text, verb, count, art === 'stir', scene]),
      id,
    );
  }
});

test('crop amounts match the old uses()', () => {
  for (const id of Object.keys(old.R)) {
    const before = old.R[id];
    assert.deepEqual(
      Object.entries(data.RECIPES[id].crop),
      local(before.crop).map((plant) => [plant, old.uses(before, plant)]),
      id,
    );
  }
});

test('plants keep name, level and yield in garden order', () => {
  assert.deepEqual(
    Object.entries(data.PLANTS).map(([id, { name, level, yield: amount }]) => [id, name, level, amount]),
    Object.entries(local(old.PLANTS)).map(([id, [, name, level]]) => [id, name, level, old.YIELD[id]]),
  );
  assert.equal(data.PLANTS.limoni.gift, data.RECIPES.limone.gift);
});

test('levels, stars, pages, trophies, customers and colours match the old game', () => {
  assert.deepEqual(data.LEVELS.map(({ name, from }) => [name, from]), local(old.LV));
  assert.deepEqual(data.STARS, local(old.STARS));
  assert.deepEqual(data.PAGES.map(({ title, text }) => [title, text]), local(old.PAGES));
  assert.deepEqual(data.PAGES.map(({ from }) => from), [1, 3, 7]);
  assert.deepEqual(
    data.TROPHIES.map(({ id, name, goal }) => [id, name, goal]),
    Array.from(old.TRO, ([id, , name, goal]) => [id, name, goal]),
  );
  assert.deepEqual(
    Object.entries(data.CUSTOMERS).map(([id, { name, story }]) => [id, name, story]),
    Object.entries(local(old.WHO)).map(([id, [name, story]]) => [id, name, story]),
  );
  assert.deepEqual([data.SKINS, data.COLORS, data.HAIR_COLORS], local([old.SKIN, old.COL, old.HAIR]));
});

test('look option labels match the old wardrobe', () => {
  const source = readFileSync(new URL('../reference/rosmarino.html', import.meta.url), 'utf8');
  const labels = [...source.matchAll(/opt\('[^']+','\w+',\[([^\]]+)\]\)/g)].map(([, list]) => list.replaceAll("'", '').split(','));
  assert.deepEqual([data.HAIR_STYLES, data.TOPS, data.BOTTOMS, data.HATS], labels);
});

test('seasons match the old calendar', () => {
  data.SEASONS.forEach((season, month) => assert.equal(season, loadOldGame({ month }).SEASON(), `month ${month}`));
  assert.equal(data.SEASONS.length, 12);
});

test('the gift pool is the one the old game draws from', () => {
  const nonTools = Object.keys(old.ITEMS).filter((id) => !old.TOOLS.includes(id));
  assert.deepEqual(data.GIFT_POOL, nonTools.slice(0, 8));
});

test('the pizza is a new recipe', () => {
  const { steps, ...pizza } = data.RECIPES.pizza;
  assert.deepEqual(pizza, {
    name: 'Pizza di Rocco',
    article: 'la ',
    level: 1,
    gift: 'pizza',
    need: ['farina', 'lievito', 'mozzarella', 'olio', 'sale'],
    crop: { pomodori: 4, basilico: 1 },
    pay: 24,
    ingredients: 'Farina, lievito, mozzarella, olio, sale, 4 pomodori, basilico.',
  });
  assert.deepEqual(steps.map(({ verb, count, stir, scene }) => [verb, count, stir, scene]), [
    ['Aggiungi', 2, false, 'flour'],
    ['Impasta', 8, true, 'knead'],
    ['Allarga', 4, false, 'stretch'],
    ['Condisci', 3, false, 'topping'],
    ['Inforna', 1, false, 'oven'],
  ]);
  assert.deepEqual(data.ITEMS.mozzarella, { name: 'Mozzarella', price: 3, shop: 'ali', doses: 1 });
  assert.deepEqual(data.ITEMS.lievito, { name: 'Lievito', price: 1, shop: 'ali', doses: 1 });
});

test('the salad is made only with the garden, from the first level and in every season', () => {
  const { steps, ...salad } = data.RECIPES.insalata;
  assert.deepEqual(salad, {
    name: 'Insalata di pomodori',
    article: 'l’',
    level: 1,
    need: [],
    crop: { pomodori: 3, basilico: 1 },
    pay: 6,
    ingredients: '3 pomodori, basilico. L’olio e il sale li mette Nonna Regina.',
  });
  assert.deepEqual(steps.map(({ verb, count, stir, scene }) => [verb, count, stir, scene]), [
    ['Lava', 3, false, 'drain'],
    ['Taglia', 3, false, 'cutT'],
    ['Spezza', 3, false, 'brus'],
    ['Mescola', 8, true, 'salad'],
  ]);
  assert.ok(steps.some(({ text }) => text.includes('L’olio e il sale li mette Nonna Regina')));
});

test('four books, two for Cuoco and two for Chef, each gives its own recipe', () => {
  assert.deepEqual(data.BOOKS, {
    pizza: { name: 'La pizza di Rocco', price: 30, level: 2, note: 'La ricetta di Rocco' },
    polpette: { name: 'Le polpette di Polpetta', price: 40, level: 2, note: 'La ricetta di Polpetta' },
    gelato: { name: 'Il gelato di Marina', price: 60, level: 3, note: 'La ricetta di Marina' },
    lasagne: { name: 'Le lasagne della domenica', price: 80, level: 3, note: 'La ricetta della domenica' },
  });
  Object.keys(data.BOOKS).forEach((id) => assert.deepEqual([data.RECIPES[id].gift, data.RECIPES[id].level], [id, 1]));
  assert.deepEqual(data.ITEMS.carne, { name: 'Carne macinata', price: 4, shop: 'ali', doses: 1 });
  assert.deepEqual(data.ITEMS.latte, { name: 'Latte', price: 2, shop: 'ali', doses: 1 });
});

const BOOK_RECIPES = {
  polpette: {
    name: 'Polpette al sugo', article: 'le ', level: 1, gift: 'polpette',
    need: ['padella', 'carne', 'uova', 'olio', 'sale'], crop: { pomodori: 4, basilico: 1 }, pay: 22,
    ingredients: 'Carne macinata, 1 uovo, olio, sale, 4 pomodori, basilico.',
    steps: [
      ['Metti nella ciotola la carne, l’uovo e il sale', 'Aggiungi', 3, false, 'meat'],
      ['Impasta con le mani', 'Impasta', 8, true, 'knead'],
      ['Fai tante palline con le mani', 'Arrotola', 5, false, 'balls'],
      ['Taglia i pomodori', 'Taglia', 4, false, 'cutT'],
      ['Cuoci le polpette nel sugo e mescola piano', 'Mescola', 8, true, 'sauce'],
      ['Impiatta con il basilico', 'Guarnisci', 2, false, 'plate'],
    ],
  },
  gelato: {
    name: 'Gelato alla fragola', article: 'il ', level: 1, gift: 'gelato',
    need: ['latte', 'zucchero', 'uova'], crop: { fragole: 6 }, pay: 26,
    ingredients: 'Latte, zucchero, 1 uovo, 6 fragole.',
    steps: [
      ['Lava le fragole', 'Lava', 3, false, 'drain'],
      ['Taglia le fragole', 'Taglia', 4, false, 'cutF'],
      ['Mescola latte, uovo e zucchero', 'Mescola', 8, true, 'beat'],
      ['Gira la manovella della gelatiera', 'Gira', 5, false, 'churn'],
      ['Metti le palline nella coppetta', 'Servi', 3, false, 'scoop'],
    ],
  },
  lasagne: {
    name: 'Lasagne', article: 'le ', level: 1, gift: 'lasagne',
    need: ['teglia', 'mattarello', 'farina', 'uova', 'carne', 'latte', 'olio', 'sale'], crop: { pomodori: 4, basilico: 1 }, pay: 34,
    ingredients: 'Farina, 1 uovo, carne macinata, latte, olio, sale, 4 pomodori, basilico.',
    steps: [
      ['Fai la fontana di farina e rompi l’uovo', 'Aggiungi', 2, false, 'flour'],
      ['Impasta con le mani', 'Impasta', 8, true, 'knead'],
      ['Stendi la sfoglia col mattarello', 'Stendi', 5, false, 'roll'],
      ['Taglia i pomodori per il ragù', 'Taglia', 4, false, 'cutT'],
      ['Mescola il ragù', 'Mescola', 8, true, 'sauce'],
      ['Fai gli strati: sfoglia, ragù e besciamella', 'Aggiungi', 6, false, 'layers'],
      ['Inforna: nessun rischio di bruciarle', 'Inforna', 1, false, 'oven'],
    ],
  },
};

test('the recipes of the three new books are the approved ones', () => {
  for (const [id, expected] of Object.entries(BOOK_RECIPES)) {
    const { steps, ...recipe } = data.RECIPES[id];
    assert.deepEqual({ ...recipe, steps: steps.map(({ text, verb, count, stir, scene }) => [text, verb, count, stir, scene]) }, expected, id);
  }
});

test('there are fifteen recipes and 30 scenes', () => {
  const recipes = Object.values(data.RECIPES);
  assert.equal(recipes.length, 15);
  assert.equal(new Set(recipes.flatMap((recipe) => recipe.steps.map((step) => step.scene))).size, 30);
});

test('no text contains emoji', () => {
  const texts = (value) => (typeof value === 'string' ? [value] : Object.values(Object(value)).flatMap(texts));
  const all = texts({ ...data });
  assert.ok(all.length > 200);
  assert.deepEqual(all.filter((text) => /\p{Extended_Pictographic}/u.test(text)), []);
});
