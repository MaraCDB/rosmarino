import { BOOKS, ITEMS, PLANTS } from '../data.js';
import { INK, at, blob, box, clipped, darker, flat, flatPath, lighter, line, oval, path, picture, rope, stroke } from './draw.js';

const thin = line(3);
const LEAF = '#3aa655';
export const leaf = (x, y, size, angle, color = LEAF) => at(x, y, path('M0 0Q-6-7 0-15Q6-7 0 0Z', color, line(2.6 / size)) + stroke('M0-2V-9', 1.6 / size, '#23703a'), size, angle);

const wheat = (x, y, scale = 1) => at(x, y, stroke('M0 9V-3', 1.8, '#c98a1d') + [[-3, 2], [3, 2], [-3, -3], [3, -3], [0, -7]].map(([dx, dy]) => flat(dx, dy, 2.2, 3, '#efb23a')).join(''), scale);
const tomato = `${oval(20, 23, 14, 12.5, '#d0341f', thin)}${flat(18.5, 21.5, 11.5, 10, '#ef4f3c')}${flat(13, 18, 3.6, 2.2, '#fff', 0.65)}${path('M20 14L12 11L15 16.5L13 20L20 17.5L27 20L25 16.5L28 11Z', LEAF, line(2.4))}${stroke('M20 13q0-5 4-7', 3)}`;
const strawberry = `${path('M20 36Q5 27 7 16Q12 9 20 13Q28 9 33 16Q35 27 20 36Z', '#ef4f3c', thin)}${flat(13, 18, 3.4, 2.2, '#fff', 0.55)}${[[14, 24], [20, 20], [26, 23], [20, 28], [27, 17]].map(([x, y]) => flat(x, y, 1.3, 1.9, '#ffe27a')).join('')}${path('M20 15L9 14L14 9L12 5L20 8L28 5L26 9L31 14Z', LEAF, line(2.6))}`;
const lemon = `${path('M5 24Q8 11 21 10Q29 10 32 16L37 19Q36 24 32 25Q28 35 17 34Q7 33 5 24Z', '#ffc629', thin)}${flatPath('M9 23Q12 14 21 13Q15 18 14 26Z', '#ffe98c')}${flat(24, 28, 1, 1, '#d99a12')}${flat(28, 23, 1, 1, '#d99a12')}${flat(22, 21, 1, 1, '#d99a12')}${leaf(20, 11, 0.85, 40)}`;
const zucchini = `${path('M7 34Q2 29 8 22L23 9Q29 5 33 9Q36 14 31 19L18 32Q12 37 7 34Z', '#4aa84a', thin)}${stroke('M10 29L28 12M15 31L31 16', 2.2, '#8fd68a')}${path('M29 9L33 4L37 8L33 13Z', '#c9d86a', line(2.6))}`;
const basil = `${stroke('M20 37V20', 3.4)}${leaf(20, 33, 1.05, -72, '#46b95a')}${leaf(20, 33, 1.05, 72, '#46b95a')}${leaf(20, 25, 1.2, -52)}${leaf(20, 25, 1.2, 52)}${leaf(20, 21, 1.25, 0, '#5ccb6c')}`;
const CROPS = { basilico: basil, pomodori: tomato, zucchine: zucchini, fragole: strawberry, limoni: lemon };

const pizzaSlice = path('M9 13Q20 6 31 13L20 34Z', '#ffd35c', line(2.6)) + path('M7 13Q20 3 33 13Q32 17 29 15Q20 9 11 15Q8 17 7 13Z', '#d98a3c', line(2.6)) + flat(16.5, 17.5, 2.6, 2.6, '#ef4f3c') + flat(23.5, 19, 2.6, 2.6, '#ef4f3c') + flat(20, 25, 2.2, 2.2, '#ef4f3c');

