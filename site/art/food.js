import { BOOKS, ITEMS, PLANTS } from '../data.js';
import { INK, at, blob, box, clipped, flat, flatPath, line, oval, path, picture, rope, stroke } from './draw.js';

const thin = line(3);
const LEAF = '#3aa655';
const leaf = (x, y, size, angle, color = LEAF) => at(x, y, path('M0 0Q-6-7 0-15Q6-7 0 0Z', color, line(2.6 / size)) + stroke('M0-2V-9', 1.6 / size, '#23703a'), size, angle);

const wheat = (x, y, scale = 1) => at(x, y, stroke('M0 9V-3', 1.8, '#c98a1d') + [[-3, 2], [3, 2], [-3, -3], [3, -3], [0, -7]].map(([dx, dy]) => flat(dx, dy, 2.2, 3, '#efb23a')).join(''), scale);
const tomato = `${oval(20, 23, 14, 12.5, '#d0341f', thin)}${flat(18.5, 21.5, 11.5, 10, '#ef4f3c')}${flat(13, 18, 3.6, 2.2, '#fff', 0.65)}${path('M20 14L12 11L15 16.5L13 20L20 17.5L27 20L25 16.5L28 11Z', LEAF, line(2.4))}${stroke('M20 13q0-5 4-7', 3)}`;
const strawberry = `${path('M20 36Q5 27 7 16Q12 9 20 13Q28 9 33 16Q35 27 20 36Z', '#ef4f3c', thin)}${flat(13, 18, 3.4, 2.2, '#fff', 0.55)}${[[14, 24], [20, 20], [26, 23], [20, 28], [27, 17]].map(([x, y]) => flat(x, y, 1.3, 1.9, '#ffe27a')).join('')}${path('M20 15L9 14L14 9L12 5L20 8L28 5L26 9L31 14Z', LEAF, line(2.6))}`;
const lemon = `${path('M5 24Q8 11 21 10Q29 10 32 16L37 19Q36 24 32 25Q28 35 17 34Q7 33 5 24Z', '#ffc629', thin)}${flatPath('M9 23Q12 14 21 13Q15 18 14 26Z', '#ffe98c')}${flat(24, 28, 1, 1, '#d99a12')}${flat(28, 23, 1, 1, '#d99a12')}${flat(22, 21, 1, 1, '#d99a12')}${leaf(20, 11, 0.85, 40)}`;
const zucchini = `${path('M7 34Q2 29 8 22L23 9Q29 5 33 9Q36 14 31 19L18 32Q12 37 7 34Z', '#4aa84a', thin)}${stroke('M10 29L28 12M15 31L31 16', 2.2, '#8fd68a')}${path('M29 9L33 4L37 8L33 13Z', '#c9d86a', line(2.6))}`;
const basil = `${stroke('M20 37V20', 3.4)}${leaf(20, 33, 1.05, -72, '#46b95a')}${leaf(20, 33, 1.05, 72, '#46b95a')}${leaf(20, 25, 1.2, -52)}${leaf(20, 25, 1.2, 52)}${leaf(20, 21, 1.25, 0, '#5ccb6c')}`;
const CROPS = { basilico: basil, pomodori: tomato, zucchine: zucchini, fragole: strawberry, limoni: lemon };

const pizzaSlice = path('M9 13Q20 6 31 13L20 34Z', '#ffd35c', line(2.6)) + path('M7 13Q20 3 33 13Q32 17 29 15Q20 9 11 15Q8 17 7 13Z', '#d98a3c', line(2.6)) + flat(16.5, 17.5, 2.6, 2.6, '#ef4f3c') + flat(23.5, 19, 2.6, 2.6, '#ef4f3c') + flat(20, 25, 2.2, 2.2, '#ef4f3c');

