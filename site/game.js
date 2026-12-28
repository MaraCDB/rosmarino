import { TROPHIES } from './data.js';
import { createDevice, enterFullScreen, isEmbedded, saveForOffline } from './device.js';
import { isAside } from './frame.js';
import { START, awardTrophies, fillOrders, isStepDone, leaveKitchen, lendCoins } from './rules.js';
import { createStore } from './save.js';
import * as album from './screens/album.js';
import * as character from './screens/character.js';
import * as dining from './screens/dining.js';
import * as garden from './screens/garden.js';
import * as kitchen from './screens/kitchen.js';
import * as pantry from './screens/pantry.js';
import * as shops from './screens/shops.js';
import * as title from './screens/title.js';

const SCREEN_CHANGE_PAUSE = 250;
const BEFORE_GAME = ['title', 'crea'];
const NAMING = ['crea', 'armadio'];
const WITHOUT_NEW_CUSTOMERS = [...BEFORE_GAME, 'servizio'];
const WITHOUT_LOANS = [...BEFORE_GAME, 'armadio', 'cucina', 'servizio'];
const ITEM_ACTIONS = { orto: 'plant', spesa: 'pick', dispensa: 'look' };
const PLAYER = { action: 'wardrobe', value: 'player' };
const TITLE_IS_BEHIND = ['trattoria', ...BEFORE_GAME];

/** The screen of each `state.view`. */
export const SCREENS = { title, crea: character, armadio: character, trattoria: dining, servizio: dining.service, cucina: kitchen, orto: garden, spesa: shops, dispensa: pantry, collezione: album };

const goTo = (state, ui, view) => {
  if (state.view === 'cucina') leaveKitchen(state);
  state.view = view;
  Object.assign(ui, { panel: null, itemId: null, albumTab: null, albumPage: 0, toolAngle: 0 });
};

const sharedActions = {
  go: goTo,
  home: (state, ui) => goTo(state, ui, TITLE_IS_BEHIND.includes(state.view) ? 'title' : 'trattoria'),
  close(state, ui) {
    ui.panel = null;
  },
};

/** What the screens remember while the page is open; never saved. */
export const createUi = () => ({
  landscape: false, short: false, albumDrawing: 'portrait', embedded: false, message: '', speaker: '', panel: null, orderId: null, departedCustomer: null, shop: 'ali', itemId: null, albumTab: null, albumPage: 0, lookPart: 'skin', toolAngle: 0,
});

/** The HTML of the current screen; it changes neither the game nor the interface. */
export const renderScreen = (state, ui, env) => SCREENS[state.view].render(state, ui, env);

/** Runs an action of the current screen, then orders, loan and trophies. */
export function perform(state, ui, env, action, value) {
  const run = SCREENS[state.view].actions[action] ?? sharedActions[action];
  if (!run) return;
  Object.assign(ui, { message: '', speaker: '', departedCustomer: null });
  run(state, ui, value, env);
  if (!NAMING.includes(state.view)) state.name = state.view === 'title' ? character.cleanName(state.name) : character.playerName(state.name);
  if (!WITHOUT_NEW_CUSTOMERS.includes(state.view)) fillOrders(state, env, ui.departedCustomer);
  const news = [];
  if (!WITHOUT_LOANS.includes(state.view) && lendCoins(state)) news.push('Nonna Regina ti presta qualche monetina.');
  const trophies = awardTrophies(state).map((id) => TROPHIES.find((trophy) => trophy.id === id).name);
  if (trophies.length) news.push(trophies.length > 1 ? `Hai vinto ${trophies.length} trofei! Guardali nella Collezione.` : `Traguardo: ${trophies[0]}.`);
  ui.message = [ui.message, ...news].filter(Boolean).join(' ');
}

const purchaseOf = ({ view, inv, got }, { shop, itemId }) => (view === 'spesa' ? [shop, itemId, inv[itemId], got[itemId]] : []);

/** What the buttons are about: screen, box, tab and page of the album, cooking step and whether the step is finished; in the shops also the product and how many are owned. */
export const momentOf = (state, ui) => [state.view, ui.panel, ui.albumTab, ui.albumPage, state.step, isStepDone(state), ...purchaseOf(state, ui)].join();

/** True right after a change of moment, when a second quick tap must not count. */
export const isTooSoon = (time, screenChangedAt) => time - screenChangedAt < SCREEN_CHANGE_PAUSE;

/**
 * Runs the actions of the player: nothing for 250 ms after a change of moment, then it saves and draws.
 * The place already open in the menu does nothing.
 * While a finger is stirring only the turns are shown, unless the moment changes.
 */
export function createAct({ state, ui, env, save, draw, showTurns }) {
  let screenChangedAt = -Infinity;
  return (action, value, time, { isKey = false, isStirring = false } = {}) => {
    const { view } = state;
    if (isTooSoon(time, screenChangedAt) || (action === 'go' && value === view)) return;
    const moment = momentOf(state, ui);
    perform(state, ui, env, action, value);
    const isNewMoment = momentOf(state, ui) !== moment;
    if (isNewMoment) screenChangedAt = time;
    save();
    if (isStirring && !isNewMoment) showTurns();
    else draw({ action, value }, view, isKey);
  };
}

const isControl = ({ action, value }) => ({ dataset }) => dataset.action === action && dataset.value === value;

