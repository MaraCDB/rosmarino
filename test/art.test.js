import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { BOOKS, COLORS, CUSTOMERS, HAIR_COLORS, HAIR_STYLES, HATS, BOTTOMS, ITEMS, PLANTS, RECIPES, SHOPS, SKINS, TOPS } from '../site/data.js';
import { albumDrawing, albumPlace, cardsPerPage } from '../site/art/album.js';
import { dishIcon, itemIcon, plantIcon } from '../site/art/food.js';
import { kitchenScene } from '../site/art/kitchen.js';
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
const PLOTS = Object.keys(PLANTS).map((id, index) => ({ id, stage: index % 4, open: index < 3, ...(index < 3 ? { label: 'Annaffia', count: 2 } : { label: 'Livello 3' }) }));
const stockOf = (shop) => (shop === 'lib' ? Object.keys(BOOKS) : Object.keys(ITEMS).filter((id) => ITEMS[id].shop === shop));
const shelvesOf = (shop) => stockOf(shop).map((id, index) => ({ id, price: (ITEMS[id] ?? BOOKS[id]).price, taken: shop !== 'lib' && index === 0 }));
const LONG_TEXT = '«Mia madre diceva che la sfoglia è pronta quando ci vedi attraverso la finestra.»';
const CARDS = {
  dish: { recipe: 'spaghetti', stars: 1, note: '17 porzioni su 50' }, customer: { customer: 'ugo', note: '3 visite', text: LONG_TEXT }, keepsake: { recipe: 'pizza', customer: 'kiwi', note: '15 porzioni', detail: 'Bruna la fornaia' },
  chapter: { text: LONG_TEXT }, trophy: { detail: 'Prenditi più di 2 minuti per una ricetta' },
};
const TABS = ['piatti', 'clienti', 'ricordi', 'ricettario'].map((id, index) => ({ id, name: id, label: id, selected: index === 0 }));
const albumOf = (drawing, kind) => albumPlace({
  drawing, tabs: TABS, page: 1, pages: 3,
  entries: Array.from({ length: cardsPerPage(kind, drawing !== 'portrait') }, (_, index) => ({ kind, label: kind, title: 'Spaghetti al pomodoro', open: index > 0, ...CARDS[kind] })),
});
const albumsOf = (drawing) => [...Object.keys(CARDS).map((kind) => albumOf(drawing, kind)), albumPlace({ drawing, tabs: TABS, page: 0, pages: 1, entries: [], empty: LONG_TEXT })];
const places = [false, true].flatMap((landscape) => [
  diningRoom({ landscape, seats: SEATS, playerLook: LOOK, stains: 2 }),
  gardenPlace({ landscape, plots: PLOTS }),
  ...Object.keys(SHOPS).map((shop) => shopPlace({ landscape, shop, shelves: shelvesOf(shop) })),
  pantryPlace({ landscape, shelves: IDS.map((id, count) => ({ id, count })) }),
  ...albumsOf(landscape ? 'landscape' : 'portrait'),
]);
const shortAlbums = albumsOf('short');
const lowAlbums = albumsOf('low');
const kitchenSteps = [false, true].flatMap((landscape) => Object.entries(RECIPES).flatMap(([recipe, { steps }]) => steps.map((step) => ({
  recipe, step, drawings: Array.from({ length: step.count + 1 }, (_, taps) => kitchenScene(step.scene, { recipe, taps, total: step.count, landscape })),
}))));
const everyDrawing = [
  ...places,
  ...shortAlbums,
  ...lowAlbums,
  ...kitchenSteps.flatMap(({ drawings }) => drawings),
  ...Object.keys(RECIPES).map(dishIcon),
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

const values = (drawing, action) => buttonsOf(drawing).filter((button) => button.includes(`data-action="${action}"`)).map((button) => button.match(/data-value="([^"]+)"/)[1]);

test('places emit only the actions the game handles', () => {
  const actions = new Set(places.flatMap(buttonsOf).map((button) => button.match(/data-action="([a-z]+)"/)[1]));
  assert.deepEqual([...actions].sort(), ['customer', 'look', 'page', 'pick', 'plant', 'regina', 'shop', 'tab', 'wardrobe']);
});

test('every shop shows its whole stock in both shapes', () => {
  [false, true].forEach((landscape) => Object.keys(SHOPS).forEach((shop) => {
    assert.deepEqual(values(shopPlace({ landscape, shop, shelves: shelvesOf(shop) }), 'pick'), stockOf(shop));
  }));
});

test('every place offers its objects in both shapes', () => {
  const half = places.length / 2;
  [places.slice(0, half), places.slice(half)].forEach(([dining, garden, ...rest]) => {
    assert.deepEqual(values(dining, 'customer'), ['one', 'three']);
    assert.equal(values(dining, 'regina').length, 1);
    assert.equal(values(dining, 'wardrobe').length, 1);
    assert.deepEqual(values(garden, 'plant'), Object.keys(PLANTS));
    const albums = rest.splice(-albumsOf('portrait').length);
    albums.forEach((album, index) => {
      assert.deepEqual(values(album, 'tab'), TABS.map(({ id }) => id));
      assert.deepEqual(values(album, 'page'), index < albums.length - 1 ? ['previous', 'next'] : []);
    });
    const pantry = rest.pop();
    assert.deepEqual(values(pantry, 'look').sort(), [...IDS].sort());
    rest.forEach((shop) => assert.deepEqual(values(shop, 'shop'), Object.keys(SHOPS)));
    assert.deepEqual(rest.flatMap((shop) => values(shop, 'pick')).sort(), [...Object.keys(ITEMS), ...Object.keys(BOOKS)].sort());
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
const overlap = (one, other, slack = 0) => one.left + slack < other.right && other.left + slack < one.right && one.top + slack < other.bottom && other.top + slack < one.bottom;

test('the whole player fits inside the dining room', () => {
  const [halfWidth] = numbers(player(LOOK).match(/viewBox="-(\d+)/));
  [[portraitDining, 390], [landscapeDining, 600]].forEach(([dining, sceneWidth]) => {
    const [x, scale] = numbers(dining.match(/data-action="wardrobe"[\s\S]*?<g transform="translate\(([\d.]+) [\d.]+\) scale\(([\d.]+)\)"/));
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

const PORTRAIT_PHONE = 351 / 390;
const SMALLEST_CONSOLE = 374 / 600;
const SHORT_PHONE = 336 / 600;
const LOW_WINDOW = 426 / 600;
const shapes = [[places.slice(0, places.length / 2), PORTRAIT_PHONE, 1], [places.slice(places.length / 2), SMALLEST_CONSOLE, 1], [shortAlbums, SHORT_PHONE, 0], [lowAlbums, LOW_WINDOW, 0]];

test('garden, shop, pantry and album texts stay readable on the smallest screens', () => {
  shapes.forEach(([drawings, scale, dining]) => drawings.slice(dining).forEach((drawing) => {
    const sizes = [...drawing.matchAll(/font-size="([\d.]+)"/g)].flatMap(numbers);
    assert.ok(sizes.length > 0);
    sizes.forEach((size) => assert.ok(size * scale >= 11, `${size} units`));
  }));
});

const touchAreas = (drawing) => {
  const spots = [{ x: 0, y: 0, scale: 1 }];
  return [...drawing.matchAll(/<g\b[^>]*>|<\/g>|<rect data-hit=""[^>]*>/g)].flatMap(([tag]) => {
    const current = spots.at(-1);
    if (tag === '</g>') {
      spots.pop();
      return [];
    }
    if (tag.startsWith('<g')) {
      const [x, y] = numbers(tag.match(/translate\(([-\d.]+) ([-\d.]+)\)/) ?? ['', 0, 0]);
      const [scale] = numbers(tag.match(/scale\(([\d.]+)\)/) ?? ['', 1]);
      spots.push({ x: current.x + x * current.scale, y: current.y + y * current.scale, scale: current.scale * scale });
      return [];
    }
    const [x, y, width, height] = numbers(tag.match(/x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/)).map((value) => value * current.scale);
    return [{ left: current.x + x, top: current.y + y, right: current.x + x + width, bottom: current.y + y + height }];
  });
};

test('touch areas are at least 44 pixels and never overlap', () => {
  const fullSeats = SEATS.map((order) => order ?? { ...SEATS[0], customer: 'marina', orderId: 'two' });
  const fullRooms = [false, true].map((landscape) => diningRoom({ landscape, seats: fullSeats, playerLook: LOOK }));
  shapes.forEach(([drawings, scale], shape) => [...fullRooms.slice(shape, shape + 1), ...drawings].forEach((drawing) => {
    const areas = touchAreas(drawing);
    assert.equal(areas.length, buttonsOf(drawing).length);
    areas.forEach((area, index) => {
      const side = Math.min(area.right - area.left, area.bottom - area.top) * scale;
      assert.ok(side >= 44, `${side} pixels`);
      areas.slice(index + 1).forEach((other) => assert.ok(!overlap(area, other, 0.01), JSON.stringify([area, other])));
    });
  }));
});

test('the album fits its drawing: nothing to touch lies outside the visible part', () => {
  ['portrait', 'short', 'low', 'landscape'].forEach((drawing) => albumsOf(drawing).forEach((album) => {
    const [left, top, width, height] = numbers(album.match(/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/));
    touchAreas(album).forEach((area) => assert.ok(area.left >= left && area.top >= top && area.right <= left + width && area.bottom <= top + height, `${drawing} ${JSON.stringify(area)}`));
  }));
});

test('the album drawing follows the space of the upright screen, not its height alone', () => {
  const drawings = {
    '360x641': 'short', '360x680': 'short', '360x720': 'short', '360x800': 'portrait', '375x667': 'short', '375x812': 'portrait', '412x732': 'short', '320x568': 'short',
    '375x500': 'low', '450x500': 'low', '375x548': 'short', '500x560': 'short', '560x600': 'short', '600x640': 'short', '768x1024': 'portrait',
  };
  Object.entries(drawings).forEach(([size, drawing]) => assert.equal(albumDrawing(...size.split('x').map(Number)), drawing, size));
});

const foodsOf = (recipeId) => new Set([dishIcon(recipeId), ...kitchenSteps.filter(({ recipe }) => recipe === recipeId).flatMap(({ drawings }) => drawings)]
  .flatMap((drawing) => [...drawing.matchAll(/data-food="([^"]+)"/g)].map(([, id]) => id)));

test('every step of every recipe has a scene that changes at each tap', () => {
  const counterColor = '#e8a862';
  kitchenSteps.forEach(({ recipe, step, drawings }) => {
    drawings.forEach((drawing) => assert.match(drawing, /^<svg[\s\S]+<\/svg>$/));
    const counters = drawings.map((drawing) => withoutIds(drawing.split(counterColor)[1]));
    assert.equal(new Set(counters).size, step.count + 1, `${recipe} ${step.scene}`);
  });
});

test('every stirring step shows a tool to move', () => {
  const stirring = kitchenSteps.filter(({ step }) => step.stir);
  assert.ok(stirring.length > 0);
  stirring.forEach(({ drawings }) => drawings.forEach((drawing) => assert.equal(drawing.match(/data-spoon/g)?.length, 1)));
});

test('the grocery sells eleven products and the pantry holds thirteen goods', () => {
  assert.equal(stockOf('ali').length, 11);
  assert.equal(IDS.filter((id) => ITEMS[id] && ITEMS[id].shop !== 'cas').length, 13);
});

test('five taps make seven meatballs, and all seven reach the pan, the plate and the dish', () => {
  const count = (drawing) => drawing.match(/rx="10" ry="9"/g)?.length ?? 0;
  const stepsOf = (scene) => kitchenSteps.filter(({ recipe, step }) => recipe === 'polpette' && step.scene === scene);
  assert.deepEqual(stepsOf('balls').map(({ step, drawings }) => [step.count, count(drawings.at(-1))]), [[5, 7], [5, 7]]);
  ['sauce', 'plate'].flatMap(stepsOf).forEach(({ drawings }) => drawings.forEach((drawing) => assert.equal(count(drawing), 7)));
  assert.equal(count(dishIcon('polpette')), 7);
});

test('the lasagne get their basil only on the served dish', () => {
  const tray = kitchenSteps.filter(({ recipe, step }) => recipe === 'lasagne' && ['layers', 'oven'].includes(step.scene));
  assert.equal(tray.length, 4);
  tray.forEach(({ drawings }) => drawings.forEach((drawing) => assert.doesNotMatch(drawing, /data-food="basilico"/)));
  assert.match(dishIcon('lasagne'), /data-food="basilico"/);
});

test('fifteen different dishes', () => {
  const dishes = Object.keys(RECIPES).map(dishIcon);
  assert.equal(dishes.length, 15);
  assertAllDifferent(dishes);
});

test('lemon spaghetti never show the tomato sauce', () => {
  assert.ok(foodsOf('spaghetti').has('sauce'));
  assert.ok(foodsOf('limone').has('spaghetti'));
  assert.ok(!foodsOf('limone').has('sauce'));
  assert.ok(!foodsOf('limone').has('pomodori'));
});

test('the salad shows only what grows in the garden, until Nonna Regina adds oil and salt', () => {
  const foodsIn = (drawing) => new Set([...drawing.matchAll(/data-food="(\w+)"/g)].map(([, food]) => food));
  assert.deepEqual([...foodsIn(dishIcon('insalata'))].sort(), ['basilico', 'pomodori']);
  for (const scene of ['drain', 'cutT', 'brus']) {
    for (let taps = 0; taps <= 3; taps++) {
      for (const food of foodsIn(kitchenScene(scene, { recipe: 'insalata', taps, total: 3 }))) assert.ok(['basilico', 'pomodori'].includes(food), `${scene} ${taps}: ${food}`);
    }
  }
  const bowl = foodsIn(kitchenScene('salad', { recipe: 'insalata', taps: 8, total: 8 }));
  for (const food of ['basilico', 'olio', 'pomodori', 'sale']) assert.ok(bowl.has(food), food);
});

test('the dishes of the new books show only the foods of their recipe', () => {
  const allowed = {
    polpette: ['basilico', 'carne', 'olio', 'pomodori', 'sale', 'sauce', 'uova'],
    gelato: ['fragole', 'latte', 'uova', 'zucchero'],
    lasagne: ['basilico', 'carne', 'farina', 'latte', 'olio', 'pomodori', 'sale', 'sauce', 'uova'],
  };
  for (const [recipe, foods] of Object.entries(allowed)) assert.deepEqual([...foodsOf(recipe)].filter((food) => !foods.includes(food)), [], recipe);
  for (const food of ['carne', 'uova', 'sale', 'pomodori', 'basilico']) assert.ok(foodsOf('polpette').has(food), food);
  for (const food of ['fragole', 'latte', 'uova', 'zucchero']) assert.ok(foodsOf('gelato').has(food), food);
  for (const food of ['farina', 'uova', 'carne', 'latte', 'pomodori', 'basilico']) assert.ok(foodsOf('lasagne').has(food), food);
});

test('the same step shows the food of its own recipe', () => {
  const foodsIn = (scene, recipe, taps, total) => new Set([...kitchenScene(scene, { recipe, taps, total }).matchAll(/data-food="(\w+)"/g)].map(([, food]) => food));
  assert.ok(foodsIn('knead', 'polpette', 4, 8).has('carne') && !foodsIn('knead', 'polpette', 4, 8).has('farina'));
  assert.ok(foodsIn('sauce', 'polpette', 8, 8).has('carne') && foodsIn('sauce', 'lasagne', 8, 8).has('carne'));
  assert.ok(!foodsIn('sauce', 'spaghetti', 8, 8).has('carne'));
  assert.deepEqual([...foodsIn('drain', 'gelato', 2, 3)], ['fragole']);
  assert.ok(foodsIn('beat', 'gelato', 4, 8).has('latte') && !foodsIn('beat', 'frittata', 4, 8).has('latte'));
});

test('soup never shows spaghetti', () => {
  assert.ok(foodsOf('vellutata').has('zucchine'));
  assert.ok(!foodsOf('vellutata').has('spaghetti'));
  assert.ok(!foodsOf('vellutata').has('sauce'));
});

test('a sown tomato shows a sprout and a mound, not the grown plant', () => {
  assert.notEqual(plantIcon('pomodori', 1), plantIcon('pomodori', 2));
  assert.match(plantIcon('pomodori', 1), /#a9683c/);
});
