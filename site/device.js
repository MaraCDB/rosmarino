import { albumDrawing } from './art/album.js';
import { isAside } from './frame.js';

export const FRAME_KEY = 'rosmarino.frame';

const PHONE_QUERY = '(min-width: 560px) and (min-height: 560px) and (hover: hover) and (pointer: fine)';
const INSTALLED_QUERY = '(display-mode: fullscreen), (display-mode: standalone)';
const CONSOLE_QUERY = '(min-width: 1120px) and (min-height: 560px) and (hover: hover) and (pointer: fine)';
const EMBEDDED = /^#(console|incorporato)$/;
const SHEET_SCROLL = 90;
const SHORT_HEIGHT = 640;
const DIRECTIONS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const NEAREST_STEP = 6;
const SIDE_WEIGHT = 2.2;

/** True when the full-screen button makes sense: the browser allows it, and the game does not already fill the screen or live in another page. */
export const offersFullScreen = ({ enabled, embedded, installed, full }) => Boolean(enabled) && !embedded && !installed && !full;

/** Fills the screen with the page; to be called inside a click. A refusal is ignored. */
export async function enterFullScreen(page) {
  try {
    await page.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    return;
  }
}

/** True when the address says that the game is shown inside another page. */
export const isEmbedded = (hash) => EMBEDDED.test(hash);

/** Registers the offline copy of the game, unless the game is embedded, was opened from a local file or the browser has no service worker. A refusal is ignored. */
export const saveForOffline = ({ embedded, protocol, serviceWorker }) => {
  if (!embedded && protocol.startsWith('http')) serviceWorker?.register('sw.js').catch(() => {});
};

/** The frame chosen for the computer: 'phone' unless 'console' was saved. */
export function readFrame(storage) {
  try {
    return storage.getItem(FRAME_KEY) === 'console' ? 'console' : 'phone';
  } catch {
    return 'phone';
  }
}

/** Saves the chosen frame; a blocked storage is ignored. */
export function writeFrame(storage, frame) {
  try {
    storage.setItem(FRAME_KEY, frame);
  } catch {
    return;
  }
}

/** The shape of #app: `landscape` when wider than tall, `short` when the upright dining room would be too small to touch, `albumDrawing` the upright drawing of the album. */
export const readShape = (width, height) => ({ landscape: width > height, short: height <= SHORT_HEIGHT, albumDrawing: albumDrawing(width, height) });

const centerOf = ({ x, y, width, height }) => [x + width / 2, y + height / 2];
const halfAlong = ({ width, height }, [stepX, stepY]) => Math.abs(width * stepX + height * stepY) / 2;

/**
 * The index in `targets` of the nearest rectangle in the direction of an arrow key.
 * `current` is an index too: it stays when nothing lies that way. From -1 the first target is taken.
 * A target lies that way when its center does, or when it sticks out that way by at least the size of the current one.
 */
export function nextFocus(current, targets, key) {
  if (!targets[current]) return targets.length ? 0 : -1;
  const [stepX, stepY] = DIRECTIONS[key];
  const [startX, startY] = centerOf(targets[current]);
  const startHalf = halfAlong(targets[current], DIRECTIONS[key]);
  let nearest = current;
  let shortest = Infinity;
  targets.forEach((target, index) => {
    const [x, y] = centerOf(target);
    const ahead = (x - startX) * stepX + (y - startY) * stepY;
    const overhang = ahead + halfAlong(target, DIRECTIONS[key]) - startHalf;
    const along = overhang >= startHalf * 2 ? Math.max(ahead, overhang) : ahead;
    const distance = along + Math.abs((x - startX) * stepY + (y - startY) * stepX) * SIDE_WEIGHT;
    if (along >= NEAREST_STEP && distance < shortest) [nearest, shortest] = [index, distance];
  });
  return nearest;
}

/**
 * Starts the frame around #app: Telefono/Console choice, cross, A and B.
 * `onResize({ landscape, short, albumDrawing })` runs at once and whenever one of them changes.
 * `onBack()` runs for B when no box is open.
 */
export function createDevice({ root, storage, onBack, onResize }) {
  const app = root.querySelector('#app');
  const versions = root.querySelector('#versions');
  const phone = matchMedia(PHONE_QUERY);
  const wideScreen = matchMedia(CONSOLE_QUERY);
  const installed = matchMedia(INSTALLED_QUERY);
  const embedded = isEmbedded(location.hash);
  let choice = readFrame(storage);
  let shape = {};

  const measure = () => {
    const current = readShape(app.clientWidth, app.clientHeight);
    if (Object.keys(current).every((key) => current[key] === shape[key])) return;
    shape = current;
    onResize(shape);
  };
  const applyFrame = () => {
    const canChoose = wideScreen.matches && !embedded;
    const fallback = phone.matches && !embedded ? 'phone' : 'none';
    root.dataset.frame = canChoose ? choice : fallback;
    versions.hidden = !canChoose;
    versions.querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', button.dataset.frameChoice === choice));
    measure();
  };
  const findTargets = () => [...app.querySelectorAll('[data-action]:not(:disabled), a[href], input')]
    .filter((element) => !element.closest('[inert]') && element.getClientRects().length);
  const findMain = (targets) => targets.find((element) => element.matches('.main'));
  const findStart = (targets) => findMain(targets) ?? targets.find((element) => !isAside(element));
  const press = (element) => element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const move = (key) => {
    const targets = findTargets();
    const current = targets.indexOf(document.activeElement);
    const rectangles = targets.map((element) => (element.querySelector('[data-hit]') ?? element).getBoundingClientRect());
    const start = findStart(targets);
    const next = current < 0 && start ? targets.indexOf(start) : nextFocus(current, rectangles, key);
    if (next === current) app.querySelector('.sheet .body')?.scrollBy(0, DIRECTIONS[key][1] * SHEET_SCROLL);
    targets[next]?.focus();
  };
  const applyFullScreen = () => {
    const wasOnButton = document.activeElement?.matches('.expand');
    const isOffered = offersFullScreen({ enabled: document.fullscreenEnabled, embedded, installed: installed.matches, full: document.fullscreenElement });
    root.toggleAttribute('data-expandable', isOffered);
    if (wasOnButton && !isOffered) findStart(findTargets())?.focus();
  };
  const buttons = {
    a: () => {
      const targets = findTargets();
      press(targets.find((element) => element === document.activeElement) ?? findMain(targets));
    },
    b: () => {
      const close = app.querySelector('[data-close]');
      if (close) press(close);
      else onBack();
    },
  };

  versions.addEventListener('click', ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    choice = button.dataset.frameChoice;
    writeFrame(storage, choice);
    applyFrame();
  });
  root.querySelectorAll('[data-key]').forEach((button) => {
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', () => {
      root.dataset.choosing = '';
      const { key } = button.dataset;
      if (buttons[key]) buttons[key]();
      else move(key);
    });
  });
  app.addEventListener('pointerdown', () => delete root.dataset.choosing);
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape' && !document.fullscreenElement) buttons.b();
    if (!DIRECTIONS[event.key] || event.target.matches('input')) return;
    event.preventDefault();
    root.dataset.choosing = '';
    move(event.key);
  });
  phone.addEventListener('change', applyFrame);
  wideScreen.addEventListener('change', applyFrame);
  installed.addEventListener('change', applyFullScreen);
  document.addEventListener('fullscreenchange', applyFullScreen);
  new ResizeObserver(measure).observe(app);
  applyFrame();
  applyFullScreen();
}