/** A meatball, 20 wide, from its center. */
export const meatball = (x, y, scale = 1, color = '#a9623c') => at(x, y, oval(0, 0, 10, 9, color, line(Math.min(3, 5 / scale))) + flat(-3.2, -3.6, 3.4, 2.2, lighter(color, 0.4)) + [[3, 0], [-1, 4], [5, 4], [-5, 2]].map(([left, top]) => flat(left, top, 1.1, 1, darker(color, 0.35))).join(''), scale);
/** A scoop of strawberry ice cream, 28 wide, from its center. */
export const iceCream = (x, y, scale = 1) => at(x, y, path('M-13 3Q-15-13 0-14T13 3Q12 8 8 5Q5 9 1 5Q-3 9-7 5Q-12 8-13 3Z', '#ff9fb8', line(Math.min(3, 5 / scale))) + stroke('M-7-4Q-5-9 0-10', 2.8, '#ffdbe4') + [[5, -5], [-3, 0], [7, 1]].map(([left, top]) => flat(left, top, 1.3, 1.1, '#e0506e')).join(''), scale);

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
  mozzarella: oval(20, 31, 18, 5, '#a9cdfb', thin) + oval(15, 20, 12, 11.5, '#fffdf6', thin) + flatPath('M5 23Q8 30.5 16 30Q24 29.5 25.5 22Q21 26.5 15 26.5Q9 26.5 5 23Z', '#dfe3f0') + flat(11, 14.5, 3, 1.8, '#fff') + [26, 32].map((x) => at(x, 24, oval(0, 0, 4.6, 8.5, '#dfe3f0', line(2.6)) + oval(1.2, 0, 4.2, 8, '#fffdf6', line(2.2)), 1, 18)).join(''),
  lievito: path('M6 4L9.5 6.5L13 4L16.5 6.5L20 4L23.5 6.5L27 4L30.5 6.5L34 4V36L30.5 33.5L27 36L23.5 33.5L20 36L16.5 33.5L13 36L9.5 33.5L6 36Z', '#ffb347', thin) + stroke('M9 9H31M9 31.5H31', 1.6, '#d98a1d') + box(6, 11.5, 28, 9, 0, '#fff', line(2.4)) + at(20, 20.3, stroke('M-30-17V-5H-24M-19-17V-5M-8-17H-14V-5H-8M-14-11H-9M-4-17L0-5L4-17M8-17V-5M12-17H20M16-17V-5M28-17a4 6 0 1 0 .1 0', 3.8), 0.38) + [[14.5, 25.5], [20, 24.5], [25.5, 25.5], [17.5, 28.5], [22.8, 28.5]].map(([x, y]) => oval(x, y, 2.3, 1.8, '#f6dcc0', line(1.3))).join(''),
  carne: path('M5 25Q3 17 9 15Q9 8 17 9Q22 4 27 9Q34 9 33 16Q38 19 35 25Z', '#e2645f', thin) + stroke('M9 21q3-6 7-2t7-1 8 1M13 14q4-4 7 0t8-1M7 25q4-4 8 0', 2.6, '#ffb0a6') + path('M3 24H37L33 35H7Z', '#fff', thin) + stroke('M10 28L11.5 32M17 28L17.5 32M23 28L22.5 32M30 28L28.5 32', 2, '#c3cadb'),
  latte: path('M15 7H25V13Q32 17 32 23V33Q32 37 28 37H12Q8 37 8 33V23Q8 17 15 13Z', '#fff', thin) + flatPath('M28 19Q30.5 21 30.5 24V33Q30.5 35.5 28 35.5H23Q28 31 28 19Z', '#d5deef') + box(13.5, 3, 13, 6.5, 2, '#3f8ae8', line(2.8)) + box(9.5, 21.5, 21, 10.5, 1, '#8fbcf7', line(2.2)) + path('M20 22.6Q24.4 27 23 29.2Q20 32 17 29.2Q15.6 27 20 22.6Z', '#fff', line(1.6)),
  pentola: stroke('M4 20H36', 7) + stroke('M4 20H36', 2.4, '#8d93a8') + path('M8 16H32V31Q32 35 28 35H12Q8 35 8 31Z', '#3f8ae8', thin) + stroke('M12.5 21V29', 2.8, '#a9cdfb') + path('M7 16Q8 8 20 8T33 16Z', '#8fbcf7', thin) + oval(20, 6.5, 3, 2.6, '#ffc629', line(2.4)),
  mattarello: at(20, 20, box(-19, -2.8, 38, 5.6, 2.8, '#c9793f', thin) + box(-12, -6.5, 24, 13, 4, '#f0ad68', thin) + stroke('M-8-2.6H4', 2.2, '#ffd9a0'), 1, -42),
  teglia: path('M3 19L6 31Q20 36 34 31L37 19Z', '#e2703a', thin) + stroke('M9 25l1 6M14.5 27l.6 6M20 28v5.5M25.5 27l-.6 6M31 25l-1 6', 2.2, '#a8481d') + oval(20, 18, 17.5, 7, '#f79a62', thin) + oval(20, 18.8, 12.5, 4.2, '#c9562a', line(2)),
  padella: rope('M26 20L37.5 11', 3.6, '#a55f30', 2.4) + path('M2 21Q4 32 10 32H21Q27 32 29 21Z', '#5a6080', thin) + stroke('M7 27.2Q8.5 29.2 11 29.4', 2.2, '#8d93b8') + oval(15.5, 20.5, 13.5, 6, '#6b7196', thin) + oval(15.5, 21, 10, 3.7, '#3c4163', line(2)),
  scolapasta: stroke('M4 17Q-1 17 3 22M36 17Q41 17 37 22', 3) + path('M4 16H36Q35 33 20 33T4 16Z', '#16918d', thin) + flatPath('M7 18H15Q13 27 17 31Q8 29 7 18Z', '#5cc4bf') + [[11, 21], [17, 21], [23, 21], [29, 21], [14, 26], [20, 26], [26, 26]].map(([x, y]) => flat(x, y, 1.6, 1.6, INK)).join('') + oval(20, 15, 17, 3.8, '#8fdcd7', line(2.8)) + path('M14 33H26L27 36H13Z', '#16918d', line(2.6)),
};

