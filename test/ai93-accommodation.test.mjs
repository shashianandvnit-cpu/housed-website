// AI-93 (17 Nov 2026): one schema.org Accommodation per room type a property page shows, each with occupancy and leaseLength P3M; no rating, no review count.
import test from 'node:test';
import assert from 'node:assert/strict';
import { roomsFor, withRooms } from '../src/data/accommodation.js';

const text = (o) => JSON.stringify(o);

test('Infinity: Single AC (1 person) and Double Sharing AC (2 people), nothing else, never a non-AC room', () => {
  const r = roomsFor('infinity');
  assert.deepEqual(r.map((x) => x.name), ['Single AC room', 'Double Sharing AC room']);
  assert.deepEqual(r.map((x) => x.occupancy.value), [1, 2]);
  assert.ok(!/non-?\s?AC/i.test(text(r)));
});

test('Goodluck: Double and Triple only, even though the page also shows a single room', () => {
  const r = roomsFor('goodluck');
  assert.deepEqual(r.map((x) => x.name), ['Double sharing room', 'Triple sharing room']);
  assert.deepEqual(r.map((x) => x.occupancy.value), [2, 3]);
  assert.ok(!/single|four|AC\b/i.test(text(r)));
});

test('every Accommodation has an occupancy and leaseLength P3M, and no rating, review count or app markup', () => {
  for (const key of ['infinity', 'goodluck']) for (const a of roomsFor(key)) {
    assert.equal(a['@type'], 'Accommodation');
    assert.equal(a.occupancy['@type'], 'QuantitativeValue');
    assert.equal(a.leaseLength, 'P3M');
    assert.ok(!/rating|review|MobileApplication/i.test(text(a)));
  }
});

test('withRooms returns the LodgingBusiness unchanged, then one Accommodation per room that points back to it by @id', () => {
  const node = { '@type': 'LodgingBusiness', '@id': 'https://x.test/#a', name: 'x' };
  const out = withRooms(node, 'infinity');
  assert.deepEqual(out[0], { '@type': 'LodgingBusiness', '@id': 'https://x.test/#a', name: 'x' });
  assert.equal(out.length, 3);
  for (const r of out.slice(1)) { assert.equal(r['@type'], 'Accommodation'); assert.deepEqual(r.containedInPlace, { '@id': 'https://x.test/#a' }); }
  assert.equal(new Set(out.slice(1).map((r) => r['@id'])).size, 2, 'distinct @id per room');
  assert.throws(() => withRooms(node, 'nowhere'));
});
