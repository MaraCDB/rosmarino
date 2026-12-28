import { diningRoom } from '../art/places.js';
import { actionAttributes, frame, panel } from '../frame.js';
import { createState } from '../save.js';

const EMPTY_SEATS = [null, null, null];
const LAB_LINK = '<a class="lab" href="https://lab.maramelchiori.it/">Torna al Lab</a>';
const RESTART_BUTTON = `<button class="lab" ${actionAttributes('askRestart')}>Ricomincia da capo</button>`;

const restartBox = () => panel({
  title: 'Vuoi davvero ricominciare?',
  body: '<p>Perdi monete, piatti e ricordi.</p>',
  actions: [
    { action: 'close', label: 'No, continuo', main: true, close: true },
    { action: 'restart', label: 'Sì, da capo' },
  ],
});

/** The first screen. A game counts as saved once the player has a name. */
export function render(state, ui) {
  const { landscape, embedded } = ui;
  const canRestart = Boolean(state.name) && !embedded;
  const room = diningRoom({ landscape, seats: EMPTY_SEATS, playerLook: state.look, stains: state.stains });
  const screen = frame({
    place: 'title',
    landscape,
    scene: `<div class="backdrop" inert>${room}</div><h1 class="logo"><img src="logo.svg" alt="Ristorante Rosmarino" width="790" height="326"></h1>`,
    controls: `<div class="asides">${LAB_LINK}${canRestart ? RESTART_BUTTON : ''}</div>`,
    mainAction: state.name ? { action: 'go', value: 'trattoria', label: 'Continua' } : { action: 'go', value: 'crea', label: 'Gioca' },
  });
  return screen + (canRestart && ui.panel === 'restart' ? restartBox() : '');
}

export const actions = {
  askRestart(state, ui) {
    ui.panel = 'restart';
  },
  restart(state, ui) {
    Object.keys(state).forEach((key) => delete state[key]);
    Object.assign(state, createState());
    Object.assign(ui, { panel: null, orderId: null, shop: 'ali', lookPart: 'skin' });
  },
};