const cover = (color, shine, spine, content) => path('M8 4H31Q34 4 34 7V33H10Q6 33 6 30V7Q6 4 8 4Z', color, thin) + flatPath('M12 5.5H31Q32.5 5.5 32.5 7V28H12Z', shine) + path('M34 28H10Q6 28 6 31.5T10 36H34Z', '#fff6e2', thin) + stroke('M12 32H31', 1.6, '#b9bccb') + stroke('M12 5V28', 2.4, spine) + oval(23, 16, 9, 9, '#fff6e2', line(2.2)) + content;
const BOOK_DRAWINGS = {
  pizza: cover('#d0341f', '#ef4f3c', '#a8261a', at(12.6, 7.4, pizzaSlice, 0.52)),
  polpette: cover('#16918d', '#2fb5ae', '#0e6b68', flat(23, 19, 7, 4, '#e5402c') + meatball(19.6, 18.4, 0.36) + meatball(26.4, 18.4, 0.36) + meatball(23, 13, 0.38)),
  gelato: cover('#e8608a', '#ff8fb1', '#b83e66', path('M18.6 16.5H27.4L23 23.6Z', '#e9a55d', line(1.8)) + iceCream(23, 15, 0.4)),
  lasagne: cover('#e29b12', '#ffc629', '#a86f0a', path('M16.5 14L19 10.5H29.5L27 14Z', '#fff0b5', line(1.6)) + box(16.5, 14, 10.5, 7.5, 0.5, '#ffd35c', line(1.6)) + path('M27 14L29.5 10.5V18L27 21.5Z', '#e2a93a', line(1.6)) + stroke('M17.4 16.4H26M17.4 19.2H26', 1.6, '#d0341f')),
};

