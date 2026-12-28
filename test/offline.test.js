import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { saveForOffline } from '../site/device.js';

const SITE = new URL('../site/', import.meta.url);
const SCOPE = 'https://lab.example/rosmarino/';
const source = readFileSync(new URL('sw.js', SITE), 'utf8');
const currentCache = source.match(/const CACHE = '([^']+)'/)[1];

const siteFiles = (folder = '') => readdirSync(new URL(folder, SITE), { withFileTypes: true })
  .flatMap((entry) => (entry.isDirectory() ? siteFiles(`${folder}${entry.name}/`) : [`${folder}${entry.name}`]));

const startWorker = ({ cacheNames = [], fetch = async () => { throw new TypeError('offline'); } } = {}) => {
  const stores = new Map(cacheNames.map((name) => [name, new Map()]));
  const listeners = {};
  const added = [];
  const urlOf = (request) => new URL(request.url ?? request, SCOPE).href.split('?')[0];
  const open = async (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const entries = stores.get(name);
    return {
      addAll: async (requests) => requests.forEach((request) => { added.push(request); entries.set(urlOf(request), `saved ${request.url}`); }),
      match: async (request) => entries.get(urlOf(request)),
      put: async (request, response) => { entries.set(urlOf(request), response); },
    };
  };
  const self = {
    addEventListener: (type, listener) => { listeners[type] = listener; },
    registration: { scope: SCOPE }, clients: { claim: async () => {} }, skipWaiting: async () => {},
  };
  const caches = { open, keys: async () => [...stores.keys()], delete: async (name) => stores.delete(name) };
  runInNewContext(source, { self, caches, fetch, Request: class { constructor(url, options) { Object.assign(this, { url, ...options }); } } });
  const send = async (type, request) => {
    const waits = [];
    let answer;
    listeners[type]({ request, waitUntil: (promise) => waits.push(promise), respondWith: (promise) => { answer = promise; } });
    const response = await answer;
    await Promise.all(waits);
    return response;
  };
  return { send, added, stores };
};

test('every file of site is in the offline list', async () => {
  const worker = startWorker();
  await worker.send('install');
  const listed = worker.added.map(({ url }) => url);
  assert.deepEqual(listed.toSorted(), ['./', ...siteFiles().filter((file) => file !== 'sw.js')].toSorted());
  assert.ok(worker.added.every(({ cache }) => cache === 'reload'));
});

test('other games\' caches are never deleted', async () => {
  const others = ['top-pet-1', 'top-pop-3', 'fiori-rosmarino-1', 'rosmarino'];
  const worker = startWorker({ cacheNames: [...others, 'rosmarino-0', currentCache] });
  await worker.send('activate');
  assert.match(currentCache, /^rosmarino-\d+$/);
  assert.deepEqual([...worker.stores.keys()], [...others, currentCache]);
});

test('without network the saved copy answers, and only inside this game', async () => {
  const worker = startWorker();
  await worker.send('install');
  assert.equal(await worker.send('fetch', { method: 'GET', url: `${SCOPE}game.js?again` }), 'saved game.js');
  assert.equal(await worker.send('fetch', { method: 'GET', url: SCOPE }), 'saved ./');
  assert.equal(await worker.send('fetch', { method: 'GET', url: 'https://lab.example/top-pet/game.js' }), undefined);
  assert.equal(await worker.send('fetch', { method: 'POST', url: SCOPE }), undefined);
});

test('with the network a changed file is shown from the next opening', async () => {
  const fresh = { ok: true, clone: () => 'fresh' };
  const worker = startWorker({ fetch: async () => fresh });
  await worker.send('install');
  const request = { method: 'GET', url: `${SCOPE}game.js` };
  assert.equal(await worker.send('fetch', request), 'saved game.js');
  assert.equal(await worker.send('fetch', request), 'fresh');
});

test('the offline copy is not registered inside another page or from a local file', () => {
  const registered = [];
  const serviceWorker = { register: (file) => { registered.push(file); return Promise.reject(new Error('refused')); } };
  saveForOffline({ embedded: true, protocol: 'https:', serviceWorker });
  saveForOffline({ embedded: false, protocol: 'file:', serviceWorker });
  saveForOffline({ embedded: false, protocol: 'http:', serviceWorker: undefined });
  assert.deepEqual(registered, []);
  saveForOffline({ embedded: false, protocol: 'https:', serviceWorker });
  assert.deepEqual(registered, ['sw.js']);
});

test('the manifest, the page and the Lab card point to files that exist, with relative paths', () => {
  const manifest = JSON.parse(readFileSync(new URL('manifest.webmanifest', SITE), 'utf8'));
  assert.deepEqual([manifest.id, manifest.start_url, manifest.scope], ['./', './', './']);
  assert.deepEqual(manifest.icons.map(({ sizes, purpose }) => [sizes, purpose]), [['192x192', undefined], ['512x512', undefined], ['512x512', 'maskable']]);
  manifest.icons.forEach(({ src, sizes }) => {
    const png = readFileSync(new URL(src, SITE));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  });
  const links = [...readFileSync(new URL('index.html', SITE), 'utf8').matchAll(/<link [^>]*href="([^"]+)"/g)].map(([, href]) => href);
  assert.ok(links.includes('manifest.webmanifest'));
  links.forEach((href) => assert.ok(!href.startsWith('/') && existsSync(new URL(href, SITE)), href));
  const { output, card } = JSON.parse(readFileSync(new URL('../publish.json', import.meta.url), 'utf8'));
  assert.equal(output, 'site');
  assert.ok(existsSync(new URL(`../${card.logo}`, import.meta.url)));
});