const ITEM_DRAWINGS = {
  spaghetti: path('M11 5H29L25 20L30 36H10L15 20Z', '#ffd35c', thin) + stroke('M15.5 7L19 20L15 34M20 7V34M24.5 7L21 20L25 34', 1.8, '#d99a12') + box(12.5, 17, 15, 6, 3, '#ef4f3c', line(2.6)) + path('M20 20L12 14V26ZM20 20L28 14V26Z', '#ef4f3c', line(2.4)) + oval(20, 20, 2.4, 2.4, '#ff8a75', line(2)),
  olio: box(16.5, 3, 7, 6, 2, '#a55f30', line(2.8)) + path('M16 9H24V14Q31 18 31 24V34Q31 37 28 37H12Q9 37 9 34V24Q9 18 16 14Z', '#b9cf3f', thin) + stroke('M12.5 24Q13 20 16 18', 2.4, '#eef7a8') + box(9, 23, 22, 10, 1, '#fff6d9', line(2.4)) + oval(18, 28, 3.4, 2.8, '#7a9a2c', line(1.8)) + leaf(21, 28, 0.42, 70),
  sale: path('M8 11L13 5H31L33 11V36H8Z', '#3f8ae8', thin) + path('M8 11H33', 'none', thin) + path('M22 5l6-3 3 3', '#e6ebf5', line(2.4)) + box(12, 16, 17, 15, 3, '#fff', line(2.4)) + [[16, 27, 45], [21, 26, 20], [25, 28, 45], [20, 21, 45]].map(([x, y, angle]) => at(x, y, box(-2, -2, 4, 4, 0.6, '#bcd8f7', line(1.5)), 1, angle)).join(''),
  aglio: path('M20 4Q21 11 27 15Q36 20 34 28Q31 36 20 35Q9 36 6 28Q4 20 13 15Q19 11 17 5Z', '#fffaf2', thin) + flatPath('M29 17Q35 22 32 29Q29 33 23 33Q30 27 29 17Z', '#e3cdea') + stroke('M20 13Q11 21 16 34M20 13Q29 21 24 34', 2.4, '#b98fc9') + stroke('M15 36l-1 2M20 36v2M25 36l1 2', 2.2),
  pane: path('M4 25Q3 11 20 10T36 25Q36 33 29 33H11Q4 33 4 25Z', '#c9793f', thin) + flatPath('M7 23Q8 13 20 12.5T33 22Q30 27 20 27T7 23Z', '#e9a55d') + stroke('M12 21l4-6M19 21l4-7M26 21l4-5', 3.4, '#ffe9b0'),
  uova: oval(13, 17, 7, 9, '#fff3e0', thin) + oval(27, 17, 7, 9, '#fff3e0', thin) + oval(20, 15, 7.5, 9.5, '#f6cfa2', thin) + flat(17.5, 11, 2, 2.8, '#fff', 0.7) + path('M3 21Q8 25 11.5 21Q16 26 20 21Q24 26 28.5 21Q32 25 37 21L34 34H6Z', '#8d93c4', thin) + stroke('M12 27l1 4M20 28v3M28 27l-1 4', 2.2, '#666da6'),
  farina: path('M10 9H30L33 36H7Z', '#f3dcb4', thin) + path('M9 4H31V11Q20 13 9 11Z', '#e5c48f', thin) + stroke('M9 7.5H31', 1.8, '#b98e52') + oval(20, 23.5, 8.5, 9, '#fff', line(2.4)) + wheat(20, 24, 0.95),
  burro: path('M4 25L12 16H36V29L29 35H4Z', '#ffe58a', thin) + path('M4 25H28L36 16M28 25V35', 'none', thin) + flatPath('M5.6 26.5H26.5V33.5H5.6Z', '#ffd24d') + path('M14 25H28L36 16V29L29 35H14Z', '#e6ebf5', thin) + path('M28 25V35M28 25L36 16M14 25H28', 'none', line(2.4)) + flat(21, 30, 3.6, 2.4, '#3f8ae8'),
  zucchero: box(12, 9, 9, 9, 1.6, '#fff', line(2.6)) + box(21, 10, 9, 9, 1.6, '#fff', line(2.6)) + at(20, 8, box(-4.5, -4.5, 9, 9, 1.6, '#fff', line(2.6)), 1, 14) + path('M4 18H36Q35 34 20 34T4 18Z', '#ff8fb1', thin) + stroke('M9 22Q11 29 16 30', 2.4, '#ffd0dd') + path('M13 34H27L28 37H12Z', '#ff8fb1', line(2.6)),
  mozzarella: path('M20 5Q23 8 21 12Q34 13 35 24Q34 35 20 35T5 24Q6 13 19 12Q17 8 20 5Z', '#fffdf6', thin) + flatPath('M29 15Q36 23 30 30Q25 34 17 33Q28 28 29 15Z', '#dfe3f0') + stroke('M14 12Q20 15 26 12', 2.6, '#e2a94c') + flat(13, 20, 3, 4, '#fff') + leaf(12, 34, 0.75, -60) + leaf(12, 34, 0.75, -15, '#46b95a'),
  lievito: path('M8 6L11 8L14 6L17 8L20 6L23 8L26 6L29 8L32 6V34L29 32L26 34L23 32L20 34L17 32L14 34L11 32L8 34Z', '#ffb347', thin) + box(11, 12, 18, 16, 3, '#fff3d9', line(2.4)) + path('M13 25Q12 17 20 16T27 25Z', '#f6cfa2', line(2.2)) + stroke('M17 21h1M22 20h1M20 23h1', 1.8, '#a55f30'),
  pentola: stroke('M4 20H36', 7) + stroke('M4 20H36', 2.4, '#8d93a8') + path('M8 16H32V31Q32 35 28 35H12Q8 35 8 31Z', '#3f8ae8', thin) + stroke('M12.5 21V29', 2.8, '#a9cdfb') + path('M7 16Q8 8 20 8T33 16Z', '#8fbcf7', thin) + oval(20, 6.5, 3, 2.6, '#ffc629', line(2.4)),
  mattarello: at(20, 20, box(-19, -2.8, 38, 5.6, 2.8, '#c9793f', thin) + box(-12, -6.5, 24, 13, 4, '#f0ad68', thin) + stroke('M-8-2.6H4', 2.2, '#ffd9a0'), 1, -42),
  teglia: path('M3 19L6 31Q20 36 34 31L37 19Z', '#e2703a', thin) + stroke('M9 25l1 6M14.5 27l.6 6M20 28v5.5M25.5 27l-.6 6M31 25l-1 6', 2.2, '#a8481d') + oval(20, 18, 17.5, 7, '#f79a62', thin) + oval(20, 18.8, 12.5, 4.2, '#c9562a', line(2)),
  padella: rope('M27 23L36 33', 3.4, '#a55f30', 2.6) + oval(17, 17, 13.5, 12.5, '#5a6080', thin) + oval(17, 16.4, 9.6, 8.6, '#3c4163', line(2)) + stroke('M10.5 15Q12 10.5 17 10', 2.4, '#8d93b8'),
  scolapasta: stroke('M4 17Q-1 17 3 22M36 17Q41 17 37 22', 3) + path('M4 16H36Q35 33 20 33T4 16Z', '#16918d', thin) + flatPath('M7 18H15Q13 27 17 31Q8 29 7 18Z', '#5cc4bf') + [[11, 21], [17, 21], [23, 21], [29, 21], [14, 26], [20, 26], [26, 26]].map(([x, y]) => flat(x, y, 1.6, 1.6, INK)).join('') + oval(20, 15, 17, 3.8, '#8fdcd7', line(2.8)) + path('M14 33H26L27 36H13Z', '#16918d', line(2.6)),
};

