import { CUSTOMERS, PLANTS, RECIPES, SHOPS, TOOLS } from '../data.js';
import { INK, at, blob, box, clipped, darker, flat, flatPath, lighter, line, mix, oval, path, picture, rope, stroke, text, touchable } from './draw.js';
import { dish, itemFigure, nameOf, plantFigure } from './food.js';
import { customerFigure, playerFigure, reginaFigure } from './people.js';

const LEFT = -900;
const RIGHT = 1500;
const WIDE = RIGHT - LEFT;
const TOP = -900;
export const WOOD = '#d98f52';

export const scene = (landscape, content, view = landscape ? '0 0 600 354' : '0 0 390 640') => picture(view, content, `width="100%" height="100%" preserveAspectRatio="xMidYMax meet" data-shape="${landscape ? 'landscape' : 'portrait'}"`);
export const range = (count) => Array.from({ length: count }, (_, index) => index);
export const wide = (y, height, fill) => `<rect x="${LEFT}" y="${y}" width="${WIDE}" height="${height}" fill="${fill}"/>`;

export const wrap = (label, longest) => label.split(' ').reduce((rows, word) => {
  const last = rows[rows.length - 1];
  return last && `${last} ${word}`.length <= longest ? [...rows.slice(0, -1), `${last} ${word}`] : [...rows, word];
}, []);
const label = (x, y, rows, size, color = INK) => rows.map((row, index) => text(x, y + size * 0.36 + (index - (rows.length - 1) / 2) * size * 1.15, row, size, color)).join('');

const checkers = (center, top, bottom, colors) => {
  const rows = 6;
  const edges = range(rows + 1).map((row) => top + (bottom - top) * (row / rows) ** 1.5);
  const spread = (y) => 34 + (y - top) * 0.2;
  const corner = (column, y) => `${(center + column * spread(y)).toFixed(1)} ${y.toFixed(1)}`;
  const tiles = range(rows).flatMap((row) => range(30).map((index) => {
    const column = index * 2 - 30 + (row % 2);
    return `M${corner(column, edges[row])}L${corner(column + 1, edges[row])}L${corner(column + 1, edges[row + 1])}L${corner(column, edges[row + 1])}Z`;
  }));
  return wide(top, bottom - top + 400, colors[0]) + flatPath(tiles.join(''), colors[1]);
};

export const room = ({ center, floor, bottom, wall, panel, tiles, panelHeight = 84 }) => wide(TOP, floor - TOP, wall)
  + flatPath(range(40).map((index) => `M${LEFT + index * 60} ${TOP}h30V${floor}h-30Z`).join(''), lighter(wall, 0.3), 0.6)
  + wide(floor - panelHeight, panelHeight, panel)
  + stroke(range(48).map((index) => `M${LEFT + index * 50 + 20} ${floor - panelHeight + 12}V${floor - 14}`).join(''), 2.5, darker(panel, 0.16))
  + wide(floor - panelHeight - 4, 9, lighter(panel, 0.6)) + stroke(`M${LEFT} ${floor - panelHeight - 4}H${RIGHT}M${LEFT} ${floor - panelHeight + 5}H${RIGHT}`, 3)
  + checkers(center, floor, bottom, tiles)
  + wide(floor - 12, 12, lighter(panel, 0.6)) + stroke(`M${LEFT} ${floor - 12}H${RIGHT}M${LEFT} ${floor}H${RIGHT}`, 3);

export const garland = (y, step = 74) => range(Math.ceil(WIDE / step)).map((index) => {
  const x = LEFT + index * step;
  const bulb = ['#ffc629', '#ef4f3c', '#46b95a', '#3f8ae8'][index % 4];
  return stroke(`M${x} ${y}q${step / 2} 26 ${step} 0`, 2.6) + at(x + step / 2, y + 14, box(-3, -2, 6, 6, 1.5, INK, '') + oval(0, 10, 6, 7.5, bulb, line(2.6)) + flat(-2, 7.5, 1.6, 2.4, '#fff', 0.8));
}).join('');

export const lamp = (x, y, color) => stroke(`M${x} ${TOP}V${y}`, 3) + path(`M${x - 26} ${y + 24}Q${x - 24} ${y} ${x} ${y - 2}Q${x + 24} ${y} ${x + 26} ${y + 24}Z`, color, line(4))
  + stroke(`M${x - 15} ${y + 16}Q${x - 12} ${y + 7} ${x - 4} ${y + 5}`, 3.5, lighter(color, 0.6)) + path(`M${x - 9} ${y + 24}q9 14 18 0Z`, '#fff3b8', line(3.5));

const frame = (x, y, width, height, color, content) => box(x, y, width, height, 6, color, line(4)) + box(x + 7, y + 7, width - 14, height - 14, 3, '#fff6e2', line(2.5)) + at(x + width / 2, y + height / 2, content);
const icon = (id, x, y, scale) => at(x - 20 * scale, y - 20 * scale, itemFigure(id), scale);