const ICONS = { ...ITEM_DRAWINGS, ...CROPS, ...BOOK_DRAWINGS };
const NAMES = Object.fromEntries([ITEMS, PLANTS, BOOKS].flatMap((group) => Object.entries(group).map(([id, { name }]) => [id, name])));

/** Name of an ingredient, a tool, a crop or a book. */
export const nameOf = (id) => NAMES[id];

/** Icon of an ingredient, a tool, a crop or a book to place inside a scene: 40 x 40, from the top left corner. */
export const itemFigure = (id) => ICONS[id];

/** Icon of an ingredient, a tool, a crop or a book, alone. */
export const itemIcon = (id) => picture('-1 -1 42 42', ICONS[id], 'aria-hidden="true"');

/** Marks a drawing with the code of the food it shows. */
export const ingredient = (id, content) => `<g data-food="${id}">${content}</g>`;

export const tomatoCube = (x, y, angle = 0, scale = 1) => at(x, y, box(-4.6, -4.2, 9.2, 8.4, 2, '#ef4f3c', line(2.4)) + flat(-1.4, -1.4, 1.5, 1.2, '#ffc2b5'), scale, angle);
export const breadCube = (x, y, angle = 0, scale = 1) => at(x, y, box(-6.5, -6, 13, 12, 3, '#d08a42', line(2.8)) + box(-3.8, -3.8, 8.5, 5.5, 1.5, '#ffe2a6', ''), scale, angle);
export const zucchiniRound = (x, y, scale = 1, inside = '#e4f3ae') => at(x, y, oval(0, 0, 8, 4.4, '#3a9a44', line(2.2)) + flat(0, 0, 5.2, 2.4, inside) + flat(-2, 0, 0.8, 0.6, '#8fbf5a') + flat(2, 0.3, 0.8, 0.6, '#8fbf5a'), scale);
export const halfBerry = (x, y, angle = 0, scale = 1) => at(x, y, path('M0 9Q-10 2-8-5Q-4-9 0-6Q4-9 8-5Q10 2 0 9Z', '#ef4f3c', line(2.6)) + flatPath('M0 5Q-4 1-3-3Q0-5 3-3Q4 1 0 5Z', '#ffb3a6'), scale, angle);
export const lemonSlice = (x, y, scale = 1, angle = 0) => at(x, y, oval(0, 0, 13, 11.5, '#ffc629', line(3)) + flat(0, 0, 9.8, 8.4, '#fffbe0') + flatPath('M0-1.4L-3.4-7Q0-8.6 3.4-7ZM1.4 0L7.4-4Q9 0 7.4 3.4ZM0 1.4L3.6 6.6Q0 8.4-3.6 6.6ZM-1.4 0L-7.4 3.4Q-9 0-7.4-4Z', '#ffd94a'), scale, angle);
export const COOKIES = {
  star: path('M0-12L3.8-4.6L12-3.6L6 2L7.6 10L0 6.2L-7.6 10L-6 2L-12-3.6L-3.8-4.6Z', '#eab25f', line(3)) + stroke('M-3-3L0-7', 2, '#ffe6b0'),
  heart: path('M0 11Q-14 1-11-6Q-7-13 0-6Q7-13 11-6Q14 1 0 11Z', '#eab25f', line(3)) + stroke('M-7-5Q-6-8-4-7.5', 2, '#ffe6b0'),
  round: oval(0, 0, 11, 10, '#eab25f', line(3)) + [[-4, -3], [4, -4], [0, 3], [-5, 4], [5, 3]].map(([x, y]) => flat(x, y, 1.3, 1.3, '#fff')).join(''),
};

