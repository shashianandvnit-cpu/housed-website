// Behaviour of src/scripts/gclid-ref.js, run as the browser runs it: one inline script per page load.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../src/scripts/gclid-ref.js', import.meta.url), 'utf8');
const DAY = 24 * 60 * 60 * 1000;
const T0 = 1_790_000_000_000;
const WA = 'https://wa.me/918000580800?text=Hi%20Housed%20Infinity%20PG';
const PING_WA = 'https://api.housed.co.in/c?k=wa&p=home';
const PING_CALL = 'https://api.housed.co.in/c?k=call&p=pg-in-kharadi';

function makeStore() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k), keys: () => [...m.keys()] };
}

// One page load. `store` is the browser's localStorage and survives between calls; `storage: 'blocked'` makes it throw.
function visit({ search = '', pathname = '/', store = makeStore(), now = T0, storage = 'ok' } = {}) {
  const anchors = [{ href: WA }, { href: 'https://www.housed.co.in/faq' }];
  const pingers = [PING_WA, PING_CALL, 'https://example.com/c?k=wa&p=home'].map((p) => ({ ping: p, getAttribute(n) { return this[n]; }, setAttribute(n, v) { this[n] = v; } }));
  const session = makeStore();
  const window = { sessionStorage: session };
  if (storage === 'ok') window.localStorage = store;
  else Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  const clock = { now };
  const sandbox = {
    window, location: { search, pathname }, URLSearchParams, URL, Math, Date: { now: () => clock.now },
    document: { readyState: 'complete', addEventListener() {}, querySelectorAll: (sel) => (sel === 'a[ping]' ? pingers : anchors.filter((a) => a.href.includes('wa.me/'))) },
  };
  vm.runInNewContext(code, sandbox);
  return { store, session, clock, wa: anchors[0].href, pings: () => pingers.map((p) => p.ping), attr: () => ({ ...window.housedAttr() }) }; // copied into this realm so deepEqual compares plain objects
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

test('after 30 days the stored click is deleted, no ad code is tagged, and the visit falls back to the organic page code (U2)', () => {
  const first = visit({ search: '?gclid=WEBTEST06&utm_campaign=123' });
  const late = visit({ store: first.store, now: T0 + 30 * DAY + 1 });
  assert.deepEqual(late.attr(), { gclid: '', gbraid: '', wbraid: '', utm_campaign: '', utm_term: '' });
  assert.equal(late.wa, `${WA}%20Ref%20O-W-home`);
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

test('while a click id is stored, a utm-only landing changes nothing', () => {
  const first = visit({ search: '?gclid=G1&utm_campaign=111&utm_term=pg%20kharadi' });
  const tagged = visit({ search: '?utm_campaign=999', store: first.store, now: T0 + 20 * DAY });
  assert.deepEqual(tagged.attr(), { gclid: 'G1', gbraid: '', wbraid: '', utm_campaign: '111', utm_term: 'pg kharadi' });
  assert.equal(visit({ store: first.store, now: T0 + 31 * DAY }).attr().gclid, '', 'and it does not lengthen the click id');
});

test('without a click id, a tagged landing replaces the campaign pair as a unit and starts its own 30 days', () => {
  const first = visit({ search: '?utm_campaign=111&utm_term=old%20term' });
  const second = visit({ search: '?utm_campaign=222', store: first.store, now: T0 + 10 * DAY });
  assert.deepEqual(second.attr(), { gclid: '', gbraid: '', wbraid: '', utm_campaign: '222', utm_term: '' });
  assert.equal(visit({ store: first.store, now: T0 + 39 * DAY }).attr().utm_campaign, '222');
  assert.equal(visit({ store: first.store, now: T0 + 41 * DAY }).attr().utm_campaign, '');
});

test('reloading the landing URL does not restart the 30 days', () => {
  const first = visit({ search: '?gclid=G1&utm_campaign=111' });
  const again = visit({ search: '?gclid=G1&utm_campaign=111', store: first.store, now: T0 + 25 * DAY });
  assert.equal(again.attr().gclid, 'G1');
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

test('every counter ping gets &cid=<stored click id>, and only that host', () => {
  const v = visit({ search: '?gclid=WEBTEST06' });
  assert.deepEqual(v.pings(), [PING_WA + '&cid=WEBTEST06', PING_CALL + '&cid=WEBTEST06', 'https://example.com/c?k=wa&p=home']);
  assert.deepEqual(visit({ search: '?gbraid=GB1' }).pings().slice(0, 1), [PING_WA + '&cid=GB1']);
});

test('a return visit inside 30 days still tags the pings; with no stored click they stay as built', () => {
  const first = visit({ search: '?gclid=G1' });
  assert.equal(visit({ store: first.store, now: T0 + 29 * DAY }).pings()[0], PING_WA + '&cid=G1');
  assert.deepEqual(visit().pings(), [PING_WA, PING_CALL, 'https://example.com/c?k=wa&p=home']);
  assert.equal(visit({ store: first.store, now: T0 + 31 * DAY }).pings()[0], PING_WA);
});

// ---- U2 organic attribution (15 Nov 2026): no ad click -> "Ref O-W-<page>"; an ad click keeps "Ref G-<ref>" ----
const refOf = (href) => decodeURIComponent(new URL(href).searchParams.get('text')).match(/Ref (\S+)$/)?.[1];

test('U2: a visit with no ad click tags the WhatsApp link with the page code, home for /', () => {
  assert.equal(refOf(visit({ pathname: '/' }).wa), 'O-W-home');
  assert.equal(refOf(visit({ pathname: '/pg-in-kharadi' }).wa), 'O-W-pg-in-kharadi');
  assert.equal(refOf(visit({ pathname: '/girls-pg-in-viman-nagar/' }).wa), 'O-W-girls-pg-in-viman-nagar');
});

test('U2: an ad click keeps the G- code and no organic code', () => {
  const r = refOf(visit({ search: '?gclid=WEBTEST06', pathname: '/pg-in-kharadi' }).wa);
  assert.equal(r, 'G-H3YDWK');
});

test('U2: the page code is lower case, word characters and hyphens only, at most 40 characters', () => {
  const r = refOf(visit({ pathname: '/Weird_Page.Name/' + 'x'.repeat(60) }).wa);
  assert.match(r, /^O-W-[a-z0-9-]{1,40}$/);
});

test('U2: an organic visit stores nothing and reports no click id', () => {
  const v = visit({ pathname: '/' });
  assert.equal(v.attr().gclid, '');
  assert.equal(v.store.getItem('housed_ref'), null, 'an organic visit stores nothing');
});