const TOWERS = [[-6, 30, 46, '#ff8fb1'], [22, 26, 64, '#7d5bd0'], [46, 24, 40, '#ffc629'], [68, 30, 74, '#16a39e'], [96, 26, 52, '#ef4f3c'], [120, 30, 66, '#3f8ae8'], [148, 30, 44, '#ffb347']];
export const cityWindow = (x, y, width, height) => at(x, y, box(-8, -8, width + 16, height + 16, 8, '#fff6e2', line(4.5))
  + clipped(`<rect width="${width}" height="${height}" rx="4"/>`, box(0, 0, width, height, 0, '#9fdcfb', '')
    + flat(width * 0.8, height * 0.25, 13, 13, '#ffe27a') + blob([[26, 24, 7], [36, 20, 9], [47, 25, 7]], '#fff', 0)
    + TOWERS.map(([left, wideness, tall, color], index) => box(left, height - 14 - tall, wideness, tall + 20, index % 2 ? 9 : 3, lighter(color, 0.25), line(2.6))
      + range(Math.floor(tall / 15)).map((row) => box(left + 6, height - 5 - tall + row * 14, 5, 6, 1, '#fff3b8', '') + box(left + wideness - 11, height - 5 - tall + row * 14, 5, 6, 1, '#fff3b8', '')).join('')).join('')
    + blob([[10, height + 2, 15], [38, height + 4, 14], [66, height + 2, 15], [96, height + 4, 15], [126, height + 2, 15], [156, height + 4, 15]], '#5cc36a', 2.6))
  + box(0, 0, width, height, 4, 'none', line(4)) + stroke(`M${width / 2} 0V${height}`, 7) + stroke(`M${width / 2} 0V${height}`, 3, '#fff6e2')
  + path(`M-14-16H${width + 14}V2Q${width * 0.92} 14 ${width * 0.82} 3Q${width * 0.7} 14 ${width * 0.58} 3Q${width * 0.46} 14 ${width * 0.34} 3Q${width * 0.22} 14 ${width * 0.1} 3Q${width * 0.02} 12-14 2Z`, '#ef4f3c', line(4))
  + stroke(`M${width * 0.2}-9V-1M${width * 0.45}-9V-1M${width * 0.7}-9V-1M${width * 0.93}-9V-1`, 4, '#ffb3a6'));

export const herbPot = (x, y, scale, id = 'basilico') => at(x, y, at(0, -20, plantFigure(id, 2), 0.72) + path('M-17-24H17L13 0H-13Z', '#e2703a', line(4)) + box(-20, -28, 40, 9, 3, '#f79a62', line(4)), scale);

const table = () => `${flat(0, 132, 46, 8, INK, 0.18)}${path('M-9 96H9L11 126H-11Z', WOOD, line(4.5))}${path('M-28 133Q-26 121 0 121T28 133Z', WOOD, line(4.5))}`
  + clipped('<path d="M-61 76Q-60 58 0 58T61 76L57 108Q48 116 38 109Q28 118 19 111Q9 119 0 112Q-9 119-19 111Q-28 118-38 109Q-48 116-57 108Z"/>',
    box(-64, 54, 128, 66, 0, '#fff', '') + stroke('M-46 60V120M-23 60V120M0 60V120M23 60V120M46 60V120', 11, '#ff8f80') + stroke('M-64 104H64', 9, '#ef4f3c')
    + flat(0, 76, 61, 17, '#fffaf0') + stroke('M-30 62L-40 92M0 58V94M30 62L40 92M-60 76H60', 6, '#ffd3cb') + stroke('M-61 78Q-56 93 0 93T61 78', 3, '#d8584a'))
  + path('M-61 76Q-60 58 0 58T61 76L57 108Q48 116 38 109Q28 118 19 111Q9 119 0 112Q-9 119-19 111Q-28 118-38 109Q-48 116-57 108Z', 'none', line(4.5));
const chair = `${path('M-46 74V14Q-46 2-34 2H34Q46 2 46 14V74Z', '#a55f30', line(4.5))}${path('M-36 70V20Q-36 13-29 13H29Q36 13 36 20V70Z', WOOD, line(3))}`;
const emptyPlate = `${oval(0, 76, 21, 7, '#fff', line(3))}${flat(0, 75.4, 13, 3.6, '#e3e7f3')}${stroke('M-32 71V81M-35 68v3q3 3 6 0v-3M32 69V81', 2.4)}`;
const check = (x, y, size = 1) => at(x, y, oval(0, 0, 9, 9, '#2fa04b', line(3)) + stroke('M-4 0L-1 3.5L4.5-3.5', 3, '#fff'), size);

const portions = (recipe, quantity, scale) => range(quantity).map((index) => at((index - (quantity - 1) / 2) * 34 * scale, (index - (quantity - 1) / 2) * 7 * scale, dish(recipe), scale)).join('');
const servedPlates = (items) => {
  const plates = items.flatMap(([recipe, quantity]) => Array(quantity).fill(recipe));
  const scale = [0.62, 0.52, 0.42, 0.36][Math.min(plates.length, 4) - 1];
  return plates.slice(0, 4).map((recipe, index) => at((index - (Math.min(plates.length, 4) - 1) / 2) * 76 * scale, 74 + (index % 2) * 3, dish(recipe), scale)).join('');
};

const ROW = 40;
const orderBubble = ({ items, done = [], ready }, side) => {
  const above = side === 'above';
  const width = above ? items.length * 66 + 8 : 80;
  const height = above ? ROW + 6 : items.length * ROW + 8;
  const tail = { above: `M-9 ${height / 2 - 2}L0 ${height / 2 + 13}L10 ${height / 2 - 2}`, right: `M${-width / 2 + 2}-9L${-width / 2 - 14} 2L${-width / 2 + 2} 10`, left: `M${width / 2 - 2}-9L${width / 2 + 14} 2L${width / 2 - 2} 10` }[side];
  return box(-width / 2, -height / 2, width, height, 15, '#fff', line(4)) + path(tail, '#fff', line(4))
    + items.map(([recipe, quantity], index) => {
      const offset = (index - (items.length - 1) / 2);
      const isDone = done.includes(recipe);
      return at(above ? offset * 66 : 0, above ? 0 : offset * ROW, (isDone ? box(-32, -18, 64, 36, 10, '#c9f0cf', '') : '') + at(0, 5, portions(recipe, quantity, quantity > 1 ? 0.5 : 0.6)) + (isDone ? check(24, 9, 0.85) : ''));
    }).join('')
    + (ready ? at(width / 2 - 3, -height / 2 + 3, `<g class="pop">${check(0, 0, 1.25)}</g>`) : '');
};

