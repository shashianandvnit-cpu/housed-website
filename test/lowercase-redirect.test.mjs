// AI-40 W1.4: a capitalised path is 301'd to its lowercase form in one hop; everything else passes through; the Worker is kept off the asset paths.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lowercaseRedirect, onRequest } from '../functions/_middleware.js';

const r = (path, method = 'GET') => lowercaseRedirect(new Request('https://www.housed.co.in' + path, { method }));
test('a capital letter anywhere in the path is a 301 to the lowercase path, query string kept', () => {
  for (const [from, to] of [['/PG-in-Kharadi', '/pg-in-kharadi'], ['/pg-in-Kharadi', '/pg-in-kharadi'], ['/Girls-PG-in-Viman-Nagar?utm_source=x&gclid=ABC', '/girls-pg-in-viman-nagar?utm_source=x&gclid=ABC'], ['/FAQ', '/faq']]) {
    const res = r(from); assert.equal(res.status, 301, from); assert.equal(res.headers.get('location'), 'https://www.housed.co.in' + to, from);
  }
});
test('one hop: a capitalised path with a trailing slash or .html lands on the final URL, not on another redirect', () => {
  assert.equal(r('/PG-in-Kharadi/').headers.get('location'), 'https://www.housed.co.in/pg-in-kharadi');
  assert.equal(r('/PG-in-Kharadi.html').headers.get('location'), 'https://www.housed.co.in/pg-in-kharadi');
});
test('lowercase paths, the home page and non-GET requests are not touched', () => {
  for (const p of ['/', '/pg-in-kharadi', '/pg-in-kharadi/', '/pg-in-kharadi?utm_campaign=Gbp_Kharadi', '/img/g/infinity/01_exterior-800.webp']) assert.equal(r(p), null, p);
  assert.equal(r('/PG-in-Kharadi', 'POST'), null);
});
test('onRequest passes a normal request on and redirects a capitalised one', async () => {
  let nexts = 0; const next = async () => { nexts++; return new Response('page'); };
  assert.equal((await onRequest({ request: new Request('https://www.housed.co.in/pg-in-kharadi'), next })).status, 200);
  assert.equal((await onRequest({ request: new Request('https://www.housed.co.in/PG-in-Kharadi'), next })).status, 301);
  assert.equal(nexts, 1);
});
test('_routes.json sends page requests to the Worker and keeps images, fonts and the AI files off it', () => {
  const j = JSON.parse(fs.readFileSync(new URL('../public/_routes.json', import.meta.url), 'utf8'));
  assert.equal(j.version, 1); assert.deepEqual(j.include, ['/*']);
  for (const p of ['/img/*', '/fonts/*', '/ai/*', '/.well-known/*']) assert.ok(j.exclude.includes(p), p);
  assert.ok(j.include.length + j.exclude.length <= 100);
});
