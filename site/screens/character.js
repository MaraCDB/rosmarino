import { player } from '../art/people.js';
import { BOTTOMS, COLORS, HAIR_COLORS, HAIR_STYLES, HATS, SKINS, TOPS } from '../data.js';
import { actionAttributes, escapeHtml, frame } from '../frame.js';

const NAME_LENGTH = 14;
const DEFAULT_NAME = 'Chef';
const COLOR_NAMES = {
  '#ffd9b8': 'chiara', '#e8ae80': 'ambrata', '#b97a4f': 'bruna', '#7c4a30': 'scura',
  '#2b1d16': 'neri', '#7a4a2b': 'marrone', '#f2c14e': 'biondi', '#d9541e': 'rossi', '#b9bccb': 'grigi', '#b05ccf': 'viola', '#3b82d6': 'blu',
  '#ee3b2b': 'rosso', '#ffc72c': 'giallo', '#2fa34a': 'verde', '#14958f': 'ottanio', '#ff8fb1': 'rosa', '#23264d': 'blu notte', '#ffffff': 'bianco',
};
const PARTS = {
  skin: { label: 'Pelle', colorKey: 'skin', colors: SKINS },
  hair: { label: 'Capelli', shapeKey: 'style', shapes: HAIR_STYLES, colorKey: 'hair', colors: HAIR_COLORS },
  top: { label: 'Sopra', shapeKey: 'top', shapes: TOPS, colorKey: 'tc', colors: COLORS },
  bottom: { label: 'Sotto', shapeKey: 'bot', shapes: BOTTOMS, colorKey: 'bc', colors: COLORS },
  hat: { label: 'Cappello', shapeKey: 'hat', shapes: HATS, colorKey: 'hc', colors: COLORS },
  apron: { label: 'Grembiule', colorKey: 'ap', colors: COLORS },
};

/** A name without outer spaces and never over 14 letters, also when a damaged save holds more. */
export const cleanName = (name) => [...name.trim()].slice(0, NAME_LENGTH).join('').trim();

/** The name shown in the game: "Chef" when the player wrote none. */
export const playerName = (name) => cleanName(name) || DEFAULT_NAME;

const partButton = (id, chosen) => `<button class="choice" ${actionAttributes('part', id)} aria-pressed="${id === chosen}">${PARTS[id].label}</button>`;
const shapeButton = (key, name, index, look) => `<button class="choice" ${actionAttributes('dress', `${key}:${index}`)} aria-pressed="${look[key] === index}">${name}</button>`;
const colorButton = ({ label, colorKey }, color, index, look) => `<button class="swatch" style="--swatch:${color}" ${actionAttributes('dress', `${colorKey}:${index}`)} aria-pressed="${look[colorKey] === index}" aria-label="${label}: ${COLOR_NAMES[color]}"></button>`;

/** "Chi sei?" for a new game and "Armadietto" later: the same choices, one part at a time. */
export function render(state, ui) {
  const { look, name, view } = state;
  const part = PARTS[ui.lookPart];
  const shapes = part.shapes ? `<div class="choices shapes">${part.shapes.map((shape, index) => shapeButton(part.shapeKey, shape, index, look)).join('')}</div>` : '';
  const isNew = view === 'crea';
  return frame({
    place: view,
    title: isNew ? 'Chi sei?' : 'Armadietto',
    coins: isNew ? undefined : state.coins,
    speaker: ui.speaker,
    message: ui.message,
    landscape: ui.landscape,
    scene: `<div class="dressing"><div class="figure">${player(look, { stains: state.stains })}</div>
<input id="name" maxlength="${NAME_LENGTH}" value="${escapeHtml(name)}" placeholder="Il tuo nome" aria-label="Il tuo nome" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></div>`,
    controls: `<div class="choices parts" role="group" aria-label="Cosa cambiare">${Object.keys(PARTS).map((id) => partButton(id, ui.lookPart)).join('')}</div>
<div class="options" role="group" aria-label="${part.label}">${shapes}<div class="choices colors">${part.colors.map((color, index) => colorButton(part, color, index, look)).join('')}</div></div>`,
    mainAction: { action: 'start', label: isNew ? 'Si cucina!' : 'Fatto' },
  });
}

export const actions = {
  part(state, ui, value) {
    ui.lookPart = value;
  },
  dress(state, ui, value) {
    const [key, index] = value.split(':');
    state.look[key] = Number(index);
  },
  start(state) {
    state.name = playerName(state.name);
    state.view = 'trattoria';
  },
};
