import { INK, at, box, escapeText, flat, flatPath, lighter, line, oval, path, stroke, text, touchable } from './draw.js';
import { dish, plantFigure } from './food.js';
import { customerFigure, reginaFigure } from './people.js';
import { WOOD, garland, lamp, padlock, range, room, scene, wide, wrap } from './places.js';

const GRAPE = '#6a48b8';
const PAPER = '#fff9ea';
const MUTED = '#5f5a7c';
const LETTER_WIDTH = 0.57;
const LINE_HEIGHT = 1.18;

const ROWS = {
  portrait: { dish: 3, customer: 2, keepsake: 3, chapter: 2, trophy: 4 },
  landscape: { dish: 2, customer: 1, keepsake: 2, chapter: 1, trophy: 2 },
};
const LANDSCAPE = {
  view: [0, 0, 600, 354],
  size: 17.8, titleSize: 17.8, tabSize: 17.8, buttonSize: 19,
  tabs: { x: 73, y: 0, height: 76, widths: [72, 78, 82, 106] },
  book: { x: 6, y: 80, width: 588, height: 268 },
  content: { y: 94, height: 188, width: 268 },
  button: { y: 278, width: 134, height: 76, margin: 12, pill: 42 },
  garlandTop: -84,
};
const WIDE_TABS = [130, 138, 142, 170];
const SHAPES = {
  portrait: {
    view: [0, 106, 390, 534],
    size: 12.8, titleSize: 13.6, tabSize: 13, buttonSize: 17,
    tabs: { x: 5, y: 112, height: 60, widths: [88, 90, 92, 110] },
    book: { x: 5, y: 176, width: 380, height: 450 },
    content: { y: 186, height: 372, width: 172 },
    button: { y: 562, width: 124, height: 58, margin: 12, pill: 42 },
    garlandTop: 0,
  },
  landscape: LANDSCAPE,
  low: { ...LANDSCAPE, view: [0, -4, 600, 358], tabs: { x: 10, y: 0, height: 76, widths: WIDE_TABS } },
  short: {
    view: [0, -180, 600, 534],
    size: 22.4, titleSize: 22.4, tabSize: 22.4, buttonSize: 23,
    tabs: { x: 10, y: -176, height: 90, widths: WIDE_TABS },
    book: { x: 6, y: -82, width: 588, height: 430 },
    content: { y: -66, height: 324, width: 268 },
    button: { y: 258, width: 168, height: 90, margin: 12, pill: 60 },
    garlandTop: -300,
  },
};
const shapeName = (landscape) => (landscape ? 'landscape' : 'portrait');

/** How many cards of a kind fit on the two leaves of the open book. */
export const cardsPerPage = (kind, landscape) => ROWS[shapeName(landscape)][kind] * 2;

const UPRIGHT_DRAWINGS = ['portrait', 'short', 'low'];
const LEAST_TOUCH = 44;
const STAGE_EDGES = 24;
const LOW_SCREEN = 600;
const spaceUnderSpeech = (width, height) => [width - STAGE_EDGES, height - (height <= LOW_SCREEN ? 280 : 338)];
const smallestTouch = ({ view: [, , viewWidth, viewHeight], tabs, button }, [width, height]) => Math.min(width / viewWidth, height / viewHeight) * Math.min(tabs.height, button.height, ...tabs.widths);

/** The upright drawing of the album for an #app of this size: the first one with touch areas of at least 44 px under a long speech, else the one with the largest. */
export const albumDrawing = (width, height) => {
  const space = spaceUnderSpeech(width, height);
  const touches = UPRIGHT_DRAWINGS.map((name) => smallestTouch(SHAPES[name], space));
  const enough = touches.findIndex((touch) => touch >= LEAST_TOUCH);
  return UPRIGHT_DRAWINGS[enough < 0 ? touches.indexOf(Math.max(...touches)) : enough];
};