const orderLabel = ({ customer, items, done = [], ready, served }) => {
  const dishes = items.map(([recipe, quantity]) => `${quantity > 1 ? `${quantity} ` : ''}${RECIPES[recipe].name}${done.includes(recipe) ? ', già pronto' : ''}`).join(' e ');
  const state = served ? ' Servito.' : ready ? ' Puoi cucinare tutto.' : '';
  return `${CUSTOMERS[customer].name}: ${dishes}.${state}`;
};

const seat = (order, { x, y, scale, side }) => {
  if (!order) return at(x, y, chair + table() + emptyPlate, scale);
  const bubbleAt = { above: [0, -101], right: [96, -14], left: [-96, -14] }[side];
  const hit = { above: [-78, -126, 156, 258], right: [-62, -64, 189, 196], left: [-127, -64, 189, 196] }[side];
  const person = at(0, 0, `<g class="breathe">${customerFigure(order.customer, order.served ? 'happy' : 'calm')}</g>`);
  return at(x, y, touchable({ action: 'customer', value: order.orderId, label: orderLabel(order), hit },
    chair + person + table() + (order.served ? servedPlates(order.items) : emptyPlate) + (order.served ? '' : at(...bubbleAt, orderBubble(order, side)))), scale);
};

const counter = (x, y, width, height) => box(x + 6, y + 8, width - 12, height - 8, 6, '#16918d', line(4.5))
  + range(Math.floor((width - 24) / 36)).map((index) => box(x + 17 + index * 36, y + 24, 26, height - 38, 5, '#5cc4bf', line(3))).join('') + box(x, y, width, 15, 6, '#f0ad68', line(4.5)) + stroke(`M${x + 10} ${y + 5}H${x + width * 0.4}`, 3, '#ffe0b3');
const till = (x, y) => at(x, y, path('M-15 0V-15L-9-24H13L17-15V0Z', '#ff8fb1', line(3.5)) + box(-6, -21, 16, 7, 2, '#d7f5c9', line(2.5)) + [[-7, -8], [0, -8], [7, -8]].map(([left, top]) => flat(left, top, 2.2, 2.2, '#fff')).join(''));
const menuBoard = (x, y) => at(x, y, box(-42, -26, 84, 52, 6, WOOD, line(4)) + box(-35, -19, 70, 38, 3, '#2f5d50', line(2.5)) + text(0, -4, 'Menù', 14, '#fff3b8') + stroke('M-22 5H8M-22 12H0', 2.6, '#bfe6c4') + stroke('M16 5H22M16 12H22', 2.6, '#ffc629'));

/** The dining room. seats has three places: null or { customer, orderId, items: [[recipe, quantity]], done: [recipe], ready, served }. */
export const diningRoom = ({ landscape = false, seats, playerLook, stains = 0 }) => {
  const walls = { wall: '#ffdf9f', panel: '#8ed3c7', tiles: ['#fff1d8', '#f4b083'] };
  const reginaSpot = landscape ? [441, 216, 0.8] : [246, 222, 0.84];
  const playerSpot = landscape ? [532, 220, 0.84] : [326, 240, 0.8];
  const reginaHit = landscape ? [401, 150, 87, 124] : [191, 156, 91, 113];
  const playerHit = landscape ? [489, 158, 100, 180] : [283, 178, 91, 180];
  const spots = landscape
    ? [66, 203, 340].map((x) => ({ x, y: 222, scale: 0.78, side: 'above' }))
    : [{ x: 74, y: 329, scale: 0.92, side: 'right' }, { x: 312, y: 432, scale: 0.92, side: 'left' }, { x: 78, y: 510, scale: 0.92, side: 'right' }];
  const decor = landscape
    ? garland(-96) + lamp(201, -44, '#ef4f3c') + lamp(374, -44, '#ffc629') + at(134, 24, cityWindow(0, 0, 150, 86), 0.9) + at(306, 24, cityWindow(0, 0, 150, 86), 0.9) + menuBoard(532, 90) + frame(36, 62, 52, 56, '#7d5bd0', icon('pomodori', 0, 0, 0.76)) + herbPot(-60, 262, 1.5, 'limoni')
    : garland(-10) + cityWindow(24, 112, 134, 92) + menuBoard(250, 122) + frame(318, 86, 54, 60, '#7d5bd0', icon('pomodori', 0, 0, 0.78)) + lamp(196, 44, '#ef4f3c');
  const [reginaX, reginaY, reginaScale] = reginaSpot;
  const [playerX, playerY, playerScale] = playerSpot;
  return scene(landscape, (landscape ? room({ center: 300, floor: 262, bottom: 380, ...walls }) : room({ center: 195, floor: 334, bottom: 660, ...walls })) + decor
    + touchable({ action: 'regina', value: 'regina', label: 'Nonna Regina', hit: reginaHit }, at(reginaX, reginaY, `<g class="breathe">${reginaFigure('calm')}</g>`, reginaScale))
    + (landscape ? counter(398, 268, 230, 66) + at(488, 270, bell, 0.62) : counter(212, 270, 184, 82) + at(300, 273, bell, 0.62))
    + touchable({ action: 'wardrobe', value: 'player', label: 'Il tuo personaggio: apri il guardaroba', hit: playerHit }, flat(playerX, playerY + 139 * playerScale, 40 * playerScale, 7, INK, 0.2) + at(playerX, playerY, playerFigure(playerLook, { stains }), playerScale))
    + seats.map((order, index) => seat(order, spots[index])).join(''));
};

