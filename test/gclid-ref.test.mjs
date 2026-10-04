// Behaviour of src/scripts/gclid-ref.js, run as the browser runs it: one inline script per page load.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../src/scripts/gclid-ref.js', import.meta.url), 'utf8');
const DAY = 24 * 60 * 60 * 1000;
const T0 = 1_790_000_000_000;
const WA = 'https://wa.me/918000580800?text=Hi%20Housed%20Infinity';

function makeStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), keys: () => [...m.keys()] };
}

// One page load. `store` is the browser's localStorage and survives between calls; `storage: 'blocked'` makes it throw.
function visit({ search = '', store = makeStore(), now = T0, storage = 'ok' } = {}) {
  const anchors = [{ href: WA }, { href: 'https://www.housed.co.in/faq' }];
  const session = makeStore();
  const window = { sessionStorage: session };
  if (storage === 'ok') window.localStorage = store;
  else Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  const clock = { now };
  const sandbox = {
    window, location: { search }, URLSearchParams, URL, Math, Date: { now: () => clock.now },
    document: { readyState: 'complete', addEventListener() {}, querySelectorAll: () => anchors.filter((a) => a.href.includes('wa.me/')) },
  };
  vm.runInNewContext(code, sandbox);
  return { store, session, clock, wa: anchors[0].href, attr: () => ({ ...window.housedAttr() }) }; // copied into this realm so deepEqual compares plain objects
}

test('a gclid landing stores the id, its type and the ref under the same keys, in localStorage', () => {
  const v = visit({ search: '?gclid=WEBTEST06' });
  assert.equal(v.store.getItem('housed_gclid'), 'WEBTEST06');
  assert.equal(v.store.getItem('housed_clid_type'), 'gclid');
  assert.equal(v.store.getItem('housed_ref'), 'H3YDWK');
  assert.deepEqual(v.session.keys(), [], 'nothing goes to sessionStorage any more');
});

test('the ref code is the one the live site produced before the move', () => {
  assert.equal(visit({ search: '?gclid=WEBTEST05' }).store.getItem('housed_ref'), '5Q3WLU');
  assert.equal(visit({ search: '?gclid=WEBTEST06' }).wa, WA + '%20Ref%20G-H3YDWK');
});

test('the form gets each click id type in its own field', () => {
  assert.deepEqual(visit({ search: '?gclid=G1' }).attr(), { gclid: 'G1', gbraid: '', wbraid: '', utm_campaign: '', utm_term: '' });
  assert.deepEqual(visit({ search: '?gbraid=GB1' }).attr(), { gclid: '', gbraid: 'GB1', wbraid: '', utm_campaign: '', utm_term: '' });
  assert.deepEqual(visit({ search: '?wbraid=WB1' }).attr(), { gclid: '', gbraid: '', wbraid: 'WB1', utm_campaign: '', utm_term: '' });
  assert.deepEqual(visit().attr(), { gclid: '', gbraid: '', wbraid: '', utm_campaign: '', utm_term: '' });
});

test('a return visit inside 30 days, in a new tab with no parameters, still carries the click', () => {
  const first = visit({ search: '?gclid=WEBTEST06&utm_campaign=123&utm_term=pg%20in%20kharadi' });
  const back = visit({ store: first.store, now: T0 + 29 * DAY });
  assert.deepEqual(back.attr(), { gclid: 'WEBTEST06', gbraid: '', wbraid: '', utm_campaign: '123', utm_term: 'pg in kharadi' });
  assert.equal(back.wa, WA + '%20Ref%20G-H3YDWK');
});

test('after 30 days the stored click is deleted and nothing is tagged', () => {
  const first = visit({ search: '?gclid=WEBTEST06&utm_campaign=123' });
  const late = visit({ store: first.store, now: T0 + 30 * DAY + 1 });
  assert.deepEqual(late.attr(), { gclid: '', gbraid: '', wbraid: '', utm_campaign: '', utm_term: '' });
  assert.equal(late.wa, WA);
  assert.deepEqual(late.store.keys(), []);
});

test('a page left open past the expiry stops reporting the click', () => {
  const v = visit({ search: '?gclid=G1' });
  v.clock.now = T0 + 31 * DAY;
  assert.equal(v.attr().gclid, '');
});

test('a visit without ad parameters does not extend the 30 days', () => {
  const first = visit({ search: '?gclid=G1' });
  visit({ store: first.store, now: T0 + 20 * DAY });
  assert.equal(visit({ store: first.store, now: T0 + 31 * DAY }).attr().gclid, '');
});

test('a new click replaces the old one, including its campaign values', () => {
  const first = visit({ search: '?gclid=OLD&utm_campaign=111&utm_term=old%20term' });
  const second = visit({ search: '?gbraid=NEW', store: first.store, now: T0 + 5 * DAY });
  assert.deepEqual(second.attr(), { gclid: '', gbraid: 'NEW', wbraid: '', utm_campaign: '', utm_term: '' });
  assert.equal(visit({ store: first.store, now: T0 + 34 * DAY }).attr().gbraid, 'NEW', 'the 30 days run from the new click');
});

test('utm values are cleaned and capped at 80 characters, with or without a click id', () => {
  const v = visit({ search: '?utm_campaign=12|3=4&utm_term=' + 'k'.repeat(100) });
  assert.equal(v.attr().utm_campaign, '1234');
  assert.equal(v.attr().utm_term, 'k'.repeat(80));
  assert.equal(visit({ store: v.store, now: T0 + 29 * DAY }).attr().utm_campaign, '1234');
  assert.equal(visit({ store: v.store, now: T0 + 31 * DAY }).attr().utm_campaign, '');
});

test('a utm-only landing does not lengthen the life of an earlier click id', () => {
  const first = visit({ search: '?gclid=G1' });
  visit({ search: '?utm_campaign=999', store: first.store, now: T0 + 20 * DAY });
  assert.equal(visit({ store: first.store, now: T0 + 31 * DAY }).attr().gclid, '');
});

test('storage that refuses writes: the landing page is served from memory', () => {
  const store = makeStore();
  store.setItem = () => { throw new Error('quota'); };
  const v = visit({ search: '?gbraid=GB1&utm_term=pg', store });
  assert.deepEqual(v.attr(), { gclid: '', gbraid: 'GB1', wbraid: '', utm_campaign: '', utm_term: 'pg' });
});

test('click ids keep only word characters and hyphens', () => {
  assert.equal(visit({ search: '?gclid=' + encodeURIComponent('Ab-1_2<script>') }).attr().gclid, 'Ab-1_2script');
});

test('with storage blocked the landing page still tags WhatsApp and feeds the form, and nothing throws', () => {
  const v = visit({ search: '?gclid=WEBTEST06&utm_campaign=123', storage: 'blocked' });
  assert.equal(v.wa, WA + '%20Ref%20G-H3YDWK');
  assert.deepEqual(v.attr(), { gclid: 'WEBTEST06', gbraid: '', wbraid: '', utm_campaign: '123', utm_term: '' });
});
