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
  assert.deepEqual(Object.keys(data.ITEMS), [...Object.keys(expected), 'mozzarella', 'lievito']);
  assert.deepEqual(data.TOOLS, local(old.TOOLS));
});

test('every old recipe keeps level, pay, need, season and step counts', () => {
  const ids = Object.keys(old.R);
  assert.equal(ids.length, 10);
  assert.deepEqual(Object.keys(data.RECIPES), [...ids, 'pizza', 'insalata']);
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
  assert.deepEqual(data.BOOKS.pizza, { name: 'La pizza di Rocco', price: 30, level: 2 });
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

test('there are twelve recipes and 24 scenes', () => {
  const recipes = Object.values(data.RECIPES);
  assert.equal(recipes.length, 12);
  assert.equal(new Set(recipes.flatMap((recipe) => recipe.steps.map((step) => step.scene))).size, 24);
});

test('no text contains emoji', () => {
  const texts = (value) => (typeof value === 'string' ? [value] : Object.values(Object(value)).flatMap(texts));
  const all = texts({ ...data });
  assert.ok(all.length > 200);
  assert.deepEqual(all.filter((text) => /\p{Extended_Pictographic}/u.test(text)), []);
});
