import test from 'node:test';
import assert from 'node:assert/strict';
import { serveMap, onRequestGet, CACHE_CONTROL, MAX_AGE } from '../functions/map/[property].js';
import { mapVersion } from '../src/data/landmarks.js';

const KEY = 'SECRET-KEY-do-not-leak';
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3]);
const origin = 'https://redesign-1.housed-site.pages.dev';
const req = (path) => new Request(origin + path);

// A Cache that keeps Responses by URL, like caches.default does for a GET.
const fakeCache = () => {
  const m = new Map();
  return { m, match: async (r) => m.get(r.url)?.clone(), put: async (r, res) => { m.set(r.url, res); } };
};
const googleOk = (calls) => async (url, init) => { calls.push({ url, init }); return new Response(PNG, { status: 200, headers: { 'Content-Type': 'image/png' } }); };
const run = (property, o = {}) => serveMap({ request: req(`/map/${property}`), params: { property }, env: { MAPS_STATIC_KEY: KEY }, cache: fakeCache(), ...o });
const noKeyLeak = async (res) => {
  const all = `${await res.clone().text()} ${[...res.headers].join(' ')}`;
  assert.ok(!all.includes(KEY) && !all.includes('maps.googleapis.com'), 'key or Google URL in the response');
};

test('a known property builds the Static Maps URL from the landmarks data and calls Google with the key and the www referer', async () => {
  const calls = [];
  const res = await run('infinity.png', { fetchImpl: googleOk(calls) });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  const u = new URL(calls[0].url);
  assert.equal(u.origin + u.pathname, 'https://maps.googleapis.com/maps/api/staticmap');
  assert.equal(u.searchParams.get('key'), KEY);
  assert.equal(u.searchParams.get('size'), '600x300');
  assert.equal(u.searchParams.get('scale'), '2');
  assert.equal(u.searchParams.getAll('markers').length, 9); // the PG plus eight places (18 Dec 2026)
  assert.equal(calls[0].init.headers.Referer, 'https://www.housed.co.in/');
  assert.equal(calls[0].init.redirect, 'manual'); // workerd accepts only follow or manual; a redirect then reads as a non-OK status
  assert.deepEqual(new Uint8Array(await res.arrayBuffer()), PNG);
});

test('both properties work and use their own coordinates', async () => {
  const urls = [];
  for (const p of ['infinity.png', 'goodluck.png']) await run(p, { fetchImpl: async (u) => { urls.push(u); return new Response(PNG, { headers: { 'Content-Type': 'image/png' } }); } });
  assert.notEqual(urls[0], urls[1]);
  assert.equal(urls.length, 2);
});

test('the success response is an image cached for 30 days at the edge and in browsers', async () => {
  const res = await run('goodluck.png', { fetchImpl: googleOk([]) });
  assert.equal(res.headers.get('Content-Type'), 'image/png');
  assert.equal(res.headers.get('Cache-Control'), 'public, max-age=2592000, stale-while-revalidate=86400');
  assert.equal(MAX_AGE, 30 * 24 * 3600);
  assert.equal(CACHE_CONTROL, res.headers.get('Cache-Control'));
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  await noKeyLeak(res);
});

test('the second request is served from the cache and Google is not called again', async () => {
  const calls = [], cache = fakeCache(), pending = [];
  const o = { cache, fetchImpl: googleOk(calls), waitUntil: (p) => pending.push(p) };
  await run('infinity.png', o);
  await Promise.all(pending);
  const again = await run('infinity.png', o);
  assert.equal(calls.length, 1);
  assert.equal(again.status, 200);
  assert.equal(again.headers.get('Cache-Control'), CACHE_CONTROL);
  assert.deepEqual(new Uint8Array(await again.arrayBuffer()), PNG);
});

test('a query string does not mint a new cache entry or a new Google call', async () => {
  const calls = [], cache = fakeCache(), pending = [];
  const o = { cache, fetchImpl: googleOk(calls), waitUntil: (p) => pending.push(p) };
  await serveMap({ request: req('/map/infinity.png?a=1'), params: { property: 'infinity.png' }, env: { MAPS_STATIC_KEY: KEY }, ...o });
  await Promise.all(pending);
  await serveMap({ request: req('/map/infinity.png?b=2'), params: { property: 'infinity.png' }, env: { MAPS_STATIC_KEY: KEY }, ...o });
  assert.equal(calls.length, 1);
  assert.deepEqual([...cache.m.keys()], [`${origin}/map/infinity.png?v=${mapVersion('infinity')}`]);
});