const STAR = 'M0-9L2.6-3.2L9-2.6L4.2 1.8L5.6 8L0 4.8L-5.6 8L-4.2 1.8L-9-2.6L-2.6-3.2Z';
const starRow = (stars) => range(3).map((index) => at((index - 1) * 22, 0, path(STAR, index < stars ? '#ffc629' : '#efe6d2', line(2.6, index < stars ? INK : '#8d86a0')))).join('');
const cloche = `${oval(0, 13, 40, 9, '#e9ecf5', line(4))}${path('M-29 11Q-29-24 0-24T29 11Z', '#c3cadb', line(4))}${oval(0, -28, 4.5, 4.5, '#ffc629', line(3))}${stroke('M-19-1Q-16-13-6-16', 4, '#fff')}${at(0, 0, padlock(0, 0), 0.95)}`;
const closedBook = `${box(-27, -36, 54, 70, 5, GRAPE, line(4))}${box(-20, 26, 45, 7, 2, PAPER, line(2.6))}${stroke('M-18-34V24', 3, '#4d3192')}${padlock(4, -4)}`;
const medal = (owned) => (owned
  ? path('M-15 4L-21 31L-11 26L-5 34L1 10ZM15 4L21 31L11 26L5 34L-1 10Z', '#ef4f3c', line(3.4)) + oval(0, -4, 20, 20, '#ffc629', line(4)) + at(0, -4, path(STAR, '#fff', line(2.6)), 1.2)
  : path('M-15 4L-21 31L-11 26L-5 34L1 10ZM15 4L21 31L11 26L5 34L-1 10Z', '#dcd7e4', line(3.4)) + oval(0, -4, 20, 20, '#efebf3', line(4)) + padlock(0, -2));
const gift = `${box(-21, -8, 42, 30, 3, '#3f8ae8', line(4))}${box(-25, -15, 50, 12, 3, '#8fbcf7', line(4))}${box(-5, -15, 10, 37, 0, '#ffc629', line(3))}${path('M0-16Q-20-18-15-28Q-8-34 0-16Q8-34 15-28Q20-18 0-16Z', '#ffc629', line(3.4))}`;
const openBook = path('M0-14Q-13-22-28-17V15Q-13 11 0 19Q13 11 28 15V-17Q13-22 0-14Z', '#fff', line(4)) + stroke('M0-14V19', 3) + stroke('M-20-7h11M-20 1h11M9-7h11M9 1h11', 2.6, GRAPE);

const TAB_ICONS = {
  piatti: () => at(0, 0, dish('spaghetti'), 0.5),
  clienti: () => at(0, -2, customerFigure('ugo'), 0.19),
  ricordi: () => at(0, 1, gift, 0.66),
  ricettario: () => at(0, 0, openBook, 0.68),
};

const PICTURES = {
  dish: ({ recipe, open }, height) => at(0, height * 0.06, open ? dish(recipe) : cloche, height / 62),
  customer: ({ customer, open }, height) => `<g${open ? '' : ' opacity="0.4"'}>${at(0, 0, customerFigure(customer, open ? 'happy' : 'calm'), height / 187)}</g>`,
  keepsake: ({ recipe, customer }, height) => at(-height * 0.3, height * 0.12, dish(recipe), height / 74) + at(height * 0.62, 0, customerFigure(customer, 'happy'), height / 215),
  chapter: ({ recipe, open }, height) => (open
    ? recipe ? at(0, height * 0.06, dish(recipe), height / 72) : at(0, 0, reginaFigure('happy'), height / 187)
    : at(0, 0, closedBook, height / 82)),
  trophy: ({ open }, height) => at(0, -height * 0.07, medal(open), height / 66),
};

const rowsOf = (content, width, size) => wrap(content, Math.floor(width / (size * LETTER_WIDTH)));
const textPart = (content, width, size, color = INK, weight = 700) => {
  const rows = rowsOf(content, width, size);
  return { height: rows.length * size * LINE_HEIGHT, draw: (x, y) => rows.map((row, index) => text(x, y + size * (0.92 + index * LINE_HEIGHT), row, size, color, weight)).join('') };
};
const stack = (x, middle, parts, gap = 2) => {
  const total = parts.reduce((sum, { height }) => sum + height + gap, -gap);
  return parts.reduce(({ y, drawing }, { height, draw }) => ({ y: y + height + gap, drawing: drawing + draw(x, y) }), { y: middle - total / 2, drawing: '' }).drawing;
};
const partsOf = ({ title, note, detail, text: body, stars, open }, width, { size, titleSize }) => ({
  heading: [
    textPart(title, width, titleSize, open ? INK : MUTED),
    ...(stars === undefined ? [] : [{ height: size * 1.3, draw: (x, y) => at(x, y + size * 0.68, starRow(stars), size / 14) }]),
    ...(note ? [textPart(note, width, size, open ? GRAPE : MUTED, 600)] : []),
    ...(detail ? [textPart(detail, width, size, INK, 500)] : []),
  ],
  body: body ? [textPart(body, width, size, INK, 500)] : [],
});
const picturePart = (entry, height) => ({ height, draw: (x, y) => at(x, y + height / 2, PICTURES[entry.kind](entry, height)) });