const BOOK_DRAWINGS = {
  pizza: path('M8 4H31Q34 4 34 7V33H10Q6 33 6 30V7Q6 4 8 4Z', '#d0341f', thin) + flatPath('M12 5.5H31Q32.5 5.5 32.5 7V28H12Z', '#ef4f3c') + path('M34 28H10Q6 28 6 31.5T10 36H34Z', '#fff6e2', thin) + stroke('M12 32H31', 1.6, '#b9bccb') + stroke('M12 5V28', 2.4, '#a8261a') + oval(23, 16, 9, 9, '#fff6e2', line(2.2)) + at(12.6, 7.4, pizzaSlice, 0.52),
};

const ICONS = { ...ITEM_DRAWINGS, ...CROPS, ...BOOK_DRAWINGS };
const NAMES = Object.fromEntries([ITEMS, PLANTS, BOOKS].flatMap((group) => Object.entries(group).map(([id, { name }]) => [id, name])));

/** Name of an ingredient, a tool, a crop or a book. */
export const nameOf = (id) => NAMES[id];

/** Icon of an ingredient, a tool, a crop or a book to place inside a scene: 40 x 40, from the top left corner. */
export const itemFigure = (id) => ICONS[id];

/** Icon of an ingredient, a tool, a crop or a book, alone. */
export const itemIcon = (id) => picture('-1 -1 42 42', ICONS[id], 'aria-hidden="true"');

