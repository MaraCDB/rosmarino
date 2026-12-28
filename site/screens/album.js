import { albumPlace, cardsPerPage } from '../art/album.js';
import { CUSTOMERS, PAGES, RECIPES, STARS, TROPHIES } from '../data.js';
import { frame } from '../frame.js';
import { COINS_PER_STAR, dishesToPage, isRecipeKnown, isRecipeOpen, keepsakesOf, nextStarAt, starsFor, visitsToStory } from '../rules.js';

const SECRET = 'Ricetta segreta';
const PIZZA = 'pizza';
const PIZZA_NOTE = 'La ricetta di Rocco';
const EMPTY_KEEPSAKES = `Ancora nessun ricordo. Quando un piatto arriva a ${STARS.slice(0, -1).join(', ')} o ${STARS.at(-1)} porzioni, un cliente ti lascia un dono.`;

const countOf = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const labelled = (card, ...sentences) => ({ ...card, label: [card.title, ...sentences].filter(Boolean).join('. ') });
const closedName = ({ season }) => (season ? `Ricetta ${/^[aeiou]/.test(season) ? 'd’' : 'di '}${season}` : SECRET);

const dishCard = (state, recipe, env) => {
  const { name } = RECIPES[recipe];
  if (!isRecipeKnown(state, recipe, env)) return labelled({ kind: 'dish', recipe, open: false, title: closedName(RECIPES[recipe]), note: 'Ancora da scoprire' }, 'Ancora da scoprire');
  const portions = countOf(state.made[recipe] ?? 0, 'porzione', 'porzioni');
  const next = nextStarAt(state, recipe);
  const stars = starsFor(state, recipe);
  return labelled({ kind: 'dish', recipe, open: true, title: name, stars, note: next ? `${portions} su ${next}` : portions },
    countOf(stars, 'stella', 'stelle'), next ? `${portions} su ${next} per la prossima` : portions);
};

const customerCard = (state, customer) => {
  const visits = state.visits[customer] ?? 0;
  if (!visits) return labelled({ kind: 'customer', customer, open: false, title: 'Non ancora conosciuto', text: 'Passerà presto a trovarti.' }, 'Passerà presto a trovarti.');
  const { name, story } = CUSTOMERS[customer];
  const missing = visitsToStory(state, customer);
  const note = countOf(visits, 'visita', 'visite');
  const text = missing ? `Ancora ${countOf(missing, 'visita', 'visite')} e ti racconta la sua storia.` : story;
  return labelled({ kind: 'customer', customer, open: true, title: name, note, text }, note, text);
};

const keepsakeCard = ({ recipe, portions, customer }) => ({
  kind: 'keepsake', recipe, customer, open: true, title: RECIPES[recipe].name, note: `${portions} porzioni`, detail: CUSTOMERS[customer].name,
  label: `${RECIPES[recipe].name}, ${portions} porzioni: dono di ${CUSTOMERS[customer].name}`,
});

const chapterCard = (state, page) => {
  const missing = dishesToPage(state, page);
  const text = missing ? `Ancora ${countOf(missing, 'piatto', 'piatti')} e si apre!` : page.text;
  return labelled({ kind: 'chapter', open: !missing, title: missing ? 'Una pagina di Nonna Regina' : page.title, text }, text);
};

const pizzaCard = (state, env) => {
  const open = isRecipeOpen(state, PIZZA, env);
  const { name, ingredients } = RECIPES[PIZZA];
  const text = open ? ingredients : 'La racconta un libro: cercalo in libreria.';
  return labelled({ kind: 'chapter', recipe: PIZZA, open, title: open ? name : SECRET, note: open ? PIZZA_NOTE : '', text }, open && PIZZA_NOTE, text);
};

const trophyCard = (state, { id, name, goal }) => {
  const open = Boolean(state.tro[id]);
  return labelled({ kind: 'trophy', open, title: name, detail: goal }, goal, open ? 'Conquistato' : 'Ancora da conquistare');
};

const TABS = {
  piatti: {
    name: 'Piatti',
    message: () => `Ogni stella vale ${COINS_PER_STAR} monete in più a porzione.`,
    groups: (state, env) => [Object.keys(RECIPES).map((recipe) => dishCard(state, recipe, env))],
  },
  clienti: {
    name: 'Clienti',
    message: () => 'Alla terza visita ti raccontano una storia.',
    groups: (state) => [Object.keys(CUSTOMERS).map((customer) => customerCard(state, customer))],
  },
  ricordi: {
    name: 'Ricordi',
    message: () => 'I doni dei clienti per i tuoi piatti.',
    empty: EMPTY_KEEPSAKES,
    groups: (state) => [keepsakesOf(state).map(keepsakeCard)],
  },
  ricettario: {
    name: 'Ricettario',
    label: 'Ricettario e traguardi',
    message: (state) => `Traguardi: ${TROPHIES.filter(({ id }) => state.tro[id]).length} su ${TROPHIES.length}.`,
    groups: (state, env) => [[...PAGES.map((page) => chapterCard(state, page)), pizzaCard(state, env)], TROPHIES.map((trophy) => trophyCard(state, trophy))],
  },
};
const [FIRST_TAB] = Object.keys(TABS);

const split = (cards, landscape) => {
  const size = cards.length ? cardsPerPage(cards[0].kind, landscape) : 1;
  return Array.from({ length: Math.ceil(cards.length / size) }, (_, index) => cards.slice(index * size, (index + 1) * size));
};

/** The pages of a tab, each a list of cards; one empty page when there is nothing yet. In landscape fewer cards fit. */
export function albumPages(state, tab, env, landscape = false) {
  const pages = TABS[tab].groups(state, env).flatMap((cards) => split(cards, landscape));
  return pages.length ? pages : [[]];
}

const drawingOf = ({ landscape, albumDrawing }) => (landscape ? 'landscape' : albumDrawing);
const openPages = (state, { albumTab, albumPage, ...ui }, env) => {
  const tab = albumTab ?? FIRST_TAB;
  const pages = albumPages(state, tab, env, drawingOf(ui) !== 'portrait');
  return { tab, pages, page: Math.min(albumPage, pages.length - 1) };
};

/** The collection: a book with four tabs whose pages are turned. */
export function render(state, ui, env) {
  const { tab, pages, page } = openPages(state, ui, env);
  const { name, label = name, message, empty } = TABS[tab];
  return frame({
    place: 'collezione',
    title: 'Collezione',
    coins: state.coins,
    speaker: label,
    message: [message(state), pages.length > 1 && `Pagina ${page + 1} di ${pages.length}.`.replaceAll(' ', '\u00a0'), ui.message].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: albumPlace({
      drawing: drawingOf(ui),
      tabs: Object.entries(TABS).map(([id, { name: tabName, label: tabLabel = tabName }]) => ({ id, name: tabName, label: tabLabel, selected: id === tab })),
      entries: pages[page],
      page,
      pages: pages.length,
      empty: pages[page].length ? '' : empty,
    }),
  });
}

const STEPS = { next: 1, previous: -1 };

export const actions = {
  tab(state, ui, value) {
    if (Object.hasOwn(TABS, value)) Object.assign(ui, { albumTab: value, albumPage: 0 });
  },
  page(state, ui, value, env) {
    const { pages, page } = openPages(state, ui, env);
    const target = page + STEPS[value];
    if (pages[target]) ui.albumPage = target;
  },
};