const PORTRAIT_PICTURES = { dish: 60, customer: 88, keepsake: 58, chapter: 72 };
const uprightCard = (entry, { x, y, width, height }, shape) => {
  const { heading, body } = partsOf(entry, width, shape);
  return stack(x + width / 2, y + height / 2, [picturePart(entry, PORTRAIT_PICTURES[entry.kind]), ...heading, ...body]);
};
const SIDE_PICTURES = {
  dish: { room: 92, height: 64 }, keepsake: { room: 104, height: 56 }, trophy: { room: 60, height: 62 }, customer: { room: 104, height: 104 }, chapter: { room: 96, height: 92 },
};
const sideCard = (entry, { x, y, width, height }, shape) => {
  const { room: pictureRoom, height: pictureHeight } = SIDE_PICTURES[entry.kind];
  const beside = partsOf(entry, width - pictureRoom, shape).heading;
  const { body } = partsOf(entry, width, shape);
  const bodyHeight = body.reduce((sum, part) => sum + part.height, 0);
  const top = { height: Math.max(pictureHeight, beside.reduce((sum, part) => sum + part.height + 2, 0)), draw: (left, start) => {
    const middle = start + top.height / 2;
    return at(x + pictureRoom / 2, middle, PICTURES[entry.kind](entry, pictureHeight)) + stack(x + pictureRoom + (width - pictureRoom) / 2, middle, beside);
  } };
  return stack(x + width / 2, y + height / 2, [top, ...body], bodyHeight ? 6 : 0);
};
const card = (entry, area, shape, landscape) => `<g role="img" aria-label="${escapeText(entry.label)}">${(landscape || entry.kind === 'trophy' ? sideCard : uprightCard)(entry, area, shape)}</g>`;

const tabsOf = (tabs, { tabs: { x, y, height, widths }, tabSize }) => tabs.map(({ id, name, label, selected }, index) => {
  const left = x + widths.slice(0, index).reduce((sum, width) => sum + width, 0);
  const width = widths[index];
  const top = y + (selected ? 2 : 7);
  return touchable({ action: 'tab', value: id, label, hit: [left, y, width, height], selected },
    box(left + 2, top, width - 4, height + 24, 12, selected ? '#ffc629' : '#fff', line(selected ? 5 : 3.5))
    + at(left + width / 2, top + (height - tabSize) / 2 - 3, TAB_ICONS[id](), height / 62) + text(left + width / 2, y + height - 5, name, tabSize));
}).join('');

const bookOf = ({ x, y, width, height }) => {
  const middle = x + width / 2;
  const bottom = y + height;
  const leaf = (side, inset) => `M${middle} ${y + 14}Q${middle + side * width * 0.2} ${y + 2} ${middle + side * (width / 2 - inset)} ${y + 8}V${bottom - 14}Q${middle + side * width * 0.2} ${bottom - 20} ${middle} ${bottom - 8}Z`;
  const shade = (side) => flatPath(`M${middle} ${y + 14}L${middle + side * 16} ${y + 10}V${bottom - 15}L${middle} ${bottom - 8}Z`, INK, 0.08);
  return flat(middle, bottom + 2, width / 2, 9, INK, 0.2) + box(x, y, width, height, 12, GRAPE, line(5)) + stroke(`M${x + 14} ${bottom - 5}H${middle - 20}`, 3, lighter(GRAPE, 0.5))
    + [-1, 1].map((side) => at(0, 4, path(leaf(side, 6), '#e9dcc0', line(3))) + path(leaf(side, 9), PAPER, line(3.5)) + shade(side)).join('') + stroke(`M${middle} ${y + 14}V${bottom - 8}`, 3);
};