/** A finished dish to place inside a scene: the origin is the center of the plate, 80 wide. A covered plate until every recipe has its drawing. */
export const dish = () => oval(0, 6, 40, 13, '#fff', line(4)) + flat(0, 4.5, 31, 8, '#e3e7f3')
  + path('M-28 4Q-27-26 0-26T28 4Q0 13-28 4Z', '#b9c4dc', line(4)) + clipped('<path d="M-28 4Q-27-26 0-26T28 4Q0 13-28 4Z"/>', flatPath('M-30 14V-30H8Q19-14 14 14Z', '#dbe3f2') + stroke('M-18-3Q-16-15-7-18', 4.5, '#fff'))
  + path('M-28 4Q-27-26 0-26T28 4Q0 13-28 4Z', 'none', line(4)) + oval(0, -30, 5, 4.5, '#ffc629', line(3.5));

const stem = (d, color = LEAF, width = 5) => stroke(d, width + 5) + stroke(d, width, color);
const growingLeaf = (x, y, size, angle, color) => at(x, y, path('M0 0Q-9-8-7-18Q-4-27 0-30Q4-27 7-18Q9-8 0 0Z', color, line(3.6 / size)) + stroke('M0-5V-20', 2.2 / size, '#23703a'), size, angle);
const seedling = (color) => stem('M0 2V-12', LEAF, 4) + growingLeaf(0, -9, 0.62, -58, color) + growingLeaf(0, -9, 0.62, 58, color);
const small = (id, x, y, scale, angle = 0) => at(x, y, `<g transform="translate(-20 -20)">${CROPS[id]}</g>`, scale, angle);
const blossom = (x, y, color, size = 1) => at(x, y, blob([[0, -5, 4], [5, -1, 4], [3, 5, 4], [-3, 5, 4], [-5, -1, 4]], color, 2.6) + flat(0, 0.5, 2.8, 2.8, '#ffc629'), size);

const bush = (leaves, color) => leaves.map(([x, y, size, angle], index) => growingLeaf(x, y, size, angle, index % 2 ? color : '#5ccb6c')).join('');
const cane = rope('M0 4V-86', 4, '#d9a05b', 2.5);
const tomatoPlant = cane + stem('M0 2Q-7-20 0-38T0-74') + bush([[-3, -16, 1, -72], [3, -20, 1, 70], [-2, -38, 1, -62], [2, -42, 1, 64], [0, -58, 0.95, -48], [0, -60, 0.95, 48], [0, -68, 0.8, 0]], '#3aa655');
const marrowPlant = bush([[-4, 0, 1.45, -66], [4, 0, 1.45, 66], [-6, -2, 1.5, -34], [6, -2, 1.5, 34], [0, -2, 1.65, 0]], '#3aa655');
const strawberryPlant = bush([[-6, 0, 1.15, -76], [6, 0, 1.15, 76], [-7, -2, 1.2, -44], [7, -2, 1.2, 44], [-3, -4, 1.2, -14], [4, -4, 1.2, 16]], '#3aa655');
const lemonTree = (extra) => rope('M0 4V-34', 9, '#a55f30', 3) + stem('M0-28L-14-44M0-28L14-44', '#a55f30', 5)
  + blob([[-24, -52, 17], [24, -52, 17], [-13, -70, 18], [13, -70, 18], [0, -50, 20]], '#3aa655') + blob([[-18, -60, 9], [-4, -74, 10], [8, -60, 8]], '#5ccb6c', 0) + extra;