const cloud = (x, y, scale) => at(x, y, blob([[-26, 4, 14], [-6, -6, 19], [18, 0, 16], [34, 7, 10]], '#fff', 0), scale);
const cypress = (x, y, scale) => at(x, y, box(-4, -8, 8, 14, 2, '#8a4f2c', line(3)) + path('M0-92Q22-50 16-18Q12-4 0-4T-16-18Q-22-50 0-92Z', '#2c8f55', line(4)) + stroke('M-5-62Q-9-40-7-22', 4, '#5cc36a'), scale);
const house = (x, y, scale) => at(x, y, box(-44, -52, 88, 56, 4, '#fff1d8', line(4)) + path('M-54-50L-36-80H36L54-50Z', '#ef4f3c', line(4)) + stroke('M-30-64H30', 4, '#ff9a8c') + box(18, -94, 13, 20, 2, '#e2a06a', line(3.5))
  + path('M-9 4V-20Q-9-30 0-30T9-20V4Z', WOOD, line(3.5)) + box(-34, -36, 17, 17, 3, '#9fdcfb', line(3.5)) + box(17, -36, 17, 17, 3, '#9fdcfb', line(3.5)) + stroke('M-25.5-36V-19M25.5-36V-19', 2.5) + box(-26, -53, 52, 13, 4, '#ffc629', line(3)) + at(-6, -52, itemFigure('basilico'), 0.28), scale);
const fence = (y) => stroke(`M${LEFT} ${y - 26}H${RIGHT}M${LEFT} ${y - 10}H${RIGHT}`, 9) + stroke(`M${LEFT} ${y - 26}H${RIGHT}M${LEFT} ${y - 10}H${RIGHT}`, 4, '#fff6e2')
  + range(75).map((index) => path(`M${LEFT + index * 32} ${y}V${y - 34}l7-8 7 8V${y}Z`, '#fff', line(3))).join('');
const butterfly = (x, y, scale) => at(x, y, `<g class="bob">${path('M0 0Q-16-18-19-4Q-18 6 0 3Q-14 8-10 14Q-4 18 0 5ZM0 0Q16-18 19-4Q18 6 0 3Q14 8 10 14Q4 18 0 5Z', '#ff8fb1', line(3))}${stroke('M0-4V9M0-4l-4-6M0-4l4-6', 3)}</g>`, scale);
const wateringCan = `${stroke('M20-30Q42-32 38-12Q35-4 22-6', 10)}${stroke('M20-30Q42-32 38-12Q35-4 22-6', 4, '#a9cdfb')}${path('M-18-14L-40-36L-46-30L-20-2Z', '#3f8ae8', line(4))}${path('M-50-40L-36-42L-34-34L-48-24Z', '#a9cdfb', line(4))}${path('M-20-36H22L26 0H-24Z', '#3f8ae8', line(4.5))}${stroke('M-12-28L-15-8', 4.5, '#a9cdfb')}${stroke('M-10-37Q0-54 12-37', 4.5)}`;
const basket = `${stroke('M-26-24Q0-70 26-24', 9)}${stroke('M-26-24Q0-70 26-24', 4, '#f0ad68')}${icon('pomodori', -13, -30, 0.75)}${icon('zucchine', 12, -33, 0.8)}${icon('limoni', 1, -27, 0.72)}${path('M-32-24H32L25 0H-25Z', '#d98f52', line(4.5))}${stroke('M-28-14H28M-14-24L-11 0M0-24V0M14-24L11 0', 2.6, '#8a4f2c')}`;
const tuft = (x, y, color = '#3aa655') => stroke(`M${x - 6} ${y}q0-6-4-9M${x} ${y}v-12M${x + 6} ${y}q0-6 4-9`, 3, color);
const flower = (x, y, color) => stroke(`M${x} ${y}v-9`, 2.6, '#2f9a45') + blob([[x - 4, y - 12, 3.4], [x + 4, y - 12, 3.4], [x, y - 16, 3.4], [x, y - 8.5, 3.4]], color, 2) + flat(x, y - 12, 2.2, 2.2, '#fff3b8');

