import { INK, at, blob, box, clipped, flat, flatPath, line, mix, oval, path, rope, stroke } from './draw.js';
import { COOKIES, breadCube, halfBerry, iceCream, ingredient, itemFigure, leaf, lemonSlice, meatball, tomatoCube, zucchiniRound } from './food.js';
import { reginaFigure } from './people.js';
import { cityWindow, garland, herbPot, jar, range, scene, wide } from './places.js';

const TURN = 2.4;
const scattered = (count, x, y, rx, ry, from = 0) => range(count).map((index) => {
  const reach = Math.sqrt((index + 0.5) / count);
  const turn = (index + from) * TURN;
  return [Math.round(x + Math.cos(turn) * rx * reach), Math.round(y + Math.sin(turn) * ry * reach), Math.round((index * 47) % 70) - 35];
});
const inside = (x, y, rx, ry, content) => clipped(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`, content);
const prop = (id, x, y, scale = 2, angle = 0) => ingredient(id, at(x, y, `<g transform="translate(-20 -20)">${itemFigure(id)}</g>`, scale, angle));
const shadow = (x, y, rx, ry = 10) => flat(x, y, rx, ry, '#7a4a2b', 0.3);

const steam = (x, y, size = 1) => at(x, y, [[-34, 0], [0, -12], [34, 0]].map(([left, top]) => stroke(`M${left} ${top}q-13-14 0-28t0-28`, 13, '#8fc4d8') + stroke(`M${left} ${top}q-13-14 0-28t0-28`, 8, '#fff')).join(''), size);
const flames = range(7).map((index) => at((index - 3) * 25, 114, path('M-11 0Q-13-13-3-28Q0-19 5-22Q13-11 11 0Z', '#ff8a1f', line(3)) + flatPath('M-5 0Q-6-7 0-13Q6-7 5 0Z', '#ffe27a'))).join('');
const hob = (lit) => shadow(0, 146, 166, 9) + (lit ? flames : '') + stroke('M-104 112V90M104 112V90M-122 90H-86M86 90H122', 7)
  + box(-152, 112, 304, 32, 11, '#e6ebf5', line(4.5)) + stroke('M-138 120H60', 3.5, '#fff') + [-100, 0, 100].map((x) => oval(x, 129, 9, 9, x === 0 && lit ? '#ff8a1f' : '#5a6080', line(3.5)) + stroke(x === 0 && lit ? `M${x} 129l5-5` : `M${x} 129V123`, 3, '#fff')).join('');

const pot = (content, above = '') => rope('M-116 4Q-150 0-146 22Q-142 36-114 30M116 4Q150 0 146 22Q142 36 114 30', 9, '#8d93a8', 4)
  + oval(0, -30, 118, 32, '#2c63b8') + inside(0, -30, 118, 32, content) + above
  + path('M-118-30V62Q-118 90-88 90H88Q118 90 118 62V-30A118 32 0 0 1-118-30Z', '#3f8ae8') + stroke('M-98 14V56Q-98 68-88 72', 9, '#a9cdfb') + stroke('M-118-30A118 32 0 0 0 118-30', 11) + stroke('M-117-30A118 32 0 0 0 117-30', 3.5, '#8fbcf7');
const pan = (content, above = '') => rope('M124-4L172-34', 14, '#a55f30', 4.5) + path('M-138 14Q-130 84-78 90H78Q130 84 138 14Z', '#5a6080') + stroke('M-112 54Q-98 74-74 77', 7, '#8d93b8')
  + oval(0, 12, 138, 56, '#6b7196') + oval(0, 14, 122, 46, '#3c4163', line(4)) + inside(0, 14, 120, 44, content) + above;
const bowl = (content, color = '#3f8ae8', shine = '#a9cdfb', under = '#2c63b8') => shadow(0, 128, 96, 10) + path('M-46 112H46L54 128H-54Z', color) + oval(0, -16, 136, 46, under) + inside(0, -16, 134, 44, content)
  + path('M-136-16Q-128 116-50 118H50Q128 116 136-16A136 46 0 0 1-136-16Z', color) + stroke('M-110 34Q-98 74-70 92', 9, shine) + stroke('M-136-16A136 46 0 0 0 136-16', 11) + stroke('M-135-16A136 46 0 0 0 135-16', 3.5, shine);
const colander = (content) => rope('M-116-18Q-152-22-146 4Q-140 14-112 10M116-18Q152-22 146 4Q140 14 112 10', 8, '#16918d', 4) + oval(0, -20, 120, 36, '#0f6f6c') + inside(0, -20, 118, 34, content)
  + path('M-120-20Q-114 88-44 90H44Q114 88 120-20A120 36 0 0 1-120-20Z', '#16918d') + stroke('M-120-20A120 36 0 0 0 120-20', 11) + stroke('M-119-20A120 36 0 0 0 119-20', 3.5, '#8fdcd7')
  + [[-72, 32], [-36, 40], [0, 42], [36, 40], [72, 32], [-52, 60], [-18, 66], [18, 66], [52, 60]].map(([x, y]) => flat(x, y, 6, 6, INK)).join('');
const board = (content = '') => shadow(0, 146, 172, 9) + box(-174, -36, 348, 182, 28, '#a55f30') + box(-174, -46, 348, 178, 28, '#f3bd7c') + stroke('M-150-20Q-60-30 40-20T150-22M-150 112Q-70 100 20 112T140 108M-154 40Q-110 32-70 40M80 48Q116 40 154 48', 3.5, '#dc9f5c') + oval(150, -22, 9, 7, '#a55f30', line(4)) + content;
const plate = (content, color = '#fff', shade = '#dfe4f1') => shadow(0, 118, 140, 14) + oval(0, 58, 170, 66, color) + oval(0, 52, 122, 42, shade, line(2.5, '#b8c0d8')) + content;

const knife = (x, y, angle = 52, scale = 0.8) => at(x, y, path('M-11-120H11V-10Q-11-22-11-54Z', '#e6ebf5', line(4.5)) + stroke('M4-106V-34', 4, '#fff') + box(-14, -184, 28, 68, 11, '#7a4a2b') + flat(0, -164, 3.5, 3.5, '#ffd9a0') + flat(0, -136, 3.5, 3.5, '#ffd9a0'), scale, angle);
const spoon = (x, y, angle) => at(x, y, rope('M0-6V-128', 9, '#d98f52', 4) + oval(0, 0, 19, 13, '#d98f52', line(4)) + flat(0, 1, 11, 6, '#a55f30'), 1, angle);
const whisk = (x, y, angle) => at(x, y, stroke('M0-62Q-30-22 0 0Q30-22 0-62M0-62Q-12-22 0 0Q12-22 0-62', 9) + stroke('M0-62Q-30-22 0 0Q30-22 0-62M0-62Q-12-22 0 0Q12-22 0-62', 3.5, '#e6ebf5') + rope('M0-64V-128', 13, '#ef4f3c', 4) + stroke('M-3-76V-112', 3.5, '#ffb3a6'), 1, angle);
const rollingPin = (x, y, angle = 0, scale = 1) => at(x, y, box(-140, -8, 280, 16, 8, '#c9793f', line(4.5)) + box(-96, -20, 192, 40, 14, '#f0ad68') + stroke('M-76-8H40', 6, '#ffd9a0'), scale, angle);
const HAND = '#f2b98a';
const hand = (x, y, side) => at(x, y, `<g transform="scale(${side} 1)">${rope('M18 24Q70 90 84 420', 34, HAND) + path('M-30 4Q-36-16-20-22Q-12-34 2-27Q16-34 25-20Q40-14 37 8Q34 36 4 36Q-24 34-30 4Z', HAND) + stroke('M-14-20Q-18-8-13 0M5-25Q2-10 6 0M22-18Q21-8 23 2', 4) + flat(34, 24, 9, 15, HAND) + stroke('M-30 6Q-46 0-42-14Q-34-22-24-8', 5) + flatPath('M-28 6Q-42 0-39-12Q-34-17-24-6Z', HAND)}</g>`);

const strands = (count, x, y, rx, ry, width, color, edge) => scattered(count, x, y, rx, ry).map(([left, top, angle]) => at(left, top, stroke('M-40 6Q-22-22 2-4T42-4', width + 4.5, edge) + stroke('M-40 6Q-22-22 2-4T42-4', width, color), 1, angle)).join('');
const heap = (x, y, rx, height, color, content) => {
  const outline = `M${x - rx} ${y}Q${x - rx} ${y - height * 0.62} ${x - rx * 0.55} ${y - height * 0.72}Q${x - rx * 0.3} ${y - height} ${x} ${y - height}Q${x + rx * 0.3} ${y - height} ${x + rx * 0.55} ${y - height * 0.72}Q${x + rx} ${y - height * 0.62} ${x + rx} ${y}Q${x} ${y + height * 0.5} ${x - rx} ${y}Z`;
  return path(outline, color) + clipped(`<path d="${outline}"/>`, content) + path(outline, 'none');
};
const PASTA = {
  spaghetti: { food: 'spaghetti', color: '#ffd35c', edge: '#d99a12', width: 8 },
  limone: { food: 'spaghetti', color: '#ffee8a', edge: '#dbb021', width: 8 },
  tagliatelle: { food: 'farina', color: '#fff0b5', edge: '#e0ae4a', width: 11 },
};
const pastaHeap = (recipe, x, y, rx, height) => {
  const { food, color, edge, width } = PASTA[recipe];
  return ingredient(food, heap(x, y, rx, height, edge, strands(width > 8 ? 22 : 30, x, y - height * 0.32, rx * 1.02, height * 0.72, width, color, edge)));
};
const RAW_MEAT = '#ec8780';
const COOKED_MEAT = '#a05a38';
const minceHeap = (x, y, rx, height) => ingredient('carne', heap(x, y, rx, height, '#b8433f', strands(34, x, y - height * 0.32, rx * 1.02, height * 0.72, 9, RAW_MEAT, '#b8433f')));
const meatballs = (places, scale, color = COOKED_MEAT) => ingredient('carne', places.map(([x, y]) => meatball(x, y, scale, color)).join(''));
const mincedBits = (count, x, y, rx, ry, color = COOKED_MEAT) => ingredient('carne', scattered(count, x, y, rx, ry, 2).map(([left, top], index) => oval(left, top, 7 + (index % 3), 5.5, color, line(2.6, '#6b3320'))).join(''));
const cubes = (count, x, y, rx, ry, scale, from) => ingredient('pomodori', scattered(count, x, y, rx, ry, from).map(([left, top, angle]) => tomatoCube(left, top, angle, scale)).join(''));
const leaves = (places, size = 2.2) => ingredient('basilico', places.map(([x, y, angle]) => leaf(x, y, size, angle, '#46b95a')).join(''));
const rounds = (places, scale = 2.7, color) => ingredient('zucchine', places.map(([x, y]) => zucchiniRound(x, y, scale, color)).join(''));
const wholeTomato = (x, y, scale) => prop('pomodori', x, y, scale);
const halfTomatoes = (x, y, scale) => ingredient('pomodori', at(x, y, [-19, 19].map((left) => oval(left, 0, 17, 21, '#ef4f3c') + flat(left, 0, 11, 14.5, '#ff9a86') + stroke(`M${left} -13V13`, 4, '#ef4f3c') + [[-6, -5], [6, -5], [-6, 6], [6, 6]].map(([dx, dy]) => flat(left + dx, dy, 2.4, 3.4, '#ffe27a')).join('')).join(''), scale));
const butterKnob = (x, y, scale = 1) => ingredient('burro', at(x, y, path('M-32-12L-4-28L34-16V8L6 24L-32 8Z', '#ffe45e') + flatPath('M-29-10L6 2V20L-29 6Z', '#ffcf3f') + stroke('M-32-12L6 1L34-16M6 1V24', 4), scale));
const slice = (x, y, crust, crumb, extra = '', angle = 0, scale = 1) => ingredient('pane', at(x, y, path('M-48 42V-6Q-66-46-28-52H28Q66-46 48-6V42Q0 54-48 42Z', crust) + flatPath('M-37 33V-8Q-50-37-24-42H24Q50-37 37-8V33Q0 42-37 33Z', crumb) + extra, scale, angle));
const pouringOil = (x, y, bottom) => ingredient('olio', stroke(`M${x - 34} ${y + 26}V${bottom}`, 12) + stroke(`M${x - 34} ${y + 26}V${bottom}`, 7, '#ffd23f')) + prop('olio', x, y, 2.4, -125);
const oilPool = (rx, ry) => ingredient('olio', flat(0, 18, rx, ry, '#f2c230') + stroke(`M${-rx * 0.7} 12Q${-rx * 0.3} ${18 - ry * 0.7} ${rx * 0.2} ${18 - ry * 0.7}`, 5, '#fff0a0'));
const pouringSalt = (x, y, bottom) => prop('sale', x, y, 2.2, 130) + ingredient('sale', range(9).map((index) => at(x + 14 + (index * 13) % 26, y + 44 + ((bottom - y - 44) * index) / 9, box(-3.5, -3.5, 7, 7, 1.5, '#fff', line(2.5)), 1, index * 25)).join(''));
const bubbles = (places) => places.map(([x, y, size = 8]) => oval(x, y, size, size * 0.75, '#e2f6ff', line(3, '#4d9fc4'))).join('');
const FLOUR_DUST = flat(0, 50, 150, 62, '#fff', 0.55) + flat(-120, 0, 26, 10, '#fff', 0.6) + flat(128, 100, 24, 10, '#fff', 0.6);
const fallingFlour = ingredient('farina', flatPath('M20-26L54-20Q48 14 56 58H-22Q14 20 20-26Z', '#fff', 0.85) + flatPath('M28-22L40-20Q34 18 24 56H4Q26 20 28-22Z', '#dfe3f0')
  + [[-20, 56, 22, 13], [12, 62, 26, 14], [46, 57, 24, 14]].map(([x, y, rx, ry]) => flat(x, y, rx, ry, '#fff', 0.9)).join('')
  + [[60, -4, 3], [64, 18, 4], [70, 36, 3], [58, 32, 3], [8, 2, 3], [-6, 20, 4], [-20, 32, 3], [2, 26, 3], [-34, 44, 3], [82, 50, 4]].map(([x, y, size]) => flat(x, y, size, size, '#fff')).join(''));
const spaghettiBundle = (x, y, color, edge) => ingredient('spaghetti', at(x, y, [[INK, 10], [color, 5.5]].map(([shade, width]) => range(9).map((index) => stroke(`M${(index - 4) * 5.5} ${-58 + (index * 5) % 9}V${58 - (index * 7) % 9}`, width, shade === INK || index % 2 ? shade : edge)).join('')).join('') + box(-29, -10, 58, 20, 5, '#ef4f3c') + stroke('M-20-3H10', 3.5, '#ff9a86'), 1, 20));
const mozzarella = (x, y) => ingredient('mozzarella', at(x, y, oval(0, 26, 64, 13, '#a9cdfb') + oval(-20, -4, 35, 33, '#fffdf6') + flatPath('M-49 6Q-40 27-18 26Q4 25 11 4Q-2 17-20 17Q-38 17-49 6Z', '#dfe3f0') + flat(-32, -20, 9, 5, '#fff') + [18, 36].map((left) => at(left, 10, oval(0, 0, 13, 23, '#dfe3f0') + oval(4, 0, 12, 22, '#fffdf6'), 1, 18)).join('')));
const yeastPacket = (x, y, scale = 1) => ingredient('lievito', at(x, y, path('M-36-44L-27-39L-18-44L-9-39L0-44L9-39L18-44L27-39L36-44V44L27 39L18 44L9 39L0 44L-9 39L-18 44L-27 39L-36 44Z', '#ffb347') + stroke('M-28-30H28M-28 31H28', 3, '#d98a1d')
  + box(-36, -22, 72, 22, 0, '#fff') + stroke('M-30-17V-5H-24M-19-17V-5M-8-17H-14V-5H-8M-14-11H-9M-4-17L0-5L4-17M8-17V-5M12-17H20M16-17V-5M28-17a4 6 0 1 0 .1 0', 3) + [[-14, 14, 6], [0, 10, 7], [13, 15, 6], [-3, 21, 5], [8, 24, 4], [-13, 24, 4]].map(([dx, dy, size]) => oval(dx, dy, size, size * 0.8, '#f6dcc0', line(2.5, '#a55f30'))).join(''), scale));
const DOUGH = { tagliatelle: ['#ffe08a', '#e8b84a'], pizza: ['#fff0d2', '#e3c696'], crostata: ['#f8d28c', '#dba251'], biscotti: ['#f8d28c', '#dba251'], lasagne: ['#ffe08a', '#e8b84a'] };

const JUG_SHAPE = 'M34-52H-18L-42-60L-34-24V44Q-34 54-24 54H24Q34 54 34 44Z';
const JUG_LIP = [-42, -60];
const jug = (surface, angle = 0) => stroke('M34-28Q66-26 62 4Q58 26 34 24', 9) + path(JUG_SHAPE, '#eaf7ff') + clipped(`<path d="${JUG_SHAPE}"/>`, at(...surface, box(-150, 0, 300, 300, 0, '#7fd0f5', ''), 1, -angle)) + path(JUG_SHAPE, 'none') + stroke('M20-34V30', 5, '#fff');
const pouringJug = (x, y, angle) => at(x, y, at(-JUG_LIP[0], -JUG_LIP[1], jug(JUG_LIP, angle)), 0.95, angle);
const water = (y, rx, ry) => flat(0, y, rx, ry, '#6cc7f2') + stroke(`M${-rx * 0.6} ${y - ry * 0.2}q14-9 28 0t28 0M${rx * 0.1} ${y + ry * 0.35}q14-9 28 0t28 0`, 5, '#d5f2ff');
const HOT = bubbles([[-70, -34], [-34, -20, 10], [0, -38, 7], [30, -20, 9], [66, -34, 10], [-8, -12, 7]]);
const soupRounds = rounds([[-64, -30], [-24, -20], [22, -34], [58, -22]], 2.6);

const waterScene = ({ recipe, taps }) => {
  const soup = recipe === 'vellutata';
  const level = soup ? taps - 1 : taps;
  const lit = taps === 3;
  const surface = level === 1 ? water(-12, 86, 18) : level >= 2 ? water(-24, 112, 28) : '';
  const waiting = soup && taps === 0 ? shadow(-96, -66, 60, 8) + oval(-96, -84, 66, 22, '#fff', line(4.5)) + rounds([[-128, -88], [-96, -80], [-64, -88], [-112, -98], [-80, -99]], 2.4) : '';
  const pouring = (soup ? taps === 2 : taps === 1 || taps === 2);
  const height = level >= 2 ? -24 : -10;
  const fall = `M2-100Q-8-98-8-84V${height}`;
  const stream = pouring ? stroke(fall, 20) + stroke(fall, 12, '#7fd0f5') + stroke(`M-10-84V${height - 6}`, 3.5, '#e6f8ff') : '';
  return hob(lit) + waiting + pot(surface + (soup && taps > 0 ? soupRounds : '') + (lit ? HOT : ''), stream) + (pouring ? pouringJug(2, -102, taps === 1 ? -54 : -70) : lit ? steam(0, -66, 1.15) : at(92, -112, jug([0, -26]), 0.85));
};

const boilScene = ({ recipe, taps }) => {
  if (recipe === 'vellutata') {
    const color = ['#6cc7f2', '#a6d873', '#7cbf4b'][taps];
    return hob(true) + pot(flat(0, -24, 112, 28, color) + (taps < 2 ? soupRounds : rounds([[-34, -26], [38, -24]], 2.2) + ingredient('zucchine', stroke('M-76-26Q-50-44-10-42', 6, '#c3e89a')))
      + (taps === 0 ? HOT : scattered(taps * 5 + 3, 0, -26, 96, 20).map(([x, y]) => oval(x, y, 8, 6, taps === 1 ? '#dcf5bd' : '#a9dc7c', line(3, '#4f8f3a'))).join(''))) + steam(0, -70, [0.75, 1.05, 1.35][taps]);
  }
  const { color, edge } = PASTA[recipe];
  const standing = ingredient('spaghetti', range(15).map((index) => {
    const lean = (index - 7) * 13;
    return stroke(`M${lean * 0.35}-22L${lean}-136`, 9.5, INK);
  }).join('') + range(15).map((index) => stroke(`M${(index - 7) * 4.55}-22L${(index - 7) * 13}-136`, 6, index % 2 ? color : edge)).join(''));
  return hob(true) + (taps < 2 ? spaghettiBundle(-122, -106, color, edge) : '') + (taps === 0 ? prop('sale', 122, -104, 2.1) : '')
    + pot(water(-24, 112, 28) + HOT, taps === 2 ? standing + bubbles([[-48, -14, 9], [-14, -8, 8], [24, -8, 9], [54, -16, 8]]) : '') + (taps === 1 ? pouringSalt(24, -116, -24) : '') + (taps === 0 ? steam(0, -66, 1) : steam(taps === 1 ? -44 : -92, -62, 0.7) + (taps === 2 ? steam(92, -62, 0.7) : ''));
};

const clove = (x, y, angle, color, scale = 1) => at(x, y, path('M8-30Q8-20 14-10Q24 8 10 18L-8 22Q-24 16-18-4Q-12-20 8-30Z', color, line(4)) + stroke('M4-14Q-10 0-4 14M10-8Q8 4 8 12', 3, '#b98fc9') + stroke('M-10 21L8 17', 5.5, '#a55f30'), scale, angle);
const garlicScene = ({ taps }) => hob(taps > 0) + (taps === 0 ? prop('olio', -104, -96, 2.4) : '') + (taps < 2 ? prop('aglio', taps ? -112 : 0, -90, 2.1) : '')
  + pan(taps ? oilPool(taps === 1 ? 66 : 108, taps === 1 ? 22 : 38) : '', taps === 2 ? ingredient('aglio', clove(-46, 10, -20, '#ffe0a0', 1.15) + clove(6, 30, 40, '#ffd486', 1.15) + clove(52, 6, 100, '#ffe0a0', 1.15)) + bubbles([[-76, 22, 6], [-20, 0, 7], [30, 14, 6], [80, 20, 7], [-26, 42, 6]]) : '')
  + (taps === 1 ? pouringOil(58, -96, 18) : '') + (taps === 2 ? steam(0, -48, 1.05) : '');

const choppingBowl = (content) => at(100, -88, bowl(content), 0.5);
const cutTomatoScene = ({ recipe, taps, total }) => {
  const isPair = recipe === 'bruschetta';
  const slots = isPair ? [[-112, 42], [0, 42]] : [[-104, 2], [20, 2], [20, 84], [-104, 84]].slice(0, total);
  const size = isPair ? 2.7 : 2.35;
  const cutsEach = isPair ? 2 : 1;
  const current = Math.floor(taps / cutsEach);
  const freshlyCut = isPair ? (taps % 2 ? current : -1) : taps < total ? taps - 1 : -1;
  const isGone = (index) => index < current;
  const onBoard = slots.map(([x, y], index) => {
    if (index === freshlyCut) return halfTomatoes(x, y + 2, size / 2.1);
    return isGone(index) ? flat(x, y + 12, 26, 9, '#ff9a86', 0.75) + ingredient('pomodori', flat(x - 8, y + 10, 3, 2.2, '#ffe27a') + flat(x + 9, y + 14, 3, 2.2, '#ffe27a')) : wholeTomato(x, y - 4, size);
  }).join('');
  const [kx, ky] = slots[Math.min(current, slots.length - 1)];
  const count = Math.round((taps / total) * 26);
  return (taps ? choppingBowl(cubes(count, 0, -12, 104, 28, 3.4)) + at(100, -88, taps / total > 0.6 ? cubes(taps === total ? 9 : 5, 0, -34, 70, 14, 3.4) : '', 0.5) : choppingBowl('')) + board(onBoard) + (taps === total ? knife(20, 96, 72, 0.85) : knife(kx + 14, ky + 4, 56, 0.85));
};

const CUT_BERRIES = [0, 2, 3, 5, 6];
const cutBerriesScene = ({ taps, total }) => {
  const done = CUT_BERRIES[taps];
  const berries = [[-122, 4], [-42, 4], [38, 4], [-122, 86], [-42, 86], [38, 86]];
  const [kx, ky] = berries[Math.min(done, berries.length - 1)];
  return board(berries.map(([x, y], index) => (index < done
    ? flat(x, y + 16, 34, 9, '#ff9a86', 0.6) + ingredient('fragole', halfBerry(x - 19, y, -14, 2.2) + halfBerry(x + 19, y, 14, 2.2))
    : prop('fragole', x, y - 4, 1.75))).join('')) + (taps === total ? knife(142, 104, 6, 0.85) : knife(kx + 12, ky + 4, 56, 0.85));
};

const cutZucchiniScene = ({ taps, total }) => {
  const length = 288 - (taps * 268) / total;
  const right = -152 + length;
  const body = `M-140-22H${right - 14}Q${right} -20 ${right} 2T${right - 14} 26H-140Q-156 20-156 2T-140-22Z`;
  const zucchini = length > 40 ? path(body, '#4aa84a') + stroke(`M-136-8H${right - 18}M-136 10H${right - 18}`, 5, '#8fd68a') + oval(right - 5, 2, 10, 23, '#3a9a44', line(4)) + flat(right - 4, 2, 6, 16, '#e4f3ae') : '';
  const slices = range(taps * 3).map((index) => [-134 + index * 24, 88 + (index % 2) * 7]);
  return board(ingredient('zucchine', zucchini + path('M-142-14L-166-20V22L-142 16Z', '#c9d86a', line(4.5)))
    + ingredient('zucchine', slices.map(([x, y]) => at(x, y, oval(0, 0, 21, 24, '#3a9a44', line(4)) + flat(0, 0, 14.5, 17, '#e4f3ae') + [[-5, -5], [5, -5], [0, 6]].map(([dx, dy]) => flat(dx, dy, 2, 3, '#a9c96a')).join(''))).join('')))
    + (taps === total ? knife(14, 22, 74, 0.85) : knife(right + 2, 24, 26 - 18 * (1 - taps / total), 0.85));
};

/** The point around which one turns in each stirring scene, in the units of the scene. */
export const STIR_CENTERS = { sauce: [0, 16], beat: [0, 6], knead: [0, 30], salad: [0, -16] };
const tenth = (value) => Math.round(value * 10) / 10;
const orbiting = (tool, [x, y], across, down, tilt) => (angle) => tool(tenth(x + Math.cos(angle) * across), tenth(y + Math.sin(angle) * down), tenth(tilt + Math.cos(angle) * 14));
const kneadingHand = (push, side) => hand(side * tenth(108 - push * 56), tenth(84 - push * 62), side);
const STIR_TOOLS = {
  sauce: orbiting(spoon, STIR_CENTERS.sauce, 62, 22, 28),
  beat: orbiting(whisk, STIR_CENTERS.beat, 58, 18, 26),
  salad: orbiting(spoon, STIR_CENTERS.salad, 66, 18, 28),
  knead: (angle) => kneadingHand(Math.max(0, -Math.sin(angle)), -1) + kneadingHand(Math.max(0, Math.sin(angle)), 1),
};

/** How much a tap turns the tool of a stirring scene, in radians. */
export const TAP_ANGLE = Math.PI / 4;

/** The tool of a stirring scene, or the hands that knead, turned by `angle` radians. */
export const stirTool = (sceneId, angle) => `<g data-spoon="">${STIR_TOOLS[sceneId](angle)}</g>`;

const PAN_PLACES = [[-34, -8], [36, -8], [-82, 6], [84, 8], [-54, 34], [6, 40], [60, 32]];
const meatInSauce = (recipe, progress) => {
  const color = mix(RAW_MEAT, COOKED_MEAT, progress);
  if (recipe === 'polpette') return meatballs(PAN_PLACES, 2, color);
  return recipe === 'lasagne' ? mincedBits(26, 0, 14, 104, 34, color) : '';
};
const sauceScene = ({ recipe, taps, total, toolAngle }) => {
  const progress = taps / total;
  const color = mix('#ff8a70', '#d6301f', progress);
  return hob(true) + pan(ingredient('sauce', flat(0, 16, 116, 42, color) + at(0, 16, `<g transform="scale(1 .38) rotate(${taps * 45})">${stroke('M-84 0A84 84 0 0 1 0-84M50 0A50 50 0 0 1 0 50', 11, mix(color, '#ffffff', 0.4))}</g>`))
    + cubes(Math.round(18 * (1 - progress)), 0, 14, 100, 34, 2.4) + (progress > 0.4 ? ingredient('sauce', scattered(Math.round(progress * 9), 0, 16, 96, 32, 3).map(([left, top]) => oval(left, top, 8, 6, '#ff7a62', line(3, '#a3200f'))).join('')) : '') + meatInSauce(recipe, progress))
    + stirTool('sauce', toolAngle) + (progress > 0.4 ? steam(-70, -46, 0.5 + progress * 0.4) : '');
};

const mixedPasta = (count = 6) => ingredient('sauce', scattered(count, 0, -14, 96, 36, 1).map(([x, y, angle]) => at(x, y, path('M-24 0Q-16-14 0-10Q18-14 24 2Q10 14-4 8Q-18 14-24 0Z', '#e5402c', line(3)) + flat(-7, -3, 6, 2.5, '#ff9a86'), 1, angle)).join(''));
const faucet = shadow(112, -44, 40, 8) + rope('M112-50V-112Q112-140 84-140T56-112V-98', 15, '#c9cfde', 4.5) + stroke('M108-60V-112Q108-134 88-136', 4, '#fff') + box(92, -62, 40, 18, 7, '#8d93a8') + rope('M124-82H146', 9, '#ef4f3c', 4);
const sink = (content) => box(-174, -40, 348, 194, 36, '#fff') + clipped('<rect x="-152" y="-22" width="304" height="156" rx="26"/>', box(-152, -22, 304, 156, 0, '#b8c0d8', '') + flatPath('M-152 134L-124 82H124L152 134Z', '#dfe4f1') + oval(0, 112, 30, 11, '#5a6080', line(4)) + content) + box(-152, -22, 304, 156, 26, 'none') + stroke('M-140 145H70', 4, '#dfe4f1');
const DRIPS = 'M-54 50V106M-18 56V110M18 56V110M54 50V106';
const drainingWater = flat(0, 112, 104, 17, '#7fd0f5') + oval(0, 113, 26, 9, '#5a6080', line(4)) + stroke('M-84 108q16-9 32 0M48 116q16-9 32 0', 4, '#e6f8ff') + stroke(DRIPS, 13) + stroke(DRIPS, 7, '#7fd0f5');
const faucetStream = stroke('M56-98V-42', 18) + stroke('M56-98V-42', 11, '#7fd0f5') + stroke('M53-96V-48', 3, '#e6f8ff');
const washDrops = bubbles([[-74, -66, 6], [-22, -84, 7], [12, -46, 5], [64, -72, 6], [-44, -40, 5]]);
const COLANDER_MOUTH = '<path d="M-118-160H118V-20A118 34 0 0 1-118-20Z"/>';
const washBerriesScene = ({ taps, total }) => {
  const isRunning = taps > 0 && taps < total;
  const berries = (places) => places.map(([x, y]) => prop('fragole', x, y, 1.75)).join('');
  return faucet + sink(isRunning ? drainingWater : '') + (taps < 2 ? berries([[-126, -84], [-74, -84]]) : '')
    + at(0, -20, colander('') + clipped(COLANDER_MOUTH, (taps > 1 ? berries([[-28, -54], [28, -54]]) : '') + berries([[-76, -32], [76, -32], [-26, -26], [26, -26]])))
    + (isRunning ? faucetStream : '') + (taps ? washDrops : '');
};
const washScene = ({ taps, total }) => {
  const isRunning = taps > 0 && taps < total;
  const greens = taps > 1 ? leaves([[-92, -30, -50], [-46, -26, 20], [44, -24, -20], [90, -32, 50]], 2.2) : '';
  return faucet + sink(isRunning ? drainingWater : '') + (taps < 2 ? prop('basilico', -112, -96, 2.1) : '')
    + at(0, -20, colander('') + clipped(COLANDER_MOUTH, wholeTomato(-60, -34, 2) + wholeTomato(58, -32, 2) + wholeTomato(0, -28, 2.1) + greens)) + (isRunning ? faucetStream : '') + (taps ? washDrops : '');
};
const drainScene = ({ recipe, taps, total }) => {
  if (recipe === 'insalata') return washScene({ taps, total });
  if (recipe === 'gelato') return washBerriesScene({ taps, total });
  if (taps === 2) return hob(true) + pan(ingredient('sauce', flat(0, 16, 116, 42, '#d6301f')), pastaHeap('spaghetti', 0, 24, 104, 74) + mixedPasta()) + steam(0, -62, 1);
  if (taps === 0) return faucet + at(-86, -100, shadow(0, 92, 116) + pot(water(-24, 112, 28), pastaHeap('spaghetti', 0, -24, 92, 40)) + steam(0, -70, 0.8), 0.64) + sink('') + at(0, -20, colander(''));
  return faucet + sink(drainingWater) + at(0, -20, colander('') + pastaHeap('spaghetti', 0, -16, 104, 62)) + steam(-20, -102, 0.9);
};

const plateMeatballsScene = ({ taps }) => {
  const small = at(-84, -92, shadow(0, 92, 110) + pan(taps ? '' : ingredient('sauce', flat(0, 16, 116, 42, '#d6301f')) + meatballs(PAN_PLACES, 2)), 0.56);
  const served = ingredient('sauce', path('M-112 62Q-116 34-72 30Q0 10 72 30Q116 34 112 62Q84 88 0 88T-112 62Z', '#e5402c') + stroke('M-86 50Q-74 38-56 36', 6, '#ff9a86'))
    + meatballs([[-34, 18], [36, 18], [-68, 46], [68, 46], [0, 50], [0, -10]], 3)
    + ingredient('sauce', path('M-28-12Q-28-40 0-40T28-12Q22 4 12-10Q2 10-10-8Q-22 6-28-12Z', '#e5402c', line(4)) + flat(-9, -28, 8, 3.5, '#ff9a86'));
  return small + (taps < 2 ? prop('basilico', 112, -84, 2.2) : '') + plate(taps ? served + (taps === 2 ? leaves([[0, -30, -56], [0, -30, 56], [0, -30, 0]], 2.4) : '') : '') + (taps === 1 ? steam(26, -62, 0.7) : '');
};
const plateScene = ({ recipe, taps }) => {
  if (recipe === 'polpette') return plateMeatballsScene({ taps });
  const isLemon = recipe === 'limone';
  const garnish = isLemon ? ingredient('limoni', lemonSlice(-26, -34, 2.3, -14) + lemonSlice(26, -28, 2.3, 16) + stroke('M-90 28q12-10 20 0M66 34q12-10 20 0M-34 54q12-10 20 0M84 4q10-9 18 0M-70 0q10-9 18 0', 7, '#f29f05'))
    : leaves([[0, -34, -56], [0, -34, 56], [0, -34, 0]], 2.6);
  const sauce = ingredient('sauce', path('M-70-6Q-64-48 0-50T72-6Q66 22 44 6Q34 34 10 14Q-10 36-30 12Q-56 24-70-6Z', '#e5402c') + flat(-24, -28, 20, 8, '#ff9a86'));
  const pasta = pastaHeap(recipe, 0, 60, 112, 104) + (isLemon ? '' : sauce);
  const small = at(-84, -92, shadow(0, 92, 110) + pan(taps ? '' : isLemon ? '' : ingredient('sauce', flat(0, 16, 116, 42, '#d6301f')), taps ? '' : pastaHeap(recipe, 0, 24, 104, 74) + (isLemon ? '' : mixedPasta())), 0.56);
  return small + (taps < 2 ? prop(isLemon ? 'limoni' : 'basilico', 112, -84, 2.2) : '') + plate(taps ? pasta + (taps === 2 ? garnish : '') : '', isLemon ? '#8ed3c7' : '#fff', isLemon ? '#6fbcb0' : '#dfe4f1') + (taps === 1 ? steam(26, -62, 0.7) : '');
};

const TOASTED = [['#d9a35c', '#fff1cf'], ['#c9793f', '#f6cf85'], ['#a55a28', '#dd9a4a']];
const GRILL = stroke('M-28-26L28-10M-34-4L34 14M-30 18L16 32', 6, '#a55a28');
const toastScene = ({ taps }) => {
  const [crust, crumb] = TOASTED[taps];
  const marks = taps === 0 ? flat(-14, -20, 5, 4, '#f0d49a') + flat(12, 6, 6, 4, '#f0d49a') + flat(-10, 20, 4, 3, '#f0d49a') : taps === 1 ? stroke('M-28-26L28-10M-34-4L34 14', 5, '#d99a4a') : GRILL;
  const squash = (x, angle) => at(x, 8, `<g transform="scale(1 .72)">${slice(0, 0, crust, crumb, marks, angle)}</g>`);
  return hob(true) + pan('', squash(-54, -5) + squash(56, 6)) + (taps ? steam(0, -54, 0.6 + taps * 0.3) : prop('pane', -110, -88, 2.2));
};

const rubScene = ({ taps }) => {
  const rubbed = (count) => ingredient('aglio', ['M-30-26Q0-40 28-22', 'M-32 0Q0-14 32 2', 'M-28 22Q0 10 30 24'].slice(0, count).map((d) => stroke(d, 11, '#fff8d8') + stroke(d, 4, '#fff')).join(''));
  const [left, right] = [[0, 2, 3, 3, 3], [0, 0, 0, 2, 3]].map((counts) => counts[taps]);
  const [x, y] = [[-6, -62], [-60, 8], [-104, 38], [98, 8], [62, 38]][taps];
  return board(slice(-82, 44, ...TOASTED[2], GRILL + rubbed(left), -4, 1.22) + slice(82, 44, ...TOASTED[2], GRILL + rubbed(right), 4, 1.22)) + (taps ? stroke(`M${x - 50} ${y - 22}q-12 14 0 30M${x + 48} ${y - 22}q12 14 0 30`, 6, '#a55f30') : '') + ingredient('aglio', clove(x, y, 20, '#fffaf2', 1.75)) + (taps ? '' : prop('aglio', 92, -88, 2.1));
};

const dressing = (places) => ingredient('olio', places.map(([x, y, size]) => flat(x, y, size, size * 0.62, '#f2c230') + flat(x - size * 0.3, y - size * 0.2, size * 0.3, size * 0.16, '#fff0a0')).join(''));
const SALAD_BOWL = ['#ffc629', '#fff0a0', '#d99a12'];
const saladScene = ({ taps, total, toolAngle }) => {
  const drops = dressing([[-62, -30, 13], [30, -40, 12], [72, -22, 13], [-20, -8, 12]].slice(0, Math.ceil((taps / total) * 4)));
  const greens = leaves(scattered(6, 0, -26, 96, 24, taps + 1), 2.1);
  return prop('olio', -84, -104, 2.2) + prop('sale', 92, -98, 2) + at(0, 12, bowl('', ...SALAD_BOWL) + cubes(22, 0, -22, 106, 28, 3.2, taps) + drops + greens) + stirTool('salad', toolAngle);
};
const tearScene = ({ taps, total }) => (taps < total ? prop('basilico', 0, -104, 2.4) : '')
  + at(0, 12, bowl('', ...SALAD_BOWL) + cubes(22, 0, -22, 106, 28, 3.2) + leaves([[-60, -30, -40], [4, -44, 10], [62, -30, 48], [-22, -12, -70], [32, -10, 80], [-90, -20, 20]].slice(0, taps * 2), 2.1));
const brusScene = ({ recipe, taps, total }) => {
  if (recipe === 'insalata') return tearScene({ taps, total });
  const waiting = (taps < 1 ? prop('olio', -30, -92, 2.2) : '') + (taps < 2 ? at(taps ? -20 : 54, 0, wholeTomato(0, -80, 1.7)) : '') + (taps < 3 ? prop('basilico', 126, -88, 2) : '');
  if (recipe === 'panzanella') {
    const bread = ingredient('pane', scattered(16, 0, -22, 100, 26).sort((a, b) => a[1] - b[1]).map(([x, y, angle]) => breadCube(x, y, angle, 2.9)).join(''));
    const drops = dressing([[-62, -30, 14], [-16, -44, 13], [30, -24, 15], [72, -34, 13], [-28, -8, 12]]);
    const top = ingredient('pomodori', scattered(9, 0, -34, 92, 24, 2).map(([x, y, angle]) => tomatoCube(x, y, angle, 3.1)).join(''));
    const greens = leaves([[-54, -34, -40], [2, -46, 10], [56, -32, 48], [-8, -14, -70]], 2.3);
    return at(0, -10, waiting) + at(0, 12, bowl('') + bread + (taps ? drops : '') + (taps > 1 ? top : '') + (taps > 2 ? greens : '')) + (taps === 1 ? pouringOil(84, -112, -30) : '');
  }
  const slices = [[-82, -4], [82, 4]].map(([x, angle]) => slice(x, 44, ...TOASTED[2], GRILL + (taps ? dressing([[-22, -24, 14], [18, -14, 15], [-14, 12, 16], [24, 22, 12]]) : ''), angle, 1.22)).join('');
  const top = (x) => ingredient('pomodori', [[-30, -24], [2, -32], [32, -20], [-34, 6], [-4, -2], [28, 10], [-20, 32], [12, 34]].map(([dx, dy], index) => tomatoCube(x + dx, 42 + dy, index * 40, 3.1)).join(''));
  return waiting + board(slices + (taps > 1 ? top(-82) + top(82) : '') + (taps > 2 ? leaves([[-82, 40, -44], [-80, 40, 40], [82, 40, -40], [84, 40, 44]], 2.7) : '')) + (taps === 1 ? pouringOil(116, -78, 14) : '');
};

const panZucchini = (golden) => rounds([[-76, 6], [-30, -8], [22, -10], [72, 4], [-50, 28], [0, 18], [48, 30]], 3, golden ? '#ffe08a' : undefined);
const zucchiniPanScene = ({ taps }) => hob(taps > 0) + (taps === 0 ? prop('olio', 60, -96, 2.4) : '')
  + (taps < 2 ? shadow(-84, -58, 66, 8) + oval(-84, -76, 74, 24, '#fff', line(4.5)) + rounds([[-122, -80], [-84, -70], [-46, -80], [-104, -92], [-64, -92], [-84, -104]], 2.5) : '')
  + pan(taps ? oilPool(taps === 1 ? 66 : 110, taps === 1 ? 22 : 40) : '', taps === 2 ? panZucchini(true) : '') + (taps === 1 ? pouringOil(76, -98, 18) : '') + (taps === 2 ? steam(0, -52, 1.1) : '');

const creamScene = ({ taps, total, toolAngle }) => {
  const progress = taps / total;
  const swirl = at(0, -14, `<g transform="scale(1 .34) rotate(${taps * 45})">${stroke('M-100 0A100 100 0 0 1 0-100M100 0A100 100 0 0 1 0 100M-58 0A58 58 0 0 0 0 58', 12, mix('#ffd25e', '#fffdf4', progress))}</g>`);
  const yolk = oval(-34, -20, 30 - progress * 20, 17 - progress * 11, '#ffb01f', line(4)) + flat(-43, -26, 7, 3, '#ffe9a0');
  const foam = scattered(taps * 2, 0, -14, 108, 32, 5).map(([x, y]) => oval(x, y, 7, 5, '#fff', line(2.5, '#d9c08a'))).join('');
  return prop('latte', -142, -98, 1.7) + prop('uova', -86, -94, 1.5) + prop('zucchero', -32, -94, 1.5)
    + at(0, 14, bowl(ingredient('latte', flat(0, -12, 130, 41, mix('#ffffff', '#fff0c4', progress)) + (taps ? swirl : stroke('M-96-20Q-60-44-6-46', 6, '#dfe6f4')) + foam) + (progress < 0.75 ? ingredient('uova', yolk) : ''))) + stirTool('beat', toolAngle);
};
const beatScene = ({ recipe, taps, total, toolAngle }) => {
  if (recipe === 'gelato') return creamScene({ taps, total, toolAngle });
  const progress = taps / total;
  const color = mix('#fff6da', '#ffcf45', Math.min(1, progress * 1.15));
  const yolk = (x, y) => oval(x, y, 30 - progress * 16, 17 - progress * 9, '#ffb01f', line(4)) + flat(x - 9, y - 6, 7, 3, '#ffe9a0');
  const swirl = at(0, -14, `<g transform="scale(1 .34) rotate(${taps * 45})">${stroke('M-100 0A100 100 0 0 1 0-100M100 0A100 100 0 0 1 0 100M-58 0A58 58 0 0 0 0 58', 12, taps < 4 ? '#ffb92e' : '#ffe58a')}</g>`);
  const foam = scattered(taps * 2, 0, -14, 108, 32, 5).map(([x, y]) => oval(x, y, 7, 5, '#fff6cf', line(2.5, '#d99a12'))).join('');
  return prop('uova', -118, -92, 2) + prop('sale', 124, -98, 1.9) + at(0, 14, bowl(ingredient('uova', flat(0, -12, 130, 41, color) + (taps ? swirl : '') + foam + (progress < 0.75 ? yolk(-52, -12) + yolk(50, -20) + yolk(4, 6) : '')), '#ff8fb1', '#ffd0dd', '#d8577f'))
    + stirTool('beat', toolAngle);
};

const omeletScene = ({ recipe, taps }) => {
  const isGreen = recipe === 'verde';
  const filling = (golden) => (isGreen ? leaves([[-62, 16, -70], [-18, 6, -20], [34, 8, 40], [70, 24, 80], [4, 30, 100], [-34, 30, -110]], 2.3) : panZucchini(golden));
  const eggBowl = at(-92, -92, shadow(0, 128, 90) + bowl(ingredient('uova', flat(0, -12, 130, 41, '#ffcf45') + stroke('M-80-14Q-40-34 10-30', 9, '#ffeaa0'))), 0.5);
  const tipped = at(66, -104, at(0, 0, path('M-62-20Q-58 44-22 46H22Q58 44 62-20Z', '#3f8ae8') + stroke('M-46 4Q-40 26-24 32', 6, '#a9cdfb') + oval(0, -20, 62, 17, '#ffcf45'), 1, -68));
  const cooked = (color, top) => path('M-108 12Q-108-22 0-22T108 12V24Q104 54 0 54T-108 24Z', color) + flat(0, 12, 99, 32, top);
  if (taps === 0) return hob(true) + eggBowl + (isGreen ? prop('basilico', 104, -88, 2.1) : '') + pan(oilPool(108, 38), isGreen ? '' : filling(true));
  if (taps === 1) return hob(true) + pan(ingredient('uova', flat(0, 16, 116, 42, '#ffd95a') + stroke('M-84 8Q-50-16 0-18', 7, '#fff0a8')), filling(false)) + ingredient('uova', stroke('M44-86Q30-60 30 6', 28) + stroke('M44-86Q30-60 30 8', 19, '#ffcf45')) + tipped;
  if (taps === 2) return hob(true) + pan(oilPool(100, 34)) + stroke('M-134-30Q-154-70-128-108M134-54Q156-84 132-120', 7, '#fff') + at(0, -92, at(0, -12, ingredient('uova', cooked('#e39a2b', '#ffcf45')) + filling(false), 0.95, -14));
  return hob(true) + pan(oilPool(116, 42), ingredient('uova', cooked('#c9762a', '#f0a63a') + scattered(9, 0, 12, 82, 22, 2).map(([x, y]) => flat(x, y, 12, 6, '#c9762a', 0.75)).join('') + stroke('M-78 2Q-50-14-10-14', 7, '#ffdf8f')) + (isGreen ? leaves([[-2, 14, -52], [4, 14, 52], [0, 14, 0]], 2.6) : rounds([[-46, 8], [4, 24], [50, 6]], 2.7, '#f3dd8c'))) + steam(0, -50, 1.15);
};

const flourScene = ({ recipe, taps }) => {
  const isPizza = recipe === 'pizza';
  const mound = ingredient('farina', path('M-134 84Q-128 22-74 6Q0-10 74 6Q128 22 134 84Q70 116 0 116T-134 84Z', '#fff') + flatPath('M-122 84Q-100 104 0 107T122 84Q120 70 114 60Q70 92 0 92T-114 60Q-120 70-122 84Z', '#dfe3f0') + oval(0, 30, 68, 25, '#e4e8f4', line(4)));
  const egg = ingredient('uova', flat(0, 34, 60, 20, '#fffbe8') + stroke('M-58 34A60 20 0 0 0 58 34', 3, '#d9c98f') + oval(2, 26, 29, 19, '#ffb01f') + flat(-7, 19, 8, 4, '#ffe9a0')) + ingredient('uova', [[-120, -14, -24], [128, -8, 30]].map(([x, y, angle]) => at(x, y, path('M-26-4L-15 6L-6-5L4 7L14-4L26-2Q28 30 0 30T-26-4Z', '#f6cfa2'), 1, angle)).join(''));
  const yeast = ingredient('lievito', flat(0, 33, 60, 21, '#d9a878') + scattered(11, 0, 31, 50, 15).map(([x, y], index) => oval(x, y, 7 + (index % 3) * 2, 5 + (index % 3), '#f6dcc0', line(2.5, '#a55f30'))).join(''));
  const loose = ingredient('farina', path('M-72 70Q-46 20-4 14Q44 20 72 70Q30 88 0 88T-72 70Z', '#fff') + stroke('M-26 44Q-10 30 6 32', 5, '#dfe3f0'));
  const sack = taps ? prop('farina', -112, -98, 2.2) : prop('farina', -22, -62, 3, 122) + fallingFlour;
  return (taps ? sack : '') + (taps < 2 ? (isPizza ? yeastPacket(taps ? 80 : 118, -88) : prop('uova', taps ? 80 : 118, -88, 2.1)) : '') + board(FLOUR_DUST + (taps ? mound : loose) + (taps === 2 ? (isPizza ? yeast : egg) : '')) + (taps ? '' : sack);
};

const meatScene = ({ taps }) => {
  const egg = ingredient('uova', flat(0, -50, 46, 15, '#fffbe8') + stroke('M-46-50A46 15 0 0 0 46-50', 3, '#d9c98f') + oval(0, -56, 22, 14, '#ffb01f', line(4)) + flat(-7, -61, 6, 3, '#ffe9a0'));
  const grains = ingredient('sale', [[-70, -28], [-48, -44], [58, -40], [80, -24], [30, -28], [-24, -26]].map(([x, y], index) => at(x, y, box(-3.5, -3.5, 7, 7, 1.5, '#fff', line(2.5)), 1, index * 25)).join(''));
  return (taps < 1 ? prop('carne', -112, -84, 2.4) : '') + (taps < 2 ? prop('uova', taps ? -112 : 0, -90, 2.1) : '') + (taps < 3 ? prop('sale', 116, -94, 2.1) : '')
    + at(0, 12, bowl('') + (taps ? minceHeap(0, -14, 112, 58) : '') + (taps > 1 ? egg : '') + (taps > 2 ? grains : '')) + (taps === 3 ? pouringSalt(64, -122, -34) : '');
};
const basin = (content) => shadow(0, 140, 150, 10) + oval(0, 60, 174, 84, '#2c63b8') + oval(0, 48, 174, 84, '#3f8ae8') + oval(0, 50, 154, 70, '#2c63b8', line(4)) + stroke('M-164 40Q-152-6-96-22', 5, '#a9cdfb') + content;
const kneadMeatScene = ({ taps, total, toolAngle }) => {
  const progress = taps / total;
  const lean = taps === total ? 0 : taps % 2 ? 8 : -8;
  const mass = `M-104 60Q-112 ${16 + lean} -50 ${4 + lean - progress * 12}Q0 ${-8 - progress * 14} 50 ${4 - lean - progress * 12}Q112 ${16 - lean} 104 60Q80 96 0 98T-104 60Z`;
  const streaks = scattered(Math.round(26 - progress * 12), 0, 46, 92, 42).map(([x, y, angle], index) => at(x, y, stroke('M-13 3Q-5-7 2 0T13-2', 5, index % 2 ? '#ffb9b0' : '#c9544f'), 1, angle)).join('');
  const lumps = taps < total ? ingredient('uova', scattered(Math.ceil((total - taps) / 2), 0, 42, 66, 26, 1).map(([x, y]) => flat(x, y, 17, 9, '#ffc04a')).join('')) : '';
  return basin(ingredient('carne', path(mass, RAW_MEAT) + clipped(`<path d="${mass}"/>`, streaks) + path(mass, 'none')) + lumps) + stirTool('knead', toolAngle);
};
const BALL_PLACES = [[-138, -6], [-84, -14], [-28, -18], [28, -18], [84, -14], [138, -6], [-142, 48], [142, 48], [-88, 50], [88, 50]];
const ballsScene = ({ taps, total }) => {
  const left = 1 - taps / total;
  const sway = taps % 2 ? 9 : -9;
  return at(100, -88, bowl('') + (left ? minceHeap(0, -14, 60 + left * 52, 22 + left * 36) : ''), 0.5) + board(meatballs(BALL_PLACES.slice(0, taps * 2), 2.3, RAW_MEAT))
    + (left ? hand(-36, 76 + sway, -1) + meatballs([[0, 66]], 2.3, RAW_MEAT) + hand(36, 76 - sway, 1) : '');
};
const kneadScene = ({ recipe, taps, total, toolAngle }) => {
  if (recipe === 'polpette') return kneadMeatScene({ taps, total, toolAngle });
  const progress = taps / total;
  const [color, shade] = DOUGH[recipe];
  const lean = taps === total ? 0 : taps % 2 ? 1 : -1;
  const left = -118 + (lean < 0 ? -14 : 6) + progress * 10;
  const right = 118 + (lean > 0 ? 14 : -6) - progress * 10;
  const top = -10 - progress * 28;
  const outline = `M${left} 58Q${left} ${top + 14 + lean * 14} ${-46 - lean * 8} ${top + lean * 9}Q0 ${top - 8 - progress * 16} ${46 - lean * 8} ${top - lean * 9}Q${right} ${top + 14 - lean * 14} ${right} 58Q${right - 10} 106 0 108T${left} 58Z`;
  const isShort = recipe === 'crostata' || recipe === 'biscotti';
  const lumps = scattered(total - taps, 0, 40, 88, 36).map(([x, y, angle], index) => (index % 2 ? ingredient('farina', flat(x, y, 21, 11, '#fff')) : isShort ? butterKnob(x, y, 0.55) : ingredient(recipe === 'pizza' ? 'lievito' : 'uova', at(x, y, flat(0, 0, 22, 11, recipe === 'pizza' ? '#d9a878' : '#ffb01f'), 1, angle)))).join('');
  const smooth = progress > 0.5 ? stroke(`M-62 ${top + 34}Q-34 ${top + 14} 4 ${top + 14}`, 9, '#fff') : stroke('M-60 66Q-34 52-20 64M24 78Q44 64 70 74', 5, shade);
  const props = isShort ? prop('zucchero', -30, -96, 1.8) + prop('burro', 54, -92, 1.8) + prop('uova', 134, -92, 1.7) : prop('farina', 118, -96, 2.1) + (recipe === 'pizza' ? yeastPacket(34, -90, 0.85) : '');
  return props + board(FLOUR_DUST + ingredient('farina', path(outline, color) + clipped(`<path d="${outline}"/>`, flatPath(`M${left} 70Q0 118 ${right} 70V130H${left}Z`, shade)) + smooth + path(outline, 'none')) + (taps < total ? lumps : '')) + stirTool('knead', toolAngle);
};

const CUT_OUTS = [['star', -96, 22], ['heart', -32, 14], ['round', 32, 22], ['star', 98, 18], ['heart', -92, 78], ['round', -28, 82], ['star', 34, 80], ['heart', 96, 74]];
const rawCookies = (scale) => CUT_OUTS.map(([shape, x, y]) => at(x, y, COOKIES[shape].replaceAll('#eab25f', '#fbe0a6'), scale)).join('');
const tin = (content) => shadow(0, 128, 130, 12) + path('M-150 36L-124 108Q0 144 124 108L150 36Z', '#e2703a') + stroke('M-108 82l8 28M-66 94l5 30M-22 98l2 32M22 98l-2 32M66 94l-5 30M108 82l-8 28', 6, '#a8481d') + oval(0, 34, 152, 60, '#f79a62') + content;
const crust = (color, base) => ingredient('farina', oval(0, 32, 138, 52, color) + range(20).map((index) => {
  const turn = (index / 20) * Math.PI * 2;
  return stroke(`M${(Math.cos(turn) * 118).toFixed(1)} ${(32 + Math.sin(turn) * 43).toFixed(1)}L${(Math.cos(turn) * 132).toFixed(1)} ${(32 + Math.sin(turn) * 49).toFixed(1)}`, 4, '#b8702f');
}).join('') + oval(0, 34, 108, 38, base, line(4)));

const rollScene = ({ recipe, taps, total }) => {
  const progress = taps / total;
  const [color, shade] = DOUGH[recipe];
  if (taps === total && recipe === 'crostata') return prop('mattarello', 96, -88, 2.3) + tin(crust('#f8d28c', '#fbe0a6') + ingredient('farina', flat(-40, 26, 34, 8, '#fff', 0.6)));
  const width = 74 + progress * 88;
  const height = 50 + progress * 28;
  const thickness = 26 * (1 - progress) + 6;
  const sheet = recipe === 'tagliatelle' || recipe === 'lasagne'
    ? box(-width, 44 - height + thickness, width * 2, height * 2, 70 - progress * 40, shade) + box(-width, 44 - height, width * 2, height * 2 - 4, 70 - progress * 40, color)
    : oval(0, 46 + thickness, width, height, shade) + oval(0, 46, width, height, color);
  const cutOut = taps === total && recipe === 'biscotti';
  const pinY = taps % 2 ? 78 : 10;
  return (cutOut ? prop('mattarello', 106, -88, 2.2) : prop('farina', 112, -98, 2.1)) + board(FLOUR_DUST + ingredient('farina', at(0, -4, sheet) + stroke(`M${-width * 0.62} ${44 - height * 0.55}Q${-width * 0.3} ${44 - height * 0.8} 0 ${44 - height * 0.8}`, 7, '#fff')) + (cutOut ? ingredient('farina', rawCookies(2.3)) : ''))
    + (cutOut ? '' : taps ? rollingPin(0, pinY, taps % 2 ? -4 : 5, 1.18) : rollingPin(0, 122, 0, 1.1));
};

const ribbonNest = (x, y) => ingredient('farina', at(x, y, blob([[-20, 4, 20], [20, 4, 20], [0, -8, 23], [0, 12, 20]], '#d39a2e', 5) + ['M-34 6Q-16-26 6-8T34 0', 'M-32-8Q-6-34 18-16T26 16', 'M-28 18Q-6-4 10 12T34 12'].map((d) => stroke(d, 13, '#d39a2e') + stroke(d, 9, '#fff0b5')).join('')));
const cutPastaScene = ({ taps, total }) => {
  const length = 280 - (taps * 248) / total;
  const right = -150 + length;
  const roll = taps < total ? path(`M-136-34H${right}V24H-136Q-154 20-154-5T-136-34Z`, '#ffe08a') + stroke(`M-128-18H${right - 22}`, 7, '#fff6cf') + stroke(`M-128 12H${right - 22}`, 4, '#e8b84a') + oval(right, -5, 15, 29, '#fff0b5') + stroke(`M${right + 1} 12Q${right - 8} 4 ${right - 5} -8Q${right + 3} -20 ${right + 7} -5Q${right + 5} 4 ${right} -2`, 3.5, '#c98a1d') : '';
  return prop('farina', -112, -98, 2.1) + board(FLOUR_DUST + ingredient('farina', roll) + range(taps).map((index) => ribbonNest(-124 + index * 82, 88)).join('')) + (taps === total ? knife(10, 24, 78, 0.85) : knife(right + 4, 26, 28 - 20 * (1 - taps / total), 0.85));
};

const butterScene = ({ recipe, taps }) => {
  const isLemon = recipe === 'limone';
  const { food } = PASTA[recipe];
  const drained = at(-88, -84, shadow(0, 92, 90) + colander('') + pastaHeap(recipe, 0, -16, 104, 70), 0.54);
  const gloss = ingredient('burro', stroke('M-66-14Q-40-42-6-42M30-36Q58-30 74-6M-30 18Q0 8 24 20', 7, '#fff'));
  const zest = ingredient('limoni', lemonSlice(-42, -14, 2, -14) + lemonSlice(38, -20, 2, 16) + stroke('M-86 12q10-9 18 0M-6 24q10-9 18 0M70 16q10-9 18 0M-8-44q10-9 18 0', 7, '#f29f05'));
  return hob(true) + (taps ? '' : drained) + (taps < 2 ? prop('burro', 64, -84, 2) : '') + (isLemon && taps < 3 ? prop('limoni', 136, -90, 1.9) : '')
    + pan(taps ? ingredient(taps === 3 ? 'burro' : food, flat(0, 16, 116, 42, taps === 3 ? '#ffd95a' : '#4d5378')) : '', (taps ? pastaHeap(recipe, 0, 26, 106, 78) : '') + (taps === 2 ? butterKnob(0, -38, 1.15) : '') + (taps === 3 ? gloss + (isLemon ? zest : '') : ''))
    + (taps === 1 ? steam(-66, -58, 0.7) : taps === 3 ? steam(0, -66, 1.1) : '');
};

const pizzaBase = (color, rim) => ingredient('farina', oval(0, 56, 152, 70, rim) + oval(0, 48, 152, 70, color));
const pizzaSauce = ingredient('sauce', flat(0, 48, 124, 53, '#e5402c') + stroke('M-86 30Q-50 6 0 8M40 82Q74 76 92 58', 7, '#ff8a75'));
const pizzaCheese = (melted) => ingredient('mozzarella', [[-70, 34], [-14, 18], [52, 26], [84, 52], [-36, 62], [26, 66], [-84, 62], [4, 88]].map(([x, y]) => (melted ? path(`M${x - 27} ${y}Q${x - 20} ${y - 13} ${x} ${y - 11}T${x + 27} ${y - 1}Q${x + 20} ${y + 14} ${x + 4} ${y + 10}T${x - 27} ${y}Z`, '#fff3c4', line(3, '#e0a94a')) : oval(x, y, 20, 12, '#fffdf6', line(4)) + flat(x + 4, y + 4, 10, 4, '#dfe3f0'))).join(''));
const pizzaLeaves = leaves([[-46, 44, -60], [30, 42, 50], [-2, 56, -10], [66, 74, 80]], 2.4);

const SHEETS = { color: '#ffe08a', edge: '#e0ae4a' };
const lasagneDish = (depth, content) => {
  const surface = `M${-134 - depth * 0.1} ${2 + depth}H${134 + depth * 0.1}L156 72H-156Z`;
  return shadow(0, 134, 160, 12) + path('M-174 70L-160 122Q-158 134-146 134H146Q158 134 160 122L174 70Z', '#e2703a') + stroke('M-134 96L-130 118M-80 98L-78 120M-26 98V121M28 98V121M82 98L80 120M136 96L132 118', 6, '#a8481d')
    + path('M-146-10H146Q152-10 154-4L176 68Q178 82 166 82H-166Q-178 82-176 68L-154-4Q-152-10-146-10Z', '#f79a62') + path('M-134 2H134L156 72H-156Z', '#a8481d', line(4)) + clipped(`<path d="${surface}"/>`, content) + path(surface, 'none', line(4));
};
const pastaLayer = ingredient('farina', box(-180, -10, 360, 100, 0, SHEETS.color, '') + stroke('M-46-10L-54 90M46-10L54 90', 9, SHEETS.edge) + stroke('M-46-10L-54 90M46-10L54 90', 3) + stroke('M-116 22Q-96 14-76 22M-16 48Q4 40 24 48M78 24Q98 16 118 24', 5, '#fff6cf'));
const ragoutLayer = ingredient('sauce', box(-180, -10, 360, 100, 0, '#e5402c', '') + stroke('M-120 60Q-90 46-60 58M40 20Q70 10 100 20', 6, '#ff8a75')) + mincedBits(22, 0, 40, 138, 34);
const creamPools = (golden) => ingredient('latte', [[-96, 24, 38, 14], [-14, 18, 40, 12], [80, 24, 42, 14], [-62, 54, 44, 13], [34, 54, 46, 13], [122, 56, 26, 12]].map(([x, y, rx, ry]) => oval(x, y, rx, ry, golden ? '#f6cf85' : '#fffaf0', line(3, golden ? '#c9793f' : '#d8c7a6'))).join(''));
const lasagneTop = (done) => ragoutLayer + creamPools(done) + (done ? ingredient('latte', [[-100, 22], [-6, 16], [84, 22], [-54, 54], [40, 56]].map(([x, y]) => flat(x, y, 14, 5, '#c9793f', 0.75)).join('')) : '');
const lasagneLeaves = leaves([[-22, 44, -60], [28, 40, 56], [2, 34, -6]], 2.1);
const layersScene = ({ taps, total }) => {
  const layer = taps ? [pastaLayer, ragoutLayer, lasagneTop(false)][(taps - 1) % 3] : '';
  const sheetPile = (count) => ingredient('farina', range(count).map((index) => path(`M-46 ${-index * 11}L-32 ${-24 - index * 11}H46L32 ${-index * 11}Z`, SHEETS.color, line(4))).join(''));
  const bowlOf = (id, color, shine) => bowl(ingredient(id, flat(0, -12, 130, 41, color) + stroke('M-80-14Q-40-34 10-30', 9, shine)));
  return shadow(-122, -56, 52, 7) + oval(-122, -62, 60, 17, '#fff', line(4)) + at(-122, -52, sheetPile([2, 1, 1, 1, 0, 0, 0][taps]))
    + (taps < 5 ? at(16, -98, bowlOf('sauce', '#d6301f', '#ff9a86'), 0.36) : '') + (taps < total ? at(122, -98, bowlOf('latte', '#fffaf0', '#fff'), 0.36) : '')
    + lasagneDish(taps ? 34 - taps * 5 : 40, layer + (taps === total ? lasagneLeaves : ''));
};
const BAKED = {
  lasagne: (done) => at(0, -46, lasagneDish(4, lasagneTop(done) + (done ? '' : lasagneLeaves)), 0.8),
  pizza: (done) => at(0, -48, pizzaBase(done ? '#e9a55d' : '#fff0d2', done ? '#b8702f' : '#e3c696') + pizzaSauce + pizzaCheese(done) + pizzaLeaves, 0.86),
  crostata: (done) => at(0, -36, tin(crust(done ? '#dd944a' : '#f8d28c', done ? '#f0b565' : '#fbe0a6')), 0.8),
  biscotti: (done) => path('M-140-34H140L162 34H-162Z', '#8d93a8') + stroke('M-124-24H124', 5, '#c9cfde') + ingredient('farina', [['star', -84, -14], ['heart', -28, -14], ['round', 28, -14], ['star', 84, -14], ['round', -98, 16], ['heart', -34, 18], ['star', 32, 18], ['heart', 98, 16]].map(([shape, x, y]) => at(x, y, done ? COOKIES[shape] : COOKIES[shape].replaceAll('#eab25f', '#fbe0a6'), 1.7)).join('')),
};
const ovenScene = ({ recipe, taps }) => {
  const food = BAKED[recipe](taps > 0);
  const rack = stroke('M-136 32H136', 9) + stroke('M-136 32H136', 3.5, '#b9bccb');
  const glow = taps ? box(-140, -84, 280, 160, 0, '#ff9d3a', '') + flat(0, 80, 150, 70, '#ffd35c', 0.8) + stroke('M-112-72V-58M-56-72V-58M0-72V-58M56-72V-58M112-72V-58', 9, '#ffe27a') : box(-140, -84, 280, 160, 0, '#3c4163', '') + stroke('M-110-50L-60-84M-120 0L-10-84', 10, '#5a6080');
  return shadow(0, 146, 176, 9) + (taps ? steam(88, -150, 0.95) : '') + box(-172, -146, 344, 288, 26, '#ef4f3c') + box(-160, -136, 320, 38, 14, '#ffd3cb', line(4))
    + [-126, -82, 82, 126].map((x, index) => oval(x, -117, 13, 13, '#fff', line(4)) + at(x, -117, stroke('M0 0V-8', 4), 1, taps ? 40 + index * 30 : 0)).join('') + box(-46, -128, 92, 22, 7, taps ? '#ffc629' : '#5a6080', line(4)) + stroke(taps ? 'M-30-117H30' : 'M-10-117H10', 4, '#fff')
    + box(-150, -92, 300, 176, 20, '#a8261a') + clipped('<rect x="-140" y="-83" width="280" height="158" rx="14"/>', glow + rack + (taps ? at(0, 2, food, 0.84) : '')) + box(-140, -83, 280, 158, 14, 'none') + rope('M-104 108H104', 10, '#e6ebf5', 4) + (taps ? '' : at(0, 92, recipe === 'biscotti' ? food : shadow(0, 44, 140) + food, 1));
};

const churnScene = ({ taps, total }) => {
  const progress = taps / total;
  const turn = 0.5 + taps * 1.35;
  const [x, y] = [tenth(Math.cos(turn) * 62), tenth(-104 + Math.sin(turn) * 16)];
  const color = mix('#fff6dc', '#ff8fb1', progress);
  const light = mix(color, '#ffffff', 0.55);
  const wave = at(0, -4, `<g transform="scale(1 .3) rotate(${taps * 70})">${stroke('M-78 0A78 78 0 0 1 0-78M78 0A78 78 0 0 1 0 78M-44 0A44 44 0 0 0 0 44', 11, light)}</g>`);
  const height = progress * 30;
  const thick = taps > 2 ? path(`M-66 2Q-60 ${-height * 0.8} -30 ${-height * 0.8}Q-6 ${-height * 1.7} 26 ${-height * 0.9}Q62 ${-height * 0.8} 66 2Q0 24-66 2Z`, color, line(4)) + stroke(`M-44 ${-height * 0.3}Q-12 ${-height * 0.95} 22 ${-height * 0.45}`, 6, light) : '';
  const berries = ingredient('fragole', [[-52, -8, -20], [48, -10, 24], [-22, 10, 12], [30, 10, -16]].slice(0, taps < 3 ? 4 : 0).map(([left, top, angle]) => halfBerry(left, top, angle, 1.5)).join(''));
  const post = (left) => rope(`M${left}-6V-54`, 8, '#c9793f', 4);
  return (taps ? '' : at(-122, -84, bowl(ingredient('fragole', scattered(12, 0, -18, 96, 26).map(([left, top, angle]) => halfBerry(left, top, angle, 3)).join('')), '#ffc629', '#fff0a0', '#d99a12'), 0.38))
    + shadow(0, 144, 110, 9) + post(-106) + post(106)
    + oval(0, -4, 122, 38, '#e9f6ff') + oval(0, -4, 96, 28, '#8d93a8', line(4)) + inside(0, -4, 94, 26, ingredient('latte', flat(0, 0, 96, 26, color) + wave) + (taps ? berries : '')) + (thick ? ingredient('latte', thick) : '')
    + path('M-122-4L-104 124Q-102 140-86 140H86Q102 140 104 124L122-4A122 38 0 0 1-122-4Z', '#d98f52') + stroke('M-72 28L-62 136M-24 34L-21 138M24 34L21 138M72 28L62 136', 3.5, '#a55f30')
    + stroke('M-116 42Q0 78 116 42M-108 100Q0 132 108 100', 15) + stroke('M-116 42Q0 78 116 42M-108 100Q0 132 108 100', 8, '#c3cadb')
    + rope(`M0 ${taps > 2 ? tenth(-height) : -4}V-104`, 9, '#c3cadb', 4) + box(-122, -66, 244, 18, 8, '#f0ad68', line(4.5)) + box(-18, -72, 36, 30, 7, '#ef4f3c', line(4.5))
    + rope(`M0-104L${x} ${y}`, 9, '#c3cadb', 4) + oval(0, -104, 9, 7, '#ffc629', line(4)) + rope(`M${x} ${y}V${y - 26}`, 14, '#ef4f3c', 4);
};
const scoopScene = ({ taps, total }) => {
  const balls = [[-50, -8], [50, -8], [0, -56]];
  const [nextX, nextY] = balls[Math.min(taps, balls.length - 1)];
  const scooper = at(nextX, nextY - 40, rope('M34-14L104-52', 13, '#ef4f3c', 4) + ingredient('latte', iceCream(0, 6, 3)) + path('M-46 2Q-48-48 0-50T46 2Q24-10 0-10T-46 2Z', '#c3cadb') + stroke('M-28-18Q-22-36-4-38', 5, '#fff'));
  const tub = at(-122, -78, bowl(ingredient('latte', flat(0, -12, 130, 41, '#ff9fb8') + stroke('M-80-14Q-40-34 10-30M-30 6Q10-8 60 4', 9, '#ffdbe4')), '#d98f52', '#f3bd7c', '#8d93a8'), 0.4);
  const glass = path('M-116-4H116Q104 74 0 78T-116-4Z', '#cfe3fd') + stroke('M-90 18Q-74 50-36 60', 8, '#fff');
  return tub + shadow(0, 142, 84, 9) + oval(0, 130, 72, 14, '#a9cdfb') + path('M-13 74H13L19 128H-19Z', '#a9cdfb') + oval(0, -4, 116, 24, '#a9cdfb')
    + ingredient('latte', balls.slice(0, taps).map(([x, y]) => iceCream(x, y, 3.7)).join('')) + glass
    + (taps === total ? prop('fragole', 0, -118, 1.7, 8) + ingredient('fragole', halfBerry(-62, -52, -24, 2.3) + halfBerry(62, -52, 24, 2.3)) : scooper);
};
const BERRIES = [[-74, 26, -18], [74, 26, 18], [-38, 52, 8], [38, 52, -8], [0, 18, 0]];
const tartScene = ({ taps }) => {
  const waiting = BERRIES.slice(taps).map((_, index) => prop('fragole', -112 + index * 44, -92 + (index % 2) * 14, 1.5)).join('');
  return shadow(-24, -52, 124, 9) + oval(-24, -68, 136, 24, '#8ed3c7', line(4.5)) + flat(-24, -72, 104, 14, '#6fbcb0') + waiting + tin(crust('#dd944a', '#ffe9b0')
    + BERRIES.slice(0, taps).map(([x, y, angle]) => ingredient('fragole', halfBerry(x, y, angle, 2.9))).join(''));
};

const stretchScene = ({ taps, total }) => {
  const progress = taps / total;
  const width = 72 + progress * 82;
  const height = 44 + progress * 28;
  const lift = 30 * (1 - progress);
  const [color, shade] = DOUGH.pizza;
  const dents = ingredient('farina', scattered(taps * 3, 0, 46, width * 0.68, height * 0.62).map(([x, y]) => flat(x, y, 11, 6.5, shade)).join(''));
  return prop('farina', 118, -98, 2.1) + board(FLOUR_DUST + ingredient('farina', oval(0, 54 + lift * 0.3, width, height, shade) + oval(0, 46 - lift * 0.4, width, height, color) + (taps ? oval(0, 46 - lift * 0.4, width - 20, height - 13, '#fff7e6', line(3.5, shade)) : '') + stroke(`M${-width * 0.6} ${24 - lift * 0.4}Q${-width * 0.4} ${46 - height * 0.72} 0 ${46 - height * 0.8 - lift * 0.3}`, 6, '#fff')) + dents)
    + hand(24 * progress - width - 4, 74, -1) + hand(width + 4 - 24 * progress, 74, 1);
};

const toppingScene = ({ taps }) => {
  const sauceBowl = at(-104, -86, bowl(ingredient('sauce', flat(0, -12, 130, 41, '#e5402c') + stroke('M-80-14Q-40-34 10-30', 9, '#ff9a86'))), 0.42);
  return (taps < 1 ? sauceBowl : '') + (taps < 2 ? mozzarella(10, -84) : '') + (taps < 3 ? prop('basilico', 112, -86, 2.1) : '')
    + board(FLOUR_DUST + pizzaBase('#fff0d2', '#e3c696') + (taps ? pizzaSauce : ingredient('farina', scattered(11, 0, 48, 100, 40).map(([x, y]) => flat(x, y, 11, 6, '#e3c696')).join(''))) + (taps > 1 ? pizzaCheese(false) : '') + (taps > 2 ? pizzaLeaves : ''));
};

const SCENES = {
  water: waterScene, boil: boilScene, garlic: garlicScene, cutT: cutTomatoScene, sauce: sauceScene, drain: drainScene, plate: plateScene, toast: toastScene, rub: rubScene, brus: brusScene, cutZ: cutZucchiniScene, zpan: zucchiniPanScene,
  beat: beatScene, omelet: omeletScene, flour: flourScene, knead: kneadScene, roll: rollScene, cutP: cutPastaScene, butter: butterScene, oven: ovenScene, tart: tartScene, stretch: stretchScene, topping: toppingScene, salad: saladScene,
  meat: meatScene, balls: ballsScene, cutF: cutBerriesScene, churn: churnScene, scoop: scoopScene, layers: layersScene,
};

const backdrop = (counterTop) => wide(-900, counterTop + 900, '#a5dfd8')
  + stroke(range(24).map((row) => `M-900 ${counterTop - 22 - row * 44}H1500`).join('') + range(55).map((column) => `M${-896 + column * 44} -900V${counterTop}`).join(''), 3, '#d3f1ec')
  + garland(-66);
const worktop = (counterTop) => wide(counterTop, 900, '#e8a862') + stroke([64, 136, 210, 280].map((drop) => `M-900 ${counterTop + drop}H1500`).join(''), 3, '#d3914b')
  + wide(counterTop, 18, '#ffd9a0') + stroke(`M-900 ${counterTop}H1500M-900 ${counterTop + 18}H1500`, 4.5);

/** Where the cooking happens in the picture of each orientation: x, y and scale. */
export const STAGES = { portrait: [195, 470, 1.04], landscape: [394, 197, 0.98] };
const LAYOUTS = {
  portrait: { counterTop: 288, nonna: [100, 214, 1.3], stage: STAGES.portrait, decor: () => cityWindow(222, 140, 142, 92), onCounter: () => '' },
  landscape: { counterTop: 122, nonna: [166, 66, 0.84], stage: STAGES.landscape, decor: () => cityWindow(262, 10, 142, 84), onCounter: () => shadow(60, 230, 32, 7) + herbPot(60, 230, 1.5) + shadow(124, 252, 26, 6) + at(124, 252, jar(0, 0, '#ffc629'), 1.5) },
};

/** A step of a recipe on the kitchen counter, with Nonna Regina behind it. taps goes from 0 to total and every tap changes the drawing. Where one stirs, the tool or the hands are inside a data-spoon group, turned by toolAngle. */
export const kitchenScene = (sceneId, { recipe, taps, total, toolAngle = taps * TAP_ANGLE, landscape = false }) => {
  const { counterTop, nonna: [x, y, scale], stage: [stageX, stageY, stageScale], decor, onCounter } = LAYOUTS[landscape ? 'landscape' : 'portrait'];
  return scene(landscape, backdrop(counterTop) + decor() + at(x, y, `<g class="breathe">${reginaFigure(taps === total ? 'happy' : 'calm')}</g>`, scale) + worktop(counterTop) + onCounter()
    + at(stageX, stageY, SCENES[sceneId]({ recipe, taps, total, toolAngle }), stageScale));
};
