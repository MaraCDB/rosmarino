import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRAME_KEY, enterFullScreen, isEmbedded, nextFocus, offersFullScreen, readFrame, readShape, writeFrame } from '../site/device.js';

const square = (x, y) => ({ x, y, width: 50, height: 50 });
const blockedStorage = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
};

test('only the two known addresses mean that the game is inside another page', () => {
  assert.deepEqual(['#incorporato', '#console', '', '#altro'].map(isEmbedded), [true, true, false, false]);
});

test('full screen is offered only when it is allowed and not already there', () => {
  const allowed = { enabled: true, embedded: false, installed: false, full: null };
  assert.equal(offersFullScreen(allowed), true);
  for (const change of [{ enabled: false }, { enabled: undefined }, { embedded: true }, { installed: true }, { full: {} }]) {
    assert.equal(offersFullScreen({ ...allowed, ...change }), false);
  }
});

test('full screen is asked at once and a refusal is ignored', async () => {
  const asked = [];
  const entering = enterFullScreen({ requestFullscreen: (options) => { asked.push(options); return Promise.reject(new TypeError('refused')); } });
  assert.deepEqual(asked, [{ navigationUI: 'hide' }]);
  await entering;
  await enterFullScreen({});
});

test('the shape tells wide from tall and short from high', () => {
  assert.deepEqual(readShape(812, 375), { landscape: true, short: true, albumDrawing: 'low' });
  assert.deepEqual(readShape(375, 640), { landscape: false, short: true, albumDrawing: 'short' });
  assert.deepEqual(readShape(375, 812), { landscape: false, short: false, albumDrawing: 'portrait' });
});

test('right moves to the nearest object on the right', () => {
  const targets = [square(100, 100), square(300, 100), square(200, 100), square(0, 100), square(170, 300)];
  assert.equal(nextFocus(0, targets, 'ArrowRight'), 2);
  assert.equal(nextFocus(0, targets, 'ArrowLeft'), 3);
  assert.equal(nextFocus(0, targets, 'ArrowDown'), 4);
});

test('up and left from the big button reach the wide object beside it, and the house comes after', () => {
  const house = { x: 217, y: 140, width: 46, height: 46 };
  const object = { x: 450, y: 289, width: 395, height: 368 };
  const lowObject = { x: 450, y: 362, width: 395, height: 285 };
  [438, 447, 456].forEach((y) => [object, lowObject].forEach((target) => {
    const targets = [house, target, { x: 897, y, width: 176, height: 52 }];
    assert.equal(nextFocus(2, targets, 'ArrowUp'), 1);
    assert.equal(nextFocus(2, targets, 'ArrowLeft'), 1);
    assert.equal(nextFocus(1, targets, 'ArrowLeft'), 0);
  }));
});

test('an object that sticks out only a little is not in that direction', () => {
  const targets = [square(0, 100), { x: 100, y: 60, width: 50, height: 130 }];
  assert.equal(nextFocus(0, targets, 'ArrowUp'), 0);
});

test('no object in that direction keeps the current one', () => {
  assert.equal(nextFocus(1, [square(0, 0), square(100, 0)], 'ArrowRight'), 1);
  assert.equal(nextFocus(1, [square(0, 0), square(100, 0)], 'ArrowUp'), 1);
});

test('with nothing chosen the first object is taken, if there is one', () => {
  assert.equal(nextFocus(-1, [square(0, 0), square(100, 0)], 'ArrowUp'), 0);
  assert.equal(nextFocus(-1, [], 'ArrowUp'), -1);
});

test('a blocked storage gives the phone frame', () => {
  assert.equal(readFrame(blockedStorage), 'phone');
  assert.equal(readFrame(null), 'phone');
  assert.doesNotThrow(() => writeFrame(blockedStorage, 'console'));
  assert.doesNotThrow(() => writeFrame(null, 'console'));
});

test('an unknown saved frame gives the phone frame', () => {
  assert.equal(readFrame({ getItem: () => 'tablet' }), 'phone');
});

test('the chosen frame is read back', () => {
  const values = {};
  const storage = { getItem: (key) => values[key] ?? null, setItem: (key, value) => { values[key] = value; } };
  writeFrame(storage, 'console');
  assert.deepEqual(values, { [FRAME_KEY]: 'console' });
  assert.equal(readFrame(storage), 'console');
});