const cropCount = (id, amount, y, size) => icon(id, -15, y, 0.62) + text(14, y + size * 0.36, `×${amount}`, size);
const plot = ({ id, stage, open, label: caption, count, selected }, { x, y, width, scale, size, depth, reach = 100 * scale, short = false }) => {
  const half = width / 2;
  const counted = count !== undefined;
  const inPantry = `${count} in dispensa`;
  const rows = counted ? [caption, inPantry] : wrap(caption, Math.floor((width - 14) / (size * 0.6))).slice(0, 2);
  const planter = path(`M${-half + 7} 2Q${-half + 10}-14 0-14T${half - 7} 2V12H${-half + 7}Z`, open ? '#8a4f2c' : '#b08d78', line(4))
    + stroke(`M${-half * 0.6}-4q5-4 10 0M${half * 0.4}-5q5-4 10 0`, 3, open ? '#6d3b1f' : '#94715d')
    + (open ? at(0, -5, `<g class="sway">${plantFigure(id, stage)}</g>`, scale) : '')
    + box(-half, 4, width, depth, 7, open ? WOOD : '#c4a28a', line(4.5)) + stroke(`M${-half + 8} 11H${half - 8}`, 3, open ? '#f3bd8a' : '#dcc3b1') + flat(-half + 7, depth - 4, 2, 2, INK) + flat(half - 7, depth - 4, 2, 2, INK);
  const tag = box(-half + 9, 15, width - 18, depth - 16, 8, stage === 3 ? '#ffc629' : '#fff', line(3)) 
    + (short && counted ? label(0, 26, [caption], size) + cropCount(id, count, 46, size) : label(0, depth / 2 + 7, rows, rows.length > 1 ? size * 0.92 : size * 1.1));
  const sign = rope('M0 6V-38', 7, '#a55f30', 3) + at(0, short ? -52 : -46, box(-half + (short ? 4 : 11), -23, width - (short ? 8 : 22), depth - 1, 7, '#f0ad68', line(4.5)) + stroke(`M${-half + 20}-14H${half - 32}`, 3, '#ffd9a0') + label(0, depth / 2 - 23.5, wrap(caption, 11).slice(0, 2), short ? size : size * 1.12), 1, -3)
    + icon(id, 0, depth / 2 + 6.5, 0.62);
  return at(x, y, touchable({ action: 'plant', value: id, label: `${PLANTS[id].name}: ${caption}${counted ? ` · ${inPantry}` : ''}`, hit: [-half, -reach, width, reach + depth + 5], selected }, flat(0, depth + 6, half, 7, INK, 0.18) + planter + (open ? tag : sign)));
};

/** The vegetable garden. plots: [{ id, stage, open, label, count, selected }], five of them. label is the action, or why the plot is closed; count is how many are in the pantry, left out when closed. */
export const gardenPlace = ({ landscape = false, plots }) => {
  const hills = landscape ? 196 : 186;
  const ground = landscape ? 216 : 206;
  const middle = landscape ? 300 : 195;
  const spots = landscape
    ? range(5).map((index) => ({ x: 62 + index * 119, y: 282, width: 110, scale: 0.98, size: 17.8, depth: 58, short: true }))
    : [[104, 260], [286, 260], [104, 402, 78], [286, 402, 78], [195, 574]].map(([x, y, reach]) => ({ x, y, reach, width: 160, scale: 1.06, size: 14, depth: 53 }));
  const sky = wide(TOP, ground - TOP, '#aee3fb') + wide(ground - 130, 130, '#d3f1fc')
    + at(middle + (landscape ? 95 : 62), landscape ? 50 : 134, `${flat(0, 0, 40, 40, '#fff3b8', 0.6)}${oval(0, 0, 25, 25, '#ffc629', line(4))}${stroke('M-14-7Q-11-14-4-16', 4, '#ffe98c')}`)
    + cloud(middle - 140, landscape ? 40 : 66, 1) + cloud(middle + 60, landscape ? -40 : 20, 0.8) + cloud(middle - 330, 60, 1.2) + cloud(middle + 390, 50, 1.1);
  const hill = (color, rise, crests) => path(`M${LEFT} ${ground + 4}V${hills - rise}${crests.map(([x, y, toX, toY]) => `Q${middle + x} ${hills - y} ${middle + toX} ${hills - toY}`).join('')}L${RIGHT} ${hills - rise}V${ground + 4}Z`, color, line(4));
  const land = hill('#9be08f', 30, [[-460, 90, -230, 22], [-20, 100, 210, 26], [420, 90, 700, 24]])
    + hill('#7bd07c', 8, [[-340, 40, -110, 2], [90, -14, 260, 14], [420, 50, 640, 8]])
    + cypress(middle - 172, hills - 6, 0.62) + cypress(middle - 146, hills - 4, 0.8) + cypress(middle + 134, hills - 6, 0.74) + cypress(middle + 300, hills, 0.9) + cypress(middle - 330, hills, 0.9) + house(middle + 4, hills - 6, 0.8);
  const meadow = wide(ground - 2, 900, '#8edb7d') + stroke(`M${LEFT} ${ground - 2}H${RIGHT}`, 4) + fence(ground + 8);
  const soil = landscape
    ? path(`M${LEFT} 316Q${middle} 300 ${RIGHT} 316V800H${LEFT}Z`, '#f6d9a0', '') + [[4, 262], [122, 258], [241, 262], [360, 258], [598, 262], [-60, 290], [680, 288]].map(([x, y]) => tuft(x, y)).join('') + flower(-30, 280, '#ef4f3c') + flower(640, 276, '#ff8fb1') + at(-90, 340, wateringCan) + at(700, 340, basket)
    : path('M180 214Q214 330 196 420T150 700H240Q236 560 214 430T212 214Z', '#f6d9a0', '') + tuft(18, 340) + tuft(372, 342) + tuft(20, 496) + flower(370, 500, '#ff8fb1') + flower(16, 246, '#ef4f3c') + flower(374, 240, '#fff') + at(58, 622, wateringCan, 0.95) + at(340, 622, basket, 1.05);
  return scene(landscape, sky + land + meadow + soil + butterfly(landscape ? middle - 90 : 196, landscape ? 126 : 344, 0.8) + plots.map((entry, index) => plot(entry, spots[index])).join(''));
};

const SHELF = 11;
const cabinet = ({ x, y, width, rows, height, color }) => box(x, y - 8, width, rows * height + 18, 10, darker(color, 0.12), line(5)) + box(x + 9, y, width - 18, rows * height, 4, lighter(color, 0.55), line(3))
  + flatPath(range(Math.floor((width - 20) / 26)).map((index) => `M${x + 22 + index * 26} ${y + 2}v${rows * height - 4}h2.4v${4 - rows * height}Z`).join(''), color, 0.35)
  + range(rows).map((row) => {
    const top = y + (row + 1) * height - SHELF;
    return flatPath(`M${x + 11} ${top - 10}H${x + width - 11}V${top}H${x + 11}Z`, INK, 0.1) + box(x + 3, top, width - 6, SHELF, 4, color, line(4)) + stroke(`M${x + 14} ${top + 4}H${x + width * 0.5}`, 2.4, lighter(color, 0.6));
  }).join('');

