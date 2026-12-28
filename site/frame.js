import { INK, box, escapeText, flat, line, oval, path, picture } from './art/draw.js';

const drawIcon = (content) => picture('0 0 40 40', content, 'aria-hidden="true"');

const HOME_ICON = drawIcon(path('M5 20L20 6L35 20', 'none', line(4)) + path('M9 18V34H31V18L20 8Z', '#fff', line(3)) + path('M4 20L20 5L36 20L31 21L20 12L9 21Z', '#ef4f3c', line(3)) + path('M16 34V24H24V34', '#16918d', line(3)));
const FULL_SCREEN_ICON = drawIcon(path('M6 15V6H15M25 6H34V15M34 25V34H25M15 34H6V25', 'none', line(5)) + path('M14 14H26V26H14Z', '#ffc629', line(3)));
const COIN_ICON = drawIcon(oval(20, 20, 15, 15, '#ffc629', line(4)) + flat(20, 20, 6, 6, '#e29b12'));

const PLACES = {
  trattoria: { label: 'Sala', icon: drawIcon(path('M20 21V34M12 35H28', 'none', line(4)) + oval(20, 19, 16, 6, '#fff', line(3)) + path('M12 17Q12 7 20 7T28 17Z', '#ef4f3c', line(3))) },
  orto: { label: 'Orto', icon: drawIcon(path('M20 32V16Q7 18 7 7Q20 6 20 18Q21 5 34 6Q33 19 20 18', '#7cc653', line(3)) + path('M7 35Q20 24 33 35Z', '#a55f30', line(3))) },
  spesa: { label: 'Botteghe', icon: drawIcon(path('M11 16Q12 4 20 4T29 16', 'none', line(3)) + path('M5 16H35L31 35H9Z', '#ffc629', line(3)) + path('M13 21V30M20 21V30M27 21V30', 'none', line(3))) },
  dispensa: { label: 'Dispensa', icon: drawIcon(box(7, 10, 26, 25, 5, '#ff9d45', line(3)) + path('M7 22H33M18 16h4M18 28h4', 'none', line(3)) + path('M5 10H35', 'none', line(4))) },
  collezione: { label: 'Collezione', icon: drawIcon(path('M20 10Q12 5 4 8V32Q12 29 20 34Q28 29 36 32V8Q28 5 20 10Z', '#fff', line(3)) + path('M20 10V34', 'none', line(3)) + path('M28 14q4-4 5 0t-5 7q-6-3-5-7t5 0', '#ff4f7b', `stroke="${INK}" stroke-width="2"`)) },
};
const BUBBLE_OVER_SCENE = ['title', 'crea', 'armadio'];

/** Makes a text safe inside HTML content and quoted attributes. */
export const escapeHtml = (text) => escapeText(String(text));

/** The Italian name of a place of the band. */
export const placeLabel = (place) => PLACES[place]?.label ?? '';

/** The attributes that make an element fire an action of the game. */
export const actionAttributes = (action, value = '') => `data-action="${action}" data-value="${escapeHtml(value)}"`;

/** The big button. */
export const mainButton = ({ action, value, label, disabled = false }) => `<button class="main" ${actionAttributes(action, value)}${disabled ? ' disabled' : ''}>${escapeHtml(label)}</button>`;

/** True for the controls that never get the starting focus: the house, the full-screen button and the menu of the places. */
export const isAside = ({ dataset, className }) => ['home', 'fullScreen'].includes(dataset.action) || className === 'place';

const placeButton = (place, current) => `<button class="place" ${actionAttributes('go', place)}${place === current ? ' aria-current="page"' : ''}>${PLACES[place].icon}<span>${PLACES[place].label}</span></button>`;

const placeBand = (current) => `<nav class="places" aria-label="Luoghi">${Object.keys(PLACES).map((place) => placeButton(place, current)).join('')}</nav>`;

const homeTag = (place) => {
  const label = ['trattoria', 'crea'].includes(place) ? 'Torna al titolo' : 'Torna in sala';
  return `<button class="tag home" ${actionAttributes('home')} aria-label="${label}">${HOME_ICON}</button>`;
};

const FULL_SCREEN_BUTTON = `<button class="tag expand" ${actionAttributes('fullScreen')} aria-label="Schermo intero">${FULL_SCREEN_ICON}</button>`;

const speech = (speaker, message) => `<p class="speech">${speaker ? `<b>${escapeHtml(speaker)}</b> ` : ''}${escapeHtml(message)}</p>`;

/**
 * The complete HTML of a screen. `scene` is HTML; every other text is escaped here.
 * `subtitle` is a small line above the title. In landscape the kitchen shows its title beside the scene.
 * `mainAction` is { action, value, label, disabled }. `controls` is HTML that replaces the five places.
 * The five places are always the last thing of the band, so that they never move.
 */
export function frame({ place, title, subtitle, coins, speaker, message, scene, mainAction, landscape, controls }) {
  const heading = title ? `<h1 class="tag">${subtitle ? `<small>${escapeHtml(subtitle)}</small> ` : ''}${escapeHtml(title)}</h1>` : '';
  const bubble = message ? speech(speaker, message) : '';
  const headingInPanel = landscape && (controls === undefined || place === 'cucina');
  return `<div class="frame ${landscape ? 'landscape' : 'portrait'}${controls === undefined ? '' : ' custom'}" data-place="${place}"${BUBBLE_OVER_SCENE.includes(place) ? '' : ' data-bubble="above"'}>
<div class="stage"><div class="tags">${place === 'title' ? '' : homeTag(place)}${headingInPanel ? '' : heading}${coins === undefined ? '' : `<p class="tag coins" aria-label="${Number(coins)} monete">${COIN_ICON}<span>${Number(coins)}</span></p>`}${FULL_SCREEN_BUTTON}</div>
${landscape ? '' : bubble}<div class="scene">${scene}</div></div>
<div class="band">${headingInPanel ? heading : ''}${landscape ? bubble : ''}${controls ?? ''}${mainAction ? mainButton(mainAction) : ''}${controls === undefined ? placeBand(place) : ''}</div>
</div>`;
}

const panelButton = ({ action, value, label, main, close, disabled }) => `<button class="${main ? 'main' : 'choice'}" ${actionAttributes(action, value)}${close ? ' data-close' : ''}${disabled ? ' disabled' : ''}>${escapeHtml(label)}</button>`;

/**
 * A box over the scene. `body` is HTML; `actions` are { action, value, label, main, close, disabled }.
 * The action with `close` is the one of button B; without it the box gets its own close button.
 */
export function panel({ title, body, actions = [] }) {
  const closeButton = actions.some(({ close }) => close) ? '' : `<button class="shut" ${actionAttributes('close')} data-close aria-label="Chiudi">${drawIcon(path('M11 11L29 29M29 11L11 29', 'none', line(6)))}</button>`;
  return `<div class="veil"><section class="sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}" tabindex="-1">
<header><h2>${escapeHtml(title)}</h2>${closeButton}</header>
<div class="body">${body}</div>${actions.length ? `<footer>${actions.map(panelButton).join('')}</footer>` : ''}
</section></div>`;
}
