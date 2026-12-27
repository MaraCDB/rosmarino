import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../reference/rosmarino.html', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*)<\/script>/)[1];
const exportSnippet = `
globalThis.old = {
  ITEMS, PLANTS, R, YIELD, PACK, TOOLS, LV, STARS, PAGES, WHO, TRO, SKIN, COL, HAIR, SEASON,
  act, uses, price, lacks, open_, level, stars, newOrder, serve,
  getState: () => S,
};`;

function createStorage(saved) {
  const values = new Map(saved == null ? [] : [['rosmarino-v1', saved]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
  };
}

/**
 * Runs the previous version of the game without a page.
 * `month` is zero based, like Date.getMonth().
 */
export function loadOldGame({ random = () => 0.5, month = 0, saved = null, now = () => 0 } = {}) {
  const storage = createStorage(saved);
  const element = { innerHTML: '', style: {}, setAttribute() {} };
  class FakeDate {
    static now() { return now(); }
    getMonth() { return month; }
  }
  const context = vm.createContext({
    document: { querySelector: () => element, addEventListener() {} },
    localStorage: storage,
    scrollTo() {},
    Date: FakeDate,
    fakeRandom: random,
  });
  vm.runInContext('Math.random = fakeRandom;', context);
  vm.runInContext(script + exportSnippet, context);
  return { ...context.old, storage };
}
