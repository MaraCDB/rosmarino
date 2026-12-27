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

const [portraitDining, portraitGarden] = places;
const [landscapeDining, landscapeGarden] = places.slice(places.length / 2);
const numbers = (match) => match.slice(1).map(Number);
const plantAreas = (garden) => [...garden.matchAll(/translate\(([\d.]+) ([\d.]+)\)"><g role="button"[^>]*data-action="plant"[^>]*><rect data-hit="" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)]
  .map(numbers).map(([x, y, left, top, width, height]) => ({ left: x + left, top: y + top, right: x + left + width, bottom: y + top + height, soil: y }));
const overlap = (one, other) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;

test('the whole player fits inside the dining room', () => {
  const [halfWidth] = numbers(player(LOOK).match(/viewBox="-(\d+)/));
  [[portraitDining, 390], [landscapeDining, 600]].forEach(([dining, sceneWidth]) => {
    const [x, scale] = numbers(dining.match(/data-action="player"[\s\S]*?<g transform="translate\(([\d.]+) [\d.]+\) scale\(([\d.]+)\)"/));
    assert.ok(x + halfWidth * scale <= sceneWidth, `player ends at ${x + halfWidth * scale} of ${sceneWidth}`);
  });
});

test('plants never touch another planter at any stage', () => {
  [portraitGarden, landscapeGarden].map(plantAreas).forEach((areas) => {
    assert.equal(areas.length, 5);
    areas.forEach((area, index) => areas.slice(index + 1).forEach((other) => assert.ok(!overlap(area, other))));
  });
  const areas = plantAreas(portraitGarden);
  STAGES.forEach((stage) => {
    const garden = gardenPlace({ plots: PLOTS.map((plot) => ({ ...plot, stage, open: true })) });
    const [scale] = numbers(garden.match(/translate\(0 -5\) scale\(([\d.]+)\)"><g class="sway"/));
    const crown = Math.min(0, ...[...plantIcon('limoni', stage).matchAll(/cy="([-\d.]+)" rx="[\d.]+" ry="([\d.]+)"/g)].map(numbers).map(([y, radius]) => y - radius));
    assert.ok(areas[4].soil - 5 + crown * scale > areas[2].bottom, `stage ${stage}`);
  });
});

test('the corner tags of a wide phone leave the sun and the windows free', () => {
  const tags = [{ left: 0, top: 0, right: 115, bottom: 58 }, { left: 464, top: 0, right: 600, bottom: 58 }];
  const [sunX, sunY] = numbers(landscapeGarden.match(/translate\(([\d.]+) ([\d.]+)\)"><ellipse cx="0" cy="0" rx="40"/));
  const sun = { left: sunX - 40, top: sunY - 40, right: sunX + 40, bottom: sunY + 40 };
  const windows = [...landscapeDining.matchAll(/translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)"><g transform="translate\(0 0\)"><rect x="-8" y="-8" width="([\d.]+)"/g)]
    .map(numbers).map(([x, y, scale, width]) => ({ left: x - 14 * scale, top: y - 16 * scale, right: x + (width - 2) * scale, bottom: y + 94 * scale }));
  assert.equal(windows.length, 2);
  [sun, ...windows].forEach((shape) => tags.forEach((tag) => assert.ok(!overlap(shape, tag))));
});

test('garden and shop signs stay readable on the smallest console', () => {
  const smallestScale = 374 / 600;
  const garden = gardenPlace({ landscape: true, plots: PLOTS });
  const shop = shopPlace({ landscape: true, shop: 'for', shelves: [] });
  const sizes = [garden, shop].flatMap((drawing) => [...drawing.matchAll(/font-size="([\d.]+)"/g)].map(numbers).flat());
  assert.ok(sizes.length > 0);
  sizes.forEach((size) => assert.ok(size * smallestScale >= 11, `${size} units`));
});

test('a sown tomato shows a sprout and a mound, not the grown plant', () => {
  assert.notEqual(plantIcon('pomodori', 1), plantIcon('pomodori', 2));
  assert.match(plantIcon('pomodori', 1), /#a9683c/);
});