const pageButton = (value, { button: { y, width, height, margin, pill }, book, buttonSize }) => {
  const isNext = value === 'next';
  const left = isNext ? book.x + book.width - margin - width : book.x + margin;
  const middle = left + width / 2;
  const center = y + height / 2 - 2;
  const side = isNext ? 1 : -1;
  return touchable({ action: 'page', value, label: isNext ? 'Avanti, gira pagina' : 'Indietro, pagina di prima', hit: [left, y, width, height] },
    box(left + 4, center + 1 - pill / 2, width - 8, pill + 2, pill / 2, '#8f1f12', '') + box(left + 4, center - 2 - pill / 2, width - 8, pill, pill / 2, '#d0341f', line(4))
    + text(middle - side * 9, center - 2 + buttonSize * 0.36, isNext ? 'Avanti' : 'Indietro', buttonSize, '#fff')
    + stroke(`M${middle + side * (width / 2 - 22)} ${center - 10}l${side * 8} 8l${side * -8} 8`, 4.5, '#fff'));
};

const pageTag = (x, { button: { y, height }, size }, label) => `<g aria-hidden="true">${box(x - size * 2, y + height / 2 - size * 0.9, size * 4, size * 1.8, size * 0.9, '#fff', line(3))}${text(x, y + height / 2 + size * 0.36, label, size)}</g>`;

const tableTop = (landscape) => {
  const edge = landscape ? 214 : 470;
  return wide(edge, 700, WOOD) + wide(edge, 9, '#f0ad68') + stroke(`M-900 ${edge}H1500`, 4)
    + stroke(range(5).map((row) => `M-900 ${edge + 36 + row * 40}H1500`).join(''), 2.6, '#b9723c');
};

const emptyLeaves = (sentence, { content: { y, height, width }, book, size }, landscape) => {
  const middle = book.x + book.width / 2;
  const offset = book.width / 4 - 2;
  return stack(middle - offset, y + height / 2, [textPart(sentence, width, size * 1.05, INK, 600)])
    + at(middle + offset, y + height / 2, gift, landscape ? 1.9 : 2.1);
};

/**
 * The collection: a book open on a table. tabs: [{ id, name, label, selected }], four of them.
 * entries: [{ kind, label, title, note, detail, text, stars, open, recipe, customer }], one kind at a time and at most `cardsPerPage`.
 * `drawing` is 'landscape' or the answer of `albumDrawing`: all but 'portrait' have the pages of the wide one.
 * `page` counts from 0; `empty` is the sentence of a page without entries.
 */
export const albumPlace = ({ drawing = 'portrait', tabs, entries, page, pages, empty }) => {
  const isWide = drawing !== 'portrait';
  const shape = SHAPES[drawing];
  const { book, content } = shape;
  const rows = entries.length ? ROWS[shapeName(isWide)][entries[0].kind] : 1;
  const middle = book.x + book.width / 2;
  const leafLeft = (leaf) => middle + (leaf ? 1 : -1) * (book.width / 4 - 2) - content.width / 2;
  const height = content.height / rows;
  const cards = entries.map((entry, index) => card(entry, { x: leafLeft(Math.floor(index / rows)), y: content.y + (index % rows) * height, width: content.width, height }, shape, isWide)).join('');
  const spare = entries.length && entries.length <= rows ? at(leafLeft(1) + content.width / 2, content.y + height * rows * 0.72, `<g opacity="0.45">${plantFigure('basilico', 2)}</g>`, isWide ? 1.5 : 1.7) : '';
  return scene(isWide, room({ center: 300, floor: isWide ? 300 : 560, bottom: isWide ? 400 : 700, wall: '#dccdf7', panel: '#a98ae0', tiles: ['#fff1d8', '#e9b78d'], panelHeight: isWide ? 110 : 120 })
    + garland(shape.garlandTop) + (isWide ? lamp(-70, 60, '#ef4f3c') + lamp(670, 60, '#ffc629') : '')
    + tableTop(isWide) + tabsOf(tabs, shape) + bookOf(book) + (empty ? emptyLeaves(empty, shape, isWide) : cards + spare)
    + (pages > 1 ? pageTag(middle, shape, `${page + 1} di ${pages}`) : '')
    + (page > 0 ? pageButton('previous', shape) : '') + (page < pages - 1 ? pageButton('next', shape) : ''), shape.view.join(' '));
};
