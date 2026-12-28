import { gardenPlace } from '../art/places.js';
import { LEVELS, PLANTS } from '../data.js';
import { frame } from '../frame.js';
import { isPlantOpen, level, tendPlant } from '../rules.js';

const STAGES = [
  { label: 'Semina', hint: 'Tocca per seminare.' },
  { label: 'Annaffia', hint: 'Seminato! Ora un po’ d’acqua.' },
  { label: 'Annaffia', hint: 'Sta crescendo! Ancora un po’ d’acqua.' },
  { label: 'Raccogli', hint: 'È ora di raccogliere!' },
];

const stageOf = (state, id) => state.pots[Object.keys(PLANTS).indexOf(id)].s;
const levelNameFor = (id) => LEVELS[PLANTS[id].level - 1].name;
const isAboveLevel = (state, id) => PLANTS[id].level > level(state);

const plotOf = (state, selectedId) => (id) => {
  const plot = { id, stage: stageOf(state, id), open: isPlantOpen(state, id), selected: id === selectedId };
  if (plot.open) return { ...plot, label: STAGES[plot.stage].label, count: state.crop[id] ?? 0 };
  return { ...plot, label: isAboveLevel(state, id) ? `Apre da ${levelNameFor(id)}` : 'Semi in regalo' };
};

const hintFor = (state, id) => {
  if (isPlantOpen(state, id)) return STAGES[stageOf(state, id)].hint;
  return isAboveLevel(state, id) ? `Si semina quando diventi ${levelNameFor(id)}.` : 'I semi arrivano in regalo da un cliente.';
};

/** The garden, with the plant of `ui.itemId` marked. */
export function render(state, ui) {
  const { itemId } = ui;
  return frame({
    place: 'orto',
    title: 'Orto',
    coins: state.coins,
    speaker: itemId ? PLANTS[itemId].name : 'Nonna Regina',
    message: [ui.message, itemId ? hintFor(state, itemId) : 'Tocca una pianta: semina, annaffia due volte e raccogli.'].filter(Boolean).join(' '),
    landscape: ui.landscape,
    scene: gardenPlace({ landscape: ui.landscape || ui.short, plots: Object.keys(PLANTS).map(plotOf(state, itemId)) }),
  });
}

export const actions = {
  plant(state, ui, value) {
    if (!Object.hasOwn(PLANTS, value)) return;
    ui.itemId = value;
    const harvested = tendPlant(state, value)?.harvested;
    if (harvested) ui.message = `Raccolto! ${harvested} in più in dispensa.`;
  },
};
