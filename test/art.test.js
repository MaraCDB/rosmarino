import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BOOKS, COLORS, CUSTOMERS, HAIR_COLORS, HAIR_STYLES, HATS, BOTTOMS, ITEMS, PLANTS, SHOPS, SKINS, TOPS } from '../site/data.js';
import { itemIcon, plantIcon } from '../site/art/food.js';
import { customer, player, regina } from '../site/art/people.js';
import { diningRoom, gardenPlace, pantryPlace, shopPlace } from '../site/art/places.js';

const LOOK = { skin: 1, style: 0, hair: 1, top: 0, tc: 1, bot: 0, bc: 4, hat: 0, hc: 8, ap: 0 };
const STAGES = [0, 1, 2, 3];
const MOODS = ['calm', 'happy'];
const IDS = [...Object.keys(ITEMS), ...Object.keys(PLANTS)];
const withoutIds = (drawing) => drawing.replace(/(id="|url\(#|href="#)([a-z]+)-\d+/gi, '$1$2');
const assertAllDifferent = (drawings) => {
  drawings.forEach((drawing) => assert.match(drawing, /^<svg[\s\S]+<\/svg>$/));
  assert.equal(new Set(drawings.map(withoutIds)).size, drawings.length);
};

const SEATS = [
  { customer: 'ugo', orderId: 'one', items: [['spaghetti', 2], ['bruschetta', 1]], done: ['bruschetta'], ready: true, served: false },
  null,
  { customer: 'kiwi', orderId: 'three', items: [['frittata', 2]], done: ['frittata'], ready: false, served: true },
];
const PLOTS = Object.keys(PLANTS).map((id, index) => ({ id, stage: index % 4, open: index < 3, label: index < 3 ? 'Annaffia · 2 in dispensa' : 'Livello 3' }));
const places = [false, true].flatMap((landscape) => [
  diningRoom({ landscape, seats: SEATS, playerLook: LOOK, stains: 2 }),
  gardenPlace({ landscape, plots: PLOTS }),
  ...Object.keys(SHOPS).map((shop) => shopPlace({
    landscape,
    shop,
    shelves: shop === 'lib' ? [{ id: 'pizza', price: 30, taken: false }] : Object.keys(ITEMS).filter((id) => ITEMS[id].shop === shop).map((id, index) => ({ id, price: ITEMS[id].price, taken: index === 0 })),
  })),
  pantryPlace({ landscape, shelves: IDS.map((id, count) => ({ id, count })) }),
]);
const everyDrawing = [
  ...places,
  ...MOODS.flatMap((mood) => [regina({ mood }), ...Object.keys(CUSTOMERS).map((id) => customer(id, { mood }))]),
  ...[...IDS, ...Object.keys(BOOKS)].map(itemIcon),
  ...Object.keys(PLANTS).flatMap((id) => STAGES.map((stage) => plantIcon(id, stage))),
  player(LOOK, { stains: 6 }),
  readFileSync(new URL('../assets/logo.svg', import.meta.url), 'utf8'),
];
const buttonsOf = (drawing) => drawing.match(/<g role="button"[^>]*>/g) ?? [];

test('every customer, item and plant has its own drawing', () => {
  assertAllDifferent(MOODS.flatMap((mood) => [regina({ mood }), ...Object.keys(CUSTOMERS).map((id) => customer(id, { mood }))]));
  assertAllDifferent([...IDS, ...Object.keys(BOOKS)].map(itemIcon));
  assertAllDifferent(Object.keys(PLANTS).flatMap((id) => STAGES.map((stage) => plantIcon(id, stage))));
});

test('every look option changes the drawing', () => {
  const options = { skin: SKINS, style: HAIR_STYLES, hair: HAIR_COLORS, top: TOPS, tc: COLORS, bot: BOTTOMS, bc: COLORS, hat: HATS, hc: COLORS, ap: COLORS };
  Object.entries(options).forEach(([field, values]) => assertAllDifferent(values.map((_, index) => player({ ...LOOK, [field]: index }))));
  assertAllDifferent([0, 1, 2, 3, 4, 5, 6].map((stains) => player(LOOK, { stains })));
});

test('drawings contain no emoji and no external links', () => {
  everyDrawing.forEach((drawing) => {
    assert.doesNotMatch(drawing, /\p{Extended_Pictographic}/u);
    assert.doesNotMatch(drawing.replaceAll('xmlns="http://www.w3.org/2000/svg"', ''), /https?:|\/\/|<image|<script/);
    assert.doesNotMatch(drawing, /undefined|NaN|\[object/);
  });
});

test('touchable objects have a label', () => {
  const buttons = places.flatMap(buttonsOf);
  assert.ok(buttons.length > 0);
  buttons.forEach((button) => {
    assert.match(button, /aria-label="[^"]+"/);
    assert.match(button, /data-action="[a-z]+"/);
    assert.match(button, /data-value="[^"]+"/);
  });
});

test('every place offers its objects in both shapes', () => {
  const values = (drawing, action) => buttonsOf(drawing).filter((button) => button.includes(`data-action="${action}"`)).map((button) => button.match(/data-value="([^"]+)"/)[1]);
  const half = places.length / 2;
  [places.slice(0, half), places.slice(half)].forEach(([dining, garden, ...rest]) => {
    assert.deepEqual(values(dining, 'customer'), ['one', 'three']);
    assert.equal(values(dining, 'regina').length, 1);
    assert.equal(values(dining, 'player').length, 1);
    assert.deepEqual(values(garden, 'plant'), Object.keys(PLANTS));
    const pantry = rest.pop();
    assert.deepEqual(values(pantry, 'item').sort(), [...IDS].sort());
    rest.forEach((shop) => assert.deepEqual(values(shop, 'shop'), Object.keys(SHOPS)));
    assert.deepEqual(rest.flatMap((shop) => values(shop, 'product')).sort(), [...Object.keys(ITEMS), ...Object.keys(BOOKS)].sort());
  });
});

test('drawings on the same page never share an id', () => {
  const ids = everyDrawing.flatMap((drawing) => [...drawing.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]));
  assert.equal(new Set(ids).size, ids.length);
});
