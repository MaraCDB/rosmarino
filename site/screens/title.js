import { diningRoom } from '../art/places.js';
import { frame } from '../frame.js';

const EMPTY_SEATS = [null, null, null];

/** The first screen. A game counts as saved once the player has a name. */
export function render(state, ui) {
  const { landscape } = ui;
  const room = diningRoom({ landscape, seats: EMPTY_SEATS, playerLook: state.look, stains: state.stains });
  return frame({
    place: 'title',
    landscape,
    scene: `<div class="backdrop" inert>${room}</div><h1 class="logo"><img src="logo.svg" alt="Ristorante Rosmarino" width="790" height="326"></h1>`,
    controls: '<a class="lab" href="https://lab.maramelchiori.it/">Torna al Lab</a>',
    mainAction: state.name ? { action: 'go', value: 'trattoria', label: 'Continua' } : { action: 'go', value: 'crea', label: 'Gioca' },
  });
}

export const actions = {};
