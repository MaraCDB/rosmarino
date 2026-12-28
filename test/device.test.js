import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FRAME_KEY, nextFocus, readFrame, readShape, writeFrame } from '../site/device.js';

const square = (x, y) => ({ x, y, width: 50, height: 50 });
const blockedStorage = {
  getItem() { throw new Error('blocked'); },
  setItem() { throw new Error('blocked'); },
};

test('the shape tells wide from tall and short from high', () => {
  assert.deepEqual(readShape(812, 375), { landscape: true, short: true });
  assert.deepEqual(readShape(375, 640), { landscape: false, short: true });
  assert.deepEqual(readShape(375, 641), { landscape: false, short: false });
});

test('right moves to the nearest object on the right', () => {
  const targets = [square(100, 100), square(300, 100), square(200, 100), square(0, 100), square(170, 300)];
  assert.equal(nextFocus(0, targets, 'ArrowRight'), 2);
  assert.equal(nextFocus(0, targets, 'ArrowLeft'), 3);
  assert.equal(nextFocus(0, targets, 'ArrowDown'), 4);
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
