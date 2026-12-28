import { touchable } from '../art/draw.js';
import { dishIcon } from '../art/food.js';
import { STAGES, STIR_ORBITS, kitchenScene } from '../art/kitchen.js';
import { scene } from '../art/places.js';
import { LEVELS, RECIPES } from '../data.js';
import { escapeHtml, frame, panel } from '../frame.js';
import { currentStep, isStepDone, leaveKitchen, level, nextStep, tapStep } from '../rules.js';
import { portions } from './dining.js';

const RADIANS_PER_TURN = 1.5;
const TAP_SLACK = 15;
const OBJECT_AREA = [-180, -180, 360, 336];
const STIR_HALF = [180, 130];
const STIR_HINT = 'Gira il dito in cerchio, o tocca.';

/**
 * Counts how far a finger turns around the centre of `box`, a rectangle { x, y, width, height }.
 * `onAngle(angle)` runs at every move, in radians, and `onTurn()` every 1.5 radians, in either direction.
 * What is left of a turn is kept for the next drag. `up()` returns whether it was a drag and not a tap.
 */
export function createStir({ onTurn, onAngle }) {
  let start = null;
  let previous = 0;
  let turned = 0;
  let isDrag = false;
  const angleAt = (x, y, box) => Math.atan2(y - box.y - box.height / 2, x - box.x - box.width / 2);

  return {
    down(x, y, box) {
      start = [x, y];
      previous = angleAt(x, y, box);
      isDrag = false;
    },
    move(x, y, box) {
      if (!start) return;
      const angle = angleAt(x, y, box);
      const change = Math.abs(angle - previous);
      previous = angle;
      turned += Math.min(change, 2 * Math.PI - change);
      isDrag ||= turned >= RADIANS_PER_TURN || Math.hypot(x - start[0], y - start[1]) >= TAP_SLACK;
      onAngle(angle);
      while (turned >= RADIANS_PER_TURN) {
        turned -= RADIANS_PER_TURN;
        onTurn();
      }
    },
    up() {
      const wasDrag = isDrag;
      start = null;
      isDrag = false;
      return wasDrag;
    },
  };
}

/** How far the tool of a stirring scene moves from where it was drawn after `taps`, to follow the finger's angle. */
export function spoonShift(sceneId, taps, angle) {
  const { radius: [across, down] } = STIR_ORBITS[sceneId];
  const drawnAngle = (taps * Math.PI) / 4;
  return [across * (Math.cos(angle) - Math.cos(drawnAngle)), down * (Math.sin(angle) - Math.sin(drawnAngle))];
}

const dots = (taps, count) => `<div class="dots" role="img" aria-label="Fatto ${taps} di ${count}">${Array.from({ length: count }, (_, index) => `<i${index < taps ? ' class="on"' : ''}></i>`).join('')}</div>`;

const touchArea = (step, landscape) => {
  const [stageX, stageY, scale] = STAGES[landscape ? 'landscape' : 'portrait'];
  const [halfWidth, halfHeight] = STIR_HALF;
  const center = STIR_ORBITS[step.scene]?.center;
  const [x, y, width, height] = center ? [center[0] - halfWidth, center[1] - halfHeight, halfWidth * 2, halfHeight * 2] : OBJECT_AREA;
  return scene(landscape, touchable({
    action: 'tap', value: 'object', label: step.text, hit: [stageX + x * scale, stageY + y * scale, width * scale, height * scale],
  }, ''));
};

const dishBox = (state, message) => panel({
  title: 'Buon appetito!',
  body: `<div class="guest">${dishIcon(state.rec)}<p><b>${portions(state.rec, state.qty)}</b>Manca ancora qualcosa per questo tavolo. ${escapeHtml(message)}</p></div>`,
  actions: [{ action: 'leave', label: 'Torna in sala', main: true, close: true }],
});

/** The current step of the recipe; after the last one, the finished dish and its box. */
export function render(state, { landscape, message, panel: openBox }) {
  const { steps } = RECIPES[state.rec];
  const index = Math.min(state.step, steps.length - 1);
  const step = steps[index];
  const isDone = !currentStep(state) || isStepDone(state);
  const taps = isDone ? step.count : state.n;
  const advice = isDone ? 'Ben fatto!' : `${step.text}.${step.stir ? ` ${STIR_HINT}` : ''}`;
  const doneAction = { action: 'next', label: index === steps.length - 1 ? 'Porta in tavola' : 'Avanti' };
  return frame({
    place: 'cucina',
    title: `Passo ${index + 1} di ${steps.length}`,
    subtitle: portions(state.rec, state.qty),
    coins: state.coins,
    speaker: 'Nonna Regina',
    message: [message, advice].filter(Boolean).join(' '),
    landscape,
    scene: `<div class="cooking" data-scene="${step.scene}" data-taps="${taps}"${step.stir && !isDone ? ' data-stir' : ''}>${kitchenScene(step.scene, { recipe: state.rec, taps, total: step.count, landscape })}${isDone ? '' : touchArea(step, landscape)}</div>`,
    controls: dots(taps, step.count),
    mainAction: isDone ? doneAction : { action: 'tap', label: step.verb },
  }) + (openBox === 'dish' ? dishBox(state, message) : '');
}

export const actions = {
  tap(state) {
    tapStep(state);
  },
  next(state, ui, value, env) {
    const result = nextStep(state, env);
    if (!result) return;
    ui.message = [
      result.splash && 'Ops, uno schizzo sul grembiule!',
      result.levelUp && `Nuovo livello: ${LEVELS[level(state) - 1].name}! Nuove ricette ti aspettano.`,
    ].filter(Boolean).join(' ');
    if (result.finished && !result.bill) ui.panel = 'dish';
  },
  leave(state, ui) {
    leaveKitchen(state);
    ui.panel = null;
  },
};

/** Updates only the dots, while a finger is stirring. */
export function showTurns(app, state) {
  app.querySelector('.dots').outerHTML = dots(state.n, currentStep(state).count);
}

const moveSpoon = (app, angle) => {
  const { scene: sceneId, taps } = app.querySelector('.cooking').dataset;
  app.querySelector('[data-spoon]').setAttribute('transform', `translate(${spoonShift(sceneId, Number(taps), angle).join(' ')})`);
};

/**
 * Follows the finger that stirs in `app`; `onTurn(time)` runs at each turn. The moves are heard on the document,
 * so the finger may leave the area. Returns a function that tells whether the last press was a drag.
 */
export function followStir(app, onTurn) {
  let pointerId = null;
  let time = 0;
  let wasDrag = false;
  const findArea = () => app.querySelector('[data-stir] [data-hit]')?.getBoundingClientRect();
  const stir = createStir({ onTurn: () => onTurn(time), onAngle: (angle) => moveSpoon(app, angle) });
  const lift = (event) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    wasDrag = stir.up();
  };

  app.addEventListener('pointerdown', (event) => {
    wasDrag = false;
    if (event.button !== 0 || !event.target.closest('[data-stir]')) return;
    pointerId = event.pointerId;
    stir.down(event.clientX, event.clientY, findArea());
  });
  document.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    const area = findArea();
    if (!area || !event.buttons) {
      lift(event);
      return;
    }
    time = event.timeStamp;
    stir.move(event.clientX, event.clientY, area);
  });
  document.addEventListener('pointerup', lift);
  document.addEventListener('pointercancel', lift);
  return () => wasDrag;
}