const PLANT_DRAWINGS = {
  basilico: [
    seedling('#5ccb6c'),
    stem('M0 2V-26') + bush([[0, -4, 0.95, -66], [0, -4, 0.95, 66], [0, -16, 0.95, -44], [0, -16, 0.95, 44], [0, -22, 0.9, 0]], '#46b95a'),
    stem('M-12 2V-28M12 2V-28M0 2V-46') + bush([[-14, -4, 1.1, -74], [14, -4, 1.1, 74], [-12, -18, 1.15, -52], [12, -18, 1.15, 52], [-3, -14, 1, -24], [3, -14, 1, 24], [-3, -34, 1.2, -46], [3, -34, 1.2, 46], [0, -40, 1.3, 0]], '#46b95a'),
  ],
  pomodori: [
    at(-20, 0, cane) + path('M-24 5Q-20-10 0-10T24 5Q0 10-24 5Z', '#a9683c', line(3.6)) + at(0, -8, seedling('#5ccb6c'), 1.15),
    tomatoPlant + blossom(-15, -36, '#ffe27a', 0.9) + blossom(16, -52, '#ffe27a', 0.9),
    tomatoPlant + small('pomodori', -19, -24, 0.72) + small('pomodori', 19, -34, 0.72) + small('pomodori', -15, -54, 0.66) + small('pomodori', 13, -64, 0.6),
  ],
  zucchine: [
    seedling('#7cc653'),
    marrowPlant + blossom(-15, -14, '#ffb02e', 1.25),
    marrowPlant + small('zucchine', -21, -7, 1.05, -18) + small('zucchine', 22, -8, 1.05, 72) + blossom(1, -20, '#ffb02e', 1.35),
  ],
  fragole: [
    seedling('#46b95a') + growingLeaf(0, -10, 0.5, 0, '#5ccb6c'),
    strawberryPlant + blossom(-17, -20, '#fff', 1) + blossom(15, -25, '#fff', 1) + blossom(0, -8, '#fff', 0.9),
    strawberryPlant + small('fragole', -27, -7, 0.68, 8) + small('fragole', 27, -9, 0.68, -8) + small('fragole', 0, -9, 0.74) + small('fragole', -14, -24, 0.56) + small('fragole', 14, -26, 0.56),
  ],
  limoni: [
    rope('M0 4V-16', 4, '#a55f30', 2.5) + growingLeaf(0, -13, 0.62, -52, '#5ccb6c') + growingLeaf(0, -13, 0.62, 52, '#5ccb6c') + growingLeaf(0, -16, 0.6, 0, '#3aa655'),
    lemonTree(blossom(-22, -50, '#fff', 0.95) + blossom(3, -66, '#fff', 0.95) + blossom(22, -56, '#fff', 0.95)),
    lemonTree(small('limoni', -22, -48, 0.6) + small('limoni', 1, -68, 0.6) + small('limoni', 23, -54, 0.6) + small('limoni', 2, -44, 0.55)),
  ],
};
const seedMarker = (id) => at(33, 4, rope('M0 0V-14', 3.5, '#c9793f', 2.5) + box(-13, -40, 26, 27, 5, '#fff', line(3.4)) + small(id, 0, -26.5, 0.54));

/** A plant to place inside a scene: the origin is the soil under it. stage: 0 bare soil, 1 sown, 2 grown, 3 ripe. */
export const plantFigure = (id, stage) => (stage ? PLANT_DRAWINGS[id][stage - 1] : [-16, 0, 16].map((x) => flat(x, 0, 6, 3, INK, 0.3)).join('')) + (stage < 2 ? seedMarker(id) : '');

/** A plant alone, on its mound of soil. stage: 0 bare soil, 1 sown, 2 grown, 3 ripe. */
export const plantIcon = (id, stage) => picture('-56 -98 112 120', path('M-46 14Q-40-6 0-7T46 14Q0 22-46 14Z', '#8a4f2c', line(4)) + stroke('M-28 9q5-4 10 0M8 12q5-4 10 0', 3, '#6d3b1f') + plantFigure(id, stage), 'aria-hidden="true"');