const plate = (color = '#fff', shade = '#dfe4f1') => oval(0, 6, 40, 13, color, line(4)) + flat(0, 4.5, 31, 8, shade);
const bowl = (color, shine) => path('M-37-4Q-33 21-14 21H14Q33 21 37-4Z', color, line(4)) + stroke('M-29 5Q-26 14-17 16', 3.5, shine) + oval(0, -4, 37, 12, color, line(4));
const nest = (outline, color, strands) => path(outline, color, line(3.5)) + clipped(`<path d="${outline}"/>`, strands) + path(outline, 'none', line(3.5));
const spaghettiNest = (color, edge) => nest('M-28 4Q-33-9-20-14Q-14-26 0-25Q15-26 20-14Q33-9 28 4Q14 13 0 12T-28 4Z', color,
  stroke('M-26-2Q-10-16 6-4T28-3M-24 7Q-12-6 2 5T26 5M-18-12Q-4-24 8-14T24-12M-12 11Q0 0 14 11', 2.6, edge) + stroke('M-20-9Q-14-18-4-19', 3, '#fff3b8'));
const ribbonNest = () => nest('M-30 4Q-34-8-22-13Q-18-24 0-23T22-13Q34-8 30 4Q14 13 0 12T-30 4Z', '#e0a93a',
  ['M-32-3Q-16-18-2-4T32-6', 'M-28 9Q-14-6 2 6T30 6', 'M-22-15Q-8-24 4-13T26-15'].map((d) => stroke(d, 9.5, '#c98a1d') + stroke(d, 6.5, '#fff0b5')).join(''));
const toast = (x, y, angle) => at(x, y, path('M-15 13V-3Q-20-15-9-17H9Q20-15 15-3V13Q0 17-15 13Z', '#b8702f', line(3)) + flatPath('M-11 10V-3Q-15-12-7-13.5H7Q15-12 11-3V10Q0 13-11 10Z', '#f3c274'), 1, angle);
const basilAt = (leaves) => ingredient('basilico', leaves.map(([x, y, size, angle, color = '#46b95a']) => leaf(x, y, size, angle, color)).join(''));