const largePriceTag = (x, y, { price, taken }) => at(x, y, taken
  ? box(-30, -13, 60, 26, 8, '#2fa04b', line(3)) + text(0, 6.4, 'Preso', 17.8, '#fff') + check(24, -18)
  : box(-28, -13, 56, 26, 8, '#fff', line(3)) + oval(-13, 0, 7.5, 7.5, '#ffc629', line(2.4)) + flat(-13, 0, 3, 3, '#e29b12') + text(10, 6.4, price, 17.8));
const priceTag = (x, y, { price, taken }) => at(x, y, taken
  ? box(-32, -12, 64, 24, 8, '#2fa04b', line(3)) + stroke('M-24 0l4 4 7-8', 3.6, '#fff') + text(8, 4.6, 'Preso', 13, '#fff')
  : box(-24, -12, 48, 24, 8, '#fff', line(3)) + oval(-10, 0, 7, 7, '#ffc629', line(2.4)) + flat(-10, 0, 3, 3, '#e29b12') + text(10, 5.4, price, 15));

const product = (entry, { x, y, width, height, scale, tag }) => touchable({ action: 'pick', value: entry.id, label: `${nameOf(entry.id)}, ${entry.taken ? 'preso' : `${entry.price} ${entry.price === 1 ? 'moneta' : 'monete'}`}`, hit: [x - width / 2, y - height + 2, width, height], selected: entry.selected },
  flat(x, y - SHELF - 1, 20 * scale, 4, INK, 0.2) + `<g${entry.taken ? ' opacity="0.45"' : ''}>${icon(entry.id, x, y - SHELF - 19 * scale, scale)}</g>` + tag(x, y - 2, entry));

export const jar = (x, y, color, tall = 34) => box(x - 13, y - tall, 26, tall, 6, '#eef6fb', line(3)) + box(x - 10, y - tall * 0.66, 20, tall * 0.66 - 3, 3, color, '') + box(x - 14, y - tall - 6, 28, 9, 3, '#e2a06a', line(3));
const plates = (x, y) => range(5).map((index) => box(x - 24, y - 6 - index * 6, 48, 6, 3, index % 2 ? '#a9cdfb' : '#fff', line(2.6))).join('');
const cup = (x, y, color) => stroke(`M${x + 11} ${y - 18}q12 0 10 8q-2 6-10 5`, 4) + path(`M${x - 13} ${y - 24}H${x + 13}L${x + 10} ${y}H${x - 10}Z`, color, line(3)) + stroke(`M${x - 7} ${y - 18}l1 10`, 3, lighter(color, 0.6));
const spines = (x, y, colors) => colors.map((color, index) => box(x - colors.length * 6.5 + index * 13, y - 44 + (index * 7) % 12, 13, 44 - (index * 7) % 12, 2.5, color, line(3)) + stroke(`M${x - colors.length * 6.5 + index * 13 + 4} ${y - 26 + (index * 7) % 12}h5`, 2.4, '#fff3b8')).join('');
const breadBasket = (x, y) => [[-20, -10], [-7, 2], [7, -4], [20, 10]].map(([left, angle]) => at(x + left, y - 14, box(-6, -38, 12, 42, 6, '#e9a55d', line(3)) + stroke('M-3-28l6-4M-3-18l6-4', 2.6, '#ffe9b0'), 1, angle)).join('') + path(`M${x - 32} ${y - 20}H${x + 32}L${x + 26} ${y}H${x - 26}Z`, '#c9793f', line(3.5)) + stroke(`M${x - 28} ${y - 10}H${x + 28}`, 2.6, '#8a4f2c');
const bun = (x, y) => path(`M${x - 20} ${y}Q${x - 24} ${y - 22} ${x} ${y - 22}T${x + 20} ${y}Z`, '#e9a55d', line(3.5)) + stroke(`M${x - 9} ${y - 13}l4 5M${x - 2} ${y - 16}l4 5M${x + 6} ${y - 15}l4 5`, 2.8, '#fff3d9');

const SHOP_LOOKS = {
  ali: {
    wall: '#bfe8c0', wood: '#d98f52', awning: '#2fa04b', icon: 'olio',
    fillers: [(x, y) => jar(x - 17, y, '#ef8a6d') + jar(x + 17, y, '#f2c14e', 28), (x, y) => jar(x - 17, y, '#8bc78e', 28) + jar(x + 17, y, '#d6a5d9')],
  },
  for: { wall: '#ffd79a', wood: '#c9793f', awning: '#ff9d2e', icon: 'pane', fillers: [breadBasket, (x, y) => bun(x - 14, y) + bun(x + 16, y) + bun(x + 1, y - 21)] },
  cas: { wall: '#b9dcf8', wood: '#6f9fd8', awning: '#3f8ae8', icon: 'pentola', fillers: [plates, (x, y) => cup(x - 19, y, '#ff8fb1') + cup(x + 15, y, '#ffc629')] },
  lib: { wall: '#dccdf7', wood: '#9a78d6', awning: '#6a48b8', icon: 'pizza', fillers: [(x, y) => spines(x, y, ['#ef4f3c', '#ffc629', '#16a39e', '#3f8ae8', '#ff8fb1']), (x, y) => spines(x, y, ['#46b95a', '#7d5bd0', '#ffb347', '#ef4f3c', '#8fbcf7'])] },
};

