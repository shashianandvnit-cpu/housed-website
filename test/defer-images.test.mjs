// Behaviour of src/scripts/defer-images.js: below-the-fold photos and the map start loading only after the page's own load event.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../src/scripts/defer-images.js', import.meta.url), 'utf8');
const PLACEHOLDER = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

function img(attrs) {
  const a = { ...attrs };
  return { a, log: [], getAttribute: (k) => (k in a ? a[k] : null), setAttribute(k, v) { a[k] = String(v); this.log.push(['set', k]); }, removeAttribute(k) { delete a[k]; this.log.push(['remove', k]); } };
}
function page({ readyState = 'loading', images = [] } = {}) {
  const listeners = {}, timers = [];
  const sandbox = {
    window: { addEventListener: (t, f) => (listeners[t] ||= []).push(f) },
    document: { readyState, querySelectorAll: (sel) => (sel === 'img[data-src]' ? images.filter((i) => 'data-src' in i.a) : []) },
    setTimeout: (f) => timers.push(f),
  };
  vm.runInNewContext(code, sandbox);
  return { fireLoad: () => (listeners.load || []).forEach((f) => f()), flush: () => { while (timers.length) timers.shift()(); }, listeners, timers };
}
const photo = () => img({ src: PLACEHOLDER, 'data-src': '/img/g/infinity/07_room-800.webp', 'data-srcset': '/img/g/infinity/07_room-400.webp 400w, /img/g/infinity/07_room-800.webp 800w', sizes: '110px', loading: 'lazy', width: '800', height: '600' });
const map = () => img({ src: PLACEHOLDER, 'data-src': '/map/infinity.png?v=abc', loading: 'lazy', width: '600', height: '300' });

test('nothing is requested before the load event: src stays the placeholder, data-src stays', () => {
  const a = photo(), p = page({ images: [a, map()] });
  p.flush();
  assert.equal(a.a.src, PLACEHOLDER);
  assert.ok('data-src' in a.a && !('srcset' in a.a));
  assert.equal(p.listeners.load.length, 1);
});

test('after load and one tick every held image gets its srcset and src, and loses the data attributes', () => {
  const a = photo(), m = map(), p = page({ images: [a, m] });
  p.fireLoad();
  assert.equal(p.timers.length, 1, 'work is queued for after the load handlers, not done inside them');
  assert.equal(a.a.src, PLACEHOLDER);
  p.flush();
  assert.equal(a.a.src, '/img/g/infinity/07_room-800.webp');
  assert.equal(a.a.srcset, '/img/g/infinity/07_room-400.webp 400w, /img/g/infinity/07_room-800.webp 800w');
  assert.ok(!('data-src' in a.a) && !('data-srcset' in a.a));
  assert.equal(a.a.sizes, '110px'); assert.equal(a.a.width, '800'); assert.equal(a.a.height, '600'); assert.equal(a.a.loading, 'lazy');
  assert.equal(m.a.src, '/map/infinity.png?v=abc');
  assert.ok(!('srcset' in m.a), 'the map has no srcset and gets none');
  assert.ok(!('data-src' in m.a));
});

test('srcset is set before src, so the browser picks the right candidate in one request', () => {
  const a = photo(), p = page({ images: [a] });
  p.fireLoad(); p.flush();
  const order = a.log.filter((l) => l[0] === 'set').map((l) => l[1]);
  assert.deepEqual(order, ['srcset', 'src']);
});

test('a page that already finished loading starts on the next tick, without waiting for an event', () => {
  const a = photo(), p = page({ readyState: 'complete', images: [a] });
  assert.equal(p.timers.length, 1);
  assert.deepEqual(p.listeners, {});
  p.flush();
  assert.equal(a.a.src, '/img/g/infinity/07_room-800.webp');
});

test('a page with no held images registers nothing', () => {
  const p = page({ images: [] });
  assert.deepEqual(p.listeners, {});
  assert.equal(p.timers.length, 0);
});

test('running twice does nothing the second time (the data attributes are gone)', () => {
  const a = photo(), p = page({ images: [a] });
  p.fireLoad(); p.flush();
  const before = JSON.stringify(a.a);
  p.fireLoad(); p.flush();
  assert.equal(JSON.stringify(a.a), before);
});