const DISHES = {
  spaghetti: () => plate() + ingredient('spaghetti', spaghettiNest('#ffd35c', '#d99a12'))
    + ingredient('sauce', path('M-19-13Q-17-29 0-29T20-13Q17-5 11-10Q8-1 2-7Q-5 1-9-8Q-15-4-19-13Z', '#e5402c', line(3)) + flat(-7, -21, 5, 2.4, '#ff9a86')) + basilAt([[1, -25, 0.95, -48], [1, -25, 0.95, 48]]),
  bruschetta: () => box(-41, 1, 82, 15, 7, '#c9793f', line(4)) + stroke('M-32 6H8', 2.6, '#f0ad68')
    + [[-18, -8, -8], [19, -8, 8]].map(([x, y, angle]) => ingredient('pane', toast(x, y, angle)) + ingredient('pomodori', tomatoCube(x - 7, y - 6, 10) + tomatoCube(x + 6, y - 8, -14) + tomatoCube(x - 1, y + 2, 20) + tomatoCube(x + 9, y + 3)) + basilAt([[x - 1, y - 4, 0.9, angle * 4]])).join(''),
  frittata: () => plate() + ingredient('uova', path('M-34-8Q-34-20 0-20T34-8V2Q34 13 0 13T-34 2Z', '#e39a2b', line(3.5)) + flat(0, -8, 31, 10, '#ffcf45') + flat(-14, -13, 9, 2.4, '#ffeaa0'))
    + ingredient('zucchine', zucchiniRound(-19, -7) + zucchiniRound(-2, -12.5) + zucchiniRound(17, -9) + zucchiniRound(2, -3.5)),
  tagliatelle: () => plate('#a9cdfb', '#7fb2f2') + ingredient('farina', ribbonNest())
    + ingredient('burro', path('M-11-23L-1-29L12-25V-17L1-11L-11-15Z', '#ffe45e', line(3)) + stroke('M-11-23L1-19L12-25M1-19V-11', 2.2)) + basilAt([[17, -8, 0.95, 62]]),
  crostata: () => oval(0, 8, 40, 12, '#fff', line(4)) + ingredient('farina', path('M-37-8L-31 9Q0 19 31 9L37-8Z', '#c9793f', line(3.5)) + stroke('M-26 4l1 7M-14 7l.6 7M0 8v7M14 7l-.6 7M26 4l-1 7', 2.4, '#8a4f2c') + oval(0, -8, 37, 13, '#e9a55d', line(3.5)) + flat(0, -8, 30, 9, '#ffe2a6'))
    + ingredient('fragole', halfBerry(-19, -9, -20, 0.9) + halfBerry(19, -9, 20, 0.9) + halfBerry(-7, -14, 10, 0.95) + halfBerry(8, -14, -10, 0.95) + halfBerry(0, -6, 0, 1.05)),
  limone: () => plate('#8ed3c7', '#6fbcb0') + ingredient('spaghetti', spaghettiNest('#ffe978', '#dbb021')) + ingredient('limoni', lemonSlice(3, -22) + stroke('M-20-7q4-4 7 0M14-3q4-4 7 0M-6 5q4-4 7 0', 2.8, '#f29f05')),
  biscotti: () => plate('#ff8fb1', '#e8708f') + ingredient('farina', at(-21, -5, COOKIES.round) + at(21, -4, COOKIES.heart, 1.05) + at(0, -2, COOKIES.round, 1.05) + at(-9, -19, COOKIES.heart, 1.05) + at(12, -21, COOKIES.star, 1.12)),
  verde: () => plate() + ingredient('uova', path('M-34 5Q-35-24 0-25T34 5Q0 14-34 5Z', '#ffcf45', line(3.5)) + flatPath('M-31 4Q0 12 31 4Q31-1 30-4Q0 6-30-4Q-31-1-31 4Z', '#e39a2b') + stroke('M-22-8Q-17-18-7-19', 3.4, '#fff0ad') + flat(20, -12, 4, 2.4, '#eeb02f'))
    + basilAt([[-3, -4, 1.1, -58], [4, -4, 1.1, 58], [0, -5, 1.4, -4, '#2f9a45']]),
  panzanella: () => ingredient('pane', breadCube(-20, -13, -12) + breadCube(18, -14, 14) + breadCube(-2, -22, 8)) + ingredient('pomodori', tomatoCube(-10, -19, 14) + tomatoCube(9, -21, -10)) + bowl('#3f8ae8', '#a9cdfb')
    + ingredient('pane', breadCube(-22, -8, -14) + breadCube(2, -9, 6) + breadCube(22, -8, 12)) + ingredient('pomodori', tomatoCube(-10, -10, 20) + tomatoCube(12, -11, -14) + tomatoCube(-2, -17, 5)) + basilAt([[-15, -12, 0.95, -34], [9, -15, 1.05, 26]]),
  vellutata: () => rope('M-36-3Q-46-5-44 4Q-42 9-33 7M36-3Q46-5 44 4Q42 9 33 7', 2, '#fff', 2.8) + bowl('#fff', '#dfe4f1') + ingredient('zucchine', flat(0, -3.4, 31, 8.6, '#7cbf4b') + stroke('M-20-5Q-8-11 6-9', 2.6, '#b6e08a') + zucchiniRound(-11, -2) + zucchiniRound(12, -4))
    + ingredient('olio', [[1, -7.6, 2.4], [23, -1, 2.2], [-24, -4, 2]].map(([x, y, size]) => flat(x, y, size, size / 2, '#ffe27a')).join('')) + stroke('M-10-19q-5-6 0-11M7-19q-5-6 0-11', 4.5, '#9aa4c4'),
  pizza: () => ingredient('farina', path('M-40-6V2A40 15 0 0 0 40 2V-6Z', '#c9793f', line(4)) + oval(0, -6, 40, 15, '#e9a55d', line(3.5))) + ingredient('sauce', flat(0, -6, 33, 11, '#e5402c'))
    + ingredient('mozzarella', [[-17, -6, 8, 3.8], [6, -10, 8, 3.2], [19, -3, 7.5, 3.6], [-3, 0, 8.5, 3.6]].map(([x, y, rx, ry]) => flat(x, y, rx, ry, '#fffdf2')).join('')) + basilAt([[-7, -3, 0.9, -62, '#2f9a45'], [10, -4, 0.9, 58, '#2f9a45'], [1, -3, 0.8, 0, '#2f9a45']]),
  insalata: () => ingredient('pomodori', tomatoCube(-18, -14, -12, 1.15) + tomatoCube(17, -14, 14, 1.15) + tomatoCube(0, -19, 6, 1.15)) + bowl('#ffc629', '#fff0a0')
    + ingredient('pomodori', [[-23, -7, -14], [-11, -10, 20], [2, -9, -8], [14, -10, 14], [24, -6, -16], [-15, -2, 6], [-1, 0, 30], [13, -1, -6]].map(([x, y, angle]) => tomatoCube(x, y, angle, 1.15)).join('')) + basilAt([[-6, -8, 1.05, -48], [8, -9, 1.1, 40], [1, -12, 0.95, -4, '#5ccb6c']]),
  polpette: () => plate() + ingredient('sauce', path('M-31 3Q-33-5-20-6Q0-13 20-6Q33-5 31 3Q22 11 0 11T-31 3Z', '#e5402c', line(3)))
    + ingredient('carne', [[-13, -15], [13, -15], [-21, -7], [0, -7], [21, -7], [-11, 2], [11, 2]].map(([x, y]) => meatball(x, y, 0.95)).join(''))
    + ingredient('sauce', path('M-9-19Q-9-28 0-28T9-19Q7-14 4-19Q0-13-4-18Q-7-14-9-19Z', '#e5402c', line(2.4)) + flat(-3, -24, 2.6, 1.4, '#ff9a86')) + basilAt([[0, -26, 0.9, -52], [0, -26, 0.9, 52]]),
  gelato: () => at(0, 2.4, oval(0, 18, 19, 5, '#a9cdfb', line(3.5)) + path('M-4 6H4L5 17H-5Z', '#a9cdfb', line(3.5)) + ingredient('latte', iceCream(-13, -10, 1.15) + iceCream(13, -10, 1.15) + iceCream(0, -20, 1.15))
    + path('M-32-7H32Q28 10 0 11T-32-7Z', '#cfe3fd', line(4)) + stroke('M-23-1Q-18 5-8 6', 3, '#fff') + ingredient('fragole', at(-9, -50, strawberry, 0.52, 8) + halfBerry(-21, -20, -24, 0.8) + halfBerry(22, -20, 24, 0.8)), 0.83),
  lasagne: () => plate('#ffd98a', '#f0bd5a') + ingredient('farina', path('M-30-9L-18-23H32L21-9V10H-30Z', '#ffe08a', line(4)))
    + ingredient('sauce', stroke('M-28.5-3.5H21L31-16M-28.5 4H21L31-9', 4.4, '#d0341f')) + ingredient('latte', stroke('M-28.5-.2H21L31-12.6M-28.5 7.4H21L31-5.6', 2.2, '#fff')
      + path('M-31-9L-18-23H32L21-9Q19-4 15-9Q11-2 6-9Q0-4-4-9Q-9-1-14-9Q-19-5-22-9Q-27-5-31-9Z', '#fff3cf', line(3)))
    + ingredient('sauce', [[-14, -14, 6, 2.2], [15, -18, 6, 2.2], [9, -12, 4, 1.6]].map(([x, y, rx, ry]) => flat(x, y, rx, ry, '#e5402c')).join('')) + stroke('M-30-9V10H21V-9M21 10L32-4V-23', 3.6) + basilAt([[0, -15, 0.95, -54], [1, -15, 0.95, 50]]),
};

/** A finished dish to place inside a scene: the origin is the center of the plate, 80 wide. */
export const dish = (recipeId) => DISHES[recipeId]();

/** A finished dish alone. */
export const dishIcon = (recipeId) => picture('-48 -40 96 64', dish(recipeId), 'aria-hidden="true"');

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