export const padlock = (x, y) => at(x, y, stroke('M-6-4V-9Q-6-15 0-15T6-9V-4', 3.4) + box(-10, -5, 20, 16, 4, '#ffc629', line(3)) + stroke('M0 1V5', 3));
const shopSign = (id, selected, closed, { x, y, width, height, size, inset }) => touchable({ action: 'shop', value: id, label: `${SHOPS[id]}${(closed && ', ancora chiusa') || (selected && ', bottega aperta') || ''}`, hit: [x, y, width, height] },
  stroke(`M${x + 16} ${y - 12}V${y + 6}M${x + width - 16} ${y - 12}V${y + 6}`, 3)
  + box(x + inset, y + 3, width - inset * 2, height - 6, 11, selected ? '#ffc629' : '#fff', line(selected ? 5 : 3.5))
  + icon(SHOP_LOOKS[id].icon, x + width / 2, y + height / 2 - 9, height > 66 ? 0.9 : 0.74) + text(x + width / 2, y + height - 11, SHOPS[id], size) + (closed ? padlock(x + width - 18, y + 22) : ''));

const scales = `${box(-20, -9, 40, 9, 3, '#ef4f3c', line(3.5))}${oval(0, -20, 13, 13, '#fff', line(3.5))}${stroke('M0-20l5-7', 3)}${path('M-26-46H26Q22-35 0-35T-26-46Z', '#c3cadb', line(3.5))}`;
const bell = `${path('M-14-4Q-14-20 0-20T14-4Z', '#ffc629', line(3.5))}${box(-17, -5, 34, 6, 3, '#e29b12', line(3))}${oval(0, -22, 3, 3, '#fff', line(2.6))}`;
const shopCounter = ({ x, y, width, color, mark }) => box(x + 6, y, width - 12, 260, 4, color, line(5)) + flatPath(range(Math.ceil((width - 20) / 34)).map((index) => `M${x + 10 + index * 34} ${y + 14}h15v240h-15Z`).join(''), '#fff', 0.28)
  + box(x, y - 4, width, 15, 6, '#f0ad68', line(4.5)) + stroke(`M${x + 12} ${y + 1}H${x + width * 0.4}`, 3, '#ffe0b3') + (mark ? at(x + width / 2, y + 48, oval(0, 0, 27, 27, '#fff', line(4)) + icon(mark, 0, 0, 0.9)) : '');
const awning = (y, color) => path(`M${LEFT} ${y - 78}H${RIGHT}V${y}${range(WIDE / 40).map(() => 'q-20 22-40 0').join('')}Z`, '#fff', line(4))
  + range(WIDE / 80).map((index) => path(`M${LEFT + index * 80} ${y - 78}h40V${y}q-20 22-40 0Z`, color, line(4))).join('')
  + box(LEFT, y - 86, WIDE, 14, 5, '#f0ad68', line(4)) + garland(y - 140);

const arrange = (entries, columns, rows) => {
  const needed = Math.ceil(entries.length / columns);
  const first = Math.floor((rows - needed) / 2 + 0.5);
  return range(rows).map((row) => (row >= first ? entries.slice((row - first) * columns, (row - first + 1) * columns) : []));
};

/** One of the four shops. shelves: [{ id, price, taken, selected }], twelve at most: the cabinet gets more and smaller places only when the usual ones are not enough. `libraryClosed` puts a padlock on the sign of the bookshop. */
export const shopPlace = ({ landscape = false, shop, shelves, libraryClosed = false }) => {
  const look = SHOP_LOOKS[shop];
  const usual = landscape ? { x: 227, y: 122, width: 371, columns: 5, rows: 2, height: 106, scale: 1.5 } : { x: 10, y: 196, width: 370, columns: 3, rows: 3, height: 104, scale: 1.7 };
  const crowded = landscape ? { columns: 4, rows: 3, height: 71, scale: 1.2 } : { columns: 4 };
  const grid = shelves.length > usual.columns * usual.rows ? { ...usual, ...crowded } : usual;
  const cell = (grid.width - 18) / grid.columns;
  const spot = (index, count, row) => ({ x: grid.x + grid.width / 2 + (index - (count - 1) / 2) * cell, y: grid.y + (row + 1) * grid.height, width: cell, height: grid.height, scale: grid.scale, tag: landscape ? largePriceTag : priceTag });
  const goods = arrange(shelves, grid.columns, grid.rows).map((entries, row) => {
    const empty = range(entries.length ? 0 : grid.columns).map((index) => {
      const { x, y } = spot(index, grid.columns, row);
      return at(x, y - SHELF, look.fillers[(index + row) % 2](0, 0), landscape ? 1 : 1.25);
    });
    return empty.join('') + entries.map((entry, index) => product(entry, spot(index, entries.length, row))).join('');
  }).join('');
  const signs = Object.keys(SHOPS).map((id, index) => shopSign(id, id === shop, libraryClosed && id === 'lib', landscape
    ? { x: 2 + (index % 2) * 112, y: 116 + Math.floor(index / 2) * 80, width: 109, height: 74, size: 17.8, inset: 1.5 }
    : { x: 7 + index * 95, y: 114, width: 91, height: 64, size: 12.5, inset: 3 })).join('');
  const furniture = landscape
    ? shopCounter({ x: -40, y: 318, width: 262, color: look.awning }) + at(38, 314, scales, 0.78) + at(96, 314, bell, 0.9) + at(152, 314, till(0, 0), 1.2)
    : shopCounter({ x: -20, y: 574, width: 430, color: look.awning, mark: look.icon }) + at(60, 570, scales, 0.95) + at(330, 570, till(0, 0), 1.4) + at(270, 570, bell);
  return scene(landscape, room({ center: 300, floor: landscape ? 330 : 590, bottom: landscape ? 400 : 700, wall: look.wall, panel: mix(look.wall, look.wood, 0.45), tiles: ['#fff1d8', mix(look.wall, look.wood, 0.3)], panelHeight: 90 })
    + awning(landscape ? 86 : 30, look.awning) + stroke(`M${LEFT} ${landscape ? 104 : 102}H${landscape ? 224 : RIGHT}`, 5)
    + cabinet({ ...grid, color: look.wood }) + goods + signs + furniture);
};