/**
 * The enabled control that gets the focus when a box closes, a screen opens or the focused control goes away:
 * the opener of the box or the chosen object, else the big button, else the first customer, else the first of the scene. Never the house, the full-screen button or the menu.
 */
export const controlAfterBox = (controls, opener = {}) => {
  const candidates = controls.filter((control) => !isAside(control));
  return candidates.find(isControl(opener))
    ?? candidates.find(({ className }) => className === 'main')
    ?? candidates.find(({ dataset }) => dataset.action === 'customer')
    ?? candidates[0];
};

/**
 * The control that gets the focus after a drawing, among the enabled `controls` of the page; none when a box has just opened.
 * When a button that turns the pages goes away, the other one gets the focus.
 * On arrival at a place with an item requested it is that item; a box that closes gives the focus back to its opener.
 */
export const controlAfterDraw = (controls, { view, previousView, itemId, opener, kept, hasSheet, hadSheet, hadFocus, isKey }) => {
  if (hasSheet) return kept;
  const isNewView = previousView !== view;
  const hasRequest = isNewView && Boolean(itemId);
  if (hadSheet && !hasRequest) return controlAfterBox(controls, opener);
  if (previousView === 'armadio' && view === 'trattoria') return controls.find(isControl(PLAYER));
  const isLost = isNewView ? isKey || hasRequest : hadFocus && !kept;
  const pageButton = isLost && !isNewView && controls.find(({ dataset }) => dataset.action === 'page');
  if (pageButton) return pageButton;
  return isLost ? controlAfterBox(controls, { action: ITEM_ACTIONS[view], value: itemId }) : kept;
};

const openStorage = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};

const HIDDEN_LEAST = 4;

/** True when something is still hidden below the visible part of a scrolling element. */
export const hasMoreBelow = ({ scrollHeight, scrollTop, clientHeight }) => scrollHeight - scrollTop - clientHeight > HIDDEN_LEAST;

/** Starts the game in the page. */
export function startGame() {
  const app = document.querySelector('#app');
  const announcer = document.querySelector('#announcer');
  const storage = openStorage();
  const store = createStore(storage);
  const state = store.load();
  const ui = { ...createUi(), embedded: isEmbedded(location.hash) };
  const env = { random: Math.random, month: () => new Date().getMonth(), now: Date.now, start: START };
  let opener;
  state.name = character.cleanName(state.name);

  const controlsOf = (root) => [...root.querySelectorAll('[data-action]:not(:disabled)')];
  const findAction = (root, control) => controlsOf(root).find(isControl(control));
  const markMoreBelow = () => app.querySelectorAll('.landscape .band .speech, .sheet .body').forEach((element) => element.toggleAttribute('data-more', hasMoreBelow(element)));
  const draw = (pressed, previousView = state.view, isKey = false) => {
    const focused = app.contains(document.activeElement) ? document.activeElement : null;
    const hadSheet = app.querySelector('.sheet') !== null;
    app.innerHTML = renderScreen(state, ui, env);
    markMoreBelow();
    const sheet = app.querySelector('.sheet');
    if (sheet) app.querySelector('.frame').inert = true;
    if (sheet && !hadSheet) opener = pressed;
    const kept = focused && (focused.id ? document.getElementById(focused.id) : findAction(sheet ?? app, focused.dataset));
    const next = controlAfterDraw(controlsOf(app), {
      view: state.view, previousView, itemId: ui.itemId, opener, kept, hasSheet: sheet !== null, hadSheet, hadFocus: focused !== null, isKey,
    });
    if (next) {
      next.focus();
      if (next.matches('input')) next.setSelectionRange(next.value.length, next.value.length);
    } else sheet?.focus();
    const spoken = app.querySelector('.speech')?.textContent ?? '';
    if (announcer.textContent !== spoken) announcer.textContent = spoken;
  };
  const act = createAct({ state, ui, env, save: () => store.save(state), draw, showTurns: () => kitchen.showTurns(app, state) });
  const wasStirring = kitchen.followStir(app, ui, (time) => act('tap', 'stir', time, { isStirring: true }));

  app.addEventListener('scroll', markMoreBelow, true);
  new ResizeObserver(markMoreBelow).observe(app);
  document.fonts.ready.then(markMoreBelow);
  app.addEventListener('click', ({ target, timeStamp, detail }) => {
    const isKey = detail === 0;
    if (!isKey && wasStirring()) return;
    const element = target.closest('[data-action]');
    if (!element || element.disabled) return;
    if (element.dataset.action === 'fullScreen') enterFullScreen(document.documentElement);
    else act(element.dataset.action, element.dataset.value, timeStamp, { isKey });
  });
  app.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (event.target.matches('input')) {
      if (event.key === 'Enter') event.target.blur();
      return;
    }
    const element = event.target.closest('[data-action]');
    if (!element) return;
    event.preventDefault();
    if (!event.repeat) element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });
  app.addEventListener('input', ({ target }) => {
    if (target.id !== 'name') return;
    state.name = target.value;
    store.save(state);
  });
  createDevice({
    root: document.body,
    storage,
    onBack: () => {
      if (state.view !== 'title') act('home', '', performance.now(), { isKey: true });
    },
    onResize: (shape) => {
      Object.assign(ui, shape);
      draw();
    },
  });
  saveForOffline({ embedded: ui.embedded, protocol: location.protocol, serviceWorker: navigator.serviceWorker });
}