test('unknown properties are a 404 and never reach Google or the cache', async () => {
  for (const p of ['nope.png', 'infinity', 'infinity.jpg', '..png', '__proto__.png', 'constructor.png', 'toString.png', 'INFINITY.png', '', undefined]) {
    const calls = [];
    const res = await run(p, { fetchImpl: googleOk(calls) });
    assert.equal(res.status, 404, String(p));
    assert.equal(calls.length, 0, String(p));
    assert.equal(res.headers.get('Cache-Control'), 'no-store');
    await noKeyLeak(res);
  }
});

test('Google errors are a 502 without the key, the URL or Google\'s body, and are not cached', async () => {
  for (const [status, type, body] of [[403, 'application/json', `{"error":"The referer is not allowed, key ${KEY}"}`], [500, 'text/html', 'oops'], [429, 'text/plain', KEY]]) {
    const cache = fakeCache(), logs = [], realErr = console.error;
    console.error = (...a) => logs.push(a.join(' '));
    try {
      const res = await run('infinity.png', { cache, fetchImpl: async () => new Response(body, { status, headers: { 'Content-Type': type } }) });
      assert.equal(res.status, 502);
      assert.equal(res.headers.get('Cache-Control'), 'no-store');
      assert.equal(await res.text(), 'Map unavailable');
      assert.equal(cache.m.size, 0);
      assert.ok(logs.length && logs.every((l) => !l.includes(KEY) && !l.includes('maps.googleapis.com')), 'log leaks');
    } finally { console.error = realErr; }
  }
});

test('a redirect from Google is a 502, not followed', async () => {
  const res = await run('infinity.png', { fetchImpl: async () => new Response(null, { status: 302, headers: { Location: 'https://example.com/x.png', 'Content-Type': 'image/png' } }) });
  assert.equal(res.status, 502);
});

test('a 200 that is not an image (an HTML or JSON error page) is a 502', async () => {
  const res = await run('infinity.png', { fetchImpl: async () => new Response('<html>', { status: 200, headers: { 'Content-Type': 'text/html' } }) });
  assert.equal(res.status, 502);
  await noKeyLeak(res);
});

test('a network failure whose message carries the URL is a 502 and the message is not logged or returned', async () => {
  const logs = [], realErr = console.error;
  console.error = (...a) => logs.push(a.join(' '));
  try {
    const res = await run('infinity.png', { fetchImpl: async (u) => { throw new TypeError(`fetch failed for ${u}`); } });
    assert.equal(res.status, 502);
    assert.equal(await res.text(), 'Map unavailable');
    assert.ok(logs.every((l) => !l.includes(KEY)));
  } finally { console.error = realErr; }
});

test('without the secret the answer is a 502, Google is not called, and nothing is cached', async () => {
  const calls = [], cache = fakeCache(), realErr = console.error;
  console.error = () => {};
  try {
    for (const env of [{}, { MAPS_STATIC_KEY: '' }, undefined]) {
      const res = await serveMap({ request: req('/map/infinity.png'), params: { property: 'infinity.png' }, env, cache, fetchImpl: googleOk(calls) });
      assert.equal(res.status, 502);
      assert.equal(res.headers.get('Cache-Control'), 'no-store');
    }
  } finally { console.error = realErr; }
  assert.equal(calls.length, 0);
  assert.equal(cache.m.size, 0);
});

test('a cached image is served even if the secret is gone (the edge copy outlives a rotation)', async () => {
  const cache = fakeCache(), pending = [];
  await run('infinity.png', { cache, fetchImpl: googleOk([]), waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
  const res = await serveMap({ request: req('/map/infinity.png'), params: { property: 'infinity.png' }, env: {}, cache, fetchImpl: async () => { throw new Error('should not be called'); } });
  assert.equal(res.status, 200);
});

test('onRequestGet wires the Pages context: caches.default, env, params, waitUntil', async () => {
  const pending = [], store = fakeCache(), realCaches = globalThis.caches, realFetch = globalThis.fetch;
  globalThis.caches = { default: store };
  globalThis.fetch = googleOk([]);
  try {
    const res = await onRequestGet({ request: req('/map/goodluck.png'), params: { property: 'goodluck.png' }, env: { MAPS_STATIC_KEY: KEY }, waitUntil: (p) => pending.push(p) });
    assert.equal(res.status, 200);
    assert.equal(pending.length, 1);
    await Promise.all(pending);
    assert.equal(store.m.size, 1);
  } finally { globalThis.caches = realCaches; globalThis.fetch = realFetch; }
});