const countTag = (x, y, count, large) => at(x, y, box(large ? -23 : -19, large ? -12 : -10, large ? 46 : 38, large ? 24 : 20, 8, count ? '#fff' : '#e3dfe9', line(2.8)) + text(0, large ? 6.4 : 5, `×${count}`, large ? 17.8 : 13.5, count ? INK : '#5f5a7c'));
const stock = ({ id, count, selected }, { x, y, width, height, scale, kind, large }) => {
  const picked = `<g${count ? '' : ' opacity="0.35"'}>`;
  const drawings = {
    tool: () => stroke(`M${x} ${y - height + 5}v15`, 4) + picked + icon(id, x, y - height / 2 - 3, scale) + '</g>' + countTag(x, y - (large ? 11 : 13), count, large),
    jar: () => flat(x, y - SHELF - 1, 17 * scale, 3.5, INK, 0.2) + picked + icon(id, x, y - SHELF - 19 * scale, scale) + '</g>' + countTag(x, y - (large ? 1 : 3), count, large),
    crate: () => picked + icon(id, x - width * 0.2, y - 33 - 13 * scale, scale * 0.8) + icon(id, x + width * 0.2, y - 33 - 13 * scale, scale * 0.8) + icon(id, x, y - 35 - 15 * scale, scale) + '</g>'
      + box(x - width / 2 + 4, y - 36, width - 8, 34, 4, WOOD, line(4)) + stroke(`M${x - width / 2 + 6} ${y - 19}H${x + width / 2 - 6}`, 2.6, '#8a4f2c') + countTag(x, y - 19, count, large),
  };
  return touchable({ action: 'look', value: id, label: `${nameOf(id)}: ${count}`, hit: [x - width / 2, y - height, width, height], selected }, drawings[kind]());
};
const pegs = (x, y, width, height) => box(x, y, width, height, 10, '#ffc98f', line(5)) + range(Math.floor(height / 20)).flatMap((row) => range(Math.floor(width / 20)).map((column) => flat(x + 12 + column * 20, y + 12 + row * 20, 1.8, 1.8, '#b9723c'))).join('');

/** The pantry. shelves: [{ id, count, selected }] with the tools, the ingredients and the crops. */
export const pantryPlace = ({ landscape = false, shelves }) => {
  const tools = shelves.filter(({ id }) => TOOLS.includes(id));
  const crops = shelves.filter(({ id }) => id in PLANTS);
  const goods = shelves.filter(({ id }) => !TOOLS.includes(id) && !(id in PLANTS));
  const grid = landscape ? { x: 169, y: 56, width: 429, columns: 5, rows: 3, height: 71, scale: 1.05 } : { x: 8, y: 228, width: 374, columns: 5, rows: 3, height: 88, scale: 1.45 };
  const cell = (grid.width - 4) / grid.columns;
  const toolSpot = (index) => (landscape
    ? { x: 44 + (index % 2) * 78, y: 192 + Math.floor(index / 2) * 75, width: 78, height: 75, scale: 1.05 }
    : { x: 43 + index * 76, y: 206, width: 74, height: 88, scale: 1.2 });
  const cropSpot = (index) => (landscape
    ? { x: 215 + index * 84.5, y: 350, width: 83, height: 74, scale: 0.95 }
    : { x: 43 + index * 76, y: 604, width: 74, height: 90, scale: 1.25 });
  const jarSpot = (index) => ({ x: grid.x + 2 + cell * (index % grid.columns + 0.5), y: grid.y + (Math.floor(index / grid.columns) + 1) * grid.height, width: cell, height: grid.height, scale: grid.scale });
  const spares = range(grid.columns * grid.rows).slice(goods.length).map(jarSpot);
  return scene(landscape, room({ center: 300, floor: landscape ? 306 : 540, bottom: landscape ? 400 : 700, wall: '#ffe6b5', panel: '#f3b184', tiles: ['#fff1d8', '#e9b78d'], panelHeight: 70 })
    + garland(landscape ? -60 : -6)
    + (landscape ? herbPot(204, 48, 0.8) + herbPot(262, 48, 0.7, 'fragole') : '')
    + (landscape ? pegs(4, 114, 158, 236) : pegs(4, 112, 382, 98))
    + cabinet({ ...grid, color: WOOD })
    + (landscape ? herbPot(122, 332, 0.95) : '')
    + spares.map(({ x, y }, index) => herbPot(x, y - SHELF, landscape ? 0.8 : 1, index % 2 ? 'fragole' : undefined)).join('')
    + tools.map((entry, index) => stock(entry, { ...toolSpot(index), kind: 'tool', large: landscape })).join('')
    + goods.map((entry, index) => stock(entry, { ...jarSpot(index), kind: 'jar', large: landscape })).join('')
    + crops.map((entry, index) => flat(cropSpot(index).x, cropSpot(index).y, 36, 5, INK, 0.2) + stock(entry, { ...cropSpot(index), kind: 'crate', large: landscape })).join(''));
};
